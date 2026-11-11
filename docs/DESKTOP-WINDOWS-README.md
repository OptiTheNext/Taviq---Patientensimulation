# Taviq Desktop (Windows)

## Was diese Variante macht
- Startet den vorhandenen Flask-/Socket.IO-Server auf Port 5000 und bindet ihn an alle Netzwerkschnittstellen.
- Öffnet die vorhandene Taviq-Startseite in einem eigenen Desktopfenster (pywebview).
- Zeigt die LAN-Adresse auf der Startseite an, damit iPads im selben WLAN die Website erreichen.
- Beim Schließen des Taviq-Fensters endet der Prozess samt Serverthread.

## Windows-Build
Der Windows-Build muss auf Windows ausgeführt werden (PyInstaller erstellt keine native Windows-EXE aus einer Linux-/Codespaces-Umgebung).

1. Python 3.11 oder 3.12 installieren.
2. Alle Patch-Dateien in die entsprechenden Stellen des bestehenden Projekts übernehmen.
3. `build_windows.bat` doppelklicken.
4. Den gesamten Ordner `dist\Taviq\` auf den Dozenten-PC kopieren.
5. `Taviq.exe` starten.

Es ist bewusst ein portabler Ordner-Build (`onedir`), keine Installation und keine einzelne selbstentpackende EXE. Die EXE benötigt die mitgelieferten Dateien im Unterordner `_internal`.

## Netzwerk
- Dozenten-PC und iPads müssen im selben WLAN/LAN sein.
- Beim ersten Start kann die Windows-Firewall nachfragen. Zugriff für private Netzwerke zulassen.
- iPads öffnen die auf der Taviq-Startseite angezeigte Adresse, z. B. `http://192.168.1.25:5000`.
- Eine feste IP wird am besten als DHCP-Reservierung im Router eingerichtet. Die App zeigt die aktuell gültige Adresse an; sie erzwingt keine feste IP.
- Port 5000 darf nicht bereits von einer anderen Anwendung belegt sein.

## Hinweise
- Taviq verwendet weiterhin dieselbe Website und dieselbe Sitzungsverwaltung; es gibt keine zweite Datenhaltung.
- `pywebview` nutzt unter Windows die WebView2-Komponente. Windows 11 enthält diese normalerweise; falls sie auf einem Zielgerät fehlt, muss die Microsoft-WebView2-Runtime nachinstalliert werden.
- Der aktuelle Server speichert Sitzungen im Arbeitsspeicher. Beim Beenden der Desktop-App gehen flüchtige Sitzungsdaten wie bisher verloren.
