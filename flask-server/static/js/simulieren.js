
// =========================================
// SIMULATIONSDATEN
// =========================================

const vitals = {
    hr: {
        name: "Herzfrequenz",
        unit: "/min",
        current: 73,
        target: 73,
        min: 0,
        max: 300
    },

    bp: {
        name: "Blutdruck",
        unit: "mmHg",
        current: 120,
        currentSecondary: 80,
        target: 120,
        targetSecondary: 80,
        min: 0,
        max: 300,
        minSecondary: 0,
        maxSecondary: 150
    },

    af: {
        name: "Atemfrequenz",
        unit: "/min",
        current: 16,
        target: 16,
        min: 0,
        max: 100
    },

    co2: {
        name: "etCO₂",
        unit: "mmHg",
        current: 37,
        target: 37,
        min: 0,
        max: 150
    },

    spo2: {
        name: "SpO₂",
        unit: "%",
        current: 98,
        target: 98,
        min: 0,
        max: 100
    }
};

let selectedVital = null;
let resuscitationActive = false;
let simulationStart = Date.now();
let simulationActive = true;


// =========================================
// ELEMENTE
// =========================================

const overlay = document.getElementById("options-overlay");

const dialogTitle = document.getElementById("dialog-title");
const currentValue = document.getElementById("current-value");

const targetValue = document.getElementById("target-value");
const targetValueSecondary = document.getElementById("target-value-secondary");

const secondValueField = document.getElementById("second-value-field");

const changeMode = document.getElementById("change-mode");

const timeRange = document.getElementById("time-range");
const timeDisplay = document.getElementById("time-display");

const runtimeDisplay = document.getElementById("runtime");

const resusButton = document.getElementById("resus-button");

const sendButton = document.getElementById("send-button");

const toast = document.getElementById("toast-message");


// =========================================
// LAUFZEIT
// =========================================

function updateRuntime() {

    if (!simulationActive) return;

    const elapsed = Math.floor(
        (Date.now() - simulationStart) / 1000
    );

    const hours = String(
        Math.floor(elapsed / 3600)
    ).padStart(2, "0");

    const minutes = String(
        Math.floor((elapsed % 3600) / 60)
    ).padStart(2, "0");

    const seconds = String(
        elapsed % 60
    ).padStart(2, "0");

    runtimeDisplay.textContent =
        `${hours}:${minutes}:${seconds}`;
}

setInterval(updateRuntime, 1000);


// =========================================
// ZEITRAUM-SCHIEBEREGLER
// =========================================

function formatTime(seconds) {

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return (
        `${String(minutes).padStart(2, "0")}:` +
        `${String(remainingSeconds).padStart(2, "0")} min`
    );
}

function updateTimeRange() {

    const value = Number(timeRange.value);

    const min = Number(timeRange.min);
    const max = Number(timeRange.max);

    const percentage =
        ((value - min) / (max - min)) * 100;

    timeRange.style.background = `
        linear-gradient(
            to right,
            #398dcc 0%,
            #398dcc ${percentage}%,
            #292929 ${percentage}%,
            #292929 100%
        )
    `;

    timeDisplay.textContent = formatTime(value);
}

timeRange.addEventListener("input", updateTimeRange);

updateTimeRange();


// =========================================
// VITALWERTE ANZEIGEN
// =========================================

function updateVitalDisplay(key) {

    const vital = vitals[key];

    const element = document.getElementById(
        `display-${key}`
    );

    if (!element) return;

    if (key === "bp") {

        element.textContent =
            `${vital.current} / ${vital.currentSecondary}`;

    } else {

        element.textContent = vital.current;
    }
}


// =========================================
// OPTIONEN ÖFFNEN
// =========================================

document.querySelectorAll(".options-button").forEach(button => {

    button.addEventListener("click", () => {

        const key = button.dataset.option;

        openOptions(key);

    });

});


function openOptions(key) {

    selectedVital = key;

    const vital = vitals[key];

    dialogTitle.textContent = vital.name;

    if (key === "bp") {

        currentValue.textContent =
            `${vital.current} / ${vital.currentSecondary} mmHg`;

        targetValue.value = vital.target;

        targetValueSecondary.value =
            vital.targetSecondary;

        secondValueField.style.display = "flex";

        targetValue.min = vital.min;
        targetValue.max = vital.max;

        targetValueSecondary.min = vital.minSecondary ?? vital.min;
        targetValueSecondary.max = vital.maxSecondary ?? vital.max;

    } else {

        currentValue.textContent =
            `${vital.current} ${vital.unit}`;

        targetValue.value = vital.target;

        targetValue.min = vital.min;
        targetValue.max = vital.max;

        secondValueField.style.display = "none";
    }

    changeMode.value = vital.mode || "gradual";

    overlay.classList.add("show");
}


// =========================================
// OPTIONEN SCHLIESSEN
// =========================================

function closeOptions() {

    overlay.classList.remove("show");

    selectedVital = null;
}

document.getElementById("dialog-close")
    .addEventListener("click", closeOptions);

