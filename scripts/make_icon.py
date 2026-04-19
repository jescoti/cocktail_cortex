"""Generate app icons: gold serif C on dark background."""
from PIL import Image, ImageDraw, ImageFont
import os

OUT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "public"))

BG = (10, 10, 10)
GOLD = (212, 180, 92)  # warm gold, slightly deeper than the lemon line color

# Candidate serif fonts on macOS, in order of preference.
FONT_CANDIDATES = [
    "/System/Library/Fonts/Supplemental/Didot.ttc",
    "/Library/Fonts/Georgia.ttf",
    "/System/Library/Fonts/NewYork.ttf",
    "/System/Library/Fonts/Supplemental/Times New Roman.ttf",
    "/System/Library/Fonts/Supplemental/Baskerville.ttc",
]


def find_font(size: int) -> ImageFont.FreeTypeFont:
    for path in FONT_CANDIDATES:
        if os.path.exists(path):
            try:
                return ImageFont.truetype(path, size)
            except Exception:
                continue
    return ImageFont.load_default()


def draw_icon(size: int) -> Image.Image:
    S = 4  # supersample
    W = size * S
    img = Image.new("RGB", (W, W), BG)
    d = ImageDraw.Draw(img)

    # Size the C to fill most of the square
    font = find_font(int(W * 0.82))
    text = "C"
    bbox = d.textbbox((0, 0), text, font=font)
    tw = bbox[2] - bbox[0]
    th = bbox[3] - bbox[1]
    # textbbox includes some offset — account for it so glyph is centered
    x = (W - tw) // 2 - bbox[0]
    y = (W - th) // 2 - bbox[1]
    d.text((x, y), text, fill=GOLD, font=font)

    return img.resize((size, size), Image.LANCZOS)


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    for sz in (180, 192, 512):
        im = draw_icon(sz)
        im.save(os.path.join(OUT_DIR, f"icon-{sz}.png"), "PNG", optimize=True)
        print(f"  wrote public/icon-{sz}.png")
    draw_icon(32).save(os.path.join(OUT_DIR, "favicon.png"), "PNG", optimize=True)
    print("  wrote public/favicon.png")


if __name__ == "__main__":
    main()
