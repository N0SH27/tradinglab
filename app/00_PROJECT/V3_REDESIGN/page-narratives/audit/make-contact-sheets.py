from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent / 'prototype-validation'
PAPER = '#fafaf9'
INK = '#0a0a0a'
MUTED = '#777777'
try:
    FONT = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf', 20)
except OSError:
    FONT = ImageFont.load_default()


def sheet(names, output, columns, thumb_width):
    images = []
    for name in names:
        image = Image.open(ROOT / f'{name}.jpg').convert('RGB')
        height = round(image.height * thumb_width / image.width)
        images.append((name, image.resize((thumb_width, height), Image.Resampling.LANCZOS)))
    rows = (len(images) + columns - 1) // columns
    label_height = 42
    gap = 16
    row_heights = []
    for row in range(rows):
        group = images[row * columns:(row + 1) * columns]
        row_heights.append(max(image.height for _, image in group) + label_height)
    width = gap + columns * (thumb_width + gap)
    height = gap + sum(row_heights) + rows * gap
    canvas = Image.new('RGB', (width, height), PAPER)
    draw = ImageDraw.Draw(canvas)
    y = gap
    for row in range(rows):
        group = images[row * columns:(row + 1) * columns]
        for column, (name, image) in enumerate(group):
            x = gap + column * (thumb_width + gap)
            draw.text((x, y + 7), name, font=FONT, fill=INK)
            canvas.paste(image, (x, y + label_height))
        y += row_heights[row] + gap
    canvas.save(ROOT / f'{output}.jpg', quality=86, optimize=True)
    print(f'{output}.jpg\t{canvas.width}x{canvas.height}\t{(ROOT / f"{output}.jpg").stat().st_size} bytes')


page_names = ['home', 'world', 'research', 'thesis', 'system', 'journal', 'ledger', 'wuwei']
sheet([f'{name}-desktop' for name in page_names], 'overview-desktop', 4, 320)
sheet([f'{name}-mobile' for name in page_names[:4]], 'overview-mobile-a', 4, 210)
sheet([f'{name}-mobile' for name in page_names[4:]], 'overview-mobile-b', 4, 210)
for name in ['research', 'thesis', 'system']:
    sequence = sorted(ROOT.glob(f'{name}-sequence-*.jpg'))
    sheet([item.stem for item in sequence], f'{name}-scroll-sequence', 2, 560)
