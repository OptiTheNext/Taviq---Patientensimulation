"""Integrationstests für Flask-Routen und die Sitzungsverwaltung."""

import re


def test_main_pages_render_successfully(client):
    for path in ("/", "/impressum", "/versionsverlauf", "/steuern", "/simulieren/lp15"):
        response = client.get(path)
        assert response.status_code == 200, path
        assert response.data


def test_create_session_validates_required_and_maximum_lengths(client):
    missing_name = client.post("/api/sessions", json={"name": "   "})
    assert missing_name.status_code == 400
    assert "Sitzungsname" in missing_name.get_json()["error"]

    long_name = client.post("/api/sessions", json={"name": "x" * 61})
    assert long_name.status_code == 400

    long_description = client.post(
        "/api/sessions",
        json={"name": "Gültiger Name", "description": "x" * 251},
    )
    assert long_description.status_code == 400


def test_create_session_and_list_sessions(client):
    response = client.post(
        "/api/sessions",
        json={"name": "  Reanimation  ", "description": "  Kammerflimmern  "},
    )

    assert response.status_code == 201
    created = response.get_json()
    assert re.fullmatch(r"SIM-[A-F0-9]{8}", created["id"])
    assert created["name"] == "Reanimation"
    assert created["description"] == "Kammerflimmern"
    assert created["instructor"] is False
    assert created["monitor"] is False

    listed = client.get("/api/sessions")
    assert listed.status_code == 200
    assert listed.get_json() == [created]


def test_join_session_validates_role_session_and_duplicate_reservation(
    client, session_factory, join_factory
):
    session = session_factory()
    session_id = session["id"]

    invalid_role = client.post(
        f"/api/sessions/{session_id}/join",
        json={"role": "guest"},
    )
    assert invalid_role.status_code == 400

    missing_session = client.post(
        "/api/sessions/SIM-MISSING1/join",
        json={"role": "monitor"},
    )
    assert missing_session.status_code == 404

    instructor_token = join_factory(session_id, "instructor")
    assert instructor_token

    duplicate = client.post(
        f"/api/sessions/{session_id}/join",
        json={"role": "instructor"},
    )
    assert duplicate.status_code == 409

    monitor_token = join_factory(session_id, "monitor")
    assert monitor_token != instructor_token


def test_monitor_status_requires_instructor_token_and_reports_connection(
    client, session_factory, join_factory
):
    session = session_factory()
    session_id = session["id"]
    instructor_token = join_factory(session_id, "instructor")
    join_factory(session_id, "monitor")

    unauthorized = client.post(
        f"/api/sessions/{session_id}/monitor-status",
        json={"token": "wrong-token"},
    )
    assert unauthorized.status_code == 403

    status = client.post(
        f"/api/sessions/{session_id}/monitor-status",
        json={"token": instructor_token},
    )
    assert status.status_code == 200
    assert status.get_json()["reserved"] is True
    assert status.get_json()["connected"] is True


def test_stale_monitor_can_be_released_by_instructor(
    client, session_factory, join_factory, monkeypatch, taviq_module
):
    now = {"value": 1000.0}
    monkeypatch.setattr(taviq_module, "current_time", lambda: now["value"])

    session = session_factory()
    session_id = session["id"]
    instructor_token = join_factory(session_id, "instructor")
    join_factory(session_id, "monitor")

    now["value"] += taviq_module.ROLE_TIMEOUT + 1
    status = client.post(
        f"/api/sessions/{session_id}/monitor-status",
        json={"token": instructor_token},
    )
    assert status.get_json()["reserved"] is True
    assert status.get_json()["connected"] is False

    released = client.post(
        f"/api/sessions/{session_id}/release-monitor",
        json={"token": instructor_token},
    )
    assert released.status_code == 200
    assert released.get_json() == {"success": True, "released": True}


def test_connected_monitor_cannot_be_released_yet(
    client, session_factory, join_factory
):
    session = session_factory()
    session_id = session["id"]
    instructor_token = join_factory(session_id, "instructor")
    join_factory(session_id, "monitor")

    response = client.post(
        f"/api/sessions/{session_id}/release-monitor",
        json={"token": instructor_token},
    )

    assert response.status_code == 409


