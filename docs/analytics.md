# Analytics plan

**Umami Cloud (free Hobby plan), everyone counted, no cookies, no banner** (Yatin, 22 Dec 2026; replaces Google Analytics, step 4). The footnote: "I count visits with Umami to see which parts of my profile are useful. No cookies, and I never see who you are." Loaded by `assets/site.js`, only on `www.yatinbodke.com`. Allowed values for tests: `tests/fixtures/analytics-values.mjs`.

Website ID `577e39c5-2f25-48c5-9f74-a4d5d1c9c7e7` (public by design). Free plan: 100k events a month, 6 months of history.

## Events
| Event | Data | When |
|---|---|---|
| page view (built in) | address without `#`, referrer, browser, device, approximate location | On load |
| `element_clicked` | `element_name` | Click on a tracked element |
| `section_viewed` | `section_name` | Once per page view, first time on screen |
| `section_read` | `section_name`, `seconds` (whole number ≥ 1) | When the tab is hidden: active seconds since the last send |
| `scroll_depth` | `percent`: 25, 50, 75, 100 | Once per threshold per page view |

**`element_name` values:** `story-play`, `story-next`, `story-listen`, `story-think`, `story-plan`, `story-build`, `story-show`, `story-decide`, `copy-email-top`, `copy-email-footer`, `email-intro`, `email-footer`, `linkedin-intro`, `linkedin-footer`, `menu-work-with-ai`, `menu-how-i-build`, `menu-experience`, `menu-contact`, `menu-cv`, `cv-intro` (both open the CV PDF), `station-<name>` (the 10 station names in lower case, spaces as `-`), `see-the-workflow`, `github-intro`, `github-workflow`, `github-footer` (the public workflow repository).
**`section_name` values:** `intro`, `recent-wins`, `workflow`, `customer-story`, `how-i-build`, `experience`, `contact`.

No source codes and no per-person codes: the plain address is used everywhere (Yatin, 22 Dec 2026).
