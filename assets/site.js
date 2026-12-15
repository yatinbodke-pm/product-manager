// Station panel on the workflow line, Copy email buttons, the top menu and visit counting. The site works without this file.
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

// Visit counting (GoatCounter; the page works the same if its script is blocked). The script runs with no_onload,
// so the first page view is sent from here, while a ref code is still in the address. Then the code is removed.
const gc = new Promise((ok) => {
  let tries = 0;
  const wait = setInterval(() => {
    if (window.goatcounter?.count) { clearInterval(wait); ok(window.goatcounter); }
    else if (++tries > 50) { clearInterval(wait); ok(null); } // shortcut: gives up after 5 s (blocked script), no retry
  }, 100);
  document.querySelector('script[data-goatcounter]')?.addEventListener('error', () => { clearInterval(wait); ok(null); });
});
const params = new URLSearchParams(location.search);
const code = params.get('ref');
gc.then((g) => {
  if (!g) return;
  g.count(/^[\w-]{1,20}$/.test(code ?? '') ? { referrer: code } : {});
  g.bind_events();
  // Each section is counted once, the first time it is within the top 80% of the screen.
  const names = { results: 'recent-wins', workflow: 'workflow', approach: 'how-i-build', experience: 'experience', contact: 'contact' };
  const seen = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      seen.unobserve(e.target);
      g.count({ path: `view-${names[e.target.id]}`, title: names[e.target.id], event: true });
    }
  }, { rootMargin: '0px 0px -20% 0px' });
  for (const id in names) { const el = document.getElementById(id); if (el) seen.observe(el); }
});
if (code !== null) {
  // Wait for the count (or for the script to be given up on) before tidying the address bar.
  gc.then(() => {
    params.delete('ref');
    const query = params.toString();
    history.replaceState(null, '', location.pathname + (query ? `?${query}` : '') + location.hash);
  });
}
