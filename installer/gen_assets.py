"""Génère les assets de l'installeur Unslop (clics clavier, icône, bitmaps).

Sortie : installer/assets/. Aucune dépendance externe (stdlib uniquement).

Les clics sont synthétisés à partir de bruit filtré (transitoire + résonance
de boîtier + « thock » grave), jamais de sinusoïdes audibles : un sinus pur
donne un bip, pas un switch mécanique.
"""

import math
import os
import random
import struct
import zlib

HERE = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(HERE, "assets")
os.makedirs(ASSETS, exist_ok=True)

SAMPLE_RATE = 44100


# --------------------------------------------------------------------------- #
# Briques de traitement du signal
# --------------------------------------------------------------------------- #
def biquad(samples, freq, q, kind="bandpass"):
    """Filtre biquadérique RBJ (bandpass ou lowpass)."""
    w0 = 2.0 * math.pi * freq / SAMPLE_RATE
    cos_w0 = math.cos(w0)
    alpha = math.sin(w0) / (2.0 * q)

    if kind == "bandpass":
        b0, b1, b2 = alpha, 0.0, -alpha
    else:  # lowpass
        b0 = (1.0 - cos_w0) / 2.0
        b1 = 1.0 - cos_w0
        b2 = (1.0 - cos_w0) / 2.0

    a0 = 1.0 + alpha
    a1 = -2.0 * cos_w0
    a2 = 1.0 - alpha

    b0, b1, b2, a1, a2 = b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0

    out = [0.0] * len(samples)
    x1 = x2 = y1 = y2 = 0.0
    for i, x in enumerate(samples):
        y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2
        x2, x1 = x1, x
        y2, y1 = y1, y
        out[i] = y
    return out


def write_wav(path, samples):
    peak = max(1e-9, max(abs(s) for s in samples))
    gain = 0.78 / peak
    frames = b"".join(
        struct.pack("<h", int(max(-1.0, min(1.0, s * gain)) * 32767)) for s in samples
    )
    with open(path, "wb") as fh:
        fh.write(b"RIFF")
        fh.write(struct.pack("<I", 36 + len(frames)))
        fh.write(b"WAVEfmt ")
        fh.write(struct.pack("<IHHIIHH", 16, 1, 1, SAMPLE_RATE, SAMPLE_RATE * 2, 2, 16))
        fh.write(b"data")
        fh.write(struct.pack("<I", len(frames)))
        fh.write(frames)


def keyclick(seed, weight=1.0):
    """Un appui de switch mécanique : bruit filtré, pas de tonalité pure."""
    rnd = random.Random(seed)
    duration = 0.09
    n = int(SAMPLE_RATE * duration)

    noise = [rnd.random() * 2.0 - 1.0 for _ in range(n)]

    # 1. Transitoire d'impact : bruit large bande très court.
    transient = [noise[i] * math.exp(-(i / SAMPLE_RATE) / 0.0035) for i in range(n)]

    # 2. Claquement du capuchon : bruit passé en bande 1,6–4 kHz.
    click_center = rnd.uniform(1750.0, 3600.0)
    click = biquad(noise, click_center, rnd.uniform(1.6, 2.8))
    click = [click[i] * math.exp(-(i / SAMPLE_RATE) / rnd.uniform(0.012, 0.022)) for i in range(n)]

    # 3. Résonance de boîtier / plateau : grave et bruité. Filtre large (Q 0.7)
    #    pour éviter toute tonalité audible qui sonnerait comme un bip.
    body_center = rnd.uniform(150.0, 240.0) / (0.55 + 0.45 * weight)
    body = biquad(noise, body_center, 0.7, kind="lowpass")
    body = [body[i] * math.exp(-(i / SAMPLE_RATE) / rnd.uniform(0.026, 0.040)) for i in range(n)]

    # 4. Micro-snap aigu du capuchon qui claque (4–6 kHz), bruit pur.
    snap = biquad(noise, rnd.uniform(4000.0, 6000.0), 0.9)
    snap = [snap[i] * math.exp(-(i / SAMPLE_RATE) / 0.006) for i in range(n)]

    out = [0.0] * n
    for i in range(n):
        out[i] = (
            transient[i] * 0.75
            + click[i] * rnd_scale(rnd, 1.0) * 0.85
            + body[i] * (1.5 + 0.5 * weight)
            + snap[i] * 0.55
        )

    # Léger rebond 6–10 ms après l'impact (le capuchon retombe).
    echo_delay = int(SAMPLE_RATE * rnd.uniform(0.006, 0.010))
    for i in range(n - echo_delay):
        out[i + echo_delay] += out[i] * 0.18

    fade = int(SAMPLE_RATE * 0.01)
    for i in range(fade):
        out[n - 1 - i] *= i / fade
    return out


