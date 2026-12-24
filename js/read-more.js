/* ข้อความน้อย: เห็นไอคอนกับหัวข้อก่อน อยากอ่านค่อยกด (ข้อความยังอยู่ในหน้าเหมือนเดิม) */
(() => {
  // 1) long paragraphs -> one "อ่านเพิ่ม" button per block
  const groups = ['.about-copy > p:not(.about-kicker):not(.about-en):not(.about-lead):not(.about-note), .about-copy > .about-quote', '.manifesto-content > p'];
  groups.forEach(sel => {
    const found = [...document.querySelectorAll(sel)].filter(el => el.textContent.trim());
    new Set(found.map(el => el.parentElement)).forEach(parent => {
      const mine = found.filter(el => el.parentElement === parent);
      const d = document.createElement('details');
      d.className = 'rm';
      d.innerHTML = '<summary>อ่านเพิ่ม</summary>';
      mine[0].before(d);
      d.append(...mine);
    });
  });
})();

// 2) หน้าผลิตภัณฑ์: ย่อคำอธิบายใต้หัวข้อ กด "อ่านเพิ่มเติม" เพื่อดูต่อ
(() => {
  const init = () => document.querySelectorAll('.product-detail-copy > .detail-lead').forEach((p, i) => {
    if (p.nextElementSibling?.classList.contains('lead-toggle')) return;
    p.id = p.id || `detail-lead-${i}`;
    p.classList.add('is-clamped');
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'lead-toggle';
    b.setAttribute('aria-controls', p.id);
    const set = open => {
      p.classList.toggle('is-clamped', !open);
      b.setAttribute('aria-expanded', open);
      b.textContent = open ? 'ย่อข้อความ' : 'อ่านเพิ่มเติม';
    };
    b.onclick = () => set(p.classList.contains('is-clamped'));
    set(false);
    p.after(b);
  });
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
})();
