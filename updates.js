/* প্রকাশ করুন (সুইচ), পোর্টালে প্রবেশপত্র, শিক্ষার্থী PDF বাটন, পাসওয়ার্ড দেখা */
function pubPanel() {
  const L = S.exams || [];
  if (!L.length) return `<div class="card"><p class="em">প্রকাশের জন্য আগে একটি পরীক্ষা তৈরি করুন</p></div>`;
  const e = L.find(x => x.id == exId) || L[0];
  const row = (k, icon, t, on, at) => `<div style="display:flex;align-items:center;gap:10px;padding:12px 0;border-top:1px solid #8884">
<span style="font-size:22px">${icon}</span><div style="flex:1;min-width:0"><b>${t}</b><small style="display:block;color:var(--m)">${on ? '✔ চালু — ' + dt(at) : 'বন্ধ — শিক্ষার্থীরা দেখতে পাচ্ছে না'}</small>${on && k != 'adm' ? `<button type="button" class="btn s o" style="margin:6px 0 0" onclick="pubSw('${k}',true)">🔄 হালনাগাদ করুন</button>` : ''}</div>
<button type="button" role="switch" aria-checked="${!!on}" aria-label="${t}" onclick="pubSw('${k}',${!on})" style="flex:none;width:58px;height:32px;border-radius:99px;border:0;padding:3px;cursor:pointer;background:${on ? 'var(--p)' : '#b8bfc4'};display:flex;justify-content:${on ? 'flex-end' : 'flex-start'}"><span style="width:26px;height:26px;border-radius:50%;background:#fff;box-shadow:0 1px 4px #0005"></span></button></div>`;
  const all = e.sp && e.sp.all !== false;
  return exPick(L) + `<div class="card"><b>📢 শিক্ষার্থী পোর্টালে প্রকাশ</b><small style="display:block;color:var(--m);margin:2px 0 8px">${esc(e.name)} (${esc(e.cls)}) · প্রত্যেকে শুধু নিজেরটাই দেখবে</small>
${row('adm', '🎫', 'প্রবেশপত্র', e.spa, (e.spa || {}).at)}${row('cmb', '📊', 'সম্মিলিত ফলাফল', all, (e.sp || {}).at)}</div>`;
}
async function pubSw(k, on) {
  const e = (S.exams || []).find(x => x.id == exId) || (S.exams || [])[0]; if (!e) return;
  if (k == 'cmb') return window.exSp(e.id, on ? 0 : 1);
  if (!canW('exams')) return toast('এই ভূমিকায় পরিবর্তনের অনুমতি নেই');
  if (on) e.spa = { at: Date.now() }; else delete e.spa;
  save(); render(); if (window.portalPub) await window.portalPub();
}

/* শিক্ষার্থী পোর্টাল */
function sxExtra() {
  const P = S._pj || {}, s = P.s || (S.students || [])[0] || {}, I = S.info || {};
  const adm = (P.adm || []).map((a, i) => `<div class="card"><div id="sxadm${i}" style="background:#fff;color:#111;border:3px double #0f766e;border-radius:10px;padding:14px;text-align:center">
<b style="font-size:18px">${esc(S.inst)}</b><div style="font-size:12px">${esc(I.addr || '')}</div><div style="display:inline-block;margin:8px 0;padding:3px 18px;border:1.5px solid #0f766e;border-radius:99px;font-weight:700">প্রবেশপত্র</div><div style="font-weight:700">${esc(a.name)}${a.year ? ' — ' + esc(a.year) : ''}</div>
<table style="width:100%;margin-top:8px;border-collapse:collapse;text-align:left;font-size:14px">${[['নাম', s.name], ['পিতা', s.father], ['শ্রেণি', s.cls], ['রোল', s.roll], ['আইডি', s.sno]].map(r => `<tr><td style="border:1px solid #bbb;padding:5px 8px;width:32%">${r[0]}</td><td style="border:1px solid #bbb;padding:5px 8px"><b>${esc(r[1] || '—')}</b></td></tr>`).join('')}</table>
<div style="margin-top:34px;text-align:right;font-size:12px"><span style="border-top:1px solid #333;padding-top:3px">মুহতামিমের স্বাক্ষর</span></div></div>
<button class="btn" onclick="pdfFlow(document.getElementById('sxadm${i}'),{title:'প্রবেশপত্র'})">⬇ প্রবেশপত্র ডাউনলোড</button></div>`).join('');
  return adm;
}
if (typeof SPG == 'object' && SPG.exams) {
  const o = SPG.exams;
  SPG.exams = () => { const x = sxExtra(); return !x ? o() : ((S._portal || []).length ? o() : '') + x; };
}

