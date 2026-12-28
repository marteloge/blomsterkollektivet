# Fargen bak teksten i kortene, regnet ut fra toppbildet. Slik det bør gjøres i butikken: én gang, når bildet lastes opp.
# Kjør fra roten av repoet: python3 design/runde17/kortfarger.py
#
# 1. Utsnittet: bildet vises med object-fit: cover i et felt på 4:3 (374 × 280 px på kortet), med object-position 60 % 45 %
#    (dropp-ny.css). Fargen tas fra den nederste tredjedelen av det utsnittet, der bildet toner over i fargen, så skjøten
#    ikke synes.
# 2. Den rå fargen: den største fargegruppen der (PIL quantize med 5 farger), ikke gjennomsnittet, som blir grumsete i
#    brokete bilder. Gjennomsnittet skrives også ut, til sammenligning.
# 3. Regelen (valgt): lysheten låses til OKLCH L 0,91, kuløren beholdes, og metningen tak-legges på 0,05. Teksten er alltid
#    mørk. Den andre regelen (mørk flate, L 0,40, og lys tekst) regnes også ut, så de kan sammenlignes.
# 4. Kontrasten mot tekstfargene i butikken (svart og den grå --dus) regnes etter WCAG 2.
#
# Skriver dropp-ny-farger.js (globalThis.KORTFARGER, brukt av dropp-ny-data.js) og tabellen i dropp.html mellom
# <!-- KORTFARGER --> og <!-- /KORTFARGER -->.

import json
import os
import re
from PIL import Image

MAPPE = os.path.dirname(os.path.abspath(__file__))
BILDER = [("assets/topp", f) for f in sorted(os.listdir(os.path.join(MAPPE, "assets/topp")))]
PROVE = [
  ("assets/prove", "plugg-hender.jpg", "Mørkt"),
  ("assets/prove", "scabiosa-burgunder.jpg", "Mørkt, lys himmel øverst"),
  ("assets/prove", "cosmos-hvit.jpg", "Hvit blomst på mørk bunn"),
  ("assets/prove", "scabiosa-rosa-hvit.jpg", "Veldig lyst"),
  ("assets/prove", "marked.jpg", "Brokete"),
  ("assets/prove", "scabiosa-rosa.jpg", "Himmel"),
]
FORKLARING = {
  "bukett-kosmos.jpg": "Mørk vegg",
  "georginer.jpg": "Brokete, sterke farger",
  "hage-sti.jpg": "Grønt, med himmel",
  "scoop.webp": "Lyst",
}
LYS_L, LYS_C = 0.91, 0.05
MORK_L, MORK_C = 0.40, 0.09
SVART = (0, 0, 0)
DUS = (82, 76, 72)
HVIT = (255, 255, 255)


# ---------- farger: sRGB <-> OKLab (Björn Ottosson)
def lin(v):
  v /= 255
  return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4


def ulin(v):
  v = 12.92 * v if v <= 0.0031308 else 1.055 * v ** (1 / 2.4) - 0.055
  return v * 255


def til_oklab(rgb):
  r, g, b = (lin(c) for c in rgb)
  l = (0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b) ** (1 / 3)
  m = (0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b) ** (1 / 3)
  s = (0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b) ** (1 / 3)
  return (
    0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s,
  )


