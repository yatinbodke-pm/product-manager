// Station panel on the workflow line, Copy email buttons and the top menu. The site works without this file.
const line = document.querySelector('.a-line');
const panel = document.getElementById('station-panel');
if (line && panel) {
  const wide = matchMedia('(min-width: 760px)');
  const place = () => {
    const li = line.querySelector('[aria-pressed="true"]').closest('li');
    if (wide.matches) line.after(panel); else li.append(panel);
  };
  const show = (button) => {
    const li = button.closest('li');
    for (const b of line.querySelectorAll('button')) b.setAttribute('aria-pressed', String(b === button));
    panel.innerHTML = `<h3>${li.dataset.name}</h3>${li.querySelector('.a-desc').innerHTML}`;
    place();
  };
  panel.hidden = false;
  line.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) show(b); });
  wide.addEventListener('change', place);
  show(line.querySelector('button'));
}

// Copy email buttons (top menu and contact). Each names its status line in data-status.
for (const button of document.querySelectorAll('[data-copy]')) {
  const status = document.getElementById(button.dataset.status);
  const label = button.querySelector('.lbl');
  let reset;
  button.hidden = false;
  const say = (text, short) => {
    status.textContent = text;
    if (!label) return;
    label.textContent = short;
    clearTimeout(reset);
    reset = setTimeout(() => { label.textContent = 'Copy email'; status.textContent = ''; }, 2500);
  };
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(button.dataset.copy);
      say('Email copied', 'Email copied');
    } catch {
      say('Could not copy. The address is yatin.bodke@gmail.com.', 'Could not copy');
    }
  });
}

// Top menu: keep jumped-to headings clear of it, and mark the section on screen.
const header = document.querySelector('.a-top');
const links = [...document.querySelectorAll('.a-top nav a[href^="#"]')];
if (header && links.length) {
  const root = document.documentElement;
  const sections = links.map((a) => document.querySelector(a.getAttribute('href')));
  const setHeight = () => root.style.setProperty('--hdr', `${header.offsetHeight}px`);
  new ResizeObserver(setHeight).observe(header);
  setHeight();
  let queued = false;
  const mark = () => {
    queued = false;
    const line = header.offsetHeight + innerHeight * 0.3;
    const atEnd = scrollY + innerHeight >= root.scrollHeight - 2;
    let i = atEnd ? sections.length - 1 : sections.findLastIndex((el) => el.getBoundingClientRect().top <= line);
    links.forEach((a, n) => (n === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
    const nav = links[0].parentElement;
    if (i >= 0 && nav.scrollWidth > nav.clientWidth) nav.scrollLeft = links[i].offsetLeft - 20;
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(mark); } }, { passive: true });
  addEventListener('resize', mark);
  mark();
  // The browser jumps to #section before the font loads; jump again once the layout has settled.
  const target = location.hash && document.getElementById(location.hash.slice(1));
  if (target) document.fonts.ready.then(() => target.scrollIntoView({ behavior: 'instant' }));
}