def rnd_scale(rnd, base):
    return base * rnd.uniform(0.8, 1.1)


for index in range(1, 9):
    write_wav(os.path.join(ASSETS, f"key{index}.wav"), keyclick(index * 787, weight=1.0))

# Barre d'espace / lettre qui s'allume : plus grave, plus lourd.
write_wav(os.path.join(ASSETS, "key_thock.wav"), keyclick(424242, weight=1.9))


# --------------------------------------------------------------------------- #
# Icône .ico monochrome (PNG encapsulés)
# --------------------------------------------------------------------------- #
def png_bytes(width, height, pixels):
    raw = b""
    for y in range(height):
        raw += b"\x00"
        for x in range(width):
            r, g, b, a = pixels[y * width + x]
            raw += bytes((r, g, b, a))

    def chunk(tag, data):
        return (
            struct.pack(">I", len(data))
            + tag
            + data
            + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)
        )

    return (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0))
        + chunk(b"IDAT", zlib.compress(raw, 9))
        + chunk(b"IEND", b"")
    )


def icon_pixels(size):
    """« U » blanc sur fond noir, cohérent avec la palette monochrome."""
    pixels = [(0, 0, 0, 255)] * (size * size)
    margin = max(2, size // 8)
    stroke = max(2, size // 9)
    radius = max(1, size // 10)
    bottom = size - margin

    left = margin
    right = size - margin - stroke
    top = margin

    for y in range(size):
        for x in range(size):
            inside = False
            if left <= x < left + stroke and top <= y < bottom - radius:
                inside = True
            if right <= x < right + stroke and top <= y < bottom - radius:
                inside = True
            if left <= x < right + stroke and bottom - radius <= y < bottom:
                if left + stroke <= x < right:
                    inside = True
            cx = (left + right + stroke) / 2.0
            cy = bottom - radius
            dist = math.hypot(x + 0.5 - cx, y + 0.5 - cy)
            if bottom - radius <= y < bottom and radius - stroke <= dist <= radius:
                inside = True
            if inside:
                value = 255 if y < bottom - radius // 2 else 215
                pixels[y * size + x] = (value, value, value, 255)
    return pixels


def write_ico(path, sizes):
    images = [(s, png_bytes(s, s, icon_pixels(s))) for s in sizes]
    header = struct.pack("<HHH", 0, 1, len(images))
    offset = 6 + 16 * len(images)
    entries = b""
    payload = b""
    for size, data in images:
        entries += struct.pack(
            "<BBBBHHII",
            0 if size >= 256 else size,
            0 if size >= 256 else size,
            0,
            0,
            1,
            32,
            len(data),
            offset,
        )
        offset += len(data)
        payload += data
    with open(path, "wb") as fh:
        fh.write(header + entries + payload)


write_ico(os.path.join(ASSETS, "unslop.ico"), [256, 64, 48, 32, 16])


# --------------------------------------------------------------------------- #
# Bitmaps de l'assistant : noir uniforme (aucune boîte visible)
# --------------------------------------------------------------------------- #
def write_bmp(path, width, height, color=(0, 0, 0)):
    row_pad = (4 - (width * 3) % 4) % 4
    b, g, r = color[2], color[1], color[0]
    row = bytes((b, g, r)) * width + b"\x00" * row_pad
    data = row * height

    file_size = 14 + 40 + len(data)
    header = b"BM" + struct.pack("<IHHI", file_size, 0, 0, 54)
    info = struct.pack("<IiiHHIIiiII", 40, width, height, 1, 24, 0, len(data), 2835, 2835, 0, 0)
    with open(path, "wb") as fh:
        fh.write(header + info + data)


write_bmp(os.path.join(ASSETS, "wizard-large.bmp"), 164, 314)
write_bmp(os.path.join(ASSETS, "wizard-small.bmp"), 58, 58)

print("assets générés dans", ASSETS)
for name in sorted(os.listdir(ASSETS)):
    print(" -", name, os.path.getsize(os.path.join(ASSETS, name)), "octets")