def test_heartbeat_and_leave_require_valid_role_token(
    client, session_factory, join_factory
):
    session = session_factory()
    session_id = session["id"]
    token = join_factory(session_id, "monitor")

    invalid_heartbeat = client.post(
        f"/api/sessions/{session_id}/heartbeat",
        json={"role": "monitor", "token": "wrong"},
    )
    assert invalid_heartbeat.status_code == 403

    heartbeat = client.post(
        f"/api/sessions/{session_id}/heartbeat",
        json={"role": "monitor", "token": token},
    )
    assert heartbeat.status_code == 200
    assert heartbeat.get_json()["success"] is True

    invalid_leave = client.post(
        f"/api/sessions/{session_id}/leave",
        json={"role": "monitor", "token": "wrong"},
    )
    assert invalid_leave.status_code == 200
    assert invalid_leave.get_json()["released"] is False

    leave = client.post(
        f"/api/sessions/{session_id}/leave",
        json={"role": "monitor", "token": token},
    )
    assert leave.status_code == 200
    assert leave.get_json()["released"] is True

    # Zweiter Aufruf ist idempotent und darf keinen Fehler auslösen.
    repeated_leave = client.post(
        f"/api/sessions/{session_id}/leave",
        json={"role": "monitor", "token": token},
    )
    assert repeated_leave.status_code == 200
    assert repeated_leave.get_json()["released"] is False


def test_session_cannot_be_deleted_while_both_roles_are_reserved(
    client, session_factory, join_factory
):
    session = session_factory()
    session_id = session["id"]
    join_factory(session_id, "instructor")
    join_factory(session_id, "monitor")

    conflict = client.delete(f"/api/sessions/{session_id}")
    assert conflict.status_code == 409


def test_report_page_checks_session_state_and_role(
    client, session_factory, taviq_module
):
    session = session_factory()
    session_id = session["id"]

    not_finished = client.get(f"/auswertung/{session_id}")
    assert not_finished.status_code == 409

    invalid_role = client.get(f"/auswertung/{session_id}?role=guest")
    assert invalid_role.status_code == 400

    taviq_module.sessions[session_id]["ended"] = True
    taviq_module.sessions[session_id]["timeline"] = [
        {"runtime": "00:10", "hr": 80}
    ]
    taviq_module.sessions[session_id]["instructor_events"] = [
        {"title": "CPR gestartet", "category": "Reanimation"}
    ]

    report = client.get(f"/auswertung/{session_id}?role=monitor")
    assert report.status_code == 200
    assert b"report_role" in report.data or b"SIMULATION_REPORT" in report.data


def test_finish_endpoint_requires_both_confirmations_and_valid_token(
    client, session_factory, join_factory, taviq_module
):
    session = session_factory()
    session_id = session["id"]
    instructor_token = join_factory(session_id, "instructor")
    monitor_token = join_factory(session_id, "monitor")

    before_confirmation = client.post(
        f"/api/sessions/{session_id}/finish",
        json={"role": "instructor", "token": instructor_token},
    )
    assert before_confirmation.status_code == 409

    taviq_module.sessions[session_id].update(
        ended=True,
        instructor_confirmed_end=True,
        monitor_confirmed_end=True,
    )

    wrong_token = client.post(
        f"/api/sessions/{session_id}/finish",
        json={"role": "instructor", "token": "wrong-token"},
    )
    assert wrong_token.status_code == 403

    finished = client.post(
        f"/api/sessions/{session_id}/finish",
        json={"role": "instructor", "token": instructor_token},
    )
    assert finished.status_code == 200
    assert finished.get_json() == {"success": True, "url": "/"}
    assert taviq_module.sessions[session_id]["closed"] is True

    # Abschluss-API darf mit gültigem Token erneut aufgerufen werden.
    repeated = client.post(
        f"/api/sessions/{session_id}/finish",
        json={"role": "monitor", "token": monitor_token},
    )
    assert repeated.status_code == 200
    assert repeated.get_json()["success"] is True
