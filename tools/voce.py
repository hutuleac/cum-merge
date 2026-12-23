"""Generează audio/<id>.m4a din audio/replici.json, cu vocea Ioana din macOS.

Doar pentru folosire locală: fișierele .m4a sunt în .gitignore până la clarificarea licenței.
"""
import json
import subprocess
import tempfile
from pathlib import Path

AUDIO = Path(__file__).resolve().parent.parent / "audio"

for id_, text in json.loads((AUDIO / "replici.json").read_text(encoding="utf-8")).items():
    with tempfile.TemporaryDirectory() as tmp:
        brut = Path(tmp) / "voce.aiff"
        subprocess.run(["say", "-v", "Ioana", "-r", "150", "-o", brut, text], check=True)
        subprocess.run(["afconvert", "-f", "m4af", "-d", "aac", brut, AUDIO / f"{id_}.m4a"], check=True)
    print(id_)
