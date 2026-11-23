<p align="center">
  <img src="assets/taviq.ico" alt="TAVIQ App-Logo" width="104">
</p>

<h1 align="center">TAVIQ</h1>

<p align="center">
  <strong>Patientensimulation. Klar gesteuert. Gemeinsam ausgewertet.</strong>
</p>

<p align="center">
  Eine Trainingsumgebung für interaktive Patientenszenarien – von der Steuerung durch den Dozenten bis zur gemeinsamen Nachbesprechung.
</p>

---

## Ein Szenario. Zwei Perspektiven. Eine Auswertung.

TAVIQ verbindet drei Bereiche in einer Anwendung:

- **Dozentensteuerung:** Vitalwerte, EKG, Kurven, Reanimationssituationen und Ereignisse gezielt steuern.
- **Monitorsimulation:** Eine interaktive, an den LIFEPAK 15 angelehnte Monitoroberfläche für Teilnehmende.
- **Auswertung:** Den Simulationsverlauf, dokumentierte Maßnahmen und wichtige Ereignisse gemeinsam nachvollziehen.

## Was TAVIQ möglich macht

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>🎛️ Szenarien steuern</h3>
      Vitalparameter verändern, Kurven ein- und ausblenden, EKG-Pathologien konfigurieren und Ereignisse dokumentieren.
    </td>
    <td width="50%" valign="top">
      <h3>🫀 Monitor erleben</h3>
      Simulierte Vitalwerte, EKG-Darstellungen inklusive 6- und 12-Kanal-Funktionen, Alarme sowie Defibrillator- und Pacer-Funktionen.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>📝 Maßnahmen nachvollziehen</h3>
      Reanimations- und AED-Aktionen sowie weitere dokumentierte Ereignisse im zeitlichen Verlauf erfassen.
    </td>
    <td width="50%" valign="top">
      <h3>📊 Gemeinsam auswerten</h3>
      Kurvenverläufe und Ereignisse übersichtlich betrachten – als Grundlage für eine strukturierte Nachbesprechung.
    </td>
  </tr>
</table>

## So läuft eine Simulation ab

1. **Sitzung erstellen** – TAVIQ auf dem Dozenten-PC starten und eine neue Sitzung anlegen.
2. **Teilnehmende verbinden** – Die Dozentenansicht und die Monitoransicht derselben Sitzung öffnen.
3. **Szenario durchführen** – Vitalwerte, Kurven und Ereignisse über die Dozentensteuerung verändern.
4. **Gemeinsam auswerten** – Den aufgezeichneten Verlauf und die dokumentierten Maßnahmen nachbesprechen.

## TAVIQ starten

<details open>
  <summary><strong>Portable Windows-App – empfohlen</strong></summary>

  1. Den bereitgestellten TAVIQ-Ordner auf den Dozenten-PC kopieren.
  2. `TAVIQ.exe` per Doppelklick starten.
  3. Eine Sitzung auf der Startseite erstellen.
  4. Die angezeigte Netzwerkadresse auf den weiteren Geräten im selben WLAN oder LAN öffnen.

  Der lokale Server startet automatisch. Auf dem Ziel-PC ist keine separate Python-Installation erforderlich. Fallvorlagen lassen sich auf dem TAVIQ-Rechner über **Fallvorlagen verwalten** erstellen, bearbeiten und löschen. Die `.bp`-Dateien liegen im Ordner `Blueprints` neben der EXE; fehlt der Ordner beim ersten Start, wird er mit einer Beispielvorlage angelegt. Das Format ist im Projektordner [`Blueprints`](Blueprints/README.md) beschrieben.
</details>

<details>
  <summary><strong>Start aus dem Quellcode</strong></summary>

  Voraussetzung: Windows 10 oder 11 sowie Python 3.12 inklusive Python Launcher (`py`).

  Im Projekt-Hauptverzeichnis ausführen:

  **1. Virtuelle Umgebung erstellen und aktivieren**

  ```powershell
  py -3.12 -m venv .venv
  .venv\Scripts\activate
  ```

  **2. Abhängigkeiten installieren**

  ```powershell
  python -m pip install --upgrade pip
  python -m pip install -r requirements.txt
  ```

  **3. TAVIQ starten**

  ```powershell
  python desktop_launcher.py
  ```

  Alternativ lässt sich nur der Server starten:

  ```powershell
  python flask-server\main.py
  ```

  Anschließend ist TAVIQ lokal unter `http://127.0.0.1:5000/` erreichbar.
</details>

## Was du benötigst

| Für die Nutzung | Für Entwicklung und Build |
|---|---|
| Windows 10/11 oder macOS | Python 3.12 auf dem jeweiligen Build-System |
| Windows: Microsoft Edge WebView2 Runtime; macOS: integrierte WebKit-WebView | Internetverbindung für die Ersteinrichtung |
| TCP-Port 5000 verfügbar | Windows: Python Launcher (`py`); macOS: `python3.12` |

Für die Verbindung weiterer Geräte müssen sich alle Geräte im selben WLAN oder LAN befinden. Auf dem Dozenten-PC muss eingehender Netzwerkverkehr für TCP-Port **5000** im privaten Netzwerk erlaubt sein.

> **Tipp:** Die benötigte Netzwerkadresse wird direkt auf der TAVIQ-Startseite angezeigt.

## Desktop-App selbst erstellen

TAVIQ kann als native Desktop-App für Windows und macOS gebaut werden. Der jeweilige Build muss auf dem Zielbetriebssystem selbst ausgeführt werden:

