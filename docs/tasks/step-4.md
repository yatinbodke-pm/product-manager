# Step 4: Google Analytics with a consent banner

Planned 15 Dec 2026 on Opus (`/plan-app`). Build on Sonnet with `/build-step`. Status: **Verified** 15 Dec 2026: reviewer no must-fix, tester Ready with known issues, accepted by Yatin. Not pushed until he says so. To switch analytics off later: `git revert` this one commit (see CLAUDE.md).
Risk: **High** (third-party script and cookies on a live public site; privacy text must be true). The reviewer agent runs after the build.
Nothing goes online without Yatin's OK.

## Problem and success
- Problem: Yatin can't see where visitors come from, or what they read and click.
- Success: within 2 weeks of going live, Yatin can answer "which source sent visitors who accepted, and which sections did they read, and for how long?"
- Stage: production (live site, real visitors).

## Decisions (Yatin, 15 Dec 2026)
1. **Google Analytics 4 (GA4) only.** Every visitor gives a clear choice first. No cookieless counter: Yatin dropped GoatCounter (dashboard hard to read) and Umami (he does not want anything recorded without consent). Accepted trade-off: visitors who decline or ignore the banner are not counted at all, so there is no total visit count.
2. **Basic consent mode.** Nothing from Google loads until Accept. Advanced mode was rejected: it sends Google pings from people who declined, and its estimates need over 1,000 declined events a day (Google's threshold, checked 15 Dec 2026).
3. **What GA4 records (after Accept):** page view with source, country and device (built into GA4), every tracked click, each section viewed, **time spent in each section**, **scroll depth 25 / 50 / 75 / 100%**. Not chosen: recordings or heatmaps (needs another tool), time to first click.
4. **Source codes: public only**, as standard tracking codes: `utm_source=linkedin`, `naukri` or `cv`, with `utm_medium=referral`. No per-person codes.
5. **GA4 retention: 2 months** (Yatin changed it from 14, 15 Dec 2026: keep the minimum; the built-in aggregated reports are not affected). Set in GA4 admin by Yatin.
6. **Cookie life: 13 months, not prolonged by new visits** (Google's default is 2 years; CNIL recommends at most 13 months, from memory). Set in code, see the config call below.
7. **Design: option E** in `consent-options.html`, removed 22 Dec 2026, in git history (A's black signage strip with B's big question heading; A's Privacy section with the black PRIVACY plate). Approved by Yatin 15 Dec 2026.

## Design choices made here (zero-decision rule: the build makes no other choices)
- **Where it runs:** skipped on `localhost`, `127.0.0.1`, `[::1]` and `file:` pages (no banner, nothing loads). Tests visit the site as `http://portfolio.test:<port>` (Chrome maps that name to the local server), so the real code path runs while every request to Google is stubbed. No test reaches the internet.
- **The 404 page** has no banner and no analytics. It loads `site.js` too, so `site.js` starts nothing unless the page contains the banner element (a stored "granted" choice must not start GA4 there).
- **Consent storage:** `localStorage` key `portfolio-analytics-consent` = `{"choice":"granted"|"denied","at":"<ISO date>"}`. The banner shows again when no choice is stored or the choice is older than 6 months (183 days). If `localStorage` fails (some private windows), the banner shows on each page load and Accept works for that page only.
- **Loading GA4 after Accept:** `site.js` inserts `https://www.googletagmanager.com/gtag/js?id=<G-ID>` (async), then runs, in order:
  `gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'})`,
  `gtag('js', new Date())`,
  `gtag('config', G-ID, {page_location: <built as in Address cleaning>, allow_google_signals:false, allow_ad_personalization_signals:false, cookie_expires:34128000, cookie_update:false})` (34128000 s = 395 days, about 13 months; `cookie_expires` and `cookie_update` checked in Google's docs 15 Dec 2026: default 63072000 s = 2 years, and `cookie_update:false` stops each visit extending the cookie).
  The Measurement ID is a constant at the top of `site.js` (it is public by design).
- **Decline, or changing to Decline later:** `gtag('consent','update',{analytics_storage:'denied'})` if GA4 was loaded, set `window['ga-disable-<G-ID>'] = true`, stop sending custom events, and delete the `_ga` and `_ga_*` cookies (path `/`, with and without the host as the domain). The page does not reload.
- **Address cleaning:** on load, `site.js` keeps the arrival address in memory, then removes `utm_source` and `utm_medium` from the address bar straight away (other query parts and the `#section` are kept). GA4 still gets the source because it is given `page_location` even if Accept comes later on that page. **`page_location` is built, not copied:** site origin + path + only `utm_source` (one of `linkedin`, `naukri`, `cv`) and `utm_medium` (`referral`); every other query part, any other value and the `#section` are left out (R4: nothing from a link's own text reaches Google). Without utm parts the address in the bar is untouched.
- **GA4 custom events** are listed in `docs/analytics.md`. Tracked elements carry a `data-track` attribute with their name (step 3's names reused).
- **"Time in a section"** uses the same rule as the top menu: the section whose top is above the reading line (menu height + 30% of the screen); at the very bottom it is Contact. Time counts only while the tab is visible **and** the visitor scrolled, tapped, clicked, moved the mouse or pressed a key in the last 60 s. `shortcut: 60 s idle cut-off; tune if reading times look too short.` Totals are sent when the page is hidden (`visibilitychange` to hidden or `pagehide`), as the seconds since the last send, so a visitor who switches tabs and comes back is not counted twice.
- **Banner:** a bar at the bottom of the screen, not a pop-up. It does not block the page, does not trap keyboard focus, and has two buttons of the same size and style ("Accept", "Decline"). It never covers the top menu's Copy email. Its look comes from `/design-options` (r1 file in `docs/design/`) before the build. With JavaScript off it never shows, and nothing from Google loads.
- **Privacy section:** a new block `id="privacy"` inside the footer of `index.html`, with a "Cookie settings" button that reopens the banner. The "Built with…" block stays.
- **GA4 admin settings** (Yatin, task T00) remove double counting: turn off enhanced measurement for scrolls, outbound clicks, site search, form interactions, video and file downloads, and **page changes based on browser history events** (otherwise cleaning the address or clicking menu links would count extra page views). Turn off Google signals. Set retention to 2 months.

## Wording (approved by Yatin 15 Dec 2026; build it exactly)
- **Banner** (`role="region"`, label "Cookie choice"):
  - Heading: "Can I count your visit?"
  - Text: "I’d love to see which parts of my profile people find useful, so I can keep making them better. Google Analytics sets cookies for this, and I never see who you are." followed by the link **Privacy** (to `#privacy`).
  - Buttons: **Accept**, **Decline**.
- **Privacy section** (black plate label "Privacy"):
  - Paragraph 1: "I’d love to know which parts of my profile are useful to you, so I can keep making them better. Nothing is counted unless you say yes. If you do, Google Analytics keeps small cookies in your browser for up to 13 months and shows me which sections people read, for how long, how far they scroll and what they click, plus where they came from, their approximate location and their device. Google deletes the detailed data after 2 months, and I never see your name or anything you type."
  - Paragraph 2: "This site is run by me, Yatin Bodke. Google processes this data for me and may do so outside your country. Thank you for visiting."
  - Button **Cookie settings** (reopens the banner). Link **How Google uses this data** → `https://policies.google.com/technologies/partner-sites`.
  - No cookie-names table and no invitation to email (Yatin, 15 Dec 2026).
- **Status line** after a choice made through Cookie settings (`role="status"`): "Google Analytics is off. Your choice is saved." or "Google Analytics is on. Your choice is saved."
- **If a visitor emails asking to delete their data** (private reply, not on the site): Yatin cannot identify anyone in GA4; point them to Cookie settings → Decline, and say detailed data is deleted after 2 months.

## Rules
- R1 Nothing from Google loads, and no Google cookie is set, before the visitor clicks Accept.
- R2 The visitor can change their choice at any time from the Privacy section, and Decline removes Google's cookies.
- R3 Accept and Decline are equally easy: same size, same style, one click each.
- R4 No personal data is sent: no names, no email, nothing typed, no per-person codes.
- R5 The site works the same if Google's script is blocked, and with JavaScript off.
- R6 Local previews and tests never send data to Google.
- R7 The privacy text says exactly what the code does.

## Acceptance criteria (steps 1–2 ACs still apply; step 3 ACs are retired)
- **AC4.1 (R1)** Given a first visit, When the home page has loaded and 3 s have passed with no click on the banner, Then no request has gone to any `google` or `googletagmanager` address and `document.cookie` holds no `_ga` cookie.
- **AC4.2 (R1)** Given the banner, When Accept is clicked, Then the gtag script is requested once, the consent default and config calls run in the order above, a page view is sent with `page_location` built as in Address cleaning, including `utm_source`, and the banner hides. On the next page load the banner does not show and GA4 loads without a click.
- **AC4.3 (R2)** Given Decline is clicked, Then nothing from Google loads, the banner hides, and on reload it stays hidden. Given the stored choice is 184 days old, Then the banner shows again.
- **AC4.4 (R2)** Given a visitor who accepted, When they click "Cookie settings" then Decline, Then `_ga` and `_ga_*` cookies are gone, no further GA4 event is sent from that page, and the status line reads "Google Analytics is off. Your choice is saved."
- **AC4.5** Given the home page loads with `?utm_source=linkedin&utm_medium=referral#experience`, Then the address bar shows `/#experience` (utm parts removed, section kept) before any choice; When Accept is then clicked, the page view's `page_location` is the site address plus `utm_source=linkedin&utm_medium=referral` and nothing else (an extra `?x=1` on arrival never reaches Google). Without utm parts, the address is untouched.
- **AC4.6** Given Accept, Then each listed click sends `element_clicked` with its `element_name`; each section sends `section_viewed` once per page view; each scroll threshold 25/50/75/100 sends `scroll_depth` once per page view.
- **AC4.7** Given Accept, a visitor spends at least 3 s with Experience on screen while active, When the tab is hidden, Then `section_read` is sent with `section_name: "experience"` and `seconds` ≥ 3. When the tab returns and is hidden again, only the new seconds are sent. Time while inactive for over 60 s, or while the tab is hidden, is not counted.
- **AC4.8 (R3)** Accept and Decline have the same width, height, font and colours; both are reachable by Tab and work with Enter and Space; the banner has `role="region"` and the label "Cookie choice"; focus is not trapped; at 320 px wide the banner takes at most 35% of the screen height, there is no sideways scroll, and it does not cover the top menu.
- **AC4.9 (R5)** With JavaScript off, no banner shows and the Privacy section is still readable. With the gtag script blocked, Accept still hides the banner and saves the choice, and the page throws no errors (the test ignores the browser's own "failed to load" log line for the blocked address; `site.js` adds an empty `onerror` handler).
- **AC4.10 (R6)** On `127.0.0.1` and `localhost`, no banner shows and no request goes to Google (AC7 still passes unchanged).
- **AC4.11 (R7)** The banner and Privacy section show the exact approved text above. The Privacy section has the "Cookie settings" button and the Google link; AC6 allows that one extra outside link.
- **AC4.12 (R4)** No event parameter holds an email address, a name or free text: all parameter values come from fixed lists in `docs/analytics.md`; the one exception is `page_location`, which must equal the site address plus at most `utm_source` (linkedin|naukri|cv) and `utm_medium=referral` (checked by the test, including an arrival with extra query text). AC10 still passes.
- **AC4.13** The 404 page shows no banner and loads nothing from Google, even when `analytics-consent` is already stored as granted.

## Tasks
- [x] T00 **Yatin** (settings confirmed by Yatin 15 Dec 2026: only page views on in enhanced measurement, retention 2 months) (free, no password shared): create a GA4 property and web data stream for `https://yatinbodke-pm.github.io/product-manager/`; send only the Measurement ID (`G-…`). **Received 15 Dec 2026: `G-N64S9HDCKS`.** Google's install snippet loaded `gtm.js?id=G-…` with no `config` line; the build uses the documented `gtag/js?id=` loader instead (check Google's current docs at build time) and never pastes Google's snippet into the page, since it would load before consent. Admin settings: retention 2 months, Google signals off, custom definitions registered (Yatin, 15 Dec 2026). Enhanced measurement trimmed: Yatin to confirm. In Admin: retention 2 months (changed from 14, done 15 Dec 2026); Google signals off; enhanced measurement as listed above (keep page views on, turn the rest off); register custom dimensions `element_name`, `section_name`, `percent` (event scope) and custom metric `seconds` (unit: seconds).
- [x] T01 `/design-options` for the banner and the Privacy section: done 15 Dec 2026, Yatin chose E and approved the wording above (`consent-options.html`, removed 22 Dec 2026, in git history; A, B, C, D and F kept for comparison).
- [x] T02 Tests first, see them fail: `tests/analytics.test.mjs` (new; step 3's version in commit 87b1917 shows the network-stubbing pattern), `tests/fixtures/gtag-fake.js` (new: a tiny stand-in that records `dataLayer` calls and, when it loads, sets `_ga` and `_ga_N64S9HDCKS` cookies so the cookie checks prove something; Google's real script is not copied), `tests/helpers/browser.mjs` (launch option for `--host-resolver-rules="MAP portfolio.test 127.0.0.1"`; `errors()` can ignore the "failed to load" log line of one blocked address), `tests/site.test.mjs` (AC6 allows the Google policy link).
- [x] T03 `index.html`: banner markup (hidden by default), Privacy section in the footer, `data-track` names.
- [x] T04 `assets/site.js`: local-host skip, consent storage, banner and Cookie settings, GA4 load after Accept, Decline and cookie removal, address cleaning, GA4 custom events.
- [x] T05 `assets/site.css`: banner and Privacy styles from the chosen design (design tokens only).
- [x] T06 `README.md`, `CLAUDE.md`, `docs/learning.md`, `docs/analytics.md` (mark built).
- [ ] T07 After Yatin's OK to push: check live. GA4 Realtime shows an Accept visit with source `linkedin`; no `_ga` cookie before Accept (browser dev tools). Own visits: click Decline in each of Yatin's browsers.
- [ ] T08 **Yatin:** update the links: LinkedIn Featured, Naukri profile and CV copies get `?utm_source=linkedin|naukri|cv&utm_medium=referral` (the CV copies sit in the private career folder, outside this repo).

## Settled during the build (15 Dec 2026)
- Tests open the site as `http://portfolio.test:<port>`; a request helper (`withGoogle` in `tests/analytics.test.mjs`) pauses every request: local ones continue, the gtag address gets the stand-in, anything else is recorded and blocked, and each test fails if one was recorded.
- Analytics runs only on `yatinbodke-pm.github.io` and `portfolio.test`; on any other host (localhost, 127.0.0.1) the banner, Cookie settings button and address cleaning are all off. The Cookie settings button is hidden until the script runs it (and stays hidden on other hosts).
- Section names: `top`→`intro`, `results`→`recent-wins`, `approach`→`how-i-build`, others unchanged. `section_viewed` uses the reading-line rule; the page bottom is Contact.
- Decline then Accept on one page: `ga-disable` is cleared, a consent update to granted is sent, the script is never requested twice. Accept halfway down reports the section on screen and the scroll steps already passed, once.
- Scroll % = (scrollY + window height) ÷ page height; 100 means within 2 px of the bottom. Reading seconds are floored; the leftover fraction carries to the next send; zero is not sent. Time is measured with `performance.now` ticks every second plus a final credit when the tab is hidden. `section_read` carries `transport_type: 'beacon'` (Google's documented way to send on page exit; not re-read in the docs this session).
- Banner sits after the footer, outside `main`; the page gets bottom padding while it shows; at 320 px wide the text and heading are a little smaller so it stays under 35% of the screen. After a choice, focus goes to Cookie settings without scrolling; reopening moves focus to the banner. Status line only after a choice made through Cookie settings.
- Query parts other than the two source codes stay exactly as they arrived (no re-encoding).
- Value lists live in `tests/fixtures/analytics-values.mjs`; test host rule is in `tests/helpers/browser.mjs`.
- Checked in Google's docs 15 Dec 2026 (search snippets): `cookie_expires` default 2 years (seconds), `cookie_update:false` keeps the first-visit expiry, `window['ga-disable-<ID>']` stops sending, and GA4 does not log or store individual IP addresses (so "I never see who you are" holds).

## To check during the build (not yet checked)
- Google's current statement on IP addresses in GA4, so "I never see who you are" stays true.
- That the `_ga` and `_ga_<id>` cookies actually expire after about 13 months in a real browser once `cookie_expires` is set (check in dev tools at T07).
- CNIL's 13-month cookie recommendation (from memory).

Not covered by this step: recordings and heatmaps; per-person codes; counting visitors who decline.
