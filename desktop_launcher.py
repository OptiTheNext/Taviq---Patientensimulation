"""
TAVIQ Desktop Launcher
Startet den Flask-/Socket.IO-Server und öffnet TAVIQ in einem nativen Fenster.
Im PyInstaller-Onefile-Build liegen Logs dauerhaft neben der EXE.
"""
from __future__ import annotations

import json
import logging
from logging.handlers import QueueHandler, QueueListener, RotatingFileHandler
import multiprocessing
import os
import socket
import sys
import threading
import time
import urllib.error
import urllib.request
from pathlib import Path


APP_TITLE = "TAVIQ – Patientensimulation"
HOST = "0.0.0.0"  # Erforderlich, damit iPads im lokalen Netzwerk zugreifen können.
DEFAULT_PORT = 5000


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


def config_file_path() -> Path:
    """Benutzerbezogener, plattformübergreifender Speicherort der TAVIQ-Konfiguration."""
    if sys.platform == "win32":
        base = Path(os.environ.get("APPDATA", Path.home() / "AppData" / "Roaming"))
    elif sys.platform == "darwin":
        base = Path.home() / "Library" / "Application Support"
    else:
        base = Path(os.environ.get("XDG_CONFIG_HOME", Path.home() / ".config"))
    return base / "TAVIQ" / "taviq_config.json"


def load_configured_port() -> tuple[int, Path]:
    """Lädt den festen Standardport oder einen manuell konfigurierten Ersatzport.

    TAVIQ_PORT als Umgebungsvariable hat Vorrang vor der JSON-Konfiguration.
    Es wird absichtlich niemals automatisch auf andere Ports ausgewichen.
    """
    config_path = config_file_path()
    raw_port = os.environ.get("TAVIQ_PORT")

    if raw_port is None:
        try:
            config_path.parent.mkdir(parents=True, exist_ok=True)
            if not config_path.exists():
                config_path.write_text(
                    json.dumps({"port": DEFAULT_PORT}, indent=2) + "\n",
                    encoding="utf-8",
                )
            config = json.loads(config_path.read_text(encoding="utf-8"))
            raw_port = str(config.get("port", DEFAULT_PORT))
        except (OSError, json.JSONDecodeError, AttributeError, TypeError) as exc:
            raise ValueError(
                f"Die TAVIQ-Konfiguration konnte nicht gelesen werden: {config_path}\n{exc}"
            ) from exc

    try:
        port = int(raw_port)
    except (TypeError, ValueError) as exc:
        raise ValueError("Der konfigurierte TAVIQ-Port muss eine ganze Zahl sein.") from exc

    if not 1024 <= port <= 65535:
        raise ValueError("Der TAVIQ-Port muss zwischen 1024 und 65535 liegen.")
    return port, config_path


# Einzelne, bewusst festgelegte Ausweichports. Es wird niemals ein Portbereich
# geöffnet oder automatisch der nächste freie Port gewählt.
REPLACEMENT_PORTS = (5050, 8000, 8080, 8081, 8765, 9000)


def ensure_port_available(port: int) -> None:
    """Prüft genau einen TCP-Port, ohne ihn dauerhaft zu reservieren."""
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as probe:
        try:
            probe.bind((HOST, port))
        except OSError as exc:
            if exc.errno in (48, 98, 10048, 99, 10049):
                raise OSError(
                    f"TCP-Port {port} ist bereits belegt oder nicht verfügbar."
                ) from exc
            raise


