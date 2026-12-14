# Portfolio (Yatin): agent guide

This repo becomes **public** (GitHub Pages). Nothing private goes in it: no secrets, test users, file paths, phone number, city or employer names.

## Status
Stage: **design**. `/design-options` round 2 built 14 Dec 2026 in `docs/design/portfolio-options-r2.html` (round 1 kept in `home-options.html`). Waiting for Yatin to pick. Then: storyboard → `/build-step` (static site) → `tester` → `end-user` → publish (only with Yatin's OK).

## What the site is for
Show how Yatin thinks and works, for senior product and product-leadership roles. Positioning: AI-native product manager, on top of 17 years of product work. It is not a copy of the CV.

Structure (Yatin decided 14 Dec 2026; replaces the 13 Dec list):
- **Home:** Yatin's name, big, with one line on how he works · **How I work with AI** (Yatin's Product Builder Workflow: 10 stages, human gates, independent checkers; never the skill or agent instructions) · **How it keeps improving** (what changed and why, plus lessons queued; no secrets) · **How I think / solve problems** (principles, each with a work example and a toolkit example) · results (real CV numbers) · a door to Experience · one small honest note on the Expense Tracker demo · Contact (LinkedIn and email only). The AI work and how he thinks are the main focus.
- **Experience:** its own page. Achievements as problem → what he did → result, by role and sector.

## Rules
- Content sources sit in Yatin's private career folder, outside this repo. Use only numbers and facts from there; never invent any.
- Employers are shown by role and sector only. No company names.
- Honest labels: the Expense Tracker is a demo, has no real users and was built with AI assistance (AI wrote the code; Yatin made every product decision). Simulated-user runs are an AI persona, not user testing.
- Avoid skill bars, logo walls, stock hero images, "passionate about" lines and a generic AI-site look.
- Hosting: GitHub Pages (free). Nothing goes online without Yatin's OK.

## Design
Not approved yet. Round 2 options: `docs/design/portfolio-options-r2.html`.

## Session handoff (14 Dec 2026)
- **Done:** round 2 of `/design-options` with the new method, on the new structure. Each option shows Home and the Experience page, at phone width with a desktop toggle, plus a design plan and an honest risk. Also on the page: the recommended structure, suggestions and the decisions needed.
  - **A · The Line:** the workflow as a metro line; ringed interchanges = Yatin decides; shield = independent check; "Service changes" = the improvement loop. Archivo.
  - **B · The Working Paper:** an editorial long-read; the opener is a decision the reader makes; pen blue marks only Yatin's calls; "Revisions" box. Newsreader + Public Sans.
  - **C · The Experiment Log:** graph-paper notebook; a version slider (v1–v6) shows what changed and why; the method drawn as a loop; yellow = Yatin decides, red pen = checker. Crimson Pro + Atkinson Hyperlegible.
  - Plus "The usual" card (not recommended).
- **Checked:** headless Chrome at 390 and 1280 px with real fonts: no sideways scroll, interactions work, no private details found. Fixed during checks: review-page styles leaking into the mockups, two list-layout bugs, one invented result line. Contrast estimated, not measured; not checked with a screen reader.
- **Shortcut:** fonts load from Google on the review page only; the real site self-hosts them.
- **Open, for Yatin to decide:**
  1. Which option, or which mix.
  2. The one line under his name (drafts in each option).
  3. Toolkit history: dates (10–14 Dec 2026, shows it is days old) or version numbers only (used now).
  4. Keep the phrase "AI-native product leader" (B's masthead)?
  5. Confirm dropping the Now/next strip ("Next: Head of Product…"); round 2 leaves it out.
  6. B's opener answer and each Experience story's "The call:" line are Claude's wording drawn from the CV; the "why" behind each toolkit change is an inference. Approve or change.
  7. The `portfolio-plan.md` proposal of a "How this site was made" note (mocked as one line).
- **Update 14 Dec 2026 (Yatin's feedback on A):** Yatin is happy with A · The Line (to confirm as the pick). Changed in the options page: intro now "Product manager, with 17 years across product management and business analysis" (no "product leader"; awaiting his OK); "Yatin's Product Builder Workflow" is now the section's big heading, with "my own AI toolkit, built on Claude Code" and a facts row (10 stages, 9 skills, 5 sub-agents, 1 rulebook); a "Sub-agent" label on Check, Review, Test and Fresh eyes (Audit is a read-only skill, not a sub-agent, so it has no label); plain, short stage descriptions; version changes rewritten in plain words with a title and "Why" each. Wording: "sub-agents I designed" (built with Claude), never "I wrote them".
- **Next:** Yatin picks → storyboard Home and Experience (`docs/design/portfolio-storyboard.html`) → record tokens here.
