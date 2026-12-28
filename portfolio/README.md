# Maneesh Mohandas — Portfolio Website

A fast, responsive, zero-build portfolio built with semantic HTML, modern CSS, and vanilla JavaScript.

## Quick Start

Open `index.html` directly in a browser, or serve the folder locally:

```powershell
cd "c:\Users\MANEESH MOHANDAS\Documents\portfolio"
npx serve .
```

## Updating Content

All editable content lives in **`data.js`**:

- **Add the AETHERIS project link**: Update `linkUrl` and `linkLabel` on the `aetheris` entry in `data.js`.
- **Add or edit certificates**: Copy the file into `certificates/`, place a preview image in `assets/certificates/`, and add an entry to `credentials` in `data.js`.

## Assets Included

- `assets/projects/` — Tailored cover artwork for EGG: RECKONING, Campus Canteen, and AETHERIS.
- `assets/certificates/` — Crisp PNG/JPG previews rendered from all 29 deduplicated credentials.
- `certificates/` — Original supplied PDF/image files opened from each credential modal.
