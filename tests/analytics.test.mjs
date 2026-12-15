// Acceptance tests for step 3, visit analytics (see docs/tasks/step-3.md). Run: npm test
// They run GoatCounter's real count.js (tests/fixtures) with the network stubbed: no test ever reaches goatcounter.com.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { startServer } from '../scripts/serve.mjs';
import { launch } from './helpers/browser.mjs';

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const COUNT_JS = Buffer.from(read('tests/fixtures/goatcounter-count.js')).toString('base64');
const ENDPOINT = 'https://yatinbodke.goatcounter.com/count';

let server, browser, page, base;
before(async () => {
  server = await startServer(0);
  base = `http://127.0.0.1:${server.address().port}`;
  browser = await launch();
  page = await browser.newPage();
});
after(async () => { await browser?.close(); server?.close(); });

const until = async (check, what, ms = 4000) => {
  const end = Date.now() + ms;
  while (Date.now() < end) { if (check()) return; await new Promise((r) => setTimeout(r, 40)); }
  assert.fail(`timed out waiting for ${what}`);
};
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

// Serves count.js from the fixture (or blocks it) and records every hit GoatCounter would send.
// allowLocal: tests run on 127.0.0.1, which the real script ignores on purpose, so most tests switch that off.
async function withGoatCounter({ allowLocal = true, blockScript = false } = {}, run) {
  const hits = [];
  const onPaused = (m) => {
    if (m.method !== 'Fetch.requestPaused') return;
    const { requestId, request } = m.params;
    if (request.url.startsWith('https://gc.zgo.at/')) {
      if (blockScript) page.send('Fetch.failRequest', { requestId, errorReason: 'BlockedByClient' });
      else page.send('Fetch.fulfillRequest', { requestId, responseCode: 200, body: COUNT_JS,
        responseHeaders: [{ name: 'content-type', value: 'application/javascript' }] });
    } else {
      hits.push(Object.fromEntries(new URL(request.url).searchParams));
      page.send('Fetch.fulfillRequest', { requestId, responseCode: 204 });
    }
  };
  page.listeners.add(onPaused);
  await page.send('Fetch.enable', { patterns: [{ urlPattern: 'https://gc.zgo.at/*' }, { urlPattern: `${ENDPOINT}*` }] });
  const { identifier } = await page.send('Page.addScriptToEvaluateOnNewDocument',
    { source: allowLocal ? 'window.goatcounter = { allow_local: true }' : '' });
  try { await run(hits); } finally {
    await page.send('Page.removeScriptToEvaluateOnNewDocument', { identifier });
    await page.send('Fetch.disable');
    page.listeners.delete(onPaused);
  }
}
const ready = () => page.eval(`new Promise((r, f) => { const end = Date.now() + 3000; const t = setInterval(() => { if (window.goatcounter?.count) { clearInterval(t); r(true); } else if (Date.now() > end) { clearInterval(t); f(new Error('GoatCounter script never loaded')); } }, 20); })`);
const pageviews = (hits) => hits.filter((h) => h.e !== 'true');
const clicks = (hits) => hits.filter((h) => h.e === 'true' && !h.p.startsWith('view-'));
const events = (hits) => hits.filter((h) => h.e === 'true').map((h) => h.p);
const noNavigation = () => page.eval(`document.addEventListener('click', (e) => e.preventDefault(), true)`);

test('AC17 Both pages load the GoatCounter script for yatinbodke, async', () => {
  for (const f of ['index.html', '404.html']) {
    const tag = read(f).match(/<script[^>]*data-goatcounter=[^>]*>/)?.[0] ?? '';
    assert.match(tag, /data-goatcounter="https:\/\/yatinbodke\.goatcounter\.com\/count"/, f);
    assert.match(tag, /src="https:\/\/gc\.zgo\.at\/count\.js"/, f);
    assert.match(tag, /\sasync[\s>]/, f);
  }
});

test('AC17 The page works the same when the GoatCounter script is blocked', async () => {
  await withGoatCounter({ blockScript: true }, async () => {
    await page.goto(`${base}/index.html?ref=li`);
    assert.equal(await page.eval(`document.querySelector('h1').textContent`), 'Yatin Bodke');
    await page.click('.a-st:nth-child(2) button');
    assert.equal(await page.eval(`document.querySelector('#station-panel h3').textContent`), 'Plan');
    assert.deepEqual(page.errors().filter((e) => !e.includes('gc.zgo.at')), []);
    // With the script blocked the page gives up waiting for it after about 5 seconds, then tidies the address.
    let search = await page.eval('location.search');
    for (let i = 0; i < 150 && search !== ''; i++) { await pause(50); search = await page.eval('location.search'); }
    assert.equal(search, '', 'the address is still tidied');
  });
});

test('AC18 Visits from localhost are not sent to GoatCounter', async () => {
  await withGoatCounter({ allowLocal: false }, async (hits) => {
    await page.goto(`${base}/index.html?ref=li`);
    await ready();
    assert.equal(await page.eval('goatcounter.filter()'), 'localhost');
    await noNavigation();
    await page.click('header [data-copy]');
    await pause(400);
    assert.deepEqual(hits, []);
  });
});

test('AC19 A ?ref= visit is counted with its code, then the address bar is cleaned', async () => {
  await withGoatCounter({}, async (hits) => {
    await page.goto(`${base}/index.html?ref=li#workflow`);
    await until(() => pageviews(hits).length >= 1, 'the page view');
    assert.equal(pageviews(hits)[0].r, 'li');
    assert.equal(pageviews(hits)[0].q, '?ref=li', 'the code was still in the address when it was counted');
    assert.equal(await page.eval('location.search + location.hash'), '#workflow');
  });
});

