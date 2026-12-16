"""Integrationstests für die Rollen- und Ereigniskommunikation per Socket.IO."""

import math


def event_payloads(socket_client, event_name):
    return [
        event["args"][0]
        for event in socket_client.get_received(namespace="/")
        if event["name"] == event_name and event.get("args")
    ]


def test_socket_connection_requires_valid_role_token(
    session_factory, join_factory, socket_factory
):
    session = session_factory()
    session_id = session["id"]
    token = join_factory(session_id, "instructor")

    rejected = socket_factory(session_id, "instructor", "invalid-token")
    assert rejected.is_connected(namespace="/") is False

    accepted = socket_factory(session_id, "instructor", token)
    assert accepted.is_connected(namespace="/") is True


def test_instructor_updates_are_merged_and_broadcast_to_monitor(
    session_factory, join_factory, socket_factory, taviq_module
):
    session = session_factory()
    session_id = session["id"]
    instructor_token = join_factory(session_id, "instructor")
    monitor_token = join_factory(session_id, "monitor")
    instructor = socket_factory(session_id, "instructor", instructor_token)
    monitor = socket_factory(session_id, "monitor", monitor_token)

    first = instructor.emit(
        "simulation_update",
        {"vitals": {"hr": 80, "spo2": 98}, "visibility": {"ecg": True}},
        callback=True,
    )
    assert first == {"success": True}

    received = event_payloads(monitor, "simulation_update")
    assert received[-1]["vitals"] == {"hr": 80, "spo2": 98}
    assert received[-1]["visibility"]["ecg"] is True

    second = instructor.emit(
        "simulation_update",
        {"vitals": {"hr": 120}, "visibility": {"spo2": True}},
        callback=True,
    )
    assert second == {"success": True}

    stored = taviq_module.sessions[session_id]["simulation_state"]
    assert stored["vitals"] == {"hr": 120, "spo2": 98}
    assert stored["visibility"]["ecg"] is True
    assert stored["visibility"]["spo2"] is True
    assert stored["visibility"]["curves"]["resp"] is False
    assert stored["visibility"]["vitals"]["bp"] is False


def test_monitor_is_not_allowed_to_send_instructor_simulation_updates(
    session_factory, join_factory, socket_factory
):
    session = session_factory()
    token = join_factory(session["id"], "monitor")
    monitor = socket_factory(session["id"], "monitor", token)

    result = monitor.emit(
        "simulation_update",
        {"vitals": {"hr": 200}},
        callback=True,
    )

    assert result["success"] is False
    assert "Dozent" in result["error"]


def test_new_session_reports_state_as_uninitialized(
    session_factory, join_factory, socket_factory
):
    session = session_factory()
    token = join_factory(session["id"], "instructor")
    instructor = socket_factory(session["id"], "instructor", token)

    result = instructor.emit("request_initial_state", callback=True)

    assert result == {"success": True, "has_state": False}
    initial_state = event_payloads(instructor, "simulation_state")[-1]
    assert initial_state["has_state"] is False
    assert initial_state["state"]["visibility"]["curves"]["ecg"] is False


def test_request_initial_state_sends_saved_state_pager_and_ecg_history(
    session_factory, join_factory, socket_factory
):
    session = session_factory()
    session_id = session["id"]
    instructor_token = join_factory(session_id, "instructor")
    monitor_token = join_factory(session_id, "monitor")
    instructor = socket_factory(session_id, "instructor", instructor_token)
    monitor = socket_factory(session_id, "monitor", monitor_token)

    instructor.emit(
        "simulation_update",
        {"vitals": {"hr": 90}, "curves": {"ecg": True}},
        callback=True,
    )
    monitor.get_received(namespace="/")  # Vorherige Broadcasts leeren.

    result = monitor.emit("request_initial_state", callback=True)
    assert result == {"success": True, "has_state": True}

    # Alle Initialereignisse gemeinsam abholen: get_received() leert die
    # Socket.IO-Warteschlange. Einzelne Aufrufe des event_payloads()-Helpers
    # würden daher jeweils auch die noch ungeprüften Ereignisse verwerfen.
    initial_events = monitor.get_received(namespace="/")

    state_events = [
        event["args"][0]
        for event in initial_events
        if event["name"] == "simulation_update" and event.get("args")
    ]
    pager_events = [
        event["args"][0]
        for event in initial_events
        if event["name"] == "pager_state" and event.get("args")
    ]
    ecg_events = [
        event["args"][0]
        for event in initial_events
        if event["name"] == "ecg_history" and event.get("args")
    ]

    assert state_events[-1]["vitals"]["hr"] == 90
    assert pager_events[-1]["phase"] == "waiting"
    assert ecg_events[-1]["records"] == []


