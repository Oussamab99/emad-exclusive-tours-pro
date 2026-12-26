# Emad Tours — Pro

A fast, conversion-focused, fully static website for **Emad Tours** (Marrakech, Morocco). Zero build step, zero dependencies — deployable anywhere in minutes.

## Highlights

- **AI travel assistant** — a chat widget (bottom-right on every page, desktop and mobile) that answers visitor questions about excursions, desert trips, transfers, prices, languages and more, with quick-reply chips, typing animation, and a graceful hand-off to WhatsApp for booking.
- **Conversion-first design** — sticky glass "Book Now" header, WhatsApp buttons in the hero, the package and the transportation showcase, and a booking form that composes a structured WhatsApp message to the owner.
- **Instant contact** — WhatsApp (`+212 624-230915`) and direct call everywhere on the site. The booking form opens WhatsApp with name, service, dates and travelers pre-filled; nothing is sent automatically.
- **Single transportation showcase** — all owner photography (airport transfers, private driver, intercity routes, excursions) consolidated into one service with a 7-photo captioned slider.
- **Full original content preserved** — 8 signature experiences, the Agafay Desert package (≈ $54 / 50 EUR per person) with photo gallery, 15 destinations, why-us section and FAQ.
- **Premium visual system** — Moroccan clay & gold palette, zellige-inspired motifs, Playfair Display + Manrope, glassmorphism header, scroll-reveal animations, fully responsive from 320px to desktop.
- **SEO-ready** — meta/OG tags and JSON-LD `TravelAgency` structured data.
- **Accessible** — skip link, ARIA labels, keyboard-friendly, `prefers-reduced-motion` support.

## Project structure

```
├── index.html                        # Home: hero, about, experiences, Agafay package, transportation, destinations, why-us
├── contact.html                      # Booking page: contact cards, WhatsApp booking form, FAQ
├── css/style.css                     # Design system (no framework)
├── js/main.js                        # Menu, reveal animations, galleries, FAQ, form -> WhatsApp, AI assistant
├── favicon.svg                       # Brand mark
├── robots.txt
├── wrangler.jsonc                    # Cloudflare Workers static-assets config
└── scripts/
    ├── fetch-images.sh               # Vendor all photography into the repo (optional)
    └── enhance-transport-images.py   # HD-enhance the 7 transportation photos + self-host them (optional)
```

## Deploy

### GitHub Pages (free)
1. Repo **Settings → Pages**.
2. Source: **Deploy from a branch** → branch `main`, folder `/ (root)` → Save.
3. Live in 1–3 minutes at `https://<username>.github.io/emad-exclusive-tours-pro/`.

> On a free GitHub account, Pages requires the repo to be **public** (or a GitHub Pro plan for private repos).

### Cloudflare Pages
1. Cloudflare Dashboard → **Workers & Pages → Create → Pages → Connect to Git**.
2. Select this repo, leave the build command **empty**, set the build output directory to `/` (root).
3. Deploy. Done.

### Cloudflare Workers (same setup as the original site)
```bash
npm install -g wrangler
wrangler login
wrangler deploy          # uses wrangler.jsonc (assets directory = project root)
```

### Netlify / Vercel
Static files at the repo root — no build command needed.

## AI travel assistant

The assistant is a small, self-contained module at the bottom of `js/main.js`. Its knowledge lives in the `KB` array: each entry lists keywords (`k`), the answer (`a`) and an optional pre-filled WhatsApp message (`wa`). To update pricing, routes or answers, edit `KB` — no other change needed. Unrecognized questions fall back to a WhatsApp hand-off after two tries, so no visitor is ever stuck.

## Photography: HD transportation photos + fully self-contained repo (recommended)

The site initially loads photos from the original Cloudflare deployment (`project-travel-platform.amineel1x1.workers.dev`) so it works immediately with no large files in git.

To upgrade the 7 transportation photos to true HD (1920 px, sharpened, slightly richer color), self-host them in the repo and switch the slider to the local files, run once (requires Python 3 + Pillow):

```bash
pip install pillow
python3 scripts/enhance-transport-images.py
```

The images are saved to `assets/img/transport/` and `index.html` is rewritten to use them. To also vendor every other photo (hero, destinations, Agafay package, city galleries) into the repo, run:

```bash
bash scripts/fetch-images.sh
```

## Booking form

The form on `contact.html` does **not** send anything to a server. It builds a structured message and opens `https://wa.me/212624230915` with the text pre-filled, so the visitor always reviews it before sending.

To change the WhatsApp number, update the `WHATSAPP_NUMBER` constant in `js/main.js` and the `wa.me` / `tel:` links in `index.html` and `contact.html`.
