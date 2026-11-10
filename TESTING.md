# TAVIQ – Automatisierte Tests

Die Tests verwenden die bereits vorhandene Build-Umgebung `.build-venv`.
Es wird **keine zusätzliche virtuelle Umgebung** erstellt.

## Voraussetzungen

- Das vollständige TAVIQ-Projekt
- Eine vorhandene `.build-venv` (wird normalerweise durch `build_windows.bat` angelegt)
- Die regulären TAVIQ-Abhängigkeiten aus `requirements.txt` sind in dieser Umgebung installiert

## Tests starten

### Empfohlen: Windows

Im TAVIQ-Hauptverzeichnis `run_tests.bat` doppelklicken.

Das Skript:
1. verwendet `.build-venv\Scripts\python.exe`,
2. installiert `pytest` bei Bedarf in genau dieser Umgebung,
3. startet anschließend die Tests.

### Manuell über PowerShell

Falls `pytest` noch nicht installiert ist:

```powershell
.build-venv\Scripts\python.exe -m pip install -r requirements-dev.txt
```

Tests starten:

```powershell
.build-venv\Scripts\python.exe -m pytest
```

## Was wird geprüft?

### Unit-Tests

- Zusammenführen verschachtelter Simulationszustände
- Unveränderte Eingabedaten und defensive Kopien
- Ausgabe öffentlicher Sitzungsinformationen ohne Sitzungstoken
- Socket-Raumnamen und Pagerstatus
- Verhalten der Sitzungsbereinigung

### Integrationstests – Flask/API

- Rendern der zentralen Seiten
- Erstellen, Auflisten und Validieren von Sitzungen
- Rollenbeitritt und Schutz vor doppelter Reservierung
- Monitorstatus, Heartbeat und manuelle Freigabe
- Verlassen und Löschen von Sitzungen
- Zugriff auf die Auswertungsseite
- Tokenprüfung und beidseitige Abschlussbestätigung

### Integrationstests – Socket.IO

- Authentifizierung von Dozent und Monitor
- Übertragung und Zusammenführung von Monitorzuständen
- Wiederherstellung des initialen Zustands
- Aufzeichnung und Bereinigung von Vitalwerten
- Helferaktionen und freie Dozentendokumentation
- Pager-Ablauf
- Pacer-Grenzwerte und Capture-Dokumentation
- Validierung und Speicherung von EKG-Aufzeichnungen
- Vollständiger Ablauf vom Simulationsende bis zum Sitzungsabschluss

## Hinweise

- Die Tests verwenden eine isolierte In-Memory-Sitzungsverwaltung. Es werden keine echten Trainingssitzungen angelegt.
- Socket.IO-Verbindungen werden durch Testclients simuliert; es werden keine Netzwerkgeräte benötigt.
- Die Tests verändern keine Produktivdaten und starten keinen dauerhaft laufenden Server.
- Die Suite prüft derzeit das Backend und die Socket.IO-Schnittstelle. Echte Browser-, Tablet- und Desktopfenster-Tests sind davon getrennt.
- Die Build-Umgebung bleibt erhalten. Es wird weder `.venv` erstellt noch eine andere Python-Umgebung angelegt.
