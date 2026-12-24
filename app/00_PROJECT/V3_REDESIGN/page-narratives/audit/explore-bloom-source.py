from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[4]
SOURCE = ROOT / "public" / "ink" / "plum-bloom.png"
OUTPUT = ROOT / "00_PROJECT" / "V3_REDESIGN" / "page-narratives" / "audit" / "global-ink" / "bloom-source-candidates.png"
image = Image.open(SOURCE).convert("RGBA")
candidates = [
    ("F", (365, 390, 535, 565)),
    ("G", (480, 240, 650, 420)),
    ("H", (690, 635, 850, 800)),
    ("I", (690, 120, 860, 290)),
]
sheet = Image.new("RGB", (1024, 288), "#f7f6f1")
draw = ImageDraw.Draw(sheet)
for index, (label, box) in enumerate(candidates):
    flower = image.crop(box)
    preview = flower.resize((220, 220), Image.Resampling.LANCZOS)
    tile = Image.new("RGBA", (240, 240), (247, 246, 241, 255))
    tile.paste(preview, ((240 - preview.width) // 2, (240 - preview.height) // 2), preview)
    x = index * 256 + 8
    sheet.paste(tile.convert("RGB"), (x, 36))
    draw.text((x + 8, 10), label, fill="#292929")
sheet.save(OUTPUT, optimize=True)
print(OUTPUT)
