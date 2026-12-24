from pathlib import Path
import base64

ROOT = Path(__file__).resolve().parent
ASSETS = ROOT / "assets"


def data_uri(name: str, mime: str) -> str:
    encoded = base64.b64encode((ASSETS / name).read_bytes()).decode("ascii")
    return f"data:{mime};base64,{encoded}"


replacements = {
    "{{LOCKUP}}": data_uri("brand-lockup-paper.svg", "image/svg+xml"),
    "{{LOCKUP_INK}}": data_uri("brand-lockup-ink.svg", "image/svg+xml"),
    "{{RIVER}}": data_uri("river-mark-ink.svg", "image/svg+xml"),
    "{{RIVER_PAPER}}": data_uri("river-mark-paper.svg", "image/svg+xml"),
    "{{SEAL}}": data_uri("hsn-seal-cinnabar.svg", "image/svg+xml"),
    "{{SEAL_PAPER}}": data_uri("hsn-seal-paper.svg", "image/svg+xml"),
    "{{MASHANZHEN}}": data_uri("mashanzheng-subset.ttf", "font/ttf"),
}

for template in ROOT.glob("*.template.html"):
    output = template.read_text(encoding="utf-8")
    for token, value in replacements.items():
        output = output.replace(token, value)
    target = ROOT / template.name.replace(".template.html", ".html")
    target.write_text(output, encoding="utf-8")
    print(target.name)
