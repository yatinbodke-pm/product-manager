# Check-plan, step 4 (Google Analytics + consent banner): run 1, 15 Dec 2026

Verdict: **Fix first** (5 High, 0 Critical). Sources: own check, plus fresh eyes (plan-reviewer, read-only; did not read option E CSS, so F12 is unchecked).
Coverage: rules with an AC 7 of 7. ACs with a task: tasks are by file and cite no AC ids (13 ACs all fall under T02 to T05). ACs with a test: step not built.
Dropped: reviewer's F8 (runner would execute the fixture): checked here, `node --test tests/` ran only `*.test.mjs`, so the fixture is safe.

## High
| ID | Source | Where | Finding | Fix |
|---|---|---|---|---|
| H1 | own | AC4.12 vs AC4.2/AC4.5 | AC4.12 says every event parameter comes from a fixed list, but `page_location` carries the arrival address, including any other query text a link carries (R4 risk). | Build `page_location` as origin + path + only `utm_source` (linkedin, naukri, cv) and `utm_medium` (referral); drop other query parts and anything off the list. AC4.12: "page_location is exempt only in that form". |
| F1 | fresh eyes | AC4.13; 404.html:16 | 404 page loads site.js; consent is stored per origin, so a stored "granted" would start GA4 on the 404 page. | site.js starts analytics only if the page has the banner element; 404 test stores "granted" first. |
| F2 | fresh eyes | AC4.1, AC4.4, T02 fake | The fake script sets no cookies, so "no `_ga` cookie" and "cookies gone" prove nothing. | Fake sets `_ga` and `_ga_N64S9HDCKS` on load. |
| F3 | fresh eyes | AC4.9; browser.mjs:81 | `errors()` counts Log errors; a blocked script logs "Failed to load resource", so "no console errors" cannot pass. | Test ignores the log entry for the blocked URL; site.js adds `onerror` that does nothing. |
| F4 | fresh eyes | Privacy text vs R7, AC4.11 | Text omits source (utm), country and device, which GA4 records. | Add "where you came from, your country and your device type" (Yatin approves wording). |

## Medium (settle during the build)
F5 no request-stub helper listed (add `stub()` with DevTools Fetch to T02) · F6 host rule maps only portfolio.test, so a failed stub reaches real Google (add `MAP * ~NOTFOUND, EXCLUDE portfolio.test`; check in the build) · F7 http portfolio.test has no clipboard: use it only in analytics.test.mjs · F9 AC4.7 60 s idle needs a clock (performance.now) and a way to fake tab hidden · F10 skip-list lets the live ID run on tunnels, forks, mirrors: allow only yatinbodke-pm.github.io and portfolio.test · F11 bottom bar can cover footer/Privacy: bottom padding while shown · F12 AC4.8 320 px / 35%: test at 320x568 (check in the build) · F13 Decline then Accept on one page unspecified · F14 Accept mid-page: does the current section and passed scroll steps count? · F15 section_name ≠ section ids (top→intro, results→recent-wins, approach→how-i-build, workflow, experience, contact→contact); also "section_viewed first time on screen" vs reading-line rule: use the reading-line rule for both · F16 banner goes after the footer, outside main (AC12 order check) · F17 focus after a choice · F18 T00 repeats itself and CLAUDE.md says admin done: one checklist for Yatin, include data-sharing settings off.

## Low
F19 "I never see who you are" unchecked (IP) · F20 key `portfolio-analytics-consent` · F21 AC4.5 wording (same path, query minus utm, same hash) · F22 "older than 183 days" · F23 define scroll % and floor seconds · F24 define gtag/dataLayer in site.js · F25 Cookie settings hidden until JS runs · F26 one extra URL, rel="noopener" · F27 value lists in a test fixture, linked from the doc · F28 privacy text: mention saved choice and 6-month re-ask · F29 step-4.md line 34 "r1" → option E · F30 CLAUDE.md consequence 2 → "add the Privacy section" (no old "no cookies" line exists) · F31 deleting `_ga` on the shared github.io host: accept · F32 `transport_type: 'beacon'` for section_read on page hide (check in the build) · F33 scroll_depth overlaps section_viewed (Yatin's choice) · F34 judge after "50 users or 8 weeks".