def test_monitor_snapshot_sanitizes_invalid_numbers_and_records_timeline(
    session_factory, join_factory, socket_factory, taviq_module
):
    session = session_factory()
    session_id = session["id"]
    token = join_factory(session_id, "monitor")
    monitor = socket_factory(session_id, "monitor", token)

    result = monitor.emit(
        "monitor_snapshot",
        {
            "timestamp": "2026-11-10T12:00:00+00:00",
            "runtime": "00:15",
            "hr": "88.5",
            "spo2": "nan",
            "co2": "ungültig",
            "af": "16",
            "systolic": "120",
            "diastolic": "80",
        },
        callback=True,
    )

    assert result == {"success": True}
    snapshot = taviq_module.sessions[session_id]["timeline"][-1]
    assert snapshot["hr"] == 88.5
    assert snapshot["spo2"] is None
    assert snapshot["co2"] is None
    assert snapshot["af"] == 16.0
    assert snapshot["systolic"] == 120.0
    assert snapshot["diastolic"] == 80.0
    assert not any(
        isinstance(value, float) and not math.isfinite(value)
        for value in snapshot.values()
    )


def test_monitor_actions_and_instructor_documentation_are_shared_as_events(
    session_factory, join_factory, socket_factory, taviq_module
):
    session = session_factory()
    session_id = session["id"]
    instructor_token = join_factory(session_id, "instructor")
    monitor_token = join_factory(session_id, "monitor")
    instructor = socket_factory(session_id, "instructor", instructor_token)
    monitor = socket_factory(session_id, "monitor", monitor_token)

    helper_result = monitor.emit(
        "participant_action",
        {
            "title": "Defibrillation",
            "category": "Helferhandlung",
            "note": "200 Joule",
            "runtime": "01:20",
        },
        callback=True,
    )
    assert helper_result["success"] is True
    assert helper_result["event"]["title"] == "Defibrillation"
    assert helper_result["event"]["note"] == "200 Joule"

    keyed_helper_result = monitor.emit(
        "participant_action",
        {
            "title": "AED shock no. 2 delivered",
            "titleKey": "monitor.events.aedShockDelivered",
            "titleParams": {"number": 2},
            "category": "Defibrillation",
            "categoryKey": "monitor.eventCategories.defibrillation",
        },
        callback=True,
    )
    assert keyed_helper_result["success"] is True
    assert keyed_helper_result["event"]["titleKey"] == "monitor.events.aedShockDelivered"
    assert keyed_helper_result["event"]["titleParams"] == {"number": 2}
    assert keyed_helper_result["event"]["categoryKey"] == "monitor.eventCategories.defibrillation"

    invalid_key_result = monitor.emit(
        "participant_action",
        {"title": "Invalid", "titleKey": "not.a.translation.key"},
        callback=True,
    )
    assert invalid_key_result["success"] is False
    oversized_params_result = monitor.emit(
        "participant_action",
        {
            "title": "Invalid",
            "titleKey": "monitor.events.aedShockDelivered",
            "titleParams": {"number": "x" * 257},
        },
        callback=True,
    )
    assert oversized_params_result["success"] is False
    excessive_count_result = monitor.emit(
        "participant_action",
        {
            "title": "Invalid",
            "titleKey": "monitor.events.aedShockDelivered",
            "titleParams": {f"p{index}": index for index in range(9)},
        },
        callback=True,
    )
    assert excessive_count_result["success"] is False
    oversized_key_result = monitor.emit(
        "participant_action",
        {
            "title": "Invalid",
            "titleKey": "monitor.events.aedShockDelivered",
            "titleParams": {"x" * 65: 1},
        },
        callback=True,
    )
    assert oversized_key_result["success"] is False

    instructor_result = instructor.emit(
        "instructor_event",
        {
            "title": "Atemweg gesichert",
            "category": "Atemweg",
            "note": "Tubus platziert",
        },
        callback=True,
    )
    assert instructor_result["success"] is True
    assert instructor_result["event"]["category"] == "Atemweg"

    keyed_instructor_result = instructor.emit(
        "instructor_event",
        {
            "title": "GCS: 14",
            "titleKey": "instructor.messages.quickDocumentationValue",
            "titleParams": {"field": "instructor.content.gcs", "value": "14"},
            "category": "GCS",
            "categoryKey": "instructor.content.gcs",
        },
        callback=True,
    )
    assert keyed_instructor_result["success"] is True
    assert keyed_instructor_result["event"]["titleParams"] == {
        "field": "instructor.content.gcs",
        "value": "14",
    }
    assert keyed_instructor_result["event"]["categoryKey"] == "instructor.content.gcs"

    events = taviq_module.sessions[session_id]["instructor_events"]
    assert [event["title"] for event in events] == [
        "Defibrillation",
        "AED shock no. 2 delivered",
        "Atemweg gesichert",
        "GCS: 14",
    ]

    broadcast = event_payloads(monitor, "instructor_event_added")
    assert any(event["title"] == "Atemweg gesichert" for event in broadcast)


