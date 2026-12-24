from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[4]
SOURCE = ROOT / "public" / "ink" / "plum-sparse.png"
OUTPUT_DIR = ROOT / "00_PROJECT" / "V3_REDESIGN" / "page-narratives" / "audit" / "global-ink"
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

image = Image.open(SOURCE).convert("RGBA")
base = image.crop((316, 232, 450, 370))
base.save(OUTPUT_DIR / "bloom-candidate-a.png")


def isolated_flower(include_stamens: bool) -> Image.Image:
    pixels = np.asarray(base).astype(np.float32)
    red, green, blue, alpha = np.moveaxis(pixels, -1, 0)
    yy, xx = np.mgrid[0:base.height, 0:base.width]

    # 红色花瓣独立于黑色枝干；花心及右侧花蕊按原图位置保留。
    redness = red - (green + blue) / 2
    petal = np.clip((redness - 2) / 18, 0, 1) * np.clip((red - 45) / 45, 0, 1)
    center = (((xx - 62) / 18) ** 2 + ((yy - 75) / 15) ** 2) <= 1
    stamens = (xx >= 59) & (xx <= 132) & (yy >= 24) & (yy <= 80)
    keep = np.maximum(petal, center.astype(np.float32))
    if include_stamens:
        keep = np.maximum(keep, stamens.astype(np.float32))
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
    return canvas


candidates = [
    ("A / 原裁切", base),
    ("D / 花瓣花蕊", isolated_flower(True)),
    ("E / 极简花心", isolated_flower(False)),
]
candidates[1][1].save(OUTPUT_DIR / "bloom-candidate-d.png", optimize=True)
candidates[2][1].save(OUTPUT_DIR / "bloom-candidate-e.png", optimize=True)

sheet = Image.new("RGB", (768, 288), "#f7f6f1")
draw = ImageDraw.Draw(sheet)
for index, (label, flower) in enumerate(candidates):
    preview = flower.resize((220, 220), Image.Resampling.LANCZOS)
    tile = Image.new("RGBA", (240, 240), (247, 246, 241, 255))
    tile.paste(preview, ((240 - preview.width) // 2, (240 - preview.height) // 2), preview)
    x = index * 256 + 8
    sheet.paste(tile.convert("RGB"), (x, 36))
    draw.text((x + 8, 10), label, fill="#292929")
sheet.save(OUTPUT_DIR / "bloom-crop-refined.png", optimize=True)
print(OUTPUT_DIR / "bloom-crop-refined.png")
