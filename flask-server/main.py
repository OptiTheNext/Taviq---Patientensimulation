from flask import Flask, render_template, jsonify, request, send_file
from flask_socketio import SocketIO, join_room
from datetime import datetime, timezone
from threading import Lock
from uuid import uuid4
from copy import deepcopy
import time
import math
import secrets
import socket
import sys
import os
from pathlib import Path
from io import BytesIO
import qrcode

# Ressourcenpfade funktionieren sowohl im Quellprojekt als auch im PyInstaller-Onefile-Build.
if getattr(sys, "frozen", False):
    TAVIQ_SERVER_DIR = Path(getattr(sys, "_MEIPASS", Path(__file__).resolve().parent)) / "flask-server"
else:
    TAVIQ_SERVER_DIR = Path(__file__).resolve().parent

app = Flask(
    __name__,
    template_folder=str(TAVIQ_SERVER_DIR / "templates"),
    static_folder=str(TAVIQ_SERVER_DIR / "static"),
)
app.config["SECRET_KEY"] = "patientensimulation-local-secret"

socketio = SocketIO(
    app,
    cors_allowed_origins="*",
    async_mode="threading"
)

# =========================================
# SITZUNGSVERWALTUNG
# =========================================

sessions = {}
sessions_lock = Lock()
socket_clients = {}

ROLE_TIMEOUT = 150  # Monitor meldet sich alle 60 s; großzügiger iPad-Hintergrundpuffer
# Eine unterbrochene Rolle bleibt reserviert, bis der Dozent sie freigibt.
PAGER_DURATION = 30


def current_time():
    return time.time()


def cleanup_sessions():
    """Rollen werden bei Heartbeat-Ausfall NICHT freigegeben.

    Die Rolle bleibt reserviert, damit ein kurzzeitig pausierter Browser
    (insbesondere iPadOS) sie nach der Rückkehr mit demselben Token
    wiederverwenden kann. Die Freigabe erfolgt bewusst durch den Dozenten.
    """
    return False


def session_to_dict(session):
    return {
        "id": session["id"],
        "name": session["name"],
        "description": session["description"],
        "created_at": session["created_at"],
        "instructor": session["roles"]["instructor"] is not None,
        "monitor": session["roles"]["monitor"] is not None
    }


def get_socket_room(session_id):
    return f"simulation_{session_id}"


def merge_simulation_state(old_state, new_state):
    """
    Führt neue Simulationsdaten mit dem bisher gespeicherten Stand zusammen.

    Dadurch bleiben bereits gespeicherte Einstellungen erhalten,
    wenn ein Update nur einzelne Werte enthält.
    """

    if not isinstance(old_state, dict):
        old_state = {}

    if not isinstance(new_state, dict):
        return deepcopy(old_state)

    result = deepcopy(old_state)

    for key, value in new_state.items():
        if isinstance(value, dict) and isinstance(result.get(key), dict):
            result[key] = merge_simulation_state(result[key], value)
        else:
            result[key] = deepcopy(value)

    return result


# =========================================
# PAGER: STATUS VERWALTEN
# =========================================

def get_pager_state(session):
    """Liefert den aktuellen Pager- und Simulationsstatus."""

    pager = session["pager"]

    return {
        "phase": pager["phase"],
        "message": pager["message"],
        "duration": PAGER_DURATION,
        "timer_started_at": session["timer_started_at"]
    }


def broadcast_pager_state(session_id):
    """Liest und sendet den Pagerstatus atomar in Sitzungsreihenfolge."""

    with sessions_lock:
        session = sessions.get(session_id)

        if not session:
            return

        state = get_pager_state(session)
        socketio.emit(
            "pager_state",
            state,
            to=get_socket_room(session_id)
        )


def pager_timeout(session_id, alert_id):
    """Beendet das Piepsen nach 30 Sekunden."""

    socketio.sleep(PAGER_DURATION)

    with sessions_lock:
        session = sessions.get(session_id)

        if not session:
            return

        pager = session["pager"]

        if (
            pager["phase"] == "alerting"
            and pager["alert_id"] == alert_id
        ):
            pager["phase"] = "message"

    broadcast_pager_state(session_id)

    print(f"Pager-Zeit abgelaufen: {session_id}")


# =========================================
# STARTSEITE
# =========================================

@app.route("/")
def index():
    return render_template("index.html")


@app.route("/impressum")
def impressum():
    return render_template("impressum.html")


@app.route("/versionsverlauf")
def versionsverlauf():
    return render_template("versionsverlauf.html")


@app.route("/lizenzen")
def lizenzen():
    """Zeigt die beim Build erfassten Lizenzen der Python-Abhängigkeiten."""
    return render_template("lizenzen.html")


def get_server_port():
    """Liefert den vom Desktop-Launcher gewählten Port (Fallback: 5000)."""
    try:
        port = int(os.environ.get("TAVIQ_PORT", "5000"))
        return port if 1 <= port <= 65535 else 5000
    except (TypeError, ValueError):
        return 5000


def get_lan_ip():
    """Ermittelt die IPv4-Adresse, über die andere Geräte den PC erreichen."""
    probe = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        probe.connect(("192.0.2.1", 80))
        return probe.getsockname()[0]
    except OSError:
        return "Nicht ermittelbar"
    finally:
        probe.close()


@app.route("/api/server-info")
def server_info():
    lan_ip = get_lan_ip()
    port = get_server_port()
    return jsonify({
        "lan_ip": lan_ip,
        "port": port,
        "url": f"http://{lan_ip}:{port}"
    })


@app.route("/api/server-qr-code")
def server_qr_code():
    """Erzeugt den QR-Code serverseitig; benötigt keine externe JavaScript-Bibliothek."""
    server_url = f"http://{get_lan_ip()}:{get_server_port()}"
    qr = qrcode.QRCode(
        version=None,
        error_correction=qrcode.constants.ERROR_CORRECT_M,
        box_size=8,
        border=3,
    )
    qr.add_data(server_url)
    qr.make(fit=True)
    image = qr.make_image(fill_color="#172b38", back_color="white")
    buffer = BytesIO()
    image.save(buffer, format="PNG")
    buffer.seek(0)
    return send_file(buffer, mimetype="image/png", max_age=0)


