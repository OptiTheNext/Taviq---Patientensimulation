@echo off
setlocal EnableExtensions
cd /d "%~dp0"

title TAVIQ - Portable Windows Build
echo.
echo ==========================================
echo   TAVIQ - Portable Windows Build
echo ==========================================
echo.

where py >nul 2>nul
if errorlevel 1 (
    echo FEHLER: Python Launcher wurde nicht gefunden.
    echo Zum Erstellen der EXE wird Python 3.12 benoetigt.
    echo Die fertige TAVIQ.exe benoetigt auf dem Ziel-PC KEINE Python-Installation.
    pause
    exit /b 1
)

py -3.12 --version >nul 2>nul
if errorlevel 1 (
    echo FEHLER: Python 3.12 ist nicht installiert.
    echo Bitte Python 3.12 installieren und build_windows.bat erneut starten.
    pause
    exit /b 1
)

if not exist ".build-venv\Scripts\python.exe" (
    echo Erstelle isolierte Build-Umgebung ...
    py -3.12 -m venv .build-venv
    if errorlevel 1 goto :error
)

echo Aktiviere Build-Umgebung ...
call ".build-venv\Scripts\activate.bat"
if errorlevel 1 goto :error

echo Aktualisiere Build-Werkzeuge ...
python -m pip install --upgrade pip
if errorlevel 1 goto :error
python -m pip install -r requirements.txt "pyinstaller>=6.10,<7"
if errorlevel 1 goto :error

echo.
echo Pruefe PyInstaller in der Build-Umgebung ...
python -m PyInstaller --version
if errorlevel 1 goto :error

echo.
echo Erstelle portable Einzel-EXE ...
python -m PyInstaller --noconfirm --clean --onefile --windowed ^
  --paths "falsk-server" ^
  --name TAVIQ ^
  --icon "assets\taviq.ico" ^
  --add-data "falsk-server\templates;falsk-server\templates" ^
  --add-data "falsk-server\static;falsk-server\static" ^
  --collect-all flask_socketio ^
  --collect-all engineio ^
  --collect-all socketio ^
  --collect-all webview ^
  --collect-all qrcode ^
  --collect-all PIL ^
  --hidden-import engineio.async_drivers.threading ^
  desktop_launcher.py

if errorlevel 1 goto :error

if not exist "dist\Logs" mkdir "dist\Logs"

echo.
echo ==========================================
echo   BUILD ERFOLGREICH
echo ==========================================
echo.
echo Die portable Anwendung liegt hier:
echo   dist\TAVIQ.exe
echo.
echo Die EXE kann einzeln auf einen Windows-PC kopiert werden.
echo Beim ersten Start wird daneben der Ordner Logs angelegt.
echo.
echo Hinweis: Die Windows-WebView2-Runtime muss auf dem Ziel-PC
echo vorhanden sein (bei aktuellen Windows-Versionen meist bereits).
echo.
pause
exit /b 0

:error
echo.
echo BUILD FEHLGESCHLAGEN.
echo Bitte die Fehlermeldung oberhalb pruefen.
pause
exit /b 1
