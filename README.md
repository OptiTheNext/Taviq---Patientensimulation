# TAVIQ – Patientensimulation

<p align="center">
  <img src="falsk-server/static/img/taviq-logo.png" alt="TAVIQ Logo" width="420">
</p>

<p align="center">
  **Realistische notfallmedizinische Simulation. Digital. Interaktiv. Flexibel.**
</p>

<p align="center">
  ![Version](https://img.shields.io/badge/Version-1.0-blue)
  ![Status](https://img.shields.io/badge/Status-Active-success)
  ![Platform](https://img.shields.io/badge/Platform-Windows-0078D6)
  ![License](https://img.shields.io/badge/License-Proprietary-lightgrey)
</p>

---

## Über TAVIQ

**TAVIQ** ist eine interaktive Patientensimulationssoftware für die notfallmedizinische Aus- und Weiterbildung.

Die Anwendung ermöglicht es, realistische Notfallsituationen digital abzubilden und physiologische Patientenparameter während einer Simulation dynamisch zu verändern.

Über eine zentrale Dozentenansicht können verschiedene Szenarien gesteuert werden. Die Teilnehmenden sehen die Veränderungen auf einem simulierten Patientenmonitor, der sich optisch und funktionell an einem LIFEPAK 15 orientiert.

Das Ziel: Eine flexible, intuitive und realitätsnahe Simulationsumgebung für die praktische Ausbildung in der Notfallmedizin.

## Funktionen

###  Simulationssteuerung
- Zentrale Dozentenansicht zur Steuerung des Patientenzustands
- Dynamische Veränderung der Vitalparameter
- Einstellbare Übergangszeiten für physiologische Veränderungen
- Individuelle Steuerung der angezeigten Vitalparameter und Kurven
- Alarmierungs- und Pagerfunktion
- Dokumentation des Simulationsverlaufs

###  Patientenmonitor
- LIFEPAK-15-inspiriertes Monitorlayout
- Darstellung von Herzfrequenz, Blutdruck, SpO₂, etCO₂ und Atemfrequenz
- Simulierte EKG-, Plethysmographie- und Kapnographie-Kurven
- 6- und 12-Kanal-EKG
- Verschiedene EKG-Rhythmusstörungen und Pathologien
- Akustische Signale und Alarmierungen

### Defibrillation und Reanimation
- Manuelle Defibrillation mit einstellbarer Energie
- Synchronisierte Kardioversion
- Externes Pacing
- AED-Modus mit geführtem Ablauf
- Simulation von Elektrodenanlage und Rhythmusanalyse
- CPR-Zyklen und Zeitmessung
- Dokumentation von Schockabgaben und Reanimationsmaßnahmen

### Simulation und Auswertung
- Sitzungsbasierte Simulation mit Dozenten- und Teilnehmeransicht
- Live-Kommunikation zwischen den Geräten
- Simulationsprotokoll und Ereigniszeitleiste
- Nachvollziehbare Dokumentation relevanter Maßnahmen

## Technischer Aufbau

TAVIQ basiert auf einer modularen Webanwendung mit einer lokalen Desktop-Laufzeitumgebung.

| Komponente | Technologie |
|---|---|
| Backend | Python / Flask |
| Echtzeitkommunikation | Flask-SocketIO |
| Frontend | HTML, CSS, JavaScript |
| UI-Framework | Bootstrap 5 |
| Desktop-Anwendung | pywebview |
| Portable Anwendung | PyInstaller |

Die Kommunikation zwischen Dozenten- und Monitoransicht erfolgt über Flask-SocketIO. Dadurch können mehrere Geräte innerhalb desselben lokalen Netzwerks an einer Simulation teilnehmen.

## Installation und Verwendung

### Portable Desktop-Version

TAVIQ ist für den Betrieb als portable Windows-Anwendung vorgesehen.

Die fertige Anwendung wird als ausführbare Datei (`TAVIQ.exe`) bereitgestellt.

1. `TAVIQ.exe` herunterladen.
2. Die Anwendung starten.
3. Eine neue Simulationssitzung erstellen.
4. Dozenten- und Monitoransicht den jeweiligen Geräten zuweisen.
5. Simulation starten.

Eine separate Python-Installation ist auf dem Zielrechner nicht erforderlich. Die WebView2-Laufzeitumgebung von Microsoft muss allerdings verfügbar sein.

### Entwicklung und eigener Build

Für die Entwicklung wird eine Python-Umgebung benötigt.

Das Projekt kann aus den vorhandenen Quelldateien bearbeitet und anschließend neu gebaut werden.

Der Windows-Build erfolgt über:

```bat
build_windows.bat
```

Die erzeugte Anwendung befindet sich anschließend im Ordner `dist`.

Weitere Informationen zur Einrichtung und zum Build-Prozess sind in `PORTABLE_APP_README.md` zu finden.

## Projektstruktur

```text
TAVIQ/
│
├── assets/
│   └── taviq.ico
│
├── falsk-server/
│   ├── main.py
│   ├── templates/
│   └── static/
│       ├── css/
│       ├── js/
│       └── img/
│
├── desktop_launcher.py
├── build_windows.bat
├── requirements.txt
├── PORTABLE_APP_README.md
└── README.md
```

Die Quellcode-Struktur ist modular aufgebaut. Dadurch können einzelne Funktionen unabhängig voneinander weiterentwickelt und angepasst werden.

## Screenshots

Hier können Screenshots der Anwendung ergänzt werden.

| Startseite | Dozentenansicht |
|---|---|
| `![Startseite](docs/screenshots/startseite.png)` | `![Dozentenansicht](docs/screenshots/dozentenansicht.png)` |

| Patientenmonitor | AED-Modus |
|---|---|
| `![Monitor](docs/screenshots/monitor.png)` | `![AED](docs/screenshots/aed.png)` |

## Versionsverlauf

### Version 1.0 – 06.11.2026

Erste veröffentlichte Projektversion mit:

- Simulationshub und Sitzungsverwaltung
- Dozentenansicht mit Vitalparametersteuerung
- LIFEPAK-15-inspiriertem Patientenmonitor
- 6- und 12-Kanal-EKG
- Defibrillation und externem Pacing
- AED- und CPR-Simulation
- Simulationsprotokoll und Auswertung
- Vorbereitung der portablen Desktop-Anwendung

Weitere Änderungen und Verbesserungen werden fortlaufend ergänzt.

## Hinweise

TAVIQ ist eine Simulationssoftware für Ausbildungs- und Trainingszwecke.

Die dargestellten Vitalparameter, EKG-Rhythmen, Therapieabläufe und Gerätereaktionen sind simuliert und nicht für die Anwendung an realen Patienten vorgesehen.

TAVIQ ersetzt weder medizinische Geräte noch etablierte Ausbildungsstandards, Leitlinien oder klinische Entscheidungsprozesse.

## Lizenz und Nutzung

TAVIQ ist ein eigenständiges Softwareprojekt.

Die Nutzung, Weitergabe und Veränderung des Quellcodes unterliegen den vom Projektbetreiber festgelegten Nutzungsbedingungen.

Eine kommerzielle Nutzung oder Weiterverbreitung ist ohne vorherige Zustimmung nicht gestattet.

---

<p align="center">
  **TAVIQ – Training. Analyse. Vitalparameter. Interaktive Qualität.**
</p>

<p align="center">
  Entwickelt für die notfallmedizinische Aus- und Weiterbildung.
</p>
