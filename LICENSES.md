# Drittanbieter-Lizenzen

Die Lizenzübersicht in TAVIQ wird aus der tatsächlich installierten Laufzeitumgebung
generiert. Dadurch werden auch transitive Abhängigkeiten erfasst, nicht nur die direkt
in `requirements.txt` aufgeführten Pakete.

## Manuell aktualisieren

Im aktivierten Projekt-Environment aus dem Projekt-Hauptverzeichnis:

```powershell
python -m pip install -r requirements.txt
python -m pip install -r requirements-license.txt
New-Item -ItemType Directory -Force flask-server\static\data | Out-Null
pip-licenses --from=mixed --format=json --with-urls --with-license-file --with-notice-file --output-file="flask-server\static\data\third_party_licenses.json"
```

Der Windows-Build führt diese Schritte automatisch aus. Die JSON-Datei wird von der
Webseite `/lizenzen` geladen und durch PyInstaller mit in die portable Anwendung
übernommen, da der komplette Ordner `flask-server/static` Bestandteil des Builds ist.

`pip-licenses` ist ein reines Build-/Dokumentationswerkzeug und wird nicht als
Laufzeitabhängigkeit in `requirements.txt` aufgenommen. Es ist separat in
`requirements-license.txt` aufgeführt.

Die Lizenzangaben stammen aus den Paket-Metadaten und den mit den Paketen gelieferten
Lizenz-/NOTICE-Dateien. Ein `UNKNOWN`-Eintrag bedeutet, dass die jeweilige Distribution
keine maschinenlesbare Angabe bereitstellt; solche Fälle sollten vor einer Veröffentlichung
manuell geprüft werden.
