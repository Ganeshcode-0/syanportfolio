import os
import subprocess
from PIL import Image, ImageDraw, ImageFont

VIDEOS_DIR = os.path.abspath("public/videos")
POSTERS_DIR = os.path.abspath("public/posters")
TMP_DIR = os.path.abspath("scripts/tmp_frames")

os.makedirs(VIDEOS_DIR, exist_ok=True)
os.makedirs(POSTERS_DIR, exist_ok=True)
os.makedirs(TMP_DIR, exist_ok=True)

def create_card_image(width, height, category_title, subtitle, badge_text, aspect_label, filename):
    img = Image.new("RGBA", (width, height), (7, 16, 12, 255))
    draw = ImageDraw.Draw(img)

    # Ambient radial gradient
    cx, cy = width // 2, height // 2
    for r in range(min(width, height) // 2, 0, -8):
        alpha = int(45 * (1 - r / (min(width, height) / 2)))
        draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(16, 185, 129, alpha))

    # Outer border
    draw.rounded_rectangle([24, 24, width - 24, height - 24], radius=24, outline=(16, 185, 129, 120), width=3)
    draw.rounded_rectangle([32, 32, width - 32, height - 32], radius=18, outline=(74, 222, 128, 60), width=1)

    # Top pill
    draw.rounded_rectangle([50, 48, 260, 88], radius=20, fill=(0, 0, 0, 160), outline=(16, 185, 129, 180), width=2)
    draw.ellipse([64, 62, 74, 72], fill=(74, 222, 128, 255))
    draw.text((84, 57), f"SYAN // {aspect_label}", fill=(240, 253, 244, 255))

    # Center Badge
    draw.rounded_rectangle([cx - 140, cy - 110, cx + 140, cy - 70], radius=10, fill=(16, 185, 129, 45), outline=(74, 222, 128, 140), width=1)
    draw.text((cx - 100, cy - 98), badge_text, fill=(134, 239, 172, 255))

    # Main Title
    draw.text((cx - len(category_title) * 11, cy - 40), category_title, fill=(74, 222, 128, 255))

    # Subtitle
    draw.text((cx - len(subtitle) * 5, cy + 20), subtitle, fill=(248, 250, 252, 230))

    # Graphic bar lines
    bar_w = min(width - 120, 520)
    draw.rounded_rectangle([cx - bar_w // 2, cy + 70, cx + bar_w // 2, cy + 76], radius=3, fill=(16, 185, 129, 220))
    draw.rounded_rectangle([cx - bar_w // 4, cy + 86, cx + bar_w // 4, cy + 90], radius=2, fill=(74, 222, 128, 160))

    # Bottom watermark
    draw.text((50, height - 65), "SYAN EDITS PORTFOLIO", fill=(134, 239, 172, 160))
    draw.text((width - 180, height - 65), "4K • 60FPS • PREVIEW", fill=(148, 163, 184, 180))

    png_path = os.path.join(TMP_DIR, filename)
    img.convert("RGB").save(png_path, "PNG")
    return png_path

items = [
    {
        "name": "intro-showreel",
        "w": 1280, "h": 720,
        "title": "INTRO SHOWREEL",
        "sub": "HIGH RETENTION & DYNAMIC MOTION CUTS",
        "badge": "16:9 MASTER REEL",
        "aspect": "16:9"
    },
    {
        "name": "head-talking",
        "w": 720, "h": 1280,
        "title": "HEAD TALKING",
        "sub": "PUNCHY CUTS & KINETIC CAPTIONS",
        "badge": "01 // INSTAGRAM REEL",
        "aspect": "9:16"
    },
    {
        "name": "motion-graphics",
        "w": 1280, "h": 720,
        "title": "MOTION GRAPHICS",
        "sub": "3D TYPOGRAPHY & BRAND OPENERS",
        "badge": "02 // KINETIC SHOWCASE",
        "aspect": "16:9"
    },
    {
        "name": "real-estate",
        "w": 720, "h": 1280,
        "title": "REAL ESTATE",
        "sub": "LUXURY PROPERTY SWEEPS & STABILIZATION",
        "badge": "03 // ARCHITECTURE",
        "aspect": "9:16"
    },
    {
        "name": "saas-animations",
        "w": 1280, "h": 720,
        "title": "SAAS ANIMATIONS",
        "sub": "PRODUCT DEMOS & FEATURE BREAKDOWNS",
        "badge": "04 // UI EXPLAINER",
        "aspect": "16:9"
    }
]

for it in items:
    png = create_card_image(it["w"], it["h"], it["title"], it["sub"], it["badge"], it["aspect"], f"{it['name']}.png")
    poster = os.path.join(POSTERS_DIR, f"{it['name']}.jpg")
    video = os.path.join(VIDEOS_DIR, f"{it['name']}.mp4")

    # Save as high quality JPG poster
    img = Image.open(png)
    img.save(poster, "JPEG", quality=92)

    # Encode as clean 5-second looping mp4
    cmd = [
        "ffmpeg", "-y",
        "-loop", "1",
        "-i", png,
        "-c:v", "libx264",
        "-t", "5",
        "-pix_fmt", "yuv420p",
        "-r", "30",
        video
    ]
    subprocess.run(cmd, check=True)
    print(f"Generated: {video} & {poster}")

print("All green videos and posters generated successfully!")