# =========================================
# API: SITZUNGEN ABRUFEN
# =========================================

@app.route("/api/sessions", methods=["GET"])
def get_sessions():
    changed = cleanup_sessions()

    with sessions_lock:
        result = [
            session_to_dict(session)
            for session in sessions.values()
            if not session.get("closed")
        ]

    if changed:
        socketio.emit("sessions_changed")

    return jsonify(result)


# =========================================
# API: SITZUNG ERSTELLEN
# =========================================

@app.route("/api/sessions", methods=["POST"])
def create_session():
    data = request.get_json(silent=True) or {}

    name = str(data.get("name", "")).strip()
    description = str(data.get("description", "")).strip()

    if not name:
        return jsonify({
            "error": "Ein Sitzungsname ist erforderlich."
        }), 400

    if len(name) > 60 or len(description) > 250:
        return jsonify({
            "error": "Die Eingabe ist zu lang."
        }), 400

    session_id = f"SIM-{uuid4().hex[:8].upper()}"

    session = {
        "id": session_id,
        "name": name,
        "description": description,
        "created_at": datetime.now(timezone.utc).isoformat(),

        "roles": {
            "instructor": None,
            "monitor": None
        },

        # PAGER-STATUS
        "pager": {
            "phase": "waiting",
            "message": "",
            "alert_id": None
        },

        # SIMULATIONSTIMER
        "timer_started_at": None,

        # GESPEICHERTER SIMULATIONSSTAND
        # Enthält unter anderem Kurven- und Vitalwertsichtbarkeit.
        "simulation_state": {},

        # EKG-AUFZEICHNUNGEN
        "ecg_records": [],

        # SIMULATIONSVERLAUF UND DOZENTENPROTOKOLL
        "timeline": [],
        "instructor_events": [],

        # ABSCHLUSSSTATUS
        "ended": False,
        "end_requested": False,
        "instructor_confirmed_end": False,
        "monitor_confirmed_end": False,
        "closed": False,
        "ended_at": None
    }

    with sessions_lock:
        sessions[session_id] = session

    socketio.emit("sessions_changed")

    return jsonify(session_to_dict(session)), 201


# =========================================
# API: SITZUNG LÖSCHEN
# =========================================

@app.route("/api/sessions/<session_id>", methods=["DELETE"])
def delete_session(session_id):
    cleanup_sessions()

    with sessions_lock:
        session = sessions.get(session_id)

        if not session:
            return jsonify({
                "success": False,
                "error": "Sitzung nicht gefunden."
            }), 404

        instructor_connected = session["roles"]["instructor"] is not None
        monitor_connected = session["roles"]["monitor"] is not None

        if instructor_connected and monitor_connected:
            return jsonify({
                "success": False,
                "error": "Beide Teilnehmer sind noch verbunden."
            }), 409

        del sessions[session_id]

        clients_to_remove = [
            sid
            for sid, client in socket_clients.items()
            if client["session_id"] == session_id
        ]

        for sid in clients_to_remove:
            socket_clients.pop(sid, None)

    socketio.emit(
        "session_closed",
        {"session_id": session_id},
        to=get_socket_room(session_id)
    )

    socketio.emit("sessions_changed")

    print(f"Sitzung gelöscht: {session_id}")

    return jsonify({"success": True})


# =========================================
# API: SITZUNG BEITRETEN
# =========================================

@app.route("/api/sessions/<session_id>/join", methods=["POST"])
def join_session(session_id):
    cleanup_sessions()

    data = request.get_json(silent=True) or {}
    role = data.get("role")

    if role not in ("instructor", "monitor"):
        return jsonify({"error": "Ungültige Rolle."}), 400

    with sessions_lock:
        session = sessions.get(session_id)

        if not session:
            return jsonify({"error": "Sitzung nicht gefunden."}), 404

        if session.get("closed"):
            return jsonify({
                "error": "Diese Sitzung wurde bereits geschlossen."
            }), 410

        if session["roles"][role] is not None:
            return jsonify({
                "error": "Diese Rolle ist bereits belegt."
            }), 409

        token = uuid4().hex

        session["roles"][role] = {
            "token": token,
            "last_seen": current_time()
        }

    socketio.emit("sessions_changed")

    return jsonify({
        "success": True,
        "token": token,
        "session_id": session_id,
        "role": role
    })


# =========================================
# API: MONITOR-STATUS UND MANUELLE FREIGABE
# =========================================

@app.route("/api/sessions/<session_id>/monitor-status", methods=["POST"])
def monitor_status(session_id):
    data = request.get_json(silent=True) or {}
    token = data.get("token")

    with sessions_lock:
        session = sessions.get(session_id)
        if not session:
            return jsonify({"error": "Sitzung nicht gefunden."}), 404

        instructor = session["roles"].get("instructor")
        if not instructor or instructor.get("token") != token:
            return jsonify({"error": "Dozentenverbindung nicht gültig."}), 403

        monitor = session["roles"].get("monitor")
        if not monitor:
            result = {"reserved": False, "connected": False, "age": None}
        else:
            age = max(0, int(current_time() - monitor.get("last_seen", 0)))
            result = {
                "reserved": True,
                "connected": age <= ROLE_TIMEOUT,
                "age": age
            }

    return jsonify(result)


@app.route("/api/sessions/<session_id>/release-monitor", methods=["POST"])
def release_monitor(session_id):
    data = request.get_json(silent=True) or {}
    token = data.get("token")
    disconnected_sids = []

    with sessions_lock:
        session = sessions.get(session_id)
        if not session:
            return jsonify({"error": "Sitzung nicht gefunden."}), 404

        instructor = session["roles"].get("instructor")
        if not instructor or instructor.get("token") != token:
            return jsonify({"error": "Dozentenverbindung nicht gültig."}), 403

        monitor = session["roles"].get("monitor")
        if not monitor:
            return jsonify({"success": True, "released": False})

        age = max(0, current_time() - monitor.get("last_seen", 0))
        if age <= ROLE_TIMEOUT:
            return jsonify({
                "error": "Der Monitor ist noch verbunden. Eine Freigabe ist erst nach Verbindungsverlust möglich."
            }), 409

        session["roles"]["monitor"] = None
        for sid, client in list(socket_clients.items()):
            if client.get("session_id") == session_id and client.get("role") == "monitor":
                socket_clients.pop(sid, None)
                disconnected_sids.append(sid)

    for sid in disconnected_sids:
        socketio.emit("session_role_released", {"role": "monitor"}, to=sid)
        socketio.server.disconnect(sid, namespace="/")

    socketio.emit("sessions_changed")
    return jsonify({"success": True, "released": True})


