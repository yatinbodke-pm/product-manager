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

// Analytics: Umami Cloud, no cookies and no banner. Rules and events: docs/analytics.md. Only the live address is counted.
const IDLE_MS = 60000; // shortcut: 60 s idle cut-off; tune if reading times look too short.
if (document.getElementById('privacy') && ['www.yatinbodke.com', 'portfolio.test'].includes(location.hostname)) {
  // ---- What is measured (section and click counts, reading time, scroll depth) ----
  const SECTION_IDS = ['top', 'results', 'workflow', 'story', 'approach', 'experience', 'contact'];
  const SECTION_NAMES = ['intro', 'recent-wins', 'workflow', 'customer-story', 'how-i-build', 'experience', 'contact'];
  let on = false;
  const send = (name, params) => { if (on) window.umami?.track(name, params); };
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
      if (whole >= 1) { owed[i] -= whole; send('section_read', { section_name: SECTION_NAMES[i], seconds: whole }); }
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

  // Added from here, not in the page, so a slow or blocked Umami never delays the site.
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://cloud.umami.is/script.js';
  script.dataset.websiteId = '577e39c5-2f25-48c5-9f74-a4d5d1c9c7e7'; // public by design
  script.dataset.excludeHash = 'true'; // menu jumps are not extra page views
  script.onload = () => {
    on = true;
    lastTick = lastActive = performance.now();
    wire();
    markSeen();
    markDepth();
  };
  document.head.append(script);
}
