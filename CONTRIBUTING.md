# Zu TAVIQ beitragen

Danke für deinen Beitrag! Die folgenden Regeln halten Änderungen an TAVIQ
übersichtlich und nachvollziehbar.

Bitte beachte den [Verhaltenskodex](CODE_OF_CONDUCT.md). Für Sicherheitsfragen
nutze [SECURITY.md](SECURITY.md).

## Issue wählen

Suche vor einer Änderung in den
[offenen Issues](https://github.com/OptiTheNext/Taviq---Patientensimulation/issues).
Kommentare an bestehenden Issues helfen, unnötige Doppelarbeit zu vermeiden.
Die [abgeschlossenen Issues](https://github.com/OptiTheNext/Taviq---Patientensimulation/issues?q=is%3Aissue+is%3Aclosed)
werden nicht erneut umgesetzt, solange kein neuer Fehler oder eine klar
begründete Änderung vorliegt.

Für größere Themen zuerst ein Issue erstellen und den Ansatz kurz abstimmen.
Ein gutes Issue enthält:

1. Kurzer Titel mit Typ-Präfix.
2. Ist-/Soll-Zustand oder gewünschte Funktion.
3. Betroffene Ansicht, Datei oder Simulationsfunktion.
4. Schritte zur Prüfung oder Reproduktion.
5. Screenshots bei sichtbaren Änderungen.

Die bestehenden Issues verwenden unter anderem diese Präfixe:

- `feat:` neue Funktionen
- `fix:` Fehlerbehebungen
- `docs:` Dokumentation
- `test:` Tests und Live-Prüfungen
- `ci:` Build und Automation
- `chore:` Wartung und rechtliche/organisatorische Aufgaben

Bevorzugte Labels sind `bug`, `enhancement`, `help wanted`,
`accessibility` und `Security`.

## Änderungen einreichen

1. Einen fokussierten Branch erstellen.
2. Die kleinste passende Änderung umsetzen.
3. Bestehende Tests ausführen und passende Tests ergänzen:

   ```powershell
   python -m pytest
   ```

4. Benutzeroberflächenänderungen zusätzlich im Browser oder Desktopfenster prüfen.
5. Eine Pull Request mit Bezug zum Issue erstellen.

Klare Commit-Nachrichten nach [Konventionellen Commits](https://www.conventionalcommits.org/de/v1.0.0/)
verwenden, zum Beispiel:

```text
feat: weitere Sprache hinzufügen
fix: Sitzung bei reconnect synchronisieren
docs: Beitragsrichtlinien ergänzen
test: Monitorsteuerung prüfen
```

## Pull Request

Beschreibe kurz:

- welches Problem oder welche Funktion adressiert wird;
- welche Dateien oder Rollen betroffen sind;
- welche Tests ausgeführt wurden;
- bekannte Einschränkungen;
- Screenshots bei sichtbaren Änderungen.

Vermeide vermischte Änderungen. Eine Pull Request sollte eine Aufgabe erledigen
und keine Geheimnisse, persönlichen Daten oder echten Patientendaten enthalten.

## Testhinweise

Die ausführliche Liste der automatisierten Prüfungen steht in
[docs/TESTING.md](docs/TESTING.md). Änderungen an Sitzung, Socket.IO,
Monitorsteuerung oder Auswertung sollten mit mehreren Browserfenstern oder
Geräten geprüft werden.