# =========================================
# API: HEARTBEAT
# =========================================

@app.route("/api/sessions/<session_id>/heartbeat", methods=["POST"])
def session_heartbeat(session_id):
    data = request.get_json(silent=True) or {}

    role = data.get("role")
    token = data.get("token")

    if role not in ("instructor", "monitor") or not token:
        return jsonify({"error": "Ungültige Verbindung."}), 400

    with sessions_lock:
        session = sessions.get(session_id)

        if not session:
            return jsonify({"error": "Sitzung nicht gefunden."}), 404

        connection = session["roles"][role]

        if not connection or connection["token"] != token:
            return jsonify({
                "error": "Verbindung nicht mehr gültig."
            }), 403

        connection["last_seen"] = current_time()

    return jsonify({"success": True})


# =========================================
# API: SITZUNG VERLASSEN
# =========================================

@app.route("/api/sessions/<session_id>/leave", methods=["POST"])
def leave_session(session_id):
    """Gibt eine Rolle nur für das passende Sitzungstoken frei.

    Der Endpunkt ist absichtlich idempotent, da sowohl der explizite
    Abmeldebutton als auch pagehide/sendBeacon ihn aufrufen können.
    """
    data = request.get_json(silent=True) or {}

    role = data.get("role")
    token = data.get("token")

    if role not in ("instructor", "monitor") or not token:
        return jsonify({"error": "Ungültige Anfrage."}), 400

    disconnected_sids = []
    released = False

    with sessions_lock:
        session = sessions.get(session_id)
        if not session:
            return jsonify({"success": True, "released": False})

        connection = session["roles"].get(role)
        if connection and secrets.compare_digest(
            str(connection.get("token") or ""),
            str(token)
        ):
            # Während der Auswertung bleibt die Rollenberechtigung erhalten.
            # Der Seitenwechsel zur Auswertungsseite löst pagehide aus; ohne
            # diese Ausnahme würde session.js das Token vor dem finalen
            # Sitzungsabschluss freigeben.
            if (
                session.get("ended")
                and session.get("instructor_confirmed_end")
                and session.get("monitor_confirmed_end")
                and not session.get("closed")
            ):
                return jsonify({
                    "success": True,
                    "released": False,
                    "preserved_for_report": True
                })

            session["roles"][role] = None
            released = True

            for sid, client in list(socket_clients.items()):
                if (client.get("session_id") == session_id
                        and client.get("role") == role
                        and client.get("token") == token):
                    socket_clients.pop(sid, None)
                    disconnected_sids.append(sid)

    for sid in disconnected_sids:
        socketio.server.disconnect(sid, namespace="/")

    if released:
        socketio.emit("sessions_changed")
        print(f"Sitzungsrolle regulär verlassen: {session_id} / {role}")

    return jsonify({"success": True, "released": released})


# =========================================
# SEITENROUTEN
# =========================================

@app.route("/steuern")
def steuern():
    return render_template("steuern.html")


@app.route("/steuern/<session_id>")
def steuern_session(session_id):
    with sessions_lock:
        if session_id not in sessions:
            return "Simulation nicht gefunden.", 404

    return render_template(
        "steuern.html",
        session_id=session_id,
        session_role="instructor"
    )


@app.route("/simulieren/lp15")
def lp15():
    return render_template("lp15.html")


@app.route("/simulieren/lp15/<session_id>")
def lp15_session(session_id):
    with sessions_lock:
        if session_id not in sessions:
            return "Simulation nicht gefunden.", 404

    return render_template(
        "lp15.html",
        session_id=session_id,
        session_role="monitor"
    )


# =========================================
# SIMULATIONSAUSWERTUNG
# =========================================

@app.route("/auswertung/<session_id>")
def simulation_report(session_id):

    report_role = request.args.get("role", "instructor")
    if report_role not in ("instructor", "monitor"):
        return "Ungültige Sitzungsrolle.", 400

    with sessions_lock:
        session = sessions.get(session_id)

        if not session:
            return "Simulation nicht gefunden.", 404

        if not session.get("ended"):
            return "Die Simulation wurde noch nicht abgeschlossen.", 409

        report_session_id = session["id"]

        report_data = {
            "session": {
                "id": session["id"],
                "name": session["name"],
                "description": session["description"],
                "created_at": session["created_at"],
                "ended_at": session.get("ended_at")
            },

            "timeline": list(session.get("timeline", [])),

            "events": list(session.get("instructor_events", []))
        }

    return render_template(
        "auswertung.html",
        report_data=report_data,
        report_role=report_role,
        report_session_id=report_session_id
    )


# =========================================
# API: AUSWERTUNG ABSCHLIESSEN
# =========================================

