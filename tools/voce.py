"""Generează audio/<id>.m4a din audio/replici.json, cu două voci Supertonic 3, local.

~/Projects/Models-Local/voce/.venv/bin/python tools/voce.py [id ...]

Reface doar replicile noi sau schimbate. Whisper ascultă fiecare fișier: dacă nu se înțelege, mai încearcă, și
păstrează varianta cea mai clară. La sfârșit scrie ce a rămas neclar: acelea se ascultă de un om.
Fișierele .m4a sunt în .gitignore: vocea se aude doar acasă.
"""
import difflib
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

import mlx_whisper
from supertonic import TTS

RADACINA = Path(__file__).resolve().parent.parent
AUDIO = RADACINA / "audio"
MODELE = Path.home() / "Projects/Models-Local"
WHISPER = str(MODELE / "whisper/models/whisper-large-v3-turbo")
FEMEIE, BARBAT = "F4", "M3"
INCERCARI, CLAR = 6, 0.97
FACUTE = AUDIO / "facute.json"
# Whisper aude prost cuvintele singure („Nouă.”, „Zece.”), oricare ar fi vocea: pe acelea le judecă un om.
# Cuvinte pe care vocea le citește greșit, scrise cum se aud. Whisper compară tot cu textul adevărat.
ROSTIRE = {"Unu.": "Uunu."}
CIFRE = dict(zip("1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16".split(),
    "unu doi trei patru cinci șase șapte opt nouă zece unsprezece doisprezece treisprezece paisprezece cincisprezece șaisprezece".split()))


def curat(text):
    text = re.sub(r"\d+", lambda m: CIFRE.get(m[0], m[0]), text.lower().replace("ş", "ș").replace("ţ", "ț"))
    # Whisper scrie cifre: „12” nu spune dacă a auzit „doi” sau „două”.
    return re.sub(r"[^\w]", "", text).replace("două", "doi")


def asemanare(text, fisier):
    auzit = mlx_whisper.transcribe(str(fisier), path_or_hf_repo=WHISPER, language="ro", temperature=0)["text"].strip()
    return difflib.SequenceMatcher(None, curat(text), curat(auzit)).ratio(), auzit


def de_facut():
    lista = subprocess.run(["node", "--input-type=module", "-e", "import('./js/voci.js').then(v => console.log(JSON.stringify(v.BARBAT)))"],
                           cwd=RADACINA, capture_output=True, text=True, check=True).stdout
    barbat = json.loads(lista)
    for id_, text in json.loads((AUDIO / "replici.json").read_text(encoding="utf-8")).items():
        joc = id_.split("-")[1 if id_.startswith("ajutor-") else 0]
        yield id_, text, BARBAT if joc in barbat else FEMEIE
        if joc == "nr":
            yield f"{id_}-m", text, BARBAT


def main():
    facute = json.loads(FACUTE.read_text(encoding="utf-8")) if FACUTE.exists() else {}
    cerute, neclare = set(sys.argv[1:]), []
    tts = TTS(model_dir=MODELE / "voce/model", auto_download=False)
    stiluri = {v: tts.get_voice_style(voice_name=v) for v in (FEMEIE, BARBAT)}
    with tempfile.TemporaryDirectory() as tmp:
        proba, bun = Path(tmp) / "proba.wav", Path(tmp) / "bun.wav"
        for id_, text, voce in de_facut():
            iesire = AUDIO / f"{id_}.m4a"
            if id_ not in cerute and (cerute or (facute.get(id_, [])[:2] == [text, voce] and iesire.exists())):
                continue
            rostit, nota, auzit = text, -1, ""
            for scris, cum in ROSTIRE.items():
                rostit = rostit.replace(scris, cum)
            for _ in range(INCERCARI):
                sunet, _durata = tts.synthesize(rostit, voice_style=stiluri[voce], lang="ro", total_steps=16, speed=0.95)
                tts.save_audio(sunet, str(proba))
                n, a = asemanare(text, proba)
                if n > nota:
                    nota, auzit = n, a
                    proba.replace(bun)
                if nota >= CLAR:
                    break
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", bun, "-af", "silenceremove=start_periods=1:start_threshold=-50dB,loudnorm=I=-18:TP=-2",
                            "-ar", "44100", "-c:a", "aac", "-b:a", "80k", iesire], check=True)
            facute[id_] = [text, voce, round(nota, 2)]
            FACUTE.write_text(json.dumps(facute, ensure_ascii=False, indent=0), encoding="utf-8")
            print(id_, round(nota, 2), flush=True)
            if nota < CLAR:
                neclare.append(f"{id_} {nota:.2f} | {text} | {auzit}")
    print("NECLARE", len(neclare), *neclare, sep="\n")


if __name__ == "__main__":
    main()
