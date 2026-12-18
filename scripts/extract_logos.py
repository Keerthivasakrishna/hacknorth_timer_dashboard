"""Extract all 7 organizer and sponsor emblems from the attached HackNorth banner."""
from pathlib import Path
from PIL import Image

BANNER_PATH = Path(
    r"C:\Users\keert\.gemini\antigravity\brain\86fe11df-61a1-42fa-87df-4c7d22acbcaf\.user_uploaded\media_1797446784782_8e2fd6df.jpg"
)
OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "logos"

# Crop boxes for (1685, 422) banner: (left, top, right, bottom)
CROPS = {
    "sscs.png": (50, 20, 565, 210),
    "vit.png": (625, 15, 1085, 220),
    "ai-club.png": (1185, 20, 1625, 210),
    "ssojet.png": (75, 290, 385, 405),
    "devfolio.png": (420, 290, 760, 405),
    "codecrafters.png": (790, 290, 1255, 405),
    "adaption.png": (1275, 290, 1615, 405),
}


def remove_dark_background(img: Image.Image, bg_rgb: tuple[int, int, int]) -> Image.Image:
    """Convert dark green banner background to transparent with smooth alpha ramp."""
    rgba = img.convert("RGBA")
    pixels = rgba.load()
    w, h = rgba.size
    br, bg, bb = bg_rgb

    for y in range(h):
        for x in range(w):
            r, g, b, _ = pixels[x, y]
            dist = ((r - br) ** 2 + (g - bg) ** 2 + (b - bb) ** 2) ** 0.5
            if dist < 24:
                alpha = 0
            elif dist < 58:
                alpha = int(((dist - 24) / 34) * 255)
            else:
                alpha = 255
            pixels[x, y] = (r, g, b, alpha)

    bbox = rgba.getbbox()
    if bbox:
        pad = 4
        left = max(0, bbox[0] - pad)
        top = max(0, bbox[1] - pad)
        right = min(w, bbox[2] + pad)
        bottom = min(h, bbox[3] + pad)
        rgba = rgba.crop((left, top, right, bottom))
    return rgba


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    banner = Image.open(BANNER_PATH).convert("RGB")
    bg_rgb = banner.getpixel((15, 15))
    print(f"Banner size: {banner.size}, sampled bg: {bg_rgb}")

    for filename, box in CROPS.items():
        cropped = banner.crop(box)
        cleaned = remove_dark_background(cropped, bg_rgb)
        out_path = OUT_DIR / filename
        cleaned.save(out_path, "PNG")
        print(f"Saved {out_path} ({cleaned.size[0]}x{cleaned.size[1]})")


if __name__ == "__main__":
    main()
