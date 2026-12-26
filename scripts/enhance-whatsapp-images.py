#!/usr/bin/env python3
"""Crop phone-UI chrome off WhatsApp status screenshots, enhance the photo to
HD (2x upscale, brightness/contrast/color/sharpen) and save into the transport
asset folder for the website gallery."""
import os
from PIL import Image, ImageEnhance, ImageFilter

SRC = "/home/z/my-project/upload"
OUT = "/home/z/my-project/emad-exclusive-tours-pro/assets/img/transport"

# upload filename -> clean asset name
FILES = {
    "WhatsApp Image 2026-12-26 at 6.36.07 PM.jpeg": "transport-fleet.jpg",
    "WhatsApp Image 2026-12-26 at 6.36.07 PM (3).jpeg": "transport-sunset.jpg",
    "WhatsApp Image 2026-12-26 at 6.36.07 PM (1).jpeg": "transport-interior.jpg",
    "WhatsApp Image 2026-12-26 at 6.36.07 PM (2).jpeg": "transport-rear.jpg",
    "WhatsApp Image 2026-12-26 at 6.36.08 PM.jpeg": "transport-cockpit.jpg",
}

def photo_bounds(im):
    """Find the largest contiguous block of rows that are not near-black UI."""
    g = im.convert("L")
    w, h = g.size
    px = g.load()
    step = 4  # sample every 4th column for speed
    means = []
    for y in range(h):
        s = 0
        n = 0
        for x in range(0, w, step):
            s += px[x, y]
            n += 1
        means.append(s / n)
    # rows above threshold are "content"; pure-black UI rows are below
    thr = 18
    blocks = []
    start = None
    for y, m in enumerate(means):
        if m > thr and start is None:
            start = y
        elif m <= thr and start is not None:
            blocks.append((start, y))
            start = None
    if start is not None:
        blocks.append((start, h))
    # largest block = the photo
    best = max(blocks, key=lambda b: b[1] - b[0])
    return best

for src_name, out_name in FILES.items():
    im = Image.open(os.path.join(SRC, src_name)).convert("RGB")
    top, bot = photo_bounds(im)
    # small inset to avoid edge bleed from the UI border
    top += 2
    bot -= 2
    im = im.crop((0, top, im.width, bot))
    # 2x upscale for HD display, then polish
    im = im.resize((im.width * 2, im.height * 2), Image.LANCZOS)
    im = ImageEnhance.Brightness(im).enhance(1.18)
    im = ImageEnhance.Contrast(im).enhance(1.12)
    im = ImageEnhance.Color(im).enhance(1.15)
    im = im.filter(ImageFilter.UnsharpMask(radius=2, percent=120, threshold=3))
    path = os.path.join(OUT, out_name)
    im.save(path, "JPEG", quality=88, optimize=True, progressive=True)
    kb = os.path.getsize(path) // 1024
    print(f"{out_name:26s} crop y[{top}..{bot}] -> {im.size[0]}x{im.size[1]} {kb}KB")

print("done")
