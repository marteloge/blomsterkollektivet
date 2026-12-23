# Skjærer ut ett blomsterhode fra et frilagt bilde med stilker (gjennomsiktig bakgrunn),
# med den naturlige underkanten i stedet for en rett eller rundet kant.
#
# Krever numpy, scipy og pillow:
#   python3 -m venv /tmp/bkvenv && /tmp/bkvenv/bin/pip install numpy scipy pillow
# Bruk:
#   /tmp/bkvenv/bin/python tools/blomsterhode.py inn-stilker.webp ut.png
#
# Slik virker det: stilkene er smale og forsvinner ved morfologisk åpning, så hodene
# står igjen som klumper. Den største klumpen velges. Halsen er første rad under hodets
# bredeste del der bredden er under 22 % av den største. Alt under halsen fjernes, og
# kanten krympes 1 px og mykes for å ta bort lys frynse fra den opprinnelige bakgrunnen.
# Taket: bildet blir ikke skarpere enn kilden. Små kildebilder gir små hoder.

import sys

import numpy as np
from PIL import Image
from scipy import ndimage as ndi


def disk(r):
    y, x = np.ogrid[-r:r + 1, -r:r + 1]
    return x * x + y * y <= r * r


def blomsterhode(sti):
    im = np.array(Image.open(sti).convert("RGBA")).astype(np.float32)
    a = im[..., 3] / 255
    m = a > 0.5
    r = max(6, round(m.shape[0] / 70))
    lab, n = ndi.label(ndi.binary_opening(m, structure=disk(r)))
    klumper = [lab == i for i in range(1, n + 1)]
    klumper = [k for k in klumper if k.sum() > 5000]
    if not klumper:
        raise SystemExit(f"fant ikke noe blomsterhode i {sti}")
    k = max(klumper, key=lambda k: k.sum())

    bredde = k.sum(1)
    hals = k.shape[0]
    for y in range(int(np.argmax(bredde)), k.shape[0]):
        if bredde[y] < 0.22 * bredde.max():
            hals = y
            break
    k[hals:] = False

    bunn = np.full(k.shape[1], -1)
    for c in np.nonzero(k.any(0))[0]:
        bunn[c] = np.nonzero(k[:, c])[0].max()
    yy = np.arange(k.shape[0])[:, None]
    under = (yy > (bunn[None, :] + 3)) | (bunn[None, :] < 0) | (yy >= hals + 2)
    maske = ndi.binary_dilation(k, structure=disk(7)) & ~under

    alfa = a * maske
    inn = ndi.binary_erosion(alfa > 0.02, structure=disk(1))
    alfa = ndi.gaussian_filter(alfa * inn, 0.7) * ndi.binary_dilation(inn, structure=disk(1))
    alfa = np.clip(alfa, 0, 1)

    ys, xs = np.nonzero(alfa > 0.02)
    p = 6
    y0, y1 = max(0, ys.min() - p), min(a.shape[0], ys.max() + p + 1)
    x0, x1 = max(0, xs.min() - p), min(a.shape[1], xs.max() + p + 1)
    rgba = np.dstack([im[..., :3], alfa * 255]).astype(np.uint8)[y0:y1, x0:x1]
    h, w = rgba.shape[:2]
    s = max(h, w)
    lerret = np.zeros((s, s, 4), np.uint8)
    lerret[(s - h) // 2:(s - h) // 2 + h, (s - w) // 2:(s - w) // 2 + w] = rgba
    return Image.fromarray(lerret, "RGBA")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        raise SystemExit("bruk: blomsterhode.py inn-stilker.webp ut.png")
    hode = blomsterhode(sys.argv[1])
    hode.save(sys.argv[2])
    print(f"{sys.argv[2]}: {hode.width}x{hode.height}")
