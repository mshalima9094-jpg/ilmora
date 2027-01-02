/* ILMORA — শিক্ষার্থী পোর্টাল: নতুন নকশা + লেখার আকার নিয়ন্ত্রণ
   saas.js-এর পরে লোড হয় এবং শিক্ষার্থী-পাতাগুলো (SPG) নতুন করে সাজায়। স্টাইল: portal.css */
(() => {
  if (typeof SPG === 'undefined') return;
  const FK = 'ilmora-sfs2', ST = [.7, .8, .9, 1, 1.12, 1.25, 1.4], DF = 3;   // DF = স্বাভাবিক (১০০%)
  const gi = () => { try { const r = localStorage.getItem(FK), v = r === null ? DF : parseInt(r, 10); return v >= 0 && v < ST.length ? v : DF } catch (e) { return DF } };
  const pc = i => bn(Math.round(ST[i] * 100)) + '%';
  const ap = () => {
    const i = gi();
    document.querySelectorAll('.sx').forEach(e => e.style.zoom = ST[i]);
    document.querySelectorAll('.sx-fl').forEach(e => e.textContent = pc(i));
    document.querySelectorAll('[data-fs=m]').forEach(b => b.disabled = i == 0);
    document.querySelectorAll('[data-fs=p]').forEach(b => b.disabled = i == ST.length - 1);
  };
  window.sxFs = d => {
    const i = d === 0 ? DF : Math.min(ST.length - 1, Math.max(0, gi() + d));
    try { localStorage.setItem(FK, String(i)) } catch (e) { }
    ap();
  };
  const bar = () => {
    const i = gi();
    return `<div class="sx-fs" role="group" aria-label="লেখার আকার"><span>🔤 লেখার আকার</span><div>
    <button type="button" data-fs="m" onclick="sxFs(-1)" aria-label="লেখা ছোট করুন" ${i == 0 ? 'disabled' : ''}><span style="font-size:.8em">অ</span>−</button>
    <b class="sx-fl">${pc(i)}</b>
    <button type="button" data-fs="p" onclick="sxFs(1)" aria-label="লেখা বড় করুন" ${i == ST.length - 1 ? 'disabled' : ''}><span style="font-size:1.25em">অ</span>+</button>
    <button type="button" onclick="sxFs(0)" aria-label="স্বাভাবিক আকারে ফিরুন">↺</button></div></div>`;
  };
  const BELL_SVG = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9z"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>';
  const MENU_SVG = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
  const W = h => `<div class="sx" style="zoom:${ST[gi()]}">${h}</div>`;
  const MS = ['জানু', 'ফেব্রু', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টে', 'অক্টো', 'নভে', 'ডিসে'];
  const em = (i, t) => `<div class="sx-em"><i>${i}</i><p>${t}</p></div>`;
  const num = x => parseFloat(String(x == null ? '' : x).replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d)).replace(/[^\d.]/g, ''));
  const ring = (v, c, sm) => `<div class="sx-ring${sm ? ' sm' : ''}" style="--v:${Math.max(0, Math.min(100, v || 0))};--rc:${c || 'var(--g)'}"><b>${v == null ? '—' : bn(Math.round(v)) + '%'}</b></div>`;
  const gr = () => { const h = new Date().getHours(); return h < 5 ? 'শুভ রাত্রি' : h < 12 ? 'শুভ সকাল' : h < 16 ? 'শুভ দুপুর' : h < 18 ? 'শুভ বিকাল' : 'শুভ সন্ধ্যা' };
  const av = s => s.photo ? `<img src="${esc(s.photo)}" alt="">` : `<span>${esc((s.name || '?').trim()[0] || '?')}</span>`;
  /* অগ্রিম বেতন: আগের সব মাস পরিশোধ থাকলেই পরের মাস দেওয়া যাবে (নভেম্বর বাকি রেখে ডিসেম্বর নয়) */
  const sxPrevPaid = (P, m) => {
    const f = +(P.s || {}).fee || 0, ad = stuDue(P).ad || {}, y = m.slice(0, 4);
    for (let i = 1; i <= 12; i++) { const k = y + '-' + String(i).padStart(2, '0'); if (k >= m) break; if (!(stM(P.s) && k < stM(P.s)) && (ad[k] || 0) < f) return k }
    return '';
  };
  window.sxPrevPaid = (P, m) => !sxPrevPaid(P, m);
  /* ================= রিসিট (রশিদ) — মাদরাসার বেতন আদায়ের রশিদের নমুনা অনুযায়ী ================= */
  const BW = 'শূন্য,এক,দুই,তিন,চার,পাঁচ,ছয়,সাত,আট,নয়,দশ,এগারো,বারো,তেরো,চৌদ্দ,পনেরো,ষোল,সতেরো,আঠারো,ঊনিশ,বিশ,একুশ,বাইশ,তেইশ,চব্বিশ,পঁচিশ,ছাব্বিশ,সাতাশ,আটাশ,ঊনত্রিশ,ত্রিশ,একত্রিশ,বত্রিশ,তেত্রিশ,চৌত্রিশ,পঁয়ত্রিশ,ছত্রিশ,সাঁইত্রিশ,আটত্রিশ,ঊনচল্লিশ,চল্লিশ,একচল্লিশ,বিয়াল্লিশ,তেতাল্লিশ,চুয়াল্লিশ,পঁয়তাল্লিশ,ছেচল্লিশ,সাতচল্লিশ,আটচল্লিশ,ঊনপঞ্চাশ,পঞ্চাশ,একান্ন,বাহান্ন,তিপ্পান্ন,চুয়ান্ন,পঞ্চান্ন,ছাপ্পান্ন,সাতান্ন,আটান্ন,ঊনষাট,ষাট,একষট্টি,বাষট্টি,তেষট্টি,চৌষট্টি,পঁয়ষট্টি,ছেষট্টি,সাতষট্টি,আটষট্টি,ঊনসত্তর,সত্তর,একাত্তর,বাহাত্তর,তিয়াত্তর,চুয়াত্তর,পঁচাত্তর,ছিয়াত্তর,সাতাত্তর,আটাত্তর,ঊনআশি,আশি,একাশি,বিরাশি,তিরাশি,চুরাশি,পঁচাশি,ছিয়াশি,সাতাশি,আটাশি,ঊননব্বই,নব্বই,একানব্বই,বিরানব্বই,তিরানব্বই,চুরানব্বই,পঁচানব্বই,ছিয়ানব্বই,সাতানব্বই,আটানব্বই,নিরানব্বই'.split(',');
  const takaW = n => {
    n = Math.round(+n || 0); if (n <= 0) return 'শূন্য';
    const p = [], cr = Math.floor(n / 1e7); n %= 1e7; const lk = Math.floor(n / 1e5); n %= 1e5; const th = Math.floor(n / 1e3); n %= 1e3; const hu = Math.floor(n / 100), r = n % 100;
    if (cr) p.push((cr < 100 ? BW[cr] : bn(cr)) + ' কোটি'); if (lk) p.push(BW[lk] + ' লাখ'); if (th) p.push(BW[th] + ' হাজার'); if (hu) p.push(BW[hu] + 'শত'); if (r) p.push(BW[r]);
    return p.join(' ');
  };
  const RCL = ['মাসের বেতন', 'মাসের খোরাকি বাবদ', '১ম/২য়/বার্ষিক পরীক্ষার ফি', 'ভর্তি ফরম', 'ভর্তি/পুনঃ ভর্তি ফি', 'আবাসন ফি', 'বিবিধ'], TRL = ['১ম', '২য়', '৩য়'];
  const rcRows = (L, X = []) => {
    const R = Array.from({ length: 7 + X.length }, () => ({ d: [], a: 0, u: 0 }));
    L.forEach(t => {
      const ft = t.ftype || 'salary', key = String((t.cat || '') + ' ' + (t.note || '') + ' ' + (t.exName || '')); let i, d = '';
      const j = ft === 'salary' || ft === 'exam' || ft === 'hostel' ? -1 : X.findIndex(n => n && key.includes(n));
      if (j >= 0) i = 7 + j;
      else if (ft === 'salary') { i = 0; d = ''; if (t.month) (R[0].m = R[0].m || []).push(t.month) }
      else if (ft === 'hostel') { i = 5; d = 'আবাসন ' + TRL[(+t.term || 1) - 1] }
      else if (ft === 'exam') { i = 2; d = t.tm ? 'ফি ' + TRL[t.tm - 1] : (t.exName || '') }
      else if (/খোরাকি|খাবার/.test(key)) { i = 1; d = ''; if (t.month) (R[1].m = R[1].m || []).push(t.month) }
      else if (/ফরম/.test(key)) i = 3;
      else if (/ভর্তি/.test(key)) i = 4;
      else if (/আবাসন|হোস্টেল|থাকা/.test(key)) i = 5;
      else { i = 6; d = t.note || t.cat || '' }
      R[i].a += +t.amt || 0; R[i].u = 1; if (d && !R[i].d.includes(d)) R[i].d.push(d);
    });
    R.forEach(r => { if (r.m && r.m.length) { const g = rcMonths(r.m); g.forEach(x => { if (!r.d.includes(x)) r.d.unshift(x) }); r.d = [...g, ...r.d.filter(x => !g.includes(x))] } });
    return R;
  };
  /* টানা মাসগুলো সংক্ষেপে: "জানুয়ারি থেকে এপ্রিল ২০২৬" */
  const rcMonths = arr => {
    const u = [...new Set(arr.filter(x => /^\d{4}-\d{2}$/.test(x)))].sort(), out = [];
    const idx = m => +m.slice(0, 4) * 12 + (+m.slice(5, 7) - 1), nm = m => +m.slice(0, 4) < 1900 ? HM[+m.slice(5, 7) - 1] : new Date(m + '-01').toLocaleDateString('bn-BD', { month: 'long' }), yy = m => String(m.slice(0, 4)).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
    let i = 0;
    while (i < u.length) {
      let j = i; while (j + 1 < u.length && idx(u[j + 1]) === idx(u[j]) + 1) j++;
      const a = u[i], b = u[j];
      if (i === j) out.push(nm(a) + ' ' + yy(a));
      else if (a.slice(0, 4) === b.slice(0, 4)) out.push(nm(a) + ' থেকে ' + nm(b) + ' ' + yy(b));
      else out.push(nm(a) + ' ' + yy(a) + ' থেকে ' + nm(b) + ' ' + yy(b));
      i = j + 1;
    }
    return out;
  };
  const rcZoom = I => (+((I || S.info || {}).rcFs) || 100) / 100;
  const rcAl = I => (I || S.info || {}).rcAlign || 'left';
  const rcShareOrPdf = async (html, title, fn) => {
    const d = document.createElement('div'); d.style.cssText = 'position:absolute;left:-12000px;top:0;width:720px;background:#fff;color:#1b2a4a'; d.innerHTML = html; document.body.appendChild(d); d.querySelectorAll('.dz').forEach(x => x.style.setProperty('--z', '1')); try { window.rcFitText && window.rcFitText(d) } catch (e) { }
    try {
      if (navigator.share && navigator.canShare && window.h2c && (/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform)))) {
        try {
          const el = d.querySelector('.rc,.dz') || d;
          const c = await h2c(el, { scale: 3, backgroundColor: '#fff' });
          const bl = await new Promise(r => c.toBlob(r, 'image/png'));
          if (bl) {
            const file = new File([bl], fn + '.png', { type: 'image/png' });
            if (navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title }); return }
          }
        } catch (e) { }
      }
      await pdfFlow(d, { title, hdr: false, land: false, fn: fn + '.pdf' });
    } finally { d.remove() }
  };
  window.rcptPdf = async () => {
    const L = window.__rcL || [], s = window.__rcS || {}; if (!L.length) return;
    const no = String(L[0].no || '').replace(/[^A-Za-z0-9_-]/g, '') || today();
    await rcShareOrPdf(rcptHtml(L, s), 'বেতন আদায়ের রশিদ', 'receipt-' + no);
  };
  /* A4-এ ২ বা ৪ কপি (সেটিংস → অন্যান্য ফিচার)। ৪-এর মোডে প্রথম রিসিট "অপেক্ষায়" রেখে পরেরটির সাথে ছাপা যায় */
  let upHold = null;
  const upMode = () => CTX_STU() ? 0 : +((S.info || {}).rcUp) || 0, CTX_STU = () => !!S._pj;
  const upKey = () => { const L = window.__rcL || []; return L.length ? [L[0].sid, L[0].no, L[0].date].join('|') : '' };
  const upBtns = () => {
    const m = upMode(), b = (f, t, c) => `<button type="button" class="btn ${c || ''}" onclick="${f}">${t}</button>`;
    if (!m) return '';
    if (m == 2) return b('rcUpPdf()', '🖨 A4-এ ২ কপি PDF');
    if (upHold && upHold.k !== upKey()) return b('rcUpPdf(1)', '🖨 ২ জনের ৪ কপি PDF (' + esc(upHold.n) + ' সহ)') + b('rcUpDrop()', 'অপেক্ষার রিসিট বাদ দিন', 'o');
    return b('rcUpPdf()', '🖨 এই শিক্ষার্থীর ২ কপি PDF') + (upHold ? '<small>অপেক্ষায় রাখা হয়েছে। পরের শিক্ষার্থীর রিসিট খুলুন।</small>' : b('rcUpKeep()', '➕ পরের রিসিটের সাথে ছাপব', 'o'));
  };
  const upShot = async (L, s) => {
    const d = document.createElement('div'); d.style.cssText = 'position:absolute;left:-12000px;top:0;width:720px;background:#fff;color:#1b2a4a'; d.innerHTML = rcptHtml(L, s); document.body.appendChild(d);
    try { try { window.rcFitText && window.rcFitText(d) } catch (e) { } return await h2c(d.querySelector('.rc') || d, { scale: 2, backgroundColor: '#fff' }) } finally { d.remove() }
  };
  window.rcUpKeep = () => { upHold = { k: upKey(), L: window.__rcL, s: window.__rcS, n: (window.__rcS || {}).name || '' }; rcptShow(window.__rcL, window.__rcS, 1) };
  window.rcUpDrop = () => { upHold = null; rcptShow(window.__rcL, window.__rcS, 1) };
  window.rcUpPdf = async pair => {
    try {
      toast('PDF তৈরি হচ্ছে…');
      const two = upMode() == 2, W = two ? 2339 : 1654, H = two ? 1654 : 2339, cw = W / 2, ch = two ? H : H / 2;
      const list = [[window.__rcL, window.__rcS]]; if (pair && upHold) list.unshift([upHold.L, upHold.s]);
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
      g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.fillStyle = '#000'; g.textAlign = 'center'; g.font = 'bold 30px SolaimanLipi, sans-serif';
      for (let r = 0; r < list.length; r++) {
        const im = await upShot(list[r][0], list[r][1]), k = Math.min((cw - 60) / im.width, (ch - 90) / im.height), w = im.width * k, h = im.height * k;
        ['মাদরাসা কপি', 'অভিভাবক কপি'].forEach((t, i) => { const x = i * cw, y = r * ch; g.fillText(t, x + cw / 2, y + 45); g.drawImage(im, x + (cw - w) / 2, y + 65, w, h) });
      }
      g.setLineDash([12, 10]); g.strokeStyle = '#999'; g.beginPath(); g.moveTo(cw, 0); g.lineTo(cw, H); if (!two) { g.moveTo(0, ch); g.lineTo(W, ch) } g.stroke();
      const bin = atob(cv.toDataURL('image/jpeg', .92).split(',')[1]), data = Uint8Array.from(bin, c => c.charCodeAt(0));
      await repSave('receipt-a4-' + today() + '.pdf', mkPdf([{ d: data, w: W, h: H, pw: two ? 841.89 : 595.28, ph: two ? 595.28 : 841.89 }]));
      if (pair) upHold = null; toast('PDF তৈরি হয়েছে');
    } catch (e) { toast('PDF তৈরি করা যায়নি: ' + e.message, 1) }
  };
  window.rcptShow = (L, s, again) => {
    if (again) { const o = document.querySelector('.rcw'); const m = o && o.closest('.md'); if (m) m.remove() }
    if (!L || !L.length) return toast('রিসিটের তথ্য পাওয়া যায়নি', 1);
    window.__rcL = L; window.__rcS = s || {};
    mdl('🧾 রিসিট', `<div class="rcw">${rcptHtml(L, s)}</div><div class="rc-ac">${upBtns()}<button type="button" class="btn" onclick="rcptPdf()">⬇ ডাউনলোড / শেয়ার</button></div>`, { nopdf: 1 });
  };
  window.rcptNo = (no, date, sid) => { const s = (S.students || []).find(x => x.id == sid) || {}; rcptShow((S.tx || []).filter(t => t.kind == 'fee' && t.sid == sid && String(t.no) == String(no) && t.date == date), s) };
  window.rcptAfter = t => { try { const s = (S.students || []).find(x => x.id == t.sid); if (!s) return; const L = (S.tx || []).filter(x => x.kind == 'fee' && x.sid == t.sid && String(x.no) == String(t.no) && x.date == t.date); if (L.length) rcptShow(L, s) } catch (e) { } };
  window.sxRcNo = (no, date) => { const P = spP(); rcptShow((P.fees || []).filter(x => String(x.no) == String(no) && x.date == date), P.s) };
  window.sxRcT = n => { const P = spP(), y = today().slice(0, 4), t = (P.fees || []).find(x => (x.ftype || 'salary') != 'salary' && x.tm == n && String(x.tfy) == y); if (t) sxRcNo(t.no, t.date) };

  /* ================= প্রাপ্তি রশিদ (দান / যাকাত / সদকা / ফিতরা ইত্যাদি) ================= */
  const DON_ST = ['ডিফল্ট (বর্তমান)', 'গোল্ডেন ক্রিম', 'আধুনিক নীল', 'ইসলামিক সবুজ', 'মিনিমাল'];
  const rcDs = I => { const n = +((I || S.info || {}).rcDon); return n >= 1 && n <= DON_ST.length ? n : 1 };
  const DON_SAMPLE = () => ({ id: 'sample', no: '১০১', date: today(), who: 'নমুনা দাতা', addr: 'নমুনা ঠিকানা, ঢাকা', amt: 5000, cat: 'দান', note: '', method: 'বিকাশ' });
  window.donRcptPicker = () => `<div class="rc-pk" role="group" aria-label="রিসিপ্টের ডিজাইন">${DON_ST.map((x, i) => `<button type="button" class="${rcDs() == i + 1 ? 'on' : ''}" data-n="${i + 1}" onclick="donRcptStyle(${i + 1})">${bn(i + 1)}. ${x}</button>`).join('')}</div>`;
  window.donRcptStyle = n => {
    S.info = S.info || {}; S.info.rcDon = n; try { save() } catch (e) { }
    document.querySelectorAll('.rc-pk button').forEach(b => b.classList.toggle('on', +b.dataset.n === n));
    document.querySelectorAll('.rcw[data-don]').forEach(el => { const t = el.dataset.don === 'sample' ? DON_SAMPLE() : window.__donT; if (t) el.innerHTML = donRcptHtml(t) });
    try { rcEdRefresh('don') } catch (e) { }
  };
  /* ---- গ্রাফিক্স সহায়ক (SVG) ---- */
  const lf = (x, y, r, s, a, b) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0 0C8-16 34-16 46 0 34 16 8 16 0 0Z" fill="${a}"/><path d="M0 0C8-16 34-16 46 0 20-6 8-5 0 0Z" fill="${b}" opacity=".6"/><path d="M3 0H43" stroke="#fff" stroke-opacity=".55" stroke-width="1.2"/></g>`;
  const st8 = (x, y, r, f, o) => `<g transform="translate(${x} ${y})" fill="${f}" opacity="${o}"><rect x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}"/><rect x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}" transform="rotate(45)"/></g>`;
  const lg = (id, a, b, v) => `<linearGradient id="${id}" x1="0" y1="0" x2="${v ? 0 : 1}" y2="${v ? 1 : 0}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const stars = (c, o, y0, y1) => { let s = ''; for (let x = 30; x < 720; x += 60) for (const y of [y0, y1]) s += st8(x + (y == y1 ? 30 : 0), y, 8, c, o); return s };
  const ART = {
    /* ১ — ডিফল্ট: ফুলেল ঢেউখেলানো নীল */
    1: () => `<defs>${lg('a1b', '#ffffff', '#d3eafa', 1)}${lg('a1r', '#0b4a8f', '#1d6fc4')}${lg('a1s', '#1e88e5', '#5bc0f8')}</defs>
<rect width="720" height="330" fill="url(#a1b)"/>
<g opacity=".18" fill="none" stroke="#5b8fc9" stroke-width="1.4"><circle cx="704" cy="215" r="62"/><circle cx="704" cy="215" r="44"/><circle cx="668" cy="150" r="30"/></g>${st8(704, 215, 28, '#8fb3d9', .2)}${st8(16, 252, 22, '#a6cdee', .28)}
<rect x="92" y="48" width="420" height="42" rx="8" fill="#fff" opacity=".93"/>
${lf(0, 10, -80, .95, '#5b97dd', '#2b6cbf')}${lf(2, 52, -35, 1.1, '#3f86d6', '#9cc8f2')}${lf(18, 28, -62, 1, '#6aa6e6', '#2d6fc0')}${lf(30, 84, -8, .9, '#e08fb6', '#f5c4d9')}${lf(44, 12, -108, .85, '#e8a1c1', '#c8527f')}${lf(10, 96, 20, .8, '#e8a1c1', '#c8527f')}
<path d="M0 106H720" stroke="#6fb3d9" stroke-width="1.3"/>
<rect x="24" y="280" width="640" height="34" rx="17" fill="#bfe3fa"/>
<rect y="316" width="360" height="14" fill="url(#a1r)"/><rect x="360" y="316" width="360" height="14" fill="url(#a1s)"/>
<path d="M527 20a6.5 6.5 0 0 1 6.5 6.5c0 5-6.5 11-6.5 11s-6.5-6-6.5-11A6.5 6.5 0 0 1 527 20z" fill="#8a96a3"/><circle cx="527" cy="26.5" r="2.3" fill="#fff"/>`,
    /* ২ — গোল্ডেন ক্রিম */
    2: () => `<defs>${lg('a2b', '#fff8e3', '#f6e0a4', 1)}${lg('a2g', '#f2d27a', '#b98a22')}</defs>
<rect width="720" height="330" fill="url(#a2b)"/>${st8(636, 196, 42, '#c4912a', .1)}${st8(636, 196, 22, '#c4912a', .1)}
<rect x="6" y="6" width="708" height="318" rx="12" fill="none" stroke="url(#a2g)" stroke-width="2.2"/>
<rect x="12" y="12" width="696" height="306" rx="9" fill="none" stroke="#d4a72c" stroke-width=".8" stroke-dasharray="3 3"/>
<rect x="30" y="106" width="660" height="1.8" fill="url(#a2g)"/><rect x="30" y="278" width="660" height="1.8" fill="url(#a2g)"/>`,
    /* ৩ — আধুনিক নীল */
    3: () => `<defs>${lg('a3h', '#0a2a63', '#2166c9')}${lg('a3b', '#fafcff', '#e8f1fc', 1)}</defs>
<rect width="720" height="330" fill="url(#a3b)"/>
<rect width="720" height="98" fill="url(#a3h)"/><circle cx="650" cy="14" r="92" fill="#fff" opacity=".06"/><circle cx="96" cy="104" r="70" fill="#fff" opacity=".05"/>
<rect y="98" width="720" height="3" fill="#38bdf8"/>
<rect y="276" width="720" height="42" fill="#e1edfb"/><rect y="276" width="720" height="1.8" fill="#38bdf8"/>
<rect y="318" width="720" height="12" fill="#0a2a63"/>`,
    /* ৪ — ইসলামিক সবুজ */
    4: () => `<defs>${lg('a4h', '#08502f', '#14854f')}</defs>
<rect width="720" height="330" fill="#e9f6ee"/><rect width="720" height="100" fill="url(#a4h)"/>${stars('#f2d06b', .13, 24, 72)}
<rect y="100" width="720" height="3" fill="#e0b84a"/>
<rect x="20" y="112" width="680" height="156" rx="10" fill="#f4fbf7" stroke="#cfe6da"/>
<rect y="276" width="720" height="42" fill="#d3eadb"/><rect y="318" width="720" height="12" fill="#08502f"/>`,
    /* ৫ — মিনিমাল */
    5: () => `<rect width="720" height="330" fill="#fff"/>
