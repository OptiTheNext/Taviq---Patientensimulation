# TAVIQ – portable Windows-App

## Zielbild

TAVIQ wird aus den unveränderten Flask-/JavaScript-/CSS-Quelldateien gebaut und als portable Windows-Einzeldatei ausgeliefert:

- Start durch Doppelklick auf `TAVIQ.exe`
- keine Python-Installation auf dem Ziel-PC
- kein Installer und keine Administratorrechte für die normale Nutzung
- eigenes Desktopfenster statt Browserfenster
- Flask-/Socket.IO-Server im Hintergrund, erreichbar für iPads im selben WLAN
- rotierende Protokolldateien im Ordner `Logs` neben der EXE
- App-Symbol aus `assets/taviq.ico`, erzeugt aus dem TAVIQ-Browser-Tab-Logo

## Einmalig für Entwickler: EXE bauen

Der Build wird auf Windows ausgeführt. Auf dem Entwicklungs-PC werden benötigt:

- Windows 10/11
- Python 3.12 (inklusive Python Launcher `py`)
- Internetverbindung beim ersten Build, damit die Build-Abhängigkeiten geladen werden können

Dann `build_windows.bat` doppelklicken. Das Skript legt automatisch `.build-venv` an, installiert die Build-Abhängigkeiten isoliert und erstellt:

`dist\TAVIQ.exe`

Die fertige EXE benötigt auf dem Ziel-PC weder Python noch pip noch ein Projektverzeichnis.

## Änderungen am Programm

Die Quelldateien bleiben die maßgebliche Version:

- Backend und Sitzungslogik: `flask-server/main.py`
- HTML: `flask-server/templates/`
- JavaScript: `flask-server/static/js/`
- CSS: `flask-server/static/css/`
- Bilder und Symbole: `flask-server/static/img/`

Nach Änderungen an diesen Originaldateien einfach `build_windows.bat` erneut ausführen. Die EXE wird aus dem aktuellen Quellstand neu erstellt. Es gibt keine separate, manuell zu pflegende Kopie der Website.

## Logs

Beim Start wird `Logs\taviq.log` neben der EXE angelegt. Die Logdatei rotiert automatisch bei 5 MB; bis zu fünf ältere Dateien bleiben erhalten. Darin landen Start-/Servermeldungen, bestehende `print()`-Ausgaben und nicht abgefangene Python-Fehler.

Wenn die EXE in einem schreibgeschützten Verzeichnis liegt, wird ersatzweise `%LOCALAPPDATA%\TAVIQ\Logs` verwendet.

## Netzwerk / iPads

- Dozenten-PC und iPads müssen im selben WLAN/LAN sein.
- Die App bindet den Server an alle Netzwerkschnittstellen auf Port 5000.
- Die auf der Startseite angezeigte IP-Adresse wird auf dem iPad geöffnet.
- Beim ersten Start kann Windows Defender Firewall nachfragen. Zugriff für private Netzwerke erlauben.
- Port 5000 darf nicht von einer anderen Anwendung belegt sein.

## App-Symbol

`assets\taviq.ico` wird aus `flask-server\static\img\taviq-icon.png` erzeugt. Das ist das kleine TAVIQ-Symbol, das bisher im Browser-Tab angezeigt wird. Es wird als EXE-/Windows-Anwendungssymbol eingebunden.

## Wichtiger Hinweis zu WebView2

Das Desktopfenster verwendet Microsoft Edge WebView2. Diese Laufzeit ist auf aktuellen Windows-10/11-Systemen üblicherweise vorhanden. Falls sie auf einem älteren oder speziell eingerichteten PC fehlt, muss nur die WebView2-Runtime einmalig bereitgestellt werden. Die TAVIQ-App selbst wird nicht installiert.

## Entwicklungsmodus vs. App-Modus

Die Desktop-App startet Flask mit `DEBUG=False` und ohne Reloader. Dadurch werden keine Debug-Konsole und kein automatischer Neustart aktiviert. Für die lokale Entwicklung können die Quelldateien weiterhin direkt bearbeitet und der Build anschließend neu erstellt werden.
