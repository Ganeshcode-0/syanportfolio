import os
import subprocess
from PIL import Image, ImageDraw

VIDEOS_DIR = os.path.abspath("public/videos")
POSTERS_DIR = os.path.abspath("public/posters")
TMP_DIR = os.path.abspath("scripts/tmp_frames")

os.makedirs(VIDEOS_DIR, exist_ok=True)
os.makedirs(POSTERS_DIR, exist_ok=True)
os.makedirs(TMP_DIR, exist_ok=True)

def create_card_image(width, height, category_title, subtitle, filename):
    img = Image.new("RGBA", (width, height), (5, 12, 9, 255))
    draw = ImageDraw.Draw(img)

    # Ambient deep radial emerald glow
    cx, cy = width // 2, height // 2
    max_r = int(min(width, height) * 0.55)
    for r in range(max_r, 0, -6):
        alpha = int(35 * (1 - r / max_r))
        draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(16, 185, 129, alpha))

    # Subtle inner gradient vignette
    for r in range(max_r // 2, 0, -4):
        alpha = int(45 * (1 - r / (max_r // 2)))
        draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(74, 222, 128, alpha))

    # Clean, subtle center title & subtitle (NO pills, NO fake buttons, NO fake channel badges)
    draw.text((cx - len(category_title) * 9, cy - 20), category_title, fill=(240, 253, 244, 220))
    draw.text((cx - len(subtitle) * 5, cy + 20), subtitle, fill=(134, 239, 172, 180))

    png_path = os.path.join(TMP_DIR, filename)
    img.convert("RGB").save(png_path, "PNG")
    return png_path

items = [
    {
        "name": "intro-showreel",
        "w": 1280, "h": 720,
        "title": "SHOWCASE REEL",
        "sub": "CINEMATIC 16:9 MASTER EDIT",
    },
    {
        "name": "head-talking",
        "w": 720, "h": 1280,
        "title": "HEAD TALKING REEL",
        "sub": "VERTICAL CREATOR EDIT",
    },
    {
        "name": "motion-graphics",
        "w": 1280, "h": 720,
        "title": "MOTION GRAPHICS",
        "sub": "DYNAMIC VISUAL SHOWCASE",
    },
    {
        "name": "real-estate",
        "w": 720, "h": 1280,
        "title": "REAL ESTATE TOUR",
        "sub": "CINEMATIC PROPERTY WALKTHROUGH",
    },
    {
        "name": "saas-animations",
        "w": 1280, "h": 720,
        "title": "SAAS ANIMATIONS",
        "sub": "PRODUCT FEATURE SHOWCASE",
    }
]

for it in items:
    png = create_card_image(it["w"], it["h"], it["title"], it["sub"], f"{it['name']}.png")
    poster = os.path.join(POSTERS_DIR, f"{it['name']}.jpg")
    video = os.path.join(VIDEOS_DIR, f"{it['name']}.mp4")

    # Save as high quality JPG poster
    img = Image.open(png)
    img.save(poster, "JPEG", quality=95)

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
    print(f"Generated clean media: {video} & {poster}")
