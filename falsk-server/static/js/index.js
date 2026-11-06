
"use strict";

// =========================================
// SIMULATION HUB
// =========================================

let sessions = [];
let selectedSession = null;
let pendingRedirect = null;

// =========================================
// HTML-ELEMENTE
// =========================================

const sessionsGrid = document.getElementById("sessions-grid");
const emptyState = document.getElementById("empty-state");

const activeCount = document.getElementById("active-count");
const deviceCount = document.getElementById("device-count");
const sessionCount = document.getElementById("session-count");

const createButton = document.getElementById("create-session-btn");
const createForm = document.getElementById("create-session-form");

const createModal = document.getElementById("create-modal");
const roleModal = document.getElementById("role-modal");
const joinModal = document.getElementById("join-modal");

const roleSessionName = document.getElementById("role-session-name");

const instructorButton = document.getElementById("join-instructor");
const monitorButton = document.getElementById("join-monitor");

const instructorStatus = document.getElementById("instructor-status");
const monitorStatus = document.getElementById("monitor-status");

const joinContinueButton = joinModal.querySelector(".btn-full");

// =========================================
// HILFSFUNKTIONEN
// =========================================

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

function getTimeSince(timestamp) {
    const date = new Date(timestamp);
    const minutes = Math.floor((Date.now() - date.getTime()) / 60000);

    if (minutes < 1) return "Gerade eben";
    if (minutes < 60) return `Vor ${minutes} Minuten`;

    const hours = Math.floor(minutes / 60);

    if (hours < 24) return `Vor ${hours} Stunden`;

    return `Vor ${Math.floor(hours / 24)} Tagen`;
}

function showModal(modal) {
    modal.classList.add("show");
    document.body.style.overflow = "hidden";
}

function closeModal(modal) {
    modal.classList.remove("show");

    if (!document.querySelector(".modal-overlay.show")) {
        document.body.style.overflow = "";
    }
}

async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {})
        }
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.error || "Serverfehler.");
    }

    return data;
}

// =========================================
// SITZUNGEN VOM SERVER LADEN
// =========================================

async function loadSessions() {
    try {
        sessions = await apiRequest("/api/sessions");
        renderSessions();
    } catch (error) {
        console.error("Sitzungen konnten nicht geladen werden:", error);
    }
}

// =========================================
// STATISTIKEN
// =========================================

function isSessionActive(session) {
    return session.instructor || session.monitor;
}

function updateStatistics() {
    activeCount.textContent = sessions.filter(isSessionActive).length;

    deviceCount.textContent = sessions.reduce((total, session) => {
        return total +
            Number(session.instructor) +
            Number(session.monitor);
    }, 0);

    sessionCount.textContent =
        `${sessions.length} ${sessions.length === 1 ? "Sitzung" : "Sitzungen"}`;
}

// =========================================
// SIMULATIONSKARTEN
// =========================================

function createSessionCard(session) {
    const active = isSessionActive(session);

    // Löschkreuz nur anzeigen, wenn nicht beide Rollen belegt sind.
    const canDelete = !(session.instructor && session.monitor);

    const card = document.createElement("article");
    card.className = "session-card";

    const statusBadge = active
        ? '<span class="session-badge badge-active">Aktiv</span>'
        : '<span class="session-badge badge-waiting">Wartend</span>';

    const instructorBadge = session.instructor
        ? '<span class="session-badge badge-active">Verbunden</span>'
        : '<span class="session-badge badge-waiting">Frei</span>';

    const monitorBadge = session.monitor
        ? '<span class="session-badge badge-active">Verbunden</span>'
        : '<span class="session-badge badge-waiting">Frei</span>';

    card.innerHTML = `
        ${canDelete ? `
            <button
                type="button"
                class="session-delete-btn"
                data-delete-session-id="${escapeHTML(session.id)}"
                title="Simulation schließen"
                aria-label="Simulation ${escapeHTML(session.name)} schließen">
                ×
            </button>
        ` : ""}

        <div class="session-top">
            <div>
                <h4 class="session-title">${escapeHTML(session.name)}</h4>
                <div class="session-meta">
                    ${escapeHTML(session.id)}
                    · ${getTimeSince(session.created_at)}
                </div>
            </div>
            ${statusBadge}
        </div>

        ${session.description ? `
            <p class="session-description">
                ${escapeHTML(session.description)}
            </p>
        ` : ""}

        <div class="session-divider"></div>

        <div class="role-status-list">

            <div class="session-role">
                <div class="session-role-icon">
                    👨‍🏫
                </div>

                <span class="session-role-name">Dozentensteuerung</span>

                ${instructorBadge}
            </div>

            <div class="session-role">
                <div class="session-role-icon">
                    📟
                </div>

                <span class="session-role-name">Patientenmonitor</span>

                ${monitorBadge}
            </div>

        </div>

        <button class="btn-join" data-session-id="${escapeHTML(session.id)}">
            Simulation beitreten
            <i class="bi bi-arrow-right ms-2"></i>
        </button>
    `;

    return card;
}

