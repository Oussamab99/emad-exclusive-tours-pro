#!/usr/bin/env python3
"""
EMAD PRIVATE JOURNEYS — HD enhancement for the 7 owner transportation photos.

What it does
------------
1. Takes the 7 "cars" photos shared by the owner (from the original CDN, or a
   local folder you pass with --src-dir).
2. Enhances each one to true HD: Lanczos upscale to 1920 px on the long edge,
   gentle unsharp mask, slightly richer color and contrast. No AI generation —
   the original photographs are only sharpened and upscaled.
3. Saves optimized progressive JPEGs to  assets/img/transport/.
4. With --rewrite, rewrites index.html so the transportation slider uses the
   local HD files instead of the CDN.

Usage (from the repo root)
--------------------------
    pip install pillow
    python3 scripts/enhance-transport-images.py            # download from CDN
    python3 scripts/enhance-transport-images.py --rewrite  # also rewrite index.html
    python3 scripts/enhance-transport-images.py --src-dir /path/to/cars
"""
import argparse
import pathlib
import sys
import urllib.request

try:
    from PIL import Image, ImageEnhance, ImageFilter
except ImportError:
    sys.exit("Pillow is required:  pip install pillow")

CDN = "https://project-travel-platform.amineel1x1.workers.dev/cars"
TARGET_LONG_EDGE = 1920
JPEG_QUALITY = 86

# (CDN file name, local output name)
IMAGES = [
    ("airportImage.png",             "transport-airport.jpg"),
    ("privateDriverImage.png",       "transport-driver.jpg"),
    ("car8.png",                     "transport-vehicles.jpg"),
    ("intercityImage.png",           "transport-intercity.jpg"),
    ("privateTransportationImage.png", "transport-doortodoor.jpg"),
    ("moroccoExcursionsImage.png",   "transport-excursions.jpg"),
    ("SouvenirImage.png",            "transport-memories.jpg"),
]


def find_source(src_dir: pathlib.Path | None, cdn_name: str, tmp: pathlib.Path) -> pathlib.Path:
    """Return a local path for the source image (local dir first, then CDN)."""
    if src_dir:
        for ext in (".png", ".jpg", ".jpeg", ".PNG", ".JPG", ".JPEG"):
            candidate = src_dir / (pathlib.Path(cdn_name).stem + ext)
            if candidate.exists():
                return candidate
    out = tmp / cdn_name
    if not out.exists():
        url = f"{CDN}/{cdn_name}"
        print(f"  downloading {url}")
        urllib.request.urlretrieve(url, out)
    return out


def enhance(src: pathlib.Path, dst: pathlib.Path) -> None:
    im = Image.open(src).convert("RGB")
    w, h = im.size
    long_edge = max(w, h)
    if long_edge < TARGET_LONG_EDGE:
        scale = TARGET_LONG_EDGE / long_edge
        im = im.resize((round(w * scale), round(h * scale)), Image.LANCZOS)
    # Gentle, classic photo enhancement (no AI): sharpen + color + contrast.
    im = im.filter(ImageFilter.UnsharpMask(radius=2, percent=110, threshold=3))
    im = ImageEnhance.Color(im).enhance(1.06)
    im = ImageEnhance.Contrast(im).enhance(1.04)
    im.save(dst, "JPEG", quality=JPEG_QUALITY, optimize=True, progressive=True)
    print(f"  {dst.name}: {im.size[0]}x{im.size[1]} px, {dst.stat().st_size // 1024} KB")


def main() -> None:
    here = pathlib.Path(__file__).resolve().parent
    root = here.parent
    out_dir = root / "assets" / "img" / "transport"
    out_dir.mkdir(parents=True, exist_ok=True)

    parser = argparse.ArgumentParser()
    parser.add_argument("--src-dir", help="local folder containing the owner's original photos")
    parser.add_argument("--rewrite", action="store_true", help="point index.html at the local HD files")
    args = parser.parse_args()

    tmp = root / ".tmp-transport-src"
    tmp.mkdir(exist_ok=True)
    src_dir = pathlib.Path(args.src_dir).resolve() if args.src_dir else None

    print("Enhancing transportation photos to HD ...")
    mapping = []
    for cdn_name, out_name in IMAGES:
        src = find_source(src_dir, cdn_name, tmp)
        dst = out_dir / out_name
        enhance(src, dst)
        mapping.append((cdn_name, f"assets/img/transport/{out_name}"))
    print(f"Done — {len(mapping)} HD images in {out_dir}")

    if args.rewrite:
        index = root / "index.html"
        html = index.read_text(encoding="utf-8")
        for cdn_name, local in mapping:
            html = html.replace(f"{CDN}/{cdn_name}", local)
        index.write_text(html, encoding="utf-8")
        print("index.html rewritten to use the local HD files.")

    # keep the temp folder only if it holds downloaded files
    try:
        tmp.rmdir()
    except OSError:
        print(f"(kept downloaded originals in {tmp} — safe to delete)")


if __name__ == "__main__":
    main()
