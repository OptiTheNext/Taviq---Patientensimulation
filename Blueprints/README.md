# TAVIQ-Fallvorlagen

Auf dem TAVIQ-Rechner kannst du in der Startseite **Fallvorlagen verwalten** öffnen, um Vorlagen mit einem Fragebogen zu erstellen, zu bearbeiten oder zu löschen. Die Verwaltung ist auf dem TAVIQ-Rechner verfügbar, nicht auf den verbundenen Monitor-Geräten.

Vorlagen sind UTF-8-kodierte JSON-Dateien mit der Endung `.bp`. Im Quellprojekt liegen sie im Ordner `Blueprints` neben `desktop_launcher.py`; im portablen Build neben `TAVIQ.exe` beziehungsweise `TAVIQ.app`. Fehlt der Ordner beim ersten Start, legt TAVIQ ihn mit `Atemnot.bp` als Beispiel an. Bestehende Dateien werden dabei nicht überschrieben. Vorlagen aus dem älteren Ordner `fallvorlagen` werden übernommen; bei einem Dateinamenkonflikt bleibt die neue Datei bestehen und die ältere wird mit dem Zusatz `-legacy` kopiert.

## Dateiformat

Für eine einfache Vorlage ist nur `name` erforderlich. Alle weiteren Bereiche sind optional:

```json
{
  "name": "Atemnot",
  "beschreibung": "Zunehmende Atemnot, Patient ansprechbar.",
  "startwerte": {
    "puls": 118,
    "blutdruck": "145/85",
    "atemfrequenz": 30,
    "etco2": 48,
    "spo2": 88
  },
  "ekg": {
    "ableitung": 6,
    "pathologien": ["af"],
    "reanimationsrhythmus": "NONE"
  },
  "alarm": {
    "stichwort": "Atemnot",
    "kurzinformation": "Patient ansprechbar.",
    "einsatzadresse": "Musterstraße 1, Musterstadt"
  }
}
```

Im Fallvorlagen-Editor kannst du außerdem ein Albumfoto hinzufügen. JPG-, PNG- und WebP-Bilder werden verkleinert und direkt in der `.bp`-Datei gespeichert; dadurch bleibt die Vorlage eine einzelne, leicht teilbare Datei. Ohne Foto zeigt TAVIQ ein Titelbild mit den Initialen des Vorlagennamens.

`name` darf höchstens 60 Zeichen haben; `beschreibung` höchstens 250. Mögliche Startwerte sind Puls (0–250), Atemfrequenz (0–60), etCO₂ (0–100), SpO₂ (0–100) und Blutdruck im Format `systolisch/diastolisch`. Beim Blutdruck müssen beide Werte angegeben werden; der systolische Wert muss mindestens 20 mmHg höher sein. Nicht angegebene Vitalwerte behalten TAVIQs Standardwerte.

Für `ekg.pathologien` gelten diese Codes:

| Code | EKG-Auswahl |
|---|---|
| `pAtrial` | P atriale |
| `pPulmonale` | P pulmonale |
| `af` | Vorhofflimmern |
| `flutter` | Vorhofflattern |
| `electricalAlternans` | Elektrische Alternans |
| `stAnterior` | ST-Hebungsinfarkt Vorderwand |
| `stPosterior` | ST-Hebungsinfarkt Hinterwand |
| `stDepression` | ST-Streckensenkungen |
| `hypokalemia` | Hypokaliämie |
| `hyperkalemia` | Hyperkaliämie |

`ableitung` akzeptiert `6` oder `12`. `reanimationsrhythmus` ist optional und akzeptiert `NONE`, `VF_LOW`, `VF`, `PVT`, `TORSADES`, `P_ASYSTOLE` oder `ASYSTOLE`.

Die Alarmfelder `stichwort` (maximal 120 Zeichen), `kurzinformation` (maximal 1000) und `einsatzadresse` (maximal 200) sind optional. In der Startseitenmaske kannst du eine Vorlage laden; die Vitalwerte, EKG-Auswahl und Alarmdaten werden dann in die Dozentensteuerung übernommen.
