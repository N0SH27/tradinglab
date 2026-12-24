from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

root = Path(__file__).resolve().parent
before = root / "visual-language-before"
after = root / "visual-language-after"
out = after / "visual-language-comparison.png"

font_path = "/System/Library/Fonts/Hiragino Sans GB.ttc"
title_font = ImageFont.truetype(font_path, 25)
label_font = ImageFont.truetype(font_path, 20)
small_font = ImageFont.truetype(font_path, 16)

canvas = Image.new("RGB", (1800, 830), "#f7f7f4")
draw = ImageDraw.Draw(canvas)
draw.text((48, 32), "原界面", font=title_font, fill="#65655f")
draw.text((930, 32), "本轮 · 只替换记号，不改结构", font=title_font, fill="#252522")
draw.text((48, 92), "NOW · 方格", font=label_font, fill="#353532")
draw.text((930, 92), "NOW · 句读墨点", font=label_font, fill="#353532")
draw.text((48, 525), "WHAT CHANGED · 原箭头", font=label_font, fill="#353532")
draw.text((930, 525), "WHAT CHANGED · 修正笔迹", font=label_font, fill="#353532")


def paste_crop(source, box, x, y, width):
    image = Image.open(source).convert("RGB").crop(box)
    height = round(image.height * width / image.width)
    image = image.resize((width, height), Image.Resampling.LANCZOS)
    canvas.paste(image, (x, y))


for source, x in ((before, 48), (after, 930)):
    paste_crop(source / "now-desktop.png", (255, 145, 1035, 495), x, 135, 820)
    paste_crop(source / "changes-desktop.png", (245, 170, 1165, 322), x, 575, 820)

draw.text((48, 790), "观察密度、待验证状态与所有数据保持不变", font=small_font, fill="#777770")
draw.text((930, 790), "寒梅、川·标点、印章、阴阳与洞箫保持原样", font=small_font, fill="#777770")
canvas.save(out, optimize=True)
print(out)
