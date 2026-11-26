import logging
from unittest.mock import Mock

from desktop_launcher import stop_server_process


def test_stop_server_process_terminates_and_closes_process():
    process = Mock(pid=1234)
    process.is_alive.side_effect = [True, False]

    stop_server_process(process, logging.getLogger("test.desktop_launcher"))

    process.terminate.assert_called_once_with()
    process.join.assert_called_once_with(timeout=10)
    process.kill.assert_not_called()
    process.close.assert_called_once_with()


def test_stop_server_process_kills_process_that_does_not_stop():
    process = Mock(pid=1234)
    process.is_alive.side_effect = [True, True, False]

    stop_server_process(process, logging.getLogger("test.desktop_launcher"))

    process.terminate.assert_called_once_with()
    process.join.assert_any_call(timeout=10)
    process.kill.assert_called_once_with()
    process.join.assert_called_with()
    process.close.assert_called_once_with()
