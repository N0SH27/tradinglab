import os
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent / os.environ.get("AUDIT_DIR", "original-pages-audit")
ROUTES = [
    "manifesto", "system", "thesis", "map", "cycle", "dimensions",
    "essays", "wuwei", "framework", "method", "journal", "research",
    "thesis-detail", "essay-detail", "report-1", "report-7", "report-8",
]


def font(size: int):
    try:
        return ImageFont.truetype("DejaVuSans.ttf", size)
    except OSError:
        return ImageFont.load_default()


def make_sheet(mode: str, columns: int, thumb_size: tuple[int, int], output: str):
    label_height = 34
    margin = 18
    cell_width = thumb_size[0] + margin * 2
    cell_height = thumb_size[1] + label_height + margin * 2
    rows = (len(ROUTES) + columns - 1) // columns
    sheet = Image.new("RGB", (cell_width * columns, cell_height * rows), "#f4f3ef")
    draw = ImageDraw.Draw(sheet)
    label_font = font(18)
    for index, route in enumerate(ROUTES):
        source = ROOT / f"{route}-{mode}-fold.png"
        image = Image.open(source).convert("RGB")
        image.thumbnail(thumb_size, Image.Resampling.LANCZOS)
        col = index % columns
        row = index // columns
        x = col * cell_width + margin
        y = row * cell_height + margin
        draw.text((x, y), f"{index + 1:02d}  {route}", fill="#252525", font=label_font)
        y += label_height
        sheet.paste(image, (x, y))
        draw.rectangle((x - 1, y - 1, x + image.width, y + image.height), outline="#d0cec8", width=1)
    sheet.save(ROOT / output, quality=90, optimize=True)


make_sheet("desktop", columns=3, thumb_size=(432, 300), output="desktop-folds-sheet.jpg")
make_sheet("mobile", columns=6, thumb_size=(188, 406), output="mobile-folds-sheet.jpg")