/* শিক্ষার্থী তথ্য PDF */
function stPdfBtn() {
  if (!S.students.length) return '';
  return `<div class="card stPdf"><button type="button" onclick="stPdfOpen()">📄 তথ্য PDF</button></div>`;
}
function stPdfOpen(one) {
  const cls = stCls().filter(c => S.students.some(s => s.cls == c));
  mdl('শিক্ষার্থীর তথ্য PDF', `<div class="card"><button class="btn" onclick="stPdfAllCls()">📚 সকল শ্রেণির তথ্য (${bn(S.students.length)} জন)</button></div>
<div class="card"><b>🏫 নির্দিষ্ট শ্রেণির তথ্য</b><label style="margin-top:8px">শ্রেণি<select id="stpc">${cls.map(c => `<option value="${esc(c)}">${esc(c)} — ${bn(S.students.filter(s => s.cls == c).length)} জন</option>`).join('')}</select></label><button class="btn" onclick="stPdfOneCls()">⬇ PDF ডাউনলোড</button></div>`);
}
function stPdfAllCls() { const o = stCls(); stPdf([...S.students].sort((a, b) => o.indexOf(a.cls) - o.indexOf(b.cls) || byRoll(a, b)), 'সকল শ্রেণি'); }
function stPdfOneCls() { const c = document.getElementById('stpc').value; stPdf(S.students.filter(s => s.cls == c).sort(byRoll), c); }

(function () {
  const st = document.createElement('style');
  st.textContent = `.stRow{display:flex;flex-wrap:wrap;gap:8px;align-items:stretch}.stRow>.card{flex:1 1 0;min-width:0;padding:12px 10px}.stRow>.card.stPdf{flex:0 0 36%;display:flex;align-items:center;justify-content:center}
.stRow summary{font-size:14px}.stPdf button{all:unset;cursor:pointer;font-weight:700;color:var(--p);font-size:14px;white-space:nowrap}.stRow>.card:has(details[open]){flex-basis:100%}.pweye{display:flex;gap:6px;align-items:center;margin:0 0 8px;font-size:13px}.pweye input{width:auto!important;margin:0!important}`;
  document.head.appendChild(st);
  /* লগইনে পাসওয়ার্ড দেখার ঘর ও Caps Lock সতর্কতা */
  const eye = () => document.querySelectorAll('input[type=password][name=pw]').forEach(i => {
    if (i.dataset.eye || !i.form || !i.form.querySelector('[name=em]') || i.autocomplete == 'new-password') return;
    i.dataset.eye = 1;
    const l = document.createElement('label'); l.className = 'pweye';
    l.innerHTML = '<input type="checkbox"> পাসওয়ার্ড দেখুন <b style="color:#c2410c"></b>';
    l.firstChild.onchange = ev => i.type = ev.target.checked ? 'text' : 'password';
    i.addEventListener('keyup', ev => l.lastElementChild.textContent = ev.getModifierState && ev.getModifierState('CapsLock') ? '⚠ Caps Lock চালু' : '');
    (i.closest('label') || i).after(l);
  });
  new MutationObserver(eye).observe(document.body, { childList: true, subtree: true });
  eye(); render();
})();
