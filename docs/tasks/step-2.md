# Step 2: one seamless page

Yatin decided 14 Dec 2026: Experience moves into the home page, so the whole site reads as one page you scroll up and down. Risk: Low (static page, no data). Nothing is published in this step.

Restated: Home and Experience become one page in this order: Intro → Results → How I work with AI → How I build products → Experience → Contact. A menu stays at the top while you scroll, shows where you are, and has a Copy email button. The old Experience address still works and lands on the Experience section. Content and design (A · The Line) stay the same; only the structure and the top menu change.

## Acceptance criteria (new; step 1's AC1–AC11 still apply, updated for one page)
- **AC12** Home is one page with sections in this order: intro, results, how I work with AI, how I build products, experience, contact. The Experience section has every role from AC4. No "door" link sends the reader to another page.
- **AC17** The customer story has six scenes on a line, Play/Pause and Next, and a written version that shows without the script.
- **AC13** A menu stays at the top of the screen while scrolling, with links "AI workflow", "How I build", "Experience", "Contact" that jump to those sections. The link for the section on screen is marked as current. A section's heading is not hidden under the menu after a jump.
- **AC14** The top menu has a "Copy email" button, visible as soon as the page opens; it copies the address and says "Email copied".
- **AC15** The old address `experience.html` takes the reader to the Experience section of the home page.
- **AC16** (added 14 Dec 2026, Yatin) Every page's footer says, in readable text (heading at least 22px, body at least 16px), "Built with Yatin's Product Builder Workflow", with a link to the workflow. The 2010–2015 block looks like the other roles (no shading, same year size).

## Decisions
- The expense-tracker side note moved to the end of "How I work with AI"; Yatin then removed it (14 Dec 2026).
- On narrow phones the four menu links scroll sideways inside the menu (the page itself never scrolls sideways).

## Tasks
- [x] T01 `tests/site.test.mjs` (AC12–AC15 first, see them fail; update AC1, AC4, AC5 and page lists)
- [x] T02 `index.html` (Experience section, sticky menu with Copy email, side note moved, door removed)
- [x] T03 [P] `assets/site.css` (sticky menu, current link, scroll offset, Experience heading levels)
- [x] T04 [P] `assets/site.js` (current-section marking, copy button at the top)
- [x] T05 `experience.html` (forwarding page to `index.html#experience`)
- [x] T06 `404.html` (same top menu)
- [x] T07 `README.md`, `CLAUDE.md`, `docs/learning.md`
- [x] T08 `assets/site.css`, `index.html`, `404.html`, `tests/site.test.mjs` (AC16: built-with footer; 2010–2015 styled like other roles)
