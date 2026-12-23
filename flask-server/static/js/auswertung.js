(function () {
    "use strict";

    // =====================================
    // GRUNDDATEN
    // =====================================

    const report = window.SIMULATION_REPORT || {};
    const timeline = Array.isArray(report.timeline) ? report.timeline : [];
    const events = Array.isArray(report.events) ? [...report.events] : [];
    const session = report.session || {};

    const el = id => document.getElementById(id);
    const t = (key, params = {}) => window.TaviqI18n.t(key, params);
    const setTranslatedText = (element, key, params = {}) =>
        window.TaviqI18n.setText(element, key, params);
    const resolveEventTitleParams = params => Object.fromEntries(
        Object.entries(params || {}).map(([key, value]) => [
            key,
            typeof value === "string"
                && /^[a-z][A-Za-z0-9]*(?:\.[a-z][A-Za-z0-9]*){2}$/.test(value)
                ? t(value)
                : value
        ])
    );

    // =====================================
    // HILFSFUNKTIONEN
    // =====================================

    function fmt(value) {
        if (!value) return "—";

        const date = new Date(value);

        return Number.isNaN(date.getTime())
            ? "—"
            : date.toLocaleString(window.TaviqI18n?.locale?.() || "de-DE");
    }

    function isValidNumber(value) {
        return (
            value !== null &&
            value !== undefined &&
            value !== "" &&
            Number.isFinite(Number(value))
        );
    }

    // =====================================
    // EREIGNISSE FARBLICH MARKIEREN
    // =====================================

    function getEventStyle(event) {

        const titleKey = event.titleKey || "";
        const categoryKey = event.categoryKey || "";
        if (titleKey === "instructor.content.criticalEvent") {
            return {
                color: "#ff4545",
                background: "rgba(255, 69, 69, 0.20)",
                labelKey: "report.events.criticalLabel"
            };
        }
        if (titleKey === "instructor.content.airwayPlaced") {
            return {
                color: "#c084fc",
                background: "rgba(192, 132, 252, 0.16)",
                labelKey: "report.events.airwayLabel"
            };
        }
        if (
            categoryKey === "monitor.eventCategories.defibrillation"
            || titleKey === "monitor.content.shockDelivered"
            || titleKey === "monitor.events.aedShockDelivered"
            || titleKey === "monitor.events.aedShockRecommended"
            || titleKey === "monitor.events.shockDelivered"
        ) {
            return {
                color: "#ffb547",
                background: "rgba(255, 181, 71, 0.12)",
                labelKey: "report.events.shockLabel"
            };
        }
        if (
            categoryKey === "monitor.eventCategories.aedAnalysis"
            || [
                "monitor.events.aedAnalysisCompleted",
                "monitor.events.aedAnalysisStarted",
                "monitor.events.aedAnalysisUnavailable",
                "monitor.events.aedAnalysisCancelledOnExit",
                "monitor.events.aedAnalysisCancelledPadsRemoved"
            ].includes(titleKey)
        ) {
            return {
                color: "#36baff",
                background: "rgba(54, 186, 255, 0.12)",
                labelKey: "report.events.analysisLabel"
            };
        }
        if (
            categoryKey === "monitor.eventCategories.resuscitationRhythm"
            || titleKey === "monitor.events.resuscitationRhythmSet"
        ) {
            return {
                color: "#36baff",
                background: "rgba(54, 186, 255, 0.12)",
                labelKey: "report.events.rhythmLabel"
            };
        }
        if (
            titleKey === "monitor.events.aedModeEnded"
            || titleKey === "monitor.events.aedModeEndedByMonitorPowerOff"
            || titleKey === "monitor.events.cprCycleEnded"
        ) {
            return {
                color: "#ff6262",
                background: "rgba(255, 98, 98, 0.12)",
                labelKey: "report.events.endLabel"
            };
        }
        if (
            categoryKey === "monitor.eventCategories.aedCpr"
            || titleKey === "monitor.events.cprModeActivated"
        ) {
            return {
                color: "#00e86b",
                background: "rgba(0, 232, 107, 0.12)",
                labelKey: "report.events.cprStartLabel"
            };
        }

        const title = (event.title || "").toLowerCase().trim();
        const category = (event.category || "").toLowerCase().trim();
        const text = `${title} ${category}`;

        // ---------------------------------
        // KRITISCHES EREIGNIS – KRÄFTIG ROT
        // ---------------------------------

        if (
            category.includes("kritisch") ||
            /kritisch|notfall|komplikation|lebensgefahr|zwischenfall/.test(text)
        ) {
            return {
                color: "#ff4545",
                background: "rgba(255, 69, 69, 0.20)",
                labelKey: "report.events.criticalLabel"
            };
        }

        // ---------------------------------
        // ATEMWEG – VIOLETT
        // ---------------------------------

        if (
            category.includes("atemweg") ||
            /atemweg|intubation|larynx|laryngoskop|beatmung|atemwegssicherung|absaugung|guedel|wendl|supraglottisch/.test(text)
        ) {
            return {
                color: "#c084fc",
                background: "rgba(192, 132, 252, 0.16)",
                labelKey: "report.events.airwayLabel"
            };
        }

        // ---------------------------------
        // SCHOCKABGABE – ORANGE
        // ---------------------------------

        if (/schock|defibrill/.test(text)) {
            return {
                color: "#ffb547",
                background: "rgba(255, 181, 71, 0.12)",
                labelKey: "report.events.shockLabel"
            };
        }

        // ---------------------------------
        // AED-RHYTHMUSANALYSE – BLAU
        // ---------------------------------

        if (
            category.includes("aed-analyse") ||
            /rhythmusanalyse|rhythmus analys/.test(text)
        ) {
            return {
                color: "#36baff",
                background: "rgba(54, 186, 255, 0.12)",
                labelKey: "report.events.analysisLabel"
            };
        }

        // ---------------------------------
        // REANIMATIONSRHYTHMUS – BLAU
        // ---------------------------------

        if (
            category.includes("reanimationsrhythmus") ||
            /rhythmus eingestellt|rhythmus übernommen/.test(title)
        ) {
            return {
                color: "#36baff",
                background: "rgba(54, 186, 255, 0.12)",
                labelKey: "report.events.rhythmLabel"
            };
        }

        // ---------------------------------
        // CPR-BEGINN – GRÜN
        // ---------------------------------

        if (
            category.includes("aed-cpr") ||
            /cpr-modus erstmals aktiviert/.test(title)
        ) {
            return {
                color: "#00e86b",
                background: "rgba(0, 232, 107, 0.12)",
                labelKey: "report.events.cprStartLabel"
            };
        }

        // ---------------------------------
        // REANIMATION – GRÜN
        // ---------------------------------

        if (
            category === "reanimation" &&
            !/beendet|beend|gestoppt/.test(title)
        ) {
            return {
                color: "#00e86b",
                background: "rgba(0, 232, 107, 0.12)",
                labelKey: "report.events.resuscitationLabel"
            };
        }

        // ---------------------------------
        // CPR- ODER AED-ENDE – ROT
        // ---------------------------------

        if (
            /aed-modus beendet|cpr.*(beendet|beend|gestoppt)|reanimation.*beendet/.test(title)
        ) {
            return {
                color: "#ff6262",
                background: "rgba(255, 98, 98, 0.12)",
                labelKey: "report.events.endLabel"
            };
        }

        // ---------------------------------
        // NORMALES EREIGNIS
        // ---------------------------------

        return null;
    }

    // =====================================
    // KOPFBEREICH
    // =====================================

    if (el("report-subtitle")) {
        const subtitle = el("report-subtitle");
        if (session.description) {
            // Vom Nutzer eingetragene Szenariobeschreibungen bleiben unverändert.
            subtitle.dataset.noTranslate = "true";
            subtitle.textContent = session.description;
        } else {
            subtitle.removeAttribute("data-no-translate");
            setTranslatedText(subtitle, "pages.content.completedTaviqLb15PatientSimulation");
        }
    }

    const metaContainer = el("report-meta");

    if (metaContainer) {
        metaContainer.replaceChildren();

        [
            ["common.content.session", session.name || session.id || null],
            ["common.content.started", fmt(session.created_at)],
            ["common.content.ended", fmt(session.ended_at)]
        ].forEach(([label, value]) => {

            const card = document.createElement("div");
            card.className = "meta-card";

            const title = document.createElement("span");
            setTranslatedText(title, label);

            const content = document.createElement("strong");
            if (label === "common.content.session" && value === null) {
                setTranslatedText(content, "report.content.taviqLb15PatientSimulation");
            } else {
                content.textContent = value;
                if (label === "common.content.session") content.dataset.noTranslate = "true";
            }

            card.append(title, content);
            metaContainer.append(card);

        });
    }

    // =====================================
    // VITALWERTE-DIAGRAMM – EIN PARAMETER, ECHTE EINHEITEN
    // =====================================

    const defs = [
        { key: "hr", labelKey: "report.chart.heartRate", unit: "bpm", color: "#00e86b", min: 0, max: 250, step: 10 },
        { key: "spo2", labelKey: "report.chart.spo2", unit: "%", color: "#20a8ff", min: 0, max: 100, step: 5 },
        { key: "co2", labelKey: "report.chart.endTidalCarbonDioxide", unit: "mmHg", color: "#ffb52b", min: 0, max: 100, step: 5 },
        { key: "af", labelKey: "report.chart.respiratoryRate", unit: "/min", color: "#e7e7e7", min: 0, max: 80, step: 5 },
        { key: "systolic", labelKey: "report.chart.systolicBloodPressure", unit: "mmHg", color: "#f2f2f2", min: 0, max: 300, step: 10 },
        { key: "diastolic", labelKey: "report.chart.diastolicBloodPressure", unit: "mmHg", color: "#9aa4ad", min: 0, max: 200, step: 10 }
    ];

    const chart = el("chart-combined");
    const parameterSelect = el("chart-parameter");
    const chartTitle = el("chart-parameter-title");
    const chartUnit = el("chart-parameter-unit");
    const chartLegend = el("chart-current-legend");
    const chartNote = el("chart-scale-note");
    let playbackCursorSeconds = 0;
    let playbackTimer = null;
    let playbackPlaying = false;

    function runtimeSeconds(value) {
        const match = String(value || "").match(/^(\d+):(\d{2})(?::(\d{2}))?$/);
        if (!match) return null;
        return match[3]
            ? Number(match[1]) * 3600 + Number(match[2]) * 60 + Number(match[3])
            : Number(match[1]) * 60 + Number(match[2]);
    }

    function niceStep(raw) {
        if (!Number.isFinite(raw) || raw <= 0) return 1;
        const power = Math.pow(10, Math.floor(Math.log10(raw)));
        const fraction = raw / power;
        const nice = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10;
        return nice * power;
    }

    function getChartRange(def, values) {
        const dataMin = Math.min(...values);
        const dataMax = Math.max(...values);
        const spread = Math.max(dataMax - dataMin, def.step || 1);
        const padding = Math.max(spread * 0.12, def.step || 1);
        const step = niceStep((spread + padding * 2) / 5);
        let min = Math.floor((dataMin - padding) / step) * step;
        let max = Math.ceil((dataMax + padding) / step) * step;

        // Klinisch sinnvolle Unter-/Obergrenzen, ohne Messwerte abzuschneiden.
        if (def.key === "spo2") { min = Math.max(0, min); max = Math.min(100, max); }
        if (def.key === "hr") { min = Math.max(0, min); max = Math.min(300, max); }
        if (max <= min) max = min + step;
        return { min, max, step };
    }

    function findCaptureInfo() {
        const captures = events.filter(event =>
            /capture/i.test(`${event.title || ""} ${event.category || ""}`)
        );
        if (!captures.length) return null;
        const capture = captures.sort((a, b) =>
            new Date(a.timestamp || 0) - new Date(b.timestamp || 0)
        )[0];
        const time = runtimeSeconds(capture.runtime);
        if (time === null) return null;
        let before = isValidNumber(capture.capture_hr_before)
            ? Number(capture.capture_hr_before)
            : null;
        if (before === null) {
            const prior = timeline.filter(point => {
                const t = runtimeSeconds(point.runtime);
                return t !== null && t < time && isValidNumber(point.hr);
            }).slice(-1)[0];
            if (prior) before = Number(prior.hr);
        }
        return { time, before, event: capture };
    }

    function draw() {
        if (!chart) return;
        const def = defs.find(item => item.key === (parameterSelect?.value || "hr")) || defs[0];
        const label = t(def.labelKey);
        const w = Math.max(320, chart.clientWidth || 800);
        const h = Math.max(280, chart.clientHeight || 390);
        const dpr = window.devicePixelRatio || 1;
        chart.width = Math.round(w * dpr);
        chart.height = Math.round(h * dpr);
        const ctx = chart.getContext("2d");
        if (!ctx) return;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);

        if (chartTitle) setTranslatedText(chartTitle, def.labelKey);
        if (chartUnit) chartUnit.textContent = def.unit;
        if (chartLegend) {
            chartLegend.style.background = def.color;
            chartLegend.textContent = "";
        }

        const p = { l: 58, r: 22, t: 22, b: 42 };
        const pw = w - p.l - p.r;
        const ph = h - p.t - p.b;
        const points = timeline.map((point, index) => ({
            point,
            index,
            time: runtimeSeconds(point.runtime),
            value: isValidNumber(point[def.key]) ? Number(point[def.key]) : null
        })).filter(item => item.time !== null);
        const valid = points.filter(item => item.value !== null);

        ctx.font = "12px Arial";
        ctx.textBaseline = "middle";
        ctx.strokeStyle = "#354247";
        ctx.fillStyle = "#b8c4ca";

        if (!valid.length) {
            ctx.fillStyle = "#aeb9bf";
            ctx.textAlign = "center";
            ctx.fillText(t("report.content.noMeasurementsAreAvailableForThisParameter"), w / 2, h / 2);
            if (chartNote) {
                setTranslatedText(chartNote, "report.chart.noValidMeasurements", {
                    unit: def.unit
                });
            }
            return;
        }

        const range = getChartRange(def, valid.map(item => item.value));
        const minTime = Math.min(...points.map(item => item.time));
        const maxTime = Math.max(...points.map(item => item.time));
        const timeSpan = Math.max(1, maxTime - minTime);
        const x = time => p.l + ((time - minTime) / timeSpan) * pw;
        const y = value => p.t + (1 - (value - range.min) / (range.max - range.min)) * ph;

        // Y-Raster und echte numerische Skalenbeschriftung
        ctx.textAlign = "right";
        for (let value = range.min; value <= range.max + range.step * 0.001; value += range.step) {
            const yy = y(value);
            ctx.beginPath(); ctx.moveTo(p.l, yy); ctx.lineTo(w - p.r, yy); ctx.stroke();
            ctx.fillStyle = "#b8c4ca";
            ctx.fillText(`${Number(value.toFixed(2))}`, p.l - 10, yy);
        }

        // X-Achse mit Simulationszeit
        ctx.textAlign = "center";
        for (let i = 0; i <= 4; i++) {
            const t = minTime + timeSpan * i / 4;
            const xx = x(t);
            ctx.beginPath(); ctx.moveTo(xx, p.t); ctx.lineTo(xx, p.t + ph); ctx.stroke();
            const mm = Math.floor(t / 60);
            const ss = Math.floor(t % 60);
            ctx.fillStyle = "#b8c4ca";
            ctx.fillText(`${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`, xx, h - 17);
        }

        const capture = def.key === "hr" ? findCaptureInfo() : null;
        let baseline = capture?.before ?? null;
        if (capture && baseline === null) {
            const prior = valid.filter(item => item.time < capture.time).slice(-1)[0];
            if (prior) baseline = prior.value;
        }

        // Capture-Zeitpunkt in der HF-Grafik markieren
        if (capture && capture.time >= minTime && capture.time <= maxTime) {
            const cx = x(capture.time);
            ctx.save();
            ctx.setLineDash([5, 5]);
            ctx.strokeStyle = "#ffd34e";
            ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.moveTo(cx, p.t); ctx.lineTo(cx, p.t + ph); ctx.stroke();
            ctx.setLineDash([]);
            ctx.fillStyle = "#ffd34e";
            ctx.textAlign = "left";
            ctx.fillText("CAPTURE", Math.min(cx + 6, w - 75), p.t + 10);
            ctx.restore();
        }

        // Kurve: fehlende Messwerte unterbrechen die Linie.
        // Bei HF wird sie nach Capture nur dann gelb, wenn die dargestellte HF steigt.
        let previous = null;
        points.forEach(item => {
            if (item.value === null) { previous = null; return; }
            const yellow = Boolean(capture && baseline !== null && item.time >= capture.time && item.value > baseline);
            const color = yellow ? "#ffd34e" : def.color;
            if (previous) {
                const previousYellow = Boolean(capture && baseline !== null && previous.time >= capture.time && previous.value > baseline);
                ctx.strokeStyle = (yellow || previousYellow) ? "#ffd34e" : def.color;
                ctx.lineWidth = 2.6;
                ctx.beginPath(); ctx.moveTo(x(previous.time), y(previous.value)); ctx.lineTo(x(item.time), y(item.value)); ctx.stroke();
            }
            ctx.fillStyle = color;
            ctx.beginPath(); ctx.arc(x(item.time), y(item.value), 2.2, 0, Math.PI * 2); ctx.fill();
            previous = item;
        });

        events.forEach(event => {
            const time = runtimeSeconds(event.runtime);
            if (time === null || time < minTime || time > maxTime) return;
            const mx = x(time);
            ctx.save();
            ctx.fillStyle = getEventStyle(event)?.color || "#ff7f50";
            ctx.beginPath();
            ctx.moveTo(mx - 5, p.t);
            ctx.lineTo(mx + 5, p.t);
            ctx.lineTo(mx, p.t + 9);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        });

        if (playbackCursorSeconds >= minTime && playbackCursorSeconds <= maxTime) {
            const cx = x(playbackCursorSeconds);
            ctx.save();
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(cx, p.t);
            ctx.lineTo(cx, p.t + ph);
            ctx.stroke();
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.moveTo(cx - 6, p.t);
            ctx.lineTo(cx + 6, p.t);
            ctx.lineTo(cx, p.t + 7);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }

        if (chartNote) {
            chartNote.removeAttribute("data-i18n-key");
            chartNote.removeAttribute("data-i18n-params");
            chartNote.textContent = t("report.chart.scaleDescription", {
                label,
                unit: def.unit,
                min: range.min,
                max: range.max
            });
            if (def.key === "hr" && capture) {
                chartNote.textContent += ` ${t("report.messages.yellowIndicatesAnIncreaseInHeartRateAfterCapture")}`;
            }
        }
    }

    if (parameterSelect) parameterSelect.addEventListener("change", draw);
    window.addEventListener("resize", draw);
    window.addEventListener("taviq-language-change", draw);
    if (el("chart-empty")) el("chart-empty").hidden = timeline.length > 0;
    draw();

    // =====================================
    // WIEDERGABE UND AUSWERTUNGSMARKEN
    // =====================================

    function formatRuntime(seconds) {
        const total = Math.max(0, Math.floor(seconds));
        const hours = Math.floor(total / 3600);
        const minutes = Math.floor((total % 3600) / 60);
        const secs = total % 60;
        return hours > 0
            ? `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
            : `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    }

    const playbackPosition = el("playback-position");
    const playbackTime = el("playback-time");
    const playbackToggle = el("playback-toggle");
    const playbackRestart = el("playback-restart");
    const playbackSpeed = el("playback-speed");
    const timelineTimes = timeline.map(point => runtimeSeconds(point.runtime)).filter(time => time !== null);
    const playbackStart = timelineTimes.length ? Math.min(...timelineTimes) : 0;
    const playbackEnd = timelineTimes.length ? Math.max(...timelineTimes) : 0;

    playbackCursorSeconds = playbackStart;
    if (playbackPosition) {
        playbackPosition.min = String(playbackStart);
        playbackPosition.max = String(Math.max(playbackStart + 1, playbackEnd));
        playbackPosition.value = String(playbackStart);
    }
    if (playbackTime) playbackTime.textContent = formatRuntime(playbackStart);

    function stopPlayback() {
        playbackPlaying = false;
        if (playbackTimer) {
            window.clearInterval(playbackTimer);
            playbackTimer = null;
        }
        if (playbackToggle) setTranslatedText(playbackToggle, "report.playback.start");
    }

    function startPlayback() {
        if (playbackEnd <= playbackStart) return;
        if (playbackCursorSeconds >= playbackEnd) playbackCursorSeconds = playbackStart;
        playbackPlaying = true;
        if (playbackToggle) setTranslatedText(playbackToggle, "report.playback.pause");
        if (playbackTimer) window.clearInterval(playbackTimer);
        playbackTimer = window.setInterval(() => {
            const speed = Number(playbackSpeed?.value || 1);
            playbackCursorSeconds = Math.min(playbackEnd, playbackCursorSeconds + speed);
            if (playbackPosition) playbackPosition.value = String(playbackCursorSeconds);
            if (playbackTime) playbackTime.textContent = formatRuntime(playbackCursorSeconds);
            draw();
            if (playbackCursorSeconds >= playbackEnd) stopPlayback();
        }, 1000);
    }

    playbackToggle?.addEventListener("click", () => {
        playbackPlaying ? stopPlayback() : startPlayback();
    });
    playbackRestart?.addEventListener("click", () => {
        stopPlayback();
        playbackCursorSeconds = playbackStart;
        if (playbackPosition) playbackPosition.value = String(playbackStart);
        if (playbackTime) playbackTime.textContent = formatRuntime(playbackStart);
        draw();
    });
    playbackPosition?.addEventListener("input", () => {
        stopPlayback();
        playbackCursorSeconds = Number(playbackPosition.value);
        if (playbackTime) playbackTime.textContent = formatRuntime(playbackCursorSeconds);
        draw();
    });
    chart?.addEventListener("click", event => {
        if (!chart || !timelineTimes.length) return;
        const rect = chart.getBoundingClientRect();
        const relative = (event.clientX - rect.left - 58) / Math.max(1, rect.width - 80);
        playbackCursorSeconds = Math.round(playbackStart + Math.max(0, Math.min(1, relative)) * (playbackEnd - playbackStart));
        if (playbackPosition) playbackPosition.value = String(playbackCursorSeconds);
        if (playbackTime) playbackTime.textContent = formatRuntime(playbackCursorSeconds);
        stopPlayback();
        draw();
    });

    // =====================================
    // DOZENTENPROTOKOLL
    // =====================================

    const eventsBody = el("events-body");

    events.sort((a, b) =>
        new Date(a.timestamp || 0) - new Date(b.timestamp || 0)
    );

    if (eventsBody) {

        eventsBody.replaceChildren();

        events.forEach(event => {

            const row = document.createElement("tr");

            // Ereignistyp erkennen

            const highlight = getEventStyle(event);

            // Ganze Tabellenzeile hervorheben

            if (highlight) {

                row.style.backgroundColor = highlight.background;
                row.style.borderLeft = `4px solid ${highlight.color}`;
                row.style.fontWeight = "600";
                row.setAttribute("data-i18n-title", highlight.labelKey);

            }

            [
                event.runtime || "--:--",
                fmt(event.timestamp),
                event.category || null,
                event.title || "",
                event.note || "—"
            ].forEach((value, index) => {

                const cell = document.createElement("td");
                if (index === 2 && value === null) {
                    setTranslatedText(cell, "report.content.documentation");
                } else if (index === 2 && event.categoryKey) {
                    setTranslatedText(cell, event.categoryKey);
                } else if (index === 3 && event.titleKey) {
                    const title = document.createElement("span");
                    title.__reportEvent = event;
                    setTranslatedText(
                        title,
                        event.titleKey,
                        resolveEventTitleParams(event.titleParams)
                    );
                    cell.append(title);
                } else {
                    cell.textContent = value;
                }
                if (
                    index === 4
                    || (index === 2 && !event.categoryKey)
                    || (index === 3 && !event.titleKey)
                ) {
                    cell.dataset.noTranslate = "true";
                }

                // Kategorie farblich hervorheben

                if (highlight && index === 2) {

                    cell.style.color = highlight.color;
                    cell.style.fontWeight = "700";

                }

                // Ereignistitel farblich hervorheben

                if (highlight && index === 3) {

                    cell.style.color = highlight.color;
                    cell.style.fontWeight = "700";

                }

                // Warnhinweis direkt im Ereignistitel anzeigen

                if (highlight && index === 3) {

                    const label = document.createElement("span");

                    setTranslatedText(label, highlight.labelKey);
                    label.style.color = highlight.color;
                    label.style.fontWeight = "800";
                    label.style.marginLeft = "8px";
                    label.style.whiteSpace = "nowrap";

                    cell.append(label);

                }

                row.append(cell);

            });

            eventsBody.append(row);

        });

    }

    window.addEventListener("taviq-language-change", () => {
        eventsBody?.querySelectorAll("span").forEach(title => {
            const event = title.__reportEvent;
            if (!event) return;
            setTranslatedText(
                title,
                event.titleKey,
                resolveEventTitleParams(event.titleParams)
            );
        });
    });

    if (el("events-empty")) {
        el("events-empty").hidden = events.length > 0;
    }

    function updateReportCount() {
        if (el("report-count")) {
            setTranslatedText(el("report-count"), "report.chart.timelineSummary", {
                points: timeline.length,
                events: events.length
            });
        }
    }

    if (el("report-count")) {
        updateReportCount();
        window.addEventListener("taviq-language-change", updateReportCount);
    }

    // =====================================
    // SIMULATION ABSCHLIESSEN
    // =====================================

    const finishButton = el("finishSessionButton");
    const finishStatus = el("finishSessionStatus");

    if (finishButton) {

        const cfg = window.SIMULATION_REPORT?.session || {};

        // Sitzungs-ID aus dem Report lesen

        const sid =
            window.REPORT_SESSION_ID ||
            cfg.id ||
            cfg.session_id;

        const role = window.REPORT_ROLE;

        finishButton.addEventListener("click", async () => {

            // Sitzungs-ID prüfen

            if (!sid) {

                console.error(
                    "Sitzungs-ID fehlt. Report-Daten:",
                    window.SIMULATION_REPORT
                );

                if (finishStatus) {
                    setTranslatedText(
                        finishStatus,
                        "report.content.sessionIdIsMissingPleaseCheckTheBrowserConsole"
                    );
                }

                return;
            }

            // Rolle und sitzungsgebundenes Token müssen vorhanden sein.
            if (!["instructor", "monitor"].includes(role)) {
                if (finishStatus) {
                    setTranslatedText(
                        finishStatus,
                        "report.errors.theSessionRoleIsInvalidPleaseReopenTheReportThroughTaviq"
                    );
                }
                return;
            }

            const token = sessionStorage.getItem(
                `simulation:${sid}:token`
            );

            if (!token) {
                if (finishStatus) {
                    setTranslatedText(
                        finishStatus,
                        "report.content.yourSessionTokenIsMissingPleaseRejoinTheSession"
                    );
                }
                return;
            }

            // Doppelklick verhindern
            if (finishButton.disabled) return;

            finishButton.disabled = true;
            setTranslatedText(finishButton, "report.content.endingScenario");

            if (finishStatus) {
                finishStatus.removeAttribute("data-i18n-key");
                finishStatus.removeAttribute("data-i18n-params");
                finishStatus.textContent = "";
            }

            try {

                const response = await fetch(
                    `/api/sessions/${encodeURIComponent(sid)}/finish`,
                    {
                        method: "POST",
                        headers: {
                            "Accept": "application/json",
                            "Content-Type": "application/json"
                        },
                        credentials: "same-origin",
                        body: JSON.stringify({
                            role: role,
                            token: token
                        })
                    }
                );

                // Zunächst Text lesen, damit auch HTML-Fehlerseiten
                // abgefangen werden können.

                const responseText = await response.text();

                let result;

                try {

                    result = JSON.parse(responseText);

                } catch (parseError) {

                    console.error(
                        "Serverantwort ist kein gültiges JSON:",
                        responseText
                    );

                    throw new Error(
                        `Der Server lieferte keine gültige JSON-Antwort (HTTP ${response.status}). Bitte Browser-Konsole prüfen.`,
                        { cause: parseError }
                    );

                }

                // HTTP- und Anwendungsfehler prüfen

                if (!response.ok || !result.success) {

                    throw new Error(
                        result.error ||
                        `Abschluss fehlgeschlagen (HTTP ${response.status}).`
                    );

                }

                // Erfolgreich abgeschlossen

                window.location.assign(result.url || "/");

            } catch (error) {

                console.error(
                    "Fehler beim Beenden der Simulation:",
                    error
                );

                finishButton.disabled = false;

                setTranslatedText(finishButton, "report.content.endScenarioAndReturnToHome");

                if (finishStatus) {
                    setTranslatedText(
                        finishStatus,
                        "report.errors.anErrorOccurredWhileEndingTheSimulation"
                    );
                }

            }

        });

    }

})();