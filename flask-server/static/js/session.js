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
        alert("Deine Sitzungsverbindung fehlt. Bitte tritt der Simulation erneut bei.");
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
            "Deine Sitzungsverbindung ist nach der Wiederherstellung nicht mehr gültig. Möchtest du der Simulation erneut mit derselben Rolle beitreten?"
        );

        if (!confirmed) {
            redirectAfterInvalidSession(
                "Die Sitzungsverbindung wurde nicht wiederhergestellt. Du wirst zur Startseite zurückgeleitet."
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
                    throw new Error(
                        "Diese Rolle wurde inzwischen von einer anderen Person übernommen. Bitte tritt der Simulation erneut über die Startseite bei."
                    );
                }

                if (response.status === 404 || response.status === 410) {
                    throw new Error(
                        "Die Simulation existiert nicht mehr oder wurde bereits geschlossen."
                    );
                }

                throw new Error(
                    data.error || "Die Sitzungsverbindung konnte nicht wiederhergestellt werden."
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
            redirectAfterInvalidSession(error.message);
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
                        "Deine Sitzungsverbindung wurde serverseitig freigegeben oder ist nicht mehr gültig. Bitte tritt der Simulation erneut bei."
                    );
                }
                return false;
            }

            if (response.status === 404) {
                redirectAfterInvalidSession(
                    "Die Simulation wurde nicht gefunden oder inzwischen beendet. Bitte kehre zur Startseite zurück."
                );
                return false;
            }

            if (!response.ok) {
                throw new Error("Heartbeat fehlgeschlagen.");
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

    function notifyServerOfLeave() {
        if (leaveRequested) return;

        leaveRequested = true;
        bfcacheRestorePending = false;
        stopHeartbeat();

        const payload = JSON.stringify({ role: config.role, token: token });
        const blob = new Blob([payload], { type: "application/json" });

        // sendBeacon darf beim tatsächlichen Schließen/Navigieren noch senden.
        let queued = false;
        if (navigator.sendBeacon) {
            try {
                queued = navigator.sendBeacon(leaveUrl, blob);
            } catch (error) {
                console.warn("Abmeldung per Beacon fehlgeschlagen:", error);
            }
        }

        // Fallback für Browser, die Beacon nicht unterstützen/ablehnen.
        if (!queued) {
            fetch(leaveUrl, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "same-origin",
                keepalive: true,
                body: payload
            }).catch(error => console.warn("Abmeldung fehlgeschlagen:", error));
        }
    }

    function handlePageHide(event) {
        // pagehide tritt auch beim Verschieben in den Back/Forward-Cache auf.
        // In diesem Fall weder Rolle freigeben noch Heartbeat stoppen.
        if (event && event.persisted) {
            return;
        }

        notifyServerOfLeave();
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
    window.addEventListener("pagehide", handlePageHide);

    // Nach Rückkehr aus dem iPad-Hintergrund sofort wieder melden.
    document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") {
            void sendHeartbeat();
        }
    });

    console.log(`Sitzung ${config.id} aktiv – Rolle: ${config.role}`);
})();
