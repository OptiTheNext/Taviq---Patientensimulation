
"use strict";

(function () {
    const config = window.SIMULATION_SESSION;

    if (!config || !config.id || !config.role) {
        return;
    }

    const storageKey = `simulation:${config.id}:token`;
    const token = sessionStorage.getItem(storageKey);

    if (!token) {
        console.error("Kein Sitzungstoken gefunden.");
        alert("Deine Sitzungsverbindung fehlt. Bitte tritt der Simulation erneut bei.");
        window.location.href = "/";
        return;
    }

    const heartbeatUrl =
        `/api/sessions/${encodeURIComponent(config.id)}/heartbeat`;

    async function sendHeartbeat() {
        try {
            const response = await fetch(heartbeatUrl, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    role: config.role,
                    token: token
                })
            });

            if (response.status === 403 || response.status === 404) {
                throw new Error("Die Sitzungsverbindung ist nicht mehr gültig.");
            }

            if (!response.ok) {
                throw new Error("Heartbeat fehlgeschlagen.");
            }

        } catch (error) {
            console.error("Sitzungsverbindung:", error);
        }
    }

    // Sofortige erste Meldung
    sendHeartbeat();

    // Monitor-Tablets melden sich bewusst nur alle 60 Sekunden.
    // Der Server hält die Rolle länger reserviert, damit iPadOS/Chrome
    // kurze Hintergrundpausen überstehen kann.
    const heartbeatIntervalMs = config.role === "monitor" ? 60000 : 5000;
    const heartbeatInterval = window.setInterval(sendHeartbeat, heartbeatIntervalMs);

    // Nach Rückkehr aus dem iPad-Hintergrund sofort wieder melden.
    window.addEventListener("pageshow", sendHeartbeat);
    document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") sendHeartbeat();
    });

    // Beim tatsächlichen Verlassen/Navigieren Rolle serverseitig freigeben.
    // pagehide wird auch beim Schließen des Tabs ausgelöst. visibilitychange
    // wird bewusst NICHT dafür verwendet, damit Hintergrund-Tabs reserviert bleiben.
    let leaveRequested = false;
    function notifyServerOfLeave() {
        if (leaveRequested) return;
        leaveRequested = true;
        clearInterval(heartbeatInterval);

        const leaveUrl = `/api/sessions/${encodeURIComponent(config.id)}/leave`;
        const payload = JSON.stringify({ role: config.role, token });
        const blob = new Blob([payload], { type: "application/json" });

        // sendBeacon darf beim Schließen/Navigieren noch zuverlässig senden.
        let queued = false;
        if (navigator.sendBeacon) {
            try { queued = navigator.sendBeacon(leaveUrl, blob); }
            catch (error) { console.warn("Abmeldung per Beacon fehlgeschlagen:", error); }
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

    window.addEventListener("pagehide", notifyServerOfLeave);

    console.log(
        `Sitzung ${config.id} aktiv – Rolle: ${config.role}`
    );
})();
