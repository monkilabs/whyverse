"""Draws the wordmark as one shape, for where it is as wide as the page: the end of every page.

    pip install fonttools && python3 scripts/make-word.py

It isn't text there, because Safari on an iPhone stretches a text to a width by moving some of its letters apart.
Writes packages/story/src/word.json, where the pages take it from.
"""

import json
from pathlib import Path

from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

ROOT = Path(__file__).parent.parent
FONTS = ROOT / "node_modules/@fontsource/spectral/files"
OUT = ROOT / "packages/story/src/word.json"
SIZE = 100  # The type is this high in the units of the shape.


def kerning(font):
    """What the font adds between two letters."""
    pairs = {}
    if "GPOS" not in font:
        return pairs
    table = font["GPOS"].table
    wanted = {i for f in table.FeatureList.FeatureRecord if f.FeatureTag == "kern" for i in f.Feature.LookupListIndex}
    for index in sorted(wanted):
        for sub in table.LookupList.Lookup[index].SubTable:
            sub = getattr(sub, "ExtSubTable", sub)
            if sub.LookupType != 2:
                continue
            for at, left in enumerate(sub.Coverage.glyphs):
                if sub.Format == 1:
                    for record in sub.PairSet[at].PairValueRecord:
                        pairs.setdefault((left, record.SecondGlyph), getattr(record.Value1, "XAdvance", 0) or 0)
                else:
                    row = sub.Class1Record[sub.ClassDef1.classDefs.get(left, 0)].Class2Record
                    for right in font.getGlyphOrder():
                        value = row[sub.ClassDef2.classDefs.get(right, 0)].Value1
                        pairs.setdefault((left, right), getattr(value, "XAdvance", 0) or 0)
    return pairs


x = 0
shapes, boxes = [], []
for style, letters in (("italic", "Why"), ("normal", "verse")):
    font = TTFont(FONTS / f"spectral-latin-200-{style}.woff")
    scale = SIZE / font["head"].unitsPerEm
    glyphs, names, kern = font.getGlyphSet(), font.getBestCmap(), kerning(font)
    last = None
    for letter in letters:
        name = names[ord(letter)]
        x += kern.get((last, name), 0) * scale
        turn = (scale, 0, 0, -scale, x, 0)
        shape, box = SVGPathPen(glyphs, ntos=lambda n: f"{round(n, 2):g}"), BoundsPen(glyphs)
        glyphs[name].draw(TransformPen(shape, turn))
        glyphs[name].draw(TransformPen(box, turn))
        shapes.append(shape.getCommands())
        boxes.append(box.bounds)
        x += glyphs[name].width * scale
        last = name

left, top = min(b[0] for b in boxes), min(b[1] for b in boxes)
right, bottom = max(b[2] for b in boxes), max(b[3] for b in boxes)
# Exactly around the ink, so that the word begins and ends with the lines of the page.
word = {"box": " ".join(f"{round(n, 2):g}" for n in (left, top, right - left, bottom - top)), "shape": "".join(shapes)}
OUT.write_text(json.dumps(word, indent=2) + "\n", encoding="utf-8")
