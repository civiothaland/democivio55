(() => {
  const sec = document.querySelector('.partners'), ul = sec && sec.querySelector('ul');
  if (ul) {
    const items = [...ul.children], half = Math.ceil(items.length / 2);
    [items.slice(0, half), items.slice(half)].forEach((group, i) => {
      const row = document.createElement('ul'); if (i) row.className = 'rev';
      group.forEach(li => { li.querySelector('img').loading = 'eager'; row.append(li); });
      group.forEach(li => { const c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); row.append(c); });
      const box = document.createElement('div'); box.className = 'pmq'; box.append(row); ul.before(box);
    });
    ul.remove(); sec.classList.add('is-marquee');
  }
  const m = document.querySelector('.hero-sprout');
  if (m) m.addEventListener('click', () => { m.classList.add('hop'); setTimeout(() => m.classList.remove('hop'), 800); });
})();
