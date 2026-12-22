// Acceptance tests for steps 1 and 2 (see docs/tasks/step-1.md and step-2.md). Run: npm test
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { startServer } from '../scripts/serve.mjs';
import { launch } from './helpers/browser.mjs';

const PAGES = ['index.html', '404.html'];
const EMAIL = 'yatin.bodke@gmail.com';
const LINKEDIN = 'https://www.linkedin.com/in/yatinbodke/';
const GITHUB_REPO = 'https://github.com/yatinbodke-pm/yatins-product-builder-workflow';
const SITE_URL = 'https://www.yatinbodke.com/';
const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

let server, browser, page, base;
before(async () => {
  server = await startServer(0);
  base = `http://127.0.0.1:${server.address().port}`;
  browser = await launch();
  page = await browser.newPage();
});
after(async () => { await browser?.close(); server?.close(); });

const texts = (sel) => page.eval(`[...document.querySelectorAll(${JSON.stringify(sel)})].map(e => e.textContent.replace(/\\s+/g, ' ').trim())`);
const stationsWith = (sel) => page.eval(`[...document.querySelectorAll('.a-st')].filter(li => li.matches(${JSON.stringify(sel)})).map(li => li.dataset.name)`);

// The CV can be hidden; cv.pdf is present only while it is shown.
const CV_SHOWN = existsSync(new URL('../cv.pdf', import.meta.url));

test('AC1 Home shows every section with the approved content', async () => {
  await page.goto(`${base}/index.html`);
  assert.equal((await texts('h1'))[0], 'Yatin Bodke');
  assert.equal((await texts('.a-lede'))[0], 'AI-native product manager, with 17 years across product management and business analysis. I build with AI through my own Product Builder Workflow: ideas become tested products faster, checked independently at the key stages, with every product decision still mine.');
  assert.deepEqual(await texts('.a-lede .a-hl'), ['every product decision still mine']);
  assert.equal(await page.eval(`getComputedStyle(document.querySelector('.a-lede .a-hl')).textDecorationColor`), 'rgb(21, 89, 199)');
  assert.equal(await page.eval('document.title'), 'Yatin Bodke · AI-native product manager');
  assert.equal((await texts('#workflow h2'))[0], "Yatin's Product Builder Workflow");
  assert.deepEqual(await texts('.a-facts li'), ['10 stages', '9 skills (playbooks)', '4 independent checkers I designed', '1 rulebook for the AI']);
  assert.deepEqual(await page.eval(`[...document.querySelectorAll('.a-st')].map(li => li.dataset.name)`),
    ['Think', 'Plan', 'Design', 'Check', 'Build', 'Review', 'Test', 'Fresh eyes', 'Audit', 'Story']);
  assert.deepEqual(await stationsWith(':has(.k-agent)'), ['Check', 'Review', 'Test', 'Fresh eyes']);
  assert.deepEqual(await stationsWith(':has(.k-skill)'), ['Think', 'Plan', 'Design', 'Check', 'Build', 'Audit', 'Story']);
  assert.deepEqual(await stationsWith('.gate'), ['Think', 'Plan', 'Design', 'Test', 'Audit']);
  assert.match((await texts('.a-return'))[0], /^The loop back\./);
  assert.equal((await texts('#approach h2'))[0], 'How I build products');
  assert.deepEqual(await texts('#approach .a-plate'), ['Start with the vision and the why', 'Prove the problem, then choose what to build',
    'Start small, then grow', 'Write it down so everyone builds the same thing', 'One agreed way to decide what comes next', 'Keep everyone informed',
    'Let the data choose the next change', 'Check against reality, not assurances']);
  assert.deepEqual(await texts('.a-nums strong'), ['50–60% → ~10–15%', '0 → 3M+ a year', '2 services → 1', '~98% faster']);
  assert.equal((await texts('#experience h2'))[0], 'Experience');
  assert.equal(await page.eval(`document.body.textContent.includes('side note')`), false, 'side note removed (Yatin, 14 Dec 2026)');
  assert.equal((await texts('#contact h2'))[0], 'Contact');
});

