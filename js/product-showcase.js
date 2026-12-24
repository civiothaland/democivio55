(() => {
  const root = document.querySelector('[data-ps]');
  if (!root) return;
  const cards = [...root.querySelectorAll('.ps-feature')];
  const items = [...root.querySelectorAll('.ps-item')];
  const bars = cards.map(c => c.querySelector('.ps-bar'));
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let active = 0;
  function show(i) {
    active = (i + cards.length) % cards.length;
    cards.forEach((c, n) => c.classList.toggle('is-on', n === active));
    items.forEach((b, n) => {
      b.hidden = n === active;
      b.style.order = (n - active + cards.length) % cards.length;
    });
  }
  // the progress bar is the timer: when it fills, move to the next product
  bars.forEach(bar => bar.addEventListener('animationend', () => { if (!still) show(active + 1); }));
  items.forEach(b => b.addEventListener('click', () => show(+b.dataset.i)));
  const pause = v => root.style.setProperty('--play', v ? 'paused' : 'running');
  root.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') pause(true); });
  root.addEventListener('pointerleave', () => pause(false));
  let x = null;
  const stage = root.querySelector('.ps-stage');
  stage.addEventListener('touchstart', e => { x = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener('touchend', e => {
    if (x === null) return;
    const d = e.changedTouches[0].clientX - x; x = null;
    if (Math.abs(d) > 45) show(active + (d < 0 ? 1 : -1));
  }, { passive: true });
})();