// Analytics (step 4): Google Analytics 4 loads only after the visitor clicks Accept. Rules and wording: docs/tasks/step-4.md.
const banner = document.getElementById('consent');
const GA_ID = 'G-N64S9HDCKS'; // public by design
const CONSENT_KEY = 'portfolio-analytics-consent';
const RERASK_DAYS = 183;
const IDLE_MS = 60000; // shortcut: 60 s idle cut-off; tune if reading times look too short.
if (banner && ['www.yatinbodke.com', 'yatinbodke-pm.github.io', 'portfolio.test'].includes(location.hostname)) {
  const settingsBtn = document.getElementById('cookie-settings');
  const statusLine = document.getElementById('consent-status');
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };

  // The address Google gets is built, never copied: site address plus only the allowed source codes.
  // The codes then leave the address bar so a shared link stays clean.
  const arrival = new URL(location.href);
  const source = arrival.searchParams.get('utm_source');
  const medium = arrival.searchParams.get('utm_medium');
  const keep = new URLSearchParams();
  if (['linkedin', 'naukri', 'cv'].includes(source)) keep.set('utm_source', source);
  if (medium === 'referral') keep.set('utm_medium', 'referral');
  const pageLocation = location.origin + location.pathname + (keep.toString() ? `?${keep}` : '');
  // Other query parts are kept exactly as they arrived (no re-encoding).
  const rest = location.search.slice(1).split('&').filter((part) => !/^utm_(source|medium)(=|$)/.test(part));
  if (rest.length !== (location.search ? location.search.slice(1).split('&').length : 0)) {
    history.replaceState(null, '', location.pathname + (rest.length ? `?${rest.join('&')}` : '') + location.hash);
  }

  const readChoice = () => {
    try {
      const c = JSON.parse(localStorage.getItem(CONSENT_KEY));
      const age = (Date.now() - Date.parse(c.at)) / 86400000;
      return (c.choice === 'granted' || c.choice === 'denied') && age >= 0 && age <= RERASK_DAYS ? c.choice : null;
    } catch { return null; }
  };
  const saveChoice = (choice) => {
    try { localStorage.setItem(CONSENT_KEY, JSON.stringify({ choice, at: new Date().toISOString() })); } catch { /* choice then lasts for this page only */ }
  };
  const removeCookies = () => {
    const host = location.hostname;
    for (const name of document.cookie.split(';').map((c) => c.split('=')[0].trim()).filter((n) => n === '_ga' || n.startsWith('_ga_'))) {
      for (const domain of ['', `; domain=${host}`, `; domain=.${host}`]) {
        document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain}`;
      }
    }
  };

  // ---- What is measured once the visitor has accepted ----
  const SECTION_IDS = ['top', 'results', 'workflow', 'approach', 'experience', 'contact'];
  const SECTION_NAMES = ['intro', 'recent-wins', 'workflow', 'how-i-build', 'experience', 'contact'];
  let on = false;
  const send = (name, params) => { if (on) gtag('event', name, params); };
  const sectionEls = SECTION_IDS.map((id) => document.getElementById(id));
  const topMenu = document.querySelector('.a-top');
  // Same reading-line rule as the top menu: the section whose top is above menu height + 30% of the screen; the very bottom is Contact.
  const currentSection = () => {
    const line = (topMenu ? topMenu.offsetHeight : 0) + innerHeight * 0.3;
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) return SECTION_IDS.length - 1;
    return Math.max(0, sectionEls.findLastIndex((el) => el && el.getBoundingClientRect().top <= line));
  };
  const seen = new Set();
  const depthSent = new Set();
  const owed = SECTION_IDS.map(() => 0); // active seconds not yet sent, per section
  let lastTick = 0;
  let lastActive = 0;
  let visible = !document.hidden;
  let wired = false;

  const markSeen = () => {
    if (!on) return;
    const i = currentSection();
    if (!seen.has(i)) { seen.add(i); send('section_viewed', { section_name: SECTION_NAMES[i] }); }
  };
  const markDepth = () => {
    if (!on) return;
    const reached = (scrollY + innerHeight) / document.documentElement.scrollHeight * 100;
    const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    for (const t of [25, 50, 75, 100]) {
      if (!depthSent.has(t) && (t === 100 ? atEnd : reached >= t)) { depthSent.add(t); send('scroll_depth', { percent: t }); }
    }
  };
  // Adds the time since the last tick to the section on screen, only if the tab was visible and the visitor active.
  const credit = () => {
    const now = performance.now();
    if (on && visible && now - lastActive <= IDLE_MS) owed[currentSection()] += (now - lastTick) / 1000;
    lastTick = now;
  };
  const sendReading = () => {
    credit();
    owed.forEach((secs, i) => {
      const whole = Math.floor(secs);
      if (whole >= 1) { owed[i] -= whole; send('section_read', { section_name: SECTION_NAMES[i], seconds: whole, transport_type: 'beacon' }); }
    });
  };
  const stationName = (el) => `station-${el.closest('li').dataset.name.toLowerCase().replace(/ /g, '-')}`;
  const wire = () => {
    if (wired) return;
    wired = true;
    document.addEventListener('click', (e) => {
      const el = e.target.closest('[data-track], .a-st button');
      if (el) send('element_clicked', { element_name: el.dataset.track || stationName(el) });
    });
    let queued = false;
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; markSeen(); markDepth(); }); } }, { passive: true });
    for (const type of ['scroll', 'pointerdown', 'mousemove', 'keydown', 'touchstart']) {
      addEventListener(type, () => { lastActive = performance.now(); }, { passive: true, capture: true });
    }
    document.addEventListener('visibilitychange', () => { sendReading(); visible = !document.hidden; });
    addEventListener('pagehide', sendReading);
    setInterval(credit, 1000);
  };

  // ---- Loading and stopping Google ----
  let loaded = false;
  const start = () => {
    window[`ga-disable-${GA_ID}`] = false;
    if (loaded) {
      gtag('consent', 'update', { analytics_storage: 'granted' });
    } else {
      loaded = true;
      const script = document.createElement('script');
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
      script.onerror = () => {};
      document.head.append(script);
      gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
      gtag('js', new Date());
      gtag('config', GA_ID, { page_location: pageLocation, allow_google_signals: false, allow_ad_personalization_signals: false,
        cookie_expires: 34128000, cookie_update: false });
    }
    on = true;
    lastTick = lastActive = performance.now();
    wire();
    markSeen();
    markDepth();
  };
  const stop = () => {
    on = false;
    owed.fill(0);
    if (loaded) { gtag('consent', 'update', { analytics_storage: 'denied' }); window[`ga-disable-${GA_ID}`] = true; }
    removeCookies();
  };

  // ---- Banner ----
  const padPage = () => {
    document.body.classList.toggle('consent-open', !banner.hidden);
    document.documentElement.style.setProperty('--consent-h', banner.hidden ? '0px' : `${banner.offsetHeight}px`);
  };
  new ResizeObserver(padPage).observe(banner);
  let reopened = false;
  const choose = (choice) => {
    saveChoice(choice);
    banner.hidden = true;
    padPage();
    if (choice === 'granted') start(); else stop();
    if (reopened) statusLine.textContent = `Google Analytics is ${choice === 'granted' ? 'on' : 'off'}. Your choice is saved.`;
    reopened = false;
    settingsBtn.focus({ preventScroll: true });
  };
  banner.addEventListener('click', (e) => { const b = e.target.closest('[data-consent]'); if (b) choose(b.dataset.consent); });
  settingsBtn.hidden = false;
  settingsBtn.addEventListener('click', () => {
    reopened = true;
    statusLine.textContent = '';
    banner.hidden = false;
    padPage();
    banner.focus();
  });

  const choice = readChoice();
  if (choice === 'granted') start();
  else if (choice === null) { removeCookies(); banner.hidden = false; padPage(); } // a lapsed or missing choice leaves no Google cookies behind
}
