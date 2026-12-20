# Lebanon — A Travel Guide

A static, editorial-style travel guide. No build step, no dependencies, no paid services, no external requests.

## Structure

- `index.html` — page markup
- `css/style.css` — all styles (including the self-hosted font declarations)
- `js/data.js` — all content (flights, stays, places, budget, trip details). Edit this file to add or change content.
- `js/app.js` — rendering and interaction logic
- `fonts/` — Inter (Regular, Medium, SemiBold), Latin subset, with its licence (SIL Open Font License)
- `.nojekyll` — tells GitHub Pages to serve the files as they are

## Deploy on GitHub Pages

1. Create a new public repository on GitHub.
2. Upload the contents of this folder to the repository root (`index.html` must be at the top level).
3. Go to **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
5. After a minute or two the site is live at `https://<your-username>.github.io/<repository-name>/`.

To preview locally, open `index.html` in a browser.

## Adding content

Everything lives in `js/data.js`. Entries are placed in Beirut or Around Lebanon automatically from their `area` (see `BEIRUT_AREAS`), or set `region:"beirut"` / `region:"around"` explicitly.

## Notes

- The site uses no images. All paths are relative, so it works under a repository sub-path.
- Everything loads from the repository. Links to Google Maps, Instagram, Airbnb, Booking.com and airline sites open the external sites.
