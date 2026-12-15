# Check-plan, step 4: run 2 (re-check), 15 Dec 2026

Verdict: **Ready to build.** All 5 approved fixes landed; no new Critical or High.
- H1: `page_location` built from site address + whitelisted utm values (step-4.md config call, Address cleaning, AC4.2, AC4.5, AC4.12; docs/analytics.md `page_view` row). No other mention of the old "arrival address" as an outgoing value.
- F1: 404 rule and AC4.13 (stored "granted" case) updated.
- F2: fake script sets `_ga` and `_ga_N64S9HDCKS` (T02).
- F3: AC4.9 and T02 `errors()` ignore the blocked-address log line; empty `onerror` in site.js.
- F4: Privacy paragraph 1 adds source, country, device type in step-4.md and option E (docs/design/consent-options.html).
- Medium and Low items sit in CLAUDE.md "Settle during the build (step 4)".
No new findings.
