/* শ্রেণিভিত্তিক সেশন: জানুয়ারি–ডিসেম্বর অথবা শাওয়াল–রমজান। বাছাই না করলে সেটিংসের "বছর শুরু" প্রযোজ্য */
(function () {
  const clsOf = sid => ((S.students || []).find(x => x.id == sid) || {}).cls || '';
  const wrap = (name, pick) => {
    const f = window[name]; if (typeof f != 'function') return console.warn('feeyear', name);
    window[name] = function (...a) { return fyIn(pick(...a), () => f.apply(this, a)); };
  };
  ['feeSplit', 'feeAdvBlock', 'fcOther'].forEach(n => wrap(n, sid => clsOf(sid)));
  wrap('fcPay', id => clsOf(id));
  ['admPay', 'hsPay', 'feeTotBox'].forEach(n => wrap(n, st => (st || {}).cls));
  wrap('feeXrows', (d, s) => (s || {}).cls);
  wrap('fsDue', () => fgC);
  wrap('sub', ev => { const i = ev && ev.target && ev.target.elements && ev.target.elements.sid; return i ? clsOf(i.value) : fyC; });
  wrap('fgData', () => fyC);                                   // ভেতরে প্রতি লেনদেনে শ্রেণি বদলায়, শেষে আগেরটায় ফেরে
  const fg = window.fgPage;
  window.fgPage = function (...a) {
    const cl = stCls(); if (!fgC || !cl.includes(fgC)) fgC = cl.find(c => S.students.some(x => x.cls == c)) || cl[0] || '';
    return fyIn(fgC, () => fg.apply(this, a));
  };
  wrap('fgPdfCls', () => fgC);
  wrap('feeSum', () => fgC);
  if (typeof SPG == 'object') ['dash', 'fees'].forEach(k => { const f = SPG[k]; if (f) SPG[k] = function (...a) { return fyIn((stu() || {}).cls, () => f.apply(this, a)); }; });
  const r0 = window.render;
  window.render = function (...a) { fyC = ''; return r0.apply(this, a); };
  render();
})();

/* সেটিংস → অন্যান্য ফিচার: প্রতিটি শ্রেণির সেশন */
function fyClsUI() {
  const rows = stCls().map(c => {
    const sh = fyIn(c, fyS) == 10, b = (v, on, t) => `<button type="button" class="btn s${on ? '' : ' o'}" style="margin:0;padding:6px 8px;font-size:12px;width:auto" data-c="${esc(c)}" onclick="fyClsSet(this.dataset.c,'${v}')">${on ? '✓ ' : ''}${t}</button>`;
    return `<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:8px 0;border-bottom:1px solid var(--b)"><b style="flex:1;min-width:90px">${esc(c)}</b>${b('jan', !sh, 'জানু–ডিসে')}${b('shawwal', sh, 'শাওয়াল–রমজান')}</div>`;
  }).join('');
  return `<div class="card"><b>শ্রেণিভিত্তিক সেশন</b>${rows || '<p class="em">আগে শ্রেণি যোগ করুন</p>'}</div>`;
}
function fyClsSet(c, v) {
  if (!canW('inst')) return toast('এই ভূমিকায় পরিবর্তনের অনুমতি নেই');
  const now = fyIn(c, fyS) == 10 ? 'shawwal' : 'jan'; if (v == now) return;
  const ids = new Set(S.students.filter(x => x.cls == c).map(x => x.id));
  if (S.tx.some(t => t.kind == 'fee' && ids.has(t.sid)) && !confirm(c + ' শ্রেণিতে আগে জমা নেওয়া ফি আছে। সেশন বদলালে সেই হিসাব নতুন মাসের ঘরে দেখাবে না (রিসিট মুছবে না)। বদলাবেন?')) return;
  S.info = S.info || {}; S.info.yrCls = Object.assign({}, S.info.yrCls, { [c]: v });
  const all = stCls().map(x => S.info.yrCls[x] || S.info.yrStart || 'jan');
  if (all.every(x => x == v)) S.info.yrStart = v;   // সব শ্রেণি একই হলে প্রতিষ্ঠানের সাধারণ হিসাবও সেই বছরে
  fgMode = 0; save(); render();
}