test('AC2 A tapped station shows its description; one at a time; keyboard works', async () => {
  await page.goto(`${base}/index.html`);
  const state = () => page.eval(`({ pressed: [...document.querySelectorAll('.a-st button[aria-pressed="true"]')].map(b => b.closest('li').dataset.name),
    title: document.querySelector('#station-panel h3')?.textContent, body: document.querySelector('#station-panel')?.textContent })`);
  let s = await state();
  assert.deepEqual(s.pressed, ['Think']);
  assert.equal(s.title, 'Think');
  await page.click('.a-st[data-name="Test"] button');
  s = await state();
  assert.deepEqual(s.pressed, ['Test']);
  assert.equal(s.title, 'Test');
  assert.match(s.body, /A separate tester checks the step/);
  assert.match(s.body, /Checked by a sub-agent I designed: the tester\./);
  assert.match(s.body, /I accept each step\./);
  await page.eval(`document.querySelector('.a-st[data-name="Plan"] button').focus()`);
  await page.press('Enter');
  s = await state();
  assert.deepEqual(s.pressed, ['Plan']);
  assert.match(s.body, /Make the product decisions/);
});

test('AC3 With JavaScript off, every station description is visible', async () => {
  await page.goto(`${base}/index.html`, { js: false });
  const shown = await page.eval(`[...document.querySelectorAll('.a-st .a-desc')].filter(d => d.offsetHeight > 0).length`);
  assert.equal(shown, 10);
  assert.equal(await page.eval(`!!document.querySelector('#station-panel:not([hidden])')`), false);
  await page.goto(`${base}/index.html`);
  assert.equal(await page.eval(`[...document.querySelectorAll('.a-st .a-desc')].filter(d => d.offsetHeight > 0).length`), 0);
});

test('AC4 Experience lists roles newest first, with the 2010–2015 block', async () => {
  await page.goto(`${base}/index.html`);
  assert.deepEqual(await texts('.a-role > .a-role-meta .a-yrs'), ['2020–now', '2020', '2019–2020', '2018–2019', '2015–2018', '2010–2015']);
  assert.deepEqual(await texts('.a-early .yr'), ['2013–2015', '2011–2013', '2010–2011']);
  assert.deepEqual(await texts('.a-early .a-stops h4'), ['Senior Business Analyst', 'Business Analyst and onsite project coordinator', 'Software Programmer']);
  for (const width of [390, 1280]) {
    await page.goto(`${base}/index.html?w=${width}`, { width });
    const look = await page.eval(`[document.querySelector('.a-role'), document.querySelector('.a-early')].map(r => {
      const c = getComputedStyle(r), y = getComputedStyle(r.querySelector('.a-yrs'));
      return [c.backgroundColor, c.marginLeft, c.paddingLeft, y.fontSize]; })`);
    assert.deepEqual(look[1], look[0], `${width}px: 2010–2015 looks like the other roles`);
  }
});

test('AC5 Email and LinkedIn are easy to find on every page; Copy email works', async () => {
  for (const p of PAGES) {
    await page.goto(`${base}/${p}`);
    const c = await page.eval(`(() => {
      const mail = [...document.querySelectorAll('a[href="mailto:${EMAIL}"]')].filter(a => a.offsetHeight > 0);
      const navContact = [...document.querySelectorAll('header nav a')].find(a => a.textContent.trim() === 'Contact');
      const target = navContact && document.querySelector(navContact.getAttribute('href'));
      return { mailText: mail.map(a => a.textContent.trim()), linkedin: document.querySelectorAll('a[href="${LINKEDIN}"]').length,
        navTargetHasEmail: !!target && target.contains(mail.at(-1)) };
    })()`);
    assert.ok(c.mailText.includes(EMAIL), `${p}: visible email address`);
    assert.ok(c.linkedin >= 1, `${p}: LinkedIn link`);
    assert.equal(c.navTargetHasEmail, true, `${p}: nav Contact leads to the email`);
  }
  await page.goto(`${base}/index.html`);
  assert.equal(await page.eval(`!!document.querySelector('.a-hero a[href="mailto:${EMAIL}"]') && !!document.querySelector('.a-hero a[href="${LINKEDIN}"]')`), true);
  await browser.grantClipboard(base);
  await page.eval(`navigator.clipboard.writeText('')`);
  assert.equal(await page.eval(`!!document.querySelector('#contact [data-copy] svg')`), true, 'footer button has the mail icon like the top one');
  await page.click('#contact [data-copy]');
  await page.eval(`new Promise(r => setTimeout(r, 200))`);
  assert.equal((await texts('#contact [role="status"]'))[0], 'Email copied');
  assert.equal(await page.eval(`document.querySelector('#contact [data-copy]').textContent.trim()`), 'Email copied', 'footer button shows the result on itself');
  assert.equal(await page.eval('navigator.clipboard.readText()'), EMAIL);
});

