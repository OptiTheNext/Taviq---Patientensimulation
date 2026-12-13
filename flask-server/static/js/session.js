"use strict";

(function () {
    const config = window.SIMULATION_SESSION;

    if (!config || !config.id || !config.role) {
        return;
    }

    const storageKey = `simulation:${config.id}:token`;
    let token = sessionStorage.getItem(storageKey);

    if (!token) {
        console.error("Kein Sitzungstoken gefunden.");
        alert(window.TaviqI18n.t("session.messages.yourSessionConnectionIsMissingPleaseRejoinTheSimulation"));
        window.location.href = "/";
        return;
    }

    // Auch bei einem direkten Wiederaufruf der Simulationsseite bleibt die
    // auf der Startseite gewählte Sprache bis zum Sitzungsabschluss gesperrt.
    window.TaviqI18n?.lockForSession(config.id);

    const sessionBaseUrl = `/api/sessions/${encodeURIComponent(config.id)}`;
    const heartbeatUrl = `${sessionBaseUrl}/heartbeat`;
    const joinUrl = `${sessionBaseUrl}/join`;
    const leaveUrl = `${sessionBaseUrl}/leave`;

    // Monitor-Tablets melden sich bewusst nur alle 60 Sekunden.
    // Der Server hält die Rolle länger reserviert, damit iPadOS/Chrome
    // kurze Hintergrundpausen überstehen kann.
    const heartbeatIntervalMs = config.role === "monitor" ? 60000 : 5000;

    let heartbeatInterval = null;
    let heartbeatInFlight = false;
    let heartbeatPending = false;
    let leaveRequested = false;
    let bfcacheRestorePending = false;
    let recoveryInProgress = false;
    let invalidSessionHandled = false;

    function startHeartbeat() {
        if (leaveRequested || heartbeatInterval !== null) return;

        heartbeatInterval = window.setInterval(() => {
            void sendHeartbeat();
        }, heartbeatIntervalMs);
    }

    function stopHeartbeat() {
        if (heartbeatInterval === null) return;

        window.clearInterval(heartbeatInterval);
        heartbeatInterval = null;
    }

    async function leaveSession(options = {}) {
        leaveRequested = true;
        stopHeartbeat();

        try {
            const response = await fetch(leaveUrl, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "same-origin",
                body: JSON.stringify({
                    ...options,
                    role: config.role,
                    token
                })
            });
            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(
                    window.TaviqI18n.t("session.errors.theSessionCouldNotBeLeftPleaseTryAgain")
                );
            }

            if (!data.preserved_for_report) {
                sessionStorage.removeItem(storageKey);
            }

            return data;
        } catch (error) {
            leaveRequested = false;
            startHeartbeat();
            throw error;
        }
    }

    window.TaviqSession = Object.freeze({ leave: leaveSession });

    function redirectAfterInvalidSession(message) {
        if (invalidSessionHandled) return;

        invalidSessionHandled = true;
        leaveRequested = true;
        bfcacheRestorePending = false;
        stopHeartbeat();
        sessionStorage.removeItem(storageKey);

        window.alert(message);
        window.location.replace("/");
    }

    async function recoverSessionAfterBfcacheRestore() {
        if (recoveryInProgress || leaveRequested) return;

        recoveryInProgress = true;
        stopHeartbeat();

        const confirmed = window.confirm(
            window.TaviqI18n.t(
                "session.content.yourSessionConnectionIsNoLongerValidAfterRestorationWouldYouLikeToRejoinTheSimulationWithTheSameRole"
            )
        );

        if (!confirmed) {
            redirectAfterInvalidSession(
                window.TaviqI18n.t(
                    "session.errors.theSessionConnectionCouldNotBeRestoredYouWillBeRedirectedToTheHomePage"
                )
            );
            recoveryInProgress = false;
            return;
        }

        try {
            const response = await fetch(joinUrl, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "same-origin",
                body: JSON.stringify({ role: config.role })
            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok || !data.token) {
                if (response.status === 409) {
                    redirectAfterInvalidSession(
                        window.TaviqI18n.t(
                            "session.messages.thisRoleHasSinceBeenTakenBySomeoneElsePleaseRejoinTheSimulationFromTheHomePage"
                        )
                    );
                    return;
                }

                if (response.status === 404 || response.status === 410) {
                    redirectAfterInvalidSession(
                        window.TaviqI18n.t(
                            "session.errors.theSimulationCouldNotBeFoundOrHasEndedPleaseReturnToTheHomePage"
                        )
                    );
                    return;
                }

                console.error("Sitzungsverbindung konnte nicht wiederhergestellt werden:", data.error);
                throw new Error(
                    window.TaviqI18n.t("session.errors.theSessionConnectionCouldNotBeRestored")
                );
            }

            token = data.token;
            sessionStorage.setItem(storageKey, token);

            // Beim Reload darf pagehide den gerade neu ausgestellten Token
            // nicht sofort wieder freigeben. Die neue Seite startet danach
            // mit dem aktualisierten Token und baut auch Socket.IO neu auf.
            leaveRequested = true;
            bfcacheRestorePending = false;
            window.location.reload();
        } catch (error) {
            console.error("Sitzungswiederherstellung fehlgeschlagen:", error);
            redirectAfterInvalidSession(
                window.TaviqI18n.t("session.errors.theSessionConnectionCouldNotBeRestored")
            );
        } finally {
            recoveryInProgress = false;
        }
    }

    async function sendHeartbeat() {
        if (leaveRequested) return false;

        // Timer, pageshow und visibilitychange können zeitgleich feuern.
        // Requests werden serialisiert; höchstens eine Folgeabfrage wird vorgemerkt.
        if (heartbeatInFlight) {
            heartbeatPending = true;
            return false;
        }

        heartbeatInFlight = true;

        try {
            const response = await fetch(heartbeatUrl, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "same-origin",
                body: JSON.stringify({
                    role: config.role,
                    token: token
                })
            });

            if (response.status === 403) {
                if (bfcacheRestorePending) {
                    await recoverSessionAfterBfcacheRestore();
                } else {
                    redirectAfterInvalidSession(
                        window.TaviqI18n.t(
                            "session.messages.yourSessionConnectionWasReleasedByTheServerOrIsNoLongerValidPleaseRejoinTheSimulation"
                        )
                    );
                }
                return false;
            }

            if (response.status === 404) {
                redirectAfterInvalidSession(
                    window.TaviqI18n.t(
                        "session.errors.theSimulationCouldNotBeFoundOrHasEndedPleaseReturnToTheHomePage"
                    )
                );
                return false;
            }

            if (!response.ok) {
                throw new Error(window.TaviqI18n.t("session.errors.heartbeatFailed"));
            }

            // Erst nach einem bestätigten Heartbeat gilt die Wiederherstellung
            // als erfolgreich. Ein späterer 403 wird dann normal behandelt.
            bfcacheRestorePending = false;
            return true;

        } catch (error) {
            console.error("Sitzungsverbindung:", error);
            return false;

        } finally {
            heartbeatInFlight = false;

            if (heartbeatPending && !leaveRequested) {
                heartbeatPending = false;
                void sendHeartbeat();
            }
        }
    }

    function handlePageShow(event) {
        if (event && event.persisted) {
            // Die Seite kommt aus dem bfcache zurück. Die Sitzung blieb aktiv;
            // Heartbeat sofort senden und das reguläre Intervall sicherstellen.
            leaveRequested = false;
            invalidSessionHandled = false;
            bfcacheRestorePending = true;
            startHeartbeat();
            void sendHeartbeat();
            return;
        }

        // Auch beim normalen Laden eine sofortige Statusprüfung ausführen.
        void sendHeartbeat();
    }

    // Sofortige erste Meldung und reguläres Heartbeat-Intervall.
    void sendHeartbeat();
    startHeartbeat();

    window.addEventListener("pageshow", handlePageShow);

    // Nach Rückkehr aus dem iPad-Hintergrund sofort wieder melden.
    document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") {
            void sendHeartbeat();
        }
    });

    console.log(`Sitzung ${config.id} aktiv – Rolle: ${config.role}`);
})();
