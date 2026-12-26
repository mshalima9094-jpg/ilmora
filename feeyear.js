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

/* বেতন ও ফি পাতার বাটন */
function fyBtns() {
  if (!fgC) return '';
  const sh = fyIn(fgC, fyS) == 10, b = (v, on, t) => `<button type="button" class="btn s${on ? '' : ' o'}" style="flex:1;margin:0;padding-left:6px;padding-right:6px" onclick="fyClsSet('${v}')">${on ? '✓ ' : ''}${t}</button>`;
  return `<div data-nopdf style="margin:0 0 10px"><small style="display:block;margin-bottom:4px"><b>${esc(fgC)}</b> শ্রেণির সেশন</small><div style="display:flex;gap:8px">${b('jan', !sh, 'জানুয়ারি–ডিসেম্বর')}${b('shawwal', sh, 'শাওয়াল–রমজান')}</div></div>`;
}
function fyClsSet(v) {
  if (!canW('inst')) return toast('এই ভূমিকায় পরিবর্তনের অনুমতি নেই');
  const c = fgC, now = fyIn(c, fyS) == 10 ? 'shawwal' : 'jan'; if (v == now) return;
  const ids = new Set(S.students.filter(x => x.cls == c).map(x => x.id));
  if (S.tx.some(t => t.kind == 'fee' && ids.has(t.sid)) && !confirm(c + ' শ্রেণিতে আগে জমা নেওয়া ফি আছে। সেশন বদলালে সেই হিসাব নতুন মাসের ঘরে দেখাবে না (রিসিট মুছবে না)। বদলাবেন?')) return;
  S.info = S.info || {}; S.info.yrCls = Object.assign({}, S.info.yrCls, { [c]: v });
  fgMode = 0; save(); render();
}
