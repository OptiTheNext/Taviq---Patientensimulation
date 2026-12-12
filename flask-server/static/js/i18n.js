/*
 * TAVIQ – zentrale Sprachverwaltung
 *
 * Deutsch ist die Ausgangs- und Rückfallsprache. Die englische Übersetzung
 * wird anhand des deutschen Originaltexts angewendet. Nicht vorhandene
 * Einträge bleiben dadurch automatisch deutsch.
 *
 * Für neue dynamische Texte kann window.TaviqI18n.t("Deutscher Text")
 * verwendet werden. Bestehende DOM-Texte und Attribute werden zusätzlich
 * automatisch übersetzt, auch wenn sie nachträglich durch JavaScript entstehen.
 */
(function () {
    "use strict";

    const LANGUAGE_KEY = "taviq_language";
    const LANGUAGE_LOCK_KEY = "taviq_language_lock";

    // Neue Sprachen zentral hier registrieren. Die Anzeige im Dropdown
    // und die Sprachvalidierung greifen automatisch auf diese Liste zu.
    const AVAILABLE_LANGUAGES = [
        { code: "de", label: "Deutsch (DE)", locale: "de-DE" },
        { code: "en", label: "English (EN)", locale: "en-GB" }
    ];

    const EN = {
        // Allgemein / Navigation
        "Taviq – Patientensimulation": "Taviq – Patient Simulation",
        "Simulation Hub": "Simulation Hub",
        "Simulation steuern": "Control simulation",
        "Taviq LB15 | Patientensimulation": "Taviq LB15 | Patient Simulation",
        "Taviq K3 | Patientensimulation": "Taviq K3 | Patient Simulation",
        "Simulationsauswertung | Taviq LB15": "Simulation report | Taviq LB15",
        "Versionsverlauf | Taviq": "Version history | Taviq",
        "Impressum | Taviq": "Legal notice | Taviq",
        "Monitorauswahl | Taviq": "Monitor selection | Taviq",
        "PATIENTENSIMULATION": "PATIENT SIMULATION",
        "VITALPARAMETER": "VITAL SIGNS",
        "SPO2": "SpO₂",
        "FOOTER": "FOOTER",
        "HEADER": "HEADER",
        "Beginn": "Started",
        "Beendet": "Ended",
        "Anzeige am Monitor:": "On monitor:",
        "ausgeblendet": "hidden",
        "Wird geprüft": "Checking",
        "Nicht angemeldet": "Not connected",
        "Getrennt · freigeben": "Disconnected · release",
        "Status nicht verfügbar": "Status unavailable",
        "RR systolisch": "BP systolic",
        "RR diastolisch": "BP diastolic",
        "Schnelldokumentation wird bei Bedarf im Dokumentations-Popup geöffnet": "Quick documentation opens in a pop-up when needed",
        "ALLGEMEINE DOKUMENTATION: sechstes Vital-Kästchen": "GENERAL DOCUMENTATION: sixth vital tile",
        "PATIENTENSIMULATION · ABSCHLUSS": "PATIENT SIMULATION · COMPLETED",
        "TAVIQ · PATIENTENSIMULATION": "TAVIQ · PATIENT SIMULATION",
        "Willkommen!": "Welcome!",
        "Sprache": "Language",
        "Sprache auswählen": "Select language",
        "Während der Simulation gesperrt": "Locked during simulation",
        "Vollbild": "Fullscreen",
        "Vollbild aktivieren": "Enable fullscreen",
        "Schrittmachersteuerung": "Pacemaker controls",
        "12-Kanal-EKG schließen": "Close 12-lead ECG",
        "Drehrad: drehen zum Auswählen, drücken zum Bestätigen und Bearbeiten": "Dial: turn to select, press to confirm and edit",
        "Willkommen": "Welcome",
        "QR-Code zum Öffnen der Simulation": "QR code to open the simulation",
        "z. B. Reanimation – Gruppe 1": "e.g. Resuscitation – Group 1",
        "Kurze Beschreibung des Szenarios ...": "Brief scenario description ...",
        "Verbindungsstatus – bei Unterbrechung zum Wiederverbinden klicken": "Connection status – click to reconnect if interrupted",
        "Defibrillationselektroden verbinden oder trennen": "Connect or disconnect defibrillation pads",
        "Optionen öffnen": "Open options",
        "Blutdruckanzeige deaktiviert": "Blood pressure display disabled",
        "Blutdruckkurve anzeigen oder ausblenden": "Show or hide blood pressure waveform",
        "Atemfrequenzanzeige deaktiviert": "Respiratory rate display disabled",
        "Atemfrequenzkurve anzeigen oder ausblenden": "Show or hide respiratory rate waveform",
        "CO₂-Anzeige deaktiviert": "CO₂ display disabled",
        "CO₂-Kurve anzeigen oder ausblenden": "Show or hide CO₂ waveform",
        "SpO₂-Anzeige deaktiviert": "SpO₂ display disabled",
        "SpO₂-Kurve anzeigen oder ausblenden": "Show or hide SpO₂ waveform",
        "SpO₂-Sensor angeschlossen": "SpO₂ sensor connected",
        "Beobachtung, Helferhandlung oder Besonderheit …": "Observation, rescuer action or special circumstance …",
        "z. B. 15": "e.g. 15",
        "z. B. 102 mg/dl": "e.g. 102 mg/dL",
        "z. B. 37,2 °C": "e.g. 37.2 °C",
        "Details, z. B. 200 J biphasisch / Medikament und Dosis": "Details, e.g. 200 J biphasic / medication and dose",
        "Fortschritt der Vitalwertübertragung": "Vital signs transfer progress",
        "z. B. NotF – Internistisch": "e.g. Emergency – medical",
        "Kurze Beschreibung der Einsatzlage ...": "Brief incident description ...",
        "Straße, Hausnummer, PLZ, Ort": "Street, house number, postal code, city",
        "Vitalparameter für den zeitlichen Verlauf auswählen": "Select vital sign for the timeline",
        "Zeitlicher Verlauf des ausgewählten Vitalparameters": "Timeline of the selected vital sign",
        "Taviq – Patientensimulation": "Taviq – Patient Simulation",
        "Zurück": "Back",
        "Schließen": "Close",
        "Abbrechen": "Cancel",
        "Senden": "Send",
        "Erstellen": "Create",
        "Öffnen": "Open",
        "Drucken": "Print",
        "Übernehmen": "Apply",
        "Zurücksetzen": "Reset",
        "Minimalwert": "Minimum",
        "Maximalwert": "Maximum",
        "Optional": "Optional",
        "Bereit": "Ready",
        "Verbunden": "Connected",
        "Frei": "Available",
        "Unterbrochen": "Disconnected",
        "Verfügbar": "Available",
        "Aktiv": "Active",
        "Wartend": "Waiting",
        "Beendet": "Ended",
        "Nicht angegeben": "Not specified",
        "Normal": "Normal",
        "Simulation": "Simulation",
        "Sitzung": "Session",
        "Sitzungen": "Sessions",

        // Startseite
        "Server online": "Server online",
        "iPad-IP wird ermittelt …": "Retrieving iPad IP address …",
        "SIMULATION MANAGEMENT": "SIMULATION MANAGEMENT",
        "Verwalte deine Patientensimulationen oder tritt einer bestehenden Sitzung bei.": "Manage your patient simulations or join an existing session.",
        "Aktive Simulationen": "Active simulations",
        "Verbundene Geräte": "Connected devices",
        "Verfügbare Simulationen": "Available simulations",
        "Alle derzeit erstellten Simulationsräume": "All currently available simulation rooms",
        "Noch keine Simulationen vorhanden": "No simulations yet",
        "Erstelle deine erste Simulation, um einen neuen Simulationsraum zu öffnen.": "Create your first simulation to open a new simulation room.",
        "Neue Simulation erstellen": "Create a new simulation",
        "Eröffne einen neuen Simulationsraum für eine weitere Übungsgruppe.": "Open a new simulation room for another training group.",
        "Simulation erstellen": "Create simulation",
        "Mit dem iPad verbinden": "Connect with iPad",
        "QR-Code mit der iPad-Kamera scannen.": "Scan the QR code with your iPad camera.",
        "QR-Code konnte nicht erstellt werden.": "The QR code could not be generated.",
        "Netzwerkadresse": "Network address",
        "Wird ermittelt …": "Retrieving …",
        "Erstelle einen neuen Simulationsraum.": "Create a new simulation room.",
        "Name der Simulation": "Simulation name",
        "Patientenmonitor": "Patient monitor",
        "Taviq K3": "Taviq K3",
        "Teilnehmende werden beim Beitritt direkt mit dieser Monitoransicht verbunden.": "Participants are connected directly to this monitor view when they join.",
        "Beschreibung": "Description",
        "Optional": "Optional",
        "Fallvorlage": "Case template",
        "Keine Fallvorlage": "No case template",
        "Vorlage laden": "Load template",
        "Fallvorlage verfügbar": "case template available",
        "Fallvorlagen verfügbar": "case templates available",
        "Vorlagen werden geladen …": "Loading templates …",
        "Fallvorlagen werden geladen …": "Loading case templates …",
        "Keine Vorlage ausgewählt": "No template selected",
        "Wähle eine Vorlage aus, um ihre Startwerte, das EKG und die Alarmierung zu übernehmen.": "Select a template to use its initial vital signs, ECG, and dispatch alert.",
        "Auswahl entfernen": "Remove selection",
        "Die Vorlage setzt keine Werte für Name oder Beschreibung der Simulation.": "The template does not set the simulation name or description.",
        "Fallvorlage auswählen": "Choose a case template",
        "Wähle ein Szenario aus der Vorlagensammlung.": "Choose a scenario from the template collection.",
        "Verfügbare Fallvorlagen": "Available case templates",
        "Vorlage übernehmen": "Use template",
        "Ausgewählt": "Selected",
        "Keine Beschreibung hinterlegt.": "No description provided.",
        "Keine gültigen Vorlagen gefunden.": "No valid templates found.",
        "Lege .bp-Dateien im Ordner „Blueprints“ neben TAVIQ ab oder erstelle Vorlagen über den TAVIQ-Rechner.": "Add .bp files to the “Blueprints” folder beside TAVIQ, or create templates on the TAVIQ computer.",
        "Schließe das Fenster und öffne es erneut, um es noch einmal zu versuchen.": "Close this window and reopen it to try again.",
        "Vorlage ausgewählt. Name und Beschreibung der Simulation bleiben unverändert.": "Template selected. The simulation name and description remain unchanged.",
        "Vorlagenauswahl entfernt. Name und Beschreibung bleiben unverändert.": "Template selection removed. The name and description remain unchanged.",
        "Eigene `.bp`-JSON-Dateien liegen im Ordner „Blueprints“ neben TAVIQ; `Atemnot.bp` zeigt das Format.": "Place your `.bp` JSON files in the “Blueprints” folder next to TAVIQ; `Atemnot.bp` shows the format.",
        "Fallvorlagen konnten nicht geladen werden:": "Could not load case templates:",
        "Fallvorlagen verwalten": "Manage case templates",
        "Fallvorlagen | TAVIQ": "Case templates | TAVIQ",
        "Fallvorlagen": "Case templates",
        "Erstelle, bearbeite oder entferne Szenariovorlagen für deine Simulationen.": "Create, edit, or remove scenario templates for your simulations.",
        "Zurück zur Startseite": "Back to home",
        "Bestehende Vorlage": "Existing template",
        "Wähle eine Vorlage aus und lade sie, um sie zu bearbeiten oder zu löschen.": "Select and load a template to edit or delete it.",
        "Vorlage auswählen": "Select a template",
        "Vorlagen werden geladen …": "Loading templates …",
        "Neue Vorlage": "New template",
        "Szenario": "Scenario",
        "Gib dem Fall einen klaren Namen und eine kurze Beschreibung.": "Give the case a clear name and a short description.",
        "Name der Vorlage": "Template name",
        "Wird beim Erstellen als Name der Simulation übernommen.": "Used as the simulation name when creating a session.",
        "Szenariobeschreibung": "Scenario description",
        "Optional, maximal 250 Zeichen.": "Optional, up to 250 characters.",
        "Albumfoto": "Album cover photo",
        "Ein eigenes Foto macht die Vorlage in der Sammlung sofort erkennbar.": "A photo makes this template easy to recognize in the collection.",
        "Foto auswählen": "Choose photo",
        "JPG, PNG oder WebP · maximal 10 MB. Das Foto wird verkleinert und in der .bp-Datei gespeichert.": "JPG, PNG, or WebP · up to 10 MB. The photo is resized and saved in the .bp file.",
        "Vorschau": "Preview",
        "Foto entfernen": "Remove photo",
        "Albumfoto für": "Album cover for",
        "Foto wird vorbereitet …": "Preparing photo …",
        "Albumfoto wurde hinzugefügt.": "Album cover photo added.",
        "Albumfoto entfernt. Speichere die Vorlage, um die Änderung zu übernehmen.": "Album cover photo removed. Save the template to apply the change.",
        "Bitte wähle ein JPEG-, PNG- oder WebP-Foto aus.": "Choose a JPEG, PNG, or WebP photo.",
        "Das Foto darf höchstens 10 MB groß sein.": "The photo must be no larger than 10 MB.",
        "Das Foto konnte nicht verarbeitet werden.": "The photo could not be processed.",
        "Das Foto konnte nicht gelesen werden.": "The photo could not be read.",
        "Die Bildabmessungen werden nicht unterstützt.": "The image dimensions are not supported.",
        "Das Foto ist nach dem Verkleinern noch zu groß. Bitte wähle ein anderes Bild.": "The photo is still too large after resizing. Choose another image.",
        "Das Albumfoto muss ein eingebettetes JPEG-, PNG- oder WebP-Bild sein.": "The album cover must be an embedded JPEG, PNG, or WebP image.",
        "„cover_image“ muss ein eingebettetes JPEG-, PNG- oder WebP-Bild sein.": "“cover_image” must be an embedded JPEG, PNG, or WebP image.",
        "Das Albumfoto darf höchstens 1 MB groß sein.": "The album cover must be no larger than 1 MB.",
        "Das Albumfoto enthält ungültige Bilddaten.": "The album cover contains invalid image data.",
        "Der Bildtyp stimmt nicht mit dem Dateiinhalt überein.": "The image type does not match the file content.",
        "Für diese Fallvorlage ist kein Albumfoto gespeichert.": "This case template has no album cover photo.",
        "Die Vorlagendatei ist zu groß (maximal 2 MB).": "The template file is too large (maximum 2 MB).",
        "Die Fallvorlage ist zu groß (maximal 2 MB).": "The case template is too large (maximum 2 MB).",
        "Startvitalwerte": "Initial vital signs",
        "Leere Felder behalten beim Start die Standardwerte von TAVIQ.": "Empty fields keep TAVIQ's default values when the simulation starts.",
        "Puls": "Pulse",
        "Systolisch": "Systolic",
        "Diastolisch": "Diastolic",
        "Atemfrequenz": "Respiratory rate",
        "TAVIQ-Standard verwenden": "Use TAVIQ default",
        "6-Kanal": "6-lead",
        "12-Kanal": "12-lead",
        "Reanimationsrhythmus": "Resuscitation rhythm",
        "Kein Reanimationsrhythmus": "No resuscitation rhythm",
        "Kammerflimmern (niedrige Amplitude)": "Ventricular fibrillation (low amplitude)",
        "Kammerflimmern": "Ventricular fibrillation",
        "Pulslose ventrikuläre Tachykardie": "Pulseless ventricular tachycardia",
        "Torsade de pointes": "Torsades de pointes",
        "Asystolie mit P-Wellen": "Asystole with P waves",
        "Asystolie": "Asystole",
        "EKG-Pathologien": "ECG pathologies",
        "P atriale": "P atriale",
        "P pulmonale": "P pulmonale",
        "Elektrische Alternans": "Electrical alternans",
        "ST-Hebungsinfarkt Vorderwand": "Anterior ST-elevation myocardial infarction",
        "ST-Hebungsinfarkt Hinterwand": "Posterior ST-elevation myocardial infarction",
        "ST-Streckensenkungen": "ST depressions",
        "Hypokaliämie": "Hypokalemia",
        "Hyperkaliämie": "Hyperkalemia",
        "Diese Angaben werden in die Alarmierung der Dozentensteuerung übernommen.": "These details will be used in the instructor's dispatch alert.",
        "Stichwort": "Call type",
        "Einsatzadresse": "Incident address",
        "Kurzinformation": "Brief information",
        "Vorlage erstellen": "Create template",
        "Änderungen speichern": "Save changes",
        "Vorlage löschen": "Delete template",
        "Vorlagen konnten nicht geladen werden.": "Could not load templates.",
        "Noch keine gültigen Fallvorlagen vorhanden.": "No valid case templates yet.",
        "Bitte gib einen Namen für die Vorlage ein.": "Enter a name for the template.",
        "Bitte trage beide Blutdruckwerte ein oder lasse beide Felder leer.": "Enter both blood pressure values, or leave both fields empty.",
        "Der systolische Blutdruck muss mindestens 20 mmHg höher sein.": "Systolic blood pressure must be at least 20 mmHg higher.",
        "Lade die ausgewählte Vorlage, bevor du sie speicherst.": "Load the selected template before saving it.",
        "Vorlage geladen. Du kannst sie jetzt bearbeiten.": "Template loaded. You can edit it now.",
        "Vorlage wird gespeichert …": "Saving template …",
        "Vorlage erstellt.": "Template created.",
        "Änderungen gespeichert.": "Changes saved.",
        "Vorlage gelöscht.": "Template deleted.",
        "Eine Vorlage mit diesem Dateinamen existiert bereits.": "A template with this file name already exists.",
        "Die Fallvorlage konnte nicht gespeichert werden.": "The template could not be saved.",
        "Die Fallvorlage konnte nicht aktualisiert werden.": "The template could not be updated.",
        "Die Fallvorlage konnte nicht gelöscht werden.": "The template could not be deleted.",
        "Die Fallvorlage wurde nicht gefunden.": "The template could not be found.",
        "Die Fallvorlage konnte nicht gelesen werden.": "The template could not be read.",
        "Vorlage wirklich löschen? Dieser Schritt kann nicht rückgängig gemacht werden.": "Delete this template? This cannot be undone.",
        "Simulation beitreten": "Join simulation",
        "Simulation auswählen": "Select simulation",
        "Wie möchtest du an dieser Simulation teilnehmen?": "How would you like to participate in this simulation?",
        "Dozent": "Instructor",
        "Patientenwerte einstellen und die Simulation steuern.": "Set patient parameters and control the simulation.",
        "Monitor": "Monitor",
        "Den Patientenmonitor anzeigen und die Simulation verfolgen.": "View the patient monitor and follow the simulation.",
        "Jede Rolle kann zunächst nur einmal gleichzeitig belegt werden.": "Each role can initially be assigned to one person at a time.",
        "Impressum": "Legal notice",
        "Versionsverlauf": "Version history",
        "Simulation schließen": "Close simulation",
        "Aktive Simulationen": "Active simulations",
        "Dozentensteuerung": "Instructor controls",
        "Patientenmonitor": "Patient monitor",
        "Bereits belegt": "Already assigned",
        "Gerade eben": "Just now",

        // Dozentenansicht
        "Simulation konfigurieren und steuern": "Configure and control the simulation",
        "Alarmierung": "Alert",
        "Pager überspringen": "Skip pager",
        "Pagerphase überspringen": "Skip pager phase",
        "SIMULATIONSZEIT": "SIMULATION TIME",
        "HERZFREQUENZ / EKG": "HEART RATE / ECG",
        "HERZFREQUENZ": "HEART RATE",
        "SAUERSTOFFSÄTTIGUNG": "OXYGEN SATURATION",
        "ATEMFREQUENZ": "RESPIRATORY RATE",
        "BLUTDRUCK": "BLOOD PRESSURE",
        "SpO2 - SAUERSTOFFSÄTTIGUNG": "SpO₂ - OXYGEN SATURATION",
        "RR - ARTERIELLER BLUTDRUCK": "BP - ARTERIAL BLOOD PRESSURE",
        "Herzfrequenz": "Heart rate",
        "EKG-Ableitung": "ECG lead",
        "Stromstärke": "Current",
        "Pacing-Frequenz": "Pacing rate",
        "6-Kanal": "6-lead",
        "Pathologien": "Pathologies",
        "Pathologien ⋮": "Pathologies ⋮",
        "EKG-Kurve anzeigen oder ausblenden": "Show or hide ECG waveform",
        "EKG-Kurve deaktiviert": "ECG waveform disabled",
        "BLUTDRUCK": "BLOOD PRESSURE",
        "Systolisch": "Systolic",
        "Diastolisch": "Diastolic",
        "ATEMFREQUENZ": "RESPIRATORY RATE",
        "Atemfrequenz": "Respiratory rate",
        "ETCO2": "ETCO2",
        "ETCO₂": "etCO₂",
        "Kurvenform: Normal": "Waveform: Normal",
        "Obstruktion": "Obstruction",
        "Cuff undicht": "Cuff leak",
        "Mitatmen": "Patient effort",
        "Sauerstoffsättigung": "Oxygen saturation",
        "ALLGEMEINE DOKUMENTATION": "GENERAL DOCUMENTATION",
        "Freie Beobachtungen und Maßnahmen": "Free observations and interventions",
        "Eintrag": "Entry",
        "Mit Zeitstempel dokumentieren": "Document with timestamp",
        "Schnelldokumentation öffnen": "Open quick documentation",
        "Alle Einträge erscheinen im Ereignisprotokoll.": "All entries appear in the event log.",
        "SCHNELLDOKUMENTATION": "QUICK DOCUMENTATION",
        "Schnelldokumentation": "Quick documentation",
        "Messwerte direkt im Ereignisprotokoll erfassen": "Record measurements directly in the event log",
        "Dokumentieren": "Document",
        "Blutzucker": "Blood glucose",
        "Temperatur": "Temperature",
        "Weitere Messwerte können zentral ergänzt werden.": "Additional measurements can be added centrally.",
        "REANIMATION": "RESUSCITATION",
        "Rhythmus und Maßnahmen protokollieren": "Record rhythm and interventions",
        "Reanimation starten": "Start resuscitation",
        "Reanimation inaktiv": "Resuscitation inactive",
        "Reanimationssteuerung": "Resuscitation controls",
        "Rhythmus einstellen und Maßnahmen live dokumentieren": "Set the rhythm and document interventions in real time",
        "Nächste Rhythmusanalyse": "Next rhythm analysis",
        "Aktueller Reanimationsrhythmus": "Current resuscitation rhythm",
        "Niedervoltage-Kammerflimmern": "Low-voltage ventricular fibrillation",
        "Kammerflimmern": "Ventricular fibrillation",
        "Pulslose ventrikuläre Tachykardie (pVT)": "Pulseless ventricular tachycardia (pVT)",
        "Pulslose ventrikuläre Tachykardie": "Pulseless ventricular tachycardia",
        "Torsade de pointes": "Torsades de pointes",
        "P-Wellen-Asystolie": "P-wave asystole",
        "Asystolie": "Asystole",
        "Kein Reanimationsrhythmus": "No resuscitation rhythm",
        "Maßnahme dokumentieren": "Document intervention",
        "⚡ Schock abgegeben": "⚡ Shock delivered",
        "Helferwechsel": "Rescuer change",
        "Atemweg angelegt": "Airway placed",
        "Rhythmuskontrolle": "Rhythm check",
        "Medikamentengabe": "Medication administered",
        "ROSC erreicht": "ROSC achieved",
        "Kritischer Moment": "Critical event",
        "Notiz speichern": "Save note",
        "Änderungen senden": "Send changes",
        "Reanimation beenden": "End resuscitation",
        "ZEITSTEUERUNG": "TIME CONTROL",
        "Übertragungsdauer": "Transfer duration",
        "0 Sekunden": "0 seconds",
        "5 Minuten": "5 minutes",
        "FORTSCHRITT DER VITALWERTÜBERTRAGUNG": "VITALS TRANSFER PROGRESS",
        "Bereit zum Senden": "Ready to send",
        "Zurück": "Back",
        "Simulation pausieren": "Pause simulation",
        "Simulation fortsetzen": "Resume simulation",
        "Simulation beenden": "End simulation",
        "ALARMIERUNGSMODAL": "ALERT DIALOG",
        "Einsatzinformationen eingeben": "Enter incident information",
        "Stichwort": "Keyword",
        "Kurzinformation": "Brief information",
        "Einsatzadresse": "Incident address",
        "Alarmieren": "Send alert",
        "EKG-PATHOLOGIEN": "ECG PATHOLOGIES",
        "EKG-Veränderungen auswählen und kombinieren": "Select and combine ECG changes",
        "Vorhof / AV": "Atrium / AV",
        "Kammer": "Ventricle",
        "ST / Elektrolyte": "ST / Electrolytes",
        "Lagetyp": "Axis type",
        "Extrasystolen": "Premature beats",
        "Transkutanes Pacing": "Transcutaneous pacing",
        "Stromschwelle für elektrischen Capture.": "Current threshold for electrical capture.",
        "Pacing-Schwelle (mA)": "Pacing threshold (mA)",
        "VORHOF / AV": "ATRIUM / AV",
        "Vorhofveränderungen": "Atrial changes",
        "P atriale": "P atriale",
        "P pulmonale": "P pulmonale",
        "Vorhofflimmern": "Atrial fibrillation",
        "Vorhofflattern": "Atrial flutter",
        "AV-Überleitungsstörungen": "AV conduction disorders",
        "AV-Block I°": "1st-degree AV block",
        "AV-Block II° Typ 1 (Wenckebach)": "2nd-degree AV block type I (Wenckebach)",
        "AV-Block II° Typ 2": "2nd-degree AV block type II",
        "AV-Block III°": "3rd-degree AV block",
        "KAMMER": "VENTRICLE",
        "Schenkelblock": "Bundle branch block",
        "Linksschenkelblock": "Left bundle branch block",
        "Rechtsschenkelblock": "Right bundle branch block",
        "Weitere Kammerveränderungen": "Other ventricular changes",
        "Elektrische Alternans": "Electrical alternans",
        "ST / STOFFWECHSEL": "ST / METABOLIC",
        "ST-Veränderungen": "ST changes",
        "ST-Hebungsinfarkt Vorderwand": "Anterior STEMI",
        "ST-Hebungsinfarkt Hinterwand": "Posterior STEMI",
        "ST-Streckensenkungen": "ST depressions",
        "Elektrolytstörungen": "Electrolyte disorders",
        "Hypokaliämie": "Hypokalemia",
        "Hyperkaliämie": "Hyperkalemia",
        "Die Elektrolytstörungen erzeugen vereinfachte, typische EKG-Veränderungen. Hypo- und Hyperkaliämie sollten nicht gleichzeitig ausgewählt werden.": "Electrolyte disorders produce simplified, typical ECG changes. Hypokalemia and hyperkalemia should not be selected at the same time.",
        "LAGETYP": "AXIS TYPE",
        "Elektrische Herzachse": "Electrical heart axis",
        "Überdrehter Linkstyp": "Extreme left axis deviation",
        "Linkstyp": "Left axis deviation",
        "Indifferenztyp": "Normal axis",
        "Steiltyp": "Vertical axis",
        "Rechtstyp": "Right axis deviation",
        "Überdrehter Rechtstyp": "Extreme right axis deviation",
        "EXTRASYSTOLEN": "PREMATURE BEATS",
        "Supraventrikuläre Extrasystolen (SVES)": "Supraventricular premature beats (SVPB)",
        "Intensität": "Intensity",
        "Ventrikuläre Extrasystolen (VES)": "Ventricular premature beats (VPB)",
        "0 = keine Extrasystolen, 1 = selten, 2 = mittelhäufig, 3 = häufig. Die Intensität steuert die Auftretenshäufigkeit.": "0 = no premature beats, 1 = rare, 2 = occasional, 3 = frequent. Intensity controls how often they occur.",
        "Serverzustand wiederhergestellt": "Server state restored",
        "Verbindung getrennt – erneut verbinden": "Connection lost – reconnect",
        "Verbindung getrennt – zum Wiederverbinden klicken": "Connection lost – click to reconnect",
        "EKG-Patches angeschlossen": "ECG electrodes connected",
        "EKG-Patches nicht angeschlossen": "ECG electrodes disconnected",
        "Defibrillationselektroden nicht angeschlossen": "Defibrillation pads disconnected",
        "SpO₂-Sensor nicht angeschlossen": "SpO₂ sensor disconnected",
        "Simulation erfolgreich übertragen.": "Simulation data sent successfully.",
        "Keine Socket-Verbindung vorhanden.": "No socket connection available.",
        "Keine Socket.IO-Verbindung initialisiert.": "No Socket.IO connection initialized.",
        "Keine Socket-Verbindung.": "No socket connection.",
        "Verbindung zum Monitor nicht verfügbar.": "Monitor connection unavailable.",
        "Socket.IO ist momentan nicht verbunden.": "Socket.IO is currently disconnected.",
        "Socket.IO ist nicht verbunden.": "Socket.IO is disconnected.",
        "Simulationszustand wird synchronisiert. Bitte kurz warten.": "Synchronizing simulation state. Please wait.",
        "Übertragung fehlgeschlagen.": "Transfer failed.",
        "Änderung vorgemerkt und wird nach Wiederverbindung übertragen.": "Change queued and will be sent after reconnection.",
        "Vorgemerkte Sensoränderungen übertragen.": "Sending queued sensor changes.",
        "Simulation pausiert.": "Simulation paused.",
        "Simulation pausieren oder an derselben Stelle fortsetzen": "Pause or resume the simulation at the same point",
        "iPad-IP nicht verfügbar": "iPad IP unavailable",
        "QR-Code und Netzwerkadresse für die iPads anzeigen.": "Show the QR code and network address for the iPads.",
        "Alle EKG-Ableitungen": "All ECG leads",
        "120-Sekunden-CPR-Zyklus gestartet.": "120-second CPR cycle started.",
        "NIBP-MESSUNG ABGESCHLOSSEN": "NIBP MEASUREMENT COMPLETE",
        "Rhythmusanalyse gestartet": "Rhythm analysis started",
        "AED-Rhythmusanalyse gestartet.": "AED rhythm analysis started.",
        "CPR-Modus erstmals aktiviert.": "CPR mode activated for the first time.",
        "AED-Modus verlassen": "AED mode exited",
        "Rhythmusanalyse gestartet": "Rhythm analysis started",
        "CPR fortsetzen": "Continue CPR",
        "AED: 200 Joule sind in energyOptions nicht vorhanden.": "AED: 200 joules are not available in energyOptions.",
        "DEFIBRILLATIONSELEKTRODEN ANGESCHLOSSEN": "DEFIBRILLATION PADS CONNECTED",
        "SIMULATION AKTIV": "SIMULATION ACTIVE",
        "SIMULATION PAUSIERT": "SIMULATION PAUSED",
        "REA BEENDEN": "END CPR",
        "Taviq LB15-Simulation": "Taviq LB15 simulation",
        "Serverantwort ist kein gültiges JSON:": "Server response is not valid JSON:",
        "Sitzungswiederherstellung fehlgeschlagen:": "Session recovery failed:",
        "AED-Schocksequenz abgebrochen: Defibrillationselektroden entfernt.": "AED shock sequence cancelled: defibrillation pads removed.",
        "NIBP-Messung gestartet. Initialdruck:": "NIBP measurement started. Initial pressure:",
        "NIBP-Messung abgeschlossen:": "NIBP measurement completed:",
        "EKG-Speicherung fehlgeschlagen:": "ECG save failed:",
        "EKG-Archiv": "ECG archive",
        "iPad-IP öffnen": "Open iPad IP",
        "Simulation wird fortgesetzt.": "Simulation is resuming.",
        "Pager übersprungen": "Pager skipped",
        "Wird übersprungen ...": "Skipping ...",
        "Die Pause ist nach Beginn der Simulation verfügbar.": "Pausing is available after the simulation has started.",
        "Keine Verbindung zum Monitor. Pause konnte nicht übertragen werden.": "No connection to the monitor. The pause could not be transmitted.",
        "Zeitgesteuerte Übertragung gestartet.": "Timed transfer started.",
        "Reanimation aktiviert.": "Resuscitation activated.",
        "Keine Verbindung zum Monitor.": "No connection to the monitor.",
        "Vitalwerte sofort übertragen.": "Send vital signs immediately.",
        "Übertragung abgeschlossen": "Transfer complete",
        "Vitalwerte übertragen.": "Vital signs sent.",
        "Zeitgesteuerte Übertragung gestartet.": "Timed transfer started.",
        "Zwischenwerte übertragen.": "Intermediate values sent.",
        "Vitalwerte vollständig übertragen.": "All vital signs sent.",
        "Übertragung abgebrochen": "Transfer cancelled",
        "Aktuelle Werte beibehalten": "Keep current values",
        "Aktuelle Werte beibehalten.": "Keep current values.",
        "Wertübertragung abgebrochen.": "Value transfer cancelled.",
        "EKG-Patches angeschlossen.": "ECG electrodes connected.",
        "EKG-Patches getrennt.": "ECG electrodes disconnected.",
        "Reanimation aktiv": "Resuscitation active",
        "Reanimation gestartet.": "Resuscitation started.",
        "Die Reanimation ist bereits beendet.": "Resuscitation has already ended.",
        "Reanimation beendet.": "Resuscitation ended.",
        "Reanimation beendet": "Resuscitation ended",
        "Reanimation durch Dozenten beendet": "Resuscitation ended by instructor",
        "Bitte Stichwort und Adresse eingeben.": "Please enter a keyword and address.",
        "Alarmierungsdaten übertragen.": "Alert information sent.",
        "Alarmierung fehlgeschlagen.": "Alert failed.",
        "EKG-Pathologien wurden übertragen.": "ECG pathologies sent.",
        "Aktuelle Kategorie zurückgesetzt.": "Current category reset.",
        "Dokumentation": "Documentation",
        "Bitte eine Ereignisbezeichnung eingeben.": "Please enter an event title.",
        "Keine Verbindung zum Server.": "No connection to the server.",
        "Ereignis konnte nicht gespeichert werden.": "Event could not be saved.",
        "Ereignis wurde dokumentiert.": "Event documented.",
        "Simulation für alle Teilnehmer beenden? Der Teilnehmer erhält anschließend die Auswertung.": "End the simulation for all participants? The participant will then receive the report.",
        "Simulation konnte nicht beendet werden.": "The simulation could not be ended.",
        "Warte auf Bestätigung des Teilnehmers": "Waiting for participant confirmation",
        "Beendigung wird angefordert ...": "Requesting termination ...",
        "Bitte zuerst eine Maßnahme oder Beobachtung eintragen.": "Please enter an intervention or observation first.",
        "Reanimationsrhythmus übertragen:": "Resuscitation rhythm sent:",
        "Keine aktive Dozentenverbindung zum Monitor.": "No active instructor connection to the monitor.",
        "Simulationseinstellungen an den Monitor übertragen.": "Send simulation settings to the monitor.",
        "Fehler beim Übermitteln der Einstellungen.": "Error sending settings.",
        "Bitte einen gültigen Wert eingeben.": "Please enter a valid value.",
        "Bitte einen gültigen diastolischen Wert eingeben.": "Please enter a valid diastolic value.",
        "Reanimation aktiviert.": "Resuscitation activated.",
        "Keine Verbindung zum Teilnehmer.": "No connection to the participant.",
        "Pager-Alarmierung nicht möglich: Socket nicht verbunden.": "Pager alert unavailable: socket is disconnected.",
        "Pagerphase übersprungen.": "Pager phase skipped.",
        "Pager konnte nicht übersprungen werden:": "Could not skip pager:",
        "Pager überspringen fehlgeschlagen.": "Failed to skip pager.",
        "Die Pagerphase wurde bereits gestartet.": "The pager phase has already started.",
        "Alarmierungsdaten übertragen.": "Alert information sent.",
        "Fehler bei der Alarmierung:": "Error sending alert:",
        "Fehler beim Übermitteln der Alarmierung.": "Error transmitting alert.",
        "Bitte eine kurze Notiz eingeben.": "Please enter a short note.",
        "Bitte einen Reanimationsrhythmus auswählen.": "Please select a resuscitation rhythm.",
        "Rhythmus eingestellt": "Rhythm set",
        "Status nicht verfügbar": "Status unavailable",
        "Freigabe fehlgeschlagen": "Release failed",
        "Monitorrolle wurde freigegeben.": "Monitor role released.",
        "Socket.IO: Keine gültige Instructor-Sitzung gefunden.": "Socket.IO: No valid instructor session found.",
        "Keine Sitzung": "No session",
        "Socket.IO-Client wurde nicht geladen.": "Socket.IO client was not loaded.",
        "Initialer Simulationszustand konnte nicht geladen werden:": "Could not load the initial simulation state:",
        "Monitor verbunden.": "Monitor connected.",
        "Keine Socket.IO-Verbindung initialisiert.": "No Socket.IO connection initialized.",
        "Server hat die Übertragung abgelehnt:": "The server rejected the transfer:",
        "Vitalwerte vollständig übertragen.": "All vital signs transferred.",
        "Übertragung abgebrochen": "Transfer cancelled",
        "Wertübertragung abgebrochen.": "Value transfer cancelled.",
        "EKG-Patches getrennt.": "ECG electrodes disconnected.",
        "Reanimation inaktiv": "Resuscitation inactive",
        "Pager-Alarmierung nicht möglich: Socket nicht verbunden.": "Pager alert unavailable: socket is disconnected.",
        "Pager-Alarm fehlgeschlagen:": "Pager alert failed:",
        "Die Pagerphase wurde bereits gestartet.": "The pager phase has already started.",
        "Pagerphase übersprungen.": "Pager phase skipped.",
        "Pager konnte nicht übersprungen werden:": "Could not skip pager:",
        "Pager überspringen fehlgeschlagen.": "Failed to skip pager.",
        "Ausgewählte EKG-Pathologien:": "Selected ECG pathologies:",
        "Bitte eine Ereignisbezeichnung eingeben.": "Please enter an event title.",
        "Ereignis konnte nicht gespeichert werden.": "Event could not be saved.",
        "Ereignis wurde dokumentiert.": "Event documented.",
        "Beendigungsanfrage an den Monitor gesendet.": "End request sent to the monitor.",
        "Reanimationsrhythmus an Monitor übertragen.": "Resuscitation rhythm sent to the monitor.",
        "Reanimationsrhythmus übertragen:": "Resuscitation rhythm sent:",
        "Keine aktive Dozentenverbindung zum Monitor.": "No active instructor connection to the monitor.",
        "Ein Tablet kann der Simulation beitreten.": "A tablet can join the simulation.",
        "Monitor aktiv – die Rolle ist exklusiv belegt.": "Monitor active – the role is exclusively assigned.",
        "Verbindung unterbrochen · Rolle freigeben": "Connection interrupted · release role",
        "Pagerquittierung nicht möglich: keine Serververbindung.": "Pager acknowledgement unavailable: no server connection.",
        "Pagerfreigabe nicht möglich: keine Serververbindung.": "Pager release unavailable: no server connection.",
        "Pacer-Befehl fehlgeschlagen.": "Pacer command failed.",
        "Aktion nicht protokolliert:": "Action not logged:",
        "AED-Analyse beim Beenden des AED-Modus abgebrochen.": "AED analysis cancelled when exiting AED mode.",
        "AED-Modus beendet. Reanimationszeit und AED-Statistik bleiben erhalten.": "AED mode ended. CPR time and AED statistics are retained.",
        "Defibrillationselektroden anschließen.": "Connect the defibrillation pads.",
        "AED-Analyse nicht möglich: Defibrillationselektroden nicht angeschlossen.": "AED analysis unavailable: defibrillation pads are not connected.",
        "AED empfiehlt Schock; Energie automatisch auf 200 Joule eingestellt.": "AED advises a shock; energy automatically set to 200 joules.",
        "Fehler bei der Energieauswahl.": "Error selecting energy.",
        "AED-Analyse abgeschlossen:": "AED analysis completed:",
        "– Rhythmus:": "– Rhythm:",
        "ENERGIE GEWÄHLT:": "ENERGY SELECTED:",
        "Taviq LB15-Gerät für EKG-Overlays nicht gefunden.": "Taviq LB15 device not found for ECG overlays.",
        "EKG-Aufzeichnung gespeichert:": "ECG recording saved:",
        "EKG-Archiv aktualisiert:": "ECG archive updated:",
        "FÜR DIESE KURVE KEINE OPTIONEN": "NO OPTIONS FOR THIS WAVEFORM",
        "Monitor-Verlauf konnte nicht gespeichert werden:": "Could not save monitor timeline:",
        "Taviq LB15 mit Simulationsserver verbunden.": "Taviq LB15 connected to the simulation server.",
        "Initialer Monitorzustand konnte nicht geladen werden:": "Could not load the initial monitor state:",
        "Monitor-Verbindung fehlgeschlagen:": "Monitor connection failed:",
        "Atemweg": "Airway",
        "Kritisches Ereignis": "Critical event",
        "Kritische Momente": "Critical events",
        "AED-Analyse": "AED analysis",
        "Reanimationsrhythmus": "Resuscitation rhythm",
        "Schockabgabe": "Shock delivery",
        "Schock": "Shock",
        "Analyse": "Analysis",
        "Beendigungsanfrage an den Monitor gesendet.": "End request sent to the monitor.",
        "Bitte zuerst eine Maßnahme oder Beobachtung eintragen.": "Please enter an intervention or observation first.",
        "Bitte eine kurze Notiz eingeben.": "Please enter a short note.",
        "Allgemeine Dokumentation": "General documentation",
        "Bitte einen Reanimationsrhythmus auswählen.": "Please select a resuscitation rhythm.",
        "Reanimationsrhythmus an Monitor übertragen.": "Send resuscitation rhythm to monitor.",
        "Rhythmus eingestellt": "Rhythm set",
        "Reanimationsrhythmus übertragen.": "Resuscitation rhythm sent.",
        "Dozentenverbindung nicht verfügbar": "Instructor connection unavailable",
        "Status nicht verfügbar": "Status unavailable",
        "Kein Monitor angemeldet": "No monitor connected",
        "Ein Tablet kann der Simulation beitreten.": "A tablet can join the simulation.",
        "Monitor aktiv – die Rolle ist exklusiv belegt.": "Monitor active – this role is exclusively assigned.",
        "Monitor verbunden": "Monitor connected",
        "Getrennt": "Disconnected",
        "Defibrillationselektroden angeschlossen": "Defibrillation pads connected",
        "Defibrillationselektroden angeschlossen.": "Defibrillation pads connected.",
        "SpO₂-Sensor angeschlossen.": "SpO₂ sensor connected.",
        "SpO₂-Sensor getrennt.": "SpO₂ sensor disconnected.",
        "SpO₂-Sensor nicht angeschlossen.": "SpO₂ sensor disconnected.",
        "Pager-Alarmierung gesendet.": "Pager alert sent.",
        "Verbindung unterbrochen · Rolle freigeben": "Connection interrupted · release role",
        "Status momentan nicht abrufbar": "Status currently unavailable",
        "Freigabe fehlgeschlagen": "Could not release role",
        "Monitorrolle wurde freigegeben.": "Monitor role released.",
        "Socket.IO: Keine gültige Instructor-Sitzung gefunden.": "Socket.IO: No valid instructor session found.",
        "Keine Sitzung": "No session",
        "Socket.IO-Client wurde nicht geladen.": "Socket.IO client was not loaded.",
        "Initialer Simulationszustand konnte nicht geladen werden:": "Could not load the initial simulation state:",
        "Monitor verbunden.": "Monitor connected.",
        "Keine Socket.IO-Verbindung initialisiert.": "No Socket.IO connection initialized.",
        "Server hat die Übertragung abgelehnt:": "The server rejected the transfer:",
        "Vitalwerte vollständig übertragen.": "All vital signs transferred.",
        "Übertragung abgebrochen": "Transfer cancelled",
        "Wertübertragung abgebrochen.": "Value transfer cancelled.",
        "EKG-Patches getrennt.": "ECG electrodes disconnected.",
        "Reanimation inaktiv": "Resuscitation inactive",
        "Pager-Alarmierung nicht möglich: Socket nicht verbunden.": "Pager alert unavailable: socket is disconnected.",
        "Pager-Alarm fehlgeschlagen:": "Pager alert failed:",
        "Die Pagerphase wurde bereits gestartet.": "The pager phase has already started.",
        "Pagerphase übersprungen.": "Pager phase skipped.",
        "Pager konnte nicht übersprungen werden:": "Could not skip pager:",
        "Pager überspringen fehlgeschlagen.": "Failed to skip pager.",
        "Ausgewählte EKG-Pathologien:": "Selected ECG pathologies:",
        "Bitte eine Ereignisbezeichnung eingeben.": "Please enter an event title.",
        "Ereignis konnte nicht gespeichert werden.": "Event could not be saved.",
        "Ereignis wurde dokumentiert.": "Event documented.",
        "Beendigungsanfrage an den Monitor gesendet.": "End request sent to the monitor.",
        "Reanimationsrhythmus an Monitor übertragen.": "Resuscitation rhythm sent to the monitor.",
        "Reanimationsrhythmus übertragen:": "Resuscitation rhythm sent:",
        "Keine aktive Dozentenverbindung zum Monitor.": "No active instructor connection to the monitor.",
        "Ein Tablet kann der Simulation beitreten.": "A tablet can join the simulation.",
        "Monitor aktiv – die Rolle ist exklusiv belegt.": "Monitor active – the role is exclusively assigned.",
        "Verbindung unterbrochen · Rolle freigeben": "Connection interrupted · release role",
        "Pagerquittierung nicht möglich: keine Serververbindung.": "Pager acknowledgement unavailable: no server connection.",
        "Pagerfreigabe nicht möglich: keine Serververbindung.": "Pager release unavailable: no server connection.",
        "Pacer-Befehl fehlgeschlagen.": "Pacer command failed.",
        "Aktion nicht protokolliert:": "Action not logged:",
        "AED-Analyse beim Beenden des AED-Modus abgebrochen.": "AED analysis cancelled when exiting AED mode.",
        "AED-Modus beendet. Reanimationszeit und AED-Statistik bleiben erhalten.": "AED mode ended. CPR time and AED statistics are retained.",
        "Defibrillationselektroden anschließen.": "Connect the defibrillation pads.",
        "AED-Analyse nicht möglich: Defibrillationselektroden nicht angeschlossen.": "AED analysis unavailable: defibrillation pads are not connected.",
        "AED empfiehlt Schock; Energie automatisch auf 200 Joule eingestellt.": "AED advises a shock; energy automatically set to 200 joules.",
        "Fehler bei der Energieauswahl.": "Error selecting energy.",
        "AED-Analyse abgeschlossen:": "AED analysis completed:",
        "– Rhythmus:": "– Rhythm:",
        "ENERGIE GEWÄHLT:": "ENERGY SELECTED:",
        "Taviq LB15-Gerät für EKG-Overlays nicht gefunden.": "Taviq LB15 device not found for ECG overlays.",
        "EKG-Aufzeichnung gespeichert:": "ECG recording saved:",
        "EKG-Archiv aktualisiert:": "ECG archive updated:",
        "FÜR DIESE KURVE KEINE OPTIONEN": "NO OPTIONS FOR THIS WAVEFORM",
        "Monitor-Verlauf konnte nicht gespeichert werden:": "Could not save monitor timeline:",
        "Taviq LB15 mit Simulationsserver verbunden.": "Taviq LB15 connected to the simulation server.",
        "Initialer Monitorzustand konnte nicht geladen werden:": "Could not load the initial monitor state:",
        "Monitor-Verbindung fehlgeschlagen:": "Monitor connection failed:",
        "Atemweg": "Airway",
        "Kritisches Ereignis": "Critical event",
        "Kritische Momente": "Critical events",
        "AED-Analyse": "AED analysis",
        "Reanimationsrhythmus": "Resuscitation rhythm",
        "Schockabgabe": "Shock delivery",
        "Schock": "Shock",
        "Analyse": "Analysis",

        // Teilnehmer / Taviq LB15-Monitor
        "FUNKEMPFÄNGER": "PAGER",
        "DIGITALER MELDEEMPFÄNGER": "DIGITAL PAGER",
        "BEREITSCHAFT": "STANDBY",
        "EINSATZMELDUNG": "INCIDENT MESSAGE",
        "EINSATZINFORMATION": "INCIDENT INFORMATION",
        "STICHWORT": "KEYWORD",
        "EINSATZADRESSE": "INCIDENT ADDRESS",
        "EMPFANG BEREIT": "READY TO RECEIVE",
        "QUITTIEREN": "ACKNOWLEDGE",
        "← ZURÜCK ZUR STARTSEITE": "← BACK TO HOME",
        "LINKES BEDIENFELD": "LEFT CONTROL PANEL",
        "MONITOR-DISPLAY": "MONITOR DISPLAY",
        "VITALWERTE": "VITALS",
        "KURVEN": "WAVEFORMS",
        "EINSTELLUNGS-OVERLAY": "SETTINGS OVERLAY",
        "EINSTELLUNGEN": "SETTINGS",
        "AUSWAHL": "SELECT",
        "DREHEN: AUSWÄHLEN · DRÜCKEN: BESTÄTIGEN": "TURN: SELECT · PRESS: CONFIRM",
        "FUNKTIONS-OVERLAY": "FUNCTION OVERLAY",
        "DEFIBRILLATIONSELEKTRODEN ANSCHLIESSEN": "CONNECT DEFIBRILLATION PADS",
        "Elektroden auf dem Brustkorb anlegen": "Place the pads on the patient's chest",
        "TRANSCUTANEOUS PACING": "TRANSCUTANEOUS PACING",
        "STROM": "CURRENT",
        "FREQUENZ": "RATE",
        "Pacer bereit": "Pacer ready",
        "PACER startet · SYNC synchronisiert · RATE/CURRENT wählen den Wert · Drehrad drehen und drücken zum Übernehmen · START stoppt/startet": "PACER starts · SYNC synchronizes · RATE/CURRENT select the value · Turn and press the dial to apply · START stops/starts",
        "RATE oder CURRENT wählen · DREHEN: WERT ÄNDERN · DRÜCKEN: WERT ÜBERNEHMEN": "Select RATE or CURRENT · TURN: CHANGE VALUE · PRESS: APPLY VALUE",
        "AED / REANIMATIONS-MODUS": "AED / RESUSCITATION MODE",
        "DEFIBRILLATOR": "DEFIBRILLATOR",
        "ENERGIEAUSWAHL": "ENERGY SELECTION",
        "ENERGIE MIT DEM DREHRAD EINSTELLEN": "SET ENERGY USING THE DIAL",
        "LADEVORGANG": "CHARGING",
        "LADE...": "CHARGING...",
        "BITTE WARTEN": "PLEASE WAIT",
        "SCHOCK BEREIT": "SHOCK READY",
        "SCHOCK ABGEBEN": "DELIVER SHOCK",
        "SCHOCKTASTE 1 SEKUNDEN GEDRÜCKT HALTEN": "HOLD THE SHOCK BUTTON FOR 1 SECOND",
        "PATIENTENKONTAKT PRÜFEN": "CHECK PATIENT CONTACT",
        "12-KANAL-EKG": "12-LEAD ECG",
        "12 Ableitungen": "12 leads",
        "12-Kanal": "12-lead",
        "SpO2": "SpO₂",
        "CO2": "CO₂",
        "Letzte Messung: --": "Last measurement: --",
        "HF: -- /min": "HR: -- /min",
        "LANGER RHYTHMUSSTREIFEN II": "LONG RHYTHM STRIP II",
        "II – Rhythmusstreifen": "II – Rhythm strip",
        "DISPLAY-FUSSZEILE": "DISPLAY FOOTER",
        "SYSTEM BEREIT": "SYSTEM READY",
        "DRUCKER UND EKG-ARCHIV": "PRINTER AND ECG ARCHIVE",
        "EKG-ARCHIV": "ECG ARCHIVE",
        "RECHTES BEDIENFELD": "RIGHT CONTROL PANEL",
        "DREHRAD UNTEN RECHTS": "DIAL AT BOTTOM RIGHT",
        "DREHEN / DRÜCKEN": "TURN / PRESS",
        "PAUSENANZEIGE: wird ausschließlich durch den Dozenten gesteuert": "PAUSE INDICATOR: controlled by the instructor only",
        "SIMULATION PAUSIERT": "SIMULATION PAUSED",
        "Die Patientensimulation wurde durch den Dozenten angehalten.": "The patient simulation has been paused by the instructor.",
        "Bitte warte. Die Simulation wird ohne Zustandsverlust fortgesetzt.": "Please wait. The simulation will resume without losing its state.",
        "ALARMIERUNG BEENDET": "ALERT ENDED",
        "PACER EINGESCHALTET": "PACER ON",
        "PACER AUSGESCHALTET": "PACER OFF",
        "PACER-STEUERUNG · RATE / CURRENT · SYNC · PAUSE": "PACER CONTROL · RATE / CURRENT · SYNC · PAUSE",
        "REANIMATION – ÜBERSICHT": "RESUSCITATION – OVERVIEW",
        "STROM ausgewählt – Drehrad drehen, anschließend drücken.": "CURRENT selected – turn the dial, then press.",
        "FREQUENZ ausgewählt – Drehrad drehen, anschließend drücken.": "RATE selected – turn the dial, then press.",
        "Stromstärke": "Current",
        "übernommen.": "applied.",
        "PACING AKTIV · CAPTURE": "PACING ACTIVE · CAPTURE",
        "PACING AKTIV · KEIN CAPTURE": "PACING ACTIVE · NO CAPTURE",
        "Pacer bereit / pausiert": "Pacer ready / paused",
        "Bitte zuerst SYNC aktivieren.": "Please activate SYNC first.",
        "Pacing nicht möglich: Defibrillationselektroden sind nicht angeschlossen.": "Pacing unavailable: defibrillation pads are not connected.",
        "ELEKTRODEN ANSCHLIESSEN": "CONNECT PADS",
        "Noch kein Capture. Stromstärke anpassen.": "No capture yet. Adjust current.",
        "Pacing beendet – ursprünglicher Rhythmus wiederhergestellt.": "Pacing ended – original rhythm restored.",
        "Pacing pausiert – ursprünglicher Rhythmus wiederhergestellt. PAUSE erneut drücken zum Neustart.": "Pacing paused – original rhythm restored. Press PAUSE again to restart.",
        "REANIMATION – ÜBERSICHT": "RESUSCITATION – OVERVIEW",
        "ANALYSE": "ANALYSIS",
        "AED: RHYTHMUSANALYSE ERNEUT DURCHFÜHREN": "AED: REPEAT RHYTHM ANALYSIS",
        "120-Sekunden-CPR-Zyklus abgeschlossen – erneute AED-Rhythmusanalyse erforderlich.": "120-second CPR cycle completed – repeat AED rhythm analysis required.",
        "Zwei Minuten Reanimation abgeschlossen. Rhythmus erneut analysieren. Patienten nicht berühren.": "Two minutes of CPR completed. Analyze the rhythm again. Do not touch the patient.",
        "AED-Analyse beim Beenden des AED-Modus abgebrochen.": "AED analysis cancelled when exiting AED mode.",
        "AED-Modus beendet. Reanimationszeit und AED-Statistik bleiben erhalten.": "AED mode ended. CPR time and AED statistics are retained.",
        "AED-MODUS BEENDET": "AED MODE ENDED",
        "TAVIQ LB15 ALARM": "TAVIQ LB15 ALARM",
        "TAVIQ LB15 ALARM BEENDET": "TAVIQ LB15 ALARM ENDED",
        "ALARM AKTIV": "ALARM ACTIVE",
        "KEIN AKTIVER ALARM": "NO ACTIVE ALARM",
        "ALARM QUITTIERT": "ALARM ACKNOWLEDGED",
        "SCHOCK EMPFOHLEN": "SHOCK ADVISED",
        "KEIN SCHOCK EMPFOHLEN": "NO SHOCK ADVISED",
        "SCHOCK ABGEGEBEN": "SHOCK DELIVERED",
        "ANALYSE LÄUFT": "ANALYSIS IN PROGRESS",
        "BEREIT FÜR ANALYSE": "READY FOR ANALYSIS",
        "AED: RHYTHMUSANALYSE": "AED: RHYTHM ANALYSIS",
        "CPR SOFORT FORTSETZEN": "RESUME CPR IMMEDIATELY",
        "ALARM": "ALARM",
        "KURVE AUSGEWÄHLT": "WAVEFORM SELECTED",
        "AUSGEWÄHLT": "SELECTED",
        "QRS-Lautstärke": "QRS volume",
        "Defi-Elektroden": "Defibrillation pads",
        "EKG-EINSTELLUNGEN": "ECG SETTINGS",
        "EINSTELLUNGEN GEÖFFNET": "SETTINGS OPENED",
        "EINSTELLUNGEN GESCHLOSSEN": "SETTINGS CLOSED",
        "WERT ÄNDERN": "CHANGE VALUE",
        "DREHEN: WERT ÄNDERN · DRÜCKEN: ÜBERNEHMEN": "TURN: CHANGE VALUE · PRESS: APPLY",
        "DREHEN: AUSWÄHLEN · DRÜCKEN: BEARBEITEN": "TURN: SELECT · PRESS: EDIT",
        "NIBP-MESSUNG BEREITS AKTIV": "NIBP MEASUREMENT ALREADY ACTIVE",
        "NIBP-MESSUNG GESTARTET": "NIBP MEASUREMENT STARTED",
        "NIBP – MESSUNG ABGESCHLOSSEN": "NIBP – MEASUREMENT COMPLETE",
        "NIBP – MESSUNG FEHLGESCHLAGEN": "NIBP – MEASUREMENT FAILED",
        "AED: RHYTHMUSANALYSE": "AED: RHYTHM ANALYSIS",
        "CPR SOFORT FORTSETZEN": "RESUME CPR IMMEDIATELY",
        "SCHOCKTASTE GEDRÜCKT HALTEN": "PRESS AND HOLD THE SHOCK BUTTON",
        "LADEVORGANG ABGESCHLOSSEN": "CHARGING COMPLETE",
        "DREHRAD DREHEN": "TURN THE DIAL",
        "DRÜCKEN ZUM BESTÄTIGEN": "PRESS TO CONFIRM",
        "EKG-ARCHIV GEÖFFNET": "ECG ARCHIVE OPENED",
        "Öffnen": "Open",
        "Drucken": "Print",
        "NIBP – MANSCHETTE WIRD GEFÜLLT": "NIBP – INFLATING CUFF",
        "NIBP – MESSUNG LÄUFT": "NIBP – MEASUREMENT IN PROGRESS",
        "ÜBERNOMMEN": "APPLIED",
        "ANALYSE LÄUFT": "ANALYSIS IN PROGRESS",
        "PATIENTEN NICHT BERÜHREN": "DO NOT TOUCH THE PATIENT",
        "ERNEUTE ANALYSE ERFORDERLICH": "REPEAT ANALYSIS REQUIRED",
        "2 MINUTEN CPR ABGESCHLOSSEN – RHYTHMUS ANALYSIEREN": "2 MINUTES OF CPR COMPLETED – ANALYZE RHYTHM",
        "SCHOCK ABGEGEBEN": "SHOCK DELIVERED",
        "SCHOCK EMPFOHLEN": "SHOCK ADVISED",
        "KEIN SCHOCK EMPFOHLEN": "NO SHOCK ADVISED",
        "BEREIT FÜR ANALYSE": "READY FOR ANALYSIS",
        "Defibrillationselektroden anschließen.": "Connect the defibrillation pads.",
        "AED-Analyse": "AED analysis",
        "Analyse läuft. Patienten nicht berühren.": "Analysis in progress. Do not touch the patient.",
        "Schock empfohlen": "Shock advised",
        "Kein Schock empfohlen": "No shock advised",
        "Schock empfohlen. Lade auf 200 Joule. Patienten nicht berühren.": "Shock advised. Charging to 200 joules. Do not touch the patient.",
        "Kein Schock empfohlen. Reanimation fortsetzen.": "No shock advised. Continue CPR.",
        "Kein Schock empfohlen – CPR fortsetzen": "No shock advised – continue CPR",
        "PATIENTEN NICHT BERÜHREN – SCHOCK ABGEBEN": "DO NOT TOUCH THE PATIENT – DELIVER SHOCK",
        "ALLE PERSONEN ZURÜCKTRETEN. SCHOCKTASTE 1 SEKUNDE HALTEN.": "ALL PERSONS STAND CLEAR. HOLD THE SHOCK BUTTON FOR 1 SECOND.",
        "Ladevorgang abgeschlossen. Patienten nicht berühren. Schocktaste gedrückt halten.": "Charging complete. Do not touch the patient. Press and hold the shock button.",
        "Schock abgegeben": "Shock delivered",
        "SCHOCK ERFOLGREICH ABGEGEBEN": "SHOCK DELIVERED SUCCESSFULLY",
        "Schock abgegeben – CPR sofort fortsetzen": "Shock delivered – resume CPR immediately",
        "Schock abgegeben. Reanimation sofort fortsetzen.": "Shock delivered. Resume CPR immediately.",
        "Bitte stillhalten – EKG wird aufgezeichnet": "Please remain still – ECG is being recorded",
        "EKG-KURVE NICHT SICHTBAR – AUFZEICHNUNG NICHT MÖGLICH": "ECG WAVEFORM NOT VISIBLE – RECORDING NOT POSSIBLE",
        "EKG-AUFZEICHNUNG NICHT MÖGLICH": "ECG RECORDING NOT POSSIBLE",
        "EKG-AUFZEICHNUNG LÄUFT BEREITS": "ECG RECORDING ALREADY IN PROGRESS",
        "VERBINDUNG WIRD HERGESTELLT – EKG-BEREITSTELLUNG…": "CONNECTING – PREPARING ECG…",
        "EKG AUFGEZEICHNET – SPEICHERE DATENSATZ": "ECG RECORDED – SAVING DATA",
        "VERBINDUNG UNTERBROCHEN – EKG WIRD NACHVERBUNDEN GESPEICHERT": "CONNECTION LOST – ECG WILL BE SAVED AFTER RECONNECTION",
        "Keine Serverantwort innerhalb von 12 Sekunden.": "No server response within 12 seconds.",
        "Der Server hat den Speichervorgang nicht bestätigt.": "The server did not confirm the save operation.",
        "EKG NICHT GESPEICHERT": "ECG NOT SAVED",
        "12-KANAL-EKG AUFGEZEICHNET UND GESPEICHERT": "12-LEAD ECG RECORDED AND SAVED",
        "KEIN GESPEICHERTES EKG VORHANDEN": "NO SAVED ECG AVAILABLE",
        "Noch keine EKG-Aufzeichnungen vorhanden.": "No ECG recordings available yet.",
        "EKG-ARCHIV GEÖFFNET": "ECG ARCHIVE OPENED",
        "Analyse läuft": "Analysis in progress",
        "Analysetaste gedrückt – Analyse gestartet": "Analyze button pressed – analysis started",
        "Analysetaste gedrückt – Analyse beendet": "Analyze button pressed – analysis ended",
        "ANALYSE AKTIV": "ANALYSIS ACTIVE",
        "ANALYSE BEENDET": "ANALYSIS ENDED",
        "CPR-Taste gedrückt / CPR-Anzeige geöffnet": "CPR button pressed / CPR display opened",
        "Beenden": "End",
        "Optionen": "Options",
        "FÜR DIESE KURVE KEINE OPTIONEN": "NO OPTIONS FOR THIS WAVEFORM",
        "BETÄTIGT": "PRESSED",
        "Monitor ausgeschaltet": "Monitor switched off",
        "AED-Modus durch Ausschalten des Monitors beendet.": "AED mode ended because the monitor was switched off.",
        "MONITOR AUS": "MONITOR OFF",
        "Simulation beendet": "Simulation ended",
        "Abschluss wird bestätigt ...": "Confirming completion ...",
        "Simulation abschließen": "Complete simulation",
        "Erneut bestätigen": "Confirm again",
        "Die Auswertung konnte nicht geöffnet werden.": "The report could not be opened.",
        "VERBUNDEN – WARTE AUF SIMULATION": "CONNECTED – WAITING FOR SIMULATION",
        "AED-Analyse abgebrochen: Defibrillationselektroden entfernt.": "AED analysis cancelled: defibrillation pads removed.",

        // Auswertung
        "Simulationsauswertung": "Simulation report",
        "Abgeschlossene Taviq LB15-Patientensimulation": "Completed Taviq LB15 patient simulation",
        "Helferhandlung": "Rescuer action",
        "Auswertung drucken": "Print report",
        "ZEITLICHER VERLAUF": "TIMELINE",
        "Vitalparameter": "Vital signs",
        "Aufgezeichnete Monitorwerte · Zeitachse ab Simulationsbeginn": "Recorded monitor values · timeline from simulation start",
        "Für diese Simulation liegen keine aufgezeichneten Verlaufswerte vor.": "No recorded timeline data is available for this simulation.",
        "Angezeigter Vitalparameter": "Displayed vital sign",
        "SpO₂": "SpO₂",
        "Blutdruck – systolisch": "Blood pressure – systolic",
        "Blutdruck – diastolisch": "Blood pressure – diastolic",
        "Einzelner Vitalparameter mit automatisch angepasster Skala.": "Single vital sign with an automatically adjusted scale.",
        "SIMULATIONSPROTOKOLL": "SIMULATION LOG",
        "Dokumentierte Ereignisse": "Documented events",
        "Dozentendokumentation mit Simulationszeit": "Instructor documentation with simulation time",
        "Simulationszeit": "Simulation time",
        "Uhrzeit": "Time",
        "Kategorie": "Category",
        "Ereignis": "Event",
        "Notiz": "Note",
        "Es wurden keine zusätzlichen Ereignisse dokumentiert.": "No additional events were documented.",
        "Nachbesprechung abschließen": "Finish debriefing",
        "Wenn alle Beteiligten die Auswertung angesehen haben, kann das Szenario gemeinsam beendet werden.": "Once all participants have reviewed the report, the scenario can be ended together.",
        "Szenario beenden und zur Startseite": "End scenario and return to home",
        "Taviq LB15 Patientensimulation · Nachbesprechung": "Taviq LB15 Patient Simulation · Debriefing",
        "Für diesen Parameter liegen keine Messwerte vor.": "No measurements are available for this parameter.",
        "· Gelb kennzeichnet eine HF-Erhöhung nach Capture.": "· Yellow indicates an increase in heart rate after capture.",
        "Sitzungs-ID fehlt. Bitte die Browser-Konsole prüfen.": "Session ID is missing. Please check the browser console.",
        "Die Sitzungsrolle ist ungültig. Bitte öffne die Auswertung erneut über TAVIQ.": "The session role is invalid. Please reopen the report through TAVIQ.",
        "Dein Sitzungstoken fehlt. Bitte tritt der Sitzung erneut bei.": "Your session token is missing. Please rejoin the session.",
        "Szenario wird beendet …": "Ending scenario …",
        "⚠️ KRITISCH": "⚠️ CRITICAL",
        "🫁 ATEMWEG": "🫁 AIRWAY",
        "SCHOCK": "SHOCK",
        "ANALYSE": "ANALYSIS",
        "REANIMATION": "RESUSCITATION",
        "AED-Analyse": "AED analysis",
        "AED-Analyse abgeschlossen:": "AED analysis completed:",
        "Rhythmus": "Rhythm",
        "Analyse läuft. Patienten nicht berühren.": "Analysis in progress. Do not touch the patient.",
        "Fehler beim Beenden der Simulation:": "Error ending the simulation:",
        "Beim Beenden der Simulation ist ein Fehler aufgetreten.": "An error occurred while ending the simulation.",

        // Sitzung / Verbindungsfehler
        "Deine Sitzungsverbindung fehlt. Bitte tritt der Simulation erneut bei.": "Your session connection is missing. Please rejoin the simulation.",
        "Deine Sitzungsverbindung ist nach der Wiederherstellung nicht mehr gültig. Möchtest du der Simulation erneut mit derselben Rolle beitreten?": "Your session connection is no longer valid after restoration. Would you like to rejoin the simulation with the same role?",
        "Die Sitzungsverbindung wurde nicht wiederhergestellt. Du wirst zur Startseite zurückgeleitet.": "The session connection could not be restored. You will be redirected to the home page.",
        "Diese Rolle wurde inzwischen von einer anderen Person übernommen. Bitte tritt der Simulation erneut über die Startseite bei.": "This role has since been taken by someone else. Please rejoin the simulation from the home page.",
        "Die Simulation existiert nicht mehr oder wurde bereits geschlossen.": "The simulation no longer exists or has already been closed.",
        "Die Sitzungsverbindung konnte nicht wiederhergestellt werden.": "The session connection could not be restored.",
        "Deine Sitzungsverbindung wurde serverseitig freigegeben oder ist nicht mehr gültig. Bitte tritt der Simulation erneut bei.": "Your session connection was released by the server or is no longer valid. Please rejoin the simulation.",
        "Die Simulation wurde nicht gefunden oder inzwischen beendet. Bitte kehre zur Startseite zurück.": "The simulation could not be found or has ended. Please return to the home page.",
        "Heartbeat fehlgeschlagen.": "Heartbeat failed.",
        "Sitzungstoken nicht gefunden. Die Sitzung konnte nicht regulär verlassen werden.": "Session token not found. The session could not be left normally.",
        "Kein Sitzungstoken für den Taviq LB15-Monitor gefunden.": "No session token found for the Taviq LB15 monitor.",
        "Ausdruck schließen": "Close printout",
        "Archiv schließen": "Close archive",
        "Diese Sitzung wurde bereits geschlossen.": "This session has already been closed.",
        "Sitzung nicht gefunden.": "Session not found.",
        "Ein Sitzungsname ist erforderlich.": "A session name is required.",
        "Die Eingabe ist zu lang.": "The input is too long.",
        "Ungültige Rolle.": "Invalid role.",
        "Diese Rolle ist bereits belegt.": "This role is already assigned.",
        "Beide Teilnehmer sind noch verbunden.": "Both participants are still connected.",
        "Die Simulation wurde noch nicht von beiden Beteiligten bestätigt.": "The simulation has not yet been confirmed by both participants.",
        "Dozentenverbindung nicht gültig.": "Instructor connection is invalid.",
        "Der Monitor ist noch verbunden. Eine Freigabe ist erst nach Verbindungsverlust möglich.": "The monitor is still connected. It can only be released after the connection is lost.",
        "Ungültige Verbindung.": "Invalid connection.",
        "Verbindung nicht mehr gültig.": "Connection is no longer valid.",
        "Ungültige Anfrage.": "Invalid request.",
        "Authentifizierungsdaten fehlen.": "Authentication data is missing.",
        "Ungültige oder fehlende Sitzungsrolle.": "Invalid or missing session role.",
        "Sitzungstoken fehlt. Bitte erneut der Sitzung beitreten.": "Session token is missing. Please rejoin the session.",
        "Nicht autorisiert: Sitzungsrolle oder Token ist ungültig.": "Unauthorized: session role or token is invalid.",
        "Ungültige ETCO2-Pathologie.": "Invalid ETCO2 pathology.",
        "Nicht autorisiert.": "Unauthorized.",
        "Ungültige Restzeit.": "Invalid remaining time.",
        "Simulation ist bereits beendet.": "Simulation has already ended.",
        "Monitorverbindung nicht mehr gültig.": "Monitor connection is no longer valid.",
        "Nur der Monitor darf Helferaktionen übermitteln.": "Only the monitor can submit rescuer actions.",
        "Aktion ohne Bezeichnung.": "Action has no title.",
        "Die Simulation nimmt keine Aktionen mehr an.": "The simulation is no longer accepting actions.",
        "Nur der Dozent darf Ereignisse dokumentieren.": "Only the instructor can document events.",
        "Die Simulation nimmt keine Ereignisse mehr an.": "The simulation is no longer accepting events.",
        "Dozentenverbindung nicht mehr gültig.": "Instructor connection is no longer valid.",
        "Nur der Dozent darf die Simulation beenden.": "Only the instructor can end the simulation.",
        "Die Beendigung wurde bereits ausgelöst.": "Termination has already been triggered.",
        "Möchtest du die Simulation wirklich verlassen und zur Startseite zurückkehren?": "Do you really want to leave the simulation and return to the home page?",
        "SITZUNG WIRD VERLASSEN ...": "LEAVING SESSION ...",
        "Abmeldung fehlgeschlagen.": "Sign-out failed.",
        "Die Sitzung konnte nicht verlassen werden. Bitte versuche es erneut.": "The session could not be left. Please try again.",

        // Monitor-Auswahl / weitere Seiten
        "Bitte Monitorsystem wählen": "Please select a monitor system",
        "Monitorauswahl": "Monitor selection",
        "Überschrift": "Heading",
        "Zurück-Button": "Back button",
        "← Zurück zu Taviq - Patientensimulation": "← Back to Taviq - Patient Simulation",
        "← Zurück zur Startseite": "← Back to home page",
        "Angaben gemäß § 5 Digitale-Dienste-Gesetz (DDG)": "Information pursuant to Section 5 of the German Digital Services Act (DDG)",
        "Hauptverantwortlicher für \"Taviq - Patientensimulation\"": "Main person responsible for \"Taviq - Patient Simulation\"",
        "Anschrift:": "Address:",
        "Eine Anschrift kann bei Bedarf per Email-Konakt mitgeteilt werden.": "An address can be provided by email upon request.",
        "Kontakt": "Contact",
        "E-Mail:": "E-mail:",
        "10. November 2026": "November 10, 2026",
        "07. November 2026": "November 7, 2026",
        "06. November 2026": "November 6, 2026",
        "Taviq – Startseite": "Taviq – Home",
        "Hinweis zur technischen Entwicklung": "Note on technical development",
        "Der Quellcode von \"Taviq - Patientensimulation\" wurde mit ChatGPT (OpenAI) erstellt. ChatGPT war maßgeblich an der Konzeption und technischen Entwicklung des Simulators beteiligt. Hannes Freitag hat die fachlichen und inhaltlichen Anforderungen eingebracht und die Ergebnisse, sowohl Code als auch medizinisch, insbesondere aus fachlicher Sicht geprüft und verantwortet. Falls Codeblöcke oder Funktionen nicht verwendet werden sollten, ist eine Entfernung jederzeit auf Anfrage per Mail möglich.": "The source code for \"Taviq - Patient Simulation\" was created with ChatGPT (OpenAI). ChatGPT played a significant role in the concept and technical development of the simulator. Hannes Freitag contributed the professional and content requirements and reviewed and takes responsibility for the results, including both code and medical content, particularly from a professional perspective. Any code blocks or functions that should not be used can be removed at any time upon request by email.",
        "Alle wichtigen Neuerungen, Erweiterungen und Entwicklungsschritte von Taviq auf einen Blick.": "An overview of all important updates, enhancements and development milestones of Taviq.",
        "Stabilitäts- und Funktionsupdate": "Stability and functionality update",
        "BETA-UPDATE": "BETA UPDATE",
        "Version Beta 1.2": "Version Beta 1.2",
        "Beta 1.2": "Beta 1.2",
        "Beta 1.2 verbessert die Zuverlässigkeit der Sitzungsverwaltung, die Steuerung der Simulation und die Verbindung zwischen Dozentenansicht und Taviq LB15-Monitor.": "Beta 1.2 improves session management reliability, simulation control and the connection between the instructor view and the Taviq LB15 monitor.",
        "Sitzungsverwaltung": "Session management",
        "Stabilerer Sitzungsbeitritt und Schutz vor doppelten Sitzungen": "More reliable session joining and protection against duplicate sessions",
        "Verbesserte Aktualisierung der Sitzungsliste": "Improved session list updates",
        "Zuverlässige Wiederherstellung nach Browsernavigation und Rückkehr zur Seite": "Reliable recovery after browser navigation and returning to the page",
        "Simulation pausieren": "Pause simulation",
        "Neuer Pausieren-/Fortsetzen-Button auf der Dozentenseite": "New pause/resume button on the instructor page",
        "Pausenanzeige auf dem Taviq LB15-Monitor": "Pause indicator on the Taviq LB15 monitor",
        "Fortsetzung an der zuvor pausierten Stelle": "Resume from the point where the simulation was paused",
        "Monitor und Gerätefunktionen": "Monitor and device functions",
        "Sauberes Beenden laufender AED- und Reanimationsabläufe beim Ausschalten": "Properly stop ongoing AED and resuscitation processes when switching off",
        "Pacing und NIBP werden beim Ausschalten zuverlässig deaktiviert": "Pacing and NIBP are reliably disabled when switching off",
        "Verbindung und Synchronisierung": "Connection and synchronization",
        "Gespeicherte Simulationseinstellungen bleiben nach einer Wiederverbindung erhalten": "Saved simulation settings are retained after reconnection",
        "EKG-Patch- und SpO₂-Sensoränderungen werden zuverlässig übertragen": "ECG electrode and SpO₂ sensor changes are reliably transmitted",
        "Aktuelle Monitor- und Sitzungsdaten werden beim Verbinden zuverlässig abgeglichen": "Current monitor and session data are reliably synchronized on connection",
        "Einstellungen und Eingaben": "Settings and inputs",
        "Simulationseinstellungen werden korrekt an den Monitor übermittelt": "Simulation settings are correctly transmitted to the monitor",
        "Verbesserte Blutdruckprüfung mit separater Grenze für den diastolischen Wert": "Improved blood pressure validation with a separate limit for the diastolic value",
        "Schwerpunkt:": "Focus:",
        "Mehr Stabilität im laufenden Betrieb und eine zuverlässigere Zusammenarbeit zwischen Dozenten-PC und Monitor.": "Greater runtime stability and more reliable interaction between the instructor PC and monitor.",
        "Design- und Funktionserweiterung": "Design and functionality improvements",
        "Version Beta 1.1": "Version Beta 1.1",
        "Beta 1.1 erweitert Taviq um Verbesserungen an der Dozentenoberfläche und zusätzliche Funktionen für die physiologische Simulation.": "Beta 1.1 adds improvements to the instructor interface and additional features for physiological simulation.",
        "Dozentenseite": "Instructor page",
        "Anpassen des Designs der Dozentenseite": "Updated instructor page design",
        "SpO₂-Sensor": "SpO₂ sensor",
        "Hinzufügen der Funktionalität des losen SpO₂-Sensors": "Added support for a disconnected SpO₂ sensor",
        "Anpassung und Ergänzung der Kurvenformen und Pathologien des etCO₂": "Adjusted and expanded etCO₂ waveforms and pathologies",
        "Verbesserte Bedienbarkeit und realistischere Darstellung zusätzlicher physiologischer Zustände.": "Improved usability and more realistic representation of additional physiological states.",
        "Erstveröffentlichung": "Initial release",
        "RELEASE": "RELEASE",
        "Version Beta 1.0": "Version Beta 1.0",
        "Beta 1.0": "Beta 1.0",
        "Mit Version Beta 1.0 erscheint die erste vollständige Grundversion von Taviq. Sie verbindet die Sitzungsverwaltung, eine umfangreiche Dozentensteuerung, einen nachgebildeten Taviq LB15-Monitor und die strukturierte Auswertung einer Simulation in einer gemeinsamen Anwendung.": "Beta 1.0 is the first complete baseline version of Taviq. It combines session management, extensive instructor controls, a simulated Taviq LB15 monitor and structured simulation reporting in one application.",
        "Startseite & Sitzungsverwaltung": "Home page & session management",
        "Zentrale Startseite als Simulation Hub": "Central home page as the Simulation Hub",
        "Erstellen und Verwalten von Simulationssitzungen": "Create and manage simulation sessions",
        "Getrennte Zugänge für Dozenten- und Monitoransicht": "Separate access for instructor and monitor views",
        "Dozentenansicht": "Instructor view",
        "Steuerung und Anpassung der Vitalparameter": "Control and adjust vital signs",
        "Simulation verschiedener EKG-Pathologien": "Simulate various ECG pathologies",
        "Steuerung von Reanimationsmaßnahmen": "Control resuscitation procedures",
        "Dokumentationsmöglichkeiten während der Simulation": "Documentation options during the simulation",
        "Pager-Alarmierung mit individuellen Einsatzinformationen": "Pager alerts with custom incident information",
        "Taviq LB15-Monitorsimulation": "Taviq LB15 monitor simulation",
        "Bedienoberfläche angelehnt an den Taviq LB15": "User interface modeled on the Taviq LB15",
        "Darstellung von fünf physiologischen Kurven": "Display of five physiological waveforms",
        "6-Kanal- und 12-Kanal-EKG": "6-lead and 12-lead ECG",
        "Simulierte Defibrillation und Schrittmacherfunktion (Pacer)": "Simulated defibrillation and pacing function",
        "Simulationsauswertung": "Simulation report",
        "Abgeschlossene Taviq LB15-Patientensimulation": "Completed Taviq LB15 patient simulation",
        "Helferhandlung": "Rescuer action",
        "Auswertungsseite zur Nachbereitung der Simulation": "Report page for simulation debriefing",
        "Simulationsprotokoll mit dokumentiertem Verlauf und relevanten Ereignissen": "Simulation log with recorded timeline and relevant events",
        "Meilenstein:": "Milestone:",
        "Version Beta 1.0 schafft die technische und funktionale Grundlage für die weitere Entwicklung von Taviq.": "Beta 1.0 establishes the technical and functional foundation for the further development of Taviq.",
        "Fallvorlagen und Szenarioalbum": "Case templates and scenario album",
        "Version Beta 1.4": "Version Beta 1.4",
        "Beta 1.4": "Beta 1.4",
        "Beta 1.4 ergänzt TAVIQ um lokale Fallvorlagen, die Dozenten selbst erstellen und in einer Albumansicht für neue Simulationen auswählen können.": "Beta 1.4 adds local case templates that instructors can create themselves and select from an album-style view when setting up a new simulation.",
        "Vorlagen erstellen und verwalten": "Create and manage templates",
        "Fragebogen für Szenario, Startvitalwerte, EKG und Alarmierung": "Questionnaire for the scenario, initial vital signs, ECG, and dispatch alert",
        "Vorlagen auf einer eigenen Seite erstellen, bearbeiten und löschen": "Create, edit, and delete templates on a dedicated page",
        "Die Vorlagenverwaltung ist auf dem TAVIQ-Rechner verfügbar": "Template management is available on the TAVIQ computer",
        "Szenarioalbum im Erstellen-Popup": "Scenario album in the creation dialog",
        "Vorlagen mit Titel und Beschreibung auswählen": "Choose templates by title and description",
        "Optionales Albumfoto wird als Titelbild angezeigt; ohne Foto erscheinen die Initialen": "Optional album photos appear as covers; initials appear when no photo is provided",
        "Vitalwerte, EKG und Alarmierung werden übernommen, Name und Beschreibung der Simulation bleiben frei": "Vital signs, ECG, and dispatch alert are applied while the simulation name and description remain up to the user",
        "Einfach teilbare .bp-Dateien": "Easy-to-share .bp files",
        "Vorlagen liegen als JSON-Dateien im Ordner „Blueprints“": "Templates are stored as JSON files in the “Blueprints” folder",
        "Fehlt der Ordner, legt TAVIQ ihn mit einer Beispielvorlage an": "If the folder is missing, TAVIQ creates it with a sample template",
        "Albumfotos werden in der Vorlagendatei gespeichert; vorhandene ältere Vorlagen werden übernommen": "Album photos are embedded in the template file; existing legacy templates are imported",
        "Wiederverwendbare Szenarien schnell vorbereiten, übersichtlich auswählen und mit eigenen Albumfotos kennzeichnen.": "Prepare reusable scenarios quickly, choose them at a glance, and distinguish them with custom album photos.",
        "Mehrsprachigkeit und Bedienkomfort": "Multilingual support and usability",
        "Beta 1.3 erweitert Taviq um eine zentrale Mehrsprachigkeitsfunktion. Die Benutzeroberfläche kann auf Deutsch oder Englisch verwendet werden. Die Sprachverwaltung ist so aufgebaut, dass weitere Sprachen später ergänzt werden können.": "Beta 1.3 adds centralized multilingual support to Taviq. The user interface can be used in German or English. The language system is designed so that additional languages can be added later.",
        "Flexible Sprachauswahl": "Flexible language selection",
        "Sprachauswahl als Dropdown-Menü auf der Startseite": "Language selection via a dropdown menu on the home page",
        "Deutsch und Englisch als verfügbare Oberflächensprachen": "German and English available as interface languages",
        "Die gewählte Sprache wird auf dem jeweiligen Gerät gespeichert": "The selected language is saved on each device",
        "Erweiterbare Sprachverwaltung": "Extensible language management",
        "Zentrale Verwaltung der verfügbaren Sprachen und Übersetzungen": "Central management of available languages and translations",
        "Weitere Sprachen können später ergänzt werden": "Additional languages can be added later",
        "Fehlende Übersetzungen werden automatisch auf Deutsch zurückgeführt": "Missing translations automatically fall back to German",
        "Sprachsperre während der Simulation": "Language locked during the simulation",
        "Nach dem Beitritt zu einer Simulation ist die Sprachauswahl gesperrt": "Language selection is locked after joining a simulation",
        "Die Auswahl wird nach dem vollständigen Sitzungsabschluss wieder freigegeben": "Language selection is unlocked after the session has been fully completed",
        "Dozent und Teilnehmer können ihre Sprache unabhängig voneinander wählen": "Instructor and participant can choose their languages independently",
        "Eine durchgängige und erweiterbare Sprachumschaltung, ohne die Simulationsabläufe oder die Synchronisierung der Sitzungsdaten zu verändern.": "A consistent and extensible language switch without changing simulation workflows or session data synchronization."
    };

    // Übersetzungswörterbücher nach Sprachcode. Nicht vorhandene Einträge
    // oder noch nicht hinterlegte Sprachen fallen immer auf Deutsch zurück.
    const TRANSLATIONS = { en: EN };

    const PATTERNS = [
        [/^(.* · )Gerade eben$/, "$1Just now"],
        [/^(.* · )Vor (\d+) Minuten$/, "$1$2 minutes ago"],
        [/^(.* · )Vor (\d+) Stunden$/, "$1$2 hours ago"],
        [/^(.* · )Vor (\d+) Tagen$/, "$1$2 days ago"],
        [/^Vor (\d+) Minuten$/, "$1 minutes ago"],
        [/^Vor (\d+) Stunden$/, "$1 hours ago"],
        [/^Vor (\d+) Tagen$/, "$1 days ago"],
        [/^(\d+) Sitzungen$/, "$1 sessions"],
        [/^(\d+) Sitzung$/, "$1 session"],
        [/^Letzter Kontakt vor (\d+) Sekunden\. Tippen, um die reservierte Monitorrolle freizugeben\.$/, "Last contact $1 seconds ago. Tap to release the reserved monitor role."],
        [/^Kurvenform: (.+)$/, "Waveform: $1"],
        [/^Letzte Messung: (.+)$/, "Last measurement: $1"],
        [/^iPad-IP öffnen · (.+)$/, "Open iPad IP · $1"],
        [/^Simulationseinstellungen übertragen: (.+)$/, "Simulation settings sent: $1"],
        [/^Reanimationsrhythmus eingestellt: (.+)$/, "Resuscitation rhythm set: $1"],
        [/^NIBP-Messung abgeschlossen: (.+)$/, "NIBP measurement completed: $1"],
        [/^NIBP-Messung gestartet\. Initialdruck: (.+)$/, "NIBP measurement started. Initial pressure: $1"],
        [/^AED-Analyse abgeschlossen: (.+) – Rhythmus: (.+)$/, (_full, decision, rhythm) => `AED analysis completed: ${translateString(decision, "en")} – Rhythm: ${translateString(rhythm, "en")}`],
        [/^AED-Analyse abgeschlossen: (.+)$/, "AED analysis completed: $1"],
        [/^AED-Schock Nr\. (\d+) abgegeben$/, "AED shock no. $1 delivered"],
        [/^Reanimationsrhythmus eingestellt: (.+)$/, (_full, rhythm) => `Resuscitation rhythm set: ${translateString(rhythm, "en")}`],
        [/^CPR-Zyklus nach (.+) beendet: (.+); kumulierte Reanimationszeit: (.+)$/, (_full, duration, reason, total) => `CPR cycle ended after ${duration}: ${translateString(reason, "en")}; cumulative CPR time: ${total}`],
        [/^AED-Schock Nr\. (\d+)$/, "AED shock no. $1"],
        [/^Bitte einen Wert für (.+) eingeben\.$/, (_full, field) => `Please enter a value for ${translateString(field, "en")}.`],
        [/^Rhythmus übernommen: (.+)$/, (_full, rhythm) => `Rhythm applied: ${translateString(rhythm, "en")}`],
        [/^(.+) übernommen\.$/, (_full, label) => `${translateString(label, "en")} applied.`],
        [/^KURVE BESTÄTIGT: (.+)$/, (_full, label) => `WAVEFORM CONFIRMED: ${translateString(label, "en")}`],
        [/^(.+) ÜBERNOMMEN$/, (_full, label) => `${translateString(label, "en")} APPLIED`],
        [/^(.+) AUSGEWÄHLT$/, (_full, label) => `${translateString(label, "en")} SELECTED`],
        [/^(.+) BETÄTIGT$/, (_full, label) => `${translateString(label, "en")} PRESSED`],
        [/^KURVE AUSGEWÄHLT: (.+)$/, (_full, label) => `WAVEFORM SELECTED: ${translateString(label, "en")}`],
        [/^ENERGIE GEWÄHLT: (.+)$/, "ENERGY SELECTED: $1"],
        [/^Aktion nicht protokolliert: (.+)$/, "Action not logged: $1"],
        [/^Reanimationsrhythmus übertragen: (.+)$/, "Resuscitation rhythm sent: $1"],
        [/^Aktuelle Werte: (.+)$/, "Current values: $1"],
        [/^EKG-Aufzeichnung gespeichert: (.+)$/, "ECG recording saved: $1"],
        [/^EKG-Archiv aktualisiert: (.+)$/, "ECG archive updated: $1"],
        [/^Schock empfohlen\. Lade auf (\d+) Joule\. Patienten nicht berühren\.$/, "Shock advised. Charging to $1 joules. Do not touch the patient."],
        [/^AED-Schock Nr\. (\d+)$/, "AED shock no. $1"],
        [/^Analyse Nr\. (\d+)$/, "Analysis no. $1"],
        [/^EKG NICHT GESPEICHERT: (.+)$/, "ECG NOT SAVED: $1"],
        [/^EKG-AUFZEICHNUNG NICHT MÖGLICH: (.+)$/, "ECG RECORDING NOT POSSIBLE: $1"],
        [/^TAVIQ LB15 ALARM: (.+)$/, "TAVIQ LB15 ALARM: $1"],
        [/^TAVIQ LB15 ALARM BEENDET: (.+)$/, "TAVIQ LB15 ALARM ENDED: $1"]
    ];

    function safeStorageGet(key) {
        try {
            const value = window.localStorage.getItem(key);
            if (value !== null) return value;
        } catch (_) { /* local storage may be disabled */ }
        try { return window.sessionStorage.getItem(key); }
        catch (_) { return null; }
    }

    function safeStorageSet(key, value) {
        try { window.localStorage.setItem(key, value); return true; }
        catch (_) {
            try { window.sessionStorage.setItem(key, value); return true; }
            catch (_) { return false; }
        }
    }

    function safeStorageRemove(key) {
        try { window.localStorage.removeItem(key); }
        catch (_) { /* local storage may be disabled */ }
        try { window.sessionStorage.removeItem(key); }
        catch (_) { /* session storage may be disabled */ }
    }

    function normalize(value) {
        return String(value ?? "").replace(/\s+/g, " ").trim();
    }

    function getLanguage() {
        const storedLanguage = safeStorageGet(LANGUAGE_KEY);
        return AVAILABLE_LANGUAGES.some(language => language.code === storedLanguage)
            ? storedLanguage
            : "de";
    }

    function getLock() {
        const raw = safeStorageGet(LANGUAGE_LOCK_KEY);
        if (!raw) return null;
        try {
            const parsed = JSON.parse(raw);
            return parsed && parsed.sessionId ? parsed : null;
        } catch (_) {
            return null;
        }
    }

    function translateString(value, language = getLanguage()) {
        const original = String(value ?? "");
        if (language === "de") return original;

        const dictionary = TRANSLATIONS[language];
        if (!dictionary) return original;

        const key = normalize(original);
        if (Object.prototype.hasOwnProperty.call(dictionary, key)) {
            const leading = original.match(/^\s*/)?.[0] || "";
            const trailing = original.match(/\s*$/)?.[0] || "";
            return leading + dictionary[key] + trailing;
        }

        // Dynamische Muster sind derzeit für Englisch hinterlegt.
        if (language === "en") {
            for (const [pattern, replacement] of PATTERNS) {
                const match = key.match(pattern);
                if (match) {
                    return typeof replacement === "function"
                        ? replacement(...match)
                        : key.replace(pattern, replacement);
                }
            }
        }

        // Fehlende Übersetzungen bleiben im deutschen Original erhalten.
        return original;
    }

    function shouldSkip(element) {
        if (!element) return false;
        return Boolean(element.closest(
            "script, style, noscript, [data-no-translate], .pager-field-value, .session-title, .session-description, .event-user-note"
        ));
    }

    function translateTextNode(node) {
        const parent = node.parentElement;
        if (!parent || shouldSkip(parent)) return;

        const current = node.nodeValue;
        if (node.__taviqRendered !== current) {
            node.__taviqOriginal = current;
        }

        const original = node.__taviqOriginal ?? current;
        const translated = translateString(original);
        node.__taviqRendered = translated;
        if (current !== translated) node.nodeValue = translated;
    }

    const ATTRIBUTE_NAMES = ["title", "aria-label", "placeholder", "alt"];

    function translateElementAttributes(element) {
        if (!element || shouldSkip(element)) return;
        if (!element.__taviqAttributes) element.__taviqAttributes = {};

        ATTRIBUTE_NAMES.forEach(name => {
            if (!element.hasAttribute(name)) return;
            const current = element.getAttribute(name);
            const record = element.__taviqAttributes[name] || {};
            if (record.rendered !== current) record.original = current;
            const translated = translateString(record.original ?? current);
            record.rendered = translated;
            element.__taviqAttributes[name] = record;
            if (current !== translated) element.setAttribute(name, translated);
        });
    }

    function translateSubtree(root) {
        if (!root) return;
        if (root.nodeType === Node.TEXT_NODE) {
            translateTextNode(root);
            return;
        }
        if (root.nodeType !== Node.ELEMENT_NODE && root !== document) return;
        if (root.nodeType === Node.ELEMENT_NODE) translateElementAttributes(root);

        const walker = document.createTreeWalker(
            root,
            NodeFilter.SHOW_TEXT,
            {
                acceptNode(node) {
                    return shouldSkip(node.parentElement)
                        ? NodeFilter.FILTER_REJECT
                        : NodeFilter.FILTER_ACCEPT;
                }
            }
        );
        let node;
        while ((node = walker.nextNode())) translateTextNode(node);

        if (root.querySelectorAll) {
            root.querySelectorAll("[title], [aria-label], [placeholder], [alt]")
                .forEach(translateElementAttributes);
        }
    }

    function translatePage() {
        document.documentElement.lang = getLanguage();
        if (document.title) {
            if (document.__taviqOriginalTitle === undefined || document.title !== document.__taviqRenderedTitle) {
                document.__taviqOriginalTitle = document.title;
            }
            const translatedTitle = translateString(document.__taviqOriginalTitle);
            document.__taviqRenderedTitle = translatedTitle;
            document.title = translatedTitle;
        }
        translateSubtree(document.body);
    }

    function getAvailableLanguages() {
        return AVAILABLE_LANGUAGES.map(language => ({ ...language }));
    }

    function setLanguage(language) {
        if (!AVAILABLE_LANGUAGES.some(item => item.code === language)) return false;
        if (getLock()) return false;
        safeStorageSet(LANGUAGE_KEY, language);
        translatePage();
        window.dispatchEvent(new CustomEvent("taviq-language-change", { detail: { language } }));
        return true;
    }

    function lockForSession(sessionId) {
        if (!sessionId) return;
        safeStorageSet(LANGUAGE_LOCK_KEY, JSON.stringify({
            sessionId: String(sessionId),
            lockedAt: Date.now()
        }));
    }

    function unlockLanguage() {
        safeStorageRemove(LANGUAGE_LOCK_KEY);
    }

    const api = {
        getLanguage,
        getAvailableLanguages,
        setLanguage,
        translatePage,
        translateString,
        t: translateString,
        locale: () => AVAILABLE_LANGUAGES.find(language => language.code === getLanguage())?.locale || "de-DE",
        isLocked: () => Boolean(getLock()),
        getLock,
        lockForSession,
        unlockLanguage
    };

    window.TaviqI18n = api;
    window.taviqTranslate = translateString;

    // Browserdialoge und Serverfehlermeldungen werden ebenfalls übersetzt.
    const nativeAlert = window.alert.bind(window);
    const nativeConfirm = window.confirm.bind(window);
    window.alert = message => nativeAlert(translateString(message));
    window.confirm = message => nativeConfirm(translateString(message));

    if (document.body) {
        // Die Datei wird am Ende des Seiteninhalts eingebunden; die vorhandene
        // Oberfläche kann deshalb sofort übersetzt werden, bevor Seitenskripte
        // weitere dynamische Elemente erzeugen.
        translatePage();
    } else {
        document.addEventListener("DOMContentLoaded", translatePage, { once: true });
    }

    const observer = new MutationObserver(records => {
        for (const record of records) {
            if (record.type === "characterData") {
                translateTextNode(record.target);
                continue;
            }
            if (record.type === "attributes") {
                translateElementAttributes(record.target);
                continue;
            }
            record.addedNodes.forEach(node => {
                if (node.nodeType === Node.TEXT_NODE) translateTextNode(node);
                else if (node.nodeType === Node.ELEMENT_NODE) translateSubtree(node);
            });
        }
    });

    if (document.documentElement) {
        observer.observe(document.documentElement, {
            subtree: true,
            childList: true,
            characterData: true,
            attributes: true,
            attributeFilter: ATTRIBUTE_NAMES
        });
    }

    // Andere Tabs desselben Browsers übernehmen Sprach- und Sperränderungen.
    window.addEventListener("storage", event => {
        if (event.key === LANGUAGE_KEY) {
            translatePage();
            window.dispatchEvent(new CustomEvent("taviq-language-change", {
                detail: { language: getLanguage() }
            }));
        }
        if (event.key === LANGUAGE_LOCK_KEY) {
            window.dispatchEvent(new CustomEvent("taviq-language-lock-change"));
        }
    });
})();
