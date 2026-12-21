# Portfolio (Yatin): agent guide

This repo becomes **public** (GitHub Pages). Nothing private goes in it: no secrets, test users, file paths, phone number or city. Employer names are allowed (Yatin, 14 Dec 2026).

## Status
Stage: **live** at https://yatinbodke-pm.github.io/product-manager/ (repo yatinbodke-pm/product-manager, GitHub Pages from main; address `/product-manager`, top bar says Product Manager). To update: edit, `npm test`, commit, push only on Yatin's OK. Steps 1, 2 and 4 Verified and accepted by Yatin (reports in `docs/test-reports/`; tasks in `docs/tasks/`). Step 3 (GoatCounter) was built and removed 15 Dec 2026 (commit 87b1917). Last tidy: 15 Dec 2026 (unused screenshots removed, this Status shortened).

**Full dated decision log, word for word, nothing dropped: `docs/decisions-log.md`. Read it before changing any wording, layout, analytics or privacy choice.**

**Decisions (Yatin; keep):**
- Positioning: "AI-native product manager" ("lead" dropped; Experience still says Lead Product Manager). Intro sentence 2: "I build with AI through my own Product Builder Workflow: ideas become tested products faster, checked independently at the key stages, with every product decision still mine" ("key stages": the 4 checkers run at 4 of 10 stages). Title, search text and preview image match; re-render the preview image if the pitch changes (apps cache the old one).
- Job titles (Yatin, 21 Dec 2026): Experience shows the role played, not the official designation, matching CV and Naukri: Capgemini Business Analysis Manager, Worldline and VFS Global Senior Product Manager. Official designations stay on LinkedIn only. Live 21 Dec 2026 (commit 331ff20).
- Employer names shown, never client names. Expense-tracker side note removed. Footer: "Built with Yatin's Product Builder Workflow" with a link. 2010–2015 block styled like the other roles.
- Recent wins (2020 to now): 4 compact cards, 2 + 2; big number, then one spoken story, no labels (`docs/design/recent-wins-options-r4.html`). Research card "2 services → 1" has no number (Yatin's own account, not the CV); the Mastek research entry matches.
- How I build: 8 steps. Step 1 "Start with the vision and the why" (no "one by one before any group meeting": not true in practice); step 2 "Prove the problem, then choose what to build"; step 6 "Keep everyone informed"; steps 3–8 end with "A question I ask".
- Public workflow repo (Yatin, 15 Dec 2026): `https://github.com/yatinbodke-pm/yatins-product-builder-workflow` (README only: design and thinking; the working toolkit stays private). Linked in 3 places: intro ("Workflow on GitHub"), a black button under the workflow facts with a one-line note, and the footer "Built with" block. Click names `github-intro|github-workflow|github-footer`.
- Loop back line: "The workflow keeps improving. Every time I use it, I learn something and feed it back in."
- All "For example" lines, "A question I ask" lines, Recent wins sentences and Experience "calls" are worded by Claude from the CV or Yatin's direction: Yatin to re-read when he tweaks Experience.
- Passed by Yatin: symbol legend not readable by screen readers (`.a-legend` is aria-hidden).

**Analytics (step 4, pushed 15 Dec 2026, commit 404f27b; switch off with `git revert 404f27b`):**
- GA4 only, basic consent mode: nothing from Google loads before Accept; people who decline are not counted at all (accepted trade-off). GoatCounter and Umami dropped. Measurement ID `G-N64S9HDCKS` (public by design). Retention 2 months; cookie life 13 months set in code.
- Counts time per section and scroll depth 25/50/75/100. Public source codes only (`utm_source=linkedin|naukri|cv`); never personal share codes. Banner design E; exact wording in `docs/tasks/step-4.md`; event plan in `docs/analytics.md`.
- Why (Google docs, checked 15 Dec 2026): GA4 sets a first-party `_ga` cookie; the owner must inform users and let them decline; Consent Mode stops the cookie until accept.
- Live check T07 done (GA4 Realtime showed section_read, section_viewed, element_clicked). Reviewer and tester done; cosmetic: holding Enter on Accept reopens the banner.
- Open for Yatin: in GA4 Admin > Custom definitions create the metric `Reading seconds` (parameter `seconds`, unit seconds) and 3 dimensions (Section name `section_name`, Element name `element_name`, Scroll percent `percent`); build Explore tables once data shows (24–48 h); T08 add utm codes to LinkedIn, Naukri and CV links; click Decline in his own browsers. Not checked: the 13-month `_ga` cookie expiry.

**Next:** Yatin tweaks Experience later. Optional: `/audit-code` launch check, social preview image, custom domain (only with Yatin's OK). If a browser shows odd indents, it is an old cached page (GitHub Pages caches about 10 min): Cmd+Shift+R.

## Commands and structure
- `npm start`: local preview at http://localhost:4173 · `npm test`: 36 acceptance tests (16 for the site, 20 for step 4 analytics in `tests/analytics.test.mjs`) in headless Chrome (needs Google Chrome; `CHROME_PATH` to override). No dependencies. AC10 reads private words from the gitignored `.private-terms` (one per line); without it only the phone check runs.
- Pages: `index.html` (the whole site, one page), `404.html`. `experience.html` only forwards old links to `index.html#experience`. Shared: `assets/site.css`, `assets/site.js`, `assets/favicon.svg`, `assets/fonts/` (Archivo, self-hosted, OFL). Edit the HTML directly; it is the source.
- Contact: email yatin.bodke@gmail.com (approved for the site by Yatin, 14 Dec 2026) and LinkedIn https://www.linkedin.com/in/yatinbodke/ on every page: Copy email in the top menu, email and LinkedIn under the intro, and in the footer with a Copy email button. No phone.
- Tasks and acceptance criteria: `docs/tasks/step-1.md`, `docs/tasks/step-2.md`, `docs/tasks/step-4.md` (planned; step 3 was removed). Analytics event plan: `docs/analytics.md`.

## Known limits
- The not-found page loads its styles by relative path: fine for missing pages one level deep (`/portfolio/xyz`), unstyled for deeper ones. Revisit if deep links matter.
- Social preview image: `assets/og-image.png` (1200x630), made from `docs/design/og-image.html` (render with headless Chrome, see the comment inside). Re-make it if the name or pitch changes. Apps cache previews; LinkedIn Post Inspector refreshes it.
- Email is shown as plain text, so it may get some spam. Chosen on purpose: recruiters must find it in one look.
- The LinkedIn address was not opened by a test (LinkedIn blocks automated visits); it is checked to match the CV exactly.

## What the site is for
Show how Yatin thinks and works, for senior product and product-leadership roles. Positioning: AI-native product manager, on top of 17 years of product work. It is not a copy of the CV.

Structure (Yatin decided 14 Dec 2026; one seamless page since step 2, same day):
- **Home:** Yatin's name, big, with one line on how he works · results (real CV numbers, moved here 14 Dec 2026 after fresh eyes) · **How I work with AI** (Yatin's Product Builder Workflow: 10 stages, human gates, independent checkers; never the skill or agent instructions) · one "loop back" line (retro after every project; no version history: Yatin dropped it 14 Dec 2026) · **How I build products** (Yatin's real-world approach in plain steps, each with one CV example; no AI links) · **Experience** (achievements as problem → what he did → result, by role and sector) · Contact (LinkedIn and email only). A sticky top menu (Work with AI · How I build · Experience · Contact) marks the section on screen and has Copy email. The AI work and how he thinks are the main focus.

## Rules
- Session split (Yatin, 20 Dec 2026): sessions started in this folder are for the website only. CV, LinkedIn and job-site work happens in a session started in the private career folder, never from here. If a site change makes another channel differ, list which ones and tell Yatin to update them in a career session.
- Content sources sit in Yatin's private career folder, outside this repo. Use only numbers and facts from there; never invent any.
- Employers are shown by name, role and sector (Yatin approved company names, 14 Dec 2026). Never name clients. Employer names come from the base CV in the private career folder.
- Honest labels: the Expense Tracker is a demo, has no real users and was built with AI assistance (AI wrote the code; Yatin made every product decision). Simulated-user runs are an AI persona, not user testing.
- Avoid skill bars, logo walls, stock hero images, "passionate about" lines and a generic AI-site look.
- Hosting: GitHub Pages (free). Nothing goes online without Yatin's OK.

## Design
**Chosen: A · The Line** (14 Dec 2026). Spec for `/build-step`: `docs/design/portfolio-storyboard.html` (once Yatin approves it). Step 4 cookie banner and Privacy section: **option E** in `docs/design/consent-options.html` (approved 15 Dec 2026; same tokens: signage black #111418 strip, white text, heading Archivo 800 wdth 115% 22px phone / 26px laptop, body 15px, Copy-email-style outline pills in white, full width at the bottom, 20px / 40px padding). Earlier versions kept for reverting: `portfolio-options-r2.html` (round 2, with Yatin's first round of edits), `home-options.html` (round 1); git commit 72d1ec5 is round 2 before the storyboard.
- **Colours:** paper #FFFFFF · signage black #111418 (text, gates, plates) · muted #555D6B · rule #E2E5EA · decide blue #1559C7 · make green #0B7A47 · show orange #C4500C (line colours mean stage group only).
- **Type:** Archivo only, self-hosted at build: name and headings extra-wide (wdth 112–118%) weight 800; body 16px normal width; numbers narrow (wdth 80–90%) with tabular figures.
- **Spacing:** 4px scale; page padding 20px phone, 40px desktop; max width 1200px. **Radius:** 6px plates, 10–12px panels and doors, pills fully round. **Breakpoint:** 760px (the line turns from vertical to horizontal).
- **Symbols:** ringed interchange = Yatin decides; shield = checked independently; black "Sub-agent" pill on Check, Review, Test, Fresh eyes only (Audit is a read-only skill). Icons: Lucide (ISC).
- **States:** a "Not on this line" not-found page; with JavaScript off every station shows its description.

## Session handoff (14 Dec 2026)
- **Done:** round 2 options; Yatin chose A and asked for changes, all applied in the storyboard: intro "Product manager, with 17 years across product management and business analysis…"; "Yatin's Product Builder Workflow" as the big heading with "my own AI toolkit, built on Claude Code" and a facts row; Sub-agent labels; plain stage descriptions; Service changes removed; "How I think" replaced by "How I build products" (7 steps: agree the why with leaders, prove the problem, start small, write it down, one agreed way to decide, let the data choose, check against reality).
- **Checked:** headless Chrome at 390 and 1280 px with real fonts: layout, no sideways scroll, no private details. Fixed: deck styles leaking into the phone frames, 404 padding, no-JS layout. Contrast estimated; no screen-reader test.
- **Wording rules:** "sub-agents I designed" (built with Claude), never "I wrote them". Facts row says "4 independent checkers I designed" (Yatin, 14 Dec 2026): the 5th agent, Explore, is a search helper based on Claude Code's built-in one, so it is not claimed or shown. Every "For example" line and Experience "call" is drawn from the CV but worded by Claude: Yatin to approve.
- **Update 14 Dec 2026 (Experience):** years now lead every role; added the 2020 consulting role (Manager, data platforms); "Earlier" became its own block "2010–2015 · Where it started" (shading dropped later the same day: it now looks like the other roles) listing Senior BA 2013–15, BA capital markets 2011–13 (75% / 50% / 30%), Software Programmer 2010–11, so readers see the career starts in 2010. Storyboard now shows desktop pages full length at true 1280 px (scaled to fit); full-page images in `docs/design/shots/desktop-home.png` and `desktop-experience.png`.
- **Open, for Yatin:** the storyboard, the "How I build products" text and the "loop back" line were all accepted when the site was built; every "For example" line and Experience "call" is still worded by Claude from the CV, so re-read them when you tweak Experience.
- **How to change the live site:** edit the files, run `npm test`, `git commit`, then `git push` (only when Yatin says so). GitHub Pages updates in about a minute. Account: `yatinbodke-pm` (gh is logged in). Private files, kept outside this repo in the career folder: base CV, evidence file, audit report and a backup of `.private-terms`.
