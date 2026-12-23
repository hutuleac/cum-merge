"""Generează audio/<id>.m4a din audio/replici.json, cu vocea Ioana din macOS.

Doar pentru folosire locală: fișierele .m4a sunt în .gitignore până la clarificarea licenței.
"""
import json
import subprocess
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

AUDIO = Path(__file__).resolve().parent.parent / "audio"


def genereaza(replica):
    id_, text = replica
    with tempfile.TemporaryDirectory() as tmp:
        brut = Path(tmp) / "voce.aiff"
        subprocess.run(["say", "-v", "Ioana", "-r", "150", "-o", brut, text], check=True)
        subprocess.run(["afconvert", "-f", "m4af", "-d", "aac", brut, AUDIO / f"{id_}.m4a"], check=True)
    return id_


replici = json.loads((AUDIO / "replici.json").read_text(encoding="utf-8"))
with ThreadPoolExecutor(4) as fire:
    for id_ in fire.map(genereaza, replici.items()):
        print(id_)
