/* ===========================================================
   প্রতিষ্ঠান তথ্য — নতুন ডিজাইন (লোগো → নাম → ঠিকানা → সেকশনসমূহ)
   - অ্যাডমিন/হিসাবরক্ষক: সেকশন এডিট, লুকানো/দেখানো, ওপরে-নিচে সাজানো, নতুন সেকশন যোগ
   - শিক্ষার্থী পোর্টাল: একই তথ্য শুধু দেখা যায় (S.info.sx ক্লাউডের cfg ডকুমেন্টের মাধ্যমে পৌঁছায়)
   =========================================================== */
(function () {
  'use strict';
  try { if (typeof IMGL === 'object' && !IMGL.mp) IMGL.mp = [180, 12] } catch (e) { }

  const IXD = [
    { id: 'intro', k: 'intro', t: 'প্রতিষ্ঠান পরিচিতি', ic: '📖' },
    { id: 'committee', k: 'committee', t: 'কার্যনির্বাহী কমিটি', ic: '🤝' },
    { id: 'admin', k: 'admin', t: 'পরিচালনা ও প্রশাসন', ic: '🏛️' },
    { id: 'edu', k: 'edu', t: 'শিক্ষা বিভাগসমূহ', ic: '📚' },
    { id: 'syl', k: 'syl', t: 'সিলেবাস', ic: '📝' },
    { id: 'teachers', k: 'teachers', t: 'শিক্ষক-শিক্ষিকামণ্ডলী', ic: '👨‍🏫' },
    { id: 'contact', k: 'contact', t: 'যোগাযোগ ও লোকেশন', ic: '📍' }
  ];
  const MAXB = 350000;                       /* সেকশন ডেটার সর্বোচ্চ আকার (বাইট) — ক্লাউড রেকর্ডের ৯৫০KB সীমার ভেতরে থাকার জন্য */
  const LBL = {                              /* সেকশনের ধরন অনুযায়ী তালিকার লেবেল */
    committee: ['সদস্যের নাম', 'পদবি (যেমন: সভাপতি)'], admin: ['নাম', 'পদবি / দায়িত্ব'],
    edu: ['বিভাগের নাম', 'সংক্ষিপ্ত পরিচিতি'], teachers: ['নাম', 'পদবি / বিষয়'], custom: ['শিরোনাম', 'উপশিরোনাম']
  };
  const IX = { open: '', se: '' };
  const ok = () => { try { return canW('inst') } catch (e) { return false } };
  const E = (x) => esc(x);
  const D = (x) => String(x == null ? '' : x);
  const telOf = (x) => D(typeof en === 'function' ? en(x) : x).replace(/[^\d+]/g, '');
  const info = () => (S.info = S.info || {});

  function defs() { return IXD.map(d => Object.assign({ on: 1, tx: '', it: [] }, d)) }
  function fill(a) {                         /* বাদ পড়া ডিফল্ট সেকশন যোগ; সিলেবাস বসে শিক্ষা বিভাগের ঠিক নিচে */
    IXD.forEach(d => {
      if (a.some(s => s.id == d.id)) return;
      const e = d.id == 'syl' ? a.findIndex(s => s.id == 'edu') : -1;
      a.splice(e < 0 ? a.length : e + 1, 0, Object.assign({ on: 1, tx: '', it: [] }, d));
    });
  }
  /* সিলেবাসের শ্রেণি: শিক্ষা বিভাগের তালিকা থেকে; তালিকা ফাঁকা থাকলে সেটিংসের শ্রেণি */
  function sylRows(s) {
    const all = secs(), edu = all.find(x => x.id == 'edu') || {}, sy = s.sy || {};
    const it = (edu.it || []).filter(x => D(x.n).trim());
    if (it.length) return it.map(x => ({ key: x.id, n: x.n, v: D(x.sy) }));
    return (typeof CL === 'function' ? CL() : []).map(c => ({ key: c, n: c, v: D(sy[c]) }));
  }
  function sylBody(s) {
    const adm = ok(), rows = sylRows(s).filter(r => adm || r.v);
    const h = rows.map(r => `<div style="display:flex;gap:10px;align-items:flex-start;padding:10px 0;border-bottom:1px solid var(--b)"><b style="flex:0 0 30%;overflow-wrap:anywhere">${E(r.n)}</b>${adm
      ? `<textarea rows="3" style="flex:1;min-width:0;margin:0" placeholder="বইয়ের নাম ও বিবরণ লিখুন" data-k="${E(r.key)}" onchange="ixSy(this.dataset.k,this.value)">${E(r.v)}</textarea>`
      : `<div style="flex:1;min-width:0;overflow-wrap:anywhere">${E(r.v).replace(/\n/g, '<br>')}</div>`}</div>`).join('');
    return h ? txBlk(s.tx) + h : txBlk(s.tx);
  }
  function secs() {
    const a = info().sx;
    if (!Array.isArray(a) || !a.length) return defs();
    const out = a.map(s => Object.assign({ on: 1, tx: '', it: [] }, s));
    fill(out);
    return out;
  }
  function mat() {                           /* প্রথম পরিবর্তনের আগে ডিফল্ট সেকশনগুলো ডেটায় বসিয়ে নেয় */
    const I = info();
    if (!Array.isArray(I.sx) || !I.sx.length) I.sx = defs();
    fill(I.sx);
    I.sx.forEach(s => { if (!Array.isArray(s.it)) s.it = [] });
    return I.sx;
  }
  const find = (id) => mat().find(s => String(s.id) == String(id));
  function guard() {
    if (!ok()) { toast('এই ভূমিকায় পরিবর্তনের অনুমতি নেই'); return false }
    return true;
  }
  function done(rr) {
    let n = 0; try { n = JSON.stringify(info().sx || []).length } catch (e) { }
    if (n > MAXB) toast('সেকশনের তথ্য অনেক বড় হয়ে গেছে; কিছু ছবি বা লেখা কমান', 1);
    save(); if (rr) render();
  }

  /* ---------- ছোট UI অংশ ---------- */
  const row = (l, v) => v ? `<div class="ix-r"><span>${l}</span><b>${v}</b></div>` : '';
  const callB = (p, lbl) => { const t = telOf(p); return t ? `<a class="ix-bt" href="tel:${E(t)}">📞 ${lbl || 'কল'}</a>` : '' };
  const person = (n, r, ph, im, nt) => {
    if (!n && !r && !ph && !nt) return '';
    const av = im ? `<img class="ix-av" src="${E(im)}" alt="" onclick="view(this.src)">` : `<span class="ix-av ix-av0">${E(D(n).trim().charAt(0) || '•')}</span>`;
    return `<div class="ix-p">${av}<div class="ix-pi"><b>${E(n)}</b>${r ? `<small>${E(r)}</small>` : ''}${nt ? `<em>${E(nt).replace(/\n/g, '<br>')}</em>` : ''}${ph ? `<span class="ix-ph">${E(ph)}</span>` : ''}</div>${ph ? callB(ph, '') : ''}</div>`;
  };
  const txBlk = (t) => t ? `<p class="ix-tx">${E(t).replace(/\n/g, '<br>')}</p>` : '';

  /* ---------- সেকশনের ভেতরের তথ্য (দেখার অংশ) ---------- */
  function body(s) {
    const v = info(), it = (s.it || []);
    const items = it.map(x => person(x.n, x.r, x.ph, x.im, x.nt)).join('');
    if (s.k == 'syl') return sylBody(s);
    if (s.k == 'intro') {
      return txBlk(s.tx) + row('প্রতিষ্ঠান কোড', E(v.code)) + row('প্রতিষ্ঠার সাল', E(v.est)) + row('শিক্ষা বর্ষ', E(v.year)) + row('অনুমোদন / লাইসেন্স', E(v.lic)) + items;
    }
    if (s.k == 'committee') {
      const a = [['প্রতিষ্ঠাতা', 'fdr'], ['সভাপতি', 'pre'], ['সেক্রেটারি', 'sec'], ['কোষাধ্যক্ষ', 'tre']].filter(x => v[x[1]]).map(x => person(v[x[1]], x[0], v[x[1] + 'ph'])).join('');
      return txBlk(s.tx) + a + items;
    }
    if (s.k == 'admin') {
      const a = v.head ? person(v.head, 'মুহতামিম / প্রধান শিক্ষক', v.ph) : '';
      return txBlk(s.tx) + a + items;
    }
    if (s.k == 'contact') {
      const addr = D(v.addr).trim(), ml = D(s.ml).trim();
      const mapU = ml ? (/^https?:\/\//i.test(ml) ? ml : 'https://' + ml) : (addr ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(D(S.inst) + ' ' + addr) : '');
      const bt = [callB(v.ph, 'কল করুন'), v.mail ? `<a class="ix-bt" href="mailto:${E(v.mail)}">✉️ ইমেইল</a>` : '', mapU ? `<a class="ix-bt" href="${E(mapU)}" target="_blank" rel="noopener noreferrer">🗺️ ম্যাপে দেখুন</a>` : ''].join('');
      return txBlk(s.tx) + row('ঠিকানা', E(addr)) + row('মোবাইল', E(v.ph)) + row('ইমেইল', E(v.mail)) + (v.web ? row('ওয়েবসাইট / ফেসবুক', webL(v.web)) : '') + (bt ? `<div class="ix-bts">${bt}</div>` : '') + items;
    }
    return txBlk(s.tx) + items;               /* edu / teachers / custom */
  }
  function hasBody(s) { return !!body(s).trim() }

  /* ---------- এডিটর (অ্যাডমিনের জন্য) ---------- */
  function editor(s) {
    const lb = LBL[s.k] || LBL.custom, i = E(s.id);
    const hasList = s.k != 'intro' && s.k != 'syl';
    const its = (s.it || []).map((x, n) => `<div class="ix-e">
      <div class="ix-eh"><b>${bd(n + 1)}</b><span>
        <button type="button" class="btn s o" onclick="ixIM('${i}',${n},-1)" ${n == 0 ? 'disabled' : ''}>↑</button>
        <button type="button" class="btn s o" onclick="ixIM('${i}',${n},1)" ${n == s.it.length - 1 ? 'disabled' : ''}>↓</button>
        <button type="button" class="btn s" style="background:var(--r)" onclick="ixID('${i}',${n})">🗑</button></span></div>
      <label>${lb[0]}<input value="${E(x.n)}" onchange="ixIS('${i}',${n},'n',this.value)"></label>
      <label>${lb[1]}<input value="${E(x.r)}" onchange="ixIS('${i}',${n},'r',this.value)"></label>
      <label>মোবাইল নম্বর (ঐচ্ছিক)<input inputmode="tel" value="${E(x.ph)}" onchange="ixIS('${i}',${n},'ph',this.value)"></label>
      <label>বিস্তারিত (ঐচ্ছিক)<textarea rows="2" onchange="ixIS('${i}',${n},'nt',this.value)">${E(x.nt)}</textarea></label>
      <label>ছবি (ঐচ্ছিক)${x.im ? ' <small>(আছে; নতুন দিলে বদলাবে)</small>' : ''}<input type="file" accept="image/*" onchange="ixIP('${i}',${n},this)"></label>
      ${x.im ? `<button type="button" class="btn s o" onclick="ixIS('${i}',${n},'im','',1)">ছবি সরান</button>` : ''}
    </div>`).join('');
    const imp = s.k == 'teachers' ? `<button type="button" class="btn s o" onclick="ixImp('${i}')">👨‍🏫 শিক্ষক তালিকা থেকে নাম আনুন</button>` : '';
    return `<div class="ix-ed">
      <label>সেকশনের শিরোনাম<input value="${E(s.t)}" onchange="ixS('${i}','t',this.value)"></label>
      <label>${s.k == 'intro' ? 'প্রতিষ্ঠানের পরিচিতি / ইতিহাস / লক্ষ্য-উদ্দেশ্য' : 'ভূমিকা / বিবরণ (ঐচ্ছিক)'}<textarea rows="${s.k == 'intro' ? 6 : 3}" onchange="ixS('${i}','tx',this.value)">${E(s.tx)}</textarea></label>
      ${s.k == 'contact' ? `<label>গুগল ম্যাপ লিংক (ঐচ্ছিক — ফাঁকা থাকলে ঠিকানা দিয়ে খুঁজবে)<input value="${E(s.ml)}" placeholder="https://maps.app.goo.gl/..." onchange="ixS('${i}','ml',this.value)"></label><p class="em" style="text-align:left">ঠিকানা, মোবাইল, ইমেইল, ওয়েবসাইট — এগুলো "✎ মৌলিক তথ্য" থেকে বদলান।</p>` : ''}
      ${s.k == 'committee' ? '<p class="em" style="text-align:left">প্রতিষ্ঠাতা/সভাপতি/সেক্রেটারি/কোষাধ্যক্ষ "✎ মৌলিক তথ্য" থেকে আসে। অন্য সদস্য নিচে যোগ করুন।</p>' : ''}
      ${s.k == 'admin' ? '<p class="em" style="text-align:left">মুহতামিম/প্রধান শিক্ষক "✎ মৌলিক তথ্য" থেকে আসে। অন্য দায়িত্বশীল নিচে যোগ করুন।</p>' : ''}
      ${hasList ? `<h4 style="margin:12px 0 6px">${s.k == 'edu' ? 'বিভাগের তালিকা' : s.k == 'teachers' ? 'শিক্ষক-শিক্ষিকার তালিকা' : 'তালিকা'}</h4>${its || '<p class="em">এখনো কিছু যোগ হয়নি</p>'}
      <div class="f2"><button type="button" class="btn s" onclick="ixIA('${i}')">＋ যোগ করুন</button>${imp}</div>` : ''}
      <div class="f2" style="margin-top:12px"><button type="button" class="btn" onclick="IXC.se='';render()">✔ হয়েছে</button>
      ${IXD.some(d => d.id == s.id) ? `<button type="button" class="btn o" onclick="ixRs('${i}')">↺ ডিফল্ট</button>` : `<button type="button" class="btn" style="background:var(--r)" onclick="ixDel('${i}')">🗑 সেকশন মুছুন</button>`}</div>
    </div>`;
  }

  /* ---------- মূল ভিউ ---------- */
  function iview() {
    const v = info(), adm = ok(), all = secs(), list = adm ? all : all.filter(s => s.on != 0 && hasBody(s));
    const head = `<div class="ix-h">
      <div class="ix-lg">${v.logo ? `<img src="${E(v.logo)}" alt="" onclick="view(this.src)">` : '<span>🕌</span>'}</div>
      <h2 class="ix-nm">${E(S.inst)}</h2>
      ${v.ar ? `<div class="ix-ar" dir="rtl">${E(v.ar)}</div>` : ''}
      ${v.addr ? `<div class="ix-ad">📍 ${E(v.addr)}</div>` : ''}
    </div>`;
    const tb = adm ? `<div class="ix-tb"><button type="button" class="btn s" onclick="instEd=1;render()">✎ মৌলিক তথ্য (নাম, লোগো, ঠিকানা, যোগাযোগ)</button></div>` : '';
    const cards = list.map((s, n) => {
      const open = IX.open == s.id || IX.se == s.id, ed = adm && IX.se == s.id, hid = s.on == 0;
      const ctl = adm ? `<div class="ix-ct" onclick="event.stopPropagation()">
        <button type="button" class="btn s o" title="ওপরে" onclick="ixMv('${E(s.id)}',-1)" ${n == 0 ? 'disabled' : ''}>↑</button>
        <button type="button" class="btn s o" title="নিচে" onclick="ixMv('${E(s.id)}',1)" ${n == list.length - 1 ? 'disabled' : ''}>↓</button>
        <button type="button" class="btn s o" onclick="ixTg('${E(s.id)}')">${hid ? '👁 দেখান' : '🙈 লুকান'}</button>
        <button type="button" class="btn s" onclick="IXC.se='${E(s.id)}';IXC.open='${E(s.id)}';render()">✎ এডিট</button></div>` : '';
      return `<details class="ix-s${hid ? ' ix-hid' : ''}" ${open ? 'open' : ''} ontoggle="if(this.open)IXC.open='${E(s.id)}';else if(IXC.open=='${E(s.id)}')IXC.open=''">
        <summary><span class="ix-ic">${s.ic || '📌'}</span><span class="ix-t">${E(s.t)}</span>${hid ? '<small class="ix-bg">শিক্ষার্থীদের কাছে লুকানো</small>' : ''}<span class="ix-ch">›</span></summary>
        <div class="ix-bd">${ctl}${ed ? editor(s) : (body(s) || (adm ? '<p class="em">এখনো কিছু যোগ হয়নি — "✎ এডিট" চাপুন</p>' : ''))}</div></details>`;
    }).join('');
    const add = adm ? `<div class="ix-add"><button type="button" class="btn o" onclick="ixAddS()">＋ নতুন সেকশন যোগ করুন</button><button type="button" class="btn s o" onclick="ixRsAll()">↺ সব সেকশন ডিফল্টে</button></div>` : '';
    const empty = !adm && !list.length ? '<p class="em">এখনো কোনো তথ্য প্রকাশ করা হয়নি</p>' : '';
    return `<div class="ixw">${head}${tb}<div class="ix-l">${cards}${empty}</div>${add}</div>`;
  }

  /* ---------- অ্যাকশন (অ্যাডমিন) ---------- */
  const A = {
    ixSy(key, val) {
      if (!guard()) return;
      const x = (find('edu').it || []).find(i => String(i.id) == key);
      if (x) x.sy = D(val).trim();
      else { const s = find('syl'); s.sy = Object.assign({}, s.sy, { [key]: D(val).trim() }) }
      done(0);
    },
    ixS(id, k, val) { if (!guard()) return; const s = find(id); if (!s) return; s[k] = D(val).trim(); if (k == 't' && !s.t) s.t = (IXD.find(d => d.id == id) || {}).t || 'সেকশন'; done(0) },
    ixTg(id) { if (!guard()) return; const s = find(id); if (!s) return; s.on = s.on == 0 ? 1 : 0; done(1) },
    ixMv(id, d) { if (!guard()) return; const a = mat(), i = a.findIndex(s => String(s.id) == String(id)), j = i + d; if (i < 0 || j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; done(1) },
    ixAddS() { if (!guard()) return; const a = mat(), id = 'c' + uid(); a.push({ id, k: 'custom', t: 'নতুন সেকশন', ic: '📌', on: 1, tx: '', it: [] }); IX.se = id; IX.open = id; done(1) },
    ixDel(id) { if (!guard()) return; if (IXD.some(d => d.id == id)) return; if (!confirm('এই সেকশন মুছে ফেলবেন?')) return; info().sx = mat().filter(s => String(s.id) != String(id)); IX.se = ''; IX.open = ''; done(1) },
    ixRs(id) { if (!guard()) return; if (!confirm('এই সেকশনের শিরোনাম, লেখা ও তালিকা ডিফল্টে ফিরবে। এগিয়ে যাবেন?')) return; const a = mat(), i = a.findIndex(s => s.id == id), d = IXD.find(x => x.id == id); if (i < 0 || !d) return; a[i] = Object.assign({ on: 1, tx: '', it: [] }, d); done(1) },
    ixRsAll() { if (!guard()) return; if (!confirm('সব সেকশন (কাস্টম সহ) মুছে ডিফল্ট অবস্থায় ফিরবে। এগিয়ে যাবেন?')) return; delete info().sx; IX.se = ''; IX.open = ''; done(1) },
    ixIA(id) { if (!guard()) return; const s = find(id); if (!s) return; s.it.push({ id: uid(), n: '', r: '', ph: '', nt: '', im: '' }); done(1) },
    ixID(id, n) { if (!guard()) return; const s = find(id); if (!s || !s.it[n]) return; if (!confirm('এই এন্ট্রি মুছবেন?')) return; s.it.splice(n, 1); done(1) },
    ixIM(id, n, d) { if (!guard()) return; const s = find(id); if (!s) return; const j = n + d; if (j < 0 || j >= s.it.length) return;[s.it[n], s.it[j]] = [s.it[j], s.it[n]]; done(1) },
    ixIS(id, n, k, val, rr) { if (!guard()) return; const s = find(id); if (!s || !s.it[n]) return; s.it[n][k] = D(val).trim(); done(rr ? 1 : 0) },
    async ixIP(id, n, inp) {
      if (!guard()) return; const f = inp.files && inp.files[0]; if (!f) return;
      const s = find(id); if (!s || !s.it[n]) return;
      const u = await imgFit(f, 'mp'); if (!u) { inp.value = ''; return }
      s.it[n].im = u; done(1);
    },
    ixImp(id) {
      if (!guard()) return; const s = find(id); if (!s) return;
      const T = Array.isArray(S.teachers) ? S.teachers : [];
      if (!T.length) return toast('শিক্ষক তালিকায় কেউ নেই');
      const have = new Set(s.it.map(x => D(x.n).trim()));
      let c = 0; T.forEach(t => { const nm = D(t.name).trim(); if (nm && !have.has(nm)) { s.it.push({ id: uid(), n: nm, r: D(t.post).trim(), ph: '', nt: '', im: '' }); c++ } });
      toast(c ? bd(c) + ' জনের নাম যোগ হয়েছে (মোবাইল নম্বর ও ছবি নিজে দিন)' : 'সবার নাম আগেই আছে'); done(1);
    }
  };
  Object.assign(window, A);
  window.IXC = IX;
  window.instV = iview;
  window.instSecs = secs;
})();