document.getElementById("dialog-cancel")
    .addEventListener("click", closeOptions);

overlay.addEventListener("click", event => {

    if (event.target === overlay) {
        closeOptions();
    }

});

document.addEventListener("keydown", event => {

    if (event.key === "Escape") {
        closeOptions();
    }

});


// =========================================
// OPTIONEN ÜBERNEHMEN
// =========================================

document.getElementById("dialog-save")
    .addEventListener("click", () => {

        if (!selectedVital) return;

        const vital = vitals[selectedVital];

        const newValue = Number(targetValue.value);

        if (
            targetValue.value === "" ||
            !Number.isFinite(newValue) ||
            newValue < vital.min ||
            newValue > vital.max
        ) {

            showToast("Bitte einen gültigen Wert eingeben.");
            return;
        }

        vital.target = newValue;

        if (selectedVital === "bp") {

            const newSecondary = Number(
                targetValueSecondary.value
            );

            if (
                targetValueSecondary.value === "" ||
                !Number.isFinite(newSecondary) ||
                newSecondary < (vital.minSecondary ?? vital.min) ||
                newSecondary > (vital.maxSecondary ?? vital.max)
            ) {

                showToast("Bitte einen gültigen diastolischen Wert eingeben.");
                return;
            }

            vital.targetSecondary = newSecondary;
        }

        vital.mode = changeMode.value;

        closeOptions();

        showToast(`${vital.name} übernommen.`);
    });


// =========================================
// REANIMATION
// =========================================

resusButton.addEventListener("click", () => {

    resuscitationActive = !resuscitationActive;

    if (resuscitationActive) {

        resusButton.classList.add("active");

        resusButton.innerHTML = `
            <span>⊙</span>
            REA BEENDEN
        `;

        showToast("Reanimation aktiviert.");

    } else {

        resusButton.classList.remove("active");

        resusButton.innerHTML = `
            <span>⊙</span>
            REA STARTEN
        `;

        showToast("Reanimation beendet.");
    }

});


// =========================================
// SIMULATIONSDATEN ERSTELLEN
// =========================================

function getSimulationData() {

    return {

        timestamp: new Date().toISOString(),

        runtime: runtimeDisplay.textContent,

        duration: Number(timeRange.value),

        resuscitation: resuscitationActive,

        vitals: {

            hr: {
                current: vitals.hr.current,
                target: vitals.hr.target,
                mode: vitals.hr.mode || "gradual"
            },

            bp: {
                currentSystolic: vitals.bp.current,
                currentDiastolic: vitals.bp.currentSecondary,

                targetSystolic: vitals.bp.target,
                targetDiastolic: vitals.bp.targetSecondary,

                mode: vitals.bp.mode || "gradual"
            },

            af: {
                current: vitals.af.current,
                target: vitals.af.target,
                mode: vitals.af.mode || "gradual"
            },

            co2: {
                current: vitals.co2.current,
                target: vitals.co2.target,
                mode: vitals.co2.mode || "gradual"
            },

            spo2: {
                current: vitals.spo2.current,
                target: vitals.spo2.target,
                mode: vitals.spo2.mode || "gradual"
            }
        }
    };
}


// =========================================
// SENDEN
// =========================================

sendButton.addEventListener("click", () => {

    const simulationData = getSimulationData();
    const socket = window.TAVIQ_CONTROL_SOCKET;

    // Diese ältere Simulationsmaske darf einen Versand nicht mehr nur
    // durch localStorage oder ein dokumentlokales CustomEvent vortäuschen.
    // Die aktive Dozentenseite stellt den authentifizierten Socket bereit.
    if (!socket || !socket.connected) {
        showToast("Keine aktive Dozentenverbindung zum Monitor.");
        return;
    }

    socket.emit("simulation_update", simulationData, response => {
        if (response && response.success) {
            console.log("Simulationseinstellungen übertragen:", simulationData);
            showToast("Simulationseinstellungen an den Monitor übertragen.");
        } else {
            console.error("Übertragung fehlgeschlagen:", response);
            showToast("Fehler beim Übermitteln der Einstellungen.");
        }
    });

});


// =========================================
// STATUSANZEIGE
// =========================================

function setSimulationStatus(active) {

    simulationActive = active;

    const status = document.getElementById(
        "simulation-status"
    );

    const statusText = document.getElementById(
        "status-text"
    );

    if (active) {

        status.classList.remove("paused");
        statusText.textContent = "SIMULATION AKTIV";

    } else {

        status.classList.add("paused");
        statusText.textContent = "SIMULATION PAUSIERT";
    }
}


// =========================================
// TOAST-NACHRICHT
// =========================================

let toastTimeout;

function showToast(message) {

    toast.textContent = message;

    toast.classList.add("show");

    clearTimeout(toastTimeout);

    toastTimeout = setTimeout(() => {

        toast.classList.remove("show");

    }, 2500);

}


// =========================================
// INITIALISIERUNG
// =========================================

Object.keys(vitals).forEach(key => {
    updateVitalDisplay(key);
});

updateRuntime();
setSimulationStatus(true);
