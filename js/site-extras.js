/* CiViO site extras v1: background music, showroom turntable, in-page YouTube player */
(() => {
  'use strict';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Background music ---------- */
  function initMusic() {
    const SRC = 'assets/audio/civio-bgm.mp3', KEY = 'civio-bgm', TKEY = 'civio-bgm-t', VOL = 0.3;
    const audio = new Audio(SRC);
    audio.loop = true; audio.preload = 'auto'; audio.volume = VOL;
    let wantOn = localStorage.getItem(KEY) !== 'off';
    let playing = false, armed = false;

    const wrap = document.createElement('div');
    wrap.className = 'bgm-wrap';
    wrap.innerHTML = '<button type="button" class="bgm-btn" aria-label="เปิดหรือปิดเสียงเพลง" aria-pressed="false" title="เปิด/ปิดเพลง"><span class="bgm-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span></button><span class="bgm-hint" hidden>แตะที่ไหนก็ได้เพื่อเปิดเพลง</span>';
    document.body.appendChild(wrap);
    const btn = wrap.querySelector('.bgm-btn'), hint = wrap.querySelector('.bgm-hint');

    const render = () => { btn.classList.toggle('is-on', playing); btn.setAttribute('aria-pressed', String(playing)); };
    const saved = parseFloat(sessionStorage.getItem(TKEY));
    if (saved > 0) audio.addEventListener('loadedmetadata', () => { try { audio.currentTime = saved % (audio.duration || 1e9); } catch (_) {} }, { once: true });

    const play = () => audio.play().then(() => { playing = true; hint.hidden = true; render(); }).catch(() => { playing = false; render(); if (wantOn) arm(); });
    const pause = () => { audio.pause(); playing = false; render(); };

    function arm() {
      if (armed) return; armed = true; hint.hidden = false;
      const go = e => {
        if (e.target.closest && e.target.closest('.bgm-wrap')) return;
        if (wantOn && audio.paused) play();
        if (!audio.paused || !wantOn) { ['pointerdown', 'keydown', 'touchend'].forEach(n => window.removeEventListener(n, go, true)); armed = false; hint.hidden = true; }
      };
      ['pointerdown', 'keydown', 'touchend'].forEach(n => window.addEventListener(n, go, true));
    }
    btn.addEventListener('click', () => {
      if (audio.paused) { wantOn = true; localStorage.setItem(KEY, 'on'); play(); }
      else { wantOn = false; localStorage.setItem(KEY, 'off'); pause(); }
      hint.hidden = true;
    });
    let last = 0;
    audio.addEventListener('timeupdate', () => { const n = Date.now(); if (n - last > 1000) { last = n; sessionStorage.setItem(TKEY, String(audio.currentTime)); } });
    document.addEventListener('visibilitychange', () => { if (document.hidden) { if (playing) audio.pause(); } else if (playing && wantOn) audio.play().catch(() => {}); });
    window.addEventListener('civio:media-start', () => { if (playing) { audio.pause(); playing = false; render(); } });
    render();
    if (wantOn) play();
  }

  /* ---------- Showroom: rotate through machine angles ---------- */
  function initShowroom() {
    document.querySelectorAll('[data-showroom]').forEach(stage => {
      const frames = (stage.dataset.frames || '').split(',').map(s => s.trim()).filter(Boolean);
      const turn = stage.querySelector('.showroom-turn');
      if (frames.length < 2 || reduce || !turn) return;
      const alt = turn.querySelector('img')?.alt || '';
      turn.innerHTML = '';
      const layers = [0, 1].map(() => { const d = document.createElement('div'); d.className = 'sr-layer'; d.innerHTML = '<img alt="" decoding="async">'; turn.appendChild(d); return d; });
      layers[0].querySelector('img').alt = alt;
      frames.forEach(src => { const i = new Image(); i.src = src; });
      let cur = 0, top = 0;
      layers[0].querySelector('img').src = frames[0]; layers[0].classList.add('is-on');
      setInterval(() => {
        if (document.hidden) return;
        const next = (cur + 1) % frames.length, nl = layers[1 - top], ol = layers[top];
        nl.querySelector('img').src = frames[next];
        nl.classList.remove('is-out'); nl.classList.add('is-in');
        void nl.offsetWidth;
        nl.classList.remove('is-in'); nl.classList.add('is-on');
        ol.classList.remove('is-on'); ol.classList.add('is-out');
        setTimeout(() => ol.classList.remove('is-out'), 800);
        cur = next; top = 1 - top;
      }, 2600);
    });
  }

  /* ---------- In-page YouTube player ---------- */
  function ytId(url) { const m = String(url).match(/(?:youtu\.be\/|[?&]v=|\/embed\/)([\w-]{11})/); return m ? m[1] : ''; }
  function initVideos() {
    document.querySelectorAll('a.civio-video-thumb, a.kaibin-video-thumb, a[data-yt]').forEach(link => {
      const id = ytId(link.href); if (!id) return;
      if (location.protocol === 'file:') { link.target = '_blank'; return; } // YouTube ไม่ยอมเล่นเมื่อเปิดไฟล์จากเครื่อง
      const original = link.href;
      const open = e => {
        e.preventDefault();
        const holder = link.parentElement;
        if (e.isTrusted) window.dispatchEvent(new Event('civio:media-start'));
        const frame = document.createElement('div'); frame.className = 'yt-frame';
        frame.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?rel=0&playsinline=1${e.isTrusted ? '&autoplay=1' : ''}" title="${(link.getAttribute('aria-label') || 'วิดีโอ').replace(/"/g, '')}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
        link.replaceWith(frame);
        if (holder && !holder.querySelector('.yt-fallback')) {
          const a = document.createElement('a'); a.className = 'yt-fallback'; a.href = original; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = 'วิดีโอไม่เล่น? เปิดบน YouTube';
          holder.appendChild(a);
        }
      };
      link.addEventListener('click', open);
      link.removeAttribute('target');
      if (link.matches('.civio-video-thumb')) link.click(); // วางตัวเล่นในหน้าเลย
    });
  }

  /* keep the active product tab visible when tabs scroll (mobile) */
  function initTabs() {
    const row = document.querySelector('.product-selector-top'); if (!row) return;
    const sync = () => { const a = row.querySelector('.is-active'); if (a && row.scrollWidth > row.clientWidth + 4) row.scrollTo({ left: a.offsetLeft - (row.clientWidth - a.offsetWidth) / 2, behavior: 'smooth' }); };
    new MutationObserver(sync).observe(row, { subtree: true, attributes: true, attributeFilter: ['class'] });
  }

  const start = () => {
    if (location.pathname.includes('/staff/') || /admin\.html$/.test(location.pathname)) return;
    initMusic(); initShowroom(); initVideos(); initTabs();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
