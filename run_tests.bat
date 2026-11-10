@echo off
setlocal
cd /d "%~dp0"

title TAVIQ - Automatisierte Tests
set "PYTHON=.build-venv\Scripts\python.exe"

echo ========================================
echo TAVIQ - Automatisierte Tests
echo Vorhandene Build-Umgebung: .build-venv
echo ========================================
echo.

if not exist "%PYTHON%" (
    echo [FEHLER] Die vorhandene .build-venv wurde nicht gefunden.
    echo.
    echo Bitte zuerst im TAVIQ-Hauptverzeichnis build_windows.bat
    echo ausfuehren. Dadurch wird die Build-Umgebung angelegt.
    echo Es wird keine zusaetzliche .venv erstellt.
    echo.
    pause
    exit /b 1
)

"%PYTHON%" -c "import pytest" >nul 2>nul
if errorlevel 1 (
    echo pytest fehlt. Installiere das Testwerkzeug in .build-venv ...
    "%PYTHON%" -m pip install -r requirements-dev.txt
    if errorlevel 1 (
        echo.
        echo [FEHLER] pytest konnte nicht installiert werden.
        pause
        exit /b 1
    )
)

echo.
echo Starte Tests ...
echo.
"%PYTHON%" -m pytest -q
set "TEST_EXIT_CODE=%ERRORLEVEL%"

echo.
if "%TEST_EXIT_CODE%"=="0" (
    echo [OK] Alle Tests wurden erfolgreich abgeschlossen.
) else (
    echo [FEHLER] Mindestens ein Test ist fehlgeschlagen.
)

echo.
pause
exit /b %TEST_EXIT_CODE%
