# Step 3: visit analytics (GoatCounter): REMOVED 15 Dec 2026

Yatin removed all tracking on 15 Dec 2026 (GoatCounter shows no time on page or per section). The build is in git commit 87b1917 and can be reused by any tool. Everything below is the old plan, kept for reference.

Yatin decided 15 Dec 2026 (planned on Opus; build on Sonnet). Risk: Medium (adds a third-party script to the public site; privacy). Nothing is published without Yatin's OK.

Restated: count visits anonymously so Yatin can see where visitors come from (LinkedIn, Naukri, CV, a person he sent a link to), which sections they see and what they click. No names, no cookies, no consent banner.

## Decisions (Yatin, 15 Dec 2026)
- **Tool: GoatCounter** (hosted, free for "reasonable public usage", a personal website is named as fine; no cookies; click events; reads `ref`, `src`, `source` or `utm_source`; checked on goatcounter.com 15 Dec 2026). Backup: Umami Cloud Hobby (free, 100K events a month, 6-month retention). Cloudflare Web Analytics ruled out (no click events).
- **Yatin creates the GoatCounter account himself** and gives only the site code (public, it sits in the page). Claude never handles the password.
- **Short tag, cleaned after counting (option B):** links carry `?ref=<code>`; after GoatCounter has counted the visit, the page removes `?ref=…` from the address bar. Shared or bookmarked links are then plain.
- **Codes:**
  - Fixed public codes: `li` (LinkedIn Featured), `nk` (Naukri profile and the Naukri CV copy), `cv` (general CV, hidden behind the plain link text).
  - Personal shares: channel letter + day + month + 2-digit year: `w` WhatsApp, `l` LinkedIn message, `e` email. Example `w161226` = WhatsApp, 16 Dec 2026. A second share on the same channel the same day adds `b`, `c` (`w161226b`). Never reuse a code. Never put a name in a code.
  - Who each code is: Yatin's private list, outside this repo (phone Notes or the career folder). Never in this repo.
- **Not tracked:** names or identity, every scroll, mouse movement, session recordings, anything typed.

## Acceptance criteria (step 1 and 2 ACs still apply)
- **AC17** The home page and the not-found page load the GoatCounter script for Yatin's site code, async, and the page works the same if the script is blocked or JavaScript is off.
- **AC18** Visits from localhost, 127.0.0.1 or file pages are not sent to GoatCounter (tests and local previews never count).
- **AC19** A visit to `/?ref=<code>` is counted with that code as its source, and afterwards the address bar shows the same address without `ref` (any `#section` kept). Without `ref`, the address is untouched.
- **AC20** Clicks are counted as events with readable names: both Copy email buttons, the email links, the LinkedIn links, each top-menu link, each workflow station, "See the workflow".
- **AC21** Each section (Recent wins, Workflow, How I build, Experience, Contact) is counted at most once per page visit, when it comes into view.
- **AC22** The footer says, in small but legible text (11px, Yatin 15 Dec 2026), that visits are counted anonymously with GoatCounter, with no cookies and no personal data.
- **AC23** No name, private term or personal code list appears in the repo (AC10 still passes).

## Tasks
- [x] T00 Yatin: create the GoatCounter account, send the site code (done 15 Dec 2026: `yatinbodke`). Check in GoatCounter settings how to ignore his own visits.
- [x] T01 `tests/analytics.test.mjs` (new; real count.js copy in `tests/fixtures/`, network stubbed), AC6/AC7 in `tests/site.test.mjs` now allow the one counting script: AC17–AC23 first, see them fail (stub the GoatCounter script in tests; no real network calls).
- [x] T02 `index.html`, `404.html`: script tag, click event names, footer privacy line.
- [x] T03 `assets/site.js`: skip counting on local hosts, count once then remove `ref` from the address bar, section-view events.
- [ ] T04 Check live before saying done (after Yatin's OK to push): a `?ref=` test visit appears in GoatCounter; link previews (WhatsApp, LinkedIn) are not counted; country and device shown or not.
- [ ] T05 Private, outside repo: CV copies in the career folder: general CV link with hidden `?ref=cv`, Naukri copy with `?ref=nk` (plain visible text).
- [x] T06 `README.md`, `CLAUDE.md`, `docs/learning.md`.
- [ ] T07 Yatin: change LinkedIn Featured to `?ref=li`, Naukri to `?ref=nk`; test once that Naukri keeps the `?ref` part.

## Open
- Where Yatin keeps his private code list (who each code is): phone Notes, a spreadsheet, or asking Claude to add the row. Not chosen yet (15 Dec 2026); Claude recommended phone Notes. Ask before T07. Never in this repo.
- Whether GoatCounter still records the source when `ref` is removed right after the count (test in T03/T04; fallback: send the count manually with the code before cleaning).

## Built (15 Dec 2026, not pushed)
- Script tag with `no_onload`: `assets/site.js` sends the page view itself (so `?ref=` is still in the address when counted, with the code as the referrer), then removes `ref` from the address. A code must be 1–20 letters, digits, `_` or `-`; anything else is dropped (still cleaned). Gives up on a blocked script after 5 s (at once if the script reports an error).
- Click names (`data-goatcounter-click`): `copy-email-top`, `copy-email-footer`, `email-intro`, `email-footer`, `linkedin-intro`, `linkedin-footer`, `menu-work-with-ai`, `menu-how-i-build`, `menu-experience`, `menu-contact`, `station-<name>`, `see-the-workflow`. Section views: `view-recent-wins`, `view-workflow`, `view-how-i-build`, `view-experience`, `view-contact`.
- Local visits: GoatCounter's own script ignores localhost, 127.x, private addresses and file pages (checked in its source); AC18 runs that real code.
- Own visits: visit the live site once with `#toggle-goatcounter` added to the address in each browser you use; it stops counting that browser (documented by GoatCounter, checked in count.js).
- Event titles: GoatCounter fills a click's title from the element's HTML; names (the path) are the readable part. shortcut: no custom titles, add `data-goatcounter-title` if the dashboard looks messy.