<rect width="720" height="9" fill="#8b1a2b"/><rect y="321" width="720" height="9" fill="#8b1a2b"/>
<rect x="10" y="14" width="700" height="300" fill="none" stroke="#555" stroke-width="1.2"/>
<path d="M10 106H710M10 276H710" stroke="#555" stroke-width="1.2"/>`
  };
  const DON_EM = { 2: '#c4912a', 3: '#ffffff', 4: '#f2d06b', 5: '#8b1a2b' };
  const emblem = c => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60" width="100%" height="100%"><g fill="none" stroke="${c}" stroke-width="3.2" stroke-linejoin="round"><rect x="13" y="13" width="34" height="34"/><rect x="13" y="13" width="34" height="34" transform="rotate(45 30 30)"/></g><circle cx="30" cy="30" r="8" fill="none" stroke="${c}" stroke-width="2.6"/></svg>`;
  const b2 = x => String(x == null ? '' : x).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
  const DON_NOTE = 'বিঃদ্রঃ অনুদান দেয়ার পর রিসিট বুঝে নেওয়ার অনুরোধ রইল।';
  /* ================= রিসিট ডিজাইন ইঞ্জিন — প্রতিটি লেখা/ছবি সরানো, ছোট-বড়, ফন্ট বদলানো যায় ================= */
  const FFS = [['', 'ডিফল্ট ফন্ট', ''], ['sl', 'সোলায়মান লিপি', "'SolaimanLipi',sans-serif"], ['ns', 'নোটো সান্স বাংলা', "'Noto Sans Bengali',sans-serif"], ['nr', 'নোটো সেরিফ বাংলা', "'Noto Serif Bengali','SolaimanLipi',serif"]].concat(Array.from({ length: 13 }, (_, i) => ['nf' + (i + 1), 'নামের ফন্ট ' + bn(i + 1), "'NF" + (i + 1) + "','SolaimanLipi',sans-serif"]));
  FFS.push(['ar', 'আরবি ফন্ট (হাফস)', "'Amiri','Scheherazade New','Noto Naskh Arabic','Traditional Arabic',serif"]);
  const FF = {}; FFS.forEach(f => { FF[f[0]] = f[2] });
  window.rcFonts = { FFS, FF };
  const FSM = {};
  const LS = tid => { S.info = S.info || {}; const R = S.info.rcL = S.info.rcL || {}; const L = R[tid] = R[tid] || {}; L.ov = L.ov || {}; L.cu = L.cu || []; L.img = L.img || {}; if (/^sal\d?$/.test(tid) && L.v !== 2) { L.ov = {}; L.cu = []; L.img = {}; delete L.col; L.v = 2 } return L };
  const setP = (tid, id, k, v) => { const L = LS(tid), c = L.cu.find(x => x.id == id); if (c) c[k] = v; else (L.ov[id] = L.ov[id] || {})[k] = v; try { save() } catch (e) { } };
  const mkLay = (def, tid) => { const L = LS(tid); return def.map(d => Object.assign({}, d, L.ov[d.id] || {})).concat(L.cu.map(c => Object.assign({}, c, { cu: 1 }))) };
  const EMB = n => 'data:image/svg+xml;utf8,' + encodeURIComponent(emblem(DON_EM[n] || '#8b1a2b'));
  const imgSrc = (tid, src) => { const I = S.info || {}, im = LS(tid).img || {}; if (im[src]) return im[src]; if (src == 'lg') return (I.rcNoLg && /^sal/.test(tid)) ? '' : I.logo || (/^don[2-5]$/.test(tid) ? EMB(+tid.slice(3)) : ''); if (src == 'wm') return (LS(tid).img || {}).lg || I.logo || ''; if (src == 'sg') return I.rcSig || ''; if (src == 'bg') return im.bg || SAL_BGS[salOf(tid) - 1] || SAL_BGS[0]; return '' };
  const subT = (tx, D, vb) => {
    const out = [];
    for (const ln of String(tx == null ? '' : tx).split('\n')) {
      const ks = [...ln.matchAll(/\{(\w+)\}/g)].map(m => m[1]);
      if (ks.length && ks.every(k => !String(D[k] == null ? '' : D[k]).trim())) continue;
      out.push(esc(ln).replace(/\{(\w+)\}/g, (m, k) => k in D ? (vb ? '<b>' + esc(D[k]) + '</b>' : esc(D[k])) : m));
    }
    return out.join('\n');
  };
  const plainT = (tx, D) => String(tx || '').replace(/\{(\w+)\}/g, (m, k) => D[k] == null ? '' : D[k]);
  const effFs = (e, D, tid) => {
    let fs = e.fs, len = [...plainT(e.tx, D)].length || 1;
    if (fs === 'auto' || fs == null) fs = Math.max(16, Math.min(e.fm || 30, Math.round((e.w || 400) / (len * .5))));
    else if (e.sa) fs = Math.round(fs * (len > e.sa[1] ? .77 : len > e.sa[0] ? .87 : 1) * 2) / 2;
    FSM[tid + ':' + e.id] = fs; return fs;
  };
  const eSt = (e, fs) => {
    let s = `left:${e.x}px;top:${e.y}px;`;
    if (e.w != null) s += `width:${e.w}px;`; if (e.h != null) s += `height:${e.h}px;`; if (fs) s += `font-size:${fs}px;`;
    if (FF[e.ff]) s += `font-family:${FF[e.ff]};`; if (e.c) s += `color:${e.c};`;
    if (e.b) s += 'font-weight:700;'; else if (e.b === 0 && e.cu) s += 'font-weight:400;';
    if (e.bg) s += `background:${e.bg};`; if (e.bd) s += `border:${e.bd};`; if (e.r != null) s += `border-radius:${e.r}px;`;
    if (e.bt) s += 'border-top:1.3px solid currentColor;'; if (e.pd) s += `padding:${e.pd};`; if (e.op != null) s += `opacity:${e.op};`;
    if (e.hide) s += 'opacity:.28;'; return s;
  };
  const jf = a => a == 'center' ? 'center' : a == 'right' ? 'flex-end' : 'flex-start';
  const elHtml = (e, D, o, tid, ctx) => {
    if (e.hide && !o.ed) return '';
    const sel = o.sel == e.id ? ' sel' : '', dd = `data-id="${esc(e.id)}"`;
    if (e.k == 'fg') return ctx.fg || '';
    if (e.k == 'i') {
      if (e.src == 'lg' && /^sal/.test(tid) && (S.info || {}).rcNoLg) return '';
      const src = imgSrc(tid, e.src);
      if (!src) return o.ed ? `<div class="dz-e dz-ph${sel}" ${dd} style="${eSt(e)}"><span>${esc(e.nm || 'ছবি')}</span></div>` : '';
      return `<div class="dz-e dz-im${sel}" ${dd} style="${eSt(e)}"><img src="${esc(src)}" alt="" style="width:100%;height:100%;object-fit:${e.fit || 'contain'}">${e.fade ? `<i class="dz-fd ${e.fade}"></i>` : ''}</div>`;
    }
    if (e.k == 'dt') {
      const dg = D.dg || [], bx = a => a.map(x => `<span>${x}</span>`).join('');
      return `<div class="dz-e dz-dt${sel}${e.c ? ' dz-cc' : ''}" ${dd} style="${eSt(e, e.fs || 15)}"><i>${esc(e.lb || '')}</i><em>${bx(dg.slice(0, 2))}</em><em>${bx(dg.slice(2, 4))}</em><em>${bx(dg.slice(4))}</em></div>`;
    }
    if (e.k == 'nb') return `<div class="dz-e dz-dt dz-nb${sel}${e.c ? ' dz-cc' : ''}" ${dd} style="${eSt(e, e.fs || 15)}"><i>${esc(e.lb || '')}</i><em>${Array.from(String(D.no || '')).map(x => `<span>${esc(x)}</span>`).join('')}</em></div>`;
    if (e.k == 'tbl') return ctx.tbl(e, sel, dd);
    if (e.k == 'stb') return ctx.stb ? ctx.stb(e, sel, dd) : '';
    if (e.k == 'dtb') return ctx.dtb ? ctx.dtb(e, sel, dd) : '';
    if (e.k == 'bn') { if (ctx.hideBn) return ''; return `<div class="dz-e dz-bnw${sel}" ${dd} style="${eSt(e)}">${SAL_BN_SVG()}</div>` }
    const fs = effFs(e, D, tid);
    if (e.k == 'f') {
      return `<div class="dz-e dz-f${e.ul ? ' dz-ul' : ''}${e.c ? ' dz-cc' : ''}${sel}" ${dd} style="${eSt(e, fs)}"><i style="${e.lw ? `flex:0 0 ${e.lw}px` : ''}">${esc(e.lb || '')}</i><b style="text-align:${e.al || o.al || 'left'}">${subT(e.tx, D, 0)}</b></div>`;
    }
    const h = subT(e.tx, D, e.vb); if (!h && !o.ed) return '';
    const al = e.al || 'left', fx = e.h != null ? `display:flex;align-items:center;justify-content:${jf(al)};` : '';
    return `<div class="dz-e${sel}" ${dd} style="${eSt(e, fs)}text-align:${al};${fx}white-space:${e.nw ? 'nowrap' : 'pre-line'}"><span>${h || '—'}</span></div>`;
  };
  /* ---------- বেতন আদায়ের রশিদ (শিক্ষার্থী) ---------- */
  const SAL_H = 1019, SAL_PR = '#17358f', SAL_BGS = ['designs/sal-bg1.jpg', 'designs/sal-bg2.jpg', 'designs/sal-bg3.jpg'], SAL_PRS = ['#17358f', '#01330e', '#7a0000'], SAL_NM = ['নীল ডিজাইন', 'সবুজ-ক্রিম ডিজাইন (ডিফল্ট)', 'সাদা ডিজাইন'];
  const salN = () => { const n = +((S.info || {}).rcSal); return n >= 1 && n <= 3 ? n : 2 };
  const salTid = n => n == 1 ? 'sal' : 'sal' + n;
  const salOf = tid => tid == 'sal' ? 1 : (+String(tid).slice(3) || 1);
  const SAL_R = RCL.map((x, i) => i == 2 ? 'পরীক্ষার ফি' : i == 4 ? 'ভর্তি ফি' : x);
  const SAL_TL = () => ({ h: ['ক্র: নং', 'বিবরণ', 'টাকা'], r: SAL_R.slice(), tot: 'সর্বমোট টাকার পরিমাণ:', wd: 'কথায় :' });
  /* নতুন নকশা: হেডার, ব্যাকগ্রাউন্ড, "বেতন আদায়ের রসিদ" ব্যানার ও নাম-ছকের ফ্রেম ছবিতে (designs/sal-bg.jpg) আছে; এখানে শুধু মান বসে */
  const SAL_DEF = n => {
    n = n || 1; const o = n == 1 ? 0 : 1, dy = o ? 48 : 0;
    const H1 = [
      { id: 'lg', nm: 'লোগো', k: 'i', src: 'lg', fit: 'contain', x: 14, y: 8, w: 112, h: 112 },
      { id: 'ar', nm: 'আরবি নাম', k: 't', tx: '{ar}', x: 135, y: 4, w: 575, fs: 'auto', fm: 42, b: 1, c: 'var(--pr)', ff: 'ar', al: 'center', nw: 1 },
      { id: 'nm', nm: 'মাদরাসার নাম', k: 't', tx: '{inst}', x: 135, y: 62, w: 575, fs: 'auto', fm: 44, b: 1, c: 'var(--pr)', al: 'center', nw: 1 },
      { id: 'ad', nm: 'ঠিকানা ও মোবাইল', k: 't', tx: '{iad}  মোবাইল: {ph}', x: 15, y: 130, w: 690, fs: 'auto', fm: 22, c: '#111', al: 'center', nw: 1 }
    ];
    const H2 = [
      { id: 'lg', nm: 'লোগো (ঐচ্ছিক)', k: 'i', src: 'lg', fit: 'contain', x: 20, y: 14, w: 80, h: 80 },
      { id: 'ar', nm: 'আরবি নাম', k: 't', tx: '{ar}', x: 60, y: 2, w: 600, fs: 'auto', fm: 36, b: 1, c: 'var(--pr)', ff: 'ar', al: 'center', nw: 1 },
      { id: 'nm', nm: 'মাদরাসার নাম', k: 't', tx: '{inst}', x: 40, y: 52, w: 640, fs: 'auto', fm: 40, b: 1, c: 'var(--pr)', al: 'center', nw: 1 },
      { id: 'ad', nm: 'ঠিকানা', k: 't', tx: '{iad}', x: 20, y: 112, w: 680, fs: 'auto', fm: 22, b: 1, c: '#111', al: 'center', nw: 1 },
      { id: 'ph', nm: 'মোবাইল নম্বর', k: 't', tx: 'মোবাইল : {ph}', x: 20, y: 146, w: 680, fs: 'auto', fm: 22, c: '#111', al: 'center', nw: 1 },
      { id: 'es', nm: 'স্থাপিত সাল (ঐচ্ছিক)', k: 't', tx: '{est}', x: 20, y: 182, w: 680, fs: 'auto', fm: 20, b: 1, c: 'var(--pr)', al: 'center', nw: 1 }
    ];
    return (o ? H2 : H1).concat([
      { id: 'rnl', nm: 'রিসিট নং (লেখা)', k: 't', tx: 'রিসিট নং:', x: 7, y: o ? 240 : 203, w: 160, h: 24, fs: 17, b: 1, c: '#111', al: 'center', nw: 1 },
      { id: 'dtl', nm: 'তারিখ (লেখা)', k: 't', tx: 'তারিখ:', x: 568, y: o ? 240 : 203, w: 120, h: 24, fs: 17, b: 1, c: '#111', al: 'center', nw: 1 },
      { id: 'no', nm: 'রিসিট নং (মান)', k: 't', tx: '{no}', x: 7, y: o ? 264 : 227, w: 160, h: 24, fs: 17, b: 1, c: o ? '#111' : 'var(--pd,#0e2f6b)', al: 'center', nw: 1 },
      { id: 'dt', nm: 'তারিখ (মান)', k: 't', tx: '{date}', x: 568, y: o ? 264 : 227, w: 120, h: 24, fs: 17, b: 1, c: o ? '#111' : 'var(--pd,#0e2f6b)', al: 'center', nw: 1 },
      { id: 'st', nm: 'শিক্ষার্থীর তথ্যের ছক', k: 'stb', x: 12, y: o ? 322 : 257, w: 689, fs: 17 },
      { id: 'tb', nm: 'বিবরণের ছক (টেবিল)', k: 'tbl', x: 16, y: 362 + dy, w: 683, fs: 18, tl: SAL_TL() },
      { id: 'nt', nm: 'নিচের লেখা (বিঃদ্রঃ)', k: 't', tx: 'বি: দ্র: প্রতি ইংরেজি চলতি মাসের ১০ তারিখের মধ্যে বেতন পরিশোধ করিতে হইবে।', x: 16, y: 774 + (o ? 32 : 0), w: 683, h: 44, fs: 17.5, c: '#fff', bg: 'var(--pr)', r: 10, al: 'center' },
      { id: 'mt', nm: 'পরিশোধের মাধ্যম', k: 't', tx: 'পরিশোধের মাধ্যম: {mt}', x: 140, y: 846 + (o ? 22 : 0), w: 440, h: 46, fs: 17.5, b: 1, c: '#fff', bg: 'var(--pr)', bd: '2.5px solid #d9a82b', r: 20, al: 'center' },
      { id: 's1', nm: 'মুহতামিমের স্বাক্ষর', k: 't', tx: 'মুহতামিমের স্বাক্ষর', x: 50, y: 952 + (o ? 14 : 0), w: 200, fs: 16.5, b: 1, al: 'center', bt: 1, c: '#222' },
      { id: 's2', nm: 'আদায়কারীর স্বাক্ষর', k: 't', tx: 'আদায়কারীর স্বাক্ষর', x: 470, y: 952 + (o ? 14 : 0), w: 200, fs: 16.5, b: 1, al: 'center', bt: 1, c: '#222' }
    ]).concat([{ id: 'bn', nm: 'ব্যানার (বেতন আদায়ের রসিদ)', k: 'bn', x: 175, y: o ? 222 : 160, w: 371, h: 87.5 }]);
  };
  const SAL_BG = () => `<defs>${lg('s1', '#cfe7f8', '#f3f9fe', 1)}${lg('sg', '#4db848', '#2f9e44')}</defs>
<rect width="720" height="882" fill="url(#s1)"/>
<g fill="#fff" opacity=".6"><ellipse cx="90" cy="60" rx="90" ry="22"/><ellipse cx="330" cy="40" rx="110" ry="18"/><ellipse cx="610" cy="110" rx="100" ry="20"/><ellipse cx="200" cy="150" rx="120" ry="16"/></g>
${lf(-6, 8, 35, 1.7, '#5fae3b', '#3b8a2a')}${lf(8, 36, 20, 1.3, '#7cc24a', '#3f9a2c')}${lf(-4, 70, 5, 1.1, '#4d9f33', '#2f7d22')}${lf(40, 4, 60, 1.1, '#8fd05a', '#46a32c')}${lf(722, 692, 200, 1.5, '#5fae3b', '#3b8a2a')}${lf(722, 730, 215, 1.2, '#7cc24a', '#3f9a2c')}
<g fill="none" stroke="#2a6fc4" stroke-linecap="round"><path d="M0 176C70 166 130 176 190 182" stroke-width="2.6"/><path d="M0 184C70 176 130 186 190 190" stroke-width="1.4" opacity=".6"/><path d="M530 182C590 176 650 166 720 176" stroke-width="2.6"/><path d="M530 190C590 186 650 176 720 184" stroke-width="1.4" opacity=".6"/></g>
<rect x="12" y="190" width="696" height="520" rx="18" fill="#fff" fill-opacity=".93" stroke="#2f78d0" stroke-width="1.6"/>
<rect x="26" y="230" width="668" height="34" rx="8" fill="#e6f1fc" stroke="#9cc3ea"/><path d="M440 236V258" stroke="#333" stroke-width="1.4"/>
<path d="M26 302H694" stroke="#2f78d0" stroke-width="1.2"/>`;
  const SAL_FG = () => `<svg class="dz-bg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 882" width="720" height="882" style="pointer-events:none"><path d="M0 800C150 790 260 840 420 850S640 820 720 790V882H0Z" fill="#4db848"/><path d="M0 830C160 815 300 855 460 852S660 830 720 812V882H0Z" fill="#1e88e5"/><path d="M0 858C200 842 360 872 540 862S680 850 720 846V882H0Z" style="fill:var(--pr)"/></svg>`;
  /* মূল রং থেকে গাঢ় (বর্ডার/লেখা) ও হালকা (সারির ব্যাকগ্রাউন্ড) শেড — এক রং বদলালে পুরো রিসিট বদলায় */
  const rcShade = c => { const m = /^#?([0-9a-f]{6})$/i.exec(String(c || '').trim()); if (!m) return ''; const n = parseInt(m[1], 16), r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255, hx = v => ('0' + Math.round(v).toString(16)).slice(-2);
    const dk = k => '#' + hx(r * k) + hx(g * k) + hx(b * k), lt = k => '#' + hx(r + (255 - r) * k) + hx(g + (255 - g) * k) + hx(b + (255 - b) * k); return `--pd:${dk(.55)};--pl:${lt(.86)};` };
  /* "বেতন আদায়ের রসিদ" ব্যানার: আগে ছবির অংশ ছিল (রং বদলাত না); এখন ভেক্টর, মূল রঙের সাথে একসাথে বদলায় */
  const SAL_BN_SVG = () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 835 197" width="100%" height="100%" style="display:block;pointer-events:none"><polygon points="0,89 0,107 6,124 19,139 32,149 33,174 37,177 57,178 58,192 62,196 771,196 776,190 777,177 798,177 800,175 801,149 814,139 825,127 832,114 834,104 833,86 826,70 813,56 801,47 800,22 796,19 777,18 775,16 775,5 773,1 769,0 62,1 59,4 59,14 57,18 38,19 34,22 33,46 19,57 6,72" style="fill:var(--pr)"/><polygon points="14,89 21,73 34,60 46,52 46,32 50,28 64,29 70,27 72,22 71,13 73,10 77,9 755,9 762,13 762,27 768,29 783,28 786,30 786,50 791,56 799,60 814,76 819,90 819,106 814,119 806,129 787,143 786,166 763,168 760,185 102,186 74,185 70,168 47,166 47,145 43,140 34,135 18,117 14,107" fill="#fff"/><polygon points="25,92 25,106 31,118 40,128 58,139 58,155 60,158 83,160 83,174 85,177 748,177 750,175 750,160 752,158 773,158 776,151 776,139 799,123 808,106 808,91 805,82 792,67 776,58 775,40 769,37 751,37 749,33 749,21 741,18 86,19 84,22 84,35 80,38 66,37 59,39 59,53 57,58 39,69 32,76" style="fill:var(--pr)"/><text x="417" y="114" text-anchor="middle" fill="#fff" font-weight="700" font-size="78" textLength="650" lengthAdjust="spacingAndGlyphs" style="font-family:inherit">বেতন আদায়ের রসিদ</text></svg>`;
  window.rcptHtml = (L, s, o) => {
    o = o || {}; s = s || {}; const I = S.info || {}, t0 = L[0] || {}, R = rcRows(L), tot = L.reduce((a, t) => a + (+t.amt || 0), 0), al = rcAl(I), SN = salN(), tid = salTid(SN), LY = LS(tid);
    const meth = [...new Set(L.map(t => t.method).filter(Boolean))].join(', '), trx = (L.find(t => t.trxid) || {}).trxid;
    const D = { inst: S.inst || '', ar: I.ar || '', iad: I.addr || '', ph: I.ph || '', est: I.est ? (/স্থাপিত/.test(I.est) ? I.est : 'স্থাপিত: ' + I.est) : '', no: String(t0.no || '—'), date: t0.date ? dt(t0.date) : '—', name: s.name || t0.who || '', dept: s.dept || s.div || '', roll: String(s.roll || ''), sid: String(s.sno || ''), father: s.father || '', cls: s.cls || '', mt: meth + (trx ? (meth ? ' · ' : '') + 'TrxID: ' + trx : '') };
    const cb = (t, on) => `<span class="dz-cbw">${esc(t)}<span class="dz-cb">${on ? '✓' : ''}</span></span>`;
    const EX = L.filter(t => (t.ftype || 'salary') === 'exam'), exOn = [EX.some(t => t.tm == 1 || /প্রথম|১ম/.test(t.exName || '')), EX.some(t => t.tm == 2 || /দ্বিতীয়|২য়/.test(t.exName || '')), EX.some(t => t.tm == 3 || /বার্ষিক/.test(t.exName || ''))];
    const AD = L.filter(t => (t.ftype || 'salary') !== 'salary' && (t.ftype || '') !== 'exam' && !/ফরম/.test(String(t.cat || '') + ' ' + String(t.note || '')) && /ভর্তি/.test(String(t.cat || '') + ' ' + String(t.note || ''))), key = t => String(t.cat || '') + ' ' + String(t.note || ''), adRe = AD.some(t => /পুনঃ|পুন:|পুনর্|পুনরায়/.test(key(t))), adNew = AD.some(t => !/পুনঃ|পুন:|পুনর্|পুনরায়/.test(key(t)) || /নতুন/.test(key(t)));
    const lab = (i, r, tl) => {
      if (i > 6) return esc(tl.x[i - 7] || '');
      const cu = tl.r[i] && tl.r[i] !== RCL[i] ? tl.r[i] : null, d = r.d.join(', ');
      if (i == 0 || i == 1) return esc((d ? d + ' ' : '') + (cu || RCL[i]));
      if (i == 2) return esc(tl.r[2] || SAL_R[2]) + ' ' + cb('প্রথম ফি', exOn[0]) + cb('দ্বিতীয় ফি', exOn[1]) + cb('বার্ষিক ফি', exOn[2]);
      if (i == 4) return esc(tl.r[4] || SAL_R[4]) + ' ' + cb('নতুন ভর্তি', adNew) + cb('পুনর্ভর্তি', adRe);
      if (i == 6) return esc(cu ? cu + (d ? ' — ' + d : '') : (d ? 'বিবিধ — ' + d : 'বিবিধ'));
      return esc(cu || RCL[i]);
    };
    const tbl = (e, sel, dd) => {
      const tl = Object.assign(SAL_TL(), e.tl || {}), X = tl.x || [], R = rcRows(L, X), base = Math.round(38 * (e.fs || 18) / 18), rh = X.length ? Math.floor((base * 8 + 30) / (8 + X.length)) : base, fs = (e.fs || 18) * (X.length ? Math.min(1, rh / 34) : 1);
      return `<div class="dz-e dz-tb${X.length ? ' dz-cmp' : ''}${sel}" ${dd} style="${eSt(e, fs)}">${X.length ? '<style>.dz-cmp td,.dz-cmp th{padding-top:0!important;padding-bottom:0!important;line-height:1.15!important}.dz-cmp .dz-cb{height:.9em!important}</style>' : ''}<table><colgroup><col style="width:9%"><col style="width:76%"><col style="width:15%"></colgroup><thead><tr style="height:${rh}px"><th>${esc(tl.h[0])}</th><th>${esc(tl.h[1])}</th><th>${esc(tl.h[2])}</th></tr></thead><tbody>${R.map((r, i) => `<tr class="${r.u ? 'u' : ''}" style="height:${rh}px"><td>${bn(String(i + 1).padStart(2, '0'))}</td><td style="text-align:${al}"><span class="dz-star">★</span>${lab(i, r, tl)}</td><td>${r.u ? tk(r.a) : ''}</td></tr>`).join('')}</tbody><tfoot><tr class="tt" style="height:${rh}px"><td colspan="2">${esc(tl.tot)}</td><td>${tk(tot)}</td></tr><tr class="wd" style="height:${rh - 2}px"><td colspan="3">${esc(tl.wd)} ${takaW(tot)} টাকা মাত্র।</td></tr></tfoot></table></div>`;
    };
    const stb = (e, sel, dd) => {
      const c = (l, v, sp) => `<td class="l">${l}</td><td class="v"${sp ? ' colspan="2"' : ''}>${esc(v)}</td>`;
      return `<div class="dz-e dz-st${sel}" ${dd} style="${eSt(e, e.fs || 19)}"><table><colgroup><col style="width:18%"><col style="width:15%"><col style="width:17%"><col style="width:17%"><col style="width:17%"><col style="width:16%"></colgroup><tr>${c('শিক্ষার্থীর নাম:', D.name, 1)}${c('পিতার নাম:', D.father, 1)}</tr><tr>${c('রোল নং:', D.roll)}${c('আইডি নং:', D.sid)}${c('শ্রেণি:', D.cls)}</tr></table></div>`;
    };
    const base = mkLay(SAL_DEF(SN), tid).map(e => e.k == 'tbl' && !o.ed && Array.isArray(t0.rx) ? Object.assign({}, e, { tl: Object.assign(SAL_TL(), e.tl || {}, { x: t0.rx }) }) : e), more = base.some(e => e.k == 'tbl' && e.tl && (e.tl.x || []).length), els = more ? base.map(e => e.id == 'nt' ? Object.assign({}, e, { y: e.y + 30 }) : e.id == 'mt' ? Object.assign({}, e, { y: e.y + 24, h: 38 }) : e) : base, ctx = { fg: '', tbl, stb, hideBn: !!(LY.img || {}).bg }, oo = { ed: o.ed, sel: o.sel, al };
    return `<div class="dz sal sal${SN}${o.ed ? ' edt' : ''}" style="--z:${o.ed ? 1 : rcZoom(I)};--pr:${LY.col || SAL_PRS[SN - 1]};${rcShade(LY.col || SAL_PRS[SN - 1])}height:${SAL_H}px"><img class="dz-bgi" src="${esc(imgSrc(tid, 'bg'))}" alt="" crossorigin="anonymous" style="position:absolute;left:0;top:0;width:720px;height:${SAL_H}px;pointer-events:none;display:block">${els.map(e => elHtml(e, D, oo, tid, ctx)).join('')}</div>`;
  };
  /* ---------- দান / আয়ের প্রাপ্তি রশিদ ---------- */
  const donDef = n => {
    const hd = n == 5 ? 10 : 0, adX = n == 2 || n == 5 ? 496 : 516, nx = n == 1 ? 92 : 96, nw = n == 1 ? 420 : 412;
    return [
      Object.assign({ id: 'lg', nm: 'লোগো', k: 'i', src: 'lg', fit: 'contain' }, n == 1 ? { x: 14, y: 14, w: 66, h: 66 } : { x: 22, y: 16 + hd / 2, w: 68, h: 68 }),
      { id: 'ar', nm: 'আরবি নাম', k: 't', tx: '{ar}', x: nx, y: 18 + hd, w: nw, fs: 21, b: 1, c: 'var(--ar)', al: 'center', nw: 1 },
      { id: 'nm', nm: 'মাদরাসার নাম', k: 't', tx: '{inst}', x: nx, y: (n == 1 ? 50 : 46) + hd, w: nw, fs: 'auto', b: 1, c: 'var(--nm)', al: 'center', nw: 1 },
      { id: 'ad', nm: 'ঠিকানা ও মোবাইল (উপরে)', k: 't', tx: '{iad}\nমোবাঃ {ph}', x: adX, y: 36, w: 190, fs: 12.5, sa: [44, 999], b: 1, c: 'var(--ad)', bg: 'var(--abg)', bd: '1px solid var(--abd)', r: 4, pd: '5px 10px' },
      { id: 'no', nm: 'রিসিট নং (ঘরসহ)', k: 'nb', lb: 'রিসিট নং :', x: 40, y: 114, fs: 15 },
      { id: 'dt', nm: 'তারিখ (ঘরসহ)', k: 'dt', lb: 'তারিখ :', x: 462, y: 114, fs: 15 },
      { id: 'dtb', nm: 'দাতার তথ্যের ছক', k: 'dtb', x: 40, y: 148, w: 646, fs: 15 },
      { id: 'ft', nm: 'নিচের বিঃদ্রঃ লেখা', k: 't', tx: '{fn}', x: 40, y: 281, w: 470, h: 32, fs: 14.5, sa: [62, 80], c: 'var(--lb)', nw: 1 },
      { id: 'sl', nm: 'স্বাক্ষর লেখা', k: 't', tx: 'স্বাক্ষরঃ-', x: 526, y: 281, w: 60, h: 32, fs: 15, c: 'var(--lb)', nw: 1 },
      { id: 'sg', nm: 'স্বাক্ষরের ছবি', k: 'i', src: 'sg', x: 584, y: 268, w: 110, h: 46, fit: 'contain' }
    ];
  };
  window.donRcptHtml = (t, sn, o) => {
    o = o || {}; t = t || {}; const I = S.info || {}, al = rcAl(I), amt = +t.amt || 0, n = sn || rcDs(I), tid = 'don' + n;
    const dd = String(t.date || ''), dg = dd.length >= 10 ? [dd[8], dd[9], dd[5], dd[6], dd[2], dd[3]].map(x => b2(x)) : ['', '', '', '', '', ''];
    const D = { inst: S.inst || '', ar: I.ar || '', iad: String(I.addr || '').trim(), ph: b2(String(I.ph || '').trim()), no: b2(t.no || ''), who: String(t.who || ''), method: t.method || '', addr: String(t.addr || ''), cat: String(t.cat || '') + (t.note ? ' — ' + t.note : ''), words: takaW(amt) + ' টাকা মাত্র',
 am: b2(amt.toLocaleString('en-IN')) + '/-', fn: String(I.rcNote || '').trim() || DON_NOTE, dg };
  /* কোর্স ফির রিসিট: শিক্ষার্থী, ঠিকানা, ব্যাচ ও মাধ্যম (আগের রিসিটেও কাজ করে) */
  const cs = t.crs && (S.course || []).find(x => x.id == t.crs), cb = cs && S.course.find(x => x.id == cs.bid);
  if (t.crs) { D.addr = D.addr || String((cs && cs.addr) || ''); D.method = D.method || 'নগদ'; if (cb) D.cat = String(t.cat || '') + ' — ' + (cb.name || cb.course || ''); D.fn = 'বিঃদ্রঃ ফি দেওয়ার পর রিসিট বুঝে নেওয়ার অনুরোধ রইল।'; }
    const dtb = (e, sel, dd) => {
      const c = (l, v) => `<td class="l">${l}</td><td class="v">${esc(v)}</td>`;
      return `<div class="dz-e dz-dtb${sel}" ${dd} style="${eSt(e, e.fs || 15)}"><table><colgroup><col style="width:20%"><col style="width:31%"><col style="width:12%"><col style="width:37%"></colgroup><tr>${c(t.crs ? 'শিক্ষার্থীর নাম' : 'দাতার নাম', D.who)}${c('মাধ্যম', D.method)}</tr><tr>${c('ঠিকানা', D.addr)}${c('খাত', D.cat)}</tr><tr>${c('পরিমাণ কথায়', D.words)}${c('অংকে', D.am)}</tr></table></div>`;
    };
    const els = mkLay(donDef(n), tid), oo = { ed: o.ed, sel: o.sel, al };
    return `<div class="dz d${n}${o.ed ? ' edt' : ''}" style="--z:${o.ed ? 1 : rcZoom(I)}"><svg class="dz-bg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 330" width="720" height="330" style="pointer-events:none">${ART[n]()}</svg>${els.map(e => elHtml(e, D, oo, tid, { dtb })).join('')}</div>`;
  };
  /* ---------- সেটিংসের ডিজাইন এডিটর ---------- */
  const SEL = { sal: '', don: '' };
  const tidOf = ty => ty == 'sal' ? salTid(salN()) : 'don' + rcDs();
  const defOf = ty => ty == 'sal' ? SAL_DEF(salN()) : donDef(rcDs());
  const curEl = ty => { const id = SEL[ty]; return id ? mkLay(defOf(ty), tidOf(ty)).find(e => e.id == id) : null };
  const SAL_SAMPLE = () => ({ L: [{ no: '১০১', date: today(), amt: 500, month: today().slice(0, 7), ftype: 'salary', method: 'নগদ' }], s: { name: 'নমুনা শিক্ষার্থী', cls: '২য় শ্রেণী', roll: '১২', sno: '৫', dept: 'হিফজ' } });
  const PH = { sal: '{inst} মাদরাসার নাম · {ar} আরবি নাম · {iad} ঠিকানা · {ph} মোবাইল · {est} স্থাপিত সাল · {no} রিসিট নং · {date} তারিখ · {name} নাম · {father} পিতা · {sid} আইডি · {roll} রোল · {cls} শ্রেণী · {mt} মাধ্যম', don: '{inst} মাদরাসার নাম · {ar} আরবি নাম · {iad} ঠিকানা · {ph} মোবাইল · {no} নং · {who} দাতা · {addr} দাতার ঠিকানা · {method} মাধ্যম · {cat} খাত · {words} কথায় · {am} অংকে · {fn} নিচের লেখা' };
  const rcEdIn = ty => {
    const tid = tidOf(ty), L = LS(tid), isS = ty == 'sal', H = isS ? SAL_H : 330, e = curEl(ty);
    if (SEL[ty] && !e) SEL[ty] = '';
    const k = Math.min(1, (Math.min(document.documentElement.clientWidth || 400, 760) - 46) / 720);
    const pv = isS ? (() => { const x = SAL_SAMPLE(); return rcptHtml(x.L, x.s, { ed: 1, sel: SEL[ty] }) })() : donRcptHtml(DON_SAMPLE(), null, { ed: 1, sel: SEL[ty] });
    const A = (f, a, lbl, cls) => `<button type="button" class="btn s ${cls || 'o'}" onclick="${f}('${ty}'${a ? ',' + a : ''})">${lbl}</button>`;
    let tb;
    if (!e) tb = '<p class="em" style="text-align:left">কোনো লেখা বা ছবিতে একবার ট্যাপ করুন — নির্বাচন হবে। নির্বাচিত লেখা আঙুল দিয়ে টেনে সরানো যাবে, নিচের বাটন দিয়েও সূক্ষ্মভাবে সরানো, ছোট-বড়, ফন্ট ও রং বদলানো যাবে।</p>';
    else {
      const fs = FSM[tid + ':' + e.id] || e.fs || 15, isI = e.k == 'i', isBx = e.k == 'i' || e.k == 'bn', isT = e.k == 't' || e.k == 'f', S1 = (key, d, l) => A('rcEdN', `'${key}',${d}`, l);
      const tl = e.k == 'tbl' ? Object.assign(SAL_TL(), e.tl || {}) : null;
      tb = `<div class="rce-nm">নির্বাচিত: <b>${esc(e.nm || 'নতুন লেখা')}</b></div>
${e.k == 't' ? `<label>লেখা<textarea rows="2" onchange="rcEdSet('${ty}','tx',this.value)">${esc(e.tx || '')}</textarea></label>` : ''}
${e.k == 'f' ? `<label>নাম (লেবেল)<input value="${esc(e.lb || '')}" onchange="rcEdSet('${ty}','lb',this.value)"></label><label>মান<input value="${esc(e.tx || '')}" onchange="rcEdSet('${ty}','tx',this.value)"></label>` : ''}
${e.k == 'dt' || e.k == 'nb' ? `<label>নাম (লেবেল)<input value="${esc(e.lb || '')}" onchange="rcEdSet('${ty}','lb',this.value)"></label>` : ''}
${isT ? `<small class="rce-ph">ব্যবহারযোগ্য চিহ্ন: ${PH[ty]}</small>` : ''}
${isI ? `<label>ছবি বদলান<input type="file" accept="image/*" onchange="rcEdImg('${ty}',this)"></label><div class="rce-rw">${A('rcEdImgDel', '', 'ছবি মুছে ডিফল্টে ফিরুন')}</div>` : ''}
${!isBx ? `<div class="rce-rw"><span>লেখার সাইজ</span>${S1('fs', -1, 'A−')}<b>${bn(fs)}</b>${S1('fs', 1, 'A+')}${e.k != 'dt' && e.k != 'nb' ? `<span>চওড়া</span>${S1('w', -10, '−')}${S1('w', 10, '+')}` : ''}</div>` : `<div class="rce-rw"><span>চওড়া</span>${S1('w', -10, '−')}${S1('w', 10, '+')}<span>উচ্চতা</span>${S1('h', -10, '−')}${S1('h', 10, '+')}</div>`}
<div class="rce-rw"><span>সরান</span>${A('rcEdM', '-2,0', '◀')}${A('rcEdM', '0,-2', '▲')}${A('rcEdM', '0,2', '▼')}${A('rcEdM', '2,0', '▶')}${A('rcEdM', '-10,0', '⏪')}${A('rcEdM', '0,-10', '⏫')}${A('rcEdM', '0,10', '⏬')}${A('rcEdM', '10,0', '⏩')}</div>
${!isBx && e.k != 'tbl' ? `<div class="rce-rw"><select onchange="rcEdSet('${ty}','ff',this.value)">${FFS.map(f => `<option value="${f[0]}" ${(e.ff || '') == f[0] ? 'selected' : ''}>${f[1]}</option>`).join('')}</select>${A('rcEdTog', "'b'", e.b ? '<b>B</b> বোল্ড ✓' : '<b>B</b> বোল্ড', e.b ? '' : 'o')}</div>
<label class="rce-rw">➕ নতুন ফন্ট যোগ করুন<input type="file" accept=".ttf,.otf,.woff,.woff2" onchange="rcFontUp('${ty}',this)"></label>
<div class="rce-rw">${[['left', '⬅'], ['center', '↔'], ['right', '➡']].map(a => A('rcEdSet', `'al','${a[0]}'`, a[1], (e.al || 'left') == a[0] ? '' : 'o')).join('')}<input type="color" value="${/^#[0-9a-f]{6}$/i.test(e.c || '') ? e.c : '#000000'}" onchange="rcEdSet('${ty}','c',this.value)">${A('rcEdSet', "'c',''", 'রং মুছুন')}</div>` : ''}
${tl ? `<div class="rce-tl"><small>ছকের লেখা বদলান</small>${[0, 1, 2].map(i => `<input value="${esc(tl.h[i])}" onchange="rcEdTl('${ty}','h',${i},this.value)">`).join('')}${tl.r.map((x, i) => `<input value="${esc(x)}" onchange="rcEdTl('${ty}','r',${i},this.value)">`).join('')}${(tl.x || []).map((x, i) => `<div style="display:flex;gap:6px"><input value="${esc(x)}" placeholder="নতুন বিবরণ" onchange="rcEdX('${ty}',${i},this.value)"><button type="button" class="btn s o" onclick="rcEdX('${ty}',${i},null)">✕</button></div>`).join('')}${(tl.x || []).length < 4 ? `<button type="button" class="btn s" onclick="rcEdX('${ty}',-1,'নতুন ফি')">➕ নতুন ঘর যোগ করুন</button>` : ''}<input value="${esc(tl.tot)}" onchange="rcEdTl('${ty}','tot',0,this.value)"><input value="${esc(tl.wd)}" onchange="rcEdTl('${ty}','wd',0,this.value)"></div>` : ''}
<div class="rce-rw">${A('rcEdTog', "'hide'", e.hide ? '👁 দেখান' : '🙈 লুকান')}${e.cu ? A('rcEdDel', '', '🗑 মুছুন') : A('rcEdOne', '', '↺ এটি ডিফল্টে')}</div>`;
    }
    return `<b>${isS ? '🧾 বেতন আদায়ের রশিদ সেটিংস' : '💰 দান / আয়ের রিসিট সেটিংস'}</b>
${isS ? `<label>ডিজাইন (৩টির মধ্যে যেকোনো সময় বদলানো যাবে)</label>${salPicker()}<label style="display:flex;align-items:center;gap:8px;margin:8px 0"><input type="checkbox" ${(S.info || {}).rcNoLg ? '' : 'checked'} onchange="salLogo(this.checked)" style="width:auto"> রশিদে লোগো দেখান</label>` : `<label>ডিজাইন (৫টির মধ্যে যেকোনো সময় বদলানো যাবে)</label>${donRcptPicker()}`}
<div class="rce" data-t="${ty}" style="width:${Math.round(720 * k)}px;height:${Math.round(H * k)}px"><div style="width:720px;height:${H}px;transform:scale(${k});transform-origin:0 0" data-k="${k}">${pv}</div></div>
<div class="rce-tb">${tb}</div>
<div class="rce-rw">${A('rcEdAdd', '', '＋ নতুন লেখা যোগ', '')}${A('rcEdReset', '', '↺ সব ডিফল্টে ফিরুন')}${isS ? `<span>মূল রং</span><input type="color" value="${L.col || SAL_PRS[salN() - 1]}" onchange="rcEdCol(this.value)">` : ''}</div>
${isS ? `<div class="rce-tl"><small>ব্যাকগ্রাউন্ডের ডিজাইন ছবি (ব্যানার ও নামের ছক এতে আছে; নাম, ঠিকানা, মোবাইল, লোগো আলাদা লেখা) — নিজের ডিজাইন দিলে বদলে যাবে</small><input type="file" accept="image/*" onchange="rcEdBg(this)">${L.img && L.img.bg ? A('rcEdBgDel', '', 'আসল ডিজাইনে ফিরুন') : ''}</div>` : ''}
<p class="em" style="text-align:left">${isS ? 'মাদরাসার নাম, আরবি নাম, ঠিকানা, মোবাইল ও লোগো "প্রতিষ্ঠান তথ্য" পাতা থেকে আসে। প্রতিটি লেখা ট্যাপ করে সরানো, ছোট-বড়, রং ও ফন্ট বদলানো যায়, আর "লেখা" ঘরে নিজের মতো সরাসরি লিখেও দেওয়া যায় (যেমন: স্থাপিত: ২০২৫ ঈসাব্দ)।' : 'মাদরাসার নাম, আরবি নাম, ঠিকানা, মোবাইল ও লোগো "প্রতিষ্ঠান তথ্য" পাতা থেকে বদলাবে।'}</p>`;
  };
  window.salPicker = () => `<div class="rc-pk" role="group" aria-label="বেতন রিসিটের ডিজাইন">${SAL_NM.map((x, i) => `<button type="button" class="${salN() == i + 1 ? 'on' : ''}" onclick="salStyle(${i + 1})">${bn(i + 1)}. ${x}</button>`).join('')}</div>`;
  window.salLogo = on => { S.info = S.info || {}; S.info.rcNoLg = on ? 0 : 1; try { save() } catch (e) { } rcEdRefresh('sal') };
  window.salStyle = n => { S.info = S.info || {}; S.info.rcSal = n; SEL.sal = ''; try { save() } catch (e) { } rcEdRefresh('sal') };
  const rcEdRefresh = ty => { const c = document.querySelector('.rce-card[data-k="' + ty + '"]'); if (c) c.innerHTML = rcEdIn(ty) };
  window.rcEdUI = ty => `<div class="card rce-card" data-k="${ty}">${rcEdIn(ty)}</div>`;
  const chg = (ty, f) => { const e = curEl(ty); if (!e) return; f(e, tidOf(ty)); rcEdRefresh(ty) };
  window.rcEdSet = (ty, k, v) => chg(ty, (e, t) => setP(t, e.id, k, v));
  window.rcEdTog = (ty, k) => chg(ty, (e, t) => setP(t, e.id, k, e[k] ? 0 : 1));
  window.rcEdN = (ty, k, d) => chg(ty, (e, t) => { let v = k == 'fs' ? (FSM[t + ':' + e.id] || e.fs || 15) : (e[k] || (k == 'h' ? 30 : 100)); v = Math.round((+v + d) * 10) / 10; v = Math.max(k == 'fs' ? 6 : 10, v); setP(t, e.id, k, v); if (k == 'fs') setP(t, e.id, 'sa', 0) });
  window.rcEdM = (ty, dx, dy) => chg(ty, (e, t) => { setP(t, e.id, 'x', Math.round((+e.x + dx) * 10) / 10); setP(t, e.id, 'y', Math.round((+e.y + dy) * 10) / 10) });
  window.rcExtra = () => { const n = salN(), e = mkLay(SAL_DEF(n), salTid(n)).find(e => e.k == 'tbl'); return ((e && e.tl && e.tl.x) || []).filter(Boolean) };
  window.rcFreeze = () => { const x = rcExtra(); (S.tx || []).forEach(t => { if (t.kind == 'fee' && !t.rx) t.rx = x.slice() }) };
  window.rcEdX = (ty, i, v) => (rcFreeze(), chg(ty, (e, t) => { const tl = Object.assign(SAL_TL(), e.tl || {}), x = (tl.x || []).slice(); if (i < 0) x.push(v); else if (v === null) x.splice(i, 1); else x[i] = v; tl.x = x; setP(t, e.id, 'tl', tl) }));
  window.rcEdTl = (ty, g, i, v) => chg(ty, (e, t) => { const tl = Object.assign(SAL_TL(), e.tl || {}); tl.h = tl.h.slice(); tl.r = tl.r.slice(); if (g == 'h' || g == 'r') tl[g][i] = v; else tl[g] = v; setP(t, e.id, 'tl', tl) });
  window.rcEdDel = ty => chg(ty, (e, t) => { const L = LS(t); L.cu = L.cu.filter(x => x.id != e.id); SEL[ty] = ''; try { save() } catch (x) { } });
  window.rcEdOne = ty => chg(ty, (e, t) => { delete LS(t).ov[e.id]; try { save() } catch (x) { } });
  window.rcEdAdd = ty => { const t = tidOf(ty), id = 'u' + Date.now().toString(36); LS(t).cu.push({ id, nm: 'নতুন লেখা', k: 't', tx: 'নতুন লেখা', x: 60, y: 60, w: 200, fs: 16, c: '#222' }); SEL[ty] = id; try { save() } catch (e) { } rcEdRefresh(ty) };
  window.rcEdReset = ty => { if (!confirm('এই রিসিটের সব পরিবর্তন (লেখা, অবস্থান, ছবি, রং) মুছে ডিফল্টে ফিরবে। এগিয়ে যাবেন?')) return; const R = (S.info = S.info || {}).rcL = S.info.rcL || {}; delete R[tidOf(ty)]; SEL[ty] = ''; try { save() } catch (e) { } rcEdRefresh(ty) };
  window.rcEdCol = v => { LS(tidOf('sal')).col = v; try { save() } catch (e) { } rcEdRefresh('sal') };
  window.rcEdImg = async (ty, inp) => {
    const e = curEl(ty); if (!e || !inp.files[0]) return; const big = e.src == 'tr' || e.src == 'bt', g = await imgFit(inp.files[0], big ? 'img' : 'logo', big ? 1 : 2);
    if (!g) { inp.value = ''; return } LS(tidOf(ty)).img[e.src] = g; try { save() } catch (x) { } rcEdRefresh(ty);
  };
  window.rcEdBg = async inp => { if (!inp.files[0]) return; const g = await imgFit(inp.files[0], 'img', 1); if (!g) { inp.value = ''; return } LS(tidOf('sal')).img.bg = g; try { save() } catch (x) { } rcEdRefresh('sal') };
  window.rcEdBgDel = () => { delete LS(tidOf('sal')).img.bg; try { save() } catch (x) { } rcEdRefresh('sal') };
  window.rcEdImgDel = ty => chg(ty, (e, t) => { delete LS(t).img[e.src]; try { save() } catch (x) { } });
  /* টেনে সরানো: প্রথম ট্যাপে নির্বাচন, নির্বাচিতটি আবার ধরে টানলে সরে */
  if (!window.__rcDrag) {
    window.__rcDrag = 1; let dr = null;
    document.addEventListener('pointerdown', ev => {
      const el = ev.target.closest && ev.target.closest('.rce [data-id]'); if (!el) return;
      const box = el.closest('.rce'), ty = box.dataset.t, id = el.dataset.id;
      if (SEL[ty] !== id) { SEL[ty] = id; rcEdRefresh(ty); return }
      const e = curEl(ty); if (!e) return; const k = +box.firstChild.dataset.k || 1;
      dr = { ty, el, x0: +e.x, y0: +e.y, sx: ev.clientX, sy: ev.clientY, k, id }; try { el.setPointerCapture(ev.pointerId) } catch (x) { } ev.preventDefault();
    });
    document.addEventListener('pointermove', ev => { if (!dr) return; dr.dx = (ev.clientX - dr.sx) / dr.k; dr.dy = (ev.clientY - dr.sy) / dr.k; dr.el.style.left = (dr.x0 + dr.dx) + 'px'; dr.el.style.top = (dr.y0 + dr.dy) + 'px' });
    const up = () => { if (!dr) return; const d = dr; dr = null; if (d.dx == null) return; const t = tidOf(d.ty); setP(t, d.id, 'x', Math.round(d.x0 + d.dx)); setP(t, d.id, 'y', Math.round(d.y0 + d.dy)); rcEdRefresh(d.ty) };
    document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
  }
  window.donRcptPdf = async () => {
    const t = window.__donT || {}; if (!t.id) return;
    const no = String(t.no || '').replace(/[^A-Za-z0-9_-]/g, '') || today();
    await rcShareOrPdf(donRcptHtml(t), 'প্রাপ্তি রশিদ', 'donation-receipt-' + no);
  };
  window.donRcptShow = t => {
    if (!t) return toast('রিসিটের তথ্য পাওয়া যায়নি', 1);
    window.__donT = t;
    mdl('🧾 প্রাপ্তি রশিদ', `${donRcptPicker()}<div class="rcw" data-don="1">${donRcptHtml(t)}</div><div class="rc-ac"><button type="button" class="btn" onclick="donRcptPdf()">⬇ ডাউনলোড / শেয়ার</button></div>`, { nopdf: 1 });
  };
  window.donRcptAfter = t => { try { if (t && t.id) donRcptShow(t) } catch (e) { } };
  const mch = (P, pay) => {
    const s = P.s || {}; fyC = s.cls || ''; const cm = fcm(), y = fyOf(cm), f = +s.fee || 0, AD = stuDue(P).ad || {}, TF = {};
    (P.fees || []).forEach(t => { if ((t.ftype || 'salary') != 'salary' && t.tm && String(t.tfy) == y) TF[t.tm] = (TF[t.tm] || 0) + (+t.amt || 0) });
    const HF = {}, HS = +s.hfee || 0; (P.fees || []).forEach(t => { if (t.ftype == 'hostel' && String(t.fy || fyOf(fyMk(t.date))) == y) { const n = +t.term || 1; HF[n] = (HF[n] || 0) + (+t.amt || 0) } });
    const mcell = i => {
      const m = fyMs(y)[i], n = fyLbl(m), pd = AD[m] || 0;
      const c = !f || (!pd && stM(P.s) && m < stM(P.s)) ? 'f' : pd >= f ? 'g' : pd > 0 ? 'p' : m > cm ? 'f' : 'r';
      const adv = pay && c == 'f' && f && m > cm && !sxPrevPaid(P, m);
      const ic = c == 'g' ? '✔' : c == 'r' ? '✖' : c == 'p' ? '◐' : adv ? '＋' : '·';
      return pay && (c == 'r' || c == 'p' || adv) ? `<button type="button" class="${c} clk" onclick="sxPay('${m}')"><small>${n}</small><i>${ic}</i></button>` : (c == 'g' || c == 'p') ? `<button type="button" class="${c} clk" onclick="sxRcpt('${m}')"><small>${n}</small><i>${ic}</i></button>` : `<div class="${c}"><small>${n}</small><i>${ic}</i></div>`;
    };
    let h = '';
    for (let g = 0; g < 3; g++) {
      for (let k = 0; k < 4; k++) h += mcell(g * 4 + k);
      const n = g + 1, pd = TF[n] || 0, started = cm >= fyMs(y)[g * 4], c = pd > 0 ? 'g' : started ? 'r' : 'f', ic = pd > 0 ? '✔' : started ? '✖' : '·';
      h += pd > 0 ? `<button type="button" class="${c} clk ft" onclick="sxRcT(${n})"><small>ফি ${TRL[g]}</small><i>${ic}</i></button>` : `<div class="${c} ft"><small>ফি ${TRL[g]}</small><i>${ic}</i></div>`;
    }
    const R = resN(), rh = [1, 2].slice(0, R).map(n => { const hp = HF[n] || 0, on = cm >= fyMs(y)[(n - 1) * 6], hc = hp > 0 ? (HS && hp < HS ? 'p' : 'g') : on ? 'r' : 'f', hi = hp > 0 ? (HS && hp < HS ? '◐' : '✔') : on ? '✖' : '·'; return `<div class="${hc} ft hs"><small>${R == 1 ? 'আবাসন ফি' : 'আবাসন ' + TRL[n - 1]}</small><i>${hi}</i></div>` }).join('');
    return '<div class="sx-mc t6" style="grid-template-columns:repeat(5,minmax(0,1fr))">' + h + '</div>' + (R ? `<div class="sx-mc" style="grid-template-columns:repeat(${R},1fr)">${rh}</div>` : '') + '<div class="sx-lg"><span class="g">✔ জমা</span><span class="p">◐ আংশিক</span><span class="r">✖ বকেয়া</span></div><div class="sx-lg sx-lg2"><span class="ft">ফি = পরীক্ষার ফি</span><span class="ft">আবাসন = হোস্টেল ফি</span></div>';
  };

  /* ---------- হোম ---------- */
  const hwFor = P => { const c = (P.s || {}).cls; return (Array.isArray(S._hw) ? S._hw.filter(h => h.cls == c || h.cls == 'সকল শ্রেণি') : (P.hw || [])).slice().sort((a, b) => (b.date || '').localeCompare(a.date || '')) };
  window.stuHome = (P, prev) => {
    const s = P.s || {}, dd = stuDue(P), A = P.att, pct = A && A.pct != null ? +A.pct : null;
    const R = (P.results || []).filter(r => r.pub), last = R[R.length - 1];
    const td = D7[new Date().getDay()], TC = (P.rt || []).filter(r => r.day == td).sort((a, b) => String(a.time).localeCompare(String(b.time)));
    const N = (S.notices || []).filter(x => x.to != 'শিক্ষক').slice(0, 3);
    const HWA = hwFor(P), HWL = hwLast(HWA), HW = HWA.filter(h => String(h.date || '').slice(0, 10) == HWL).slice(0, 3);
    const ER = (P.er || []).filter(r => r.date >= today()).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 4);
    const T = (x, c, h) => prev ? `<div class="${c}">${h}</div>` : `<button type="button" class="${c}" onclick="nav('${x}')">${h}</button>`;
    const L = (x, t) => prev ? '' : `<button type="button" class="sx-ln" onclick="nav('${x}')">${t} ›</button>`;
    const Q = [['routine', '⏰', 'রুটিন', '#0ea5e9', 'ক্লাস ও পরীক্ষার রুটিন'], ['exams', '📝', 'ফলাফল', '#8b5cf6', 'পরীক্ষার ফল'], ['exarch', '🗂️', 'পরীক্ষা আর্কাইভ', '#6366f1', 'সালভিত্তিক ফল'], ['donate', '🤲', 'অনুদান দিন', '#16a34a', 'মাদরাসায় অনুদান দিন'], ['notices', '📢', 'নোটিশ', '#f59e0b', 'সর্বশেষ খবর'], ['att', '📅', 'হাজিরা', '#10b981', 'উপস্থিতির হিসাব'], ['homework', '📚', 'হোমওয়ার্ক', '#f97316', 'পড়া ও কাজ'], ['fees', '💳', 'ফি ও বেতন', '#ef4444', 'বকেয়া ও জমা'], ['portal', '🪪', 'আমার তথ্য', '#14b8a6', 'প্রোফাইল দেখুন'], ['inst', '🏫', 'প্রতিষ্ঠান তথ্য', '#0891b2', 'মাদরাসার পরিচিতি'], ['support', '🎧', 'লাইভ সাপোর্ট', '#06b6d4', 'কল ও মেসেজ করুন']];
    const SW = !prev && CTX && CTX.role === 'student' && (CTX.sids || []).length > 1 ? '<button type="button" class="sx-sw" onclick="stuSwitch()">🔄 সন্তান বদলান ▾</button>' : '';
    const MB = prev ? '<span class="sx-mb" aria-hidden="true">' + MENU_SVG + '</span>' : `<button type="button" class="sx-mb" aria-label="মেনু খুলুন" onclick="document.body.classList.toggle('nav')">${MENU_SVG}</button>`;
    const un = prev ? 0 : ntUnread(), BELL = prev ? '<span class="sx-mb sx-bell" aria-hidden="true">' + BELL_SVG + '</span>' : `<button type="button" class="sx-mb sx-bell" aria-label="নোটিফিকেশন" onclick="nav('notifs')">${BELL_SVG}${un ? `<b class="sx-bd">${un > 9 ? '৯+' : bn(un)}</b>` : ''}</button>`;
    return `<div class="sx-hero"><div class="sx-top"><div class="sx-in">${esc(S.inst || '')}</div></div><img alt="" width="1" height="1" style="display:none" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" onload="sxFit()">
    ${SW}<div class="sx-pr"><div class="sx-av">${av(s)}</div><div class="sx-pn"><b>${esc(s.name || '')}</b>${s.father ? `<small class="sx-fn">পিতা: ${esc(s.father)}</small>` : ''}
    <div class="sx-ch"><span>🏫 ${esc(s.cls || '—')}</span>${s.roll ? `<span>রোল ${esc(s.roll)}</span>` : ''}${s.sno ? `<span>আইডি ${esc(s.sno)}</span>` : ''}</div></div></div></div>
  <div class="sx-g2">
    ${T('att', 'sx-s', `<span class="sx-ic" style="--c1:#10b981">👥</span><small>উপস্থিতি</small><b class="${pct == null ? '' : pct >= 75 ? 'g' : 'rd'}">${pct == null ? '—' : bn(Math.round(pct)) + '%'}</b>`)}
    ${T('exams', 'sx-s', `<span class="sx-ic" style="--c1:#8b5cf6">🏆</span><small>সর্বশেষ ফলাফল</small><b class="sx-sv">${last ? esc(last.g) : '—'}</b>`)}
    ${T('fees', 'sx-s', `<span class="sx-ic" style="--c1:#ef4444">💰</span><small>বকেয়া ফি</small><b class="${dd.due ? 'rd' : 'g'}">${tk(dd.due)}</b>`)}
    ${T('notifs', 'sx-s', `<span class="sx-ic" style="--c1:#ec4899">🔔</span><small>নোটিফিকেশন</small><b class="${un ? 'rd' : ''}">${bn(un)}টি</b>`)}
  </div>
  <h3 class="sx-h"><span>অন্যান্য মেনু সমূহ</span></h3>
  <div class="sx-q">${Q.map(q => T(q[0], 'sx-qi', `<i style="--c1:${q[3]}">${q[1]}</i><em class="sx-t"><span>${q[2]}</span><small>${q[4]}</small></em>`)).join('')}${T('settings', 'sx-qi sx-set', `<i style="--c1:#6366f1">⚙️</i><em class="sx-t"><span>সেটিংস</span><small>থিম, ফন্ট, লগআউট</small></em>`)}</div>`;
  };

  SPG.dash = () => W(spP().s && spP().s.id ? stuHome(spP()) : em('🎒', 'আপনার অ্যাকাউন্টের সাথে কোনো শিক্ষার্থী যুক্ত নেই। অ্যাডমিনের সাথে যোগাযোগ করুন।'));

  /* ---------- নোটিশ ---------- */
  SPG.notices = () => W(`<div class="sx-c">${(S.notices || []).filter(x => x.to != 'শিক্ষক').map(n => `<div class="sx-nt"><div><b>📢 ${esc(n.t)}</b><small style="white-space:pre-line">${esc(n.b || '')}</small></div><span class="sx-dt">${dt(n.date)}</span></div>`).join('') || em('📭', 'কোনো নোটিশ নেই')}</div>`);

  /* ---------- ফলাফল ---------- */
  const sxExCard = (r, i) => {
    if (!r.pub) return `<div class="sx-c"><b>${esc(r.name)}</b>${em('⏳', 'ফলাফল এখনো প্রকাশিত হয়নি')}</div>`;
    return `<div class="sx-c sx-ex"><div class="sx-eh"><div><b>${esc(r.name)}</b>${r.year ? `<small>${esc(by(en(r.year)))}</small>` : ''}</div><span class="sx-gd ${r.fail ? 'f' : ''}">${esc(r.g)}</span></div>
    <button type="button" class="sx-pb" onclick="sxPrintRes(${i})">📄 রেজাল্ট কার্ড PDF ডাউনলোড</button><div class="sx-g3"><div><small>মোট নম্বর</small><b>${bn(r.tot)}<small>/${bn(r.full)}</small></b></div><div><small>গড়</small><b>${bn(Math.round(r.p * 100) / 100)}%</b></div><div><small>মেধাক্রম</small><b>${r.fail ? '—' : bn(r.pos)}</b></div></div>
    ${r.subs.map(b => { const v = num(b.raw), w = isNaN(v) || !b.m ? null : Math.min(100, v / b.m * 100); return `<div class="sx-sb"><div class="sx-sr"><span>${esc(b.n)}</span><b>${esc(b.raw || '—')} / ${bn(b.m)}</b></div>${w == null ? '' : `<div class="sx-bar"><i class="${w < 33 ? 'r' : w < 60 ? 'y' : ''}" style="width:${w}%"></i></div>`}</div>` }).join('')}</div>`;
  };
  SPG.exams = () => W((S._portal || []).map(sxExCard).join('') || `<div class="sx-c">${em('📝', 'কোনো পরীক্ষার ফলাফল নেই')}</div>`);

  /* ---------- পরীক্ষা আর্কাইভ (সালভিত্তিক; শুধু নিজের ফল) ---------- */
  let arY = null, arI = -1;
  const arYr = r => en(r.year || '').trim() || 'অন্যান্য';
  window.sxAr = (y, i) => { arY = y; arI = i; render(); scrollTo(0, 0) };
  try { if (NAV.every(x => x[0] != 'exarch')) { const i0 = NAV.findIndex(x => x[0] == 'exams'); NAV.splice(i0 < 0 ? NAV.length : i0 + 1, 0, ['exarch', 'পরীক্ষা আর্কাইভ', '🗂️']) } if (!SV.includes('exarch')) SV.push('exarch') } catch (e) { }
  if (!PG.exarch) PG.exarch = () => '';
  SPG.exarch = () => {
    const R = (S._portal || []).map((r, i) => ({ r, i })).filter(x => x.r.pub);
    if (!R.length) return W(`<div class="sx-c">${em('🗂️', 'আর্কাইভে এখনো কোনো পরীক্ষার ফলাফল নেই')}</div>`);
    const back = (t, f) => `<button type="button" class="sx-pb" style="margin:0 0 12px" onclick="${f}">← ${t}</button>`;
    if (arI >= 0) { const x = R.find(q => q.i == arI); if (x) return W(back('পরীক্ষার তালিকা', "sxAr('" + jx(arYr(x.r)) + "',-1)") + sxExCard(x.r, x.i)); arI = -1 }
    const yrs = [...new Set(R.map(x => arYr(x.r)))].sort((a, b) => (+b || 0) - (+a || 0) || a.localeCompare(b));
    if (arY == null || !yrs.includes(arY)) return W(`<h3 class="sx-h"><span>🗂️ সাল বেছে নিন</span></h3><div class="sx-ary">${yrs.map(y => `<button type="button" class="sx-arb" onclick="sxAr('${jx(y)}',-1)"><b>${y == 'অন্যান্য' ? 'সাল নেই' : by(en(y)) + ' সাল'}</b><small>${bn(R.filter(x => arYr(x.r) == y).length)}টি পরীক্ষা</small></button>`).join('')}</div>`);
    const L = R.filter(x => arYr(x.r) == arY);
    return W(back('সালের তালিকা', 'sxAr(null,-1)') + `<h3 class="sx-h"><span>${arY == 'অন্যান্য' ? 'সাল নেই' : by(en(arY)) + ' সালের পরীক্ষা'}</span></h3>` + L.map(x => `<button type="button" class="sx-arb sx-arx" onclick="sxAr('${jx(arY)}',${x.i})"><div><b>${esc(x.r.name)}</b><small>${esc(x.r.g)} · মোট ${bn(x.r.tot)}/${bn(x.r.full)}</small></div><i>›</i></button>`).join(''));
  };

  /* ---------- ফি ---------- */
  SPG.fees = () => {
    const P = spP(), s = P.s || {}, d = stuDue(P), f = +s.fee || 0, paid = d.L.reduce((a, x) => a + Math.min(x.pd, f), 0);
    const pp = f && d.L.length ? Math.min(100, paid / (f * d.L.length) * 100) : 100;
    const rcm = {}; [...(P.fees || [])].sort((a, b) => (b.date || '').localeCompare(a.date || '')).forEach(t => { const k = String(t.no) + '|' + t.date; (rcm[k] = rcm[k] || { t, a: 0, n: 0 }).a += +t.amt || 0; rcm[k].n++ });
    const rc = Object.values(rcm).slice(0, 40);
    return W(`<div class="sx-c sx-fb"><div>${'<small>মোট বকেয়া (' + by(today().slice(0, 4)) + ' সাল)</small>'}<b class="${d.due ? 'rd' : 'g'}">${tk(d.due)}</b><small>মাসিক ফি ${tk(f)}</small>${d.due ? '' : '<small class="g">সব পরিশোধিত ✔ আলহামদুলিল্লাহ</small>'}</div>${ring(pp, d.due ? 'var(--gold)' : 'var(--g)')}</div>
    ${fpBlock(P, d)}<h3 class="sx-h"><span>🗓️ বেতন ও পরীক্ষার ফি বিবরণী</span></h3><div class="sx-c">${mch(P, 1)}<small style="text-align:center;margin-top:6px">বকেয়া/আংশিক মাসে ট্যাপ করে অনলাইনে জমা দিন · ✔ চিহ্নিত ঘরে ট্যাপ করলে রিসিট খুলবে</small></div>
    ${d.L.filter(x => x.d > 0).length ? `<h3 class="sx-h"><span>⚠️ বকেয়া মাস</span></h3><div class="sx-c">${d.L.filter(x => x.d > 0).map(x => `<div class="sx-rw"><div><b>${mn(x.m)}</b><small>জমা ${tk(x.pd)}</small></div><b class="rd">বাকি ${tk(x.d)}</b></div>`).join('')}</div>` : ''}
    <h3 class="sx-h"><span>🧾 আমার ফি রিসিট</span></h3><div class="sx-c">${rc.map(g => { const t = g.t; return `<div class="sx-rw"><div><b>${esc(t.cat || 'ফি')}${g.n > 1 ? ' (' + bn(g.n) + 'টি খাত)' : ''}</b><small>রিসিট নং ${esc(t.no || '')} · ${dt(t.date)}${g.n == 1 && t.month ? ' · ' + mn(t.month) : ''}</small></div><div style="text-align:right"><b class="g">${tk(g.a)}</b><br><button type="button" class="sx-sh" data-keep="1" onclick="sxRcNo('${jx(String(t.no))}','${esc(t.date)}')">📄 রিসিট PDF / শেয়ার</button></div></div>` }).join('') || em('🧾', 'কোনো রিসিট নেই')}</div>`);
  };

  /* ---------- হাজিরা ---------- */
  let attSel = '';
  window.sxAtD = v => { attSel = v || ''; render(); window.scrollTo && window.scrollTo({ top: 0, behavior: 'smooth' }) };
  SPG.att = () => {
    const A = spP().att;
    if (!A) return W(`<div class="sx-c">${em('📅', 'হাজিরার তথ্য এখনো প্রকাশিত হয়নি')}</div>`);
    const pct = A.pct == null ? null : +A.pct;
    return W(`<div class="sx-c"><div class="sx-pg">${ring(pct, pct != null && pct < 75 ? 'var(--r)' : 'var(--g)')}<div><b>উপস্থিতির হার</b><small>${pct == null ? '' : pct >= 75 ? 'চমৎকার! এভাবেই চালিয়ে যান 🌟' : 'আরও নিয়মিত হওয়ার চেষ্টা করুন'}</small></div></div></div>
    <div class="sx-g3 sx-cd"><div><small>উপস্থিত</small><b class="g">${bn(A.u)}</b><small>দিন</small></div><div><small>অনুপস্থিত</small><b class="rd">${bn(A.a)}</b><small>দিন</small></div><div><small>ছুটি</small><b>${bn(A.v)}</b><small>দিন</small></div></div>
    ${(() => { const d = attSel || today(), r = (A.recent || []).find(x => x[0] == d), ft = A.ft !== 0 || (r && (r[4] || r[5])), b = (l, v, ic) => `<div><small>${ic} ${l}</small><b>${v ? t12(v) : '—'}</b></div>`;
      return `<h3 class="sx-h"><span>⏱️ তারিখ অনুযায়ী প্রবেশ ও প্রস্থান</span></h3><div class="sx-c sx-now"><label class="sx-dl">📆 তারিখ বেছে নিন<input type="date" value="${d}" max="${today()}" onchange="sxAtD(this.value)"></label><b style="display:block;margin:8px 0 2px">${dt(d)}${r ? ` <span class="sx-tag ${r[1] == 'অনুপস্থিত' ? 'r' : r[1] == 'ছুটি' ? 'y' : 'g'}">${esc(r[1])}</span>` : ''}</b>${r ? `<div class="sx-sl">🌅 সকাল (মাদরাসায়)</div><div class="sx-io">${b('প্রবেশ', r[2], '🟢')}${b('প্রস্থান', r[3], '🔴')}</div>${ft ? `<div class="sx-sl">🌇 বিকাল (মাদরাসায়)</div><div class="sx-io">${b('প্রবেশ', r[4], '🟢')}${b('প্রস্থান', r[5], '🔴')}</div>` : ''}` : em('📅', 'এই তারিখে হাজিরার তথ্য নেই')}</div>` })()}
    <h3 class="sx-h"><span>🗓️ সাম্প্রতিক দিন</span></h3><div class="sx-c">${(A.recent || []).map(r => { const ft = A.ft !== 0 || r[4] || r[5], c = (l, v, ic) => `<span class="sx-tm">${ic} ${l} <b>${v ? t12(v) : '—'}</b></span>`; return `<div class="sx-rw sx-dy" onclick="sxAtD('${r[0]}')"><div><b>${dt(r[0])}</b><div class="sx-tl"><i>সকাল</i>${c('প্রবেশ', r[2], '🟢')}${c('প্রস্থান', r[3], '🔴')}</div>${ft ? `<div class="sx-tl"><i>বিকাল</i>${c('প্রবেশ', r[4], '🟢')}${c('প্রস্থান', r[5], '🔴')}</div>` : ''}</div><span class="sx-tag ${r[1] == 'অনুপস্থিত' ? 'r' : r[1] == 'ছুটি' ? 'y' : 'g'}">${esc(r[1])}</span></div>` }).join('') || em('📅', 'কোনো তথ্য নেই')}</div>`);
  };

  /* ---------- রুটিন ---------- */
  let RTAB = 'c';
  window.sxRt = t => { RTAB = t; render() };
  SPG.routine = () => {
    const P = spP(), L = P.rt || [], O = ['শনিবার', 'রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার'], td = D7[new Date().getDay()];
    const tabs = `<div class="sx-c" style="display:flex;gap:8px"><button type="button" class="btn${RTAB == 'c' ? '' : ' o'}" data-keep="1" style="flex:1" onclick="sxRt('c')">⏰ ক্লাস রুটিন</button><button type="button" class="btn${RTAB == 'e' ? '' : ' o'}" data-keep="1" style="flex:1" onclick="sxRt('e')">📝 পরীক্ষার রুটিন</button></div>`;
    if (RTAB == 'e' && P.ert && P.ert.rows && P.ert.rows.length) {
      /* ম্যানেজমেন্টের রুটিন সারণির লেখা হুবহু: প্রতি ঘরে সর্বোচ্চ ২ লাইন, লম্বা হলে লেখা নিজে ছোট হয় */
      const X = P.ert, LN = v => typeof erLn == 'function' ? erLn(v) : String(v || '').split(/\r?\n/).filter(x => x.trim()).slice(0, 2),
        FS = l => { const n = [...l].length; return n > 22 ? Math.max(.6, 22 / n) : 1 };
      const rows = X.rows.map(r => `<div class="sx-rw"><span class="sx-pill">${esc(r.d || '')}</span><div>${LN(r.c).map(l => `<b style="display:block;white-space:nowrap;overflow:hidden;line-height:1.35;font-size:${FS(l).toFixed(2)}em">${esc(l)}</b>`).join('')}<small>${esc(r.w || '')}</small></div></div>`).join('');
      return W(tabs + `<div class="sx-c"><h4>📝 ${esc(X.title || 'পরীক্ষার রুটিন')}</h4>${rows}${X.note ? `<small style="display:block;margin-top:8px;white-space:pre-line">${esc(X.note)}</small>` : ''}</div>`);
    }
    if (RTAB == 'e') {
      const E = (P.er || []).slice().sort((a, b) => String(a.date).localeCompare(String(b.date))), names = [...new Set(E.map(r => r.exam))];
      const body = names.map(n => `<div class="sx-c"><h4>📝 ${esc(n || 'পরীক্ষা')}</h4>${E.filter(r => r.exam == n).map(r => `<div class="sx-rw"><span class="sx-pill">${r.date ? dt(r.date) : ''}</span><div><b>${esc(r.sub || '')}</b><small>${r.date ? D7[new Date(r.date + 'T00:00:00').getDay()] : ''}${r.time ? ' · ' + esc(r.time) : ''}</small></div></div>`).join('')}</div>`).join('') || `<div class="sx-c">${em('📝', 'আপনার শ্রেণির পরীক্ষার রুটিন এখনো দেওয়া হয়নি')}</div>`;
      return W(tabs + body);
    }
    const days = [...new Set(L.map(r => r.day))].sort((a, b) => (a == td ? -9 : O.indexOf(a)) - (b == td ? -9 : O.indexOf(b)));
    return W(tabs + (days.map(d => `<div class="sx-c${d == td ? ' sx-now' : ''}"><h4>${esc(d)}${d == td ? ' <span class="sx-tag g">আজ</span>' : ''}</h4>${L.filter(r => r.day == d).sort((a, b) => String(a.time).localeCompare(String(b.time))).map(r => `<div class="sx-rw"><span class="sx-pill">${esc(r.time || '')}</span><div><b>${esc(r.sub || '')}</b><small>${esc(r.tc || '')}</small></div></div>`).join('')}</div>`).join('') || `<div class="sx-c">${em('⏰', 'আপনার শ্রেণির ক্লাস রুটিন এখনো দেওয়া হয়নি')}</div>`));
  };

  /* ---------- আমার তথ্য ---------- */
  SPG.portal = () => {
    const s = spP().s || {}, R = (i, l, v) => v ? `<div class="sx-rw"><span>${i} ${l}</span><b>${esc(v)}</b></div>` : '';
    return W(`<div class="sx-hero sx-sm"><div class="sx-pr"><div class="sx-av">${av(s)}</div><div class="sx-pn"><b>${esc(s.name || '')}</b><div class="sx-ch"><span>🏫 ${esc(s.cls || '—')}</span>${s.roll ? `<span>রোল ${esc(s.roll)}</span>` : ''}</div></div></div></div>
    <div class="sx-c"><h4>🪪 আমার তথ্য</h4>${R('🏫', 'শ্রেণি', s.cls)}${R('🔢', 'রোল', s.roll)}${R('🆔', 'শিক্ষার্থী আইডি', s.sno)}${R('👨', 'পিতার নাম', s.father)}${R('👩', 'মাতার নাম', s.mother)}${R('📞', 'অভিভাবকের মোবাইল', s.gph)}${R('🏠', 'আবাসিক / অনাবাসিক', s.res)}</div>
    <div class="sx-c"><button type="button" class="btn" onclick="nav('settings')">⚙️ সেটিংস (থিম, ফন্ট, পাসওয়ার্ড)</button></div>
    <div class="sx-c"><button class="btn" style="background:var(--r)" onclick="logout()">🚪 লগআউট</button></div>`);
  };
  /* ================= শিক্ষার্থীর নিজস্ব সেটিংস (থিম · মোড · লেখার আকার · পাসওয়ার্ড) =================
     পছন্দ শুধু এই ডিভাইসে (localStorage) থাকে; মাদরাসার মূল থিম/ডেটা বদলায় না */
  const PRK = () => 'ilmora-sp-' + ((spP().s || {}).id || '');
  const gp = () => { try { return Object.assign({ th: null, md: 'auto' }, JSON.parse(localStorage.getItem(PRK()) || '{}')) } catch (e) { return { th: null, md: 'auto' } } };
  const spSave = p => { try { localStorage.setItem(PRK(), JSON.stringify(p)) } catch (e) { toast('সংরক্ষণ করা যায়নি', 1) } };
  const isStu = () => { try { return ROLE() == 'শিক্ষার্থী' } catch (e) { return false } };
  window.sxApply = () => {
    const d = document.documentElement, b = document.body, stu = isStu();
    b.classList.toggle('sx-home', stu && page == 'dash');
    if (!stu) {                       // শিক্ষার্থী নয় — আমাদের বদলানো জিনিস সরিয়ে দিই
      if (d.dataset.sxp) { d.removeAttribute('data-theme'); delete d.dataset.sxp }
      return;
    }
    const p = gp(); d.dataset.sxp = '1';
    d.dataset.th = thKey(p.th === null ? S.theme : p.th);
    if (p.md == 'light' || p.md == 'dark') d.setAttribute('data-theme', p.md); else d.removeAttribute('data-theme');
  };
  window.sxSet = (k, v) => {
    const p = gp(); p[k] = v === '~' ? null : v; spSave(p);
    const y = scrollY; sxApply(); render(); scrollTo(0, y);
  };
  { const r1 = render; render = function () { r1(); try { sxApply(); if (isStu() && page == 'dash') { const q = document.querySelector('.sx-q'); if (q && !q.querySelector('.sx-set')) q.insertAdjacentHTML('beforeend', '<button type="button" class="sx-qi sx-set" onclick="nav(\'settings\')">'+`<i style="--c1:#6366f1">⚙️</i><em class="sx-t"><span>সেটিংস</span><small>থিম, ফন্ট, লগআউট</small></em>`+'</button>') } if (isStu() && (page == 'dash' || page == 'fees') && window.sxFpRefresh) setTimeout(() => sxFpRefresh(), 400); if (isStu() && page == 'dash') { const L = ntL(), mx = L.length ? L[0].at : 0, kk = 'ilmora-nt-t-' + ((spP().s || {}).id || ''), un = ntUnread(); if (un && mx > (+localStorage.getItem(kk) || 0)) { localStorage.setItem(kk, String(mx)); toast('🔔 ' + bn(un) + 'টি নতুন নোটিফিকেশন') } } } catch (e) { } } }
  try { if (NAV.every(x => x[0] != 'settings')) NAV.push(['settings', 'সেটিংস', '⚙️']); if (!SV.includes('settings')) SV.push('settings') } catch (e) { }
  if (!PG.settings) PG.settings = () => '';
  SPG.settings = () => {
    const p = gp(), cur = p.th === null ? '~' : p.th;
    const tiles = [['~', 'মাদরাসার থিম', 'প্রতিষ্ঠানের ঠিক করা নকশা', '🏫', 'linear-gradient(135deg,var(--p),var(--pd))']].concat(THEMES.map(x => [x[0], x[1], x[2], x[3], x[4]]));
    const seg = (k, v, l) => `<button type="button" class="${p.md == v ? 'on' : ''}" onclick="sxSet('md','${v}')" aria-pressed="${p.md == v}">${l}</button>`;
    const h = `<div class="sx-hero sx-sm"><div class="sx-pr"><div class="sx-av">⚙️</div><div class="sx-pn"><b>সেটিংস</b><small>আপনার পোর্টাল, আপনার মতো করে সাজান। পছন্দগুলো এই ডিভাইসে সংরক্ষিত থাকে।</small></div></div></div>
    <h3 class="sx-h"><span>🎨 থিম</span></h3>
    <div class="sx-c"><div class="sx-thg">${tiles.map(x => `<button type="button" class="sx-th${cur == x[0] ? ' on' : ''}" onclick="sxSet('th','${x[0]}')" aria-pressed="${cur == x[0]}"><span style="background:${x[4]}">${x[3]}</span><b>${x[1]}</b></button>`).join('')}</div></div>
    <h3 class="sx-h"><span>🌗 লাইট / ডার্ক মোড</span></h3>
    <div class="sx-c"><div class="sx-seg">${seg('md', 'light', '☀️ লাইট')}${seg('md', 'dark', '🌙 ডার্ক')}${seg('md', 'auto', '📱 ফোন অনুযায়ী')}</div></div>
    <h3 class="sx-h"><span>🔤 লেখার আকার</span></h3>
    ${bar()}<div class="sx-c"><p class="sx-pv">এই লেখাটি দেখে আপনার পছন্দমতো আকার ঠিক করুন। বিসমিল্লাহির রাহমানির রাহীম ১২৩</p></div>
    <h3 class="sx-h"><span>🔑 পাসওয়ার্ড</span></h3>
    <div class="sx-c"><form onsubmit="event.preventDefault();FBX.cpw(this.p.value);this.reset()"><label>নতুন পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)<input type="password" name="p" required minlength="8" autocomplete="new-password"></label><button class="btn">পাসওয়ার্ড বদলান</button></form></div>
    <div class="sx-c"><button type="button" class="btn" style="background:var(--r)" onclick="logout()">🚪 লগআউট</button></div>`;
    return `<div class="sx" data-keep="1" style="zoom:${ST[gi()]}">${h}</div>`;
  };

  /* ================= নোটিফিকেশন বক্স (শিক্ষার্থী পোর্টাল) ================= */
  const NK = () => 'ilmora-nr-' + ((spP().s || {}).id || '');
  const ntL = () => { const a = spP().nt; return Array.isArray(a) ? a.slice().sort((x, y) => y.at - x.at) : [] };
  const ntSeen = () => { try { return +localStorage.getItem(NK()) || 0 } catch (e) { return 0 } };
  const ntUnread = () => ntL().filter(x => x.at > ntSeen()).length;
  const pad2 = n => String(n).padStart(2, '0'), dkey = ms => { const d = new Date(ms); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) };
  let ntF = '';
  window.sxNtF = v => { ntF = v; const y = scrollY; render(); scrollTo(0, y) };
  window.sxNtRead = () => { const a = ntL(); try { localStorage.setItem(NK(), String(Math.max(Date.now(), a.length ? a[0].at : 0))) } catch (e) { } const y = scrollY; render(); scrollTo(0, y) };
  try { if (NAV.every(x => x[0] != 'notifs')) NAV.splice(1, 0, ['notifs', 'নোটিফিকেশন', '🔔']); if (!SV.includes('notifs')) SV.push('notifs') } catch (e) { }
  if (!PG.notifs) PG.notifs = () => '';
  try { if (NAV.every(x => x[0] != 'homework')) NAV.splice(2, 0, ['homework', 'হোমওয়ার্ক', '📚']); if (!SV.includes('homework')) SV.push('homework') } catch (e) { }
  if (!PG.homework) PG.homework = () => '';
  SPG.homework = () => {
    const H = hwFor(spP()), td = today(), card = h => `<div class="sx-c sx-hw"><div class="sx-hh"><span class="sx-pill">${esc(h.sub)}</span>${h.due ? `<span class="sx-tag ${h.due == td ? 'y' : 'g'}">জমা: ${dt(h.due)}</span>` : ''}</div><b>${esc(h.t)}</b>${h.b ? `<p>${esc(h.b).replace(/\n/g, '<br>')}</p>` : ''}<small>দেওয়া হয়েছে ${dt(h.date)}</small></div>`;
    const lt = hwLast(H), sel = /^\d{4}-\d{2}-\d{2}$/.test(hwD) ? hwD : (lt || td), isT = !hwD;
    const day = H.filter(h => String(h.date || '').slice(0, 10) == sel).sort((a, b) => (a.sub || '').localeCompare(b.sub || ''));
    const cal = `<div class="sx-c" style="padding:12px"><div style="display:flex;gap:8px;align-items:center"><button type="button" class="sx-tag g" style="border:0;font:inherit;padding:10px 14px;cursor:pointer" onclick="sxHwD(-1)">◀</button><label style="flex:1;margin:0;text-align:center"><small style="display:block;color:var(--m)">📅 তারিখ বেছে নিন</small><input type="date" value="${sel}" max="${td}" onchange="sxHwSet(this.value)" style="width:100%;text-align:center;font:inherit;font-weight:700;padding:8px;border-radius:12px;border:1px solid var(--b);background:var(--c);color:var(--t)"></label><button type="button" class="sx-tag g" style="border:0;font:inherit;padding:10px 14px;cursor:pointer;${isT ? 'opacity:.4' : ''}" onclick="sxHwD(1)">▶</button></div>${isT ? '' : `<button type="button" class="sx-tag y" style="border:0;font:inherit;margin-top:10px;width:100%;padding:10px;cursor:pointer" onclick="sxHwSet('')">সর্বশেষ হোমওয়ার্কে ফিরুন</button>`}</div>`;
    return W(`${cal}<h3 class="sx-h"><span>${isT ? '📚 চলমান হোমওয়ার্ক' + (lt ? ' <small style="font-weight:400">(' + dt(lt) + ')</small>' : '') : '🗂️ ' + dt(sel) + '-এর হোমওয়ার্ক'}</span></h3>${day.map(card).join('') || `<div class="sx-c">${em(isT ? '🎉' : '📭', isT ? 'এখন কোনো হোমওয়ার্ক নেই' : 'এই তারিখে কোনো হোমওয়ার্ক দেওয়া হয়নি')}</div>`}`);
  };
  const hwLast = H => H.reduce((m, h) => { const d = String(h.date || '').slice(0, 10); return d && d <= today() && d > m ? d : m }, '');
  let hwD = '';
  window.sxHwSet = v => { hwD = v || ''; const y = scrollY; render(); scrollTo(0, y) };
  window.sxHwD = n => { const t = today(), lt = hwLast(hwFor(spP())), c = /^\d{4}-\d{2}-\d{2}$/.test(hwD) ? hwD : (lt || t), d = new Date(c + 'T00:00:00'); d.setDate(d.getDate() + n); const k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); if (k > t) return; sxHwSet(k === lt ? '' : k) };
  SPG.notifs = () => {
    const seen = ntSeen(), all = ntL(), L = all.filter(x => !ntF || x.ty == ntF), un = all.filter(x => x.at > seen).length;
    const td = today(), yd = dkey(Date.now() - 864e5), lab = k => k == td ? 'আজ' : k == yd ? 'গতকাল' : dt(k);
    const days = []; L.forEach(x => { const k = x.at ? dkey(x.at) : ''; let g = days.find(y => y.k == k); if (!g) days.push(g = { k, a: [] }); g.a.push(x) });
    const chip = (v, l) => `<button type="button" class="${ntF == v ? 'on' : ''}" onclick="sxNtF('${v}')">${l}</button>`;
    const h = `<div class="sx-hero sx-sm"><div class="sx-pr"><div class="sx-av">🔔</div><div class="sx-pn"><b>নোটিফিকেশন</b><small>${un ? bn(un) + 'টি নতুন' : 'সব দেখা হয়েছে'} · হাজিরা, ফি ও নোটিশের খবর এখানে জমা হয়</small></div></div></div>
    <div class="sx-seg sx-ntf">${chip('', 'সব')}${chip('att', '🏫 হাজিরা')}${chip('fee', '💰 ফি')}${chip('nt', '📢 নোটিশ')}</div>
    ${un ? '<button type="button" class="btn s o" data-keep="1" style="margin:6px 0" onclick="sxNtRead()">✔ সব পড়া হয়েছে</button>' : ''}
    ${days.map(g => `<h3 class="sx-h"><span>${g.k ? lab(g.k) : 'আগের'}</span></h3><div class="sx-c">${g.a.map(x => `<div class="sx-ntr${x.at > seen ? ' un' : ''}"><span class="sx-nti">${x.ic || '🔔'}</span><div><p>${esc(x.tx)}</p>${x.ty == 'nt' ? '' : `<small>${t12(pad2(new Date(x.at).getHours()) + ':' + pad2(new Date(x.at).getMinutes()))}</small>`}</div></div>`).join('')}</div>`).join('') || `<div class="sx-c">${em('🔔', 'কোনো নোটিফিকেশন নেই')}</div>`}`;
    setTimeout(() => { try { localStorage.setItem(NK(), String(Math.max(Date.now(), all.length ? all[0].at : 0))) } catch (e) { } }, 1500);   // পাতা খুললে পড়া ধরে নেওয়া হয়
    return `<div class="sx" data-keep="1" style="zoom:${ST[gi()]}">${h}</div>`;
  };

  /* ================= বিকাশে বেতন জমা (শিক্ষার্থীর দিক) ================= */
  const FPK = () => 'ilmora-fp-' + ((spP().s || {}).id || '');
  const fpL = () => { try { return JSON.parse(localStorage.getItem(FPK()) || '[]') } catch (e) { return [] } };
  window.sxCopy = async t => {
    try { await navigator.clipboard.writeText(t); toast('নম্বর কপি হয়েছে') }
    catch (e) { const i = document.createElement('input'); i.value = t; document.body.appendChild(i); i.select(); try { document.execCommand('copy'); toast('নম্বর কপি হয়েছে') } catch (x) { toast('কপি করা যায়নি — নম্বরটি চেপে ধরে কপি করুন', 1) } i.remove() }
  };
  const PMS = () => [['বিকাশ', 'bk', '#e2136e'], ['নগদ', 'ng', '#f6921e'], ['রকেট', 'rk', '#8c3494']].map(x => [x[0], String((S.info || {})[x[1]] || '').trim(), x[2]]).filter(x => x[1]);
  window.sxRcpt = m => {
    const P = spP(), L = (P.fees || []).filter(t => t.month == m).sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')));
    const body = L.length ? L.map(t => `<div class="sx-c"><div class="sx-rw"><div><b>রিসিট নং ${esc(t.no || '—')}</b><small>📅 আদায়ের তারিখ: ${t.date ? dt(t.date) : '—'}${t.method ? ' · ' + esc(t.method) : ''}</small>${t.note ? `<small>${esc(t.note)}</small>` : ''}</div><b class="g">${tk(t.amt)}</b></div><button type="button" class="sx-sh" data-keep="1" onclick="sxRcNo('${jx(String(t.no || ''))}','${esc(t.date || '')}')">📄 রিসিট PDF / শেয়ার</button></div>`).join('') + `<div class="sx-c"><div class="sx-rw"><span>মোট জমা</span><b class="g">${tk(sum(L))}</b></div></div>`
      : em('🧾', 'এই মাসের ফি আগের একসাথে দেওয়া টাকা থেকে মেটানো হয়েছে');
    mdl('🧾 ' + mn(m) + ' মাসের বেতন', `<div class="sx" data-keep="1">${body}</div>`, { nopdf: 1 });
  };
  window.sxPay = (m, all) => {
    const P = spP(), s = P.s || {}, pm = PMS(), f = +s.fee || 0;
    const bl = f ? sxPrevPaid(P, m) : '';
    if (bl) return toast('আগে ' + mn(bl) + ' মাসের বেতন পরিশোধ করুন; তারপর পরের মাসের অগ্রিম বেতন দেওয়া যাবে', 1);
    const dd0 = stuDue(P), due = stM(P.s) && m < stM(P.s) ? 0 : Math.max(0, f - ((dd0.ad || {})[m] || 0)), tot = dd0.due, amt0 = all && tot ? tot : (due || f);
    if (!pm.length) return mdl('বেতন জমা — ' + mn(m), `<div class="sx">${em('📵', 'মাদরাসা এখনো অনলাইনে ফি নেওয়ার বিকাশ/নগদ/রকেট নম্বর দেয়নি। অফিসে জমা দিন বা অ্যাডমিনের সাথে যোগাযোগ করুন।')}</div>`, { nopdf: 1 });
    const wait = fpL().filter(x => x.mo == m && (!x.st || x.st == 'pending') && !(P.pays || []).some(y => y.trx == x.trx)).length;
    mdl('💳 বেতন জমা — ' + mn(m), `<div class="sx" data-keep="1">
    ${wait ? `<div class="sx-c sx-now"><small>⏳ এই মাসের জন্য ${bn(wait)}টি অনুরোধ যাচাইয়ের অপেক্ষায় আছে। আবার টাকা পাঠানোর আগে ফি-পাতায় অবস্থা দেখে নিন।</small></div>` : ''}
    <div class="sx-c"><div class="sx-stp"><span>১</span> নিচের ${pm.length > 1 ? 'যেকোনো একটি' : ''} নম্বরে <b>Send Money</b> করুন</div>
    ${pm.map(x => `<div class="sx-bk" style="border-color:${x[2]};background:color-mix(in srgb,${x[2]} 10%,var(--c))"><div><small>${x[0]}</small><br><b>${esc(x[1])}</b></div><button type="button" style="background:${x[2]}" onclick="sxCopy('${esc(x[1])}')">📋 কপি</button></div>`).join('')}
    <small>পাঠাতে হবে: <b>${tk(amt0)}</b> ${all && tot ? '(সর্বমোট বকেয়া)' : '(' + mn(m) + ' মাসের বেতন)'}</small>
    ${tot > (due || f) ? `<div style="display:flex;gap:6px;margin-top:6px"><button type="button" class="btn s o" onclick="this.closest('.md').querySelector('[name=amt]').value=${due || f}">এই মাস ${tk(due || f)}</button><button type="button" class="btn s o" onclick="this.closest('.md').querySelector('[name=amt]').value=${tot}">সর্বমোট বকেয়া ${tk(tot)}</button></div><small>বেশি টাকা দিলে অ্যাডমিন গ্রহণ করার পর পুরোনো বকেয়া মাসগুলোতে স্বয়ংক্রিয়ভাবে ভাগ হবে।</small>` : ''}</div>
    <form class="sx-c" onsubmit="return sxSend(event,'${esc(m)}')"><div class="sx-stp"><span>২</span> টাকা পাঠানোর পর তথ্য দিয়ে যাচাই করুন</div>
    <label>কোন মাধ্যমে পাঠিয়েছেন<select name="mt">${pm.map(x => `<option>${x[0]}</option>`).join('')}</select></label>
    <label>ট্রানজ্যাকশন আইডি (TrxID)<input name="trx" required pattern="[A-Za-z0-9]{6,30}" autocapitalize="characters" autocomplete="off" placeholder="যেমন: 9AB12CD34E"></label>
    <label>টাকার পরিমাণ (৳)<input name="amt" inputmode="numeric" required value="${amt0}"></label>
    <label>যে নম্বর থেকে পাঠিয়েছেন<input name="from" inputmode="tel" required placeholder="01XXXXXXXXX"></label>
    <button class="btn">✅ যাচাইয়ের জন্য পাঠান</button><small>অ্যাডমিন টাকা মিলিয়ে নিশ্চিত করলে আপনার ফি জমা হবে ও পোর্টালে দেখাবে।</small></form></div>`, { nopdf: 1 });
  };
  window.sxSend = async (e, m) => {
    e.preventDefault();
    if (!navigator.onLine) { toast('ইন্টারনেট দরকার', 1); return false }
    const f = e.target, s = spP().s || {}, mt = ['বিকাশ', 'নগদ', 'রকেট'].includes(f.mt && f.mt.value) ? f.mt.value : 'বিকাশ', trx = String(f.trx.value).trim().toUpperCase(), amt = Math.round(+en(f.amt.value)), from = en(f.from.value).replace(/[\s-]/g, '');
    if (!/^[A-Z0-9]{6,30}$/.test(trx)) { toast('TrxID সঠিক নয় (৬–৩০ ইংরেজি অক্ষর/সংখ্যা)', 1); return false }
    if (!(amt > 0 && amt <= 200000)) { toast('টাকার পরিমাণ সঠিক নয়', 1); return false }
    if (!/^01\d{9}$/.test(from)) { toast('প্রেরকের নম্বর ১১ সংখ্যার হতে হবে (01…)', 1); return false }
    const b = f.querySelector('button.btn'); b.disabled = true;
    try {
      await createDoc('tenants/' + TN + '/fpay/tx_' + trx, { sid: s.id, nm: String(s.name || '').slice(0, 100), cls: String(s.cls || '').slice(0, 60), mo: m, amt, trx, from, mt, st: 'pending', at: Date.now() });
      const L = fpL(); L.unshift({ trx, mo: m, amt, at: Date.now() });
      try { localStorage.setItem(FPK(), JSON.stringify(L.slice(0, 20))) } catch (x) { }
      document.querySelectorAll('.md').forEach(x => x.remove());
      toast('অনুরোধ পাঠানো হয়েছে — অ্যাডমিন যাচাই করলে ফি জমা হবে'); render();
    } catch (x) { b.disabled = false; toast(x && (x.http == 409 || x.fs == 'ALREADY_EXISTS') ? 'এই TrxID আগেই জমা দেওয়া হয়েছে' : msgOf(x), 1) }
    return false;
  };
  const fpSave = L => { try { localStorage.setItem(FPK(), JSON.stringify(L.slice(0, 20))) } catch (x) { } };
  let fpBusy = 0, fpLast = 0;
  /* শিক্ষার্থী নিজের অনুরোধের অবস্থা সরাসরি সার্ভার থেকে দেখে (অ্যাডমিন গ্রহণ/বাতিল করলেই দেখা যায়) */
  window.sxFpRefresh = async force => {
    const s = spP().s; if (!s || !s.id || fpBusy || !navigator.onLine || typeof getDoc !== 'function') return;
    if (!force && Date.now() - fpLast < 20000) return;
    const L = fpL(), W0 = L.filter(x => !x.st || x.st == 'pending');
    if (!W0.length) { if (force) toast('কোনো অপেক্ষমাণ অনুরোধ নেই'); return }
    fpBusy = 1; fpLast = Date.now(); let ch = 0;
    for (const x of W0) {
      try {
        const r = await getDoc('tenants/' + TN + '/fpay/tx_' + x.trx);
        if (r && r.st && r.st != 'pending') {
          Object.assign(x, { st: r.st, rn: r.rn || '', rs: r.rs || '', dt: r.dt || 0 }); ch++;
          toast(r.st == 'ok' ? '✔ ' + mn(x.mo) + ' মাসের ফি গৃহীত হয়েছে' + (r.rn ? ' — রিসিট নং ' + r.rn : '') : '✖ ' + mn(x.mo) + ' মাসের অনুরোধ বাতিল হয়েছে' + (r.rs ? ': ' + r.rs : ''), r.st == 'no');
        }
      } catch (e) { }
    }
    fpBusy = 0; fpSave(L);
    if (ch) { const y = scrollY; render(); scrollTo(0, y) } else if (force) toast('এখনো যাচাই বাকি আছে — একটু পরে আবার দেখুন');
  };
  document.addEventListener('visibilitychange', () => { try { if (!document.hidden && isStu() && fpL().some(x => !x.st || x.st == 'pending')) sxFpRefresh() } catch (e) { } });
  const shareTxt = async tx => {
    try { if (navigator.share) { await navigator.share({ text: tx }); return } } catch (e) { if (e && e.name == 'AbortError') return }
    try { await navigator.clipboard.writeText(tx); toast('রিসিটের লেখা কপি হয়েছে — যেখানে ইচ্ছা পেস্ট করুন') } catch (e) { toast('শেয়ার করা যায়নি', 1) }
  };
  const rcTxt = o => ['🧾 ফি জমার রিসিট', S.inst || '', ''].concat(o.filter(x => x[1]).map(x => x[0] + ': ' + x[1])).join('\n');
  window.sxShareFp = i => {
    const x = fpL()[i], s = spP().s || {}; if (!x) return;
    { const P = spP(), t = (P.fees || []).find(z => (x.rn && String(z.no) == String(x.rn)) || (z.trxid && z.trxid == x.trx)); if (t) return sxRcNo(t.no, t.date) }
    shareTxt(rcTxt([['নাম', s.name], ['শ্রেণি', s.cls], ['মাস', mn(x.mo)], ['টাকা', tk(x.amt)], ['মাধ্যম', x.mt || ''], ['রিসিট নং', x.rn], ['TrxID', x.trx], ['অবস্থা', 'গৃহীত ✔']]));
  };
  window.sxShareRc = i => {
    const t = (window.__rc || [])[i], s = spP().s || {}; if (!t) return;
    shareTxt(rcTxt([['নাম', s.name], ['শ্রেণি', s.cls], ['খাত', t.cat || 'ফি'], ['মাস', t.month ? mn(t.month) : ''], ['টাকা', tk(t.amt)], ['রিসিট নং', t.no], ['তারিখ', t.date ? dt(t.date) : ''], ['অবস্থা', 'জমা হয়েছে ✔']]));
  };
  const fpBlock = (P, d) => {
    const fd = d.L.find(x => x.d > 0), L = fpL(), Y = P.pays || [];
    const rows = L.slice(0, 8).map((x, i) => {
      const y = Y.find(z => z.trx == x.trx), st = x.st && x.st != 'pending' ? x.st : (y ? y.st : 'w'), rs = x.rs || (y && y.rs) || '';
      const sub = st == 'ok' ? (x.rn ? 'রিসিট নং ' + esc(x.rn) + ' · ' : '') + 'TrxID ' + esc(x.trx)
        : st == 'no' ? 'TrxID ' + esc(x.trx) + (rs ? ' · কারণ: ' + esc(rs) : '')
        : 'TrxID ' + esc(x.trx) + ' · ' + dt(new Date(x.at || Date.now()).toISOString().slice(0, 10));
      return `<div class="sx-rw"><div><b>${mn(x.mo)} · ${tk(x.amt)}</b><small>${sub}</small>${st == 'ok' ? `<button type="button" class="sx-sh" data-keep="1" onclick="sxShareFp(${i})">📤 রিসিট শেয়ার</button>` : ''}</div><span class="sx-tag ${st == 'ok' ? 'g' : st == 'no' ? 'r' : 'y'}">${st == 'ok' ? '✔ গৃহীত' : st == 'no' ? '✖ বাতিল' : '⏳ যাচাই বাকি'}</span></div>`;
    }).join('');
    const waiting = L.some(x => !x.st || x.st == 'pending');
    const f0 = +(P.s || {}).fee || 0, ad0 = d.ad || {}, y0 = today().slice(0, 4);
    let nx = ''; if (!fd && f0) for (let i = 1; i <= 12; i++) { const k = y0 + '-' + String(i).padStart(2, '0'); if ((ad0[k] || 0) < f0) { nx = k; break } }
    return `${fd ? `<button type="button" class="btn sx-pay" data-keep="1" onclick="sxPay('${fd.m}',1)">💳 অনলাইনে বেতন জমা দিন</button>` : nx ? `<button type="button" class="btn sx-pay" data-keep="1" onclick="sxPay('${nx}')">💳 অগ্রিম বেতন জমা দিন (${mn(nx)})</button>` : ''}
    ${L.length ? `<h3 class="sx-h"><span>📨 আমার পাঠানো অনুরোধ</span></h3><div class="sx-c">${rows}${waiting ? `<button type="button" class="btn s o" data-keep="1" style="margin-top:8px" onclick="sxFpRefresh(1)">🔄 অবস্থা দেখুন</button><small style="text-align:center">অ্যাডমিন টাকা মিলিয়ে নিলে এখানে স্বয়ংক্রিয়ভাবে ✔ গৃহীত দেখাবে।</small>` : ''}</div>` : ''}`;
  };
  window.__fpBlock = fpBlock;


  /* ================= অনুদান দিন (অভিভাবক → মাদরাসা) ================= */
  const DPK = () => 'ilmora-dp-' + ((spP().s || {}).id || '');
  const dpL = () => { try { return JSON.parse(localStorage.getItem(DPK()) || '[]') } catch (e) { return [] } };
  const dpSave = L => { try { localStorage.setItem(DPK(), JSON.stringify(L.slice(0, 30))) } catch (x) { } };
  const DNV = {};   /* লেখার সময় পাতা আবার আঁকা হলেও ফর্মের তথ্য হারাবে না */
  window.sxDnIn = e => { const t = e && e.target; if (t && t.name) DNV[t.name] = t.value };
  const dnCats = () => { const a = (typeof CI === 'function' ? CI() : []).map(x => String(x || '').trim()).filter(Boolean); return a.length ? a : ['দান'] };
  const dnAll = () => {
    const P = spP(), L = dpL().map(x => Object.assign({}, x));
    (P.dn || []).forEach(x => { const o = L.find(z => z.trx == x.trx); if (o) Object.assign(o, x); else L.push(Object.assign({}, x)) });
    return L.sort((a, b) => (b.at || b.dt || 0) - (a.at || a.dt || 0));
  };
  const dnT = x => ({ id: 'd' + x.trx, no: x.rn || '', date: x.dd || (x.dt ? dkey(x.dt) : today()), who: x.who || '', addr: x.addr || '', amt: +x.amt || 0, cat: x.cat || 'দান', note: '', method: x.mt || '' });
  window.sxDnRc = trx => {
    const x = dnAll().find(z => z.trx == trx); if (!x) return;
    const t = dnT(x); window.__donT = t;
    mdl('🧾 প্রাপ্তি রশিদ', `<div class="rcw" data-don="1">${donRcptHtml(t)}</div><div class="rc-ac"><button type="button" class="btn" onclick="donRcptPdf()">⬇ ডাউনলোড / শেয়ার</button></div>`, { nopdf: 1 });
  };
  window.sxDnSend = async e => {
    e.preventDefault();
    if (!navigator.onLine) { toast('ইন্টারনেট দরকার', 1); return false }
    const f = e.target, s = spP().s || {}, cats = dnCats();
    const amt = Math.round(+en(f.amt.value)), who = String(f.who.value).trim(), addr = String(f.addr.value).trim(), cat = f.cat.value;
    const mt = ['বিকাশ', 'নগদ', 'রকেট'].includes(f.mt.value) ? f.mt.value : 'বিকাশ', trx = String(f.trx.value).trim().toUpperCase(), from = en(f.from.value).replace(/[\s-]/g, '');
    if (!(amt > 0 && amt <= 1000000)) { toast('টাকার পরিমাণ সঠিক নয়', 1); return false }
    if (!who) { toast('নাম লিখুন', 1); return false }
    if (!addr) { toast('ঠিকানা লিখুন', 1); return false }
    if (!cats.includes(cat)) { toast('অনুদানের খাত বেছে নিন', 1); return false }
    if (!/^[A-Z0-9]{6,30}$/.test(trx)) { toast('TrxID সঠিক নয় (৬–৩০ ইংরেজি অক্ষর/সংখ্যা)', 1); return false }
    if (!/^01\d{9}$/.test(from)) { toast('প্রেরকের নম্বর ১১ সংখ্যার হতে হবে (01…)', 1); return false }
    const b = f.querySelector('button.btn'); b.disabled = true;
    try {
      await createDoc('tenants/' + TN + '/dpay/tx_' + trx, { sid: s.id, nm: String(s.name || '').slice(0, 100), cls: String(s.cls || '').slice(0, 60), who: who.slice(0, 100), addr: addr.slice(0, 200), cat: cat.slice(0, 60), amt, trx, from, mt, st: 'pending', at: Date.now() });
      const L = dpL(); L.unshift({ trx, amt, cat, who, addr, mt, at: Date.now() }); dpSave(L);
      Object.keys(DNV).forEach(k => delete DNV[k]);
      toast('অনুদানের অনুরোধ পাঠানো হয়েছে — অ্যাডমিন যাচাই করলে রিসিট পাবেন'); render();
    } catch (x) { b.disabled = false; toast(x && (x.http == 409 || x.fs == 'ALREADY_EXISTS') ? 'এই TrxID আগেই জমা দেওয়া হয়েছে' : msgOf(x), 1) }
    return false;
  };
  let dpBusy = 0, dpLast = 0;
  window.sxDnRefresh = async force => {
    const s = spP().s; if (!s || !s.id || dpBusy || !navigator.onLine || typeof getDoc !== 'function') return;
    if (!force && Date.now() - dpLast < 20000) return;
    const L = dpL(), W0 = L.filter(x => !x.st || x.st == 'pending');
    if (!W0.length) { if (force) toast('কোনো অপেক্ষমাণ অনুরোধ নেই'); return }
    dpBusy = 1; dpLast = Date.now(); let ch = 0;
    for (const x of W0) {
      try {
        const r = await getDoc('tenants/' + TN + '/dpay/tx_' + x.trx);
        if (r && r.st && r.st != 'pending') {
          Object.assign(x, { st: r.st, rn: r.rn || '', rs: r.rs || '', dt: r.dt || 0, dd: r.dd || '' }); ch++;
          toast(r.st == 'ok' ? '✔ আপনার অনুদান গৃহীত হয়েছে' + (r.rn ? ' — রিসিট নং ' + r.rn : '') : '✖ অনুদানের অনুরোধ বাতিল হয়েছে' + (r.rs ? ': ' + r.rs : ''), r.st == 'no');
        }
      } catch (e) { }
    }
    dpBusy = 0; dpSave(L);
    if (ch) { const y = scrollY; render(); scrollTo(0, y) } else if (force) toast('এখনো যাচাই বাকি আছে — একটু পরে আবার দেখুন');
  };
  document.addEventListener('visibilitychange', () => { try { if (!document.hidden && isStu() && dpL().some(x => !x.st || x.st == 'pending')) sxDnRefresh() } catch (e) { } });
  try { if (NAV.every(x => x[0] != 'donate')) NAV.splice(3, 0, ['donate', 'অনুদান দিন', '🤲']); if (!SV.includes('donate')) SV.push('donate') } catch (e) { }
  if (!PG.donate) PG.donate = () => '';
  SPG.donate = () => {
    const s = spP().s || {}, pm = PMS(), cats = dnCats(), L = dnAll(), v = k => esc(DNV[k] || ''), waiting = L.some(x => !x.st || x.st == 'pending');
    const form = !pm.length ? `<div class="sx-c">${em('📵', 'মাদরাসা এখনো অনলাইনে অনুদান নেওয়ার বিকাশ/নগদ/রকেট নম্বর দেয়নি। অফিসে জমা দিন বা অ্যাডমিনের সাথে যোগাযোগ করুন।')}</div>` :
      `<form class="sx-c dn-f" onsubmit="return sxDnSend(event)" oninput="sxDnIn(event)" onchange="sxDnIn(event)">
      <div class="sx-stp"><span>১</span> অনুদানের তথ্য দিন</div>
      <label>অনুদানের পরিমাণ (৳)<input name="amt" inputmode="numeric" required placeholder="যেমন: ৫০০" value="${v('amt')}"></label>
      <label>আপনার নাম<input name="who" required maxlength="100" value="${v('who')}"></label>
      <label>ঠিকানা<input name="addr" required maxlength="200" value="${v('addr')}"></label>
      <label>কোন খাতে দিচ্ছেন<select name="cat">${cats.map(c => `<option${DNV.cat == c ? ' selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
      <div class="sx-stp" style="margin-top:14px"><span>২</span> নিচের ${pm.length > 1 ? 'যেকোনো একটি' : ''} নম্বরে <b>Send Money</b> করুন</div>
      ${pm.map(x => `<div class="sx-bk" style="border-color:${x[2]};background:color-mix(in srgb,${x[2]} 10%,var(--c))"><div><small>${x[0]}</small><br><b>${esc(x[1])}</b></div><button type="button" style="background:${x[2]}" onclick="sxCopy('${esc(x[1])}')">📋 কপি</button></div>`).join('')}
      <div class="sx-stp" style="margin-top:14px"><span>৩</span> টাকা পাঠানোর পর তথ্য দিন</div>
      <label>কোন মাধ্যমে পাঠিয়েছেন<select name="mt">${pm.map(x => `<option${DNV.mt == x[0] ? ' selected' : ''}>${x[0]}</option>`).join('')}</select></label>
      <label>ট্রানজ্যাকশন আইডি (TrxID)<input name="trx" required pattern="[A-Za-z0-9]{6,30}" autocapitalize="characters" autocomplete="off" placeholder="যেমন: 9AB12CD34E" value="${v('trx')}"></label>
      <label>যে নম্বর থেকে পাঠিয়েছেন<input name="from" inputmode="tel" required placeholder="01XXXXXXXXX" value="${v('from')}"></label>
      <button class="btn">✅ অনুদানের অনুরোধ পাঠান</button><small>অ্যাডমিন টাকা মিলিয়ে নিশ্চিত করলে রিসিট তৈরি হয়ে এখানে দেখাবে।</small></form>`;
    const rows = L.slice(0, 20).map(x => {
      const st = x.st && x.st != 'pending' ? x.st : 'w';
      const sub = st == 'ok' ? (x.rn ? 'রিসিট নং ' + esc(x.rn) + ' · ' : '') + 'TrxID ' + esc(x.trx) : st == 'no' ? 'TrxID ' + esc(x.trx) + (x.rs ? ' · কারণ: ' + esc(x.rs) : '') : 'TrxID ' + esc(x.trx) + ' · ' + dt(new Date(x.at || Date.now()).toISOString().slice(0, 10));
      return `<div class="sx-rw"><div><b>${esc(x.cat || 'দান')} · ${tk(x.amt)}</b><small>${sub}</small>${st == 'ok' ? `<button type="button" class="sx-sh" data-keep="1" onclick="sxDnRc('${jx(String(x.trx))}')">🧾 রিসিট দেখুন / PDF</button>` : ''}</div><span class="sx-tag ${st == 'ok' ? 'g' : st == 'no' ? 'r' : 'y'}">${st == 'ok' ? '✔ গৃহীত' : st == 'no' ? '✖ বাতিল' : '⏳ যাচাই বাকি'}</span></div>`;
    }).join('');
    return `<div class="sx" data-keep="1" style="zoom:${ST[gi()]}"><div class="sx-c sx-dnh"><b>🤲 মাদরাসায় অনুদান দিন</b><small>আপনার অনুদান মাদরাসার নির্ধারিত খাতে ব্যবহৃত হবে। জাযাকাল্লাহু খাইরান।</small></div>${form}
    ${L.length ? `<h3 class="sx-h"><span>📨 আমার অনুদান</span></h3><div class="sx-c">${rows}${waiting ? `<button type="button" class="btn s o" data-keep="1" style="margin-top:8px" onclick="sxDnRefresh(1)">🔄 অবস্থা দেখুন</button>` : ''}</div>` : ''}</div>`;
  };

  /* ================= রেজাল্ট কার্ড প্রিন্ট ================= */
  window.sxPrintRes = i => {
    const s = spP().s || {}, r = (S._portal || [])[i]; if (!r || !r.pub) return;
    const I = S.info || {}, row = (a, b) => b ? `<tr><td>${a}</td><td><b>${esc(b)}</b></td></tr>` : '';
    const h = `<div class="pc"><div class="pc-in"><div class="pc-hd">${I.logo ? `<img src="${esc(I.logo)}" alt="">` : '<span></span>'}<div>${I.ar ? `<div class="pc-ar" dir="rtl">${esc(I.ar)}</div>` : ''}<h1>${esc(S.inst || '')}</h1>${I.addr ? `<p>${esc(I.addr)}</p>` : ''}${I.ph ? `<p>মোবাইল: ${esc(I.ph)}</p>` : ''}</div><span></span></div>
    <div class="pc-tt">রেজাল্ট কার্ড — ${esc(r.name)}${r.year ? ' (' + esc(by(en(r.year))) + ')' : ''}</div>
    <div class="pc-st">${s.photo ? `<img src="${esc(s.photo)}" alt="">` : ''}<table>${row('নাম', s.name)}${row('শ্রেণি', s.cls)}${row('রোল', s.roll)}${row('শিক্ষার্থী আইডি', s.sno)}${row('পিতার নাম', s.father)}${row('মাতার নাম', s.mother)}</table></div>
    <table class="pc-mk"><thead><tr><th>ক্রম</th><th>বিষয়</th><th>পূর্ণমান</th><th>প্রাপ্ত নম্বর</th></tr></thead><tbody>${(r.subs || []).map((b, k) => `<tr><td>${bn(k + 1)}</td><td>${esc(b.n)}</td><td>${bn(b.m)}</td><td>${esc(b.raw || '—')}</td></tr>`).join('')}</tbody><tfoot><tr><td colspan="2">মোট</td><td>${bn(r.full)}</td><td>${bn(r.tot)}</td></tr></tfoot></table>
    <div class="pc-sm"><div><small>গড়</small><b>${bn(Math.round(r.p * 100) / 100)}%</b></div><div><small>গ্রেড</small><b>${esc(r.g)}</b></div><div><small>মেধাক্রম</small><b>${r.fail ? '—' : bn(r.pos)}</b></div><div><small>ফলাফল</small><b>${r.fail ? 'অনুত্তীর্ণ' : 'উত্তীর্ণ'}</b></div></div>
    <div class="pc-sg"><div>শ্রেণি শিক্ষক</div><div>${I.head ? esc(I.head) + '<br>' : ''}মুহতামিম / প্রধান শিক্ষক</div></div>
    <p class="pc-ft">প্রিন্টের তারিখ: ${dt(today())} · অনলাইন শিক্ষার্থী পোর্টাল থেকে প্রিন্ট করা কপি</p></div></div>`;
    const d = document.createElement('div'); d.style.cssText = 'position:absolute;left:-12000px;top:0;width:720px;background:#fff'; d.innerHTML = h; document.body.appendChild(d);
    const fn = 'result-card-' + String(s.name || 'student').replace(/[^A-Za-z0-9\u0980-\u09FF]+/g, '-').slice(0, 30) + '-' + String(r.name || '').replace(/[^A-Za-z0-9\u0980-\u09FF]+/g, '-').slice(0, 30) + '.pdf';
    pdfFlow(d, { title: 'রেজাল্ট কার্ড', hdr: false, land: false, fn }).finally(() => d.remove());
  };

  /* ================= অ্যাডমিন: ফি জমার অনুরোধ যাচাই ================= */
  if (typeof PG !== 'undefined' && PG.portal && typeof adminLike === 'function') {
    let busy = 0, last = 0;
    const ok = () => adminLike() && TN && !(CTX && CTX.demo);
    window.reqAlive = x => x.st != 'ok' || (S.tx || []).some(t => t.trxid == x.trx);
    const pend = () => (window.FPAY || []).filter(x => x.st == 'pending').length + (window.DPAY || []).filter(x => x.st == 'pending').length;
    let seen = -1;
    const loadFp = async quiet => {
      if (busy || !ok() || !navigator.onLine || Date.now() - last < 15000) return; busy = 1; last = Date.now();
      const had = window.FPAY !== undefined, n0 = pend();
      try { window.FPERR = ''; window.FPAY = (await listDocs('tenants/' + TN + '/fpay')).map(x => Object.assign(x, { id: x._id })) }
      catch (e) { window.FPERR = msgOf(e) }
      try { window.DPAY = (await listDocs('tenants/' + TN + '/dpay')).map(x => Object.assign(x, { id: x._id })) } catch (e) { if (window.DPAY === undefined) window.DPAY = []; window.DPERR = msgOf(e) }
      busy = 0;
      if (had && pend() > n0) toast('🔔 ' + bn(pend() - n0) + 'টি নতুন ফি/অনুদানের অনুরোধ এসেছে');
      if (!quiet && page === 'portal') render(); else fpBadge();
    };
    /* লাল বৃত্তে অপেক্ষমাণ অনুরোধের সংখ্যা: সাইড-মেনু, মেনু-বাটন, ট্যাব-শিরোনাম ও ড্যাশবোর্ডের সতর্কবার্তা */
    const fpBadge = () => {
      document.querySelectorAll('.sx-nb,#sxAlert').forEach(e => e.remove());
      const t = document.title.replace(/^\(\d+\) /, ''); let n = 0;
      try { n = ok() && window.FPAY !== undefined && canV('portal') ? pend() : 0 } catch (e) { }
      if (document.title !== t) document.title = t;
      if (!n) return;
      const b = `<b class="sx-nb" aria-label="${n}টি অপেক্ষমাণ অনুরোধ">${bn(n)}</b>`;
      const a = document.querySelector('#side a[href="#portal"]'); if (a) a.insertAdjacentHTML('beforeend', b);
      document.querySelectorAll('.top .mbtn,.bkb .bmn').forEach(mb => mb.insertAdjacentHTML('beforeend', b));
      document.title = '(' + bn(n) + ') ' + t;
      const m = document.getElementById('main');
      if (m && page === 'dash') m.insertAdjacentHTML('afterbegin', `<div id="sxAlert" class="card sx-al" role="button" tabindex="0" onclick="nav('portal')" onkeydown="if(event.key=='Enter')nav('portal')"><b class="sx-nb big">${bn(n)}</b><div><b>💰 ফি/অনুদানের অনুরোধ অপেক্ষায় আছে</b><small>টাকা মিলিয়ে যাচাই করতে এখানে চাপুন</small></div><span>›</span></div>`);
    };
    const _R = window.render;
    if (typeof _R === 'function') window.render = function () { const r = _R.apply(this, arguments); try { if (window.FPAY === undefined) loadFp(1); fpBadge() } catch (e) { } return r };
    const poll = () => { if (!document.hidden && ok()) loadFp(1) };
    setInterval(poll, 180000); addEventListener('online', poll); document.addEventListener('visibilitychange', poll); setTimeout(poll, 4000);
    const _ps = window.pubSync;
    if (typeof _ps === 'function') window.pubSync = async function () { if (window.FPAY === undefined || window.DPAY === undefined) await loadFp(1); return _ps.apply(this, arguments) };
    let FPF = 'pend', FPQ = '', FPN = 30;
    window.fpFilt = v => { FPF = v; FPN = 30; render() };
    window.fpQ = v => { FPQ = String(v || '').trim(); FPN = 30; render() };
    window.fpMore = () => { FPN += 30; render() };
    const mk = m => m == 'নগদ' ? 'ng' : m == 'রকেট' ? 'rk' : 'bk';
    const fpCard = () => {
      if (!ok()) return '';
      if (window.FPAY === undefined) { loadFp(); return `<div class="card"><b>💰 ফি জমার অনুরোধ</b><p class="em">${window.FPERR ? esc(window.FPERR) + ' — Firestore rules আপডেট করেছেন কি?' : 'লোড হচ্ছে… (ইন্টারনেট দরকার)'}</p></div>` }
      const A = window.FPAY.filter(reqAlive), q = FPQ.toLowerCase(), C = { pend: A.filter(x => x.st == 'pending').length, ok: A.filter(x => x.st == 'ok').length, no: A.filter(x => x.st == 'no').length, all: A.length };
      let L = A.filter(x => FPF == 'all' || (FPF == 'pend' ? x.st == 'pending' : x.st == FPF));
      if (q) L = L.filter(x => (String(x.nm || '') + ' ' + (x.trx || '') + ' ' + (x.from || '') + ' ' + (x.cls || '')).toLowerCase().includes(q));
      L.sort((a, b) => FPF == 'pend' ? (b.at || 0) - (a.at || 0) : (b.dt || b.at || 0) - (a.dt || a.at || 0));
      const shown = L.slice(0, FPN), tk0 = r => FPF == 'pend' || r.st == 'pending' ? r.at : (r.dt || r.at), G = [];
      shown.forEach(r => { const k = dkey(tk0(r) || 0); let g = G[G.length - 1]; if (!g || g.k != k) { g = { k, a: [] }; G.push(g) } g.a.push(r) });
      const row = r => `<div class="pt-fp ${r.st}"><div class="pt-fh"><b>${esc(r.nm)}</b><span class="pt-m ${mk(r.mt)}">${esc(r.mt || 'বিকাশ')}</span></div>
        <small>${esc(r.cls)} · ${mn(r.mo)}</small>
        <div class="pt-fa"><b>${tk(r.amt)}</b><span>TrxID: <b>${esc(r.trx)}</b></span></div>
        <small>প্রেরক ${esc(r.from)} · ${new Date(r.at).toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' })}</small>
        ${r.st == 'pending' ? `<div class="pt-fb"><button class="btn s" onclick="fpOk('${jx(r.id)}')">✔ গ্রহণ</button><button class="btn s o" onclick="fpNo('${jx(r.id)}')">✖ বাতিল</button></div>` : r.st == 'ok' ? `<div class="g pt-fr">✔ গৃহীত — রিসিট ${esc(r.rn || '')}</div>` : `<div class="rd pt-fr">✖ বাতিল${r.rs ? ' — ' + esc(r.rs) : ''}</div>`}</div>`;
      const F = [['pend', 'অপেক্ষায়'], ['ok', 'গৃহীত'], ['no', 'বাতিল'], ['all', 'সব']];
      return `<div class="card"><div class="row"><b>💰 ফি জমার অনুরোধ</b><button class="btn s o" onclick="last0();FPAY=undefined;render()">🔄</button></div>
      <small style="color:var(--m)">শিক্ষার্থীর পাঠানো TrxID ও টাকা সংশ্লিষ্ট অ্যাপে (বিকাশ/নগদ/রকেট) মিলিয়ে তারপর "গ্রহণ" চাপুন — রিসিট নিজে তৈরি হবে ও শিক্ষার্থীর পোর্টালে দেখাবে।</small>
      <div class="pt-fl">${F.map(f => `<button type="button" class="${f[0] == FPF ? 'on' : ''}" onclick="fpFilt('${f[0]}')">${f[1]} <b>${bn(C[f[0]])}</b></button>`).join('')}</div>
      <input type="search" class="pt-sq" placeholder="🔍 নাম বা TrxID দিয়ে খুঁজুন" value="${esc(FPQ)}" onchange="fpQ(this.value)">
      ${G.map(g => `<div class="pt-dh">${new Date(g.k + 'T00:00').toLocaleDateString('bn-BD', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</div>${g.a.map(row).join('')}`).join('') || `<p class="em">${FPF == 'pend' ? 'কোনো নতুন অনুরোধ নেই' : 'কিছু পাওয়া যায়নি'}</p>`}
      ${L.length > shown.length ? `<button class="btn s o" style="width:100%;margin-top:8px" onclick="fpMore()">আরও দেখুন (${bn(L.length - shown.length)}টি বাকি)</button>` : ''}</div>`;
    };

    /* ---------- অনুদানের অনুরোধ (অভিভাবকের পাঠানো) ---------- */
    let DPF = 'pend', DPN = 30;
    window.dpFilt = v => { DPF = v; DPN = 30; render() };
    window.dpMore = () => { DPN += 30; render() };
    const dpCard = () => {
      if (!ok() || window.DPAY === undefined) return '';
      const A = window.DPAY.filter(reqAlive), C = { pend: A.filter(x => x.st == 'pending').length, ok: A.filter(x => x.st == 'ok').length, no: A.filter(x => x.st == 'no').length, all: A.length };
      const L = A.filter(x => DPF == 'all' || (DPF == 'pend' ? x.st == 'pending' : x.st == DPF)).sort((a, b) => (b.dt || b.at || 0) - (a.dt || a.at || 0));
      const shown = L.slice(0, DPN);
      const row = r => `<div class="pt-fp ${r.st}"><div class="pt-fh"><b>🤲 ${esc(r.who)}</b><span class="pt-m ${mk(r.mt)}">${esc(r.mt || 'বিকাশ')}</span></div>
        <small>${esc(r.addr)} · খাত: ${esc(r.cat)}</small><small>অভিভাবক: ${esc(r.nm)} (${esc(r.cls)})</small>
        <div class="pt-fa"><b>${tk(r.amt)}</b><span>TrxID: <b>${esc(r.trx)}</b></span></div>
        <small>প্রেরক ${esc(r.from)} · ${new Date(r.at).toLocaleString('bn-BD', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</small>
        ${r.st == 'pending' ? `<div class="pt-fb"><button class="btn s" onclick="dpOk('${jx(r.id)}')">✔ গ্রহণ</button><button class="btn s o" onclick="dpNo('${jx(r.id)}')">✖ বাতিল</button></div>` : r.st == 'ok' ? `<div class="g pt-fr">✔ গৃহীত — রিসিট ${esc(r.rn || '')}</div>` : `<div class="rd pt-fr">✖ বাতিল${r.rs ? ' — ' + esc(r.rs) : ''}</div>`}</div>`;
      const F = [['pend', 'অপেক্ষায়'], ['ok', 'গৃহীত'], ['no', 'বাতিল'], ['all', 'সব']];
      return `<div class="card"><div class="row"><b>🤲 অনুদানের অনুরোধ</b><button class="btn s o" onclick="last0();FPAY=undefined;render()">🔄</button></div>
      <small style="color:var(--m)">অভিভাবকের পাঠানো TrxID ও টাকা বিকাশ/নগদ/রকেট অ্যাপে মিলিয়ে তারপর "গ্রহণ" চাপুন — প্রাপ্তি রশিদ নিজে তৈরি হবে, আয়ে যোগ হবে ও অভিভাবকের পোর্টালে দেখাবে।</small>
      ${window.DPERR ? `<p class="em">${esc(window.DPERR)} — Firestore rules আপডেট করেছেন কি?</p>` : ''}
      <div class="pt-fl">${F.map(f => `<button type="button" class="${f[0] == DPF ? 'on' : ''}" onclick="dpFilt('${f[0]}')">${f[1]} <b>${bn(C[f[0]])}</b></button>`).join('')}</div>
      ${shown.map(row).join('') || `<p class="em">${DPF == 'pend' ? 'কোনো নতুন অনুরোধ নেই' : 'কিছু পাওয়া যায়নি'}</p>`}
      ${L.length > shown.length ? `<button class="btn s o" style="width:100%;margin-top:8px" onclick="dpMore()">আরও দেখুন (${bn(L.length - shown.length)}টি বাকি)</button>` : ''}</div>`;
    };
    window.__dpCard = () => ok() ? dpCard() : '';
    window.dpOk = async id => {
      const r = (window.DPAY || []).find(x => x.id == id); if (!r || r.st != 'pending') return;
      if (!canW('fees')) return toast('এই ভূমিকায় পরিবর্তনের অনুমতি নেই');
      if (S.tx.some(t => t.trxid == r.trx)) return toast('এই TrxID-র রিসিট আগেই হয়েছে', 1);
      if (!confirm((r.mt || 'বিকাশ') + ' অ্যাপে TrxID ' + r.trx + ' এবং ' + r.amt + ' টাকা মিলিয়ে দেখেছেন? গ্রহণ করলে প্রাপ্তি রশিদ তৈরি হবে।')) return;
      const no = String(nextNo('in')), dd = today();
      try { await setDoc('tenants/' + TN + '/dpay/' + r._id, { st: 'ok', rn: no, dt: Date.now(), dd }, ['st', 'rn', 'dt', 'dd']) } catch (x) { return toast(msgOf(x), 1) }
      Object.assign(r, { st: 'ok', rn: no, dt: Date.now(), dd });
      feePush({ id: uid(), type: 'in', kind: 'in', cat: r.cat, amt: +r.amt, date: dd, no, who: r.who, addr: r.addr, note: 'অনলাইন ' + (r.mt || 'বিকাশ') + ' — TrxID ' + r.trx + ' · প্রেরক ' + r.from, method: r.mt || 'বিকাশ', fund: FU[0], trxid: r.trx, dsid: r.sid });
      save(); render(); toast('গৃহীত — রিসিট নং ' + no);
      try { SY.ph = {}; await pubSync() } catch (x) { }
    };
    window.dpNo = async id => {
      const r = (window.DPAY || []).find(x => x.id == id); if (!r || r.st != 'pending') return;
      const rs = prompt('বাতিলের কারণ (অভিভাবক দেখতে পাবেন)', 'TrxID বা টাকা মেলেনি'); if (rs === null) return;
      try { await setDoc('tenants/' + TN + '/dpay/' + r._id, { st: 'no', rs: rs.slice(0, 120), dt: Date.now() }, ['st', 'rs', 'dt']) } catch (x) { return toast(msgOf(x), 1) }
      Object.assign(r, { st: 'no', rs: rs.slice(0, 120), dt: Date.now() }); render(); toast('বাতিল করা হয়েছে');
      try { SY.ph = {}; await pubSync() } catch (x) { }
    };
    window.last0 = () => { last = 0 };
    /* অনলাইন ফি নেওয়ার নম্বর (বিকাশ/নগদ/রকেট): অ্যাডমিন যেকোনো সময় বদলাতে পারেন; খালি রাখলে ওই মাধ্যম শিক্ষার্থীর কাছে দেখাবে না */
    window.fpNumSave = async e => {
      e.preventDefault();
      if (!adminLike() || !canW('fees')) { toast('এই ভূমিকায় পরিবর্তনের অনুমতি নেই'); return false }
      const d = Object.fromEntries(new FormData(e.target)), o = {};
      for (const [k, n] of [['bk', 'বিকাশ'], ['ng', 'নগদ'], ['rk', 'রকেট']]) {
        const v = en(String(d[k] || '')).replace(/[\s-]/g, '');
        if (v && !/^\d{10,15}$/.test(v)) { toast(n + ' নম্বর সঠিক নয় (১০–১৫ সংখ্যা)', 1); return false }
        o[k] = v;
      }
      S.info = Object.assign({}, S.info, o); save();
      toast('নম্বর সংরক্ষণ হয়েছে'); render();
      try { SY.ph = {}; await pubSync(); toast('শিক্ষার্থীদের পোর্টালে নতুন নম্বর প্রকাশ হয়েছে') } catch (x) { }
      return false;
    };
    const numCard = () => {
      const v = S.info || {};
      return `<div class="card"><details open><summary><b>⚙️ অনলাইন ফি নেওয়ার নম্বর (বিকাশ · নগদ · রকেট)</b></summary>
      <p class="em" style="text-align:left">এই নম্বরগুলোতে শিক্ষার্থীরা Send Money করে ফি জমা দেবে। যেকোনো সময় বদলাতে পারবেন। যে মাধ্যম দিতে চান না সেটা ফাঁকা রাখুন।</p>
      <form onsubmit="return fpNumSave(event)">${inp('বিকাশ নম্বর', 'bk', `inputmode="tel" placeholder="01XXXXXXXXX" value="${esc(v.bk || '')}"`)}${inp('নগদ নম্বর', 'ng', `inputmode="tel" placeholder="01XXXXXXXXX" value="${esc(v.ng || '')}"`)}${inp('রকেট নম্বর', 'rk', `inputmode="tel" placeholder="01XXXXXXXXX-X" value="${esc(v.rk || '')}"`)}<button class="btn">সংরক্ষণ করুন</button></form></details></div>`;
    };
    window.__fpCard = fpCard; window.__numCard = () => ok() ? numCard() : ''; window.__fpPend = () => ok() && (window.FPAY || window.DPAY) ? pend() : 0;
    window.fpOk = async id => {
      const r = (window.FPAY || []).find(x => x.id == id); if (!r || r.st != 'pending') return;
      if (!canW('fees')) return toast('এই ভূমিকায় পরিবর্তনের অনুমতি নেই');
      const s = S.students.find(x => x.id == r.sid); if (!s) return toast('শিক্ষার্থী পাওয়া যায়নি', 1);
      if (S.tx.some(t => t.trxid == r.trx)) return toast('এই TrxID-র রিসিট আগেই হয়েছে', 1);
      if (!confirm((r.mt || 'বিকাশ') + ' অ্যাপে TrxID ' + r.trx + ' এবং ' + r.amt + ' টাকা মিলিয়ে দেখেছেন? গ্রহণ করলে রিসিট তৈরি হবে।')) return;
      const no = String(nextNo('in'));
      try { await setDoc('tenants/' + TN + '/fpay/' + r._id, { st: 'ok', rn: no, dt: Date.now() }, ['st', 'rn', 'dt']) } catch (x) { return toast(msgOf(x), 1) }
      Object.assign(r, { st: 'ok', rn: no, dt: Date.now() });
      feePush({ id: uid(), type: 'in', kind: 'fee', cat: 'শিক্ষার্থী ফি', amt: +r.amt, date: today(), no, who: s.name, note: 'অনলাইন ' + (r.mt || 'বিকাশ') + ' — TrxID ' + r.trx + ' · প্রেরক ' + r.from, method: r.mt || 'বিকাশ', fund: FU[0], sid: s.id, ftype: 'salary', month: r.mo, trxid: r.trx });
      save(); render(); toast('গৃহীত — রিসিট নং ' + no);
      try { SY.ph = {}; await pubSync() } catch (x) { }
    };
    window.fpNo = async id => {
      const r = (window.FPAY || []).find(x => x.id == id); if (!r || r.st != 'pending') return;
      const rs = prompt('বাতিলের কারণ (শিক্ষার্থী দেখতে পাবে)', 'TrxID বা টাকা মেলেনি'); if (rs === null) return;
      try { await setDoc('tenants/' + TN + '/fpay/' + r._id, { st: 'no', rs: rs.slice(0, 120), dt: Date.now() }, ['st', 'rs', 'dt']) } catch (x) { return toast(msgOf(x), 1) }
      Object.assign(r, { st: 'no', rs: rs.slice(0, 120), dt: Date.now() }); render(); toast('বাতিল করা হয়েছে');
      try { SY.ph = {}; await pubSync() } catch (x) { }
    };
  }
  /* শিক্ষার্থীর পাশের মেনু থেকে "শিক্ষার্থী পোর্টাল" (হোমে "আমার তথ্য" আছে) ও "লগআউট" (সেটিংসে আছে) সরানো */
  { const _R2 = window.render; if (typeof _R2 === 'function') window.render = function () { const r = _R2.apply(this, arguments); try { document.body.classList.toggle('stu-only', !!isStu()); if (isStu()) document.querySelectorAll('#side a').forEach(a => { if (a.getAttribute('href') == '#portal' || /logout\(/.test(a.getAttribute('onclick') || '')) a.remove() }) } catch (e) { } return r }; }
  /* মাদরাসার নাম সবসময় এক লাইনে: জায়গা কম হলে লেখা ছোট হয়ে খাপ খায় */
  /* হোমের মেনু-ঘরগুলো পর্দার বাকি জায়গা ভরে রাখে */
  const sxFill = () => { const q = document.querySelector('body.stu-only.sx-home .sx-q'); if (!q) return; const n = q.children.length, rows = Math.ceil(n / 4); if (!rows) return;
    let top = 0; for (let e = q; e; e = e.offsetParent) top += e.offsetTop;   /* অ্যানিমেশনের সরণ বাদ */
    const z = (+document.documentElement.style.zoom || 1), free = innerHeight / z - top - 10 - (rows - 1) * 8;
    q.style.setProperty('--qh', Math.round(Math.max(80, Math.min(150, free / rows))) + 'px'); };
  { const r3 = window.render; window.render = function () { const r = r3.apply(this, arguments); [0, 300, 1200].forEach(t => setTimeout(sxFill, t)); return r }; }
  addEventListener('resize', sxFill);
  if (window.ResizeObserver) { const ro = new ResizeObserver(() => requestAnimationFrame(sxFill)), m = document.getElementById('main'); if (m) ro.observe(m); }
  window.sxFit = () => { sxFill(); document.querySelectorAll('.sx-top .sx-in').forEach(e => { e.style.fontSize = ''; let f = parseFloat(getComputedStyle(e).fontSize) || 20; while (e.scrollWidth > e.clientWidth + 1 && f > 10) { f -= 1; e.style.fontSize = f + 'px' } }) };
  addEventListener('resize', () => window.sxFit && window.sxFit());
  /* ================= লাইভ সাপোর্ট: শিক্ষার্থী ↔ মাদরাসা ম্যানেজমেন্ট =================
     • অ্যাডমিন "সাপোর্ট" পাতায় নাম/পদবি/মোবাইল যোগ করেন (S.sup) → প্রকাশিত cfg-র সাথে শিক্ষার্থীর কাছে যায়
     • শিক্ষার্থী নম্বরে চাপলে ফোনের ডায়াল প্যাড/এসএমএস খোলে; মেসেজ লিখলে tenants/{t}/smsg/{sid} ডকুমেন্টে জমা হয়
     • ডকুমেন্টে q = শিক্ষার্থীর মেসেজ, r = অ্যাডমিনের রিপ্লাই (দুটো আলাদা ফিল্ড; rules-এ আলাদা অনুমতি) */
  try {
    const i0 = NAV.findIndex(x => x[0] == 'portal');
    if (NAV.every(x => x[0] != 'support')) NAV.splice(i0 < 0 ? NAV.length : i0 + 1, 0, ['support', 'সাপোর্ট', '🎧']);
    if (!SV.includes('support')) SV.push('support');
    const i1 = NAV.findIndex(x => x[0] == 'support');
    if (NAV.every(x => x[0] != 'asup')) NAV.splice(i1 < 0 ? NAV.length : i1 + 1, 0, ['asup', 'অ্যাডমিন সাপোর্ট', '💬']);
  } catch (e) { }
  const smOk = () => !!(TN && CTX && !CTX.demo && !CTX.none);
  const smP = () => 'tenants/' + TN + '/smsg/';
  const smTel = p => en(String(p || '')).replace(/[^\d+]/g, '');
  const smJ = s => { try { const a = JSON.parse(s || '[]'); return Array.isArray(a) ? a.filter(x => x && typeof x.t == 'string' && +x.at > 0) : [] } catch (e) { return [] } };
  const smTm = ms => { const d = new Date(ms); return dt(dkey(ms)) + ' · ' + t12(pad2(d.getHours()) + ':' + pad2(d.getMinutes())) };
  const smMk = (tx, im) => { const o = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 4), t: tx, at: Date.now() }; if (im) o.im = im; return o };
  const smTrim = q => { q = q.slice(-30); while (q.length > 1 && JSON.stringify(q).length > 300000) q.shift(); return q };
  const smImOk = v => typeof v == 'string' && v.length < 90000 && /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(v);
  const smBub = (x, fromStu, right) => `<div class="sm-b ${right ? 'me' : 'ad'}">${smImOk(x.im) ? `<img class="sm-im" src="${x.im}" alt="ছবি" onclick="smZoom(this.src)">` : ''}${x.t ? `<p>${esc(x.t)}</p>` : ''}<small>${fromStu ? 'শিক্ষার্থী' : 'মাদরাসা'} · ${smTm(x.at)}</small></div>`;
  const smMerge = (q, r) => q.map(x => ({ x, st: 1 })).concat(r.map(x => ({ x, st: 0 }))).sort((a, b) => a.x.at - b.x.at);
  const smRead = async path => { try { return await getDoc(path) } catch (e) { if (e && (e.http == 404 || e.fs == 'NOT_FOUND')) return null; throw e } };

  /* ---------- শিক্ষার্থীর দিক ---------- */
  let SM = null, smBusy = 0, smLast = 0;
  const SMK = () => 'ilmora-sm-' + ((spP().s || {}).id || '');
  const smSeen = () => { try { return +localStorage.getItem(SMK()) || 0 } catch (e) { return 0 } };
  const smUn = () => SM ? SM.r.filter(x => x.at > smSeen()).length : 0;
  const smStuTh = () => { if (!SM) return em('⏳', 'লোড হচ্ছে…'); const L = smMerge(SM.q, SM.r); return L.length ? L.map(o => smBub(o.x, o.st, o.st)).join('') : em('💬', 'এখনো কোনো মেসেজ নেই। নিচে লিখে পাঠান।') };
  const smStuShow = () => { const e = document.getElementById('smTh'); if (e) { e.innerHTML = smStuTh(); e.scrollTop = e.scrollHeight } };
  const smLoad = async force => {
    if (!isStu() || !smOk() || smBusy || !navigator.onLine) return;
    const sid = (spP().s || {}).id; if (!sid || !safeId(sid)) return;
    if (!force && Date.now() - smLast < 30000) return;
    smBusy = 1; smLast = Date.now();
    try {
      const d = await smRead(smP() + sid), n = d ? { q: smJ(d.q), r: smJ(d.r) } : { q: [], r: [] };
      const ch = !SM || JSON.stringify(SM) != JSON.stringify(n); SM = n;
      if (ch) { if (page == 'support') smStuShow(); smBadge() }
    } catch (e) { if (page == 'support' && !SM) { const t = document.getElementById('smTh'); if (t) t.innerHTML = em('📵', esc(msgOf(e))) } }
    smBusy = 0;
  };
  window.smReset = () => { SM = null; smLast = 0; window.SMPIC = '' };
  /* ---------- একাধিক সন্তান: সুইচ ---------- */
  window.stuSwitch = () => {
    const ids = (CTX && CTX.sids) || [], sib = (spP().sib || []), cur = CTX.sid;
    mdl('সন্তান বেছে নিন', `<p class="em" style="text-align:left">কার তথ্য দেখতে চান?</p>${ids.map(id => { const x = sib.find(q => q.id == id) || {}; return `<button type="button" class="sx-kid ${id == cur ? 'on' : ''}" onclick="stuPick('${jx(id)}')"><span>${esc(x.name || 'সন্তান')}</span><small>${esc(x.cls || '')}</small>${id == cur ? '<i>✓</i>' : ''}</button>` }).join('')}`, { nopdf: 1 });
  };
  window.stuPick = async sid => {
    document.querySelectorAll('.md').forEach(x => x.remove());
    if (!CTX || CTX.role !== 'student' || !(CTX.sids || []).includes(sid) || sid === CTX.sid) return;
    if (!navigator.onLine) return toast('সন্তান বদলাতে ইন্টারনেট দরকার', 1);
    const old = CTX.sid; toast('লোড হচ্ছে…');
    const set = v => { CTX.sid = v; try { ls.s(asKey(CTX.uid), v) } catch (e) { } ctxSave(); window.FPAY = undefined; window.DPAY = undefined; window.smReset(); arY = null; arI = -1 };
    set(sid);
    try { await stuPull(); if (!S._pj || !S._pj.s) throw new Error('এই সন্তানের তথ্য এখনো প্রকাশ হয়নি — মাদরাসাকে জানান') }
    catch (x) { toast(msgOf(x), 1); set(old); try { await stuPull() } catch (y) { } }
    page = 'dash'; try { history.replaceState(history.state, '', '#dash') } catch (e) { } render(); scrollTo(0, 0);
  };
  window.smRefresh = () => { smLoad(true); toast('হালনাগাদ হচ্ছে…') };
  const smPvH = () => window.SMPIC ? `<div class="sm-pv"><img src="${window.SMPIC}" alt="নির্বাচিত ছবি"><button type="button" class="x" onclick="window.SMPIC='';smPvShow()">✕ ছবি সরান</button></div>` : '';
  const smPvShow = () => { const e = document.getElementById('smPv'); if (e) e.innerHTML = smPvH() };
  window.smZoom = src => { if (smImOk(src)) mdl('📷 ছবি', `<img src="${src}" style="width:100%;border-radius:10px;display:block" alt="ছবি">`, { nopdf: 1 }) };
  /* ছবি → ছোট JPEG (data URL). FileReader দিয়ে পড়া হয়; ফাইল পড়া শেষ না হওয়া পর্যন্ত input খালি করা হয় না */
  const smShrink = (f, done) => {
    const rdr = new FileReader();
    rdr.onerror = () => toast('ছবিটি পড়া যায়নি, আবার চেষ্টা করুন', 1);
    rdr.onload = () => {
      const im = new Image();
      im.onload = () => {
        let out = '';
        for (const mx of [800, 640, 520, 420, 340]) { const k = Math.min(1, mx / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k)); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); for (const q of [.6, .5, .4]) { const d = c.toDataURL('image/jpeg', q); if (d.length <= 70000) { out = d; break } } if (out) break }
        if (!out) return toast('ছবিটি পাঠানোর জন্য অনেক বড়, অন্য ছবি বেছে নিন', 1);
        done(out);
      };
      im.onerror = () => toast('এই ছবিটি খোলা যায়নি — JPG বা PNG ছবি বেছে নিন', 1);
      im.src = String(rdr.result || '');
    };
    rdr.readAsDataURL(f);
  };
  window.smPvShow = smPvShow;
  window.smPick = inp => {
    const f = inp.files && inp.files[0]; if (!f) return;
    if (f.type && !/^image\//.test(f.type)) { inp.value = ''; return toast('শুধু ছবি পাঠানো যায়', 1) }
    smShrink(f, out => { window.SMPIC = out; smPvShow() });
    setTimeout(() => { try { inp.value = '' } catch (e) { } }, 1500);
  };
  let smSending = 0;
  window.smSend = e => {
    e.preventDefault();
    if (smSending) return false;
    const f = e.target, tx = String(f.m.value || '').trim().slice(0, 600), pic = window.SMPIC || ''; if (!tx && !pic) return false;
    if (!smOk()) { toast('ডেমো অবস্থায় মেসেজ পাঠানো যায় না', 1); return false }
    if (!navigator.onLine) { toast('ইন্টারনেট নেই — চালু হলে আবার পাঠান', 1); return false }
    const s = spP().s || {}; if (!s.id || !safeId(s.id)) { toast('আপনার অ্যাকাউন্টের সাথে শিক্ষার্থী যুক্ত নেই', 1); return false }
    const b = f.querySelector('.sm-send'), lb = b.textContent, m = smMk(tx, pic), base = SM && Date.now() - smLast < 120000 ? SM : null;
    smSending = 1; b.disabled = true; b.textContent = '⏳ পাঠানো হচ্ছে…';
    /* সাথে সাথে বাবল দেখানো ও বক্স খালি করা — যেন ট্যাপ কাজ করেছে বোঝা যায় */
    SM = { q: smTrim((SM ? SM.q : []).concat([m])), r: SM ? SM.r : [] }; f.m.value = ''; window.SMPIC = ''; smPvShow(); smStuShow();
    (async () => {
      try {
        let q, r;
        if (base) { q = smTrim(base.q.filter(y => y.id != m.id).concat([m])); r = base.r }
        else { const d = await smRead(smP() + s.id); q = smTrim((d ? smJ(d.q) : []).concat([m])); r = d ? smJ(d.r) : [] }
        await setDoc(smP() + s.id, { sid: s.id, nm: String(s.name || '').slice(0, 100), cls: String(s.cls || '').slice(0, 60), q: JSON.stringify(q), lq: Date.now(), st: 'new' }, ['sid', 'nm', 'cls', 'q', 'lq', 'st']);
        SM = { q, r }; smLast = Date.now(); smStuShow(); toast('মেসেজ পাঠানো হয়েছে — মাদরাসা উত্তর দিলে এখানে দেখতে পাবেন');
      } catch (x) {
        if (SM) SM = { q: SM.q.filter(y => y.id != m.id), r: SM.r }; smStuShow();
        const t = document.querySelector('.sm-f textarea'); if (t && !t.value) t.value = tx; if (pic && !window.SMPIC) { window.SMPIC = pic; smPvShow() }
        toast(msgOf(x) + (/PERMISSION/i.test(String(x && (x.fs || x.message))) ? ' — Firestore rules আপডেট করেছেন কি?' : ''), 1);
      }
      smSending = 0; const b2 = document.querySelector('.sm-f .sm-send') || b; b2.disabled = false; b2.textContent = lb;
    })();
    return false;
  };
  SPG.support = () => {
    const C = (Array.isArray(S.sup) ? S.sup : []).filter(c => c && c.ph);
    smLoad(Date.now() - smLast > 8000);
    setTimeout(() => { try { if (page == 'support' && SM && SM.r.length) { localStorage.setItem(SMK(), String(Math.max(...SM.r.map(x => x.at)))); smBadge() } } catch (e) { } }, 1800);
    const h = `<div class="sx-hero sx-sm"><div class="sx-pr"><div class="sx-av">🎧</div><div class="sx-pn"><b>লাইভ সাপোর্ট</b><small>যেকোনো বিষয় জানতে সরাসরি কল করুন অথবা মেসেজ পাঠান</small></div></div></div>
    <h3 class="sx-h"><span>📞 সরাসরি যোগাযোগ</span></h3>
    <div class="sx-c">${C.length ? C.map(c => { const t = smTel(c.ph); return `<div class="sm-ct"><a class="sm-who" href="tel:${t}"><b>${esc(c.n)}</b>${c.d ? `<small>${esc(c.d)}</small>` : ''}<span class="sm-ph">${esc(c.ph)}</span></a><div class="sm-ac"><a class="sm-call" href="tel:${t}" aria-label="${esc(c.n)}-কে কল করুন">📞<span>কল</span></a><a class="sm-sms" href="sms:${t}" aria-label="${esc(c.n)}-কে এসএমএস করুন">✉️<span>এসএমএস</span></a></div></div>` }).join('') + '<small class="sm-hint">নম্বরে চাপলে ফোনের ডায়াল প্যাড খুলবে</small>' : em('📵', 'মাদরাসা এখনো কোনো নম্বর যোগ করেনি। নিচে মেসেজ লিখে জানান।')}</div>
    <h3 class="sx-h"><span>💬 মেসেজ পাঠান</span><button type="button" class="sx-ln" onclick="smRefresh()">🔄 হালনাগাদ</button></h3>
    <div class="sx-c"><div id="smTh" class="sm-th">${smStuTh()}</div>
    <form onsubmit="return smSend(event)" class="sm-f"><textarea name="m" rows="3" maxlength="600" placeholder="আপনার প্রশ্ন বা বিষয় লিখুন…"></textarea><label class="btn s o sm-pic">📷 ছবি যোগ করুন<input type="file" accept="image/*" hidden onchange="smPick(this)"></label><div id="smPv">${smPvH()}</div><button class="btn sm-send" onmousedown="event.preventDefault()">📨 মেসেজ পাঠান</button></form>
    <small class="sm-hint">মাদরাসার ম্যানেজমেন্ট আপনার মেসেজ দেখে এখানেই উত্তর দেবে। জরুরি হলে উপরের নম্বরে কল করুন।</small></div>`;
    return `<div class="sx" data-keep="1" style="zoom:${ST[gi()]}">${h}</div>`;
  };

  /* ---------- অ্যাডমিনের দিক ---------- */
  let AM, amBusy = 0, amLast = 0, amN = -1;
  const amOk = () => { try { return adminLike() && smOk() } catch (e) { return false } };
  const amUn = d => d.st == 'new' ? Math.max(1, smJ(d.q).filter(x => x.at > (+d.lr || 0)).length) : 0;
  const amPend = () => (AM || []).reduce((n, d) => n + amUn(d), 0);
  const amLoad = async force => {
    if (amBusy || !amOk() || !navigator.onLine || (!force && Date.now() - amLast < 20000)) return;
    amBusy = 1; amLast = Date.now(); const had = AM !== undefined, n0 = amPend();
    try { AM = (await listDocs('tenants/' + TN + '/smsg')).map(x => Object.assign(x, { sid: x.sid || x._id })); window.AMERR = '' } catch (e) { window.AMERR = msgOf(e) }
    amBusy = 0;
    if (had && amPend() > n0) toast('🔔 নতুন সাপোর্ট মেসেজ এসেছে');
    if (page == 'support' && !document.querySelector('#main textarea:focus') && ![...document.querySelectorAll('#main textarea')].some(t => t.value) && !Object.keys(window.AMPIC || {}).length) render(); else smBadge();
  };
  window.amRefresh = () => { window.AMERR = ''; amLoad(true) };
  window.supAdd = e => {
    e.preventDefault(); const f = e.target, n = String(f.n.value || '').trim().slice(0, 60), d = String(f.d.value || '').trim().slice(0, 60), ph = en(String(f.ph.value || '')).trim().slice(0, 20);
    if (!n) { toast('নাম লিখুন', 1); return false }
    if (!/^\+?\d{6,15}$/.test(smTel(ph))) { toast('মোবাইল নম্বর সঠিক নয় (যেমন 01712345678)', 1); return false }
    S.sup = Array.isArray(S.sup) ? S.sup : []; if (S.sup.length >= 20) { toast('সর্বোচ্চ ২০টি নম্বর যোগ করা যায়', 1); return false }
    S.sup.push({ id: uid(), n, d, ph }); save(); render(); toast('নম্বর যোগ হয়েছে — শিক্ষার্থীরা এখন দেখতে পাবে'); return false;
  };
  window.supEd = id => {
    const c = (S.sup || []).find(x => x.id == id); if (!c) return;
    mdl('✎ সাপোর্ট নম্বর সম্পাদনা', `<form onsubmit="return supSave(event,'${jx(id)}')">${inp('নাম', 'n', `required maxlength="60" value="${esc(c.n)}"`)}${inp('পদবি / পরিচয়', 'd', `maxlength="60" value="${esc(c.d || '')}"`)}${inp('মোবাইল নম্বর', 'ph', `required inputmode="tel" value="${esc(c.ph)}"`)}<button class="btn">সংরক্ষণ করুন</button></form>`, { nopdf: 1 });
  };
  window.supSave = (e, id) => {
    e.preventDefault(); const f = e.target, c = (S.sup || []).find(x => x.id == id); if (!c) return false;
    const n = String(f.n.value || '').trim().slice(0, 60), ph = en(String(f.ph.value || '')).trim().slice(0, 20);
    if (!n) { toast('নাম লিখুন', 1); return false }
    if (!/^\+?\d{6,15}$/.test(smTel(ph))) { toast('মোবাইল নম্বর সঠিক নয়', 1); return false }
    c.n = n; c.d = String(f.d.value || '').trim().slice(0, 60); c.ph = ph; save();
    document.querySelectorAll('.md').forEach(x => x.remove()); render(); toast('সংরক্ষিত'); return false;
  };
  window.AMPIC = window.AMPIC || {};
  const amPvH = sid => window.AMPIC[sid] ? `<div class="sm-pv"><img src="${window.AMPIC[sid]}" alt="নির্বাচিত ছবি"><button type="button" class="x" onclick="amNoPic('${jx(sid)}')">✕ ছবি সরান</button></div>` : '';
  const amPvShow = sid => { const e = document.getElementById('amPv_' + sid); if (e) e.innerHTML = amPvH(sid) };
  window.amNoPic = sid => { delete window.AMPIC[sid]; amPvShow(sid) };
  window.amPick = (inp, sid) => {
    const f = inp.files && inp.files[0]; if (!f) return;
    if (f.type && !/^image\//.test(f.type)) { inp.value = ''; return toast('শুধু ছবি পাঠানো যায়', 1) }
    smShrink(f, out => { window.AMPIC[sid] = out; amPvShow(sid) });
    setTimeout(() => { try { inp.value = '' } catch (e) { } }, 1500);
  };
  const amForm = (sid, rows, cls) => `<form onsubmit="return amReply(event,'${jx(sid)}')" class="sm-f"><textarea name="m" rows="${rows}" maxlength="600" placeholder="রিপ্লাই লিখুন…"></textarea><label class="btn s o sm-pic">📷 ছবি যোগ করুন<input type="file" accept="image/*" hidden onchange="amPick(this,'${jx(sid)}')"></label><div id="amPv_${esc(sid)}">${amPvH(sid)}</div><button class="btn ${cls} sm-send">↩ রিপ্লাই পাঠান</button></form>`;
  window.amReply = (e, sid) => {
    e.preventDefault(); const f = e.target, tx = String(f.m.value || '').trim().slice(0, 600), pic = window.AMPIC[sid] || ''; if (!tx && !pic) { toast('রিপ্লাই লিখুন অথবা ছবি যোগ করুন', 1); return false }
    if (!navigator.onLine) { toast('ইন্টারনেট নেই', 1); return false }
    const b = f.querySelector('.sm-send'), lb0 = b.textContent; b.disabled = true; b.textContent = '⏳ পাঠানো হচ্ছে…';
    (async () => {
      try {
        const cur = await smRead(smP() + sid), r = smTrim((cur ? smJ(cur.r) : []).concat([smMk(tx, pic)])), more = cur && (+cur.lq || 0) > (+((AM || []).find(x => x._id == sid) || {}).lq || 0);
        await setDoc(smP() + sid, { r: JSON.stringify(r), lr: Date.now(), st: more ? 'new' : 'done' }, ['r', 'lr', 'st']);
        delete window.AMPIC[sid];
        toast('রিপ্লাই পাঠানো হয়েছে'); document.querySelectorAll('.md').forEach(x => x.remove()); amLast = 0; AM = (AM || []).filter(x => x._id != sid); await amLoad(true); if (page == 'support') render();
      } catch (x) { toast(msgOf(x) + (/PERMISSION/i.test(String(x && (x.fs || x.message))) ? ' — Firestore rules আপডেট করে Publish করেছেন কি?' : ''), 1) }
      b.disabled = false; b.textContent = lb0;
    })();
    return false;
  };
  window.amDel = async (sid, b) => {
    if (!b.dataset.s) { b.dataset.s = 1; b.textContent = 'নিশ্চিত?'; setTimeout(() => { b.dataset.s = ''; b.textContent = '🗑 মুছুন' }, 3000); return }
    try { await delDoc(smP() + sid); AM = (AM || []).filter(x => x._id != sid); render(); toast('কথোপকথন মুছে ফেলা হয়েছে') } catch (x) { toast(msgOf(x), 1) }
  };
  PG.support = () => {
    const C = Array.isArray(S.sup) ? S.sup : [];
    const num = `<div class="card"><b>📞 সাপোর্ট নম্বর</b><p class="em" style="text-align:left">এখানে যোগ করা শিক্ষক/দায়িত্বশীলের নাম ও মোবাইল নম্বর শিক্ষার্থীদের "লাইভ সাপোর্ট" পাতায় নিজে থেকে দেখাবে। নম্বরে চাপলে তাদের ফোনের ডায়াল প্যাড খুলবে।</p>
    <details ${C.length ? '' : 'open'}><summary>＋ নতুন নম্বর যোগ করুন</summary><form onsubmit="return supAdd(event)">${inp('নাম', 'n', 'required maxlength="60" placeholder="যেমন: মুফতি আলমগীর হোসেন"')}${inp('পদবি / পরিচয় (ঐচ্ছিক)', 'd', 'maxlength="60" placeholder="যেমন: মোহতামিম"')}${inp('মোবাইল নম্বর', 'ph', 'required inputmode="tel" placeholder="01XXXXXXXXX"')}<button class="btn">যোগ করুন</button></form></details>
    ${C.map(c => `<div class="row"><div><b>${esc(c.n)}</b>${c.d ? `<small>${esc(c.d)}</small>` : ''}<small>📱 ${esc(c.ph)}</small></div><span><button class="btn s o" onclick="supEd('${jx(c.id)}')">✎</button> <button class="x" onclick="del('sup','${jx(c.id)}',this)">মুছুন</button></span></div>`).join('') || '<p class="em">এখনো কোনো নম্বর যোগ করা হয়নি</p>'}</div>`;
    let msg;
    if (!amOk()) msg = `<div class="card"><b>💬 শিক্ষার্থীদের মেসেজ</b><p class="em">মেসেজ দেখতে ইন্টারনেট ও অনলাইন লগইন দরকার।</p></div>`;
    else if (AM === undefined) { if (!window.AMERR) amLoad(true); msg = `<div class="card"><b>💬 শিক্ষার্থীদের মেসেজ</b><p class="em">${window.AMERR ? esc(window.AMERR) + ' — Firestore rules আপডেট করেছেন কি?' : 'লোড হচ্ছে…'}</p></div>` }
    else {
      const L = AM.slice().sort((a, b) => (a.st == 'new' ? 0 : 1) - (b.st == 'new' ? 0 : 1) || (+b.lq || 0) - (+a.lq || 0));
      msg = `<div class="card"><div class="row"><b>💬 শিক্ষার্থীদের মেসেজ (${bn(amPend())}টি নতুন)</b><button class="btn s o" onclick="amRefresh()" aria-label="হালনাগাদ">🔄</button></div>${window.AMERR ? `<p class="em">${esc(window.AMERR)}</p>` : ''}
      ${L.map(d => { const th = smMerge(smJ(d.q), smJ(d.r)), sid = String(d._id); return `<details class="sm-ad" ${d.st == 'new' ? 'open' : ''}><summary><b>${esc(d.nm || 'শিক্ষার্থী')}</b> <small>${esc(d.cls || '')}</small> ${d.st == 'new' ? '<span class="rd">● নতুন</span>' : '<span class="g">✔ উত্তর দেওয়া হয়েছে</span>'}</summary>
        <div class="sm-th">${th.map(o => smBub(o.x, o.st, !o.st)).join('')}</div>
        ${amForm(sid, 2, 's')}
        <button class="x" onclick="amDel('${jx(sid)}',this)">🗑 মুছুন</button></details>` }).join('') || '<p class="em">এখনো কোনো মেসেজ আসেনি</p>'}</div>`;
    }
    return num + msg;
  };


  /* ================= অ্যাডমিন সাপোর্ট: মাদরাসা অ্যাকাউন্টধারী → ইলমোরা অ্যাডমিন (অ্যাপ নির্মাতা) =================
     • হোয়াটসঅ্যাপ নম্বর, মেসেঞ্জার লিংক ও জিমেইল ঠিকানা এখানে একবারই বদলাতে হবে */
  const ASUP = { wa: '01989923281', ms: 'https://www.facebook.com/hMdMamunur.rashi', gm: 'Ilmoraapp2026@gmail.com' };
  const asupWa = () => { let d = String(ASUP.wa).replace(/\D/g, ''); if (d.startsWith('0')) d = '88' + d; return 'https://wa.me/' + d };
  window.asupCopy = async (k, b) => {
    const t = k == 'wa' ? ASUP.wa : ASUP.gm;
    try { await navigator.clipboard.writeText(t); toast(k == 'wa' ? 'হোয়াটসঅ্যাপ নম্বর কপি হয়েছে' : 'জিমেইল ঠিকানা কপি হয়েছে') }
    catch (e) {
      try { const ta = document.createElement('textarea'); ta.value = t; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); toast('কপি হয়েছে') }
      catch (x) { toast('কপি করা যায়নি', 1) }
    }
  };
  PG.asup = () => {
    const ar = '<svg class="as-ar" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>';
    const cp = k => `<button type="button" class="as-cp" onclick="asupCopy('${k}',this)" aria-label="কপি করুন"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15V6.500A2.500 2.500 0 017.500 4H15"/></svg></button>`;
    const wa = '<span class="as-ic as-wa"><svg viewBox="0 0 24 24" width="30" height="30" fill="#fff"><path d="M12.040 2a9.900 9.900 0 00-8.440 15.100L2 22l5.050-1.320A9.900 9.900 0 1012.040 2zm0 1.800a8.100 8.100 0 11-4.130 15.070l-.3-.18-3 .78.80-2.920-.2-.31A8.100 8.100 0 0112.040 3.800zM8.700 7.600c-.2 0-.5.07-.75.35-.26.280-1 1-1 2.400s1.020 2.780 1.160 2.970c.14.200 2 3.200 4.950 4.350 2.450.96 2.950.77 3.480.72.530-.05 1.710-.7 1.950-1.370.24-.68.24-1.260.17-1.380-.07-.12-.26-.2-.55-.34-.28-.15-1.700-.84-1.960-.93-.26-.1-.45-.15-.64.14-.2.280-.74.93-.9 1.120-.17.200-.33.220-.62.080-.28-.15-1.200-.44-2.280-1.400-.85-.76-1.420-1.700-1.580-1.980-.17-.28-.02-.44.12-.58.13-.13.28-.33.43-.5.14-.17.2-.28.28-.47.1-.2.050-.36-.02-.5-.07-.15-.64-1.560-.88-2.130-.23-.56-.47-.48-.64-.49z"/></svg></span>';
    const ms = '<span class="as-ic as-ms"><svg viewBox="0 0 24 24" width="30" height="30"><path fill="#fff" d="M12 2C6.480 2 2 6.150 2 11.260c0 2.900 1.440 5.480 3.700 7.170V22l3.400-1.870c.9.250 1.870.39 2.900.39 5.520 0 10-4.150 10-9.260S17.520 2 12 2z"/><path fill="#7c3aed" d="M5.900 14.100l3.700-5.870a1.500 1.500 0 012.170-.4l2.950 2.210a.6.6 0 00.72 0l3.980-3.020c.53-.4 1.220.24.870.8l-3.700 5.870a1.500 1.500 0 01-2.170.4l-2.950-2.210a.6.6 0 00-.72 0l-3.980 3.020c-.53.400-1.220-.24-.87-.8z"/></svg></span>';
    const gm = '<span class="as-ic as-gm"><svg viewBox="0 0 24 24" width="30" height="30"><path fill="#4285f4" d="M2 6.500v11A1.500 1.500 0 003.500 19H6.500V10.300L2 6.500z" opacity=".0"/><path fill="#ea4335" d="M3 5.500l9 6.600 9-6.600v-.3A1.700 1.700 0 0019.300 4H4.700A1.700 1.700 0 003 5.700z"/><path fill="#4285f4" d="M3 7v10.300c0 .9.700 1.700 1.700 1.700H7V9.700z"/><path fill="#34a853" d="M21 7v10.300c0 .9-.7 1.700-1.700 1.700H17V9.700z"/><path fill="#fbbc04" d="M17 9.700V19h2.300c.9 0 1.700-.7 1.700-1.700V7z" opacity=".0"/></svg></span>';
    return `<div class="card as-card"><details class="as-d" open>
      <summary class="as-h"><span class="as-hi">💬</span><b>অ্যাডমিন সাপোর্ট</b><svg class="as-cv" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></summary>
      <p class="as-p">কোনো সমস্যা বা প্রশ্ন থাকলে নিচের যেকোনো একটিতে সরাসরি মেসেজ করুন।</p>
      <div class="as-r"><a class="as-i" href="${esc(asupWa())}" target="_blank" rel="noopener">${wa}<span class="as-t"><b>হোয়াটসঅ্যাপ</b><small dir="ltr">${esc(ASUP.wa)}</small></span>${ar}</a>${cp('wa')}</div>
      <div class="as-r"><a class="as-i" href="${esc(ASUP.ms)}" target="_blank" rel="noopener">${ms}<span class="as-t"><b>মেসেঞ্জার</b><small>সরাসরি মেসেজ করুন</small></span>${ar}</a></div>
      <div class="as-r"><a class="as-i" href="mailto:${esc(ASUP.gm)}">${gm}<span class="as-t"><b>জিমেইল</b><small dir="ltr" class="as-em">${esc(ASUP.gm)}</small></span>${ar}</a>${cp('gm')}</div>
    </details></div>`;
  };


  /* ---------- 🔔 নোটিফিকেশন বার: শিক্ষার্থীর সাপোর্ট মেসেজের তালিকা ও দ্রুত রিপ্লাই ---------- */
  window.amPanel = async () => {
    document.querySelectorAll('.md').forEach(x => x.remove());
    if (!amOk()) return mdl('🔔 নোটিফিকেশন', `<p class="em">সাপোর্ট মেসেজ দেখতে ইন্টারনেট ও অনলাইন লগইন দরকার।</p>`, { nopdf: 1 });
    await amLoad(true);
    const L = (AM || []).filter(d => d.st == 'new').sort((a, b) => (+b.lq || 0) - (+a.lq || 0));
    const body = L.length ? L.map(d => { const q = smJ(d.q), last = q[q.length - 1], n = amUn(d); return `<button type="button" class="sm-it" onclick="amOpen('${jx(String(d._id))}')"><span class="sm-av">${esc((d.nm || '?').trim()[0] || '?')}</span><span class="sm-tx"><b>${esc(d.nm || 'শিক্ষার্থী')} <small>${esc(d.cls || '')}</small></b><small>${esc(last ? last.t.slice(0, 70) : '')}</small><small>${last ? smTm(last.at) : ''}</small></span><b class="sm-nb sm-ik">${n > 9 ? '৯+' : bn(n)}</b></button>` }).join('')
      : '<p class="em">🎉 কোনো নতুন সাপোর্ট মেসেজ নেই</p>';
    mdl('🔔 নোটিফিকেশন — সাপোর্ট মেসেজ', `<div class="sm-pl">${body}</div><button class="btn s o" style="margin-top:10px" onclick="document.querySelectorAll('.md').forEach(x=>x.remove());nav('support')">🎧 সাপোর্ট পাতায় যান</button>`, { nopdf: 1 });
  };
  window.amOpen = sid => {
    const d = (AM || []).find(x => String(x._id) == sid); if (!d) return amPanel();
    document.querySelectorAll('.md').forEach(x => x.remove());
    const th = smMerge(smJ(d.q), smJ(d.r));
    mdl('💬 ' + (d.nm || 'শিক্ষার্থী') + (d.cls ? ' · ' + d.cls : ''), `<div class="sm-th">${th.map(o => smBub(o.x, o.st, !o.st)).join('')}</div>
      ${amForm(sid, 3, '')}
      <button class="btn s o" style="margin-top:8px" onclick="amPanel()">← নোটিফিকেশন তালিকা</button>`, { nopdf: 1 });
    setTimeout(() => { const e = document.querySelector('.md .sm-th'); if (e) e.scrollTop = e.scrollHeight }, 50);
  };

  /* ---------- লাল বৃত্ত (নতুন মেসেজ/রিপ্লাই) ও শিক্ষার্থীর শিরোনাম ---------- */
  const smBadge = () => {
    document.querySelectorAll('.sm-nb:not(.sm-ik)').forEach(e => e.remove());
    try { const bl = document.querySelector('.top .bell'); if (bl && !isStu() && adminLike()) { bl.onclick = () => amPanel(); bl.setAttribute('aria-label', 'নোটিফিকেশন'); bl.classList.remove('dot') } } catch (e) { }
    let n = 0; try { n = isStu() ? smUn() : (amOk() ? amPend() : 0) } catch (e) { }
    if (!n) return;
    const b = `<b class="sm-nb" aria-label="${n}টি নতুন">${n > 9 ? '৯+' : bn(n)}</b>`;
    if (isStu()) { const t = document.querySelector('.sx-q button[onclick="nav(\'support\')"]'); if (t) t.insertAdjacentHTML('beforeend', b.replace('sm-nb', 'sm-nb sm-tb')) }
    const a = document.querySelector('#side a[href="#support"]'); if (a) a.insertAdjacentHTML('beforeend', b);
    const bl = document.querySelector('.top .bell'); if (bl && !isStu() && adminLike()) bl.insertAdjacentHTML('beforeend', b.replace('sm-nb', 'sm-nb sm-bb'));
  };
  { const _R4 = window.render; if (typeof _R4 === 'function') window.render = function () { const r = _R4.apply(this, arguments); try {
    if (isStu()) { if (page == 'support') { const t = document.getElementById('ttl'); if (t) t.textContent = S.inst || 'লাইভ সাপোর্ট'; const a = document.querySelector('#side a[href="#support"]'); if (a && a.lastChild) a.lastChild.textContent = 'লাইভ সাপোর্ট' } else if (smOk()) smLoad() }
    else if (amOk() && page != 'support') amLoad();
    const a = document.querySelector('#side a[href="#support"]'); if (a && isStu() && a.lastChild) a.lastChild.textContent = 'লাইভ সাপোর্ট';
    smBadge() } catch (e) { } return r } }
  setInterval(() => { if (document.hidden) return; if (isStu() && smOk()) smLoad(page == 'support'); else if (amOk()) amLoad(page == 'support') }, 45000);
  /* রেন্ডার হলেও (সিঙ্ক/পোলিং) সাপোর্টে লেখা মেসেজ ও কার্সর যেন না হারায় */
  { const _R5 = window.render; if (typeof _R5 === 'function') window.render = function () {
    let d = null; try { const t = document.querySelector('.sm-f textarea'); if (t && page == 'support' && (t.value || document.activeElement === t)) d = { v: t.value, f: document.activeElement === t, s: t.selectionStart, e: t.selectionEnd } } catch (e) { }
    const r = _R5.apply(this, arguments);
    try { if (d) { const t = document.querySelector('.sm-f textarea'); if (t) { t.value = d.v; if (d.f) { t.focus(); t.setSelectionRange(d.s, d.e) } } } } catch (e) { }
    return r } }
})();

/* ================= পাসওয়ার্ড দেখান/লুকান: সব পাসওয়ার্ড ঘরের পাশে 👁 বাটন (নতুন ঘর যোগ হলেও নিজে থেকে বসবে) ================= */
(function () {
  const EYE = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  const OFF = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.94 17.94A10.9 10.9 0 0 1 12 19C5 19 1 12 1 12a19.8 19.8 0 0 1 5.06-5.94M9.9 4.24A10.4 10.4 0 0 1 12 4c7 0 11 8 11 8a19.9 19.9 0 0 1-3.17 4.19M1 1l22 22"/></svg>';
  const wrap = i => {
    if (!i || i.dataset.pwEye || i.type !== 'password') return;
    i.dataset.pwEye = '1';
    const w = document.createElement('span'); w.className = 'pw-w';
    i.parentNode.insertBefore(w, i); w.appendChild(i);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'pw-e'; b.tabIndex = -1;
    b.setAttribute('aria-label', 'পাসওয়ার্ড দেখান'); b.innerHTML = EYE;
    b.addEventListener('click', ev => {
      ev.preventDefault(); ev.stopPropagation();
      const show = i.type === 'password'; i.type = show ? 'text' : 'password';
      b.innerHTML = show ? OFF : EYE; b.setAttribute('aria-label', show ? 'পাসওয়ার্ড লুকান' : 'পাসওয়ার্ড দেখান');
      i.focus({ preventScroll: true }); try { const n = i.value.length; i.setSelectionRange(n, n) } catch (e) { }
    });
    w.appendChild(b);
  };
  const scan = root => { try { (root || document).querySelectorAll('input[type="password"]:not([data-pw-eye])').forEach(wrap) } catch (e) { } };
  let tm = 0;
  const mo = new MutationObserver(() => { clearTimeout(tm); tm = setTimeout(() => scan(), 60) });
  const start = () => { scan(); mo.observe(document.body, { childList: true, subtree: true }) };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();


/* ===== রশিদ স্ক্রিনের মাপে ঠিক বসানো + লম্বা লেখা ছোট করে নিজের ঘরে রাখা ===== */
(function () {
  const fitText = root => {
    try {
      root.querySelectorAll('.dz-e,.dz-dtb td,.dz-st td,.dz-tb td').forEach(el => {
        if (el.dataset.fx) return;
        const nw = getComputedStyle(el).whiteSpace === 'nowrap' || el.tagName === 'TD';
        if (!nw) return;
        let fs = parseFloat(getComputedStyle(el).fontSize) || 15, n = 0;
        while (el.scrollWidth > el.clientWidth + 1 && fs > 8 && n++ < 40) { fs -= .5; el.style.fontSize = fs + 'px' }
        if (n) el.dataset.fx = 1;
      });
    } catch (e) { }
  };
  window.rcFitText = fitText;
  const fitBox = w => {
    try {
      const d = w.querySelector('.dz,.rc'); if (!d || !w.offsetParent) return;
      fitText(d);
      w.style.setProperty('--fit', '1');
      const cw = w.getBoundingClientRect().width; if (!cw) return;
      let f = 1;
      for (let i = 0; i < 4; i++) {
        const dw = d.getBoundingClientRect().width; if (!dw) break;
        const r = cw / dw; if (Math.abs(r - 1) < .005) break;
        f = Math.max(.15, Math.min(2, f * r)); w.style.setProperty('--fit', f.toFixed(4));
      }
      if (f > 1) w.style.setProperty('--fit', '1');
    } catch (e) { }
  };
  let raf = 0;
  const run = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { document.querySelectorAll('.rcw').forEach(fitBox); setTimeout(() => document.querySelectorAll('.rcw').forEach(fitBox), 350) }) };
  new MutationObserver(m => { if (m.some(x => x.addedNodes.length && [...x.addedNodes].some(n => n.nodeType == 1 && (n.matches('.rcw,.dz,.rc') || n.querySelector('.rcw,.dz,.rc'))))) run() }).observe(document.body, { childList: true, subtree: true });
  addEventListener('resize', run); addEventListener('orientationchange', run);
  run();
})();
