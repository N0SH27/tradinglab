from collections import deque
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[4]
SOURCE = ROOT / "public" / "ink" / "plum-bloom.png"
OUTPUT = ROOT / "00_PROJECT" / "V3_REDESIGN" / "page-narratives" / "assets" / "cursor-plum-bloom.png"

# 从首页“阳 · 盛放”原图截取一段完整细枝，保留花、花苞、花蕊与水墨枝干。
branch = Image.open(SOURCE).convert("RGBA").crop((595, 55, 850, 285))
# 左下角是另一朵花的孤立残片，不属于这枝，直接移除。
ImageDraw.Draw(branch).rectangle((0, 150, 28, 230), fill=(0, 0, 0, 0))

# 清除右下角不与主枝相连的细小残枝，保留面积足够的花瓣与花苞。
pixels = np.array(branch)
visible = pixels[..., 3] > 18
seen = np.zeros(visible.shape, dtype=bool)
height, width = visible.shape
for start_y, start_x in np.argwhere(visible):
    if seen[start_y, start_x]:
        continue
    component = []
    queue = deque([(int(start_y), int(start_x))])
    seen[start_y, start_x] = True
    while queue:
        y, x = queue.popleft()
        component.append((y, x))
        for next_y, next_x in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
            if 0 <= next_y < height and 0 <= next_x < width and visible[next_y, next_x] and not seen[next_y, next_x]:
                seen[next_y, next_x] = True
                queue.append((next_y, next_x))
    if len(component) < 80:
        mean_x = sum(x for _, x in component) / len(component)
        mean_y = sum(y for y, _ in component) / len(component)
        if mean_x > width * 0.68 and mean_y > height * 0.68:
            for y, x in component:
                pixels[y, x] = (0, 0, 0, 0)

# 保留主花原有色彩，仅提升已有细节；透明度过渡集中在最右下的枝尾。
y_grid, x_grid = np.mgrid[0:height, 0:width]
diagonal = (x_grid / (width - 1) + y_grid / (height - 1)) / 2
alpha_weight = 1.12 - 0.12 * diagonal
terminal_fade = 1 - 0.45 * np.clip((diagonal - 0.78) / 0.22, 0, 1)
pixels[..., 3] = np.clip(pixels[..., 3].astype(float) * alpha_weight * terminal_fade, 0, 255).astype(np.uint8)
branch = Image.fromarray(pixels, "RGBA")

# 主体仅顺时针旋转 5°，不重新拼合花枝。
branch = branch.rotate(-5, resample=Image.Resampling.BICUBIC, expand=True)
bounds = branch.getchannel("A").point(lambda value: 255 if value > 12 else 0).getbbox()
if bounds is None:
    raise RuntimeError("梅枝素材裁切后没有可见像素")
branch = branch.crop(bounds)
branch.thumbnail((116, 116), Image.Resampling.LANCZOS)
canvas = Image.new("RGBA", (128, 128), (0, 0, 0, 0))
canvas.paste(branch, ((128 - branch.width) // 2 - 1, (128 - branch.height) // 2 - 1), branch)
canvas.save(OUTPUT, optimize=True)
print(f"saved {OUTPUT} ({OUTPUT.stat().st_size} bytes)")
