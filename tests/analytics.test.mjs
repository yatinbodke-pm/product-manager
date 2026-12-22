// Acceptance tests for analytics: Umami, no cookies, no banner (docs/analytics.md). Run: npm test
// The site is opened as http://portfolio.test:<port> (Chrome maps that name to the local server), so the real analytics code runs.
// Every request that is not to this machine is paused: Umami's script is answered by a tiny stand-in (tests/fixtures/umami-fake.js),
// anything else is recorded and blocked. No test ever reaches the internet.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { startServer } from '../scripts/serve.mjs';
import { launch } from './helpers/browser.mjs';
import { ELEMENT_NAMES, SECTION_NAMES, PERCENTS } from './fixtures/analytics-values.mjs';

const CV_SHOWN = existsSync(new URL('../cv.pdf', import.meta.url)); // the CV can be hidden

const SCRIPT_URL = 'https://cloud.umami.is/script.js';
const SITE_ID = '577e39c5-2f25-48c5-9f74-a4d5d1c9c7e7';
const FAKE = Buffer.from(readFileSync(new URL('./fixtures/umami-fake.js', import.meta.url), 'utf8')).toString('base64');
const NOTE = 'I count visits with Umami to see which parts of my profile are useful. No cookies, and I never see who you are.';

let server, browser, page, port, site, local;
before(async () => {
  server = await startServer(0);
  port = server.address().port;
  site = `http://portfolio.test:${port}`;
  local = `http://127.0.0.1:${port}`;
  browser = await launch();
  page = await browser.newPage();
});
after(async () => { await browser?.close(); server?.close(); });
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (check, what, ms = 5000) => {
  const end = Date.now() + ms;
  while (Date.now() < end) { if (await check()) return; await pause(40); }
  assert.fail(`timed out waiting for ${what}`);
};

// Pauses every request. Local ones go on, Umami's script gets the stand-in (or is blocked), everything else is recorded and blocked.
async function withUmami({ blockScript = false } = {}, run) {
  const seen = { umami: [], stray: [] };
  const onPaused = (m) => {
    if (m.method !== 'Fetch.requestPaused') return;
    const { requestId, request } = m.params;
    const host = new URL(request.url).hostname;
    if (host === 'portfolio.test' || host === '127.0.0.1' || host === 'localhost' || request.url.startsWith('data:')) {
      page.send('Fetch.continueRequest', { requestId });
    } else if (request.url === SCRIPT_URL) {
      seen.umami.push(request.url);
      if (blockScript) page.send('Fetch.failRequest', { requestId, errorReason: 'BlockedByClient' });
      else page.send('Fetch.fulfillRequest', { requestId, responseCode: 200, body: FAKE,
        responseHeaders: [{ name: 'content-type', value: 'application/javascript' }] });
    } else {
      seen.stray.push(request.url);
      page.send('Fetch.failRequest', { requestId, errorReason: 'BlockedByClient' });
    }
  };
  page.listeners.add(onPaused);
  await page.send('Fetch.enable', { patterns: [{ urlPattern: '*' }] });
  try { await run(seen); assert.deepEqual(seen.stray, [], 'a request left for somewhere other than this machine or the stubbed script'); }
  finally { await page.send('Fetch.disable'); page.listeners.delete(onPaused); }
}