def test_pager_alert_acknowledge_and_continue_flow(
    session_factory, join_factory, socket_factory, monkeypatch, taviq_module
):
    session = session_factory()
    session_id = session["id"]
    instructor_token = join_factory(session_id, "instructor")
    monitor_token = join_factory(session_id, "monitor")
    instructor = socket_factory(session_id, "instructor", instructor_token)
    monitor = socket_factory(session_id, "monitor", monitor_token)

    # Der Timeout-Thread ist für diesen Zustandsübergangstest nicht erforderlich.
    monkeypatch.setattr(taviq_module.socketio, "start_background_task", lambda *args, **kwargs: None)

    alert = instructor.emit("pager_alert", {"message": "Kritischer Alarm"}, callback=True)
    assert alert == {"success": True}
    assert taviq_module.sessions[session_id]["pager"]["phase"] == "alerting"

    acknowledge = monitor.emit("pager_acknowledge", callback=True)
    assert acknowledge == {"success": True}
    assert taviq_module.sessions[session_id]["pager"]["phase"] == "message"

    continue_result = monitor.emit("pager_continue", callback=True)
    assert continue_result == {"success": True}
    assert taviq_module.sessions[session_id]["pager"]["phase"] == "monitor"


def test_pacer_control_clamps_values_and_documents_capture(
    session_factory, join_factory, socket_factory, taviq_module
):
    session = session_factory()
    session_id = session["id"]
    token = join_factory(session_id, "monitor")
    monitor = socket_factory(session_id, "monitor", token)

    result = monitor.emit(
        "pacer_control",
        {
            "active": True,
            "sync": True,
            "current": 999,
            "rate": 250,
            "capture": True,
            "threshold": 999,
        },
        callback=True,
    )

    assert result == {"success": True}
    pacer = taviq_module.sessions[session_id]["simulation_state"]["pacer"]
    assert pacer["current"] == 200
    assert pacer["rate"] == 180
    assert pacer["threshold"] == 150
    assert pacer["capture"] is True

    event = taviq_module.sessions[session_id]["instructor_events"][-1]
    assert event["category"] == "Pacing"
    assert event["title"] == "Elektrischer Capture durch Pacing"


