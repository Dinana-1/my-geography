"""Add missing Unifont / non-Latin bitmap glyphs used by page + question bank.

Run this whenever Chinese text is added to app.js or js/exam-bank.js.
It only grows the glyph tables in js/font-data.js; nothing is downloaded.
"""
import os, json, zipfile
from PIL import Image
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MC = os.path.join(ROOT, "assets", "mc")
FONT_JS = os.path.join(ROOT, "js", "font-data.js")
PREFIX = "window.MC_FONT_DATA = "

raw = open(FONT_JS, encoding="utf-8").read()
start = raw.index(PREFIX) + len(PREFIX)
end = raw.rindex(";")
fd = json.loads(raw[start:end])
existing = set(fd["ascii"]) | set(fd["nonlatin"]) | set(fd["unifont"])

needed = set()
for rel in ("app.js", "js/exam-bank.js", "index.html"):
    p = os.path.join(ROOT, rel)
    if os.path.exists(p):
        needed.update(ch for ch in open(p, encoding="utf-8").read() if ord(ch) > 0x7e)

# Optionally take missing glyphs from the game's non-Latin bitmap atlas as well.
providers = json.load(open(os.path.join(MC, "font", "include", "default.json"), encoding="utf-8"))["providers"]
latin_rows = next(p for p in providers if p["file"].endswith("nonlatin_european.png"))["chars"]
A = np.asarray(Image.open(os.path.join(MC, "textures", "font", "nonlatin_european.png")).convert("RGBA"))[:, :, 3]
latin_map = {}
for r, row in enumerate(latin_rows):
    for c, ch in enumerate(row):
        if ch in "\x00 ":
            continue
        cell = A[r * 8:(r + 1) * 8, c * 8:(c + 1) * 8]
        cols = np.where(cell.any(axis=0))[0]
        if len(cols):
            latin_map[ch] = [r, c, int(cols.max()) + 2]

need_uni = set()
added_latin = 0
# AI-generated questions and grading comments are unbounded: include the common
# CJK block and Chinese punctuation/symbols from Unifont so new output never
# turns into missing-glyph boxes. This adds ~21k glyphs (~8 MB of JSON).
FULL_RANGES = (
    (0x2000, 0x206F), (0x2100, 0x23FF), (0x2460, 0x24FF),
    (0x25A0, 0x26FF), (0x3000, 0x303F), (0x3200, 0x33FF),
    (0x4E00, 0x9FFF), (0xFE10, 0xFE6F), (0xFF00, 0xFFEF),
)
for lo, hi in FULL_RANGES:
    for cp in range(lo, hi + 1):
        ch = chr(cp)
        if ch not in existing and ch != " ":
            need_uni.add(ch)
full_requested = len(need_uni)
missing_required = set()
for ch in sorted(needed):
    if ch in existing or ch == " ":
        continue
    if ch in latin_map:
        fd["nonlatin"][ch] = latin_map[ch]
        added_latin += 1
    else:
        need_uni.add(ch)
        missing_required.add(ch)

# Also take every ASCII-adjacent bitmap glyph that the game atlas offers.
for ch, cell in latin_map.items():
    if ch not in fd["ascii"] and ch not in fd["nonlatin"]:
        fd["nonlatin"][ch] = cell

added_uni = 0
with zipfile.ZipFile(os.path.join(MC, "font", "unifont.zip")) as z:
    name = [n for n in z.namelist() if n.endswith(".hex") and "all_no_pua" in n][0]
    with z.open(name) as f:
        for rawline in f:
            s = rawline.decode("ascii").strip()
            if ":" not in s:
                continue
            cp, bits = s.split(":", 1)
            try:
                c = chr(int(cp, 16))
            except (ValueError, OverflowError):
                continue
            if c in need_uni:
                fd["unifont"][c] = bits
                need_uni.discard(c)
                added_uni += 1

with open(FONT_JS, "w", encoding="utf-8", newline="\n") as f:
    f.write("/* Glyph tables extracted from Minecraft Java Edition 1.21.10 assets. */\n")
    f.write("window.MC_FONT_DATA = " + json.dumps(fd, ensure_ascii=True, separators=(",", ":")) + ";\n")
missing_required &= need_uni
print("added latin", added_latin, "unifont", added_uni, "full-requested", full_requested,
      "missing-required", "".join(sorted(missing_required)), "full-unavailable", len(need_uni))
print("totals ascii", len(fd["ascii"]), "latin", len(fd["nonlatin"]), "unifont", len(fd["unifont"]))
