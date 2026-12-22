# Portfolio (Yatin): agent guide

This repo is **public** (GitHub Pages). Nothing private goes in it: no secrets, test users, file paths, phone number or city. Employer names are allowed (Yatin, 14 Dec 2026). One exception: `cv.pdf` carries Yatin's phone number (Yatin, 22 Dec 2026).

## Status
**Live** at https://www.yatinbodke.com/ (GitHub Pages from main, repo yatinbodke-pm/product-manager, account `yatinbodke-pm`, `gh` logged in; DNS at Hostinger, keep the `CNAME` file; the old github.io address forwards). To change it: edit, `npm test`, commit, push only on Yatin's OK.

Search: `yatinbodke.com` is a verified Domain property in Google Search Console; keep the `google-site-verification` TXT record at Hostinger. `sitemap.xml` lists the home page; `index.html` carries ProfilePage markup.

**Full dated decision log, word for word, nothing dropped: `docs/decisions-log.md`. Read it before changing any wording, layout, analytics or privacy choice.**

**Decisions (Yatin; keep):**
- Positioning: "AI-native product manager" ("lead" dropped; Experience still says Lead Product Manager). Intro sentence 2: "I build with AI through my own Product Builder Workflow: ideas become tested products faster, checked independently at the key stages, with every product decision still mine" ("key stages": the 4 checkers run at 4 of 10 stages). Title, search text and preview image match; re-render the preview image if the pitch changes (apps cache the old one).
- Job titles (Yatin, 21 Dec 2026): Experience shows the role played, not the official designation, matching CV and Naukri: Capgemini Business Analysis Manager, Worldline and VFS Global Senior Product Manager. Official designations stay on LinkedIn only. Live 21 Dec 2026 (commit 331ff20).
- Employer names shown, never client names. Expense-tracker side note removed. Footer: "Built with Yatin's Product Builder Workflow" with a link. 2010–2015 block styled like the other roles.
- Recent wins (2020 to now): 4 compact cards, 2 + 2; big number, then one spoken story, no labels (`docs/design/recent-wins-options-r4.html`). Research card "2 services → 1" has no number (Yatin's own account, not the CV); the Mastek research entry matches.
- How I build: 8 numbered steps, each saying what Yatin does and ending with a bold takeaway, no label (Yatin, 22 Dec 2026: "A question I ask" looked made up). Step 1 says leadership and product sponsors, not senior management. Trade-offs sit in step 2 and speak of users and customers, not the organisation. Policies are "the project’s policies, if any", not data protection.
- Public workflow repo (Yatin, 15 Dec 2026): `https://github.com/yatinbodke-pm/yatins-product-builder-workflow` (README only: design and thinking; the working toolkit stays private). Linked in 3 places: intro ("Workflow on GitHub"), a black button under the workflow facts with a one-line note, and the footer "Built with" block. Click names `github-intro|github-workflow|github-footer`.
- Loop back line: "The workflow keeps improving. Every time I use it, I learn something and feed it back in."
- All "For example" lines, How I build takeaways, Recent wins sentences and Experience "calls" are worded by Claude from the CV or Yatin's direction: Yatin to re-read when he tweaks Experience.
- Passed by Yatin: symbol legend not readable by screen readers (`.a-legend` is aria-hidden).

**Analytics (Yatin, 22 Dec 2026; replaced Google Analytics and its banner):**
- Umami Cloud free plan, everyone counted, no cookies. This reverses "nothing recorded without consent" (15 Dec): Yatin chose it to get a full visit count.
- Footnote at the very bottom, small grey, never highlighted; exact wording in `docs/analytics.md`. Names Umami; no mention of location (Yatin: keep it short).
- Events: clicks, sections seen, reading time, scroll depth (`docs/analytics.md`). `docs/tasks/step-4.md` is history.

**Layout choices (Yatin, 22 Dec 2026):** story box short with large faces; speaker grows; on phones and laptops the story fits one screen (AC26–AC30). Short lines run across the page; long paragraphs stay narrower for reading (AC33). Text stays left-aligned, never justified.

**Next:** Yatin tweaks Experience later. Optional: `/audit-code` launch check. Odd indents in a browser mean an old cached page (GitHub Pages caches about 10 min): Cmd+Shift+R.

## Commands and structure
- `npm start`: local preview at http://localhost:4173 · `npm test`: site and analytics tests in headless Chrome (needs Google Chrome; `CHROME_PATH` to override). No dependencies. AC10 reads private words from the gitignored `.private-terms` (one per line; backup in the private career folder); without it only the phone check runs.
- Pages: `index.html` (the whole site, one page), `404.html`. `experience.html` only forwards old links to `index.html#experience`. Shared files in `assets/` (Archivo font self-hosted, OFL). Edit the HTML directly; it is the source.
- Contact: email yatin.bodke@gmail.com and LinkedIn https://www.linkedin.com/in/yatinbodke/ (both approved by Yatin): Copy email in the top menu and footer, both links under the intro and in the footer. No phone on the pages; only inside `cv.pdf`.
- CV: `cv.pdf` (top menu "CV", "View CV" under the intro) opens the PDF itself. It is a copy of the base CV without the Location line, made in the private career folder; remake it whenever the base CV changes. AC10 cannot read inside a PDF: check it by eye.
- Acceptance criteria: `docs/tasks/step-1.md`, `step-2.md`, `step-4.md`, `step-5.md`. Analytics events: `docs/analytics.md`.

## Known limits
- The not-found page loads its styles by relative path: fine for missing pages one level deep (`/portfolio/xyz`), unstyled for deeper ones. Revisit if deep links matter.
- Social preview image: `assets/og-image.png` (1200x630), made from `docs/design/og-image.html` (render with headless Chrome, see the comment inside). Re-make it if the name or pitch changes. Apps cache previews; LinkedIn Post Inspector refreshes it.
- Email is shown as plain text, so it may get some spam. Chosen on purpose: recruiters must find it in one look.
- The LinkedIn address was not opened by a test (LinkedIn blocks automated visits); it is checked to match the CV exactly.

## What the site is for
Show how Yatin thinks and works, for senior product and product-leadership roles: AI-native product manager on top of 17 years of product work. Not a copy of the CV. The AI work and how Yatin thinks are the main focus.

Page order: name and one line · Recent wins · How I work with AI (the workflow: 10 stages, human gates, independent checkers; never the skill or agent instructions) · From problem to prototype (animated customer story, an invented example: never present it as a real project; `assets/story.js`, written version in `index.html`: keep the two in step) · one "loop back" line · How I build products (plain steps, no AI links) · Experience (problem → what Yatin did → result) · Contact. A sticky menu marks the section on screen and has Copy email.

## Rules
- Site changes: if a change makes another channel (LinkedIn, CV, job sites) differ, tell Yatin which ones. Never put private career files or notes in this repo.
- Content sources sit in Yatin's private career folder, outside this repo. Use only numbers and facts from there; never invent any.
- Employers are shown by name, role and sector (Yatin approved company names, 14 Dec 2026). Never name clients. Employer names come from the base CV in the private career folder.
- Honest labels: the Expense Tracker is a demo, has no real users and was built with AI assistance (AI wrote the code; Yatin made every product decision). Simulated-user runs are an AI persona, not user testing.
- Avoid skill bars, logo walls, stock hero images, "passionate about" lines and a generic AI-site look.
- Hosting: GitHub Pages (free). Nothing goes online without Yatin's OK.

## Design
**Chosen: A · The Line** (14 Dec 2026). Storyboard: `docs/design/portfolio-storyboard.html`.
- **Colours:** paper #FFFFFF · signage black #111418 (text, gates, plates) · muted #555D6B · rule #E2E5EA · decide blue #1559C7 · make green #0B7A47 · show orange #C4500C (line colours mean stage group only).
- **Type:** Archivo only, self-hosted at build: name and headings extra-wide (wdth 112–118%) weight 800; body 16px normal width; numbers narrow (wdth 80–90%) with tabular figures.
- **Spacing:** 4px scale; page padding 20px phone, 40px desktop; max width 1200px. **Radius:** 6px small boxes, 10–12px panels and doors, pills fully round. **Breakpoint:** 760px (the line turns from vertical to horizontal).
- **Symbols:** ringed interchange = Yatin decides; checklist with sparkle = playbook (skill) on Think, Plan, Design, Check, Build, Audit, Story; happy robot = sub-agent on Check, Review, Test, Fresh eyes only (Audit is a read-only skill). No word pills and no shield on the line (Yatin, 22 Dec 2026: cluttered); the shield stays in station descriptions. Icons: Lucide (ISC); the checklist and robot are drawn for this site.
- **States:** a "Not on this line" not-found page; with JavaScript off every station shows its description.

## Wording rules
- "Sub-agents I designed" (built with Claude), never "I wrote them". "4 independent checkers I designed": the 5th agent, Explore, is a search helper based on a built-in one, so it is not claimed or shown.
