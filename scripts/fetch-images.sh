#!/usr/bin/env bash
# ============================================================
# EMAD EXCLUSIVE TOURS — Pro
# Copies all photography used by this site from the original
# Cloudflare deployment into this repo, then rewrites every
# image URL from absolute (CDN) to relative (local) paths.
#
# After running this script the site is fully self-contained
# and no longer depends on the original deployment.
# ============================================================
set -euo pipefail

CDN="https://project-travel-platform.amineel1x1.workers.dev"

echo "==> Downloading photography from $CDN ..."

declare -a PATHS=(
  "heroImage/heroImage1.jpg"
  "heroImage/heroImage2.png"
  "heroImage/heroImageServices2.jpg"
  "AgafayPack/AgafayImage1.jpg"
  "AgafayPack/AgafayImage2.jpg"
  "AgafayPack/AgafayImage3.jpeg"
  "AgafayPack/AgafayImage4.jpeg"
  "cars/SouvenirImage.png"
  "cars/airportImage.png"
  "cars/car8.png"
  "cars/intercityImage.png"
  "cars/moroccoExcursionsImage.png"
  "cars/privateDriverImage.png"
  "cars/privateTransportationImage.png"
  "destinations/agafay.jpg"
  "destinations/ait-ben-haddou.jpg"
  "destinations/atlas.jpg"
  "destinations/casablanca.jpg"
  "destinations/chefchaouen.jpg"
  "destinations/dades-valley.jpg"
  "destinations/essaouira.jpg"
  "destinations/fes.jpg"
  "destinations/marrakech.jpg"
  "destinations/merzouga.jpg"
  "destinations/ouarzazate.jpg"
  "destinations/oukaimeden.jpg"
  "destinations/ourika.jpg"
  "destinations/rabat.jpg"
  "destinations/tangier.jpg"
  "ville/Marrakech/marrakechImage1.jpeg"
  "ville/Chefchaouen/chefchaouenImage1.jpeg"
)

mkdir -p heroImage AgafayPack cars destinations ville/Marrakech ville/Chefchaouen

for p in "${PATHS[@]}"; do
  if [ -f "$p" ]; then
    echo "    already exists: $p"
  else
    curl -fsSL --retry 3 "$CDN/$p" -o "$p" && echo "    downloaded: $p"
  fi
done

echo "==> Rewriting image URLs to relative paths ..."
grep -rl "$CDN" --include="*.html" --include="*.css" . 2>/dev/null | while read -r f; do
  sed -i "s|$CDN/||g" "$f"
  echo "    updated: $f"
done

echo "==> Done. The site now serves all images locally."
echo "    Note: robots.txt still points to the CDN sitemap — update it with your final domain."
