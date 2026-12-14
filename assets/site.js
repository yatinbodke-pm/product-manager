// Station panel on the workflow line, and the Copy email button. The site works without this file.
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

for (const button of document.querySelectorAll('[data-copy]')) {
  const status = button.closest('.a-contact').querySelector('[role="status"]');
  button.hidden = false;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(button.dataset.copy);
      status.textContent = 'Email copied';
    } catch {
      status.textContent = 'Could not copy. Select the address above instead.';
    }
  });
}