def fra_oklab(L, a, b):
  l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3
  return (
    ulin(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    ulin(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    ulin(-0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s),
  )


def med_lyshet(rgb, L, tak):
  # Samme kulør, ny lyshet, metningen tak-lagt. Er fargen utenfor sRGB, trekkes metningen ned til den passer.
  _, a, b = til_oklab(rgb)
  c = (a * a + b * b) ** 0.5
  if c > tak:
    a, b = a * tak / c, b * tak / c
  for _ in range(40):
    ut = fra_oklab(L, a, b)
    if all(-0.5 <= v <= 255.5 for v in ut):
      return tuple(round(min(255, max(0, v))) for v in ut)
    a, b = a * 0.9, b * 0.9
  return tuple(round(min(255, max(0, v))) for v in fra_oklab(L, 0, 0))


def luminans(rgb):
  r, g, b = (lin(c) for c in rgb)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b


def kontrast(a, b):
  la, lb = luminans(a), luminans(b)
  return (max(la, lb) + 0.05) / (min(la, lb) + 0.05)


def heks(rgb):
  return "#%02X%02X%02X" % tuple(rgb)


# ---------- utsnittet og den rå fargen
def utsnitt(im, forhold=4 / 3, px=0.60, py=0.45):
  w, h = im.size
  if w / h > forhold:
    nw = round(h * forhold)
    x = round((w - nw) * px)
    return im.crop((x, 0, x + nw, h))
  nh = round(w / forhold)
  y = round((h - nh) * py)
  return im.crop((0, y, w, y + nh))


def rafarge(sti):
  im = utsnitt(Image.open(sti).convert("RGB"))
  w, h = im.size
  bunn = im.crop((0, round(h * 2 / 3), w, h)).resize((96, 32))
  data = bunn.tobytes()
  piksler = [data[i:i + 3] for i in range(0, len(data), 3)]
  snitt = tuple(round(sum(p[i] for p in piksler) / len(piksler)) for i in range(3))
  q = bunn.quantize(colors=5, method=Image.Quantize.MEDIANCUT)
  palett = q.getpalette()
  antall, indeks = max(q.getcolors())
  dominant = tuple(palett[indeks * 3:indeks * 3 + 3])
  return dominant, snitt, antall / len(piksler)


def regn(mappe, fil):
  raa, snitt, andel = rafarge(os.path.join(MAPPE, mappe, fil))
  lys = med_lyshet(raa, LYS_L, LYS_C)
  mork = med_lyshet(raa, MORK_L, MORK_C)
  return {
    "bilde": f"{mappe}/{fil}",
    "raa": heks(raa),
    "snitt": heks(snitt),
    "andel": round(andel, 2),
    "farge": heks(lys),
    "mork": heks(mork),
    "kontrast": {
      "svartPaRaa": round(kontrast(SVART, raa), 1),
      "svartPaFarge": round(kontrast(SVART, lys), 1),
      "dusPaFarge": round(kontrast(DUS, lys), 1),
      "hvitPaMork": round(kontrast(HVIT, mork), 1),
    },
  }


topp = {fil: regn(mappe, fil) for mappe, fil in BILDER}
prove = {fil: regn(mappe, fil) for mappe, fil, _ in PROVE}

with open(os.path.join(MAPPE, "dropp-ny-farger.js"), "w") as ut:
  ut.write("// LAGET AV kortfarger.py. Ikke rediger for hånd: kjør python3 design/runde17/kortfarger.py.\n")
  ut.write("// Fargen bak teksten i kortene, regnet ut fra den nederste delen av toppbildet, løftet til en lys tone (OKLCH L 0,91).\n")
  ut.write("// I butikken: regnes ut når bildet lastes opp, og lagres på droppet.\n")
  ut.write("globalThis.KORTFARGER = " + json.dumps({**topp, **prove}, ensure_ascii=False, indent=2) + "\n")

# Tabellen i dropp.html
felt = lambda hx: f'<span class="prove" style="background: {hx}"></span><code>{hx}</code>'
rader = []
for mappe, fil, *rest in [(m, f, FORKLARING.get(f, "")) for m, f in BILDER] + PROVE:
  r = topp.get(fil) or prove[fil]
  k = r["kontrast"]
  hva = rest[0] if rest else ""
  rader.append(
    f'      <tr><td><img class="liten" src="{r["bilde"]}" alt=""></td><td>{fil}<br><small>{hva}</small></td>'
    f'<td>{felt(r["raa"])}<br><small>{round(r["andel"] * 100)} % av bunnen</small></td><td>{felt(r["snitt"])}</td>'
    f'<td>{felt(r["farge"])}</td><td class="tall">{k["svartPaRaa"]}:1</td><td class="tall"><b>{k["svartPaFarge"]}:1</b></td>'
    f'<td class="tall"><b>{k["dusPaFarge"]}:1</b></td><td>{felt(r["mork"])}</td><td class="tall">{k["hvitPaMork"]}:1</td></tr>'
  )
tabell = (
  '<!-- KORTFARGER -->\n  <div class="bred" id="kortfarger"><table>\n'
  '    <thead><tr><th>Bilde</th><th>Fil</th><th>Rå farge (største gruppe)</th><th>Gjennomsnitt</th><th>Etter regelen</th>'
  '<th>Svart på rå</th><th>Svart på fargen</th><th>Grå (--dus) på fargen</th><th>Mørk variant</th><th>Hvit på mørk</th></tr></thead>\n'
  '    <tbody>\n' + "\n".join(rader) + '\n    </tbody>\n  </table></div>\n  <!-- /KORTFARGER -->'
)
sti = os.path.join(MAPPE, "dropp.html")
html = open(sti).read()
html = re.sub(r"<!-- KORTFARGER -->.*?<!-- /KORTFARGER -->", lambda _: tabell, html, flags=re.S)
open(sti, "w").write(html)
for fil, r in {**topp, **prove}.items():
  print(f'{fil:26} rå {r["raa"]} snitt {r["snitt"]} → {r["farge"]}  svart {r["kontrast"]["svartPaFarge"]}  dus {r["kontrast"]["dusPaFarge"]}  hvit på mørk {r["kontrast"]["hvitPaMork"]}')
