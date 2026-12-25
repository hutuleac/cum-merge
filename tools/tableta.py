"""Jocul cu voce pe tabletă, prin Wi-Fi-ul de acasă: python3 tools/tableta.py

Dă în rețea doar fișierele jocului. Se oprește cu Ctrl+C.
"""
import socket
import subprocess
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

RADACINA = Path(__file__).resolve().parent.parent
PORT = 8124
FISIERE = {RADACINA / f for f in ("index.html", "stil.css", "manifest.webmanifest")}
DOSARE = [RADACINA / d for d in ("js", "lib", "audio", "sunete", "icons", "modele", "poze", "texturi")]


class Joc(SimpleHTTPRequestHandler):
    def send_head(self):
        cale = Path(self.translate_path(self.path)).resolve()
        if cale == RADACINA:
            cale /= "index.html"
        if cale.is_file() and (cale in FISIERE or any(d in cale.parents for d in DOSARE)):
            return super().send_head()
        self.send_error(404)
        return None

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def log_message(self, *_):
        pass


def adresa():
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
        s.connect(("192.0.2.1", 80))  # nu trimite nimic; află doar adresa din rețea
        return s.getsockname()[0]


def nume():
    """Numele .local nu se schimbă odată cu IP-ul, deci tableta găsește și progresul salvat."""
    r = subprocess.run(["scutil", "--get", "LocalHostName"], capture_output=True, text=True)
    return f"{r.stdout.strip()}.local" if r.returncode == 0 else None


if __name__ == "__main__":
    ip = adresa()
    with ThreadingHTTPServer((ip, PORT), partial(Joc, directory=RADACINA)) as server:
        print(f"Pe tabletă, în Safari: http://{nume() or ip}:{PORT}/", flush=True)
        print(f"Dacă nu merge: http://{ip}:{PORT}/ (progresul ține de adresă)", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
