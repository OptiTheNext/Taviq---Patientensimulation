
// =========================================
// SIMULATIONSDATEN
// =========================================

const vitals = {
    hr: {
        labelKey: "instructor.content.heartRate",
        unit: "/min",
        current: 73,
        target: 73,
        min: 0,
        max: 300
    },

    bp: {
        labelKey: "instructor.content.bloodPressure",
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
        labelKey: "instructor.content.respiratoryRate",
        unit: "/min",
        current: 16,
        target: 16,
        min: 0,
        max: 100
    },

    co2: {
        labelKey: "instructor.content.etco2",
        unit: "mmHg",
        current: 37,
        target: 37,
        min: 0,
        max: 150
    },

    spo2: {
        labelKey: "common.content.spo2",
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
const setTranslatedText = (element, key, params = {}) =>
    window.TaviqI18n.setText(element, key, params);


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

    setTranslatedText(dialogTitle, vital.labelKey);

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

            showToast("instructor.form.pleaseEnterAValidValue");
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

                showToast("instructor.form.pleaseEnterAValidDiastolicValue");
                return;
            }

            vital.targetSecondary = newSecondary;
        }

        vital.mode = changeMode.value;

        closeOptions();

        showToast("instructor.content.vitalParameterApplied");
    });


// =========================================
// REANIMATION
// =========================================

resusButton.addEventListener("click", () => {

    resuscitationActive = !resuscitationActive;

    if (resuscitationActive) {

        resusButton.classList.add("active");

        resusButton.replaceChildren();
        const icon = document.createElement("span");
        icon.textContent = "⊙";
        const label = document.createElement("span");
        setTranslatedText(label, "instructor.status.endCpr");
        resusButton.append(icon, label);

        showToast("instructor.content.resuscitationActivated");

    } else {

        resusButton.classList.remove("active");

        resusButton.replaceChildren();
        const icon = document.createElement("span");
        icon.textContent = "⊙";
        const label = document.createElement("span");
        setTranslatedText(label, "instructor.content.startResuscitation");
        resusButton.append(icon, label);

        showToast("instructor.content.resuscitationEnded");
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
        showToast("instructor.content.noActiveInstructorConnectionToTheMonitor");
        return;
    }

    socket.emit("simulation_update", simulationData, response => {
        if (response && response.success) {
            console.log("Simulationseinstellungen übertragen:", simulationData);
            showToast("instructor.content.simulationSettingsSentToMonitor");
        } else {
            console.error("Übertragung fehlgeschlagen:", response);
            showToast("instructor.errors.simulationSettingsCouldNotBeSentToMonitor");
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
        setTranslatedText(statusText, "instructor.status.simulationActive");

    } else {

        status.classList.add("paused");
        setTranslatedText(statusText, "monitor.status.simulationPaused");
    }
}


// =========================================
// TOAST-NACHRICHT
// =========================================

let toastTimeout;

function showToast(key, params = {}) {

    setTranslatedText(toast, key, params);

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
