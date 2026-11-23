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

rem Immer den Interpreter der virtuellen Umgebung direkt aufrufen.
rem Die Aktivierung per activate.bat kann bei Windows-Store-Python bzw.
rem bestimmten PATH-/pip-Konfigurationen auf das globale Python zeigen.
set "VENV_PY=%CD%\.build-venv\Scripts\python.exe"
set "VENV_PIP_LICENSES=%CD%\.build-venv\Scripts\pip-licenses.exe"

if not exist "%VENV_PY%" (
    echo FEHLER: Python in .build-venv wurde nicht gefunden.
    goto :error
)

echo Pruefe isolierte Build-Umgebung ...
"%VENV_PY%" -c "import sys; print('Python:', sys.executable); print('Umgebung:', sys.prefix)"
if errorlevel 1 goto :error

"%VENV_PY%" -m ensurepip --upgrade
if errorlevel 1 goto :error

echo Aktualisiere Build-Werkzeuge ...
"%VENV_PY%" -m pip --isolated install --upgrade pip
if errorlevel 1 goto :error
"%VENV_PY%" -m pip --isolated install -r requirements.txt
if errorlevel 1 goto :error

echo Installiere Werkzeug zur Lizenzdokumentation ...
"%VENV_PY%" -m pip --isolated install -r requirements-license.txt
if errorlevel 1 goto :error

if not exist "flask-server\static\data" mkdir "flask-server\static\data"

echo Erstelle Lizenzuebersicht fuer alle Laufzeit-Abhaengigkeiten ...
if not exist "%VENV_PIP_LICENSES%" (
    echo FEHLER: pip-licenses.exe fehlt in .build-venv\Scripts.
    echo Diagnose der tatsaechlich verwendeten Build-Umgebung:
    "%VENV_PY%" -m pip show pip-licenses
    echo.
    echo Falls pip-licenses hier nicht angezeigt wird, bitte die Datei
    echo .build-venv loeschen und den Build erneut starten.
    goto :error
)
"%VENV_PIP_LICENSES%" --from=mixed --format=json --with-urls --with-license-file --with-notice-file --output-file="flask-server\static\data\third_party_licenses.json"
if errorlevel 1 goto :error

echo Installiere PyInstaller fuer den Windows-Build ...
"%VENV_PY%" -m pip --isolated install "pyinstaller>=6.10,<7"
if errorlevel 1 goto :error

echo.
echo Pruefe PyInstaller in der Build-Umgebung ...
"%VENV_PY%" -m PyInstaller --version
if errorlevel 1 goto :error

echo.
echo Erstelle portable Einzel-EXE ...
"%VENV_PY%" -m PyInstaller --noconfirm --clean --onefile --windowed ^
  --paths "flask-server" ^
  --name TAVIQ ^
  --icon "assets\taviq.ico" ^
  --add-data "flask-server\templates;flask-server\templates" ^
  --add-data "flask-server\static;flask-server\static" ^
  --collect-all flask_socketio ^
  --collect-all engineio ^
  --collect-all socketio ^
  --collect-all webview ^
  --collect-all qrcode ^
  --collect-all PIL ^
  --hidden-import engineio.async_drivers.threading ^
  desktop_launcher.py

if errorlevel 1 goto :error

if not exist "dist\Blueprints" mkdir "dist\Blueprints"
xcopy /E /I /Y "Blueprints" "dist\Blueprints" >nul
if errorlevel 2 goto :error

if not exist "dist\Logs" mkdir "dist\Logs"

echo.
echo ==========================================
echo   BUILD ERFOLGREICH
echo ==========================================
echo.
echo Die portable Anwendung liegt hier:
echo   dist\TAVIQ.exe
echo   dist\Blueprints\
echo.
echo TAVIQ.exe und Blueprints zusammen auf den Ziel-PC kopieren.
echo Beim ersten Start werden daneben die Ordner Logs und Blueprints verwendet.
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