**Windows:**
1. Das vollständige Projektverzeichnis auf einem Windows-PC öffnen.
2. `build_windows.bat` per Doppelklick starten.
3. Die portable Anwendung wird unter `dist\TAVIQ.exe` erstellt.

**macOS:**
1. Das vollständige Projektverzeichnis auf einen Mac mit Python 3.12 kopieren.
2. `build_macos.command` per Doppelklick starten. Falls macOS die Ausführung blockiert, im Terminal zunächst `chmod +x build_macos.command` ausführen.
3. Die native App wird unter `dist/TAVIQ.app` erstellt.

Beide Build-Skripte verwenden getrennte virtuelle Umgebungen und erstellen die Lizenzübersicht automatisch. Der erste Build benötigt eine Internetverbindung. Der macOS-Build muss auf macOS erfolgen; für Intel und Apple Silicon werden zunächst getrennte Builds empfohlen. Weitere Hinweise stehen in [`docs/MACOS-README.md`](docs/MACOS-README.md).

## Hilfe bei Problemen

| Problem | Das kannst du prüfen |
|---|---|
| TAVIQ startet nicht | `Logs\taviq.log` öffnen. |
| Tablet oder zweiter PC verbindet sich nicht | WLAN/LAN, IP-Adresse und Windows-Firewall prüfen. |
| Sitzung wird nicht angezeigt | Prüfen, ob beide Ansichten derselben Sitzung beigetreten sind. |
| Port 5000 ist belegt | Prüfen, ob eine andere Anwendung den Port verwendet. |
| Desktopfenster öffnet sich nicht | Microsoft Edge WebView2 Runtime installieren. |
| Build schlägt fehl | Internetverbindung und Python-3.12-Installation prüfen; danach `build_windows.bat` erneut starten. |

Weitere technische Hinweise findest du in [`docs/DESKTOP-WINDOWS-README.md`](docs/DESKTOP-WINDOWS-README.md) und [`docs/MACOS-README.md`](docs/MACOS-README.md). Bei Fehlerberichten hilft zusätzlich die Protokolldatei `Logs/taviq.log`.

## Für Entwickler

TAVIQ basiert auf Python, Flask und Flask-Socket.IO. Die Benutzeroberfläche liegt in `flask-server/templates/` und `flask-server/static/`.

Wichtige Projektdateien:

```text
TAVIQ/
├── assets/                 # Anwendungssymbol
├── flask-server/
│   ├── main.py             # Backend und Sitzungsverwaltung
│   ├── templates/          # HTML-/Jinja-Seiten
│   └── static/             # CSS, JavaScript und Bilder
├── Logs/                   # Laufzeitprotokolle
├── desktop_launcher.py     # Desktopstart und Serverstart
├── build_windows.bat       # Windows-Build
├── build_macos.command     # macOS-Build
├── docs/                   # Plattform-, Build- und Testdokumentation
│   ├── DESKTOP-WINDOWS-README.md
│   ├── MACOS-README.md
│   ├── PORTABLE_APP_README.md
│   └── TESTING.md
├── LICENSES.md             # Hinweise zur Drittanbieter-Lizenzübersicht
├── SECURITY.md             # Sicherheitsmeldungen
├── CODE_OF_CONDUCT.md      # Verhaltenskodex
├── requirements-license.txt# Build-Werkzeug für Lizenzübersicht
├── TAVIQ.spec              # PyInstaller-Konfiguration
└── requirements.txt        # Python-Abhängigkeiten
```

Vor einer Veröffentlichung sollten insbesondere Sitzungsablauf, Verbindung beider Rollen, Monitorsteuerung, Simulationsende und Auswertung gemeinsam getestet werden.

## Sicherheit und Lizenz

TAVIQ ist ausschließlich für Training und Simulation vorgesehen.

**TAVIQ ist kein Medizinprodukt.** Die dargestellten Werte, Kurven und Gerätefunktionen sind simuliert. Die Anwendung darf nicht zur Überwachung, Diagnose oder Behandlung realer Patientinnen und Patienten eingesetzt werden.

TAVIQ ist nicht mit dem Hersteller des LIFEPAK 15 verbunden und wird von diesem weder freigegeben noch zertifiziert.

Die Nutzungsbedingungen von TAVIQ findest du in der Datei [`LICENSE`](LICENSE).
Die Lizenzen der verwendeten Python-Bibliotheken einschließlich transitiver Abhängigkeiten
werden beim Windows- und macOS-Build automatisch erfasst und sind in TAVIQ unter
**Open-Source-Lizenzen** sowie in `flask-server/static/data/third_party_licenses.json`
einsehbar. Details zur Aktualisierung stehen in [`LICENSES.md`](LICENSES.md).
Das Erzeugungswerkzeug ist separat in `requirements-license.txt` aufgeführt und gehört
nicht zu den Laufzeit-Abhängigkeiten.
Weitere Hinweise: [`SECURITY.md`](SECURITY.md) · [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md).

## TAVIQ unterstützen

Wenn dir TAVIQ bei Ausbildung, Training oder Simulation hilft und du die Weiterentwicklung unterstützen möchtest, freue ich mich über einen Kaffee. Vielen Dank! ☕

<p align="center">
  <a href="https://buymeacoffee.com/docfriday"><strong>☕ Buy me a coffee</strong></a>
</p>

---

<p align="center">
  <strong>TAVIQ</strong><br>
  <sub>Für Training. Für Teamarbeit. Für eine bessere Nachbesprechung.</sub>
</p>
