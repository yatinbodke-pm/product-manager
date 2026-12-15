// Acceptance tests for step 4: Google Analytics behind a consent banner (docs/tasks/step-4.md). Run: npm test
// The site is opened as http://portfolio.test:<port> (Chrome maps that name to the local server), so the real analytics code runs.
// Every request that is not to this machine is paused: Google's script is answered by a tiny stand-in (tests/fixtures/gtag-fake.js),
// anything else is recorded and blocked. No test ever reaches the internet.
import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { startServer } from '../scripts/serve.mjs';
import { launch } from './helpers/browser.mjs';
import { ELEMENT_NAMES, SECTION_NAMES, PERCENTS } from './fixtures/analytics-values.mjs';

const GA_ID = 'G-N64S9HDCKS';
const GTAG_URL = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
const KEY = 'portfolio-analytics-consent';
const FAKE = Buffer.from(readFileSync(new URL('./fixtures/gtag-fake.js', import.meta.url), 'utf8')).toString('base64');
const POLICY = 'https://policies.google.com/technologies/partner-sites';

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
beforeEach(async () => {
  await page.send('Network.clearBrowserCookies');
  await page.send('Storage.clearDataForOrigin', { origin: site, storageTypes: 'local_storage' });
});

const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (check, what, ms = 5000) => {
  const end = Date.now() + ms;
  while (Date.now() < end) { if (await check()) return; await pause(40); }
  assert.fail(`timed out waiting for ${what}`);
};

