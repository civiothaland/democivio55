/* วางรูปใน assets/images/gallery/ ชื่อ activity-01-1.jpg, -2.jpg, -3.jpg แล้วรูปจะขึ้นเอง */
(() => {
  const m = location.pathname.match(/(activity-\d\d)(\.html)?$/);
  const text = document.querySelector('.ad-text');
  if (!m || !text || text.querySelector('.ad-gallery')) return;
  const box = document.createElement('div');
  box.className = 'ad-gallery';
  const found = [];
  const probe = (n, exts) => new Promise(done => {
    if (!exts.length) return done();
    const img = new Image();
    img.onload = () => { found[n] = img; done(); };
    img.onerror = () => probe(n, exts.slice(1)).then(done);
    img.alt = 'บรรยากาศกิจกรรม CiViO รูปที่ ' + n;
    img.src = `assets/images/gallery/${m[1]}-${n}.${exts[0]}`;
  });
  Promise.all([1, 2, 3].map(n => probe(n, ['jpg', 'webp', 'jpeg', 'png']))).then(() => {
    found.filter(Boolean).forEach(img => { const f = document.createElement('figure'); f.append(img); box.append(f); });
    if (box.children.length) text.insertBefore(box, text.querySelector('.ad-highlight-panel, .ad-facts'));
  });
})();
