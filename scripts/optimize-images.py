#!/usr/bin/env python3
"""Optimize site images for web: resize to sane dimensions, recompress JPEG,
remove unused raw files, and point the transport gallery at the enhanced
HD images in assets/img/transport/."""
import os, re, shutil, sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)

# (path, max_long_side, jpeg_quality)
TARGETS = [
    ("heroImage/heroImage1.jpg", 1376, 82),
    ("heroImage/heroImageServices2.jpg", 1920, 80),
    ("AgafayPack/AgafayImage1.jpg", 1600, 82),
    ("AgafayPack/AgafayImage2.jpg", 1600, 82),
    ("AgafayPack/AgafayImage3.jpeg", 1376, 82),
]

def optimize(path, max_long, quality):
    im = Image.open(path)
    im = im.convert("RGB")
    w, h = im.size
    long_side = max(w, h)
    if long_side > max_long:
        scale = max_long / long_side
        im = im.resize((max(1, round(w * scale)), max(1, round(h * scale))),
                       Image.LANCZOS)
    before = os.path.getsize(path)
    tmp = path + ".opt"
    im.save(tmp, "JPEG", quality=quality, optimize=True, progressive=True)
    shutil.move(tmp, path)
    after = os.path.getsize(path)
    print(f"  {path}: {im.size} {before//1024}KB -> {after//1024}KB")

print("==> Deleting unused raw files ...")
for unused in ["heroImage/heroImage2.png", "AgafayPack/AgafayImage4.jpeg"]:
    if os.path.exists(unused):
        os.remove(unused)
        print(f"  removed {unused}")

print("==> Optimizing hero / package images ...")
for t in TARGETS:
    optimize(*t)

print("==> Optimizing destination + city images ...")
for sub in ["destinations", "ville/Marrakech", "ville/Chefchaouen"]:
    for f in sorted(os.listdir(sub)):
        p = os.path.join(sub, f)
        if not os.path.isfile(p):
            continue
        optimize(p, 1600, 80)

print("==> Rewriting transport gallery to enhanced images ...")
CAR_MAP = {
    "cars/airportImage.png": "assets/img/transport/transport-airport.jpg",
    "cars/privateDriverImage.png": "assets/img/transport/transport-driver.jpg",
    "cars/car8.png": "assets/img/transport/transport-vehicles.jpg",
    "cars/intercityImage.png": "assets/img/transport/transport-intercity.jpg",
    "cars/privateTransportationImage.png": "assets/img/transport/transport-doortodoor.jpg",
    "cars/moroccoExcursionsImage.png": "assets/img/transport/transport-excursions.jpg",
    "cars/SouvenirImage.png": "assets/img/transport/transport-memories.jpg",
}
for html in ["index.html", "contact.html"]:
    with open(html, encoding="utf-8") as fh:
        src = fh.read()
    for old, new in CAR_MAP.items():
        src = src.replace(old, new)
    with open(html, "w", encoding="utf-8") as fh:
        fh.write(src)
    print(f"  updated {html}")

print("==> Removing raw cars/ folder ...")
if os.path.isdir("cars"):
    shutil.rmtree("cars")
    print("  removed cars/")

print("==> Done. Final size:")
total = sum(os.path.getsize(os.path.join(r, f))
            for r, _, fs in os.walk(".") if ".git" not in r for f in fs)
print(f"  {total / 1024 / 1024:.1f} MB")