@app.route("/api/sessions/<session_id>/finish", methods=["POST"])
def finish_report_session(session_id):
    """Schließt eine beendete Sitzung nur mit gültigem Rollen-Token."""
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({
            "success": False,
            "error": "Authentifizierungsdaten fehlen."
        }), 401

    role = data.get("role")
    token = data.get("token")

    if role not in ("instructor", "monitor"):
        return jsonify({
            "success": False,
            "error": "Ungültige oder fehlende Sitzungsrolle."
        }), 400

    if not isinstance(token, str) or not token:
        return jsonify({
            "success": False,
            "error": "Sitzungstoken fehlt. Bitte erneut der Sitzung beitreten."
        }), 401

    with sessions_lock:
        session = sessions.get(session_id)

        if not session:
            return jsonify({
                "success": False,
                "error": "Sitzung nicht gefunden."
            }), 404

        # Rolle und Token müssen zu einer tatsächlich reservierten
        # Sitzungsverbindung gehören. Die Prüfung erfolgt auch dann, wenn
        # die Sitzung bereits geschlossen wurde (idempotente Wiederholung).
        connection = session.get("roles", {}).get(role)
        stored_token = str(connection.get("token") or "") if connection else ""
        if not stored_token or not secrets.compare_digest(stored_token, token):
            return jsonify({
                "success": False,
                "error": "Nicht autorisiert: Sitzungsrolle oder Token ist ungültig."
            }), 403

        # Die Auswertung darf erst nach den beiden vorgesehenen
        # Abschlussbestätigungen endgültig geschlossen werden.
        if not (
            session.get("ended")
            and session.get("instructor_confirmed_end")
            and session.get("monitor_confirmed_end")
        ):
            return jsonify({
                "success": False,
                "error": "Die Simulation wurde noch nicht von beiden Beteiligten bestätigt."
            }), 409

        if session.get("closed"):
            return jsonify({
                "success": True,
                "url": "/"
            })

        session["closed"] = True

    socketio.emit(
        "session_closed",
        {
            "session_id": session_id,
            "url": "/"
        },
        to=get_socket_room(session_id)
    )

    socketio.emit("sessions_changed")

    print(f"Simulation endgültig geschlossen: {session_id}")

    return jsonify({
        "success": True,
        "url": "/"
    })


# =========================================
# SIMULATIONSVERLAUF UND DOZENTENPROTOKOLL
# =========================================

@socketio.on("etco2_pathology_update")
def handle_etco2_pathology_update(data):
    client = socket_clients.get(request.sid)
    allowed = {"normal", "obstruction", "cuff_leak", "patient_effort"}
    pathology = data.get("pathology") if isinstance(data, dict) else None
    if not client or client.get("role") != "instructor" or pathology not in allowed:
        return {"success": False, "error": "Ungültige ETCO2-Pathologie."}
    socketio.emit(
        "etco2_pathology_update",
        {"pathology": pathology},
        to=get_socket_room(client["session_id"])
    )
    return {"success": True}


@socketio.on("resus_analysis_countdown_update")
def handle_resus_analysis_countdown_update(data):
    client = socket_clients.get(request.sid)
    if not client or client.get("role") != "monitor" or not isinstance(data, dict):
        return {"success": False, "error": "Nicht autorisiert."}
    active = data.get("active") is True
    remaining = data.get("remaining")
    try:
        remaining = max(0.0, min(120.0, float(remaining))) if active else None
    except (TypeError, ValueError):
        return {"success": False, "error": "Ungültige Restzeit."}
    socketio.emit(
        "resus_analysis_countdown",
        {"active": active, "remaining": remaining},
        to=get_socket_room(client["session_id"])
    )
    return {"success": True}


@socketio.on("monitor_snapshot")
def handle_monitor_snapshot(data):
    client = socket_clients.get(request.sid)

    if not client or client.get("role") != "monitor" or not isinstance(data, dict):
        return {
            "success": False,
            "error": "Nicht autorisiert."
        }

    def optional_number(value):
        """Konvertiert einen einzelnen Messwert; fehlerhafte Werte
        dürfen nicht den kompletten Verlaufsdatensatz verwerfen."""
        if value is None or value == "":
            return None
        try:
            number = float(str(value).replace(",", "."))
        except (TypeError, ValueError):
            return None
        return number if math.isfinite(number) else None

    snapshot = {
        "timestamp": str(
            data.get("timestamp") or datetime.now(timezone.utc).isoformat()
        )[:40],
        "runtime": str(data.get("runtime") or "--:--")[:12],
        "hr": optional_number(data.get("hr")),
        "spo2": optional_number(data.get("spo2")),
        "co2": optional_number(data.get("co2")),
        "af": optional_number(data.get("af")),
        "systolic": optional_number(data.get("systolic")),
        "diastolic": optional_number(data.get("diastolic"))
    }

    with sessions_lock:
        session = sessions.get(client["session_id"])

        if not session or session.get("ended") or session.get("end_requested"):
            return {
                "success": False,
                "error": "Simulation ist bereits beendet."
            }

        connection = session["roles"].get("monitor")

        if not connection or connection.get("token") != client.get("token"):
            return {
                "success": False,
                "error": "Monitorverbindung nicht mehr gültig."
            }

        history = session.setdefault("timeline", [])
        history.append(snapshot)

        if len(history) > 20000:
            del history[:len(history) - 20000]

    return {"success": True}


@socketio.on("participant_action")
def handle_participant_action(data):
    client = socket_clients.get(request.sid)

    if not client or client.get("role") != "monitor" or not isinstance(data, dict):
        return {
            "success": False,
            "error": "Nur der Monitor darf Helferaktionen übermitteln."
        }

    title = str(data.get("title", "")).strip()[:120]
    category = str(data.get("category", "Helferhandlung")).strip()[:60]
    note = str(data.get("note", "")).strip()[:500]

    if not title:
        return {
            "success": False,
            "error": "Aktion ohne Bezeichnung."
        }

    with sessions_lock:
        session = sessions.get(client["session_id"])

        if not session or session.get("ended") or session.get("end_requested"):
            return {
                "success": False,
                "error": "Die Simulation nimmt keine Aktionen mehr an."
            }

        connection = session["roles"].get("monitor")

        if not connection or connection.get("token") != client.get("token"):
            return {
                "success": False,
                "error": "Monitorverbindung nicht mehr gültig."
            }

        event = {
            "id": uuid4().hex,
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "runtime": str(data.get("runtime") or "--:--")[:12],
            "category": category or "Helferhandlung",
            "title": title,
            "note": note,
            "actor": "Monitor / Helferbedienung"
        }

        session.setdefault("instructor_events", []).append(event)

    socketio.emit(
        "instructor_event_added",
        event,
        to=get_socket_room(client["session_id"])
    )

    return {
        "success": True,
        "event": event
    }


