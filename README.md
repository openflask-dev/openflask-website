# OpenFlask website

The marketing site for OpenFlask: one product page, at https://openflask.dev. Plain HTML, CSS and a little JavaScript,
nothing to build: open `index.html` in a browser, or serve the folder (`python3 -m http.server`).

The rules for working here are in [`AGENTS.md`](AGENTS.md).

## The page

`index.html` holds the whole page: the hero, the dashboard, the six feature cards ("One standard for the whole team"), three
sections with an animation each (the pipeline, the run timeline, the task panel), integrations, the building blocks, the
two ways to run it, the recipes and the closing call to action.

- The menu is Products (a dropdown of the Dashboard, the CLI Client and the Cloud Backend, each linking to its getting
  started page in the docs), Use Cases (the docs' Cookbook), Docs, GitHub, and the Get started button. On phones it
  becomes a menu button.
- Docs links go to https://docs.openflask.dev and open in a new tab.
- Below 760px wide the dashboard picture and the three animations are not shown, only their headings and text.

## Files

- `assets/css/site.css` — the base design. No gradient text. `features.css` — the sections, the hero, the task panel and the
  dashboard's place under the hero. `featgrid.css` — the six feature cards. `usecases.css` — the recipe cards.
  `timeline.css` — the run timeline. `map.css` — the frame around the pipeline picture. `dashboard.css` — the dashboard
  frame and its placeholder. `responsive.css` — small screens, the menu button and the header button.
- `assets/js/dashboard.js`, `dashboard-tabs.js` — the dashboard: real screenshots, one per tab, with the tabs in the picture
  clickable. `assets/img/dashboard/` and `dashboard-tabs.js` are written by `python3 tools/shoot-dashboard.py` (it runs the
  product's design preview from the product folder, `PRODUCT_DIR`, `../openflask` by default; it uses `tools/cdp-shot.mjs`
  to drive Chrome).
- `assets/js/glide.js` — the dashboard starts lifted into the hero and glides into its section as the page scrolls; the
  hero's background fades out at the same time. It also decides when the dashboard is shown (see below).
- `assets/js/checks.js` — the task panel, played as a run. `menu.js` — the menu button and the Products dropdown.
- `assets/img/standard-pipeline.svg` — the standard pipeline, drawn by `python3 tools/draw-map.py`.
- `assets/img/og-image.png` — the share image, drawn from `tools/og.html`; the icons next to it are made from
  `favicon.svg`.
- `assets/fonts/` — Geist and Geist Mono, with the licence. `assets/logos/` — brand icons from Simple Icons (CC0); the marks
  belong to their companies.

## Build

The page loads one stylesheet and one script from `assets/dist/` (hashed names, cached for a year), and the small script that
places the dashboard is inlined in `index.html`, so it runs before the first paint. They are made from `assets/css/*.css` and
`assets/js/*.js`. After changing any of those, run `python3 tools/build.py` (Python only, nothing to install) and commit the
result. The dashboard screenshots come in two sizes (`<tab>.webp` for 2x screens, `<tab>-1440.webp` for 1x), made by
`tools/shoot-dashboard.py`. `vercel.json` sets the cache headers.

## How the dashboard appears

Its container always has the screenshot's proportions, so nothing moves. Until the fonts and the first screenshot have
loaded (1.5 seconds at most, 3 seconds if the script fails), the frame is hidden; it is then shown solid black, and the
screenshot fades in inside it in under a second. Nothing else on the page is held back or hidden.

## SEO

The head of `index.html` has the title, description, keywords, robots, theme colour, icons, `site.webmanifest`, Open Graph
and Twitter cards and structured data. The address-dependent parts (canonical link, `og:url`, the absolute image address,
`sitemap.xml`, the Sitemap line in `robots.txt`) are filled by `python3 tools/set-site-url.py https://openflask.dev`.

## Licence

[MIT](LICENSE). It does not cover the names and logos of OpenFlask, Embleo and the other companies shown, which belong to their
owners. The fonts have a licence of their own, in `assets/fonts/`.
