# TAVIQ -- Patientensimulation

**TAVIQ** ist eine webbasierte Patientensimulationsumgebung für die Aus-
und Weiterbildung. Sie verbindet eine Dozentensteuerung, eine
interaktive LIFEPAK-15-Monitorsimulation und eine strukturierte
Auswertung in einer gemeinsamen Anwendung.

> **Wichtiger Hinweis:** TAVIQ ist eine Trainings- und
> Simulationssoftware. Sie ist kein Medizinprodukt und darf nicht zur
> Überwachung, Diagnose oder Behandlung realer Patientinnen und
> Patienten eingesetzt werden. Die dargestellten Werte, Kurven und
> Gerätefunktionen sind simuliert.

------------------------------------------------------------------------

## Inhaltsverzeichnis

-   [Funktionsumfang](#funktionsumfang)
-   [So läuft eine Simulation ab](#so-läuft-eine-simulation-ab)
-   [Systemvoraussetzungen](#systemvoraussetzungen)
-   [TAVIQ starten](#taviq-starten)
    -   [Portable Windows-App](#portable-windows-app)
    -   [Start aus dem Quellcode](#start-aus-dem-quellcode)
-   [Windows-EXE erstellen](#windows-exe-erstellen)
-   [Verwendung im lokalen Netzwerk](#verwendung-im-lokalen-netzwerk)
-   [Projektstruktur](#projektstruktur)
-   [Protokolle und Sitzungsdaten](#protokolle-und-sitzungsdaten)
-   [Fehlerbehebung](#fehlerbehebung)
-   [Entwicklung und Mitarbeit](#entwicklung-und-mitarbeit)
-   [Lizenz und Hinweise](#lizenz-und-hinweise)

------------------------------------------------------------------------

## Funktionsumfang

### Sitzungsverwaltung

-   Zentrale Startseite als Einstieg in die Simulation.
-   Simulationssitzungen erstellen, anzeigen und verwalten.
-   Getrennte Rollen für Dozent und Monitor/Teilnehmende.
-   Verbindung der Ansichten über Flask-Socket.IO in Echtzeit.

### Dozentensteuerung

-   Herzfrequenz, Blutdruck, Atemfrequenz, etCO₂ und SpO₂ einstellen.
-   Vitalwerte und Kurven gezielt ein- und ausblenden.
-   EKG-Konfiguration mit verschiedenen Ableitungs- und
    Pathologieoptionen.
-   etCO₂-Kurvenformen und zugehörige Pathologien konfigurieren.
-   Reanimationsrhythmus und Maßnahmen steuern und dokumentieren.
-   Ereignisse und freie Beobachtungen während der Simulation erfassen.
-   Pager-Alarmierung mit Einsatzinformationen und Zeitsteuerung.
-   SpO₂-Sensorstatus simulieren. Bei einem losen Sensor wird ein
    entsprechender Alarmzustand dargestellt.

### LIFEPAK-15-Monitorsimulation

-   Monitoroberfläche in Anlehnung an einen LIFEPAK 15.
-   Darstellung physiologischer Vitalwerte und Kurven.
-   Simulierte EKG-Darstellung einschließlich 6-Kanal- und
    12-Kanal-Funktionen.
-   Simulierte Defibrillation und Schrittmacher-/Pacer-Funktionen.
-   Alarm- und Gerätezustände passend zum Simulationsablauf.

### Auswertung und Dokumentation

-   Zeitlicher Verlauf der Simulation.
-   Dokumentierte Ereignisse und Maßnahmen.
-   Erfassung relevanter Reanimations- und AED-Aktionen, soweit diese im
    Simulationsablauf ausgelöst werden.
-   Grafische Darstellung aufgezeichneter Vitalparameter und Kurven.
-   Nachbesprechung anhand des dokumentierten Simulationsverlaufs.

### Desktop-Version

-   Start als portable Windows-Anwendung in einem eigenen Fenster.
-   Der lokale Webserver wird beim Start automatisch gestartet.
-   Die Startseite zeigt die Netzwerkadresse für weitere Geräte im
    selben WLAN/LAN an.
-   Protokolldateien werden automatisch geschrieben.

------------------------------------------------------------------------

## So läuft eine Simulation ab

1.  **TAVIQ starten:** Die Startseite im Desktopfenster oder Browser
    öffnen.
2.  **Sitzung anlegen:** Eine neue Simulationssitzung erstellen.
3.  **Dozent verbinden:** Die Dozentenansicht für die Sitzung öffnen.
4.  **Monitor verbinden:** Auf dem Monitor-PC oder einem Tablet die
    angezeigte Netzwerkadresse öffnen und der Sitzung als
    Monitor/Teilnehmende beitreten.
5.  **Szenario steuern:** Vitalparameter, Kurven, EKG-Pathologien,
    Reanimationszustände und Ereignisse über die Dozentenansicht
    verändern.
6.  **Simulation beenden:** Die Simulation über den vorgesehenen
    Abschlussablauf beenden.
7.  **Auswertung nutzen:** Den dokumentierten Verlauf und die Ereignisse
    gemeinsam nachbesprechen.

Die Dozenten- und Monitoransicht müssen während einer gemeinsamen
Simulation mit demselben Sitzungsraum verbunden sein.

------------------------------------------------------------------------

## Systemvoraussetzungen

### Für die normale Nutzung mit der portablen Windows-App

-   Windows 10 oder Windows 11.
-   Microsoft Edge WebView2 Runtime.
-   Netzwerkverbindung, wenn weitere Geräte teilnehmen sollen.
-   Freier TCP-Port **5000** auf dem Dozenten-PC.

Auf dem Ziel-PC ist für die portable EXE keine separate
Python-Installation erforderlich.

### Für Entwicklung und Erstellung der Windows-EXE

-   Windows 10 oder Windows 11.
-   Python **3.12** inklusive Python Launcher (`py`).
-   Internetverbindung beim ersten Einrichten des Build-Umfelds, damit
    Python-Pakete geladen werden können.

------------------------------------------------------------------------

## TAVIQ starten

### Portable Windows-App

1.  Den bereitgestellten TAVIQ-Ordner bzw. die portable Anwendung auf
    den Dozenten-PC kopieren.
2.  `TAVIQ.exe` per Doppelklick starten.
3.  Das TAVIQ-Fenster öffnet sich. Der lokale Server läuft im
    Hintergrund.
4.  Die auf der Startseite angezeigte LAN-Adresse kann auf weiteren
    Geräten im selben Netzwerk geöffnet werden.

Beim Schließen des Desktopfensters wird TAVIQ beendet.

### Start aus dem Quellcode

Die folgenden Befehle werden in einer Eingabeaufforderung oder
PowerShell im Projekt-Hauptverzeichnis ausgeführt.

**1. Virtuelle Python-Umgebung erstellen und aktivieren**

``` bat
py -3.12 -m venv .venv
.venv\Scripts\activate
```

**2. Abhängigkeiten installieren**

``` bat
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
```

**3. Desktopmodus starten**

``` bat
python desktop_launcher.py
```

Der Desktopmodus startet den Server und öffnet TAVIQ in einem eigenen
Fenster.

**Alternative: Server direkt starten**

``` bat
python flask-server\main.py
```

Danach ist TAVIQ lokal unter `http://127.0.0.1:5000/` erreichbar. Im
Netzwerk kann die Anwendung über die IP-Adresse des Rechners und Port
5000 aufgerufen werden.

------------------------------------------------------------------------

## Windows-EXE erstellen

Die EXE muss auf einem Windows-System gebaut werden. PyInstaller
erstellt mit diesem Projekt keine native Windows-Anwendung aus einer
Linux- oder Codespaces-Umgebung.

1.  Python 3.12 installieren. Darauf achten, dass der Python Launcher
    `py` verfügbar ist.
2.  Das vollständige Projektverzeichnis öffnen.
3.  `build_windows.bat` per Doppelklick starten.
4.  Den Build abwarten. Das Skript erstellt bei Bedarf eine isolierte
    Build-Umgebung (`.build-venv`) und installiert die benötigten
    Pakete.
5.  Nach erfolgreichem Build liegt die Anwendung hier:

``` text
dist\TAVIQ.exe
```

Die Build-Datei verwendet PyInstaller über `python -m PyInstaller`.
Dadurch wird PyInstaller aus der aktivierten Build-Umgebung aufgerufen.

Die fertige portable EXE kann auf einen Windows-PC kopiert werden. Auf
dem Ziel-PC werden weder Python noch pip benötigt. WebView2 muss
vorhanden sein.

**Hinweis:** Der erste Build benötigt eine Internetverbindung. Spätere
Builds können die bereits eingerichtete virtuelle Build-Umgebung
wiederverwenden.

------------------------------------------------------------------------

## Verwendung im lokalen Netzwerk

TAVIQ startet den Server auf Port **5000** und bindet ihn an die
Netzwerkschnittstellen des Dozenten-PCs.

Damit Tablets oder andere Rechner teilnehmen können:

-   Alle Geräte müssen sich im selben WLAN oder LAN befinden.
-   Auf dem Dozenten-PC muss eingehender Netzwerkverkehr für TAVIQ bzw.
    TCP-Port 5000 im privaten Netzwerk erlaubt sein.
-   Die auf der TAVIQ-Startseite angezeigte IP-Adresse auf dem weiteren
    Gerät im Browser öffnen.
-   Dozent und Monitor müssen derselben Simulationssitzung beitreten.

Beispiel:

``` text
http://192.168.1.25:5000
```

Die Beispieladresse ist durch die tatsächlich angezeigte IP-Adresse des
Dozenten-PCs zu ersetzen.

**Netzwerkhinweise** - Port 5000 darf nicht bereits von einer anderen
Anwendung verwendet werden. - Die IP-Adresse kann sich je nach Router
und DHCP-Konfiguration ändern. Eine DHCP-Reservierung im Router kann
eine gleichbleibende Adresse ermöglichen. - TAVIQ ist für den lokalen
Trainingsbetrieb vorgesehen. Den Server nicht ungeschützt ins
öffentliche Internet freigeben.

------------------------------------------------------------------------

## Projektstruktur

``` text
TAVIQ/
├── assets/
│   └── taviq.ico                 # Anwendungssymbol
├── flask-server/
│   ├── main.py                  # Flask-/Socket.IO-Backend und Sitzungslogik
│   ├── templates/               # HTML-/Jinja-Seiten
│   └── static/
│       ├── css/                 # Gestaltung
│       ├── js/                  # Clientseitige Logik
│       └── img/                 # Bilder und Symbole
├── Logs/                        # Laufzeitprotokolle (werden erzeugt)
├── desktop_launcher.py          # Desktopstart, Serverstart und Logging
├── build_windows.bat            # Windows-Build
├── TAVIQ.spec                   # PyInstaller-Konfiguration
├── requirements.txt             # Python-Abhängigkeiten
├── DESKTOP-WINDOWS-README.md    # Ergänzende Hinweise zum Desktop-Build
└── README.md                    # Diese Dokumentation
```

### Wichtige Dateien

  -----------------------------------------------------------------------
  Datei/Ordner                        Aufgabe
  ----------------------------------- -----------------------------------
  `flask-server/main.py`              Backend, HTTP-Routen,
                                      Sitzungsverwaltung und
                                      Socket.IO-Ereignisse

  `flask-server/templates/`           Seitenstruktur und HTML-Vorlagen

  `flask-server/static/js/`           Monitor-, Dozenten-, EKG-, Audio-
                                      und Auswertungslogik

  `flask-server/static/css/`          Layout und visuelle Gestaltung

  `desktop_launcher.py`               Startet den Server und das native
                                      Desktopfenster

  `requirements.txt`                  Python-Pakete und Versionen

  `build_windows.bat`                 Erstellt die portable Windows-EXE
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## Protokolle und Sitzungsdaten

### Logs

Im Desktopmodus legt TAVIQ den Ordner `Logs` neben der EXE an und
schreibt dort:

``` text
Logs\taviq.log
```

Die Protokolldatei wird automatisch rotiert, sobald sie eine definierte
Größe erreicht. Mehrere ältere Logdateien bleiben erhalten. Falls das
Programmverzeichnis nicht beschreibbar ist, verwendet TAVIQ unter
Windows ersatzweise den lokalen AppData-Bereich des Benutzers.

Bei Startproblemen oder unerwartetem Verhalten ist `taviq.log` die erste
Anlaufstelle.

### Sitzungsdaten

Die aktuelle Sitzungsverwaltung hält aktive Sitzungen und zugehörige
Laufzeitdaten im Arbeitsspeicher. Diese Daten sind nicht als dauerhafte
Datenbank ausgelegt. Beim Beenden des Servers gehen noch vorhandene
flüchtige Sitzungsdaten verloren.

Für wichtige Trainingsdurchläufe sollte die vorgesehene Auswertungs- und
Dokumentationsfunktion verwendet werden. Logs sind technische
Diagnoseprotokolle und kein Ersatz für die Simulationsauswertung.

------------------------------------------------------------------------

## Fehlerbehebung

  -----------------------------------------------------------------------
  Problem                             Mögliche Ursache und Lösung
  ----------------------------------- -----------------------------------
  `py` wird nicht erkannt             Python 3.12 inklusive Python
                                      Launcher installieren. Danach eine
                                      neue Eingabeaufforderung öffnen.

  Python 3.12 wird nicht gefunden     Prüfen, ob `py -3.12 --version`
                                      eine Versionsnummer ausgibt.

  `pyinstaller` wird nicht gefunden   Die Build-Datei muss PyInstaller
                                      über `python -m PyInstaller`
                                      starten. Build-Umgebung erneut
                                      aufbauen lassen und die aktuelle
                                      `build_windows.bat` verwenden.

  Build bricht beim Installieren ab   Internetverbindung prüfen. Danach
                                      `build_windows.bat` erneut starten.

  TAVIQ startet nicht                 `Logs\taviq.log` prüfen. Bei
                                      Quellcode-Start zusätzlich die
                                      Meldungen im Terminal beachten.

  Port 5000 ist belegt                Die andere Anwendung beenden oder
                                      den Portkonflikt gezielt beheben.

  Tablet erreicht TAVIQ nicht         WLAN-Verbindung, angezeigte
                                      IP-Adresse und Windows-Firewall
                                      prüfen. Beide Geräte müssen im
                                      selben Netzwerk sein.

  Windows-Firewall fragt nach Zugriff Zugriff für private Netzwerke
                                      erlauben, wenn Geräte im lokalen
                                      Trainingsnetzwerk verbinden sollen.

  Desktopfenster öffnet sich nicht    Prüfen, ob die Microsoft Edge
                                      WebView2 Runtime installiert ist.

  Sitzung wird nicht angezeigt oder   Prüfen, ob Dozent und Monitor
  Verbindung bricht ab                dieselbe Sitzungs-ID verwenden und
                                      der Server auf dem Dozenten-PC noch
                                      läuft.
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## Entwicklung und Mitarbeit

Änderungen sollten möglichst direkt an den Quelldateien vorgenommen
werden. Die Windows-EXE wird anschließend aus diesem Quellstand neu
erstellt.

Empfohlener Ablauf:

1.  Vor Änderungen eine Sicherung oder einen Git-Commit erstellen.
2.  Änderungen gezielt in Backend, HTML, JavaScript oder CSS vornehmen.
3.  Die Anwendung zunächst aus dem Quellcode starten und testen.
4.  Den vollständigen Simulationsablauf prüfen: Sitzung erstellen, beide
    Rollen verbinden, Vitalwerte und Ereignisse steuern, Simulation
    beenden und Auswertung kontrollieren.
5.  Bei Änderungen am Desktopstart oder Build zusätzlich die portable
    EXE testen.

Bei Fehlerberichten möglichst die Schritte zur Reproduktion, die
verwendete TAVIQ-Version und relevante Ausschnitte aus `Logs\taviq.log`
angeben. Vor dem Teilen von Logs prüfen, ob sie Informationen enthalten,
die nicht weitergegeben werden sollen.

------------------------------------------------------------------------

## Lizenz und Hinweise

Die Lizenzbedingungen stehen in der Datei [`LICENSE`](LICENSE).
Ergänzende Informationen finden sich in [`SECURITY.md`](SECURITY.md) und
[`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md).

TAVIQ dient ausschließlich der Aus- und Weiterbildung in einer
kontrollierten Simulationsumgebung. Die Bedienoberfläche orientiert sich
teilweise an realen Medizinprodukten; daraus folgt keine Verbindung,
Freigabe oder Zertifizierung durch deren Hersteller.
