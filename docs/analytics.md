# Analytics plan (step 4)

**Google Analytics 4 only, and only for visitors who click Accept** (Yatin, 15 Dec 2026). Visitors who decline are not counted at all. Details and rules: `docs/tasks/step-4.md`. Status: built 15 Dec 2026, not yet live. Allowed values for tests: `tests/fixtures/analytics-values.mjs`.

## Naming
GA4 event names only allow letters, digits and underscores, so they use `object_verb` in snake_case (`section_viewed`). That is a deliberate change from the usual "Title Case" naming. Parameters are snake_case. Values are fixed lists only: no names, email or free text.
Global properties are left out: there is one site, one environment (local never sends), and GA4 records the device itself.

## Events (only after Accept)
| Event | Parameters | When |
|---|---|---|
| `page_view` (built in) | `page_location` = site address + only `utm_source` (`linkedin`, `naukri`, `cv`) and `utm_medium` (`referral`); nothing else from the arrival address | After Accept, or on load when already accepted |
| `element_clicked` | `element_name` (list below) | Click on a tracked element |
| `section_viewed` | `section_name` | Once per page view, first time on screen |
| `section_read` | `section_name`, `seconds` (whole number ≥ 1) | When the tab is hidden: active seconds since the last send |
| `scroll_depth` | `percent`: 25, 50, 75, 100 | Once per threshold per page view |

**`element_name` values:** `copy-email-top`, `copy-email-footer`, `email-intro`, `email-footer`, `linkedin-intro`, `linkedin-footer`, `menu-work-with-ai`, `menu-how-i-build`, `menu-experience`, `menu-contact`, `station-<name>` (the 10 station names in lower case, spaces as `-`), `see-the-workflow`, `github-intro`, `github-workflow`, `github-footer` (the public workflow repository).
**`section_name` values:** `intro`, `recent-wins`, `workflow`, `how-i-build`, `experience`, `contact`.

## Source codes
| Where the link lives | Address suffix |
|---|---|
| LinkedIn Featured | `?utm_source=linkedin&utm_medium=referral` |
| Naukri profile | `?utm_source=naukri&utm_medium=referral` |
| CV (all copies) | `?utm_source=cv&utm_medium=referral` |

No per-person codes (Yatin, 15 Dec 2026).

## North Star: contact intent
- **Definition:** of visitors who accepted, the share who click Copy email, an email link or a LinkedIn link.
- **Maths (GA4):** users with an `element_clicked` whose `element_name` starts with `copy-email`, `email` or `linkedin` ÷ all users, same dates.
- **Thresholds (opinion, to revisit after the first month):** green ≥ 5%, red < 2%. Judge only after 100 users.
- **Limit:** covers only visitors who accept; the true total is unknown.

## Supporting measures
- **Reach:** share of users with `section_viewed` for Experience and Contact.
- **Reading:** average `section_read` seconds per section (Explorations).
- **Sources:** users by `utm_source`.
- **Depth:** share of users reaching each `scroll_depth`.