test('AC6 Every internal link and anchor works; outside links are only LinkedIn, the public workflow repository and email', () => {
  for (const p of PAGES) {
    const html = read(p);
    const ids = (f) => new Set([...read(f).matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
    for (const [, attr] of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
      if (attr === SITE_URL) continue; // canonical address, not a link a reader follows
      if (/^https?:/.test(attr)) { assert.ok([LINKEDIN, GITHUB_REPO].includes(attr), `${p}: unexpected outside link ${attr}`); continue; }
      if (attr.startsWith('mailto:')) { assert.equal(attr, `mailto:${EMAIL}`, `${p}: mailto`); continue; }
      const [file, hash] = attr.split('#');
      const target = file || p;
      assert.ok(existsSync(new URL(`../${target}`, import.meta.url)), `${p}: missing file ${attr}`);
      if (hash) assert.ok(ids(target).has(hash), `${p}: missing anchor ${attr}`);
    }
  }
});

test('AC7 No requests to other sites and no console errors', async () => {
  for (const p of PAGES) {
    await page.goto(`${base}/${p}`);
    const outside = page.requests().filter((u) => !u.startsWith(base) && !u.startsWith('data:'));
    assert.deepEqual(outside, [], `${p}: outside requests`);
    assert.deepEqual(page.errors(), [], `${p}: console errors`);
  }
  await page.goto(`${base}/index.html`);
  assert.equal(await page.eval(`document.fonts.check('800 20px Archivo')`), true);
  assert.ok(page.requests().some((u) => u.endsWith('/assets/fonts/archivo.woff2')));
});

test('AC8 No sideways scrolling from 320 to 1280 px; line turns at 760 px', async () => {
  for (const p of PAGES) for (const width of [320, 360, 390, 768, 1024, 1280]) {
    await page.goto(`${base}/${p}`, { width });
    const over = await page.eval('document.documentElement.scrollWidth - document.documentElement.clientWidth');
    assert.equal(over, 0, `${p} at ${width}px`);
  }
  await page.goto(`${base}/index.html`, { width: 759 });
  assert.equal(await page.eval(`getComputedStyle(document.querySelector('.a-line')).display`), 'block');
  await page.goto(`${base}/index.html`, { width: 760 });
  assert.equal(await page.eval(`getComputedStyle(document.querySelector('.a-line')).display`), 'grid');
});

test('AC9 A missing page shows the not-found page with a way home', async () => {
  const url = `${base}/no-such-page`;
  await page.goto(url);
  assert.equal(page.status(url), 404);
  assert.match((await texts('h1'))[0], /Not on this line/);
  await page.click('main a.a-door');
  await page.waitFor('Page.loadEventFired').catch(() => {});
  assert.equal(await page.eval('location.pathname'), '/index.html');
});

test('AC10 No phone number or private place names in any text file (the CV PDF is the one exception)', () => {
  // Private terms (one per line) live in .private-terms, which is gitignored: this public repo never contains them.
  const file = new URL('../.private-terms', import.meta.url);
  const terms = existsSync(file) ? read('.private-terms').toLowerCase().split('\n').map((x) => x.trim()).filter(Boolean) : [];
  if (!terms.length) console.warn('AC10: no .private-terms file, so only the phone-number check ran');
  const tracked = execFileSync('git', ['ls-files', '-co', '--exclude-standard'], { cwd: new URL('..', import.meta.url), encoding: 'utf8' })
    .split('\n').filter((f) => /\.(html|md|mjs|css|js|json|txt|svg)$/.test(f));
  for (const f of tracked) {
    const text = read(f);
    assert.doesNotMatch(text, /(\+91[\s-]?)?\b[6-9]\d{9}\b/, `${f}: phone number`);
    for (const term of terms) assert.ok(!text.toLowerCase().includes(term), `${f}: private term found`);
  }
});

test('AC11 Accessibility basics on every page', async () => {
  for (const p of PAGES) {
    await page.goto(`${base}/${p}`);
    const a = await page.eval(`({ lang: document.documentElement.lang, h1: document.querySelectorAll('h1').length,
      skip: document.querySelector('a.skip')?.getAttribute('href'), main: !!document.querySelector('main#main'),
      unnamed: [...document.querySelectorAll('button, a')].filter(e => !e.textContent.trim() && !e.getAttribute('aria-label')).length })`);
    assert.deepEqual(a, { lang: 'en', h1: 1, skip: '#main', main: true, unnamed: 0 }, p);
    await page.press('Tab');
    const focus = await page.eval(`({ cls: document.activeElement.className, outline: getComputedStyle(document.activeElement).outlineStyle })`);
    assert.equal(focus.cls, 'skip', `${p}: skip link is first`);
    assert.notEqual(focus.outline, 'none', `${p}: focus is visible`);
  }
});

test('AC12 One page, sections in order, no door to another page', async () => {
  await page.goto(`${base}/index.html`);
  const order = await page.eval(`[...document.querySelectorAll('main > .a-in > section[id], footer[id]')].map(e => e.id)`);
  assert.deepEqual(order, ['top', 'results', 'workflow', 'story', 'approach', 'experience', 'contact']);
  assert.equal(await page.eval(`document.querySelectorAll('#experience .a-role').length`), 6);
  assert.equal(await page.eval(`[...document.querySelectorAll('a[href]')].filter(a => /\\.html/.test(a.getAttribute('href'))).length`), 0);
});

test('AC17 Customer story: six scenes, controls, written version without the animation', async () => {
  await page.goto(`${base}/index.html`);
  assert.deepEqual(await texts('.a-sline span'), ['Listen', 'Think', 'Plan', 'Build', 'Show', 'Decide']);
  assert.equal((await texts('.a-story-text li')).length, 13);
  assert.equal(await page.eval(`document.querySelector('.a-story-app').hidden`), false);
  await page.click('.a-snext');
  assert.deepEqual(await texts('.a-sline [aria-current="step"]'), ['Think']);
  assert.match((await texts('.a-say'))[0], /Why do you think they miss them\?/);
  assert.deepEqual(await texts('.a-splay'), ['Play']);
  assert.deepEqual(page.errors(), []);
});

test('AC13 The top menu stays on screen, marks the current section and does not cover headings', async () => {
  await page.goto(`${base}/index.html`);
  const nav = await page.eval(`[...document.querySelectorAll('header nav a')].map(a => [a.textContent.trim(), a.getAttribute('href')])`);
  assert.deepEqual(nav, [['AI workflow', '#workflow'], ['How I build', '#approach'], ['Experience', '#experience'], ['Contact', '#contact'], ...(CV_SHOWN ? [['CV', 'cv.pdf']] : [])]);
  for (const width of [390, 1280]) {
    await page.goto(`${base}/index.html`, { width });
    await page.click('header nav a[href="#experience"]');
    const s = await page.eval(`new Promise(r => { let last = -1; const tick = () => { if (scrollY === last) r(); else { last = scrollY; setTimeout(tick, 100); } }; tick(); })
      .then(() => ({ headerTop: document.querySelector('header').getBoundingClientRect().top,
        headerBottom: document.querySelector('header').getBoundingClientRect().bottom,
        headingTop: document.querySelector('#experience h2').getBoundingClientRect().top,
        current: [...document.querySelectorAll('header nav a[aria-current="true"]')].map(a => a.textContent.trim()) }))`);
    assert.equal(s.headerTop, 0, `${width}px: menu stays at the top`);
    assert.ok(s.headingTop >= s.headerBottom, `${width}px: heading below the menu (${s.headingTop} < ${s.headerBottom})`);
    assert.deepEqual(s.current, ['Experience'], `${width}px: current section`);
  }
  await page.eval(`scrollTo(0, 0)`);
  await page.eval(`new Promise(r => setTimeout(r, 150))`);
  assert.deepEqual(await page.eval(`[...document.querySelectorAll('header nav a[aria-current="true"]')].length`), 0, 'nothing current at the very top');
});

test('AC14 Copy email in the top menu works from the first screen', async () => {
  await page.goto(`${base}/index.html`);
  const btn = await page.eval(`(() => { const b = document.querySelector('header [data-copy]'); const r = b?.getBoundingClientRect();
    return b && { text: b.textContent.trim(), visible: r.height > 0 && r.top >= 0 && r.bottom <= innerHeight }; })()`);
  assert.deepEqual(btn, { text: 'Copy email', visible: true });
  await browser.grantClipboard(base);
  await page.eval(`navigator.clipboard.writeText('')`);
  await page.click('header [data-copy]');
  await page.eval(`new Promise(r => setTimeout(r, 200))`);
  assert.equal(await page.eval('navigator.clipboard.readText()'), EMAIL);
  assert.equal((await texts('header [role="status"]'))[0], 'Email copied');
});

test('AC15 The old Experience address lands on the Experience section', async () => {
  await page.goto(`${base}/experience.html`);
  const url = await page.eval(`new Promise(r => { const t = Date.now(); const tick = () => location.hash || Date.now() - t > 3000 ? r(location.pathname + location.hash) : setTimeout(tick, 50); tick(); })`);
  assert.equal(url, '/index.html#experience');
  for (const width of [390, 1280]) {
    await page.goto(`${base}/index.html?w=${width}#experience`, { width }); // a new query string forces a full load
    const gap = await page.eval(`document.fonts.ready.then(() => new Promise(r => requestAnimationFrame(() => r(
      document.querySelector('#experience h2').getBoundingClientRect().top - document.querySelector('header').getBoundingClientRect().bottom))))`);
    assert.ok(gap >= 0 && gap <= 80, `${width}px: Experience heading lands just under the menu (gap ${gap})`);
  }
});

test("AC16 Every page says, in readable text, that the site is built with Yatin's Product Builder Workflow", async () => {
  for (const [p, link] of [['index.html', '#workflow'], ['404.html', 'index.html#workflow']]) {
    await page.goto(`${base}/${p}`);
    const made = await page.eval(`(() => { const m = document.querySelector('footer .a-made'); if (!m) return null;
      const h = m.querySelector('.a-made-h');
      return { title: h.textContent.trim(), size: parseFloat(getComputedStyle(h).fontSize), body: parseFloat(getComputedStyle(m.querySelector('p:not(.a-made-h)')).fontSize),
        link: m.querySelector('a')?.getAttribute('href') }; })()`);
    assert.ok(made, `${p}: built-with block`);
    assert.equal(made.title, "Built with Yatin's Product Builder Workflow", p);
    assert.ok(made.size >= 22 && made.body >= 16, `${p}: readable sizes (${made.size}px, ${made.body}px)`);
    assert.equal(made.link, link, p);
  }
});

test('search: sitemap, robots and profile markup name the live address', async () => {
  const { readFile } = await import('node:fs/promises');
  const read = (f) => readFile(new URL(`../${f}`, import.meta.url), 'utf8');
  const home = 'https://www.yatinbodke.com/';
  assert.ok((await read('sitemap.xml')).includes(`<loc>${home}</loc>`));
  assert.ok((await read('robots.txt')).includes(`Sitemap: ${home}sitemap.xml`));
  const [, json] = (await read('index.html')).match(/<script type="application\/ld\+json">(.*?)<\/script>/s);
  const person = JSON.parse(json).mainEntity;
  assert.equal(person.name, 'Yatin Bodke');
  assert.equal(person.url, home);
  assert.ok(person.sameAs.includes('https://www.linkedin.com/in/yatinbodke/'));
});

test('AC34 A hidden CV leaves no link and no file', { skip: CV_SHOWN }, async () => {
  await page.goto(`${base}/index.html`);
  assert.equal(await page.eval(`document.querySelectorAll('a[href*="cv.pdf"]').length`), 0);
  assert.equal((await fetch(`${base}/cv.pdf`)).status, 404);
});

test('AC24 The CV opens as a PDF from the menu and from under the intro', { skip: !CV_SHOWN }, async () => {
  await page.goto(`${base}/index.html`);
  assert.deepEqual(await page.eval(`[...document.querySelectorAll('a[href="cv.pdf"]')].map(a => [a.textContent.trim(), a.dataset.track])`),
    [['CV', 'menu-cv'], ['View CV', 'cv-intro']]);
  assert.equal(readFileSync(new URL('../cv.pdf', import.meta.url)).subarray(0, 5).toString(), '%PDF-');
  const r = await fetch(`${base}/cv.pdf`);
  assert.deepEqual([r.status, r.headers.get('content-type')], [200, 'application/pdf']);
  for (const width of [320, 375, 390]) {
    await page.goto(`${base}/index.html`, { width });
    assert.equal(await page.eval(`(() => { const n = document.querySelector('header nav'); return n.scrollWidth - n.clientWidth; })()`), 0, `${width}px: all five menu items fit`);
  }
});

test('AC25 The story says "working demo" and shows the demo improving over three versions', async () => {
  await page.goto(`${base}/index.html`);
  const all = await page.eval('document.querySelector("#story").textContent');
  assert.match(all, /from their problem to a prototype, a working demo\./);
  assert.match(all, /Here’s a working demo\. Try it\./);
  assert.match(all, /We’ll keep improving it with you\. Once you approve, our team starts the detailed development\./);
  assert.doesNotMatch(all, /first (working )?demo/);
  const seen = [];
  for (const scene of ['listen', 'think', 'plan', 'build', 'show', 'decide']) {
    await page.click(`[data-track="story-${scene}"]`);
    seen.push(await page.eval(`document.querySelector('.a-board').textContent.match(/Version \\d/)?.[0] ?? ''`));
  }
  assert.deepEqual(seen, ['', '', '', 'Version 1', 'Version 2', 'Version 3']);
});

test('AC26 On a phone, the story controls, box and stage line fit on one screen', async () => {
  for (const [width, height] of [[375, 650], [390, 660]]) {
    await page.goto(`${base}/index.html`, { width, height });
    for (let n = 1; n <= 6; n++) {
      await page.eval(`document.querySelector('.a-sline li:nth-child(${n}) button').click()`);
      const s = await page.eval(`(() => { const a = document.querySelector('.a-story-app').getBoundingClientRect(), h = document.querySelector('.a-top').offsetHeight;
        return { need: a.height + h }; })()`);
      assert.ok(s.need <= height, `${width}px scene ${n}: needs ${s.need}px of ${height}`);
    }
  }
});

test('AC27 On a laptop, the story fits on one screen from its heading to the stage names', async () => {
  for (const [width, height] of [[1280, 720], [1440, 780]]) {
    await page.goto(`${base}/index.html`, { width, height });
    assert.equal(await page.eval(`(() => { const t = document.querySelector('.a-story .a-tag'); return Math.round(t.offsetHeight / parseFloat(getComputedStyle(t).lineHeight)); })()`), 1, `${width}px: subtitle on one line`);
    for (let n = 1; n <= 6; n++) {
      const need = await page.eval(`(() => { document.querySelector('.a-sline li:nth-child(${n}) button').click(); const r = (q) => document.querySelector(q).getBoundingClientRect();
        return r('.a-sline').bottom - r('#story-h').top + r('.a-top').height; })()`);
      assert.ok(need <= height, `${width}x${height} scene ${n}: needs ${need}px`);
    }
  }
});

test('AC28 On a phone, the highlighted stage stays clear of the Pause and Next buttons', async () => {
  await page.goto(`${base}/index.html`, { width: 390, height: 660 });
  const gap = await page.eval(`document.querySelector('.a-sline').getBoundingClientRect().top - document.querySelector('.a-sctl').getBoundingClientRect().bottom`);
  assert.ok(gap >= 20, `gap ${gap}px`);
});

test('AC29 On a laptop, the faces and picture are large inside a short story box', async () => {
  for (const [width, height] of [[1280, 720], [1440, 780], [1920, 1080]]) {
    await page.goto(`${base}/index.html`, { width, height });
    for (let n = 1; n <= 6; n++) {
      const s = await page.eval(`(() => { document.querySelector('.a-sline li:nth-child(${n}) button').click(); const r = (q) => document.querySelector(q).getBoundingClientRect();
        return { box: r('.a-stage').height, face: r('.a-client svg').width, picture: r('.a-board svg').width }; })()`);
      assert.ok(s.face >= 160 && s.picture >= 320 && s.box <= 300, `${width}x${height} scene ${n}: ${JSON.stringify(s)}`);
    }
  }
});

test('AC30 On a phone, the speaker still grows, and the story box is shorter with faces and picture no smaller', async () => {
  for (const [width, height] of [[375, 650], [390, 660]]) {
    await page.goto(`${base}/index.html`, { width, height });
    for (let n = 1; n <= 6; n++) {
      const s = await page.eval(`(() => { document.querySelector('.a-sline li:nth-child(${n}) button').click(); const q = (x) => document.querySelector(x);
        return { box: q('.a-stage').offsetHeight, face: q('.a-client svg').getBoundingClientRect().width, picture: q('.a-board svg').getBoundingClientRect().width }; })()`);
      assert.ok(s.box <= 385 && s.face >= 52 && s.picture >= 199, `${width}px scene ${n}: ${JSON.stringify(s)}`);
    }
    await page.eval(`new Promise(r => setTimeout(r, 500))`);
    assert.notEqual(await page.eval(`(() => { const w = document.querySelector('.a-who.on'); return w && getComputedStyle(w).transform; })()`), 'none', 'the speaker grows');
  }
});

test('AC31 How I build: the subtitle is one line and side-by-side black headings are the same size', async () => {
  for (const width of [760, 900, 1000, 1280, 1440]) {
    await page.goto(`${base}/index.html`, { width });
    const s = await page.eval(`({ sizes: [...document.querySelectorAll('#approach .a-plate')].map(e => e.offsetWidth + 'x' + e.offsetHeight),
      lines: (() => { const t = document.querySelector('#approach .a-tag'); return Math.round(t.offsetHeight / parseFloat(getComputedStyle(t).lineHeight)); })() })`);
    assert.equal(s.lines, 1, `${width}px: subtitle on one line`);
    for (let n = 0; n < s.sizes.length; n += 2) assert.equal(s.sizes[n], s.sizes[n + 1], `${width}px: pair ${n / 2 + 1}`);
  }
});

test('AC32 How I build: every step ends with a plain takeaway and no "A question I ask"', async () => {
  await page.goto(`${base}/index.html`);
  assert.equal(await page.eval(`document.querySelector('#approach').textContent.includes('question I ask')`), false);
  assert.equal(await page.eval(`document.querySelectorAll('#approach li > p.take:last-child strong').length`), 8);
  assert.doesNotMatch(await page.eval(`document.querySelector('#approach').textContent`), /senior management|data.protection/i);
});

test('AC33 On a laptop, short lines stay on one line and long paragraphs use two thirds of the page', async () => {
  for (const width of [1280, 1440]) {
    await page.goto(`${base}/index.html`, { width });
    const s = await page.eval(`(() => { const lines = (e) => Math.round(e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight));
      const q = (x) => document.querySelector(x);
      return { short: [lines(q('#workflow .a-tag')), lines(q('.a-repo .note'))], long: [lines(q('#experience .a-tag')), lines(q('.a-early-lede'))] }; })()`);
    assert.deepEqual(s.short, [1, 1], `${width}px`);
    assert.ok(s.long.every((n) => n <= 2), `${width}px: ${s.long}`);
  }
});