def test_ecg_record_save_validates_and_persists_six_lead_record(
    session_factory, join_factory, socket_factory, taviq_module
):
    session = session_factory()
    session_id = session["id"]
    token = join_factory(session_id, "monitor")
    monitor = socket_factory(session_id, "monitor", token)

    invalid = monitor.emit(
        "ecg_record_save",
        {"lead_paths": {"I": "M 0 0"}, "vitals": {}},
        callback=True,
    )
    assert invalid["success"] is False

    # Das 6-Kanal-Layout enthält sechs Extremitätenableitungen plus
    # den separaten langen Rhythmusstreifen II-long.
    leads = {lead: f"M 0 {index}" for index, lead in enumerate(
        ("I", "II", "III", "aVR", "aVL", "aVF", "II-long")
    )}
    valid = monitor.emit(
        "ecg_record_save",
        {
            "lead_paths": leads,
            "vitals": {
                "hr": 80,
                "spo2": 98,
                "co2": 35,
                "af": 16,
                "systolic": 120,
                "diastolic": 80,
            },
        },
        callback=True,
    )

    assert valid["success"] is True
    assert valid["record"]["paper_speed"] == "25 mm/s"
    assert valid["record"]["vitals"]["hr"] == 80
    assert len(taviq_module.sessions[session_id]["ecg_records"]) == 1

    history = monitor.emit("ecg_history_get", callback=True)
    assert history["success"] is True
    assert len(history["records"]) == 1


def test_simulation_end_redirects_all_connected_roles_to_the_report(
    client, session_factory, join_factory, socket_factory, taviq_module
):
    session = session_factory()
    session_id = session["id"]
    instructor_token = join_factory(session_id, "instructor")
    monitor_token = join_factory(session_id, "monitor")
    instructor = socket_factory(session_id, "instructor", instructor_token)
    monitor = socket_factory(session_id, "monitor", monitor_token)
    second_monitor = socket_factory(session_id, "monitor", monitor_token)

    end_result = instructor.emit("simulation_end", callback=True)
    assert end_result == {
        "success": True,
        "url": f"/auswertung/{session_id}?role=instructor",
    }
    assert taviq_module.sessions[session_id]["ended"] is True
    assert taviq_module.sessions[session_id]["end_requested"] is False
    assert taviq_module.sessions[session_id]["instructor_confirmed_end"] is True

    assert event_payloads(monitor, "simulation_report_ready")[-1]["url"] == (
        f"/auswertung/{session_id}?role=monitor"
    )
    assert event_payloads(second_monitor, "simulation_report_ready")[-1]["url"] == (
        f"/auswertung/{session_id}?role=monitor"
    )

    instructor_report = client.get(f"/auswertung/{session_id}?role=instructor")
    monitor_report = client.get(f"/auswertung/{session_id}?role=monitor")
    assert instructor_report.status_code == 200
    assert monitor_report.status_code == 200

    # Beim Seitenwechsel zur Auswertung darf der Rollen-Token nicht verloren gehen.
    leave = client.post(
        f"/api/sessions/{session_id}/leave",
        json={"role": "instructor", "token": instructor_token},
    )
    assert leave.status_code == 200
    assert leave.get_json()["preserved_for_report"] is True

    finish = client.post(
        f"/api/sessions/{session_id}/finish",
        json={"role": "instructor", "token": instructor_token},
    )
    assert finish.status_code == 200
    assert finish.get_json()["url"] == "/"
    assert taviq_module.sessions[session_id]["closed"] is True


def test_instructor_leave_releases_monitor_socket(
    client, session_factory, join_factory, socket_factory
):
    session = session_factory()
    session_id = session["id"]
    instructor_token = join_factory(session_id, "instructor")
    monitor_token = join_factory(session_id, "monitor")
    instructor = socket_factory(session_id, "instructor", instructor_token)
    monitor = socket_factory(session_id, "monitor", monitor_token)

    response = client.post(
        f"/api/sessions/{session_id}/leave",
        json={
            "role": "instructor",
            "token": instructor_token,
            "release_monitor": True,
        },
    )

    assert response.status_code == 200
    assert response.get_json()["monitor_released"] is True
    assert instructor.is_connected(namespace="/") is False
    assert monitor.is_connected(namespace="/") is False
