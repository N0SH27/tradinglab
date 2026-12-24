from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[4]
SOURCE = ROOT / "public" / "ink" / "plum-bloom.png"
OUTPUT_DIR = ROOT / "00_PROJECT" / "V3_REDESIGN" / "page-narratives" / "audit" / "global-ink"
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

base = Image.open(SOURCE).convert("RGBA").crop((398, 425, 492, 521))
pixels = np.asarray(base).astype(np.float32)
red, green, blue, alpha = np.moveaxis(pixels, -1, 0)
yy, xx = np.mgrid[0:base.height, 0:base.width]

# 只保留中央五瓣花：花瓣靠颜色分离，花心保留原始水墨细节。
redness = red - (green + blue) / 2
petal = np.clip((redness - 12) / 22, 0, 1) * np.clip((red - 45) / 45, 0, 1)
core_radius = np.sqrt(((xx - 45) / 27) ** 2 + ((yy - 48) / 25) ** 2)
core = np.clip((1.03 - core_radius) / 0.12, 0, 1)
boundary_image = Image.new("L", base.size, 0)
boundary_draw = ImageDraw.Draw(boundary_image)
boundary_draw.polygon([
    (47, 18), (58, 20), (67, 27), (80, 30), (84, 45),
    (76, 58), (76, 72), (63, 88), (48, 91), (38, 82),
    (28, 80), (20, 72), (18, 60), (22, 46), (24, 35),
    (29, 32), (38, 24),
], fill=255)
boundary = np.asarray(boundary_image.filter(ImageFilter.GaussianBlur(0.65))).astype(np.float32) / 255
keep = boundary
mask = Image.fromarray(np.uint8(np.clip(keep, 0, 1) * 255), "L").filter(ImageFilter.GaussianBlur(0.45))
cleaned = base.copy()
cleaned.putalpha(Image.fromarray(np.uint8((np.asarray(mask).astype(np.float32) / 255) * alpha), "L"))
bounds = cleaned.getchannel("A").point(lambda value: 255 if value > 8 else 0).getbbox()
if bounds is None:
    raise RuntimeError("单花清理后没有可见像素")
cleaned = cleaned.crop(bounds)
cleaned.thumbnail((112, 112), Image.Resampling.LANCZOS)
canvas = Image.new("RGBA", (128, 128), (0, 0, 0, 0))
canvas.paste(cleaned, ((128 - cleaned.width) // 2, (128 - cleaned.height) // 2), cleaned)
canvas.save(OUTPUT_DIR / "front-bloom-clean.png", optimize=True)

old = Image.open(ROOT / "00_PROJECT" / "V3_REDESIGN" / "page-narratives" / "assets" / "cursor-plum-bloom.png").convert("RGBA")
sheet = Image.new("RGB", (512, 288), "#f7f6f1")
draw = ImageDraw.Draw(sheet)
for index, (label, flower) in enumerate((("原素材", old), ("修正", canvas))):
    preview = flower.resize((220, 220), Image.Resampling.LANCZOS)
    tile = Image.new("RGBA", (240, 240), (247, 246, 241, 255))
    tile.paste(preview, ((240 - preview.width) // 2, (240 - preview.height) // 2), preview)
    x = index * 256 + 8
    sheet.paste(tile.convert("RGB"), (x, 36))
    draw.text((x + 8, 10), label, fill="#292929")
sheet.save(OUTPUT_DIR / "front-bloom-comparison.png", optimize=True)
print(OUTPUT_DIR / "front-bloom-comparison.png")
