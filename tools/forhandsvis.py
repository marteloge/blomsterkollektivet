#!/usr/bin/env python3
"""Forhåndsvisning av design/ uten mellomlagring.

Vanlig `python3 -m http.server` lar nettleseren gjette hvor lenge filer er ferske.
Da kan en side vises med ny HTML og gammel CSS. Denne ber nettleseren hente alt på nytt hver gang.

Bruk: python3 tools/forhandsvis.py [port]
"""
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


class UtenLager(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 4173
    mappe = Path(__file__).resolve().parent.parent / "design"
    print(f"Serverer {mappe} på http://127.0.0.1:{port}/", flush=True)
    ThreadingHTTPServer(("127.0.0.1", port), partial(UtenLager, directory=str(mappe))).serve_forever()