// =========================================
// SIMULATIONEN DARSTELLEN
// =========================================

function renderSessions() {
    sessionsGrid.innerHTML = "";

    emptyState.style.display = sessions.length === 0 ? "block" : "none";
    sessionsGrid.style.display = sessions.length === 0 ? "none" : "grid";

    sessions.forEach(session => {
        sessionsGrid.appendChild(createSessionCard(session));
    });

    updateStatistics();
}

// =========================================
// SIMULATION LÖSCHEN
// =========================================

async function deleteSession(sessionId) {
    const session = sessions.find(item => item.id === sessionId);

    if (!session) return;

    const confirmed = confirm(
        `Möchtest du die Simulation "${session.name}" wirklich schließen?\n\n` +
        "Die Sitzung wird endgültig gelöscht. Bereits verbundene Teilnehmer " +
        "werden getrennt."
    );

    if (!confirmed) return;

    try {
        await apiRequest(
            `/api/sessions/${encodeURIComponent(sessionId)}`,
            { method: "DELETE" }
        );

        await loadSessions();

    } catch (error) {
        alert(error.message);
        await loadSessions();
    }
}

// =========================================
// NEUE SIMULATION
// =========================================

createButton.addEventListener("click", () => {
    createForm.reset();
    showModal(createModal);
    document.getElementById("session-name").focus();
});

createForm.addEventListener("submit", async event => {
    event.preventDefault();

    const name = document.getElementById("session-name").value.trim();
    const description = document.getElementById("session-description").value.trim();

    if (!name) return;

    try {
        await apiRequest("/api/sessions", {
            method: "POST",
            body: JSON.stringify({ name, description })
        });

        closeModal(createModal);
        await loadSessions();

    } catch (error) {
        alert(error.message);
    }
});

// =========================================
// SIMULATION AUSWÄHLEN
// =========================================

sessionsGrid.addEventListener("click", event => {

    // Zuerst prüfen, ob das Löschkreuz angeklickt wurde.
    const deleteButton = event.target.closest("[data-delete-session-id]");

    if (deleteButton) {
        event.stopPropagation();
        deleteSession(deleteButton.dataset.deleteSessionId);
        return;
    }

    // Andernfalls Beitrittsbutton prüfen.
    const button = event.target.closest("[data-session-id]");

    if (!button) return;

    selectedSession = sessions.find(session => {
        return session.id === button.dataset.sessionId;
    });

    if (!selectedSession) return;

    openRoleSelection();
});

function openRoleSelection() {
    roleSessionName.textContent =
        `${selectedSession.name} · ${selectedSession.id}`;

    updateRoleButtons();
    showModal(roleModal);
}

// =========================================
// ROLLENSTATUS
// =========================================

function updateRoleButtons() {
    const instructorAvailable = !selectedSession.instructor;
    const monitorAvailable = !selectedSession.monitor;

    instructorButton.disabled = !instructorAvailable;
    monitorButton.disabled = !monitorAvailable;

    instructorStatus.textContent =
        instructorAvailable ? "Verfügbar" : "Bereits belegt";

    monitorStatus.textContent =
        monitorAvailable ? "Verfügbar" : "Bereits belegt";
}

// =========================================
// SITZUNG BEITRETEN
// =========================================

async function joinSession(role) {
    if (!selectedSession) return;

    try {
        const result = await apiRequest(
            `/api/sessions/${encodeURIComponent(selectedSession.id)}/join`,
            {
                method: "POST",
                body: JSON.stringify({ role })
            }
        );

        // Token nur in diesem Browser-Tab speichern.
        sessionStorage.setItem(
            `simulation:${selectedSession.id}:token`,
            result.token
        );

        const roleName = role === "instructor"
            ? "Dozentensteuerung"
            : "Patientenmonitor";

        pendingRedirect = role === "instructor"
            ? `/steuern/${encodeURIComponent(selectedSession.id)}`
            : `/simulieren/lp15/${encodeURIComponent(selectedSession.id)}`;

        closeModal(roleModal);

        document.getElementById("join-message").textContent =
            `${selectedSession.name} · ${selectedSession.id}`;

        document.getElementById("join-info-text").textContent =
            `Du bist der Rolle "${roleName}" beigetreten.`;

        await loadSessions();
        showModal(joinModal);

    } catch (error) {
        await loadSessions();

        if (selectedSession) {
            selectedSession = sessions.find(
                session => session.id === selectedSession.id
            ) || null;
        }

        if (selectedSession) updateRoleButtons();

        alert(error.message);
    }
}

