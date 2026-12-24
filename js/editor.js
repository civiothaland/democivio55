(async () => {
  const $ = id => document.getElementById(id), view = $('view'), panel = $('panel');
  const say = m => { $('msg').textContent = m; };
  const clean = s => s.replace(/\s+/g, ' ').trim();
  let db, data = {}, dirty = false;
  const blank = () => ({ t: {}, i: {}, l: {}, h: [] });
  try {
    db = window.getCivioSupabase();
    const { data: { session } } = await db.auth.getSession();
    const { data: staff } = session ? await db.rpc('is_civio_staff') : { data: false };
    if (!staff) { location.replace('index.html'); return; }
  } catch (e) { say(e.message); return; }

  const change = () => { dirty = true; say('ยังไม่ได้บันทึก'); view.contentWindow.civioContent.set(data); };
  function field(label, value, onInput, tag = 'input') {
    const wrap = document.createElement('label'), el = document.createElement(tag);
    wrap.textContent = label; el.value = value; if (tag === 'textarea') el.rows = 5;
    el.addEventListener('input', () => onInput(el.value)); wrap.append(el); panel.append(wrap);
  }
  function pick(target) {
    panel.textContent = '';
    const doc = view.contentDocument, img = target.closest('img'), link = target.closest('a[href]');
    if (img) {
      const o = img.dataset.orig || img.getAttribute('src');
      field('ที่อยู่รูป', data.i[o] || o, v => { data.i[o] = v || o; change(); });
      const f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*';
      f.onchange = async () => {
        const file = f.files[0]; if (!file) return;
        say('กำลังอัปโหลดรูป…');
        const path = `site/${Date.now()}.${file.name.split('.').pop().toLowerCase()}`, bucket = db.storage.from(window.CIVIO_SUPABASE_CONFIG.bucket);
        const { error } = await bucket.upload(path, file);
        if (error) return say('อัปโหลดไม่สำเร็จ: ' + error.message);
        data.i[o] = bucket.getPublicUrl(path).data.publicUrl; change();
      };
      panel.append('หรือเลือกรูปจากเครื่อง', f);
    } else {
      const w = doc.createTreeWalker(target, 4);
      for (let n; (n = w.nextNode());) {
        const node = n, o = clean(node.__orig ?? node.nodeValue); if (!o) continue;
        field('ข้อความ', data.t[o] ?? node.nodeValue, v => { node.__orig = node.__orig ?? node.nodeValue; data.t[o] = v; change(); }, 'textarea');
      }
    }
    if (link) { const o = link.dataset.origHref || link.getAttribute('href'); field('ลิงก์ปลายทาง', data.l[o] || o, v => { data.l[o] = v || o; change(); }); }
  }
  view.addEventListener('load', () => {
    const win = view.contentWindow, doc = view.contentDocument;
    setTimeout(() => {
      win.civioContent.set(data);
      const s = doc.createElement('style'); s.textContent = '*{animation-play-state:paused!important}.reveal{opacity:1!important;transform:none!important}body *:hover{outline:2px dashed #2456d6;cursor:pointer}'; doc.head.append(s);
      doc.addEventListener('click', e => { if (e.target.closest('summary')) return; e.preventDefault(); e.stopPropagation(); pick(e.target); }, true);
      $('secs').textContent = '';
      doc.querySelectorAll('main > section').forEach((sec, k) => {
        const key = sec.id || sec.classList[0] || String(k), lab = document.createElement('label'), box = document.createElement('input');
        box.type = 'checkbox'; box.checked = !data.h.includes(key);
        box.onchange = () => { data.h = box.checked ? data.h.filter(x => x !== key) : [...data.h, key]; change(); };
        lab.append(box, clean(sec.querySelector('h1,h2')?.textContent || key)); $('secs').append(lab);
      });
    }, 400);
  });
  async function open(page) {
    say('กำลังโหลด…'); panel.textContent = '';
    const { data: row, error } = await db.from('site_content').select('data').eq('page', page).maybeSingle();
    if (error) { $('save').disabled = true; return say('โหลดไม่สำเร็จ (รัน supabase-site-content.sql แล้วหรือยัง)'); }
    $('save').disabled = false; data = { ...blank(), ...(row?.data || {}) }; dirty = false; say('');
    view.src = `../${page}?edit=1`;
  }
  let current = $('page').value;
  $('page').onchange = () => { if (dirty && !confirm('ยังไม่ได้บันทึก เปลี่ยนหน้าเลยไหม')) { $('page').value = current; return; } current = $('page').value; open(current); };
  $('save').onclick = async () => {
    const { error } = await db.from('site_content').upsert({ page: current, data, updated_at: new Date().toISOString() });
    if (!error) dirty = false;
    say(error ? 'บันทึกไม่สำเร็จ: ' + error.message : 'เผยแพร่แล้ว');
  };
  $('reset').onclick = () => { if (confirm('ลบการแก้ไขทั้งหมดของหน้านี้ใช่ไหม (มีผลเมื่อกดบันทึก)')) { data = blank(); dirty = true; view.contentWindow.location.reload(); say('กดบันทึกเพื่อคืนค่าเดิม'); } };
  window.addEventListener('beforeunload', e => { if (dirty) e.preventDefault(); });
  open(current);
})();
