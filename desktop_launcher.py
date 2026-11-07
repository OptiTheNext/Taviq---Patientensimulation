"""
TAVIQ Desktop Launcher
Startet den Flask-/Socket.IO-Server und öffnet TAVIQ in einem nativen Fenster.
Im PyInstaller-Onefile-Build liegen Logs dauerhaft neben der EXE.
"""
from __future__ import annotations

import logging
from logging.handlers import RotatingFileHandler
import os
import socket
import sys
import threading
import time
import urllib.error
import urllib.request
from pathlib import Path


APP_TITLE = "TAVIQ – Patientensimulation"
HOST = "0.0.0.0"
PORT = 5000


def resource_root() -> Path:
    """Pfad zu den mit PyInstaller gebündelten Ressourcen bzw. zum Quellprojekt."""
    if getattr(sys, "frozen", False):
        return Path(getattr(sys, "_MEIPASS", Path(sys.executable).parent))
    return Path(__file__).resolve().parent


def writable_app_root() -> Path:
    """Schreibbarer Ordner neben der EXE; im Quellmodus neben diesem Launcher."""
    if getattr(sys, "frozen", False):
        return Path(sys.executable).resolve().parent
    return Path(__file__).resolve().parent


class StreamToLogger:
    """Leitet print()-Ausgaben bestehender Projektdateien in die Logdatei um."""
    def __init__(self, logger: logging.Logger, level: int):
        self.logger = logger
        self.level = level
        self._buffer = ""

    def write(self, message: str) -> int:
        if not message:
            return 0
        self._buffer += str(message)
        while "\n" in self._buffer:
            line, self._buffer = self._buffer.split("\n", 1)
            if line.strip():
                self.logger.log(self.level, line.rstrip())
        return len(message)

    def flush(self) -> None:
        if self._buffer.strip():
            self.logger.log(self.level, self._buffer.rstrip())
        self._buffer = ""

    def isatty(self) -> bool:
        return False


def configure_logging() -> Path:
    base = writable_app_root()
    log_dir = base / "Logs"
    try:
        log_dir.mkdir(parents=True, exist_ok=True)
        test_file = log_dir / ".write-test"
        test_file.write_text("ok", encoding="utf-8")
        test_file.unlink(missing_ok=True)
    except OSError:
        # Fallback, falls die EXE aus einem schreibgeschützten Verzeichnis gestartet wird.
        local_app_data = Path(os.environ.get("LOCALAPPDATA", Path.home()))
        log_dir = local_app_data / "TAVIQ" / "Logs"
        log_dir.mkdir(parents=True, exist_ok=True)

    log_file = log_dir / "taviq.log"
    handler = RotatingFileHandler(
        log_file, maxBytes=5 * 1024 * 1024, backupCount=5, encoding="utf-8"
    )
    formatter = logging.Formatter(
        "%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
        datefmt="%Y-%m-%d %H:%M:%S",
    )
    handler.setFormatter(formatter)

    root_logger = logging.getLogger()
    root_logger.setLevel(logging.INFO)
    root_logger.handlers.clear()
    root_logger.addHandler(handler)

    logging.captureWarnings(True)
    for logger_name in ("werkzeug", "engineio", "socketio", "flask.app", "webview"):
        logging.getLogger(logger_name).setLevel(logging.INFO)

    sys.stdout = StreamToLogger(logging.getLogger("taviq.stdout"), logging.INFO)
    sys.stderr = StreamToLogger(logging.getLogger("taviq.stderr"), logging.ERROR)

    def handle_exception(exc_type, exc_value, exc_traceback):
        if issubclass(exc_type, KeyboardInterrupt):
            return
        logging.getLogger("taviq.crash").critical(
            "Nicht abgefangener Fehler", exc_info=(exc_type, exc_value, exc_traceback)
        )

    sys.excepthook = handle_exception
    if hasattr(threading, "excepthook"):
        def thread_exception(args):
            logging.getLogger("taviq.thread").critical(
                "Fehler in Hintergrundthread",
                exc_info=(args.exc_type, args.exc_value, args.exc_traceback),
            )
        threading.excepthook = thread_exception

    logging.getLogger("taviq").info("TAVIQ wird gestartet.")
    logging.getLogger("taviq").info("Logdatei: %s", log_file)
    return log_dir


def get_lan_ip() -> str:
    probe = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        probe.connect(("192.0.2.1", 80))
        return probe.getsockname()[0]
    except OSError:
        return "Nicht ermittelbar"
    finally:
        probe.close()


