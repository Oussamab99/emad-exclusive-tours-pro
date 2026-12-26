#!/usr/bin/env python3
"""Prepare the new About Us photo (owner + guest at a waterfall).
Resize for web (max 1000px wide = 2x retina of the ~480px render slot),
gentle polish, progressive JPEG."""
from PIL import Image, ImageEnhance, ImageFilter

SRC = "/home/z/my-project/upload/New One.jpeg"
OUT = "/home/z/my-project/emad-exclusive-tours-pro/assets/img/about-emad.jpg"

im = Image.open(SRC).convert("RGB")
# 1200x1600 -> 1000x1333 (3:4 kept; container crops to 4:4.6 via object-fit)
im = im.resize((1000, round(im.height * 1000 / im.width)), Image.LANCZOS)
im = ImageEnhance.Sharpness(im).enhance(1.12)
im = ImageEnhance.Color(im).enhance(1.06)
im.save(OUT, "JPEG", quality=87, optimize=True, progressive=True)
import os
print("saved", im.size, os.path.getsize(OUT) // 1024, "KB")