def save_configured_port(config_path: Path, port: int) -> None:
    """Speichert den vom Nutzer gewählten Port atomar in der Benutzerkonfiguration."""
    config_path.parent.mkdir(parents=True, exist_ok=True)
    config = {}
    if config_path.exists():
        try:
            loaded = json.loads(config_path.read_text(encoding="utf-8"))
            if isinstance(loaded, dict):
                config = loaded
        except (OSError, json.JSONDecodeError):
            config = {}
    config["port"] = port
    temporary_path = config_path.with_suffix(config_path.suffix + ".tmp")
    temporary_path.write_text(
        json.dumps(config, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )
    temporary_path.replace(config_path)


def choose_replacement_port(current_port: int) -> int | None:
    """Zeigt bei Portkonflikt eine Auswahl verfügbarer, einzelner Ersatzports."""
    try:
        import tkinter as tk
        from tkinter import ttk, messagebox
    except Exception as exc:
        logging.getLogger("taviq").exception("Portauswahl-Fenster nicht verfügbar.")
        show_error(
            "Der TAVIQ-Port ist belegt und das Auswahlfenster konnte nicht geöffnet werden.\n\n"
            f"Bitte installiere/aktiviere Tkinter oder konfiguriere einen freien Port.\n{exc}"
        )
        return None

    available_ports = []
    for candidate in REPLACEMENT_PORTS:
        if candidate == current_port:
            continue
        try:
            ensure_port_available(candidate)
            available_ports.append(candidate)
        except OSError:
            pass

    if not available_ports:
        show_error(
            "Der TAVIQ-Port ist belegt. Leider ist keiner der vorgesehenen Ersatzports frei.\n\n"
            "Bitte beende den anderen Dienst oder prüfe die TAVIQ-Netzwerkeinstellungen."
        )
        return None

    selected_port: list[int | None] = [None]
    root = tk.Tk()
    root.title(APP_TITLE)
    root.resizable(False, False)
    root.attributes("-topmost", True)

    frame = ttk.Frame(root, padding=18)
    frame.grid(row=0, column=0, sticky="nsew")
    ttk.Label(
        frame,
        text=f"Der eingestellte TAVIQ-Port {current_port} ist bereits belegt.",
        wraplength=390,
    ).grid(row=0, column=0, columnspan=2, sticky="w", pady=(0, 10))
    ttk.Label(
        frame,
        text="Bitte wähle einen freien Ersatzport. Die Auswahl wird für den nächsten Start gespeichert.",
        wraplength=390,
    ).grid(row=1, column=0, columnspan=2, sticky="w", pady=(0, 14))

    choice = tk.StringVar(value="")
    dropdown = ttk.Combobox(
        frame,
        textvariable=choice,
        values=[str(port) for port in available_ports],
        state="readonly",
        width=18,
    )
    dropdown.grid(row=2, column=0, columnspan=2, sticky="ew", pady=(0, 16))
    dropdown.current(0)

    def accept() -> None:
        try:
            candidate = int(choice.get())
            if candidate not in available_ports:
                raise ValueError("Bitte wähle einen Port aus der Liste.")
            # Direkt vor dem Übernehmen erneut prüfen, damit keine veraltete
            # Verfügbarkeitsanzeige verwendet wird.
            ensure_port_available(candidate)
            selected_port[0] = candidate
            root.destroy()
        except (ValueError, OSError) as exc:
            messagebox.showerror(APP_TITLE, str(exc), parent=root)

    def cancel() -> None:
        root.destroy()

    ttk.Button(frame, text="Abbrechen", command=cancel).grid(row=3, column=0, sticky="e", padx=(0, 8))
    ttk.Button(frame, text="TAVIQ mit diesem Port starten", command=accept).grid(row=3, column=1, sticky="e")
    root.protocol("WM_DELETE_WINDOW", cancel)
    root.bind("<Return>", lambda _event: accept())
    root.bind("<Escape>", lambda _event: cancel())
    root.update_idletasks()
    width, height = root.winfo_reqwidth(), root.winfo_reqheight()
    x = (root.winfo_screenwidth() - width) // 2
    y = (root.winfo_screenheight() - height) // 2
    root.geometry(f"{width}x{height}+{x}+{y}")
    root.mainloop()
    return selected_port[0]


def get_lan_ip() -> str:
    probe = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        probe.connect(("192.0.2.1", 80))
        return probe.getsockname()[0]
    except OSError:
        return "Nicht ermittelbar"
    finally:
        probe.close()


def start_server(app, socketio, port: int) -> None:
    logging.getLogger("taviq.server").info(
        "Serverstart auf %s:%s (Release-Modus, Debug und Reloader deaktiviert).",
        HOST, port,
    )
    socketio.run(
        app,
        host=HOST,
        port=port,
        debug=False,
        use_reloader=False,
        allow_unsafe_werkzeug=True,
    )


def run_server_process(port: int, log_queue) -> None:
    """Startet Flask in einem eigenen, beim App-Ende beendbaren Prozess."""
    root_logger = logging.getLogger()
    root_logger.handlers.clear()
    root_logger.addHandler(QueueHandler(log_queue))
    root_logger.setLevel(logging.INFO)
    for logger_name in ("werkzeug", "engineio", "socketio", "flask.app"):
        logging.getLogger(logger_name).setLevel(logging.INFO)

    sys.stdout = StreamToLogger(logging.getLogger("taviq.stdout"), logging.INFO)
    sys.stderr = StreamToLogger(logging.getLogger("taviq.stderr"), logging.ERROR)

    server_dir = resource_root() / "flask-server"
    sys.path.insert(0, str(server_dir))
    from main import app, socketio

    app.config.update(DEBUG=False, TESTING=False, PROPAGATE_EXCEPTIONS=False)
    app.logger.handlers.clear()
    app.logger.propagate = True
    app.logger.setLevel(logging.INFO)
    start_server(app, socketio, port)


def stop_server_process(process, logger: logging.Logger) -> None:
    """Beendet den Serverprozess explizit und erzwingt das Ende bei Bedarf."""
    if process.pid is None:
        return

    if process.is_alive():
        logger.info("TAVIQ-Serverprozess wird beendet.")
        process.terminate()
        process.join(timeout=10)

    if process.is_alive():
        logger.error("TAVIQ-Serverprozess reagiert nicht; Prozess wird erzwungen beendet.")
        process.kill()
        process.join()

    process.close()


def wait_until_ready(port: int, timeout: float = 40.0) -> bool:
    deadline = time.monotonic() + timeout
    url = f"http://127.0.0.1:{port}/"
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

    server_dir = resource_root() / "flask-server"
    if not server_dir.exists():
        logger.error("Serververzeichnis nicht gefunden: %s", server_dir)
        show_error("Die TAVIQ-Programmdateien konnten nicht gefunden werden.")
        return 1

    sys.path.insert(0, str(server_dir))

    try:
        port, config_path = load_configured_port()
    except ValueError as exc:
        logger.error("TAVIQ-Netzwerkkonfiguration ungültig: %s", exc)
        show_error(f"Die TAVIQ-Netzwerkkonfiguration ist ungültig.\n\n{exc}")
        return 1

    try:
        ensure_port_available(port)
    except OSError as conflict:
        logger.warning("Konfigurierter Port %s nicht verfügbar: %s", port, conflict)
        replacement_port = choose_replacement_port(port)
        if replacement_port is None:
            logger.info("TAVIQ-Start nach abgebrochener Portauswahl beendet.")
            return 1
        try:
            ensure_port_available(replacement_port)
            save_configured_port(config_path, replacement_port)
        except (OSError, ValueError) as exc:
            logger.error("Ersatzport %s konnte nicht übernommen werden: %s", replacement_port, exc)
            show_error(
                f"Der ausgewählte Ersatzport {replacement_port} konnte nicht eingerichtet werden.\n\n{exc}"
            )
            return 1
        logger.info("Nutzer hat Ersatzport %s ausgewählt und gespeichert.", replacement_port)
        port = replacement_port

    # main.py und seine Server-Info-API verwenden exakt denselben Port.
    os.environ["TAVIQ_PORT"] = str(port)
    logger.info("Konfigurationsdatei: %s", config_path)
    logger.info("Verwendeter TCP-Port: %s", port)

    log_queue = multiprocessing.get_context("spawn").Queue()
    log_listener = QueueListener(
        log_queue,
        *logging.getLogger().handlers,
        respect_handler_level=True,
    )
    log_listener.start()
    server_process = multiprocessing.get_context("spawn").Process(
        target=run_server_process,
        args=(port, log_queue),
        name="TAVIQ-Server",
    )
    failure_stage = "TAVIQ-Serverprozess"
    try:
        server_process.start()
        if not wait_until_ready(port):
            logger.error("Server antwortet nicht auf Port %s.", port)
            show_error(
                "Der TAVIQ-Server konnte nicht gestartet werden.\n\n"
                f"Bitte prüfe, ob Port {port} bereits verwendet wird.\n"
                "Weitere Details stehen in der TAVIQ-Logdatei."
            )
            return 1

        failure_stage = "Desktopfenster"
        lan_ip = get_lan_ip()
        logger.info("TAVIQ ist bereit: http://127.0.0.1:%s/", port)
        logger.info("LAN-Adresse für iPads: http://%s:%s/", lan_ip, port)

        import webview
        main_window = webview.create_window(
            APP_TITLE,
            f"http://127.0.0.1:{port}/",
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
        logger.exception("%s konnte nicht gestartet werden.", failure_stage)
        if failure_stage == "TAVIQ-Serverprozess":
            show_error(
                "Der TAVIQ-Serverprozess konnte nicht gestartet werden.\n\n"
                "Details stehen in Logs\\taviq.log."
            )
        else:
            show_error(
                "Das TAVIQ-Fenster konnte nicht geöffnet werden.\n\n"
                "Prüfe, ob Microsoft Edge WebView2 auf diesem Windows-PC verfügbar ist.\n"
                "Details stehen in Logs\\taviq.log."
            )
        return 1
    finally:
        stop_server_process(server_process, logger)
        log_listener.stop()
        log_queue.close()
        log_queue.join_thread()

    logger.info("TAVIQ wurde regulär beendet.")
    return 0


if __name__ == "__main__":
    multiprocessing.freeze_support()
    raise SystemExit(main())