@socketio.on("instructor_event")
def handle_instructor_event(data):
    client = socket_clients.get(request.sid)

    if not client or client.get("role") != "instructor" or not isinstance(data, dict):
        return {
            "success": False,
            "error": "Nur der Dozent darf Ereignisse dokumentieren."
        }

    title = str(data.get("title", "")).strip()[:120]
    category = str(data.get("category", "Dokumentation")).strip()[:60]
    note = str(data.get("note", "")).strip()[:1000]

    if not title:
        return {
            "success": False,
            "error": "Bitte eine Ereignisbezeichnung eingeben."
        }

    event = {
        "id": uuid4().hex,
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "runtime": str(data.get("runtime") or "--:--")[:12],
        "category": category or "Dokumentation",
        "title": title,
        "note": note
    }

    with sessions_lock:
        session = sessions.get(client["session_id"])

        if not session or session.get("ended") or session.get("end_requested"):
            return {
                "success": False,
                "error": "Die Simulation nimmt keine Ereignisse mehr an."
            }

        connection = session["roles"].get("instructor")

        if not connection or connection.get("token") != client.get("token"):
            return {
                "success": False,
                "error": "Dozentenverbindung nicht mehr gültig."
            }

        session.setdefault("instructor_events", []).append(event)

    socketio.emit(
        "instructor_event_added",
        event,
        to=get_socket_room(client["session_id"])
    )

    return {
        "success": True,
        "event": event
    }


# =========================================
# SIMULATION BEENDEN: DOZENT
# =========================================

@socketio.on("simulation_end")
def handle_simulation_end():
    client = socket_clients.get(request.sid)

    if not client or client.get("role") != "instructor":
        return {
            "success": False,
            "error": "Nur der Dozent darf die Simulation beenden."
        }

    with sessions_lock:
        session = sessions.get(client["session_id"])

        if not session:
            return {
                "success": False,
                "error": "Sitzung nicht gefunden."
            }

        if session.get("ended") or session.get("end_requested"):
            return {
                "success": False,
                "error": "Die Beendigung wurde bereits ausgelöst."
            }

        connection = session["roles"].get("instructor")

        if not connection or connection["token"] != client.get("token"):
            return {
                "success": False,
                "error": "Dozentenverbindung nicht mehr gültig."
            }

        session["end_requested"] = True
        session["instructor_confirmed_end"] = True

    socketio.emit(
        "simulation_end_requested",
        {"session_id": client["session_id"]},
        to=get_socket_room(client["session_id"])
    )

    return {"success": True}


# =========================================
# SIMULATION BEENDEN: TEILNEHMER BESTÄTIGT
# =========================================

@socketio.on("simulation_end_confirm")
def handle_simulation_end_confirm():
    client = socket_clients.get(request.sid)

    if not client or client.get("role") != "monitor":
        return {
            "success": False,
            "error": "Nur der Teilnehmer am Monitor kann bestätigen."
        }

    with sessions_lock:
        session = sessions.get(client["session_id"])

        if not session or not session.get("end_requested"):
            return {
                "success": False,
                "error": "Es liegt keine Beendigungsanfrage vor."
            }

        connection = session["roles"].get("monitor")

        if not connection or connection.get("token") != client.get("token"):
            return {
                "success": False,
                "error": "Monitorverbindung nicht mehr gültig."
            }

        session["monitor_confirmed_end"] = True
        session["ended"] = True
        session["end_requested"] = False
        session["ended_at"] = datetime.now(timezone.utc).isoformat()

        both_confirmed = bool(session.get("instructor_confirmed_end"))

    if both_confirmed:
        session_id = client["session_id"]
        monitor_url = f"/auswertung/{session_id}?role=monitor"
        instructor_url = f"/auswertung/{session_id}?role=instructor"

        # Jede Seite erhält ihre eigene Rolle. Das ist für die
        # tokenbasierte Autorisierung auf der Auswertungsseite notwendig.
        instructor_sids = [
            sid
            for sid, connected_client in list(socket_clients.items())
            if connected_client.get("session_id") == session_id
            and connected_client.get("role") == "instructor"
        ]
        for instructor_sid in instructor_sids:
            socketio.emit(
                "simulation_report_ready",
                {"url": instructor_url},
                to=instructor_sid
            )

        # Der Monitor navigiert über das ACK dieses Socket.IO-Events.
        return {
            "success": True,
            "url": monitor_url
        }

    return {
        "success": False,
        "error": "Die Bestätigung des Dozenten fehlt noch."
    }


# =========================================
# SIMULATION ABSCHLIESSEN: SOCKET.IO
# =========================================

@socketio.on("simulation_finish")
def handle_simulation_finish():
    client = socket_clients.get(request.sid)

    if not client or client.get("role") not in ("instructor", "monitor"):
        return {
            "success": False,
            "error": "Nicht autorisiert."
        }

    with sessions_lock:
        session = sessions.get(client["session_id"])

        if not session or not session.get("ended"):
            return {
                "success": False,
                "error": "Die Simulation ist noch nicht beidseitig bestätigt."
            }

        connection = session["roles"].get(client["role"])

        if not connection or connection.get("token") != client.get("token"):
            return {
                "success": False,
                "error": "Verbindung nicht mehr gültig."
            }

        session["closed"] = True

    socketio.emit(
        "session_closed",
        {
            "session_id": client["session_id"],
            "url": "/"
        },
        to=get_socket_room(client["session_id"])
    )

    socketio.emit("sessions_changed")

    return {
        "success": True,
        "url": "/"
    }


