"""Optionale JavaScript-Syntaxprüfung mit Node.js (ohne Browserlaufzeit)."""

from pathlib import Path
import shutil
import subprocess

import pytest


PROJECT_ROOT = Path(__file__).resolve().parents[1]
JS_DIRECTORY = PROJECT_ROOT / "flask-server" / "static" / "js"
NODE = shutil.which("node")


@pytest.mark.skipif(NODE is None, reason="Node.js ist nicht installiert.")
def test_all_frontend_javascript_files_parse():
    scripts = sorted(JS_DIRECTORY.glob("*.js"))
    assert scripts, "Keine JavaScript-Dateien im Frontend gefunden."

    failures = []
    for script in scripts:
        result = subprocess.run(
            [NODE, "--check", str(script)],
            capture_output=True,
            text=True,
            check=False,
        )
        if result.returncode != 0:
            failures.append(f"{script.name}:\n{result.stderr or result.stdout}")

    assert not failures, "JavaScript-Syntaxfehler gefunden:\n\n" + "\n\n".join(failures)