const visible = (sel) => page.eval(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); return !!e && e.offsetHeight > 0; })()`);
const calls = async () => JSON.parse(await page.eval(`JSON.stringify(window.__umami || [])`));
const events = async (name) => (await calls()).filter((c) => !name || c[0] === name).map((c) => ({ name: c[0], ...c[1] }));
const noNavigation = () => page.eval(`document.addEventListener('click', (e) => e.preventDefault(), true)`);
const open = async () => {
  await page.goto(`${site}/index.html`);
  await until(async () => (await events('section_viewed')).length >= 1, 'Umami and the first section');
};
const scrollToSection = (id) => page.eval(`(() => { const el = document.getElementById(${JSON.stringify(id)}); const h = document.querySelector('header').offsetHeight;
  scrollTo({ top: ${id === 'contact'} ? document.documentElement.scrollHeight : el.getBoundingClientRect().top + scrollY - h, behavior: 'instant' }); })()`);


test('U1 Umami loads once with the right site ID; no banner, no cookies, nothing from Google', async () => {
  await withUmami({}, async (seen) => {
    await open();
    assert.deepEqual(seen.umami, [SCRIPT_URL]);
    assert.deepEqual(await page.eval(`[...document.querySelectorAll('script[src^="http"]')].map((s) => [s.src, s.dataset.websiteId, s.dataset.excludeHash])`), [[SCRIPT_URL, SITE_ID, 'true']]);
    assert.equal(await page.eval(`document.getElementById('consent')`), null);
    assert.equal(await page.eval('document.cookie'), '');
  });
});

test('AC4.6 Clicks, sections and scroll depth are sent once as planned', async () => {
  await withUmami({}, async () => {
    await open();
    await until(async () => (await events('section_viewed')).length === 1, 'the first section');
    await noNavigation();
    const clicks = [['header [data-copy]', 'copy-email-top'], ['#contact [data-copy]', 'copy-email-footer'], ['.a-hero a[href^="mailto"]', 'email-intro'],
      ['#contact a.a-email', 'email-footer'], ['.a-hero a[href*="linkedin"]', 'linkedin-intro'], ['#contact a.a-li', 'linkedin-footer'],
      ['header nav a[href="#workflow"]', 'menu-work-with-ai'], ['header nav a[href="#approach"]', 'menu-how-i-build'],
      ['header nav a[href="#experience"]', 'menu-experience'], ['header nav a[href="#contact"]', 'menu-contact'], ...(CV_SHOWN ? [['header nav a[href="cv.pdf"]', 'menu-cv'], ['.a-hero a[href="cv.pdf"]', 'cv-intro']] : []), ['.a-made a', 'see-the-workflow'], ['.a-hero a[href*="github.com"]', 'github-intro'], ['.a-repo a', 'github-workflow'], ['.a-made a[href*="github.com"]', 'github-footer'],
      ...['Think', 'Plan', 'Design', 'Check', 'Build', 'Review', 'Test', 'Fresh eyes', 'Audit', 'Story'].map((n) => [`.a-st[data-name="${n}"] button`, `station-${n.toLowerCase().replace(/ /g, '-')}`]),
      ['.a-splay', 'story-play'], ['.a-snext', 'story-next'],
      ...['listen', 'think', 'plan', 'build', 'show', 'decide'].map((n) => [`.a-sline [data-track="story-${n}"]`, `story-${n}`])];
    for (const [selector, name] of clicks) {
      const had = (await events('element_clicked')).length;
      await page.click(selector);
      await until(async () => (await events('element_clicked')).length === had + 1, `a click event for ${name}`);
      assert.equal((await events('element_clicked')).at(-1).element_name, name);
    }
    assert.deepEqual((await events('element_clicked')).map((e) => e.element_name).sort(), clicks.map((c) => c[1]).sort());
    assert.deepEqual([...new Set(ELEMENT_NAMES)].filter((n) => CV_SHOWN || !['menu-cv', 'cv-intro'].includes(n)).sort(), clicks.map((c) => c[1]).sort(), 'the test covers every listed element');
  });
});

test('AC4.6 Each section is reported once, in reading order; scroll depth 25/50/75/100 once each', async () => {
  await withUmami({}, async () => {
    await open();
    await until(async () => (await events('section_viewed')).length === 1, 'the first section');
    assert.deepEqual((await events('scroll_depth')), [], 'nothing at the top');
    for (const id of ['top', 'results', 'workflow', 'story', 'approach', 'experience', 'contact']) {
      await scrollToSection(id);
      await pause(250);
    }
    await scrollToSection('top'); await pause(250);
    await scrollToSection('experience'); await pause(250);
    assert.deepEqual((await events('section_viewed')).map((e) => e.section_name), SECTION_NAMES);
    assert.deepEqual((await events('scroll_depth')).map((e) => e.percent), PERCENTS);
  });
});

const hideTab = (hidden) => page.eval(`(() => { for (const k of ['hidden']) Object.defineProperty(document, k, { configurable: true, get: () => ${hidden} });
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => ${hidden ? "'hidden'" : "'visible'"} });
  document.dispatchEvent(new Event('visibilitychange')); })()`);

test('AC4.7 Reading time in a section is sent when the tab is hidden, and only the new seconds the next time', async () => {
  await withUmami({}, async () => {
    await open();
    await scrollToSection('experience');
    await pause(3600);
    await hideTab(true);
    await until(async () => (await events('section_read')).some((e) => e.section_name === 'experience'), 'the reading time');
    const first = (await events('section_read')).filter((e) => e.section_name === 'experience');
    assert.equal(first.length, 1);
    assert.ok(Number.isInteger(first[0].seconds) && first[0].seconds >= 3 && first[0].seconds <= 5, `seconds ${first[0].seconds}`);
    await hideTab(false);
    await pause(2600);
    await hideTab(true);
    await until(async () => (await events('section_read')).filter((e) => e.section_name === 'experience').length === 2, 'the second send');
    const second = (await events('section_read')).filter((e) => e.section_name === 'experience')[1];
    assert.ok(second.seconds >= 1 && second.seconds <= 3, `only the new seconds: ${second.seconds}`);
  });
});

test('AC4.7 Time while the visitor is idle for over 60 s, or the tab is hidden, is not counted', async () => {
  await withUmami({}, async () => {
    // A clock the test controls: performance.now only moves when the test says so.
    const { identifier } = await page.send('Page.addScriptToEvaluateOnNewDocument', { source: 'window.__t = 1000; performance.now = () => window.__t;' });
    try {
    await open();
    await scrollToSection('experience');
    await pause(500);
    await page.eval('window.__t += 120000'); // two minutes with no activity
    await pause(1300);
    await hideTab(true);
    await pause(300);
    assert.deepEqual((await events('section_read')).filter((e) => e.section_name === 'experience'), [], 'idle time not counted');
    await page.eval('window.__t += 10000'); // hidden time
    await pause(1300);
    await hideTab(false);
    await page.eval(`document.dispatchEvent(new Event('mousemove'))`);
    await page.eval('window.__t += 4000'); // 4 s active and visible
    await pause(1300);
    await hideTab(true);
    await until(async () => (await events('section_read')).some((e) => e.section_name === 'experience'), 'the active seconds');
    const reads = (await events('section_read')).filter((e) => e.section_name === 'experience');
    assert.deepEqual(reads.map((e) => e.seconds), [4]);
    } finally { await page.send('Page.removeScriptToEvaluateOnNewDocument', { identifier }); }
  });
});

test('U2 Events carry only values from the fixed lists; nothing typed or personal is sent', async () => {
  await withUmami({}, async () => {
    await open();
    await noNavigation();
    await page.click('header [data-copy]');
    await page.click('.a-st[data-name="Audit"] button');
    for (const id of ['workflow', 'experience', 'contact']) { await scrollToSection(id); await pause(300); }
    await hideTab(true);
    await pause(300);
    const all = await calls();
    assert.ok(all.length >= 6);
    const allowed = { element_clicked: { element_name: ELEMENT_NAMES }, section_viewed: { section_name: SECTION_NAMES }, scroll_depth: { percent: PERCENTS } };
    for (const [name, params] of all) {
      if (name === 'section_read') {
        assert.deepEqual(Object.keys(params).sort(), ['section_name', 'seconds']);
        assert.ok(SECTION_NAMES.includes(params.section_name) && Number.isInteger(params.seconds) && params.seconds >= 1, JSON.stringify(params));
        continue;
      }
      assert.ok(allowed[name], `unexpected event ${name}`);
      const [key, list] = Object.entries(allowed[name])[0];
      assert.deepEqual(Object.keys(params), [key], name);
      assert.ok(list.includes(params[key]), `${name}: ${params[key]}`);
    }
    assert.doesNotMatch(JSON.stringify(all), /yatin/);
  });
});

test('U3 If Umami is blocked, the site works as normal', async () => {
  await withUmami({ blockScript: true }, async (seen) => {
    await page.goto(`${site}/index.html`);
    await until(async () => seen.umami.length === 1, 'the blocked request');
    await page.click('.a-st[data-name="Plan"] button');
    await scrollToSection('contact');
    await pause(500);
    assert.equal(await page.eval(`document.querySelector('#station-panel h3').textContent`), 'Plan');
    assert.deepEqual(page.errors('cloud.umami.is'), []);
  });
});

test('U4 Nothing is counted on localhost, 127.0.0.1 or the not-found page', async () => {
  await withUmami({}, async (seen) => {
    for (const url of [`${local}/index.html`, `http://localhost:${port}/index.html`, `${site}/no-such-page`]) {
      await page.goto(url);
      await pause(1000);
    }
    assert.deepEqual(seen.umami, []);
  });
});

test('U5 The footnote says exactly what was approved, small and not highlighted, also without JavaScript', async () => {
  await page.goto(`${local}/index.html`, { js: false, width: 320, height: 568 });
  assert.equal(await visible('#privacy'), true);
  const note = await page.eval(`(() => { const e = document.getElementById('privacy'), c = getComputedStyle(e);
    return [e.textContent.trim(), c.fontSize, c.fontWeight, c.backgroundColor, !!e.closest('footer'), document.documentElement.scrollWidth - document.documentElement.clientWidth]; })()`);
  assert.deepEqual(note, [NOTE, '12px', '400', 'rgba(0, 0, 0, 0)', true, 0]);
});
