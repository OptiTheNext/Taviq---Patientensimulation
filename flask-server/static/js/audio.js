
"use strict";

(() => {

    // =====================================
    // KONFIGURATION
    // =====================================

    const CONFIG = {

        volume: 0.65,

        pulse: {
            minFrequency: 500,
            maxFrequency: 900,
            minSpO2: 70,
            maxSpO2: 100,
            duration: 0.065,
            qrsTimeout: 2500,
            plethDelay: 120,
            minInterval: 90
        },

        alarm: {
            interval: 1000,
            duration: 0.16,
            frequencies: [880, 660]
        },

        charging: {
            startFrequency: 500,
            endFrequency: 1100,
            startVolume: 0.02,
            endVolume: 0.65,
            fadeOutDuration: 0.12
        },

        chargeReady: {
            interval: 650,
            duration: 0.22,
            frequencies: [1450, 1100],
            volume: 0.95,
            secondToneDelay: 260
        },

        pager: {
            interval: 750,
            duration: 0.20,
            frequencies: [950, 750],
            volume: 0.85,
            secondToneDelay: 250
        }
    };


    // =====================================
    // AUDIO-VARIABLEN
    // =====================================

    let audioContext = null;
    let masterGain = null;
    let compressor = null;

    // Bleibt true, sobald eine echte Nutzeraktion den AudioContext einmal
    // erfolgreich freigeschaltet hat. Suspend/Resume ändert diese Berechtigung nicht.
    let audioUnlocked = false;

    let monitorOn = false;

    // NEU: Monitor-Audio bleibt beim Start gesperrt.
    // Erst nach Ende der Pagerphase wird es freigegeben.
    let monitorAudioEnabled = false;

    let tabVisible = !document.hidden;

    let activeOscillators = new Set();
    let chargeReadyOscillators = new Set();
    let pagerOscillators = new Set();
    let nibpSoundNodes = new Set();
    let nibpSoundPhase = null;
    let nibpSoundNeedsClick = false;
    let nibpContinuousSoundActive = false;
    let nibpNoiseBuffer = null;

    let alarmTimer = null;
    let alarmSecondToneTimer = null;

    let chargeReadyAlarmTimer = null;
    let chargeReadySecondToneTimer = null;

    let pagerAlarmTimer = null;
    let pagerSecondToneTimer = null;

    let pagerAlarmRequested = false;

    let chargingOscillator = null;
    let chargingGain = null;

    let plethFallbackTimer = null;

    let lastQRSTime = 0;
    let lastPulseTime = 0;

    // alarmRequested beschreibt den fachlichen Alarmzustand; die Wiedergabe
    // kann unabhängig davon temporär pausiert werden (z. B. Tabwechsel).
    let alarmRequested = false;
    let alarmMuted = false;

    let smoothedPulseFrequency = 800;

    let qrsVolume = 0.5;

    let ecgVisible = true;
    let spo2Visible = true;


    // =====================================
    // AUDIO INITIALISIEREN
    // =====================================

    function initializeAudio() {

        if (audioContext) return;

        const AudioContextClass =
            window.AudioContext ||
            window.webkitAudioContext;

        if (!AudioContextClass) {
            console.warn("Web Audio API nicht verfügbar.");
            return;
        }

        audioContext = new AudioContextClass();

        masterGain = audioContext.createGain();
        masterGain.gain.value = CONFIG.volume;

        compressor =
            audioContext.createDynamicsCompressor();

        compressor.threshold.value = -6;
        compressor.knee.value = 0;
        compressor.ratio.value = 20;
        compressor.attack.value = 0.003;
        compressor.release.value = 0.1;

        masterGain.connect(compressor);
        compressor.connect(audioContext.destination);
    }


    // =====================================
    // AUDIO FREISCHALTEN
    // =====================================

    async function unlockAudio() {

        initializeAudio();

        if (!audioContext) return;

        try {

            if (audioContext.state !== "running") {
                await audioContext.resume();
            }

            // Ein praktisch unhörbarer Impuls innerhalb der User-Geste hilft
            // Safari/WebViews, den Audio-Ausgang tatsächlich zu entsperren.
            if (audioContext.state === "running") {
                const primer = audioContext.createOscillator();
                const silentGain = audioContext.createGain();
                silentGain.gain.value = 0.00001;
                primer.connect(silentGain);
                silentGain.connect(audioContext.destination);
                primer.start();
                primer.stop(audioContext.currentTime + 0.012);
            }

            if (audioContext.state === "running") {
                audioUnlocked = true;

                if (pagerAlarmRequested) {
                    startPagerAlarm();
                }

                resumeRequestedAlarm();
                resumeRequestedNIBPSound();
            }

        } catch (error) {

            console.warn(
                "Audio konnte nicht freigeschaltet werden.",
                error
            );
        }
    }


    // iOS Safari und einige Android-WebViews geben Audio erst nach einer
    // expliziten Touch-/Klick-Geste frei. Mehrere Eingabetypen abdecken.
    function unlockAudioFromGesture() {
        unlockAudio();
    }

    document.addEventListener("pointerdown", unlockAudioFromGesture, true);
    document.addEventListener("touchend", unlockAudioFromGesture, { capture: true, passive: true });
    document.addEventListener("click", unlockAudioFromGesture, true);
    document.addEventListener("keydown", unlockAudioFromGesture, true);


    // =====================================
    // AUDIO-STATUS PRÜFEN
    // =====================================

    function canPlayAudio() {

        return (
            audioUnlocked &&
            audioContext &&
            audioContext.state === "running" &&
            monitorOn &&
            monitorAudioEnabled &&
            tabVisible
        );
    }


    // =====================================
    // PAGER-AUDIO-STATUS PRÜFEN
    // =====================================

    function canPlayPagerAudio() {

        return (
            audioUnlocked &&
            audioContext &&
            audioContext.state === "running" &&
            tabVisible
        );
    }


    // =====================================
    // MONITOR-OSCILLATOREN STOPPEN
    // =====================================

    function stopAllOscillators() {

        activeOscillators.forEach(oscillator => {

            try {
                oscillator.stop();
            } catch {
                // stop() may reject an oscillator that has already stopped.
            }

        });

        activeOscillators.clear();

        chargingOscillator = null;
        chargingGain = null;
    }


    // =====================================
    // ALLGEMEINE TONERZEUGUNG
    // =====================================

    function playTone(
        frequency,
        duration,
        type = "sine",
        volume = 1,
        endFrequency = null
    ) {

        if (!canPlayAudio()) return;

        const oscillator =
            audioContext.createOscillator();

        const gain =
            audioContext.createGain();

        const now = audioContext.currentTime;

        oscillator.type = type;

        oscillator.frequency.setValueAtTime(
            Math.max(1, frequency),
            now
        );

        if (endFrequency !== null) {

            oscillator.frequency.exponentialRampToValueAtTime(
                Math.max(1, endFrequency),
                now + duration
            );
        }

        gain.gain.setValueAtTime(0, now);

        gain.gain.linearRampToValueAtTime(
            volume,
            now + 0.008
        );

        gain.gain.exponentialRampToValueAtTime(
            0.001,
            now + duration
        );

        oscillator.connect(gain);
        gain.connect(masterGain);

        activeOscillators.add(oscillator);

        oscillator.onended = () => {

            activeOscillators.delete(oscillator);

            oscillator.disconnect();
            gain.disconnect();
        };

        oscillator.start(now);
        oscillator.stop(now + duration + 0.01);
    }


    // =====================================
    // NIBP-MANSCHETTENSOUND
    // =====================================

    function getNIBPNoiseBuffer() {
        if (nibpNoiseBuffer) return nibpNoiseBuffer;

        const frameCount = audioContext.sampleRate * 2;
        nibpNoiseBuffer = audioContext.createBuffer(
            1,
            frameCount,
            audioContext.sampleRate
        );
        const channel = nibpNoiseBuffer.getChannelData(0);

        for (let index = 0; index < frameCount; index += 1) {
            channel[index] = Math.random() * 2 - 1;
        }

        return nibpNoiseBuffer;
    }

    function trackNIBPSound(source, gain, filters = []) {
        const soundNode = { source, gain, filters };
        nibpSoundNodes.add(soundNode);

        source.onended = () => {
            nibpSoundNodes.delete(soundNode);
            source.disconnect();
            gain.disconnect();
            filters.forEach(filter => filter.disconnect());
        };
    }

    function stopNIBPSoundPlayback() {
        if (!audioContext) return;

        const now = audioContext.currentTime;
        nibpSoundNodes.forEach(({ source, gain }) => {
            gain.gain.cancelScheduledValues(now);
            gain.gain.setTargetAtTime(0, now, 0.012);

            try {
                source.stop(now + 0.06);
            } catch {
                // stop() may reject a sound node that has already stopped.
            }
        });
        nibpSoundNodes.clear();
        nibpContinuousSoundActive = false;
    }

    function playNIBPClick() {
        if (!canPlayAudio()) return;

        const source = audioContext.createBufferSource();
        const filter = audioContext.createBiquadFilter();
        const gain = audioContext.createGain();
        const now = audioContext.currentTime;

        filter.type = "bandpass";
        filter.frequency.setValueAtTime(2600, now);
        filter.Q.setValueAtTime(0.8, now);
        gain.gain.setValueAtTime(0.035, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);

        source.buffer = getNIBPNoiseBuffer();
        source.connect(filter);
        filter.connect(gain);
        gain.connect(masterGain);
        trackNIBPSound(source, gain, [filter]);
        source.start(now);
        source.stop(now + 0.04);
    }

    function playNIBPMotor() {
        if (!canPlayAudio()) return;

        const now = audioContext.currentTime;
        [
            { frequency: 92, type: "sawtooth", volume: 0.045 },
            { frequency: 184, type: "triangle", volume: 0.018 }
        ].forEach(({ frequency, type, volume }) => {
            const source = audioContext.createOscillator();
            const filter = audioContext.createBiquadFilter();
            const gain = audioContext.createGain();

            source.type = type;
            source.frequency.setValueAtTime(frequency, now);
            filter.type = "lowpass";
            filter.frequency.setValueAtTime(520, now);
            gain.gain.setValueAtTime(0.001, now);
            gain.gain.linearRampToValueAtTime(volume, now + 0.12);

            source.connect(filter);
            filter.connect(gain);
            gain.connect(masterGain);
            trackNIBPSound(source, gain, [filter]);
            source.start(now);
        });

        nibpContinuousSoundActive = true;
    }

    function playNIBPHiss() {
        if (!canPlayAudio()) return;

        const source = audioContext.createBufferSource();
        const highPass = audioContext.createBiquadFilter();
        const lowPass = audioContext.createBiquadFilter();
        const gain = audioContext.createGain();
        const now = audioContext.currentTime;

        source.buffer = getNIBPNoiseBuffer();
        source.loop = true;
        highPass.type = "highpass";
        highPass.frequency.setValueAtTime(480, now);
        lowPass.type = "lowpass";
        lowPass.frequency.setValueAtTime(3400, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.045, now + 0.35);

        source.connect(highPass);
        highPass.connect(lowPass);
        lowPass.connect(gain);
        gain.connect(masterGain);
        trackNIBPSound(source, gain, [highPass, lowPass]);
        source.start(now);
        nibpContinuousSoundActive = true;
    }

    function resumeRequestedNIBPSound() {
        if (
            !nibpSoundPhase ||
            nibpContinuousSoundActive ||
            !canPlayAudio()
        ) {
            return;
        }

        if (nibpSoundNeedsClick) {
            playNIBPClick();
            nibpSoundNeedsClick = false;
        }

        if (nibpSoundPhase === "inflating") {
            playNIBPMotor();
        } else if (nibpSoundPhase === "deflating") {
            playNIBPHiss();
        }
    }

    function setNIBPSoundPhase(phase) {
        stopNIBPSoundPlayback();
        nibpSoundPhase = phase;
        nibpSoundNeedsClick = Boolean(phase);
        resumeRequestedNIBPSound();
    }

    function stopNIBPSound() {
        const shouldClick = Boolean(nibpSoundPhase) && canPlayAudio();
        stopNIBPSoundPlayback();
        nibpSoundPhase = null;
        nibpSoundNeedsClick = false;

        if (shouldClick) playNIBPClick();
    }


    // =====================================
    // SPO2-ABHÄNGIGE TONHÖHE
    // =====================================

    function getSpO2Frequency(spo2) {

        const parsed = Number(spo2);

        const value = Number.isFinite(parsed)
            ? Math.max(
                CONFIG.pulse.minSpO2,
                Math.min(CONFIG.pulse.maxSpO2, parsed)
            )
            : 98;

        const percentage =
            (value - CONFIG.pulse.minSpO2) /
            (
                CONFIG.pulse.maxSpO2 -
                CONFIG.pulse.minSpO2
            );

        return (
            CONFIG.pulse.minFrequency +
            percentage *
            (
                CONFIG.pulse.maxFrequency -
                CONFIG.pulse.minFrequency
            )
        );
    }


    // =====================================
    // PULSTON / QRS-TON
    // =====================================

    function playPulse(spo2) {

        if (!canPlayAudio()) return;

        const now = performance.now();

        if (
            now - lastPulseTime <
            CONFIG.pulse.minInterval
        ) {
            return;
        }

        lastPulseTime = now;

        const targetFrequency =
            getSpO2Frequency(spo2);

        smoothedPulseFrequency +=
            (
                targetFrequency -
                smoothedPulseFrequency
            ) * 0.35;

        playTone(
            smoothedPulseFrequency,
            CONFIG.pulse.duration,
            "sine",
            0.85 * qrsVolume
        );
    }


    // =====================================
    // QRS-EREIGNIS
    // =====================================

    function onQRS(event) {

        if (!canPlayAudio()) return;
        if (!ecgVisible) return;

        lastQRSTime = performance.now();

        if (plethFallbackTimer !== null) {
            clearTimeout(plethFallbackTimer);
            plethFallbackTimer = null;
        }

        const spo2 =
            event.detail?.spo2 ?? 98;

        playPulse(spo2);
    }


    // =====================================
    // PLETH-FALLBACK
    // =====================================

    function onPleth(event) {

        if (!canPlayAudio()) return;
        if (!spo2Visible) return;

        const now = performance.now();

        if (
            lastQRSTime > 0 &&
            now - lastQRSTime <
            CONFIG.pulse.qrsTimeout
        ) {
            return;
        }

        if (plethFallbackTimer !== null) return;

        const spo2 =
            event.detail?.spo2 ?? 98;

        plethFallbackTimer = window.setTimeout(() => {

            plethFallbackTimer = null;

            if (!canPlayAudio() || !spo2Visible) {
                return;
            }

            const elapsed =
                performance.now() - lastQRSTime;

            if (
                lastQRSTime > 0 &&
                elapsed < CONFIG.pulse.qrsTimeout
            ) {
                return;
            }

            playPulse(spo2);

        }, CONFIG.pulse.plethDelay);
    }


    // =====================================
    // SICHTBARKEIT VON LB15.JS EMPFANGEN
    // =====================================

    window.addEventListener(
        "lb15:visibility",
        event => {

            const curves = event.detail?.curves;

            if (!curves) return;

            if (typeof curves.ecg === "boolean") {
                ecgVisible = curves.ecg;
            }

            if (typeof curves.spo2 === "boolean") {
                spo2Visible = curves.spo2;
            }

            if (!spo2Visible && plethFallbackTimer !== null) {
                clearTimeout(plethFallbackTimer);
                plethFallbackTimer = null;
            }
        }
    );

    window.addEventListener("lb15:qrs", onQRS);
    window.addEventListener("lb15:pleth", onPleth);


    // =====================================
    // NORMALER LB15-ALARM
    // =====================================

    function playAlarmSequence() {

        if (
            !alarmRequested ||
            alarmMuted ||
            !canPlayAudio()
        ) {
            return;
        }

        playTone(
            CONFIG.alarm.frequencies[0],
            CONFIG.alarm.duration,
            "triangle",
            0.75
        );

        if (alarmSecondToneTimer !== null) {
            clearTimeout(alarmSecondToneTimer);
        }

        alarmSecondToneTimer = window.setTimeout(() => {

            alarmSecondToneTimer = null;

            if (
                !alarmRequested ||
                alarmMuted ||
                !canPlayAudio()
            ) {
                return;
            }

            playTone(
                CONFIG.alarm.frequencies[1],
                CONFIG.alarm.duration,
                "triangle",
                0.75
            );

        }, 220);
    }


    function startAlarmPlayback() {

        if (
            !alarmRequested ||
            alarmMuted ||
            !canPlayAudio() ||
            alarmTimer !== null
        ) {
            return;
        }

        playAlarmSequence();

        alarmTimer = window.setInterval(
            playAlarmSequence,
            CONFIG.alarm.interval
        );
    }


    // StartAlarm wird von LB15 aufgerufen, solange ein nicht quittierter
    // physiologischer Alarm besteht. Der Wunsch bleibt auch dann gespeichert,
    // wenn die Wiedergabe wegen Tab-/Monitorstatus gerade nicht möglich ist.
    function startAlarm() {

        alarmRequested = true;
        alarmMuted = false;
        startAlarmPlayback();
    }


    function pauseAlarmPlayback() {

        if (alarmTimer !== null) {
            clearInterval(alarmTimer);
            alarmTimer = null;
        }

        if (alarmSecondToneTimer !== null) {
            clearTimeout(alarmSecondToneTimer);
            alarmSecondToneTimer = null;
        }
    }


    function silenceAlarm() {

        alarmMuted = true;
        pauseAlarmPlayback();
    }


    function stopAlarm() {

        // Explizites Beenden (z. B. quittiert/zurückgesetzt) löscht den Wunsch.
        alarmRequested = false;
        alarmMuted = false;
        pauseAlarmPlayback();
    }


    function resumeRequestedAlarm() {

        if (alarmRequested && !alarmMuted) {
            startAlarmPlayback();
        }
    }


    // =====================================
    // PAGER: EINZELNEN SIGNALTON ERZEUGEN
    // =====================================

    function playPagerTone(frequency) {

        if (!canPlayPagerAudio()) return;

        const oscillator =
            audioContext.createOscillator();

        const gain =
            audioContext.createGain();

        const now = audioContext.currentTime;
        const duration = CONFIG.pager.duration;

        oscillator.type = "square";

        oscillator.frequency.setValueAtTime(
            frequency,
            now
        );

        gain.gain.setValueAtTime(0, now);

        gain.gain.linearRampToValueAtTime(
            CONFIG.pager.volume,
            now + 0.01
        );

        gain.gain.setValueAtTime(
            CONFIG.pager.volume,
            now + duration - 0.025
        );

        gain.gain.linearRampToValueAtTime(
            0,
            now + duration
        );

        oscillator.connect(gain);
        gain.connect(masterGain);

        pagerOscillators.add(oscillator);

        oscillator.onended = () => {

            pagerOscillators.delete(oscillator);

            oscillator.disconnect();
            gain.disconnect();
        };

        oscillator.start(now);
        oscillator.stop(now + duration + 0.01);
    }


    // =====================================
    // PAGER: DOPPELSIGNAL
    // =====================================

    function playPagerSequence() {

        if (!canPlayPagerAudio()) return;

        playPagerTone(
            CONFIG.pager.frequencies[0]
        );

        if (pagerSecondToneTimer !== null) {
            clearTimeout(pagerSecondToneTimer);
            pagerSecondToneTimer = null;
        }

        pagerSecondToneTimer = window.setTimeout(() => {

            pagerSecondToneTimer = null;

            if (
                pagerAlarmTimer === null ||
                !canPlayPagerAudio()
            ) {
                return;
            }

            playPagerTone(
                CONFIG.pager.frequencies[1]
            );

        }, CONFIG.pager.secondToneDelay);
    }


    // =====================================
    // PAGER: ALARM STARTEN
    // =====================================

    function startPagerAlarm() {

        pagerAlarmRequested = true;

        if (!canPlayPagerAudio()) return;
        if (pagerAlarmTimer !== null) return;

        playPagerSequence();

        pagerAlarmTimer = window.setInterval(
            playPagerSequence,
            CONFIG.pager.interval
        );
    }


    // =====================================
    // PAGER: ALARM STOPPEN
    // =====================================

    function stopPagerAlarm() {

        pagerAlarmRequested = false;

        if (pagerAlarmTimer !== null) {
            clearInterval(pagerAlarmTimer);
            pagerAlarmTimer = null;
        }

        if (pagerSecondToneTimer !== null) {
            clearTimeout(pagerSecondToneTimer);
            pagerSecondToneTimer = null;
        }

        pagerOscillators.forEach(oscillator => {

            try {
                oscillator.stop();
            } catch {
                // stop() may reject an oscillator that has already stopped.
            }

        });

        pagerOscillators.clear();
    }


    // =====================================
    // DEFIBRILLATOR-LADETON
    // =====================================

    function startCharging(duration = 5000) {

        if (!canPlayAudio()) return;

        stopCharging();
        stopChargeReadyAlarm();

        const now = audioContext.currentTime;

        const durationSeconds = Math.max(
            0.1,
            Number(duration) / 1000
        );

        chargingOscillator =
            audioContext.createOscillator();

        chargingGain =
            audioContext.createGain();

        chargingOscillator.type = "sine";

        chargingOscillator.frequency.setValueAtTime(
            CONFIG.charging.startFrequency,
            now
        );

        chargingOscillator.frequency.linearRampToValueAtTime(
            CONFIG.charging.endFrequency,
            now + durationSeconds
        );

        chargingGain.gain.setValueAtTime(
            CONFIG.charging.startVolume,
            now
        );

        chargingGain.gain.linearRampToValueAtTime(
            CONFIG.charging.endVolume,
            now + durationSeconds
        );

        chargingOscillator.connect(chargingGain);
        chargingGain.connect(masterGain);

        activeOscillators.add(chargingOscillator);

        const oscillator = chargingOscillator;
        const gain = chargingGain;

        oscillator.onended = () => {

            activeOscillators.delete(oscillator);

            oscillator.disconnect();
            gain.disconnect();

            if (chargingOscillator === oscillator) {
                chargingOscillator = null;
                chargingGain = null;
            }
        };

        chargingOscillator.start(now);
    }


    function stopCharging() {

        if (
            !chargingOscillator ||
            !chargingGain ||
            !audioContext
        ) {
            return;
        }

        const now = audioContext.currentTime;

        const oscillator = chargingOscillator;
        const gain = chargingGain;

        chargingOscillator = null;
        chargingGain = null;

        if (typeof gain.gain.cancelAndHoldAtTime === "function") {

            gain.gain.cancelAndHoldAtTime(now);

        } else {

            gain.gain.cancelScheduledValues(now);

            gain.gain.setValueAtTime(
                gain.gain.value,
                now
            );
        }

        gain.gain.linearRampToValueAtTime(
            0,
            now + CONFIG.charging.fadeOutDuration
        );

        try {
            oscillator.stop(
                now + CONFIG.charging.fadeOutDuration + 0.01
            );
        } catch {
            // stop() may reject an oscillator that has already stopped.
        }
    }


    // =====================================
    // LADEVORGANG ABGESCHLOSSEN
    // =====================================

    function playChargeComplete() {

        if (!canPlayAudio()) return;

        playTone(750, 0.12, "sine", 0.85);

        window.setTimeout(() => {

            if (!canPlayAudio()) return;

            playTone(1000, 0.18, "sine", 0.85);

        }, 150);
    }


    // =====================================
    // DEFIBRILLATOR: BEREITSCHAFTSTON
    // =====================================

    function playChargeReadyTone(frequency) {

        if (!canPlayAudio()) return;

        const oscillator =
            audioContext.createOscillator();

        const gain =
            audioContext.createGain();

        const now = audioContext.currentTime;
        const duration = CONFIG.chargeReady.duration;

        oscillator.type = "square";

        oscillator.frequency.setValueAtTime(
            frequency,
            now
        );

        gain.gain.setValueAtTime(0, now);

        gain.gain.linearRampToValueAtTime(
            CONFIG.chargeReady.volume,
            now + 0.012
        );

        gain.gain.setValueAtTime(
            CONFIG.chargeReady.volume,
            now + duration - 0.025
        );

        gain.gain.linearRampToValueAtTime(
            0,
            now + duration
        );

        oscillator.connect(gain);
        // Alle Töne müssen durch masterGain laufen, damit globale Lautstärke
        // und Stummschaltung auch für Charge-Ready gelten.
        gain.connect(masterGain);

        chargeReadyOscillators.add(oscillator);

        oscillator.onended = () => {

            chargeReadyOscillators.delete(oscillator);

            oscillator.disconnect();
            gain.disconnect();
        };

        oscillator.start(now);
        oscillator.stop(now + duration + 0.01);
    }


    // =====================================
    // DEFIBRILLATOR: DOPPELTÖN
    // =====================================

    function playChargeReadyAlarm() {

        if (!canPlayAudio()) return;

        playChargeReadyTone(
            CONFIG.chargeReady.frequencies[0]
        );

        if (chargeReadySecondToneTimer !== null) {
            clearTimeout(chargeReadySecondToneTimer);
            chargeReadySecondToneTimer = null;
        }

        chargeReadySecondToneTimer = window.setTimeout(() => {

            chargeReadySecondToneTimer = null;

            if (
                chargeReadyAlarmTimer === null ||
                !canPlayAudio()
            ) {
                return;
            }

            playChargeReadyTone(
                CONFIG.chargeReady.frequencies[1]
            );

        }, CONFIG.chargeReady.secondToneDelay);
    }


    // =====================================
    // BEREITSCHAFTSALARM STARTEN
    // =====================================

    function startChargeReadyAlarm() {

        if (!canPlayAudio()) return;
        if (chargeReadyAlarmTimer !== null) return;

        playChargeReadyAlarm();

        chargeReadyAlarmTimer = window.setInterval(
            playChargeReadyAlarm,
            CONFIG.chargeReady.interval
        );
    }


    // =====================================
    // BEREITSCHAFTSALARM STOPPEN
    // =====================================

    function stopChargeReadyAlarm() {

        if (chargeReadyAlarmTimer !== null) {
            clearInterval(chargeReadyAlarmTimer);
            chargeReadyAlarmTimer = null;
        }

        if (chargeReadySecondToneTimer !== null) {
            clearTimeout(chargeReadySecondToneTimer);
            chargeReadySecondToneTimer = null;
        }

        chargeReadyOscillators.forEach(oscillator => {

            try {
                oscillator.stop();
            } catch {
                // stop() may reject an oscillator that has already stopped.
            }

        });

        chargeReadyOscillators.clear();
    }


    // =====================================
    // MONITOR-AUDIO STOPPEN
    // =====================================

    function stopMonitorAudio() {

        stopCharging();
        stopChargeReadyAlarm();
        stopNIBPSoundPlayback();
        // Wiedergabe pausieren, aber den aktiven Alarmwunsch behalten.
        pauseAlarmPlayback();

        if (plethFallbackTimer !== null) {
            clearTimeout(plethFallbackTimer);
            plethFallbackTimer = null;
        }

        stopAllOscillators();

        lastPulseTime = 0;
        lastQRSTime = 0;
    }


    // =====================================
    // ALLE AUDIOFUNKTIONEN STOPPEN
    // =====================================

    function stopAllAudio() {

        stopMonitorAudio();
        nibpSoundPhase = null;
        nibpSoundNeedsClick = false;
        stopPagerAlarm();
    }


    // =====================================
    // NEU: MONITOR-AUDIO FREIGEBEN / SPERREN
    // =====================================

    function setMonitorAudioEnabled(state) {

        const enabled = Boolean(state);

        if (monitorAudioEnabled === enabled) return;

        monitorAudioEnabled = enabled;

        if (!monitorAudioEnabled) {

            // Sofort alle laufenden Monitor-Töne beenden.
            // Der Pager-Alarm bleibt davon unberührt.
            stopMonitorAudio();

        } else {

            // Beim Freigeben neue QRS-Zeitmessung beginnen und einen weiterhin
            // aktiven physiologischen Alarm wieder aufnehmen.
            lastPulseTime = 0;
            lastQRSTime = 0;
            resumeRequestedAlarm();
            resumeRequestedNIBPSound();
        }
    }


    // =====================================
    // MONITOR EIN / AUS
    // =====================================

    function setMonitorOn(state) {

        monitorOn = Boolean(state);

        if (!monitorOn) {
            stopMonitorAudio();
            nibpSoundPhase = null;
            nibpSoundNeedsClick = false;
        } else {
            lastPulseTime = 0;
            lastQRSTime = 0;
            resumeRequestedAlarm();
            resumeRequestedNIBPSound();
        }
    }


    // =====================================
    // TAB-WECHSEL
    // =====================================

    document.addEventListener(
        "visibilitychange",
        async () => {

            tabVisible = !document.hidden;

            if (!tabVisible) {

                stopMonitorAudio();

                if (
                    audioContext &&
                    audioContext.state === "running"
                ) {
                    await audioContext.suspend();
                }

            } else {

                if (
                    audioUnlocked &&
                    audioContext &&
                    audioContext.state === "suspended"
                ) {
                    try {
                        await audioContext.resume();

                    } catch (error) {

                        console.warn(
                            "Audio konnte nicht fortgesetzt werden.",
                            error
                        );
                    }
                }

                // Auch dann prüfen, wenn der Browser den Context selbstständig
                // wieder aktiviert hat oder er bereits weiterlief.
                resumeRequestedAlarm();
                resumeRequestedNIBPSound();
            }
        }
    );


    window.addEventListener(
        "pagehide",
        stopAllAudio
    );


    // =====================================
    // ALLGEMEINE LAUTSTÄRKE
    // =====================================

    function setVolume(value) {

        const parsed = Number(value);

        if (!Number.isFinite(parsed)) return;

        const volume = Math.max(
            0,
            Math.min(1, parsed)
        );

        CONFIG.volume = volume;

        if (masterGain && audioContext) {

            masterGain.gain.setTargetAtTime(
                volume,
                audioContext.currentTime,
                0.02
            );
        }
    }


    // =====================================
    // QRS-LAUTSTÄRKE
    // =====================================

    function setQRSVolume(value) {

        const parsed = Number(value);

        if (!Number.isFinite(parsed)) return;

        const volume = Math.max(
            1,
            Math.min(10, parsed)
        );

        qrsVolume = volume / 10;
    }


    // Kurze UI-/AED-Töne, die nicht vom Monitorstatus abhängen.
    // Die AudioContext-Freigabe erfolgt weiterhin ausschließlich durch eine
    // echte Nutzerinteraktion (unlockAudio).
    function playStandaloneTone(frequency = 880, duration = 0.2, volume = 0.08) {
        if (!audioUnlocked || !audioContext || audioContext.state !== "running") return;

        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();
        const now = audioContext.currentTime;

        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(Math.max(1, frequency), now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(Math.max(0.001, volume), now + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
        oscillator.connect(gain);
        gain.connect(masterGain || audioContext.destination);
        oscillator.start(now);
        oscillator.stop(now + duration + 0.02);
    }


    // =====================================
    // ÖFFENTLICHE SCHNITTSTELLE
    // =====================================

    window.LB15Audio = {

        startAlarm,
        silenceAlarm,
        stopAlarm,

        startPagerAlarm,
        stopPagerAlarm,

        startCharging,
        stopCharging,

        playChargeComplete,

        startChargeReadyAlarm,
        stopChargeReadyAlarm,

        setMonitorOn,
        startNIBPInflation: () => setNIBPSoundPhase("inflating"),
        startNIBPDeflation: () => setNIBPSoundPhase("deflating"),
        stopNIBP: stopNIBPSound,

        // NEU
        setMonitorAudioEnabled,

        setVolume,
        setQRSVolume,

        stopAllAudio,

        playTestTone: () => {
            playTone(750, 0.1, "sine", 0.85);
        },
        playStandaloneTone
    };

})();
