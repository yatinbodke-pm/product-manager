# Yatin Bodke · portfolio

A small static website: who I am, how I build products, the AI workflow I built, and my experience. Plain HTML, CSS and a little JavaScript. No build step and no dependencies.

## Run it on your computer
Needs Node.js 22 or newer.

```bash
npm start
```

Then open http://localhost:4173. Stop it with Ctrl+C.

## Test it
Optional: a gitignored `.private-terms` file (one private word per line) makes the privacy test check them. Needs Google Chrome installed (set `CHROME_PATH` to use another Chrome or Chromium).

```bash
npm test
```

## What is where
| Path | What it is |
|---|---|
| `index.html` | The whole site on one page: intro, results, the workflow line, how I build products, experience, contact |
| `experience.html` | Forwards old links to the Experience section |
| `404.html` | The not-found page (GitHub Pages uses it automatically) |
| `assets/` | Styles, script, icon and the self-hosted font |
| `scripts/serve.mjs` | The local preview server |
| `tests/` | Acceptance tests (headless Chrome, no packages) |
| `docs/design/` | Design options and the approved storyboard |

## Analytics (Google Analytics 4, only after Accept)
A banner asks each visitor first; nothing from Google loads or is stored before "Accept", and the footer's Privacy section lets them change their mind. It never runs on `localhost` or `127.0.0.1`. Events and rules: `docs/analytics.md`, `docs/tasks/step-4.md`. The tests use `portfolio.test` (mapped to this machine) with Google's script replaced by a stand-in.

## Share with an interviewer
To show the site before it is published, use a temporary Cloudflare quick tunnel from your Mac. Starting a tunnel makes the site public while it runs, so decide first.
1. Terminal window 1, in this folder: `npm start` (port **4173**).
2. Terminal window 2: `cloudflared tunnel --url http://localhost:4173`, then share the `trycloudflare.com` link it prints.
3. When done, press Ctrl+C in both windows. The link stops working.

## Credits
- Font: Archivo, SIL Open Font License 1.1 (`assets/fonts/OFL.txt`).
- Icons: Lucide, ISC licence.