def start_server(app, socketio) -> None:
    logging.getLogger("taviq.server").info(
        "Serverstart auf %s:%s (Release-Modus, Debug und Reloader deaktiviert).",
        HOST, PORT,
    )
    socketio.run(
        app,
        host=HOST,
        port=PORT,
        debug=False,
        use_reloader=False,
        allow_unsafe_werkzeug=True,
    )


def wait_until_ready(timeout: float = 40.0) -> bool:
    deadline = time.monotonic() + timeout
    url = f"http://127.0.0.1:{PORT}/"
    while time.monotonic() < deadline:
        try:
            with urllib.request.urlopen(url, timeout=1) as response:
                return response.status == 200
        except (OSError, urllib.error.URLError):
            time.sleep(0.3)
    return False


def show_error(message: str) -> None:
    try:
        import tkinter as tk
        from tkinter import messagebox
        root = tk.Tk()
        root.withdraw()
        messagebox.showerror(APP_TITLE, message)
        root.destroy()
    except Exception:
        logging.getLogger("taviq").exception("Fehlerdialog konnte nicht angezeigt werden.")


def main() -> int:
    configure_logging()
    logger = logging.getLogger("taviq")

    server_dir = resource_root() / "falsk-server"
    if not server_dir.exists():
        logger.error("Serververzeichnis nicht gefunden: %s", server_dir)
        show_error("Die TAVIQ-Programmdateien konnten nicht gefunden werden.")
        return 1

    sys.path.insert(0, str(server_dir))

    try:
        from main import app, socketio
        app.config.update(DEBUG=False, TESTING=False, PROPAGATE_EXCEPTIONS=False)
        # Flask-eigene Meldungen sollen in denselben rotierenden Logstrom laufen.
        app.logger.handlers.clear()
        app.logger.propagate = True
        app.logger.setLevel(logging.INFO)
    except Exception:
        logger.exception("TAVIQ-Server konnte nicht importiert werden.")
        show_error(
            "TAVIQ konnte nicht gestartet werden.\n\n"
            "Details stehen in Logs\\taviq.log."
        )
        return 1

    server_thread = threading.Thread(
        target=start_server,
        args=(app, socketio),
        name="TAVIQ-Server",
        daemon=True,
    )
    server_thread.start()

    if not wait_until_ready():
        logger.error("Server antwortet nicht. Möglicherweise ist Port %s belegt.", PORT)
        show_error(
            "Der TAVIQ-Server konnte nicht gestartet werden.\n\n"
            f"Bitte prüfe, ob Port {PORT} bereits verwendet wird.\n"
            "Weitere Details stehen in Logs\\taviq.log."
        )
        return 1

    lan_ip = get_lan_ip()
    logger.info("TAVIQ ist bereit: http://127.0.0.1:%s/", PORT)
    logger.info("LAN-Adresse für iPads: http://%s:%s/", lan_ip, PORT)

    try:
        import webview
        main_window = webview.create_window(
            APP_TITLE,
            f"http://127.0.0.1:{PORT}/",
            width=1440,
            height=960,
            min_size=(960, 680),
            background_color="#f5f8fa",
        )

        def confirm_application_close():
            """Verhindert versehentliches Schließen der portablen App."""
            try:
                import tkinter as tk
                from tkinter import messagebox
                root = tk.Tk()
                root.withdraw()
                root.attributes("-topmost", True)
                confirmed = messagebox.askyesno(
                    APP_TITLE,
                    "Möchten Sie TAVIQ wirklich schließen?",
                    icon="question",
                    parent=root,
                )
                root.destroy()
                return confirmed
            except Exception:
                logger.exception("Schließbestätigung konnte nicht angezeigt werden.")
                # Im Fehlerfall sicherheitshalber nicht unbemerkt schließen.
                return False

        def on_window_closing():
            return confirm_application_close()

        main_window.events.closing += on_window_closing
        webview.start(debug=False)
    except Exception:
        logger.exception("Desktopfenster konnte nicht geöffnet werden.")
        show_error(
            "Das TAVIQ-Fenster konnte nicht geöffnet werden.\n\n"
            "Prüfe, ob Microsoft Edge WebView2 auf diesem Windows-PC verfügbar ist.\n"
            "Details stehen in Logs\\taviq.log."
        )
        return 1

    logger.info("TAVIQ wurde regulär beendet.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
