# Yatin Bodke · portfolio

A small static website: who I am, how I build products, the AI workflow I built, and my experience. Plain HTML, CSS and a little JavaScript. No build step and no dependencies.

## Run it on your computer
Needs Node.js 22 or newer.

```bash
npm start
```

Then open http://localhost:4173. Stop it with Ctrl+C.

## Test it
Needs Google Chrome installed (set `CHROME_PATH` to use another Chrome or Chromium).

```bash
npm test
```

## What is where
| Path | What it is |
|---|---|
| `index.html` | Home: intro, the workflow line, how I build products, results, contact |
| `experience.html` | Experience, newest first, with the 2010–2015 block |
| `404.html` | The not-found page (GitHub Pages uses it automatically) |
| `assets/` | Styles, script, icon and the self-hosted font |
| `scripts/serve.mjs` | The local preview server |
| `tests/` | Acceptance tests (headless Chrome, no packages) |
| `docs/design/` | Design options and the approved storyboard |

## Share with an interviewer
To show the site before it is published, use a temporary Cloudflare quick tunnel from your Mac. Starting a tunnel makes the site public while it runs, so decide first.
1. Terminal window 1, in this folder: `npm start` (port **4173**).
2. Terminal window 2: `cloudflared tunnel --url http://localhost:4173`, then share the `trycloudflare.com` link it prints.
3. When done, press Ctrl+C in both windows. The link stops working.

## Credits
- Font: Archivo, SIL Open Font License 1.1 (`assets/fonts/OFL.txt`).
- Icons: Lucide, ISC licence.
