# Portfolio (Yatin): agent guide

This repo becomes **public** (GitHub Pages). Nothing private goes in it: no secrets, test users, file paths, phone number, city or employer names.

## Status
Stage: **design**. Option **A · The Line** chosen 14 Dec 2026. Storyboard built: `docs/design/portfolio-storyboard.html`, waiting for Yatin's approval by screen number. Then: `/build-step` (static site) → `tester` → `end-user` → publish (only with Yatin's OK).

## What the site is for
Show how Yatin thinks and works, for senior product and product-leadership roles. Positioning: AI-native product manager, on top of 17 years of product work. It is not a copy of the CV.

Structure (Yatin decided 14 Dec 2026; replaces the 13 Dec list):
- **Home:** Yatin's name, big, with one line on how he works · **How I work with AI** (Yatin's Product Builder Workflow: 10 stages, human gates, independent checkers; never the skill or agent instructions) · one "loop back" line (retro after every project; no version history: Yatin dropped it 14 Dec 2026) · **How I build products** (Yatin's real-world approach in plain steps, each with one CV example; no AI links) · results (real CV numbers) · a door to Experience · one small honest note on the Expense Tracker demo · Contact (LinkedIn and email only). The AI work and how he thinks are the main focus.
- **Experience:** its own page. Achievements as problem → what he did → result, by role and sector.

## Rules
- Content sources sit in Yatin's private career folder, outside this repo. Use only numbers and facts from there; never invent any.
- Employers are shown by role and sector only. No company names.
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
- **Wording rules:** "sub-agents I designed" (built with Claude), never "I wrote them". Every "For example" line and Experience "call" is drawn from the CV but worded by Claude: Yatin to approve.
- **Update 14 Dec 2026 (Experience):** years now lead every role; added the 2020 consulting role (Manager, data platforms); "Earlier" became its own shaded block "2010–2015 · Where it started" listing Senior BA 2013–15, BA capital markets 2011–13 (75% / 50% / 30%), Software Programmer 2010–11, so readers see the career starts in 2010. Storyboard now shows desktop pages full length at true 1280 px (scaled to fit); full-page images in `docs/design/shots/desktop-home.png` and `desktop-experience.png`.
- **Open, for Yatin:** approve the storyboard (by screen number); approve the "How I build products" headers and text; keep the "loop back" line or not; keep or drop the expense-tracker side note on Home.
- **Next:** on approval, `/check-plan` is skipped (no plan-app for this site, decided 13 Dec) → `/build-step` step 1: static site on GitHub Pages from the storyboard.