# =========================================
# SOCKET.IO: VERBINDUNG HERSTELLEN
# =========================================
def send_initial_monitor_state(sid):
    """Sendet einen frischen, autorisierten Sitzungsstand auf explizite Anfrage.

    Der Snapshot wird erst nach dem abgeschlossenen Socket.IO-Connect vom
    Client angefordert und unmittelbar vor dem Senden unter sessions_lock
    gelesen. Die Emits bleiben innerhalb desselben Locks, damit ein parallel
    eintreffendes Update nicht vor einem älteren Initial-Snapshot gesendet wird.
    """

    with sessions_lock:
        client = socket_clients.get(sid)

        if not client:
            return {
                "success": False,
                "error": "Socket-Verbindung nicht mehr vorhanden."
            }

        session_id = client.get("session_id")
        role = client.get("role")
        token = client.get("token")

        if role not in ("instructor", "monitor"):
            return {
                "success": False,
                "error": "Ungültige Sitzungsrolle."
            }

        session = sessions.get(session_id)
        if not session:
            return {
                "success": False,
                "error": "Sitzung nicht gefunden."
            }

        connection = session.get("roles", {}).get(role)
        if not connection or connection.get("token") != token:
            return {
                "success": False,
                "error": "Verbindung nicht mehr gültig."
            }

        connection["last_seen"] = current_time()

        # Ausschließlich jetzt – nach der Client-Anfrage – den aktuellen
        # Sitzungsstand lesen. Keine beim Connect vorab kopierten Snapshots.
        simulation_state = deepcopy(session.get("simulation_state", {}))
        pager_state = get_pager_state(session)
        ecg_records = deepcopy(session.get("ecg_records", []))
        end_requested = bool(session.get("end_requested"))
        ended = bool(session.get("ended"))

        # Die Reihenfolge der Initialdaten ist durch den Lock gegenüber
        # simulation_update, pacer_control und weiteren Zustandsänderungen
        # serialisiert.
        if role == "instructor":
            socketio.emit(
                "simulation_state",
                {
                    "state": simulation_state,
                    "has_state": bool(simulation_state)
                },
                to=sid
            )

        if simulation_state:
            socketio.emit(
                "simulation_update",
                simulation_state,
                to=sid
            )

        socketio.emit(
            "pager_state",
            pager_state,
            to=sid
        )

        socketio.emit(
            "ecg_history",
            {"records": ecg_records},
            to=sid
        )

        if role == "monitor" and ended:
            socketio.emit(
                "simulation_report_ready",
                {"url": f"/auswertung/{session_id}?role=monitor"},
                to=sid
            )
        elif role == "monitor" and end_requested:
            socketio.emit(
                "simulation_end_requested",
                {"session_id": session_id, "late_join": True},
                to=sid
            )

    print(f"Initialer Monitorzustand übertragen: {sid}")
    return {
        "success": True,
        "has_state": bool(simulation_state)
    }

# =========================================
# SOCKET.IO: VERBINDUNG HERSTELLEN
# =========================================

@socketio.on("connect")
def handle_socket_connect(auth=None):

    auth = auth or {}

    session_id = auth.get("session_id")
    role = auth.get("role")
    token = auth.get("token")

    if not session_id or role not in ("instructor", "monitor") or not token:
        return False

    with sessions_lock:

        session = sessions.get(session_id)

        if not session:
            return False

        connection = session["roles"][role]

        if not connection or connection["token"] != token:
            return False

        connection["last_seen"] = current_time()

        socket_clients[request.sid] = {
            "session_id": session_id,
            "role": role,
            "token": token
        }

    # Socket.IO-Raum betreten. Der Client fordert den Initialzustand erst
    # nach seinem connect-Event explizit an; dadurch ist kein Timing-Delay nötig.
    join_room(get_socket_room(session_id))

    print(f"Socket verbunden: {session_id} / {role}")

    return True

@socketio.on("request_initial_state")
def handle_request_initial_state():
    """Initialisiert einen Client nach erfolgreichem Socket.IO-Connect."""
    return send_initial_monitor_state(request.sid)


# =========================================
# SOCKET.IO: VERBINDUNG TRENNEN
# =========================================

@socketio.on("disconnect")
def handle_socket_disconnect():

    with sessions_lock:
        client = socket_clients.pop(request.sid, None)

    if client:
        print(
            f"Socket getrennt: "
            f"{client['session_id']} / {client['role']}"
        )


# =========================================
# SOCKET.IO: SIMULATIONSDATEN EMPFANGEN
# =========================================

@socketio.on("simulation_update")
def handle_simulation_update(data):

    client = socket_clients.get(request.sid)

    if not client:
        return {
            "success": False,
            "error": "Nicht autorisiert."
        }

    if client["role"] != "instructor":
        return {
            "success": False,
            "error": "Nur der Dozent darf Werte senden."
        }

    if not isinstance(data, dict):
        return {
            "success": False,
            "error": "Ungültige Simulationsdaten."
        }

    session_id = client["session_id"]

    with sessions_lock:
        session = sessions.get(session_id)

        if not session:
            return {
                "success": False,
                "error": "Sitzung nicht gefunden."
            }

        connection = session["roles"]["instructor"]

        if not connection or connection["token"] != client["token"]:
            return {
                "success": False,
                "error": "Verbindung nicht mehr gültig."
            }

        connection["last_seen"] = current_time()

        # NEU:
        # Simulationsdaten in der Sitzung speichern.
        # Insbesondere bleiben dadurch die Sichtbarkeitseinstellungen
        # für Kurven und Vitalwerte beim Neuladen erhalten.

        session["simulation_state"] = merge_simulation_state(
            session.get("simulation_state", {}),
            data
        )

        # Persistierung und Broadcast atomar serialisieren. So kann ein
        # späteres Update nicht vor einem älteren Snapshot ausgesendet werden.
        outgoing_data = deepcopy(session["simulation_state"])
        socketio.emit(
            "simulation_update",
            outgoing_data,
            to=get_socket_room(session_id),
            skip_sid=request.sid
        )

    return {"success": True}


# =========================================


# =========================================
# PACER-STEUERUNG VOM TEILNEHMERMONITOR
# =========================================

