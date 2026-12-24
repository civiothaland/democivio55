/* ใช้ข้อความ รูป ลิงก์ และการซ่อนส่วน ที่เจ้าหน้าที่แก้จากหลังบ้าน */
(() => {
  const cfg = window.CIVIO_SUPABASE_CONFIG;
  const page = location.pathname.split('/').pop() || 'index.html';
  const clean = s => s.replace(/\s+/g, ' ').trim();
  let data = null;
  function apply() {
    if (!data) return;
    const { t = {}, i = {}, l = {}, h = [] } = data;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = walker.nextNode());) {
      if (n.parentElement.closest('script,style')) continue;
      const o = n.__orig ?? n.nodeValue, v = t[clean(o)];
      if (v != null) { n.__orig = o; if (n.nodeValue !== v) n.nodeValue = v; }
    }
    document.querySelectorAll('img').forEach(el => {
      const o = el.dataset.orig || el.getAttribute('src');
      if (i[o]) { el.dataset.orig = o; el.src = i[o]; el.removeAttribute('srcset'); const box = el.closest('[style*="--bg"]'); if (box) box.style.setProperty('--bg', `url("${i[o]}")`); }
    });
    document.querySelectorAll('a[href]').forEach(el => {
      const o = el.dataset.origHref || el.getAttribute('href');
      if (l[o] && !/^\s*javascript:/i.test(l[o])) { el.dataset.origHref = o; el.setAttribute('href', l[o]); }
    });
    document.querySelectorAll('main > section').forEach((s, k) => { s.hidden = h.includes(s.id || s.classList[0] || String(k)); });
  }
  window.civioContent = { apply, set: d => { data = d; apply(); } };
  if (window.parent !== window && /[?&]edit=1/.test(location.search)) return; // หน้าแก้ไขส่งข้อมูลเอง
  if (!cfg || !cfg.url) return;
  fetch(`${cfg.url}/rest/v1/site_content?select=data&page=eq.${encodeURIComponent(page)}`, { headers: { apikey: cfg.anonKey } })
    .then(r => r.ok ? r.json() : []).then(rows => { if (rows[0]) { data = rows[0].data; apply(); } }).catch(() => {});
})();