// Pauses every request. Local ones go on, Google's script gets the stand-in (or is blocked), everything else is recorded and blocked.
async function withGoogle({ blockScript = false } = {}, run) {
  const seen = { google: [], stray: [] };
  const onPaused = (m) => {
    if (m.method !== 'Fetch.requestPaused') return;
    const { requestId, request } = m.params;
    const host = new URL(request.url).hostname;
    if (host === 'portfolio.test' || host === '127.0.0.1' || host === 'localhost' || request.url.startsWith('data:')) {
      page.send('Fetch.continueRequest', { requestId });
    } else if (request.url === GTAG_URL) {
      seen.google.push(request.url);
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
const bannerShown = () => visible('#consent');
const calls = async () => JSON.parse(await page.eval(`JSON.stringify((window.dataLayer || []).map((a) => Array.from(a)))`));
const events = async (name) => (await calls()).filter((c) => c[0] === 'event' && (!name || c[1] === name)).map((c) => ({ name: c[1], ...c[2] }));
const cookies = () => page.eval('document.cookie');
const stored = () => page.eval(`localStorage.getItem(${JSON.stringify(KEY)})`);
const noNavigation = () => page.eval(`document.addEventListener('click', (e) => e.preventDefault(), true)`);
const accept = () => page.click('#consent [data-consent="granted"]');
const decline = () => page.click('#consent [data-consent="denied"]');
const configCall = async () => (await calls()).find((c) => c[0] === 'config');
async function seedChoice(choice, daysOld) {
  await page.goto(`${site}/robots.txt`); // a plain page on the same address, only to write the stored choice
  const at = new Date(Date.now() - daysOld * 86400000).toISOString();
  await page.eval(`localStorage.setItem(${JSON.stringify(KEY)}, JSON.stringify({ choice: ${JSON.stringify(choice)}, at: ${JSON.stringify(at)} }))`);
}
async function reachBanner(url = `${site}/index.html`, opts) {
  await page.goto(url, opts);
  await until(bannerShown, 'the banner');
}
const scrollToSection = (id) => page.eval(`(() => { const el = document.getElementById(${JSON.stringify(id)}); const h = document.querySelector('header').offsetHeight;
  scrollTo({ top: ${id === 'contact'} ? document.documentElement.scrollHeight : el.getBoundingClientRect().top + scrollY - h, behavior: 'instant' }); })()`);

test('AC4.1 Before any click, nothing goes to Google and no _ga cookie is set', async () => {
  await withGoogle({}, async (seen) => {
    await reachBanner();
    await pause(3000);
    assert.deepEqual(seen.google, []);
    assert.doesNotMatch(await cookies(), /_ga/);
    assert.equal(await page.eval(`typeof window.__gtagLoads`), 'undefined');
    assert.equal(await page.eval(`document.querySelectorAll('script[src*="google"]').length`), 0);
  });
});

test('AC4.2 Accept loads Google once, in the agreed order; the choice is kept for the next visit', async () => {
  await withGoogle({}, async (seen) => {
    await reachBanner(`${site}/index.html?utm_source=linkedin&utm_medium=referral`);
    await accept();
    await until(async () => seen.google.length === 1 && !(await bannerShown()), 'the script request and a hidden banner');
    await until(async () => (await calls()).length >= 3, 'the three setup calls');
    const c = await calls();
    assert.deepEqual(c[0], ['consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' }]);
    assert.equal(c[1][0], 'js');
    assert.deepEqual(c[2], ['config', GA_ID, { page_location: `${site}/index.html?utm_source=linkedin&utm_medium=referral`,
      allow_google_signals: false, allow_ad_personalization_signals: false, cookie_expires: 34128000, cookie_update: false }]);
    assert.equal(JSON.parse(await stored()).choice, 'granted');
    await until(async () => /_ga=/.test(await cookies()), 'the _ga cookie');
    // Next visit: no banner, no click, Google loads by itself.
    await page.goto(`${site}/index.html`);
    await until(async () => seen.google.length === 2, 'the script on the next visit');
    assert.equal(await bannerShown(), false);
    assert.equal((await configCall())[2].page_location, `${site}/index.html`);
  });
});

test('AC4.3 Decline loads nothing and is remembered; a choice older than 183 days asks again', async () => {
  await withGoogle({}, async (seen) => {
    await reachBanner();
    await decline();
    await until(async () => !(await bannerShown()), 'the banner to hide');
    assert.equal(JSON.parse(await stored()).choice, 'denied');
    await page.goto(`${site}/index.html`);
    await pause(1500);
    assert.equal(await bannerShown(), false, 'stays hidden on reload');
    assert.deepEqual(seen.google, []);
    await seedChoice('denied', 182);
    await page.goto(`${site}/index.html`);
    await pause(800);
    assert.equal(await bannerShown(), false, '182 days old is still fine');
    await seedChoice('denied', 184);
    await reachBanner();
    await seedChoice('granted', 184); // a lapsed choice: the banner asks again and leaves no Google cookies behind
    await page.eval(`document.cookie = '_ga=GA1.1.1.1; path=/'; document.cookie = '_ga_N64S9HDCKS=x; path=/'`);
    await reachBanner();
    assert.doesNotMatch(await cookies(), /_ga/);
    assert.deepEqual(seen.google, []);
  });
});

test('AC4.4 Scrolling while declined is not remembered: a later Accept still reports the section and the time owed is dropped', async () => {
  await withGoogle({}, async () => {
    await reachBanner();
    await accept();
    await until(async () => (await events('section_viewed')).length === 1, 'the first section');
    await pause(1600); // some intro reading time is owed
    const reopen = () => page.eval(`document.getElementById('cookie-settings').click()`); // a script click, so the page does not scroll
    await reopen();
    await decline();
    await scrollToSection('experience'); await pause(300);
    await reopen();
    await accept();
    await until(async () => (await events('section_viewed')).some((e) => e.section_name === 'experience'), 'Experience to be reported after the re-Accept');
    await hideTab(true);
    await pause(300);
    assert.deepEqual((await events('section_read')).filter((e) => e.section_name === 'intro'), [], 'seconds from before the Decline are not sent');
  });
});

test('AC4.4 Cookie settings then Decline removes the cookies and stops every event; Accept again works without a second script', async () => {
  await withGoogle({}, async (seen) => {
    await reachBanner();
    await accept();
    await until(async () => /_ga=/.test(await cookies()) && /_ga_N64S9HDCKS=/.test(await cookies()), 'both cookies');
    assert.equal(await visible('#cookie-settings'), true);
    await page.click('#cookie-settings');
    assert.equal(await bannerShown(), true);
    assert.equal(await page.eval(`document.activeElement.closest('#consent') !== null`), true, 'focus moves into the reopened banner');
    await decline();
    await until(async () => !/_ga/.test(await cookies()), 'the cookies to go');
    assert.equal(await bannerShown(), false);
    assert.equal(await page.eval(`document.activeElement.id`), 'cookie-settings', 'focus returns to Cookie settings');
    assert.equal(await page.eval(`document.getElementById('consent-status').textContent`), 'Google Analytics is off. Your choice is saved.');
    assert.equal(await page.eval(`window['ga-disable-${GA_ID}']`), true);
    assert.ok((await calls()).some((c) => c[0] === 'consent' && c[1] === 'update' && c[2].analytics_storage === 'denied'));
    const before = (await calls()).length;
    await noNavigation();
    await page.click('header [data-copy]');
    await page.click('.a-st[data-name="Plan"] button');
    await scrollToSection('contact');
    await page.eval(`document.dispatchEvent(new Event('visibilitychange'))`);
    await pause(800);
    assert.equal((await calls()).length, before, 'nothing sent after Decline');
    // Change of mind on the same page.
    await page.click('#cookie-settings');
    await accept();
    await until(async () => (await page.eval(`window['ga-disable-${GA_ID}']`)) === false, 'sending to be switched on again');
    assert.equal(await page.eval(`document.getElementById('consent-status').textContent`), 'Google Analytics is on. Your choice is saved.');
    assert.ok((await calls()).some((c) => c[0] === 'consent' && c[1] === 'update' && c[2].analytics_storage === 'granted'));
    assert.equal(seen.google.length, 1, 'the script was requested once');
    assert.equal(await page.eval('window.__gtagLoads'), 1);
  });
});

test('AC4.5 Source codes leave the address bar at once; Google only gets the allowed ones', async () => {
  await withGoogle({}, async () => {
    // The agreed example: utm parts go, the section stays.
    await reachBanner(`${site}/index.html?utm_source=linkedin&utm_medium=referral#experience`);
    assert.equal(await page.eval('location.pathname + location.search + location.hash'), '/index.html#experience');
    await accept();
    await until(async () => !!(await configCall()), 'the page view');
    assert.equal((await configCall())[2].page_location, `${site}/index.html?utm_source=linkedin&utm_medium=referral`);
    // Extra query text stays in the bar but never reaches Google.
    await page.send('Network.clearBrowserCookies');
    await page.send('Storage.clearDataForOrigin', { origin: site, storageTypes: 'local_storage' });
    await reachBanner(`${site}/index.html?x=1&utm_source=cv&utm_medium=referral&email=a@b.co&name=Jo%20Smith#workflow`);
    assert.equal(await page.eval('location.search + location.hash'), '?x=1&email=a@b.co&name=Jo%20Smith#workflow');
    await accept();
    await until(async () => !!(await configCall()), 'the page view');
    assert.equal((await configCall())[2].page_location, `${site}/index.html?utm_source=cv&utm_medium=referral`);
    const all = JSON.stringify(await calls());
    assert.doesNotMatch(all, /a@b\.co|Jo(%20| )Smith|x=1|#workflow/);
    // An unlisted source is dropped; no utm parts means the address is untouched.
    await page.send('Storage.clearDataForOrigin', { origin: site, storageTypes: 'local_storage' });
    await reachBanner(`${site}/index.html?utm_source=somebody-private&utm_medium=referral`);
    assert.equal(await page.eval('location.search'), '');
    await accept();
    await until(async () => !!(await configCall()), 'the page view');
    assert.equal((await configCall())[2].page_location, `${site}/index.html?utm_medium=referral`);
    await page.send('Storage.clearDataForOrigin', { origin: site, storageTypes: 'local_storage' });
    await reachBanner(`${site}/index.html?x=2#approach`);
    assert.equal(await page.eval('location.search + location.hash'), '?x=2#approach');
  });
});

test('AC4.6 Clicks, sections and scroll depth are sent once as planned', async () => {
  await withGoogle({}, async () => {
    await reachBanner();
    await accept();
    await until(async () => (await events('section_viewed')).length === 1, 'the first section');
    await noNavigation();
    const clicks = [['header [data-copy]', 'copy-email-top'], ['#contact [data-copy]', 'copy-email-footer'], ['.a-hero a[href^="mailto"]', 'email-intro'],
      ['#contact a.a-email', 'email-footer'], ['.a-hero a[href*="linkedin"]', 'linkedin-intro'], ['#contact a.a-li', 'linkedin-footer'],
      ['header nav a[href="#workflow"]', 'menu-work-with-ai'], ['header nav a[href="#approach"]', 'menu-how-i-build'],
      ['header nav a[href="#experience"]', 'menu-experience'], ['header nav a[href="#contact"]', 'menu-contact'], ['.a-made a', 'see-the-workflow'], ['.a-hero a[href*="github.com"]', 'github-intro'], ['.a-repo a', 'github-workflow'], ['.a-made a[href*="github.com"]', 'github-footer'],
      ...['Think', 'Plan', 'Design', 'Check', 'Build', 'Review', 'Test', 'Fresh eyes', 'Audit', 'Story'].map((n) => [`.a-st[data-name="${n}"] button`, `station-${n.toLowerCase().replace(/ /g, '-')}`])];
    for (const [selector, name] of clicks) {
      const had = (await events('element_clicked')).length;
      await page.click(selector);
      await until(async () => (await events('element_clicked')).length === had + 1, `a click event for ${name}`);
      assert.equal((await events('element_clicked')).at(-1).element_name, name);
    }
    assert.deepEqual((await events('element_clicked')).map((e) => e.element_name).sort(), clicks.map((c) => c[1]).sort());
    assert.deepEqual([...new Set(ELEMENT_NAMES)].sort(), clicks.map((c) => c[1]).sort(), 'the test covers every listed element');
  });
});

test('AC4.6 Each section is reported once, in reading order; scroll depth 25/50/75/100 once each', async () => {
  await withGoogle({}, async () => {
    await reachBanner();
    await accept();
    await until(async () => (await events('section_viewed')).length === 1, 'the first section');
    assert.deepEqual((await events('scroll_depth')), [], 'nothing at the top');
    for (const id of ['top', 'results', 'workflow', 'approach', 'experience', 'contact']) {
      await scrollToSection(id);
      await pause(250);
    }
    await scrollToSection('top'); await pause(250);
    await scrollToSection('experience'); await pause(250);
    assert.deepEqual((await events('section_viewed')).map((e) => e.section_name), SECTION_NAMES);
    assert.deepEqual((await events('scroll_depth')).map((e) => e.percent), PERCENTS);
  });
});

test('AC4.6 Accepting halfway down counts the section on screen and the scroll steps already passed', async () => {
  await withGoogle({}, async () => {
    await reachBanner();
    await scrollToSection('experience');
    await pause(300);
    await accept();
    await until(async () => (await events('section_viewed')).length >= 1, 'a section');
    assert.deepEqual((await events('section_viewed')).map((e) => e.section_name), ['experience']);
    const depths = (await events('scroll_depth')).map((e) => e.percent);
    assert.ok(depths.length >= 2 && depths.length <= 4 && depths[0] === 25 && depths.every((p, i) => PERCENTS[i] === p), `steps passed: ${depths}`);
    await scrollToSection('contact'); await pause(300);
    const after = (await events('scroll_depth')).map((e) => e.percent);
    assert.deepEqual(after, PERCENTS, 'each step once, none repeated');
  });
});

const hideTab = (hidden) => page.eval(`(() => { for (const k of ['hidden']) Object.defineProperty(document, k, { configurable: true, get: () => ${hidden} });
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => ${hidden ? "'hidden'" : "'visible'"} });
  document.dispatchEvent(new Event('visibilitychange')); })()`);

test('AC4.7 Reading time in a section is sent when the tab is hidden, and only the new seconds the next time', async () => {
  await withGoogle({}, async () => {
    await reachBanner();
    await accept();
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
  await withGoogle({}, async () => {
    // A clock the test controls: performance.now only moves when the test says so.
    const { identifier } = await page.send('Page.addScriptToEvaluateOnNewDocument', { source: 'window.__t = 1000; performance.now = () => window.__t;' });
    try {
    await reachBanner();
    await accept();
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

test('AC4.8 Accept and Decline look the same, work from the keyboard, and the banner stays out of the way', async () => {
  await withGoogle({}, async () => {
    await reachBanner(`${site}/index.html`, { width: 320, height: 568 });
    const look = await page.eval(`[...document.querySelectorAll('#consent [data-consent]')].map((b) => { const r = b.getBoundingClientRect(), c = getComputedStyle(b);
      return [b.textContent.trim(), r.width, r.height, c.fontSize, c.fontWeight, c.color, c.backgroundColor, c.borderColor]; })`);
    assert.deepEqual(look.map((l) => l[0]), ['Accept', 'Decline']);
    assert.deepEqual(look[0].slice(1), look[1].slice(1), 'same size and style');
    const box = await page.eval(`(() => { const b = document.getElementById('consent'), r = b.getBoundingClientRect(), h = document.querySelector('header').getBoundingClientRect();
      return { height: r.height, top: r.top, headerBottom: h.bottom, role: b.getAttribute('role'), label: b.getAttribute('aria-label'), modal: b.hasAttribute('aria-modal'),
        over: document.documentElement.scrollWidth - document.documentElement.clientWidth, vh: innerHeight }; })()`);
    assert.ok(box.height <= box.vh * 0.35, `banner is ${box.height}px of ${box.vh}px`);
    assert.ok(box.top >= box.headerBottom, 'banner does not cover the top menu');
    assert.deepEqual([box.role, box.label, box.modal, box.over], ['region', 'Cookie choice', false, 0]);
    // A first-time keyboard visitor meets the choice straight after the skip link, not at the end of the page.
    await page.goto(`${site}/index.html`, { width: 320, height: 568 });
    await until(bannerShown, 'the banner');
    await page.eval('document.body.focus()');
    await page.press('Tab');
    assert.equal(await page.eval(`document.activeElement.className`), 'skip');
    await page.press('Tab');
    assert.equal(await page.eval(`document.activeElement.getAttribute('href')`), '#privacy', "the banner's Privacy link is next");
    await page.press('Tab');
    assert.equal(await page.eval(`document.activeElement.dataset.consent`), 'granted', 'then Accept');
    // Keyboard: Tab moves from Accept to Decline (no trap); Space on Decline and Enter on Accept both work.
    await page.eval(`document.querySelector('#consent [data-consent="granted"]').focus()`);
    await page.press('Tab');
    assert.equal(await page.eval(`document.activeElement.dataset.consent`), 'denied');
    await page.press(' ');
    await until(async () => !(await bannerShown()), 'Space to decline');
    assert.equal(JSON.parse(await stored()).choice, 'denied');
    await page.send('Storage.clearDataForOrigin', { origin: site, storageTypes: 'local_storage' });
    await reachBanner();
    await page.eval(`document.querySelector('#consent [data-consent="granted"]').focus()`);
    await page.press('Enter');
    await until(async () => !(await bannerShown()), 'Enter to accept');
    assert.equal(JSON.parse(await stored()).choice, 'granted');
  });
});

test('AC4.8 A link focused with the keyboard is not left under the banner', async () => {
  await withGoogle({}, async () => {
    await reachBanner();
    await page.eval(`document.querySelector('footer .a-made a').focus()`);
    await page.eval(`new Promise(r => { let last = -1; const tick = () => { if (scrollY === last) r(); else { last = scrollY; setTimeout(tick, 100); } }; tick(); })`);
    const gap = await page.eval(`document.getElementById('consent').getBoundingClientRect().top - document.activeElement.getBoundingClientRect().bottom`);
    assert.ok(gap >= 0, `focused link is ${gap}px above the banner`);
  });
});

test('AC4.8 The banner never hides the end of the page', async () => {
  await withGoogle({}, async () => {
    await reachBanner();
    await scrollToSection('contact');
    await pause(200);
    const gap = await page.eval(`(() => { const last = document.querySelector('footer .a-made a').getBoundingClientRect(), b = document.getElementById('consent').getBoundingClientRect();
      return b.top - last.bottom; })()`);
    assert.ok(gap >= 0, `last link is ${gap}px above the banner`);
  });
});

test('AC4.9 With JavaScript off there is no banner and the Privacy section can be read', async () => {
  await page.goto(`${site}/index.html`, { js: false });
  assert.equal(await bannerShown(), false);
  assert.equal(await visible('#privacy'), true);
  assert.equal(await visible('#cookie-settings'), false, 'the button does nothing without JavaScript, so it stays hidden');
  assert.match(await page.eval(`document.getElementById('privacy').textContent`), /Nothing is counted unless you say yes/);
});

test('AC4.9 If Google’s script is blocked, Accept still works and nothing breaks', async () => {
  await withGoogle({ blockScript: true }, async (seen) => {
    await reachBanner();
    await accept();
    await until(async () => seen.google.length === 1, 'the blocked request');
    await until(async () => !(await bannerShown()), 'the banner to hide');
    assert.equal(JSON.parse(await stored()).choice, 'granted');
    await page.click('.a-st[data-name="Plan"] button');
    await scrollToSection('contact');
    await pause(500);
    assert.equal(await page.eval(`document.querySelector('#station-panel h3').textContent`), 'Plan');
    assert.deepEqual(page.errors('googletagmanager.com'), []);
  });
});

test('AC4.10 On localhost and 127.0.0.1 there is no banner and nothing goes to Google, even with a stored choice', async () => {
  await withGoogle({}, async (seen) => {
    for (const origin of [local, `http://localhost:${port}`]) {
      await page.goto(`${origin}/robots.txt`);
      await page.eval(`localStorage.setItem(${JSON.stringify(KEY)}, JSON.stringify({ choice: 'granted', at: new Date().toISOString() }))`);
      await page.goto(`${origin}/index.html?utm_source=cv&utm_medium=referral`);
      await pause(1200);
      assert.equal(await bannerShown(), false, origin);
      assert.equal(await visible('#cookie-settings'), false, origin);
      assert.equal(await page.eval('location.search'), '?utm_source=cv&utm_medium=referral', `${origin}: address left alone`);
      assert.deepEqual(page.requests().filter((u) => !u.startsWith(origin)), [], origin);
      await page.eval(`localStorage.clear()`);
    }
    assert.deepEqual(seen.google, []);
  });
});

test('AC4.11 The banner and the Privacy section say exactly what was approved', async () => {
  await page.goto(`${local}/index.html`);
  const t = (sel) => page.eval(`[...document.querySelectorAll(${JSON.stringify(sel)})].map((e) => e.textContent.replace(/\\s+/g, ' ').trim())`);
  assert.deepEqual(await t('#consent h2'), ['Can I count your visit?']);
  assert.deepEqual(await t('#consent p'), ['I’d love to see which parts of my profile people find useful, so I can keep making them better. Google Analytics sets cookies for this, and I never see who you are. Privacy']);
  assert.equal(await page.eval(`document.querySelector('#consent p a').getAttribute('href')`), '#privacy');
  assert.deepEqual(await t('#consent [data-consent]'), ['Accept', 'Decline']);
  assert.equal(await page.eval(`document.getElementById('consent').parentElement.tagName`), 'BODY', 'the banner sits outside main');
  assert.deepEqual(await t('#privacy .a-ptag'), ['Privacy']);
  assert.deepEqual(await t('#privacy p:not([role="status"])'), [
    'I’d love to know which parts of my profile are useful to you, so I can keep making them better. Nothing is counted unless you say yes. If you do, Google Analytics keeps small cookies in your browser for up to 13 months and shows me which sections people read, for how long, how far they scroll and what they click, plus where they came from, their approximate location and their device. Google deletes the detailed data after 2 months, and I never see your name or anything you type.',
    'This site is run by me, Yatin Bodke. Google processes this data for me and may do so outside your country. Thank you for visiting.']);
  assert.equal((await t('#cookie-settings'))[0], 'Cookie settings');
  const link = await page.eval(`(() => { const a = document.querySelector('#privacy a[href^="https"]'); return [a.textContent.replace(/\\s+/g, ' ').trim(), a.getAttribute('href'), a.getAttribute('rel')]; })()`);
  assert.deepEqual(link, ['How Google uses this data (opens in a new tab)', POLICY, 'noopener']);
  assert.equal(await page.eval(`document.getElementById('consent-status').getAttribute('role')`), 'status');
  assert.equal(await page.eval(`document.getElementById('privacy').closest('footer') !== null`), true);
});

test('AC4.12 Events carry only values from the fixed lists; nothing typed or personal reaches Google', async () => {
  await withGoogle({}, async () => {
    await reachBanner(`${site}/index.html?utm_source=naukri&utm_medium=referral&name=Jo%20Smith&email=a@b.co`);
    await accept();
    await noNavigation();
    await page.click('header [data-copy]');
    await page.click('.a-st[data-name="Audit"] button');
    for (const id of ['workflow', 'experience', 'contact']) { await scrollToSection(id); await pause(300); }
    await hideTab(true);
    await pause(300);
    const all = await calls();
    const evs = all.filter((c) => c[0] === 'event');
    assert.ok(evs.length >= 6);
    const allowed = { element_clicked: { element_name: ELEMENT_NAMES }, section_viewed: { section_name: SECTION_NAMES }, scroll_depth: { percent: PERCENTS } };
    for (const [, name, params] of evs) {
      if (name === 'section_read') {
        assert.deepEqual(Object.keys(params).sort(), ['section_name', 'seconds', 'transport_type']);
        assert.ok(SECTION_NAMES.includes(params.section_name) && Number.isInteger(params.seconds) && params.seconds >= 1 && params.transport_type === 'beacon', JSON.stringify(params));
        continue;
      }
      assert.ok(allowed[name], `unexpected event ${name}`);
      const [key, list] = Object.entries(allowed[name])[0];
      assert.deepEqual(Object.keys(params), [key], name);
      assert.ok(list.includes(params[key]), `${name}: ${params[key]}`);
    }
    const config = all.find((c) => c[0] === 'config');
    assert.equal(config[2].page_location, `${site}/index.html?utm_source=naukri&utm_medium=referral`);
    assert.doesNotMatch(JSON.stringify(all), /Jo|a@b\.co|yatin\.bodke/);
  });
});

test('AC4.13 The not-found page shows no banner and loads nothing from Google, even with a stored “granted” choice', async () => {
  await withGoogle({}, async (seen) => {
    await seedChoice('granted', 1);
    await page.goto(`${site}/no-such-page`);
    await pause(1500);
    assert.equal(await page.eval(`document.getElementById('consent')`), null);
    assert.equal(await page.eval(`typeof window.dataLayer`), 'undefined');
    assert.deepEqual(seen.google, []);
    assert.doesNotMatch(await cookies(), /_ga/);
  });
});