instructorButton.addEventListener("click", () => {
    joinSession("instructor");
});

monitorButton.addEventListener("click", () => {
    joinSession("monitor");
});

// =========================================
// BEITRITT BESTÄTIGEN
// =========================================

joinContinueButton.addEventListener("click", () => {
    closeModal(joinModal);

    if (pendingRedirect) {
        window.location.href = pendingRedirect;
    }
});

// =========================================
// MODALS SCHLIESSEN
// =========================================

// X-Symbol für alle Popup-Schließen-Buttons setzen.
document.querySelectorAll(".modal-close").forEach(button => {
    button.textContent = "×";
});

document.querySelectorAll("[data-close]").forEach(button => {
    if (button === joinContinueButton) return;

    button.addEventListener("click", () => {
        const modal = document.getElementById(button.dataset.close);
        if (modal) closeModal(modal);
    });
});

document.querySelectorAll(".modal-overlay").forEach(modal => {
    modal.addEventListener("click", event => {
        if (event.target === modal) closeModal(modal);
    });
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        document.querySelectorAll(".modal-overlay.show").forEach(closeModal);
    }
});

// =========================================
// LIVE-AKTUALISIERUNG
// =========================================

// Netzwerkadresse des Dozenten-PCs für die iPads anzeigen.
let serverUrl = "";

async function loadServerInfo() {
    const addressElement = document.getElementById("server-address");
    if (!addressElement) return;

    try {
        const response = await fetch("/api/server-info");
        if (!response.ok) throw new Error("Serverinformationen nicht verfügbar");

        const info = await response.json();
        serverUrl = info.url;

        addressElement.textContent = `iPad-IP öffnen · ${info.url}`;
        addressElement.title = "QR-Code und Netzwerkadresse für die iPads anzeigen.";
        document.getElementById("qr-server-url").textContent = info.url;

    } catch (error) {
        addressElement.textContent = "iPad-IP nicht verfügbar";
        addressElement.disabled = true;
    }
}

// QR-Popup öffnen. Der Server liefert den QR-Code als PNG; es wird keine
// externe JavaScript-Bibliothek und keine CDN-Verbindung benötigt.
document.getElementById("server-address")?.addEventListener("click", () => {
    if (!serverUrl) return;

    const qrImage = document.getElementById("server-qr-code");
    const fallback = document.getElementById("qr-fallback");
    if (!qrImage || !fallback) return;

    fallback.hidden = true;
    qrImage.hidden = false;
    qrImage.onerror = () => {
        qrImage.hidden = true;
        fallback.hidden = false;
        fallback.textContent = "QR-Code konnte nicht vom Server geladen werden.";
    };
    qrImage.onload = () => {
        qrImage.hidden = false;
        fallback.hidden = true;
    };
    qrImage.src = `/api/server-qr-code?t=${Date.now()}`;
    showModal(document.getElementById("qr-modal"));
});

// Logo-Intro nur einmal pro Programmstart / Browser-Tab anzeigen.
(function playStartupIntro() {
    const intro = document.getElementById("app-intro");
    if (!intro) return;

    const introKey = "taviq:startup-intro:played:v1";
    let alreadyPlayed = false;

    try {
        alreadyPlayed = sessionStorage.getItem(introKey) === "1";
    } catch (error) {
        // Falls Session Storage nicht verfügbar ist, Intro normal abspielen.
    }

    // Bei erneutem Aufruf der Startseite das Intro sofort entfernen.
    if (alreadyPlayed) {
        intro.remove();
        return;
    }

    // Direkt markieren, damit auch ein sofortiger Reload es nicht erneut startet.
    try {
        sessionStorage.setItem(introKey, "1");
    } catch (error) {
        // Die Seite bleibt auch ohne verfügbaren Session Storage funktionsfähig.
    }

    intro.classList.add("is-active");

    const reducedMotion = window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    window.setTimeout(() => {
        intro.classList.add("is-hidden");
        window.setTimeout(() => intro.remove(), 700);
    }, reducedMotion ? 250 : 2150);
})();

// Regelmäßige Aktualisierung als Fallback.
loadServerInfo();
loadSessions();
setInterval(loadSessions, 3000);

console.log("Simulation Hub erfolgreich initialisiert.");
