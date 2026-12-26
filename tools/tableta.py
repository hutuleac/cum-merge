"""Jocul cu voce pe tabletă, prin Wi-Fi-ul de acasă: python3 tools/tableta.py

Dă în rețea doar fișierele jocului. Se oprește cu Ctrl+C.
"""
import gzip
import io
import socket
import subprocess
from functools import lru_cache, partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

RADACINA = Path(__file__).resolve().parent.parent
PORT = 8124
FISIERE = {RADACINA / f for f in ("index.html", "stil.css", "manifest.webmanifest")}
DOSARE = [RADACINA / d for d in ("js", "lib", "audio", "sunete", "icons", "modele", "poze", "texturi")]


COMPRIMATE = {".js", ".css", ".html", ".json", ".webmanifest", ".svg", ".glb", ".hdr"}


@lru_cache(maxsize=512)
def comprimat(cale, _schimbat):
    return gzip.compress(cale.read_bytes(), 6)


class Joc(SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"  # o conexiune ține pentru mai multe fișiere; altfel tableta deschide câte una pentru fiecare

    def send_head(self):
        cale = Path(self.translate_path(self.path)).resolve()
        if cale == RADACINA:
            cale /= "index.html"
        if cale.is_file() and (cale in FISIERE or any(d in cale.parents for d in DOSARE)):
            schimbat = cale.stat().st_mtime
            if cale.suffix in COMPRIMATE and "gzip" in self.headers.get("Accept-Encoding", "") and "Range" not in self.headers:
                return self.trimite(cale, schimbat)
            return super().send_head()
        self.send_error(404)
        return None

    def trimite(self, cale, schimbat):
        eticheta = f'"{schimbat:.6f}"'
        if self.headers.get("If-None-Match") == eticheta:
            self.send_response(304)
            self.send_header("ETag", eticheta)
            self.end_headers()
            return None
        date = comprimat(cale, schimbat)
        self.send_response(200)
        self.send_header("Content-Type", self.guess_type(str(cale)))
        self.send_header("Content-Encoding", "gzip")
        self.send_header("Content-Length", str(len(date)))
        self.send_header("ETag", eticheta)
        self.send_header("Vary", "Accept-Encoding")
        self.end_headers()
        return io.BytesIO(date)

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
    ip = adresa()  # doar de afișat: ascultă pe toate, ca să meargă și după ce routerul schimbă adresa
    with ThreadingHTTPServer(("", PORT), partial(Joc, directory=RADACINA)) as server:
        print(f"Pe tabletă, în Safari: http://{nume() or ip}:{PORT}/", flush=True)
        print(f"Dacă nu merge: http://{ip}:{PORT}/ (progresul ține de adresă)", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
