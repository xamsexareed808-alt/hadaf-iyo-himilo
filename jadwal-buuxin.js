// How much of the planner a student has filled in. Used by macallin.html and the teacher dashboard in horumarka.html.
// Students write these records themselves, so every shape is checked. 🔒 (a private text) counts as written.
(() => {
  const obj = o => o && typeof o === 'object' && !Array.isArray(o) ? o : {};
  const arr = a => Array.isArray(a) ? a : [];
  const txt = t => typeof t === 'string' && t.trim() !== '';
  const PARTS = [['diin', 'Hadafka diinta'], ['waxbarasho', 'Hadafka waxbarashada'], ['shakhsi', 'Hadafka shakhsi'], ['wax', 'Jadwalka waxbarashada']];
  const anyDay = (m, f) => Object.values(obj(m)).some(f);
  // x = the planner JSON (xog). st: 'full' (all four parts), 'part' (something written or ticked), 'none' (opened only)
  function fill(x) {
    x = obj(x); const h = obj(x.hadaf), w = obj(x.wax);
    const ready = arr(w.mado).some(m => m && txt(m.n) && m.d) && +w.saac > 0 && !!w.bilow;
    const ok = PARTS.map(([k]) => k === 'wax' ? ready : txt(obj(h[k]).hadaf));
    const n = ok.filter(Boolean).length;
    // Ticks and notes of any kind. The habits every planner starts with do not count until one is ticked
    const use = anyDay(x.calaamad, a => arr(a).length > 0) || anyDay(x.salaad, a => arr(a).length > 0) || anyDay(x.adkaar, d => Object.keys(obj(d)).length > 0) ||
      anyDay(x.maalin, d => { d = obj(d); return +d.p > 0 || arr(d.h).some(y => y && (txt(y.t) || y.ok)) || arr(d.b).some(txt) });
    const other = use || arr(w.mado).some(m => m && txt(m.n)) || anyDay(x.dib, d => Object.values(obj(d)).some(v => txt(v) || +v > 0)) || anyDay(x.wdib, d => Object.values(obj(d)).some(txt)) ||
      Object.values(h).some(g => arr(obj(g).bilo).some(b => b && txt(b.t)));
    return { n, of: PARTS.length, ok, use, miss: PARTS.filter((_, i) => !ok[i]).map(p => p[1]), st: n === PARTS.length ? 'full' : n || other ? 'part' : 'none' };
  }
  window.HHBX = { PARTS, fill };
})();