test('AC19 Other query parts stay; no ref leaves the address alone; an odd code is dropped but still cleaned', async () => {
  await withGoatCounter({}, async (hits) => {
    await page.goto(`${base}/index.html?ref=w161226b&x=1`);
    await until(() => pageviews(hits).length === 1, 'the page view');
    assert.equal(pageviews(hits)[0].r, 'w161226b');
    assert.equal(await page.eval('location.search'), '?x=1');
    hits.length = 0;
    await page.goto(`${base}/index.html?x=2`);
    await until(() => pageviews(hits).length === 1, 'the page view');
    assert.equal(pageviews(hits)[0].r, undefined);
    assert.equal(await page.eval('location.search'), '?x=2');
    hits.length = 0;
    await page.goto(`${base}/index.html?ref=${encodeURIComponent('a b<c>')}`);
    await until(() => pageviews(hits).length === 1, 'the page view');
    assert.equal(pageviews(hits)[0].r, undefined, 'a code with spaces or symbols is not sent');
    assert.equal(await page.eval('location.search'), '');
  });
});

test('AC20 Clicks on contact links, the menu and "See the workflow" are counted with readable names', async () => {
  await withGoatCounter({}, async (hits) => {
    await page.goto(`${base}/index.html`);
    await until(() => pageviews(hits).length >= 1, 'the page view');
    await noNavigation();
    const targets = [
      ['header [data-copy]', 'copy-email-top'],
      ['.a-hero a[href^="mailto:"]', 'email-intro'],
      ['.a-hero a[href*="linkedin.com"]', 'linkedin-intro'],
      ['header nav a[href="#workflow"]', 'menu-work-with-ai'],
      ['header nav a[href="#approach"]', 'menu-how-i-build'],
      ['header nav a[href="#experience"]', 'menu-experience'],
      ['header nav a[href="#contact"]', 'menu-contact'],
      ['footer [data-copy]', 'copy-email-footer'],
      ['footer a.a-email', 'email-footer'],
      ['footer a.a-li', 'linkedin-footer'],
      ['footer .a-made a', 'see-the-workflow'],
    ];
    for (const [selector, name] of targets) {
      const before = clicks(hits).length;
      await page.click(selector);
      await until(() => clicks(hits).length > before, name);
      assert.equal(clicks(hits).at(-1).p, name, selector);
    }
  });
});

test('AC20 Each workflow station is counted by its name', async () => {
  await withGoatCounter({}, async (hits) => {
    await page.goto(`${base}/index.html`);
    await until(() => pageviews(hits).length >= 1, 'the page view');
    const names = ['think', 'plan', 'design', 'check', 'build', 'review', 'test', 'fresh-eyes', 'audit', 'story'];
    for (const [i, name] of names.entries()) {
      const before = clicks(hits).length;
      await page.click(`.a-st:nth-child(${i + 1}) button`);
      await until(() => clicks(hits).length > before, `station ${name}`);
      assert.equal(clicks(hits).at(-1).p, `station-${name}`);
    }
  });
});

test('AC20 The not-found page counts its copy and contact clicks too', async () => {
  await withGoatCounter({}, async (hits) => {
    await page.goto(`${base}/no-such-page`);
    await until(() => pageviews(hits).length >= 1, 'the page view');
    await noNavigation();
    for (const [selector, name] of [['header [data-copy]', 'copy-email-top'], ['footer a.a-li', 'linkedin-footer']]) {
      const before = clicks(hits).length;
      await page.click(selector);
      await until(() => clicks(hits).length > before, name);
      assert.equal(clicks(hits).at(-1).p, name);
    }
  });
});

test('AC21 Each section is counted once, when it comes into view', async () => {
  await withGoatCounter({}, async (hits) => {
    await page.goto(`${base}/index.html`);
    await until(() => pageviews(hits).length >= 1, 'the page view');
    await pause(300);
    const seen = () => events(hits).filter((p) => p.startsWith('view-'));
    assert.ok(!seen().includes('view-experience') && !seen().includes('view-contact'), 'far sections are not counted at load');
    const sections = [['results', 'view-recent-wins'], ['workflow', 'view-workflow'], ['approach', 'view-how-i-build'],
      ['experience', 'view-experience'], ['contact', 'view-contact']];
    for (const [id, name] of sections) {
      await page.eval(`document.getElementById('${id}').scrollIntoView({ behavior: 'instant' })`);
      await until(() => seen().includes(name), name);
    }
    await page.eval(`scrollTo(0, 0)`);
    await page.eval(`scrollTo(0, document.body.scrollHeight)`);
    await pause(400);
    assert.deepEqual(seen().sort(), sections.map(([, n]) => n).sort());
  });
});

test('AC22 Every page says in readable text that visits are counted anonymously with GoatCounter', async () => {
  for (const p of ['index.html', '404.html']) {
    await page.goto(`${base}/${p}`);
    const note = await page.eval(`(() => { const el = document.querySelector('footer .a-count'); if (!el) return null;
      return { text: el.textContent.replace(/\\s+/g, ' ').trim(), size: parseFloat(getComputedStyle(el).fontSize), shown: el.getBoundingClientRect().height > 0 }; })()`);
    assert.ok(note, `${p}: privacy line`);
    assert.equal(note.text, 'Visits are counted anonymously with GoatCounter: no cookies, no personal data.', p);
    assert.ok(note.shown && note.size >= 11, `${p}: readable (${note.size}px)`);
  }
});

test('AC23 No personal share code or hard-coded tracking link is in the site files', () => {
  for (const f of ['index.html', '404.html', 'assets/site.js']) {
    assert.doesNotMatch(read(f), /\b[wle]\d{6}[a-z]?\b/, `${f}: a share code like w161226`);
    assert.doesNotMatch(read(f), /[?&]ref=/, `${f}: a link carrying ?ref=`);
  }
});
