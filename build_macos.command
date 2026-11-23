#!/bin/bash
set -Eeuo pipefail

# TAVIQ macOS Build – auf dem Mac aus dem Projekt-Hauptverzeichnis starten.
ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT_DIR"

APP_NAME="TAVIQ"
VENV="$ROOT_DIR/.build-venv-macos"
PYTHON="$VENV/bin/python"
ICON_SOURCE="$ROOT_DIR/flask-server/static/img/taviq-icon.png"
ICONSET="$ROOT_DIR/build/TAVIQ.iconset"
ICON_FILE="$ROOT_DIR/assets/taviq.icns"

say() { printf "\n\033[1;36m%s\033[0m\n" "$1"; }
die() { printf "\nFEHLER: %s\n" "$1" >&2; read -r -p "Mit Enter beenden..." _ || true; exit 1; }
trap 'status=$?; if [ "$status" -ne 0 ]; then echo; echo "BUILD FEHLGESCHLAGEN (Exit-Code $status)."; read -r -p "Mit Enter beenden..." _ || true; fi' EXIT

say "TAVIQ – macOS Build"

if [[ "$(uname -s)" != "Darwin" ]]; then
  die "Dieser Build muss direkt auf macOS ausgeführt werden. PyInstaller erstellt keine native macOS-App unter Windows/Linux."
fi

if ! command -v python3.12 >/dev/null 2>&1; then
  die "Python 3.12 wurde nicht gefunden. Installiere Python 3.12 (z. B. von python.org oder über Homebrew) und starte erneut."
fi

if [[ ! -x "$PYTHON" ]]; then
  say "Erstelle isolierte macOS-Build-Umgebung ..."
  python3.12 -m venv "$VENV"
fi

say "Aktualisiere Build-Werkzeuge ..."
"$PYTHON" -m pip install --upgrade pip

say "Installiere TAVIQ-Laufzeit-Abhängigkeiten ..."
"$PYTHON" -m pip install -r requirements.txt

say "Installiere Werkzeug zur Lizenzdokumentation ..."
"$PYTHON" -m pip install -r requirements-license.txt

say "Erstelle Lizenzübersicht für alle Laufzeit-Abhängigkeiten ..."
if [[ ! -x "$VENV/bin/pip-licenses" ]]; then
  die "pip-licenses wurde nicht in .build-venv-macos installiert. Prüfe die pip-Installationsausgabe."
fi
mkdir -p "flask-server/static/data"
"$VENV/bin/pip-licenses" --from=mixed --format=json --with-urls --with-license-file --with-notice-file \
  --output-file="flask-server/static/data/third_party_licenses.json"

say "Installiere PyInstaller ..."
"$PYTHON" -m pip install "pyinstaller>=6.10,<7"
"$PYTHON" -m PyInstaller --version

# macOS verwendet .icns statt der Windows-.ico-Datei.
ICON_ARGS=()
if [[ -f "$ICON_SOURCE" ]] && command -v sips >/dev/null 2>&1 && command -v iconutil >/dev/null 2>&1; then
  mkdir -p "$ICONSET" "$(dirname "$ICON_FILE")"
  sips -z 16 16 "$ICON_SOURCE" --out "$ICONSET/icon_16x16.png" >/dev/null
  sips -z 32 32 "$ICON_SOURCE" --out "$ICONSET/icon_16x16@2x.png" >/dev/null
  sips -z 32 32 "$ICON_SOURCE" --out "$ICONSET/icon_32x32.png" >/dev/null
  sips -z 64 64 "$ICON_SOURCE" --out "$ICONSET/icon_32x32@2x.png" >/dev/null
  sips -z 128 128 "$ICON_SOURCE" --out "$ICONSET/icon_128x128.png" >/dev/null
  sips -z 256 256 "$ICON_SOURCE" --out "$ICONSET/icon_128x128@2x.png" >/dev/null
  sips -z 256 256 "$ICON_SOURCE" --out "$ICONSET/icon_256x256.png" >/dev/null
  sips -z 512 512 "$ICON_SOURCE" --out "$ICONSET/icon_256x256@2x.png" >/dev/null
  sips -z 512 512 "$ICON_SOURCE" --out "$ICONSET/icon_512x512.png" >/dev/null
  sips -z 1024 1024 "$ICON_SOURCE" --out "$ICONSET/icon_512x512@2x.png" >/dev/null
  iconutil -c icns "$ICONSET" -o "$ICON_FILE"
  ICON_ARGS=(--icon "$ICON_FILE")
else
  echo "HINWEIS: macOS-Symbol konnte nicht erstellt werden; Build erfolgt ohne eigenes App-Symbol."
fi

say "Erstelle TAVIQ.app ..."
rm -rf "$ROOT_DIR/dist/$APP_NAME.app"
"$PYTHON" -m PyInstaller --noconfirm --clean --windowed \
  --paths "$ROOT_DIR/flask-server" \
  --name "$APP_NAME" \
  "${ICON_ARGS[@]}" \
  --add-data "$ROOT_DIR/flask-server/templates:flask-server/templates" \
  --add-data "$ROOT_DIR/flask-server/static:flask-server/static" \
  --collect-all flask_socketio \
  --collect-all engineio \
  --collect-all socketio \
  --collect-all webview \
  --collect-all qrcode \
  --collect-all PIL \
  --hidden-import engineio.async_drivers.threading \
  "$ROOT_DIR/desktop_launcher.py"

[[ -d "$ROOT_DIR/dist/$APP_NAME.app" ]] || die "PyInstaller hat TAVIQ.app nicht erstellt."
mkdir -p "$ROOT_DIR/dist/Blueprints"
cp -R "$ROOT_DIR/Blueprints/." "$ROOT_DIR/dist/Blueprints/"
mkdir -p "$ROOT_DIR/dist/Logs"

say "BUILD ERFOLGREICH"
echo "Die macOS-App liegt hier:"
echo "  dist/$APP_NAME.app"
echo "Fallvorlagen liegen hier:"
echo "  dist/Blueprints"
echo
echo "Die App kann auf einen Mac mit gleicher CPU-Architektur kopiert werden."
echo "Für Intel- und Apple-Silicon-Macs werden getrennte Builds empfohlen."
echo "Beim ersten Start ggf. Rechtsklick > Öffnen verwenden (nicht signierter Eigenbuild)."
echo "Logs: ~/Library/Application Support/TAVIQ/Logs (bei nicht beschreibbarem App-Ordner)"
echo
read -r -p "Mit Enter beenden..." _ || true
trap - EXIT
