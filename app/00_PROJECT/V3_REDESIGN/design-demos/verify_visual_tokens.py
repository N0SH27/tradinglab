from dataclasses import dataclass

COLORS = {
    "paper": "#FAFAF9",
    "ink": "#0A0A0A",
    "ink-2": "#404040",
    "ink-3": "#757573",
    "line": "#E5E5E2",
    "cinnabar": "#C0392B",
    "water": "#3D5A6C",
    "water-deep": "#16242D",
    "water-mist": "#EDF1F3",
    "ivory": "#F3F0E9",
}


def rgb(hex_color: str) -> tuple[int, int, int]:
    value = hex_color.lstrip("#")
    return tuple(int(value[i : i + 2], 16) for i in (0, 2, 4))


def channel(value: int) -> float:
    srgb = value / 255
    return srgb / 12.92 if srgb <= 0.04045 else ((srgb + 0.055) / 1.055) ** 2.4


def luminance(hex_color: str) -> float:
    r, g, b = (channel(v) for v in rgb(hex_color))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contrast(a: str, b: str) -> float:
    high, low = sorted((luminance(a), luminance(b)), reverse=True)
    return (high + 0.05) / (low + 0.05)


@dataclass(frozen=True)
class Check:
    foreground: str
    background: str
    usage: str
    minimum: float | None = 4.5


CHECKS = [
    Check("ink", "paper", "正文／标题"),
    Check("ink-2", "paper", "次要正文／标签"),
    Check("ink-3", "paper", "三级灰：不得用于普通正文"),
    Check("cinnabar", "paper", "作者落款／有限状态"),
    Check("water", "paper", "关系文字"),
    Check("water", "paper", "键盘焦点／有信息图形", 3.0),
    Check("paper", "ink", "反白文字"),
    Check("paper", "ink-2", "二级灰底反白"),
    Check("paper", "cinnabar", "朱砂底白文"),
    Check("paper", "water", "水蓝底白文"),
    Check("paper", "water-deep", "深水蓝底白文"),
    Check("ink", "ivory", "暖灰底正文"),
    Check("ink-2", "ivory", "暖灰底次要文字"),
    Check("ink", "water-mist", "水雾底正文"),
    Check("ink-2", "water-mist", "水雾底次要文字"),
    Check("water", "water-mist", "水雾底关系文字"),
    Check("cinnabar", "ivory", "暖灰底作者落款"),
    Check("line", "paper", "装饰分隔线，不承载信息", None),
]


def markdown_checks() -> str:
    lines = ["| 前景／背景 | 对比度 | 用途与判定 |", "|---|---:|---|"]
    for item in CHECKS:
        ratio = contrast(COLORS[item.foreground], COLORS[item.background])
        if item.minimum is None:
            verdict = item.usage
        else:
            verdict = f"{'PASS' if ratio >= item.minimum else 'RESTRICT'} · {item.usage}（门槛 {item.minimum:g}:1）"
        lines.append(f"| {item.foreground} `{COLORS[item.foreground]}` / {item.background} `{COLORS[item.background]}` | **{ratio:.2f}:1** | {verdict} |")
    return "\n".join(lines)


def grid(width: int, outer: int, margin: int, columns: int, gutter: int) -> tuple[float, float]:
    inner = min(width, outer) - 2 * margin
    track = (inner - (columns - 1) * gutter) / columns
    return inner, track


if __name__ == "__main__":
    print("CONTRAST")
    print(markdown_checks())
    print("\nGRID")
    for args in [
        (375, 1400, 20, 4, 16),
        (768, 1400, 40, 8, 20),
        (1024, 1400, 40, 12, 20),
        (1280, 1400, 64, 12, 20),
        (1440, 1400, 64, 12, 20),
    ]:
        inner, track = grid(*args)
        print(f"viewport={args[0]} inner={inner:.2f} track={track:.2f} columns={args[3]} gutter={args[4]} margin={args[2]}")
