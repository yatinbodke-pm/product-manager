// Tiny headless-Chrome driver over the DevTools protocol, so the tests need no npm packages.
// Uses Google Chrome on macOS by default; set CHROME_PATH to use another Chrome or Chromium.
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CHROME = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

class Session {
  constructor(ws) {
    this.ws = ws; this.n = 0; this.pending = new Map(); this.listeners = new Set(); this.events = [];
    ws.onmessage = (e) => {
      const m = JSON.parse(e.data);
      if (m.id && this.pending.has(m.id)) {
        const { ok, fail } = this.pending.get(m.id); this.pending.delete(m.id);
        m.error ? fail(new Error(m.error.message)) : ok(m.result);
      } else if (m.method) { this.events.push(m); for (const l of [...this.listeners]) l(m); }
    };
  }
  send(method, params = {}) {
    const id = ++this.n;
    this.ws.send(JSON.stringify({ id, method, params }));
    return new Promise((ok, fail) => this.pending.set(id, { ok, fail }));
  }
  waitFor(method, timeout = 10000) {
    return new Promise((ok, fail) => {
      const t = setTimeout(() => { this.listeners.delete(l); fail(new Error(`timeout waiting for ${method}`)); }, timeout);
      const l = (m) => { if (m.method === method) { clearTimeout(t); this.listeners.delete(l); ok(m); } };
      this.listeners.add(l);
    });
  }
}

const open = (url) => new Promise((ok, fail) => {
  const ws = new WebSocket(url);
  ws.onopen = () => ok(ws); ws.onerror = () => fail(new Error(`cannot connect to ${url}`));
});

class Page extends Session {
  async setup() {
    for (const d of ['Page', 'Network', 'Runtime', 'Log']) await this.send(`${d}.enable`);
    await this.send('Emulation.setFocusEmulationEnabled', { enabled: true });
  }
  async goto(url, { width = 390, height = 800, js = true } = {}) {
    await this.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
    await this.send('Emulation.setScriptExecutionDisabled', { value: !js });
    this.events = [];
    const loaded = this.waitFor('Page.loadEventFired');
    await this.send('Page.navigate', { url });
    await loaded;
    await this.eval('document.fonts.ready.then(() => true)');
  }
  async eval(expression) {
    const r = await this.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  }
  async click(selector) {
    const box = await this.eval(`(() => { const el = document.querySelector(${JSON.stringify(selector)});
      if (!el) return null; el.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
    if (!box) throw new Error(`no element ${selector}`);
    for (const type of ['mousePressed', 'mouseReleased']) {
      await this.send('Input.dispatchMouseEvent', { type, x: box.x, y: box.y, button: 'left', clickCount: 1 });
    }
  }
  async press(key) {
    const codes = { Enter: 13, Tab: 9, ' ': 32 };
    const base = { key, code: key === ' ' ? 'Space' : key, windowsVirtualKeyCode: codes[key] };
    await this.send('Input.dispatchKeyEvent', { type: 'keyDown', ...base, text: key === 'Enter' ? '\r' : key === ' ' ? ' ' : undefined });
    await this.send('Input.dispatchKeyEvent', { type: 'keyUp', ...base });
  }
  requests() { return this.events.filter((e) => e.method === 'Network.requestWillBeSent').map((e) => e.params.request.url); }
  status(url) {
    const r = this.events.find((e) => e.method === 'Network.responseReceived' && e.params.response.url === url);
    return r?.params.response.status;
  }
  // ignoreUrl: one address that a test blocks on purpose; the browser's own "failed to load" line for it is not an error.
  errors(ignoreUrl) {
    return this.events.filter((e) => e.method === 'Runtime.exceptionThrown'
      || (e.method === 'Log.entryAdded' && e.params.entry.level === 'error')
      || (e.method === 'Runtime.consoleAPICalled' && e.params.type === 'error'))
      .map((e) => JSON.stringify(e.params).slice(0, 300))
      .filter((m) => !(ignoreUrl && m.includes(ignoreUrl)));
  }
}

export async function launch() {
  const dir = mkdtempSync(join(tmpdir(), 'portfolio-chrome-'));
  const proc = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
    '--remote-debugging-port=0', '--host-resolver-rules=MAP portfolio.test 127.0.0.1', `--user-data-dir=${dir}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const wsUrl = await new Promise((ok, fail) => {
    let buf = '';
    const t = setTimeout(() => fail(new Error('Chrome did not start')), 20000);
    proc.stderr.on('data', (d) => { buf += d; const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) { clearTimeout(t); ok(m[1]); } });
    proc.on('error', fail);
  });
  const browser = new Session(await open(wsUrl));
  const { port } = new URL(wsUrl);
  return {
    async newPage() {
      const t = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
      const page = new Page(await open(t.webSocketDebuggerUrl));
      await page.setup();
      return page;
    },
    grantClipboard: (origin) => browser.send('Browser.grantPermissions',
      { origin, permissions: ['clipboardReadWrite', 'clipboardSanitizedWrite'] }),
    async close() { proc.kill(); await new Promise((r) => proc.once('exit', r)); rmSync(dir, { recursive: true, force: true }); },
  };
}
