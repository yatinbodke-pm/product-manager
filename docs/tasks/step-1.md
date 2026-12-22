# Step 1: static site from the approved storyboard

Spec: `docs/design/portfolio-storyboard.html` (A · The Line). Risk: Low (static pages, no data, no accounts). Nothing is published in this step.

There is no plan file for this site (`/plan-app` was skipped, decided 13 Dec 2026), so the acceptance criteria are written here.

## Acceptance criteria
- **AC1** Home shows: name; intro line; "Yatin's Product Builder Workflow" with the 4 facts; 10 stations in order; a robot symbol (independent checker) on exactly Check, Review, Test and Fresh eyes; a playbook symbol (skill) on exactly Think, Plan, Design, Check, Build, Audit and Story; decision gates on Think, Plan, Design, Test, Audit; the loop-back line; "How I build products" with 7 steps; 6 results; the Experience door; the side note; Contact.
- **AC2** Tapping (or pressing Enter/Space on) a station shows its description in one panel; only one station is pressed at a time; Think is selected when the page opens.
- **AC3** With JavaScript off, every station's description is visible and no content is hidden.
- **AC4** Experience shows roles newest first with years 2020–now, 2020, 2019–2020, 2018–2019, 2015–2018, then a "2010–2015" block with 2013–2015, 2011–2013 and 2010–2011.
- **AC5** Contact is easy: on every page the email address yatin.bodke@gmail.com is visible as a mailto link, and LinkedIn links to https://www.linkedin.com/in/yatinbodke/. The top nav has "Contact", which goes to the contact block. Home also shows email and LinkedIn under the intro. "Copy email" copies the address and says "Email copied".
- **AC6** Every internal link and anchor works (no broken links); the only outside links are LinkedIn and mailto.
- **AC7** Pages make no requests to other sites when they load (the font is self-hosted) and have no console errors.
- **AC8** No sideways scrolling at 360, 390 and 1280 px; the line turns horizontal from 760 px.
- **AC9** A not-found page says what happened and links home.
- **AC10** No private details: no phone number or city. (Employer names allowed since 14 Dec 2026.)
- **AC11** Basics of accessibility: `lang`, one `h1` per page, a skip link, visible focus, labelled controls.

## Tasks
- [x] T01 `assets/fonts/archivo.woff2`, `assets/fonts/OFL.txt` (downloaded with Yatin's OK)
- [x] T02 [P] `assets/site.css` (from the storyboard CSS; media queries instead of container queries)
- [x] T03 [P] `assets/site.js` (station panel, copy email)
- [x] T04 [P] `assets/favicon.svg`
- [x] T05 `index.html`
- [x] T06 `experience.html`
- [x] T07 `404.html`, `.nojekyll`
- [x] T08 `scripts/serve.mjs`, `package.json` (no dependencies)
- [x] T09 `tests/helpers/browser.mjs`, `tests/site.test.mjs` (one test per AC, headless Chrome, no new libraries)
- [x] T10 `README.md`, `CLAUDE.md`, `docs/learning.md`
