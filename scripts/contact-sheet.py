#!/usr/bin/env python3
"""Build a contact sheet of the cropped transport images for visual QA."""
from PIL import Image
import os

OUT = "/home/z/my-project/emad-exclusive-tours-pro/assets/img/transport"
names = ["transport-fleet.jpg", "transport-sunset.jpg", "transport-interior.jpg",
         "transport-rear.jpg", "transport-cockpit.jpg"]
thumbs = []
for n in names:
    im = Image.open(os.path.join(OUT, n))
    im.thumbnail((300, 420))
    thumbs.append(im)

w = sum(t.width for t in thumbs) + 8 * (len(thumbs) + 1)
h = max(t.height for t in thumbs) + 16
sheet = Image.new("RGB", (w, h), (240, 240, 240))
x = 8
for t in thumbs:
    sheet.paste(t, (x, 8))
    x += t.width + 8
sheet.save("/tmp/render/contact-sheet.jpg", "JPEG", quality=85)
print("sheet:", sheet.size)