@socketio.on("pacer_control")
def handle_pacer_control(data):
    client = socket_clients.get(request.sid)
    if not client or client.get("role") != "monitor":
        return {"success": False, "error": "Pacer darf nur vom Teilnehmermonitor gesteuert werden."}
    if not isinstance(data, dict):
        return {"success": False, "error": "Ungültige Pacer-Daten."}
    try:
        pacer_state = {
            "active": bool(data.get("active", False)),
            "sync": bool(data.get("sync", False)),
            "current": max(0, min(200, int(data.get("current", 0)))),
            "rate": max(30, min(180, int(data.get("rate", 70)))),
            "capture": bool(data.get("capture", False)),
            "threshold": max(0, min(150, int(data.get("threshold", 50))))
        }
    except (TypeError, ValueError):
        return {"success": False, "error": "Ungültige Pacer-Einstellungen."}

    session_id = client["session_id"]
    with sessions_lock:
        session = sessions.get(session_id)
        if not session:
            return {"success": False, "error": "Sitzung nicht gefunden."}
        session["simulation_state"] = session.get("simulation_state", {})
        previous_pacer = session["simulation_state"].get("pacer", {})
        previous_capture = bool(previous_pacer.get("active") and previous_pacer.get("capture"))
        pacer_state["capture"] = bool(pacer_state["active"] and pacer_state["capture"])

        # Ein Capture-Ereignis wird genau beim erstmaligen Erreichen
        # des elektrischen Capture protokolliert (nicht beim Einschalten
        # des Pacers ohne Capture). Die HR-Zeitreihe liegt bereits in
        # session["timeline"] und wird in der Auswertung mit diesem
        # Zeitstempel abgeglichen.
        if pacer_state["capture"] and not previous_capture:
            timeline = session.get("timeline", [])
            runtime = timeline[-1].get("runtime", "--:--") if timeline else "--:--"
            capture_point = timeline[-1] if timeline else {}
            capture_hr_before = capture_point.get("hr")
            event = {
                "id": uuid4().hex,
                "timestamp": datetime.now(timezone.utc).isoformat(),
                "runtime": str(runtime)[:12],
                "category": "Pacing",
                "title": "Elektrischer Capture durch Pacing",
                "pacing_current_ma": pacer_state["current"],
                "pacing_rate": pacer_state["rate"],
                "capture_threshold_ma": pacer_state["threshold"],
                "capture_hr_before": capture_hr_before,
                "note": (
                    f"Elektrischer Capture erreicht bei {pacer_state['current']} mA "
                    f"und {pacer_state['rate']} /min Pacing-Frequenz "
                    f"(Dozentenschwelle: {pacer_state['threshold']} mA)."
                ),
                "actor": "Teilnehmermonitor / Pacing"
            }
            session.setdefault("instructor_events", []).append(event)

        session["simulation_state"]["pacer"] = pacer_state
        outgoing_data = deepcopy(session["simulation_state"])
        socketio.emit(
            "simulation_update",
            outgoing_data,
            to=get_socket_room(session_id),
            skip_sid=request.sid
        )
    return {"success": True}

# 12-KANAL-EKG: ZULÄSSIGE ABLEITUNGEN
# =========================================

ECG_LEADS_6 = {
    "I", "II", "III",
    "aVR", "aVL", "aVF",
    "II-long"
}

ECG_LEADS_12 = {
    "I", "II", "III",
    "aVR", "aVL", "aVF",
    "V1", "V2", "V3", "V4", "V5", "V6",
    "II-long"
}


# =========================================
# 12-KANAL-EKG: AUFZEICHNUNGEN SPEICHERN
# =========================================

@socketio.on("ecg_record_save")
def handle_ecg_record_save(data):
    """Speichert einen fertigen EKG-Snapshot unveränderlich in der Sitzung."""

    client = socket_clients.get(request.sid)

    if not client or client.get("role") != "monitor":
        return {
            "success": False,
            "error": "Nur der Monitor darf EKG-Aufzeichnungen speichern."
        }

    if not isinstance(data, dict):
        return {
            "success": False,
            "error": "Ungültige EKG-Aufzeichnung."
        }

    lead_paths = data.get("lead_paths")
    vitals = data.get("vitals")

    if not isinstance(lead_paths, dict):
        return {
            "success": False,
            "error": "Ungültige EKG-Ableitungen."
        }

    received_leads = set(lead_paths.keys())

    if received_leads not in (ECG_LEADS_6, ECG_LEADS_12):
        return {
            "success": False,
            "error": "Die EKG-Ableitungen sind unvollständig oder ungültig."
        }

    if not all(
        isinstance(path, str) and len(path) <= 12000
        for path in lead_paths.values()
    ):
        return {
            "success": False,
            "error": "Ungültige Kurvendaten."
        }

    if not isinstance(vitals, dict):
        return {
            "success": False,
            "error": "Vitalwerte fehlen."
        }

    try:
        clean_vitals = {
            "hr": int(vitals["hr"]),
            "spo2": int(vitals["spo2"]),
            "co2": int(vitals["co2"]),
            "af": int(vitals["af"]),
            "systolic": int(vitals["systolic"]),
            "diastolic": int(vitals["diastolic"])
        }

    except (KeyError, TypeError, ValueError):
        return {
            "success": False,
            "error": "Vitalwerte sind unvollständig."
        }

    if any(abs(value) > 1000 for value in clean_vitals.values()):
        return {
            "success": False,
            "error": "Vitalwerte außerhalb des zulässigen Bereichs."
        }

    if sum(len(path) for path in lead_paths.values()) > 100000:
        return {
            "success": False,
            "error": "Die EKG-Aufzeichnung ist zu groß."
        }

    session_id = client["session_id"]

    with sessions_lock:
        session = sessions.get(session_id)

        if not session:
            return {
                "success": False,
                "error": "Sitzung nicht gefunden."
            }

        connection = session["roles"].get("monitor")

        if not connection or connection.get("token") != client.get("token"):
            return {
                "success": False,
                "error": "Die Monitorverbindung ist nicht mehr gültig."
            }

        record = {
            "id": uuid4().hex,
            "created_at": datetime.now(timezone.utc).isoformat(),
            "vitals": clean_vitals,
            "lead_paths": dict(lead_paths),
            "paper_speed": "25 mm/s",
            "gain": "10 mm/mV"
        }

        records = session.setdefault("ecg_records", [])
        records.append(record)
        history = list(records)
        socketio.emit(
            "ecg_history",
            {"records": history},
            to=request.sid
        )

    return {
        "success": True,
        "record": record
    }


# =========================================
# EKG-HISTORIE ABRUFEN
# =========================================

