# TAVIQ – macOS-App bauen und starten

TAVIQ basiert auf Flask, Flask-SocketIO und pywebview. Der Webserver und die Weboberfläche sind grundsätzlich plattformunabhängig. Für macOS wird jedoch ein eigener nativer Build benötigt; eine Windows-EXE kann nicht auf macOS ausgeführt werden.

## Voraussetzungen

- macOS
- Python 3.12
- Internetverbindung für die erstmalige Installation der Python-Pakete
- Xcode Command Line Tools, falls pip beim Installieren nativer Abhängigkeiten danach fragt (`xcode-select --install`)

## Build

1. Das vollständige TAVIQ-Projekt auf den Mac kopieren.
2. `build_macos.command` im Projekt-Hauptverzeichnis per Doppelklick starten. Falls macOS die Ausführung blockiert: im Terminal `chmod +x build_macos.command` ausführen und anschließend `./build_macos.command` starten.
3. Das Skript legt `.build-venv-macos` an, installiert die Laufzeit- und Build-Abhängigkeiten isoliert und erstellt automatisch die Lizenzübersicht.
4. Das Ergebnis befindet sich unter `dist/TAVIQ.app`.

Der Build muss auf macOS selbst ausgeführt werden. PyInstaller baut keine native macOS-App aus Windows oder Linux heraus. Die Windows-Build-Umgebung (`.build-venv`) bleibt davon getrennt.

## Start und Netzwerk

`dist/TAVIQ.app` per Doppelklick starten. TAVIQ öffnet ein natives Fenster und startet den Flask-/Socket.IO-Server lokal auf Port 5000. Für die Verbindung von iPads oder anderen Geräten im selben Netzwerk muss die macOS-Firewall eingehende Verbindungen für TAVIQ zulassen. Geräte rufen die im Netzwerk erreichbare Mac-IP-Adresse mit Port 5000 auf.

## Apple Silicon und Intel

PyInstaller erstellt eine App für die Architektur des Macs, auf dem der Build läuft. Für eine native App auf Apple Silicon (arm64) und Intel-Macs (x86_64) sind getrennte Builds auf entsprechender Hardware bzw. geeigneten Python-Installationen erforderlich. Ein universeller Build wird durch dieses Skript nicht zugesichert.

## Gatekeeper, Signierung und Notarisierung

Der lokal erzeugte Build ist standardmäßig nicht mit einem Apple-Developer-Zertifikat signiert und nicht notarisiert. macOS kann deshalb beim ersten Öffnen eine Sicherheitswarnung anzeigen. Für eine öffentliche Verteilung außerhalb eines kontrollierten Trainingsumfelds sollten Code-Signierung und Apple-Notarisierung ergänzt werden.

## Logs

Wenn der App-Ordner beschreibbar ist, liegen Logs im Ordner `Logs` neben der App. Andernfalls verwendet TAVIQ:

`~/Library/Application Support/TAVIQ/Logs/taviq.log`
