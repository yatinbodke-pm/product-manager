# Portfolio (Yatin): agent guide

This repo becomes **public** (GitHub Pages). Nothing private goes in it: no secrets, test users, file paths, phone number or city. Employer names are allowed (Yatin, 14 Dec 2026).

## Status
Stage: **live** at https://yatinbodke-pm.github.io/product-manager/ (published 14 Dec 2026, repo yatinbodke-pm/product-manager, GitHub Pages from main; to update: edit, commit, push). Earlier: build. Step 1 (the whole static site) **Verified** 14 Dec 2026: tester Ready with known issues (report in docs/test-reports/), accepted by Yatin. `end-user` ran 14 Dec 2026 (report `docs/test-reports/2026-12-14-end-user.md`); Yatin chose fixes 1 and 2, done: results moved directly under the intro, and the intro, title and preview text say "Lead product manager" to match Experience. Not done (Yatin passed): make the symbol legend readable by screen readers (`.a-legend` is aria-hidden). Step 2 (one seamless page: Experience merged into Home, sticky section menu with Copy email; `docs/tasks/step-2.md`) **Verified** 14 Dec 2026 (accepted by Yatin): tester Ready, no bugs (report `docs/test-reports/2026-12-14-202840-step-2.md`); then Yatin's follow-ups (14 Dec): 2010–2015 block now styled like the other roles (shading and oversized years removed); footer says "Built with Yatin's Product Builder Workflow" in full-size text with a link to the workflow; results block made smaller (numbers 40px laptop, 28px phone); intro now "AI-native lead product manager, with 17 years… AI does the work, independent checkers verify it, and I make every product decision" with that last phrase underlined in decide blue (Yatin chose "AI-native" over "AI-powered" and "builds with AI"); title and preview text match. Expense-tracker side note removed (Yatin, 14 Dec 2026). Audit 14 Dec 2026: Yatin approved all important fixes: employer names now shown in Experience (Yatin approved, 14 Dec), private-word list moved out of the repo (`.private-terms`, gitignored), server serves only the site, `robots.txt` added, docs pages marked noindex, git history reset to remove the old hash list and the Mac name from author emails. Published 14 Dec 2026 (Yatin chose option 1, address with `/product-manager`; top bar says Product Manager). Next: Yatin will tweak Experience later; optional: `/audit-code` launch check, social preview image, a custom domain → publish on GitHub Pages (only with Yatin's OK).

## Commands and structure
- `npm start`: local preview at http://localhost:4173 · `npm test`: 16 acceptance tests in headless Chrome (needs Google Chrome; `CHROME_PATH` to override). No dependencies. AC10 reads private words from the gitignored `.private-terms` (one per line); without it only the phone check runs.
- Pages: `index.html` (the whole site, one page), `404.html`. `experience.html` only forwards old links to `index.html#experience`. Shared: `assets/site.css`, `assets/site.js`, `assets/favicon.svg`, `assets/fonts/` (Archivo, self-hosted, OFL). Edit the HTML directly; it is the source.
- Contact: email yatin.bodke@gmail.com (approved for the site by Yatin, 14 Dec 2026) and LinkedIn https://www.linkedin.com/in/yatinbodke/ on every page: Copy email in the top menu, email and LinkedIn under the intro, and in the footer with a Copy email button. No phone.
- Tasks and acceptance criteria: `docs/tasks/step-1.md`, `docs/tasks/step-2.md`.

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
- Content sources sit in Yatin's private career folder, outside this repo. Use only numbers and facts from there; never invent any.
- Employers are shown by name, role and sector (Yatin approved company names, 14 Dec 2026). Never name clients. Employer names come from the base CV in the private career folder.
- Honest labels: the Expense Tracker is a demo, has no real users and was built with AI assistance (AI wrote the code; Yatin made every product decision). Simulated-user runs are an AI persona, not user testing.
- Avoid skill bars, logo walls, stock hero images, "passionate about" lines and a generic AI-site look.
- Hosting: GitHub Pages (free). Nothing goes online without Yatin's OK.

## Design
**Chosen: A · The Line** (14 Dec 2026). Spec for `/build-step`: `docs/design/portfolio-storyboard.html` (once Yatin approves it). Earlier versions kept for reverting: `portfolio-options-r2.html` (round 2, with Yatin's first round of edits), `home-options.html` (round 1); git commit 72d1ec5 is round 2 before the storyboard.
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
- **Open, for Yatin:** approve the storyboard (by screen number); approve the "How I build products" headers and text; keep the "loop back" line or not.
- **Next:** on approval, `/check-plan` is skipped (no plan-app for this site, decided 13 Dec) → `/build-step` step 1: static site on GitHub Pages from the storyboard.