@socketio.on("ecg_history_get")
def handle_ecg_history_get():
    client = socket_clients.get(request.sid)

    if not client or client.get("role") != "monitor":
        return {
            "success": False,
            "error": "Nicht autorisiert."
        }

    with sessions_lock:
        session = sessions.get(client["session_id"])

        if not session:
            return {
                "success": False,
                "error": "Sitzung nicht gefunden."
            }

        connection = session["roles"].get("monitor")

        if not connection or connection.get("token") != client.get("token"):
            return {
                "success": False,
                "error": "Verbindung nicht mehr gültig."
            }

        records = list(session.get("ecg_records", []))

    return {
        "success": True,
        "records": records
    }


# =========================================
# PAGER: ALARMIERUNG AUSLÖSEN
# =========================================

@socketio.on("pager_alert")
def handle_pager_alert(data):

    client = socket_clients.get(request.sid)

    if not client or client["role"] != "instructor":
        return {
            "success": False,
            "error": "Nur der Dozent darf alarmieren."
        }

    if not isinstance(data, dict):
        return {
            "success": False,
            "error": "Ungültige Alarmmeldung."
        }

    session_id = client["session_id"]

    message = str(data.get("message", "")).strip()

    if not message:
        return {
            "success": False,
            "error": "Die Alarmmeldung darf nicht leer sein."
        }

    message = message[:500]
    alert_id = uuid4().hex

    with sessions_lock:
        session = sessions.get(session_id)

        if not session:
            return {
                "success": False,
                "error": "Sitzung nicht gefunden."
            }

        pager = session["pager"]

        if pager["phase"] != "waiting":
            return {
                "success": False,
                "error": "Die Pagerphase wurde bereits gestartet."
            }

        pager["phase"] = "alerting"
        pager["message"] = message
        pager["alert_id"] = alert_id

        if session["timer_started_at"] is None:
            session["timer_started_at"] = current_time()

    broadcast_pager_state(session_id)

    socketio.start_background_task(
        pager_timeout,
        session_id,
        alert_id
    )

    print(f"Pager-Alarm ausgelöst: {session_id}")

    return {"success": True}


# =========================================
# PAGER: ALARM DURCH TEILNEHMER QUITTIEREN
# =========================================

@socketio.on("pager_acknowledge")
def handle_pager_acknowledge():

    client = socket_clients.get(request.sid)

    if not client or client["role"] != "monitor":
        return {
            "success": False,
            "error": "Nur der Teilnehmer darf den Pager quittieren."
        }

    session_id = client["session_id"]

    with sessions_lock:
        session = sessions.get(session_id)

        if not session:
            return {
                "success": False,
                "error": "Sitzung nicht gefunden."
            }

        pager = session["pager"]

        if pager["phase"] != "alerting":
            return {
                "success": False,
                "error": "Es läuft keine Pageralarmierung."
            }

        pager["phase"] = "message"

    broadcast_pager_state(session_id)

    print(f"Pager durch Teilnehmer quittiert: {session_id}")

    return {"success": True}


# =========================================
# PAGER: MIT OK ZUM MONITOR
# =========================================

@socketio.on("pager_continue")
def handle_pager_continue():

    client = socket_clients.get(request.sid)

    if not client or client["role"] != "monitor":
        return {
            "success": False,
            "error": "Nicht autorisiert."
        }

    session_id = client["session_id"]

    with sessions_lock:
        session = sessions.get(session_id)

        if not session:
            return {
                "success": False,
                "error": "Sitzung nicht gefunden."
            }

        pager = session["pager"]

        if pager["phase"] != "message":
            return {
                "success": False,
                "error": "Die Alarmmeldung ist noch nicht freigegeben."
            }

        pager["phase"] = "monitor"

    broadcast_pager_state(session_id)

    print(f"Teilnehmer startet LP15: {session_id}")

    return {"success": True}


# =========================================
# PAGER: PHASE DURCH DOZENT ÜBERSPRINGEN
# =========================================

# =========================================
# PAGER: PHASE DURCH DOZENT ÜBERSPRINGEN
# =========================================

@socketio.on("pager_skip")
def handle_pager_skip(data=None):

    client = socket_clients.get(request.sid)

    if not client or client["role"] != "instructor":
        return {
            "success": False,
            "error": "Nur der Dozent darf die Pagerphase überspringen."
        }

    session_id = client["session_id"]

    with sessions_lock:

        session = sessions.get(session_id)

        if not session:
            return {
                "success": False,
                "error": "Sitzung nicht gefunden."
            }

        pager = session["pager"]

        if pager["phase"] == "monitor":
            return {
                "success": False,
                "error": "Die Pagerphase wurde bereits übersprungen."
            }

        pager["phase"] = "monitor"

        if session["timer_started_at"] is None:
            session["timer_started_at"] = current_time()

        # Aktuellen Zustand einschließlich Sichtbarkeit sichern.
        simulation_state = deepcopy(
            session.get("simulation_state", {})
        )

        # Monitor-Socket der Sitzung ermitteln.
        monitor_sid = next(
            (
                sid
                for sid, socket_client in socket_clients.items()
                if (
                    socket_client.get("session_id") == session_id
                    and socket_client.get("role") == "monitor"
                )
            ),
            None
        )

        # Zustand und dazugehörigen Broadcast gemeinsam serialisieren.
        if simulation_state and monitor_sid:
            socketio.emit(
                "simulation_update",
                simulation_state,
                to=monitor_sid
            )

    # Pagerstatus frisch aus der Sitzung lesen und übertragen.
    broadcast_pager_state(session_id)

    print(f"Pagerphase übersprungen: {session_id}")

    return {"success": True}

# =========================================
# SERVERSTART
# =========================================

if __name__ == "__main__":

    port = get_server_port()
    print("Patientensimulation gestartet.")
    print("Im lokalen Netzwerk erreichbar über:")
    print(f"http://<IP-DES-RECHNERS>:{port}")

    socketio.run(
        app,
        host="0.0.0.0",
        port=port,
        debug=False,
        use_reloader=False,
        allow_unsafe_werkzeug=True
    )