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
    for (let i = 1; i <= 12; i++) { const k = y + '-' + String(i).padStart(2, '0'); if (k >= m) break; if ((ad[k] || 0) < f) return k }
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
  const rcRows = L => {
    const R = Array.from({ length: 7 }, () => ({ d: [], a: 0, u: 0 }));
    L.forEach(t => {
      const ft = t.ftype || 'salary', key = String((t.cat || '') + ' ' + (t.note || '') + ' ' + (t.exName || '')); let i, d = '';
      if (ft === 'salary') { i = 0; d = t.month ? mn(t.month) : '' }
      else if (ft === 'exam') { i = 2; d = t.tm ? 'ফি ' + TRL[t.tm - 1] : (t.exName || '') }
      else if (/খোরাকি|খাবার/.test(key)) { i = 1; d = t.month ? mn(t.month) : '' }
      else if (/ফরম/.test(key)) i = 3;
      else if (/ভর্তি/.test(key)) i = 4;
      else if (/আবাসন|হোস্টেল|থাকা/.test(key)) i = 5;
      else { i = 6; d = t.note || t.cat || '' }
      R[i].a += +t.amt || 0; R[i].u = 1; if (d && !R[i].d.includes(d)) R[i].d.push(d);
    });
    return R;
  };
  const rcZoom = I => (+((I || S.info || {}).rcFs) || 100) / 100;
  const rcAl = I => (I || S.info || {}).rcAlign || 'left';
  window.rcptHtml = (L, s) => {
    s = s || {}; const I = S.info || {}, t0 = L[0] || {}, R = rcRows(L), tot = L.reduce((a, t) => a + (+t.amt || 0), 0), al = rcAl(I);
    const meth = [...new Set(L.map(t => t.method).filter(Boolean))].join(', '), trx = (L.find(t => t.trxid) || {}).trxid, dept = s.dept || s.div || '';
    const lab = (i, r) => i == 0 || i == 1 ? (r.d.length ? r.d.join(', ') + ' ' : '') + RCL[i] : i == 2 ? (r.d.length ? 'পরীক্ষার ফি — ' + r.d.join(', ') : RCL[2]) : i == 6 ? (r.d.length ? 'বিবিধ — ' + r.d.join(', ') : 'বিবিধ') : RCL[i];
    return `<div class="rc" style="zoom:${rcZoom(I)}"><div class="rc-in"><div class="rc-hd">${I.logo ? `<img src="${esc(I.logo)}" alt="">` : ''}<div>${I.ar ? `<div class="rc-ar" dir="rtl">${esc(I.ar)}</div>` : ''}<h1>${esc(S.inst || '')}</h1>${I.addr ? `<p>${esc(I.addr)}</p>` : ''}${I.ph ? `<p>মোবা: ${esc(I.ph)}</p>` : ''}</div></div>
    <div class="rc-pill"><span>বেতন আদায়ের রশিদ</span></div>
    <div class="rc-mt"><div>রিসিট নং: <b>${esc(String(t0.no || '—'))}</b></div><div>তারিখ: <b>${t0.date ? dt(t0.date) : '—'}</b></div></div>
    <div class="rc-f" style="text-align:${al}"><div><i>নাম :</i><b>${esc(s.name || t0.who || '')}</b></div>${dept ? `<div style="max-width:42%"><i>বিভাগ :</i><b>${esc(dept)}</b></div>` : ''}</div>
    <div class="rc-f" style="text-align:${al}"><div><i>দাখেলা/রোল নং :</i><b>${esc([s.sno, s.roll].filter(Boolean).join(' / '))}</b></div><div style="max-width:42%"><i>শ্রেণী :</i><b>${esc(s.cls || '')}</b></div></div>
    <table class="rc-t"><thead><tr><th>ক্র: নং</th><th>বিবরণ</th><th>টাকা</th></tr></thead><tbody>${R.map((r, i) => `<tr><td>${bn(String(i + 1).padStart(2, '0'))}</td><td class="${r.u ? '' : 'rc-e'}" style="text-align:${al}"><span class="rc-star">★</span>${esc(lab(i, r))}</td><td>${r.u ? tk(r.a) : ''}</td></tr>`).join('')}</tbody>
    <tfoot><tr><td colspan="2" style="text-align:left">সর্বমোট টাকার পরিমাণ:</td><td>${tk(tot)}</td></tr><tr><td colspan="3" style="text-align:left;font-weight:600">কথায় : ${takaW(tot)} টাকা মাত্র।</td></tr></tfoot></table>
    <div class="rc-nt">বি: দ্র: প্রতি ইংরেজি চলতি মাসের ১০ তারিখের মধ্যে বেতন পরিশোধ করিতে হইবে।</div>
    <div class="rc-sg"><div>মুহতামিমের স্বাক্ষর</div><div>আদায়কারীর স্বাক্ষর</div></div>
    ${meth || trx ? `<p class="rc-ft">${meth ? 'পরিশোধের মাধ্যম: ' + esc(meth) : ''}${trx ? ' · TrxID: ' + esc(trx) : ''}</p>` : ''}</div></div>`;
  };
  const rcShareOrPdf = async (html, title, fn) => {
    const d = document.createElement('div'); d.style.cssText = 'position:absolute;left:-12000px;top:0;width:720px;background:#fff;color:#1b2a4a'; d.innerHTML = html; document.body.appendChild(d); d.querySelectorAll('.dr').forEach(x => x.style.setProperty('--z', '1'));
    try {
      if (navigator.share && navigator.canShare && window.h2c) {
        try {
          const el = d.querySelector('.rc,.dr') || d;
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
  window.rcptShow = (L, s) => {
    if (!L || !L.length) return toast('রিসিটের তথ্য পাওয়া যায়নি', 1);
    window.__rcL = L; window.__rcS = s || {};
    mdl('🧾 রিসিট', `<div class="rcw">${rcptHtml(L, s)}</div><div class="rc-ac"><button type="button" class="btn" onclick="rcptPdf()">⬇ ডাউনলোড / শেয়ার</button></div>`, { nopdf: 1 });
  };
  window.rcptNo = (no, date, sid) => { const s = (S.students || []).find(x => x.id == sid) || {}; rcptShow((S.tx || []).filter(t => t.kind == 'fee' && t.sid == sid && String(t.no) == String(no) && t.date == date), s) };
  window.rcptAfter = t => { try { const s = (S.students || []).find(x => x.id == t.sid); if (!s) return; const L = (S.tx || []).filter(x => x.kind == 'fee' && x.sid == t.sid && String(x.no) == String(t.no) && x.date == t.date); if (L.length) rcptShow(L, s) } catch (e) { } };
  window.sxRcNo = (no, date) => { const P = spP(); rcptShow((P.fees || []).filter(x => String(x.no) == String(no) && x.date == date), P.s) };
  window.sxRcT = n => { const P = spP(), y = today().slice(0, 4), t = (P.fees || []).find(x => (x.ftype || 'salary') != 'salary' && x.tm == n && String(x.tfy) == y); if (t) sxRcNo(t.no, t.date) };

  /* ================= প্রাপ্তি রশিদ (দান / যাকাত / সদকা / ফিতরা ইত্যাদি) ================= */
  const DON_ST = ['আন-নূর সবুজ (ডিফল্ট)', 'ইসলামিক সোনালি', 'নীল সমুদ্র', 'গোলাপি ফুলেল', 'সূর্যোদয় ব্রাশ', 'আধুনিক জ্যামিতিক'];
  const rcDs = I => { const n = +((I || S.info || {}).rcDon); return n >= 1 && n <= DON_ST.length ? n : 1 };
  const DON_SAMPLE = () => ({ id: 'sample', no: '১০১', date: today(), who: 'নমুনা দাতা', addr: 'নমুনা ঠিকানা, ঢাকা', amt: 5000, cat: 'দান', note: 'মাসিক অনুদান', method: 'বিকাশ' });
  window.donRcptPicker = () => `<div class="rc-pk" role="group" aria-label="রিসিপ্টের ডিজাইন">${DON_ST.map((x, i) => `<button type="button" class="${rcDs() == i + 1 ? 'on' : ''}" data-n="${i + 1}" onclick="donRcptStyle(${i + 1})">${bn(i + 1)}. ${x}</button>`).join('')}</div>`;
  window.donRcptStyle = n => {
    S.info = S.info || {}; S.info.rcDon = n; try { save() } catch (e) { }
    document.querySelectorAll('.rc-pk button').forEach(b => b.classList.toggle('on', +b.dataset.n === n));
    document.querySelectorAll('.rcw[data-don]').forEach(el => { const t = el.dataset.don === 'sample' ? DON_SAMPLE() : window.__donT; if (t) el.innerHTML = donRcptHtml(t) });
  };
  /* ---- গ্রাফিক্স সহায়ক (SVG) ---- */
  const lf = (x, y, r, s, a, b) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0 0C8-16 34-16 46 0 34 16 8 16 0 0Z" fill="${a}"/><path d="M0 0C8-16 34-16 46 0 20-6 8-5 0 0Z" fill="${b}" opacity=".6"/><path d="M3 0H43" stroke="#fff" stroke-opacity=".55" stroke-width="1.2"/></g>`;
  const rose = (x, y, r, a, b, c) => { let p = ''; for (let i = 0; i < 8; i++) p += `<ellipse cx="0" cy="${-r * .52}" rx="${r * .36}" ry="${r * .58}" transform="rotate(${i * 45})" fill="${i % 2 ? a : b}" opacity=".92"/>`; return `<g transform="translate(${x} ${y})">${p}<circle r="${r * .3}" fill="${c}"/><circle r="${r * .14}" fill="#fff" opacity=".55"/></g>` };
  const st8 = (x, y, r, f, o) => `<g transform="translate(${x} ${y})" fill="${f}" opacity="${o}"><rect x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}"/><rect x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}" transform="rotate(45)"/></g>`;
  const lg = (id, a, b, v) => `<linearGradient id="${id}" x1="0" y1="0" x2="${v ? 0 : 1}" y2="${v ? 1 : 0}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const ART = {
    1: () => `<defs>${lg('a1p', '#fffbe3', '#fff0b8', 1)}${lg('a1g', '#7fbc2a', '#c9e37e')}${lg('a1n', '#e2f2ae', '#bcdb68', 1)}${lg('a1b', '#bde24f', '#93c52c', 1)}${lg('a1r', '#e2673a', '#8f2411')}</defs>
<rect width="720" height="335" fill="url(#a1p)"/>
<rect x="0" y="27" width="124" height="69" fill="url(#a1g)"/>
<path d="M52 12L64 12L57 114L45 114Z" fill="#fff" opacity=".72"/><path d="M73 20L84 20L76 120L65 120Z" fill="#6fb52a" opacity=".85"/><path d="M95 16L102 16L97 102L90 102Z" fill="#fff" opacity=".6"/><path d="M18 30L31 30L27 100L14 100Z" fill="#5fa51f" opacity=".55"/><path d="M104 26L109 26L106 108L101 108Z" fill="#fff" opacity=".5"/>
<rect x="124" y="27" width="55" height="69" fill="#fff"/>
<rect x="179" y="27" width="257" height="69" fill="url(#a1n)"/>
<rect x="436" y="27" width="284" height="69" fill="#fff"/>
<rect x="459" y="40" width="3.6" height="46" rx="1.8" fill="#9ccb2d"/>
<path d="M726 26C690 36 660 52 628 80" stroke="#6b4a2a" stroke-width="2.6" fill="none" stroke-linecap="round"/>
${lf(716, 34, -168, 1.05, '#8cc63f', '#4f9a1e')}${lf(702, 54, -146, 1, '#b5dd55', '#5fa724')}${lf(676, 62, -176, .95, '#6dae2a', '#3d8a1b')}${lf(656, 72, -128, .85, '#a6d44a', '#4c9c20')}${lf(692, 16, -100, .85, '#7cbd32', '#3c8c1c')}${lf(640, 84, -160, .75, '#c3e36a', '#6aae2b')}${lf(714, 80, -118, .7, '#98cf3c', '#4a9a1f')}${lf(690, 2, -70, .7, '#b9e05a', '#5ba522')}
<path d="M722 126C650 128 586 168 606 232 622 282 690 288 722 262" fill="none" stroke="url(#a1r)" stroke-width="15" stroke-linecap="round"/>
<path d="M722 142C660 146 606 178 622 230 636 270 690 274 722 252" fill="none" stroke="#f2b184" stroke-width="5" stroke-linecap="round"/>
<path d="M722 176C690 168 652 190 660 222 666 244 700 244 722 232" fill="none" stroke="#c4421f" stroke-width="9" stroke-linecap="round"/>
<path d="M590 335C604 296 660 292 722 304V335Z" fill="#b13a1c"/><path d="M606 326C650 304 690 322 722 314" stroke="#f3d9a6" stroke-width="5" fill="none" stroke-linecap="round"/>
<path d="M640 312l26-9 24 7-24 9z" fill="#fff6d8" opacity=".95"/><path d="M640 312l26 8 24-10" stroke="#8a5a2b" stroke-width="1.4" fill="none"/>
${lf(2, 334, -62, .95, '#9bd04a', '#3f8f2a')}${lf(20, 336, -40, .8, '#7fbc2a', '#2f7d1f')}${lf(0, 296, -70, .7, '#b5dd55', '#4c9c20')}
<ellipse cx="325" cy="145" rx="84" ry="5" fill="#5a6a1a" opacity=".16"/><rect x="249" y="105" width="152" height="34" fill="url(#a1b)"/><rect x="249" y="105" width="152" height="3" fill="#fff" opacity=".35"/>`,
    2: () => { let s = ''; for (let x = 36; x < 720; x += 64) for (const y of [26, 74]) s += st8(x + (y > 40 ? 32 : 0), y, 11, '#f6d675', .13); return `<defs>${lg('a2p', '#fffcf0', '#f8efd2', 1)}${lg('a2h', '#06382a', '#14845c')}${lg('a2g', '#f8dc82', '#c4912a')}</defs>
<rect width="720" height="335" fill="url(#a2p)"/><rect width="720" height="100" fill="url(#a2h)"/>${s}
<path d="M640 100V64L646 54 652 64V100M706 100V64L712 54 718 64V100M658 100C658 72 674 62 682 44 690 62 706 72 706 100Z" fill="#f2d06b"/><path d="M682 18a9 9 0 1 0 7 14 7 7 0 1 1-7-14Z" fill="#f2d06b"/>
<rect y="100" width="720" height="4" fill="url(#a2g)"/><rect y="107" width="720" height="1.4" fill="#d4a72c"/>
<circle cx="58" cy="50" r="40" fill="url(#a2g)"/><circle cx="58" cy="50" r="36" fill="#fff"/>
<rect x="6" y="114" width="708" height="215" rx="12" fill="none" stroke="url(#a2g)" stroke-width="1.8"/><rect x="11" y="119" width="698" height="205" rx="9" fill="none" stroke="#d4a72c" stroke-width=".7" stroke-dasharray="3 3"/>
<g fill="none" stroke="#c4912a" stroke-width="1.4"><circle cx="672" cy="232" r="52" opacity=".4"/><circle cx="672" cy="232" r="38" opacity=".35"/></g>${st8(672, 232, 26, '#d4a72c', .22)}${st8(672, 232, 13, '#0b6b4a', .2)}
${st8(24, 308, 8, '#c4912a', .8)}${st8(696, 130, 8, '#c4912a', .8)}${st8(24, 130, 6, '#c4912a', .7)}
<path d="M0 335V324C120 314 240 332 360 324 480 316 600 332 720 322V335Z" fill="url(#a2h)"/><path d="M0 335V330C150 322 270 336 400 329 540 322 640 334 720 328V335Z" fill="url(#a2g)" opacity=".9"/>
<path d="M243 122L257 106H393L407 122 393 138H257Z" fill="url(#a2g)"/><path d="M251 122L260 111H390L399 122 390 133H260Z" fill="none" stroke="#06382a" stroke-width="1" opacity=".5"/>` },
    3: () => `<defs>${lg('a3p', '#f4fcff', '#e0f3fc', 1)}${lg('a3h', '#0d5fa6', '#3cb6e8')}${lg('a3b', '#1e88c9', '#6fd0f0')}</defs>
<rect width="720" height="335" fill="url(#a3p)"/>
<path d="M0 0H720V106C650 120 590 112 530 104 450 94 390 114 310 112 230 110 170 96 100 104 56 108 22 114 0 110Z" fill="#7fd0f0" opacity=".6"/>
<path d="M0 0H720V92C640 108 580 100 520 94 440 86 380 104 300 102 220 100 160 88 90 96 50 100 20 104 0 100Z" fill="url(#a3h)"/>
<path d="M0 60C100 40 180 76 300 58 420 40 520 74 720 50V0H0Z" fill="#fff" opacity=".08"/>
<circle cx="55" cy="47" r="39" fill="#fff"/><circle cx="55" cy="47" r="39" fill="none" stroke="#7fd0f0" stroke-width="3"/>
${[[640, 30, 9], [668, 56, 5], [690, 24, 6], [706, 66, 11], [612, 66, 4], [560, 20, 5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".35"/><circle cx="${x - r * .3}" cy="${y - r * .3}" r="${r * .25}" fill="#fff" opacity=".8"/>`).join('')}
<path d="M0 335V312C60 296 120 322 190 312 270 300 330 326 400 316 480 304 540 328 620 314 670 306 700 312 720 306V335Z" fill="#7fd0f0" opacity=".6"/>
<path d="M0 335V322C80 308 150 332 230 322 320 310 380 334 470 324 560 314 640 332 720 318V335Z" fill="url(#a3b)"/>
<path d="M640 252C660 232 690 232 708 252 690 272 660 272 640 252ZM708 252L724 236V268Z" fill="#2aa5d8" opacity=".55"/><circle cx="660" cy="248" r="2.6" fill="#fff"/>
<path d="M600 290C614 276 636 276 648 290 636 304 614 304 600 290ZM648 290L660 280V300Z" fill="#0d5fa6" opacity=".4"/>
${[[690, 200, 7], [706, 178, 4], [676, 170, 5], [604, 232, 4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#3cb6e8" stroke-width="1.6" opacity=".7"/>`).join('')}
<path d="M240 122L254 106H396L410 122 396 138H254Z" fill="#0f4c81"/><path d="M240 122L254 106H396L410 122 396 138H254Z" fill="none" stroke="#7fd0f0" stroke-width="1.4" transform="translate(0 0)"/>`,
    4: () => `<defs>${lg('a4p', '#fff9f7', '#ffe9ee', 1)}${lg('a4h', '#f6bccb', '#fde3ea')}</defs>
<rect width="720" height="335" fill="url(#a4p)"/>
<path d="M0 16C120 4 240 30 360 16 480 2 600 28 720 12V98C600 110 480 90 360 100 240 112 120 90 0 102Z" fill="url(#a4h)"/>
<path d="M0 30C120 20 240 44 360 30 480 18 600 40 720 26" stroke="#fff" stroke-opacity=".6" stroke-width="2" fill="none"/>
<circle cx="91" cy="50" r="35" fill="#fff"/><circle cx="91" cy="50" r="35" fill="none" stroke="#d1708f" stroke-width="2"/>
${lf(30, 8, 70, .9, '#6dae2a', '#3d8a1b')}${lf(44, 40, 30, .9, '#8cc63f', '#4f9a1e')}${lf(6, 66, 10, .8, '#5fa51f', '#2f7d1f')}${rose(14, 28, 26, '#d6336c', '#a61e4d', '#ffd43b')}${rose(44, 10, 17, '#f783ac', '#d6336c', '#fff3bf')}
${lf(700, 30, -150, 1, '#6dae2a', '#3d8a1b')}${lf(640, 20, -30, .9, '#8cc63f', '#4f9a1e')}${rose(674, 36, 26, '#d6336c', '#a61e4d', '#ffd43b')}${rose(710, 74, 20, '#f783ac', '#d6336c', '#fff3bf')}${rose(636, 70, 15, '#ffa8c5', '#e64980', '#fff3bf')}
<path d="M720 190C680 200 640 236 640 290" stroke="#5f8f2a" stroke-width="3" fill="none"/><path d="M590 335C620 300 670 296 720 250" stroke="#5f8f2a" stroke-width="2.6" fill="none"/>
${lf(700, 205, 160, 1.1, '#6dae2a', '#3d8a1b')}${lf(650, 250, 120, 1, '#8cc63f', '#4f9a1e')}${lf(668, 300, -150, 1, '#6dae2a', '#3d8a1b')}${lf(604, 320, -40, .9, '#8cc63f', '#4f9a1e')}${rose(690, 262, 33, '#d6336c', '#a61e4d', '#ffd43b')}${rose(634, 300, 24, '#f783ac', '#d6336c', '#fff3bf')}${rose(706, 208, 18, '#ffa8c5', '#e64980', '#fff3bf')}
${lf(0, 296, -50, .9, '#8cc63f', '#4f9a1e')}${lf(18, 335, -70, .9, '#6dae2a', '#3d8a1b')}${rose(12, 318, 24, '#f783ac', '#d6336c', '#fff3bf')}
<path d="M236 106H414L400 122 414 138H236L250 122Z" fill="#8c1d40"/><path d="M236 106H414L400 122 414 138H236L250 122Z" fill="none" stroke="#f3a6bd" stroke-width="1.2" transform="translate(0 0)" opacity=".7"/>`,
    5: () => { let r = ''; for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7, c = Math.cos(a), s = Math.sin(a); r += `<path d="M${(668 + c * 32).toFixed(1)} ${(48 + s * 32).toFixed(1)}L${(668 + c * 45).toFixed(1)} ${(48 + s * 45).toFixed(1)}" stroke="#ff8f00" stroke-width="3.4" stroke-linecap="round"/>` } return `<defs>${lg('a5p', '#fffaf0', '#fff1dc', 1)}${lg('a5h', '#ff9f1c', '#ffd166')}${lg('a5s', '#ffe082', '#ffb300', 1)}${lg('a5r', '#e8590c', '#9c2b05')}</defs>
<rect width="720" height="335" fill="url(#a5p)"/>
<path d="M0 12C60 2 140 22 220 8 320-6 420 18 520 6 600-2 660 10 720 4V92C650 106 560 84 470 98 360 114 250 88 140 100 80 108 30 96 0 102Z" fill="url(#a5h)"/>
<path d="M0 40C110 28 200 52 330 38 450 26 560 50 720 34" stroke="#fff" stroke-opacity=".4" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M0 70C100 62 220 82 340 68 460 56 580 78 720 64" stroke="#fff" stroke-opacity=".3" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M20 88C120 82 200 96 300 88" stroke="#c2410c" stroke-opacity=".25" stroke-width="2" fill="none"/>
<path d="M0 0H60C48 30 20 50 0 54Z" fill="#e8590c" opacity=".75"/>
${r}<circle cx="668" cy="48" r="27" fill="url(#a5s)"/><circle cx="668" cy="48" r="27" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2"/>
<circle cx="54" cy="50" r="35" fill="#fff"/><circle cx="54" cy="50" r="35" fill="none" stroke="#e8590c" stroke-width="3"/>
<path d="M0 270C30 262 56 282 50 306 46 326 20 332 0 335Z" fill="#ffb347" opacity=".5"/><path d="M0 296C20 290 34 304 30 322 28 332 14 335 0 335Z" fill="#e8590c" opacity=".55"/><circle cx="22" cy="300" r="10" fill="#ffd166" opacity=".8"/>
<path d="M722 150C650 150 588 190 608 250 624 296 690 296 722 272" fill="none" stroke="url(#a5r)" stroke-width="17" stroke-linecap="round"/><path d="M722 168C666 170 622 200 634 244 646 276 690 278 722 258" fill="none" stroke="#ffb347" stroke-width="7" stroke-linecap="round"/><path d="M722 196C690 192 668 208 674 230" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/>
<path d="M580 335C600 312 650 312 720 318V335Z" fill="#c2410c" opacity=".85"/>
<path d="M244 118C246 108 262 104 290 106 320 103 360 104 392 105 404 107 408 114 404 124 408 134 398 140 380 138 340 142 300 139 262 140 248 140 240 130 244 118Z" fill="url(#a5r)"/><path d="M256 112C300 108 340 110 392 110" stroke="#fff" stroke-opacity=".35" stroke-width="1.6" fill="none"/>` },
    6: () => `<defs>${lg('a6p', '#fbfaff', '#f0edff', 1)}${lg('a6v', '#4c2fb5', '#8e6cf0')}${lg('a6t', '#0d9488', '#2dd4bf')}</defs>
<rect width="720" height="335" fill="url(#a6p)"/>
<path d="M0 0H76L44 102H0Z" fill="url(#a6v)"/><path d="M76 0H96L64 102H44Z" fill="url(#a6t)"/><path d="M96 0H104L72 102H64Z" fill="#fbbf24"/>
<path d="M720 0H626L654 102H720Z" fill="url(#a6v)"/><path d="M626 0H606L634 102H654Z" fill="url(#a6t)"/><path d="M606 0H598L626 102H634Z" fill="#fbbf24"/>
<path d="M0 100H720" stroke="#8e6cf0" stroke-width="1.4" stroke-opacity=".35"/>
<circle cx="128" cy="50" r="35" fill="#fff"/><circle cx="128" cy="50" r="35" fill="none" stroke="#8e6cf0" stroke-width="2.6"/>
${Array.from({ length: 20 }, (_, i) => `<circle cx="${620 + (i % 5) * 18}" cy="${130 + Math.floor(i / 5) * 18}" r="3" fill="#2dd4bf" opacity="${(.7 - Math.floor(i / 5) * .12).toFixed(2)}"/>`).join('')}
<path d="M720 335V206L630 335Z" fill="url(#a6v)" opacity=".92"/><path d="M720 335V262L668 335Z" fill="url(#a6t)"/><path d="M720 335V300L698 335Z" fill="#fbbf24"/>
<path d="M0 335V268L66 335Z" fill="url(#a6t)" opacity=".9"/><path d="M0 335V298L36 335Z" fill="url(#a6v)"/>
<path d="M0 218L18 242 0 266Z" fill="#fbbf24" opacity=".8"/>
<path d="M246 106H406L394 138H234Z" fill="url(#a6v)"/><path d="M406 106L416 106 404 138H394Z" fill="url(#a6t)"/>` };
  const DON_W = { 1: 246, 2: 356, 3: 346, 4: 322, 5: 332, 6: 272 };
  const DON_EM = { 1: '#2f8f2a', 2: '#0b6b4a', 3: '#1e88c9', 4: '#a61e4d', 5: '#d9480f', 6: '#5b3cc4' };
  const emblem = c => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60" width="100%" height="100%"><circle cx="30" cy="30" r="27" fill="none" stroke="${c}" stroke-width="3"/><circle cx="30" cy="19" r="5.2" fill="${c}"/><path d="M12 36C20 30 26 31 30 35 34 31 40 30 48 36V45C40 40 34 41 30 45 26 41 20 40 12 45Z" fill="${c}"/></svg>`;
  const b2 = x => String(x == null ? '' : x).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
  window.donRcptHtml = (t, sn) => {
    t = t || {}; const I = S.info || {}, al = rcAl(I), amt = +t.amt || 0, n = sn || rcDs(I), z = rcZoom(I), W = DON_W[n];
    const nm = String(S.inst || ''), en = String(I.en || ''), nl = Math.max([...nm].length, 1), el = Math.max([...en].length, 1);
    const fs = Math.max(18, Math.min(36, Math.round(W / (nl * .62)))), fe = Math.max(11, Math.min(21, Math.round(W / (el * .62))));
    const D = String(t.date || ''), dg = D.length >= 10 ? [D[8], D[9], D[5], D[6], D[2], D[3]].map(x => b2(x)) : ['', '', '', '', '', ''];
    const pur = String(t.cat || '') + (t.note ? ' — ' + t.note : ''), pf = pur.length > 52 ? 11.5 : pur.length > 34 ? 13.5 : 16.5;
    const amS = tk(amt), af = amS.length > 11 ? 13 : amS.length > 8 ? 15 : 17;
    const bx = a => a.map(x => `<span>${x}</span>`).join('');
    return `<div class="dr d${n}" style="--z:${z}"><svg class="dr-bg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 335" width="720" height="335">${ART[n]()}</svg>
<div class="dr-lg">${I.logo ? `<img src="${esc(I.logo)}" alt="">` : emblem(DON_EM[n])}</div>
<div class="dr-nm">${I.ar ? `<div class="ar" dir="rtl">${esc(I.ar)}</div>` : ''}<h1 style="font-size:${fs}px">${esc(nm)}</h1>${en ? `<div class="en" style="font-size:${fe}px">${esc(en)}</div>` : ''}</div>
<div class="dr-ad">${I.addr ? `<div>${esc(I.addr)}</div>` : ''}${I.ph ? `<div>মোবাইল : ${esc(b2(I.ph))}</div>` : ''}</div>
<div class="dr-ti">প্রাপ্তি রশিদ</div>
<div class="dr-no"><i>নং :</i><b>${esc(b2(t.no || ''))}</b></div>
<div class="dr-dt"><i>তারিখ :</i><em>${bx(dg.slice(0, 2))}</em><em>${bx(dg.slice(2, 4))}</em><em>${bx(dg.slice(4))}</em></div>
<div class="dr-r" style="top:138px"><i>নাম/Name :</i><b style="text-align:${al}">${esc(t.who || '')}</b></div>
<div class="dr-r" style="top:174px"><i>ঠিকানা/Address :</i><b style="text-align:${al}">${esc(t.addr || '')}</b></div>
<div class="dr-r dr-tk" style="top:208px"><i>টাকা/Taka :</i><span class="dr-amt" style="font-size:${af}px">${amS}</span><i>বাবদ/Purpose :</i><b style="text-align:${al};font-size:${pf}px">${esc(pur)}</b></div>
<div class="dr-r" style="top:250px"><i>কথায়/In Words :</i><b style="text-align:${al}">${takaW(amt)} টাকা মাত্র</b></div>
<div class="dr-sg" style="left:140px;width:250px"><i>গ্রহণকারী/Receiver :</i><span></span></div>
<div class="dr-sg" style="left:405px;width:174px"><i>আদায়কারী/Collector :</i><span></span></div>
${t.method ? `<div class="dr-mt">মাধ্যম: ${esc(t.method)}</div>` : ''}</div>`;
  };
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
    const s = P.s || {}, y = today().slice(0, 4), cm = today().slice(0, 7), f = +s.fee || 0, AD = stuDue(P).ad || {}, TF = {};
    (P.fees || []).forEach(t => { if ((t.ftype || 'salary') != 'salary' && t.tm && String(t.tfy) == y) TF[t.tm] = (TF[t.tm] || 0) + (+t.amt || 0) });
    const mcell = i => {
      const n = MS[i], m = y + '-' + String(i + 1).padStart(2, '0'), pd = AD[m] || 0;
      const c = !f ? 'f' : pd >= f ? 'g' : pd > 0 ? 'p' : m > cm ? 'f' : 'r';
      const adv = pay && c == 'f' && f && m > cm && !sxPrevPaid(P, m);
      const ic = c == 'g' ? '✔' : c == 'r' ? '✖' : c == 'p' ? '◐' : adv ? '＋' : '·';
      return pay && (c == 'r' || c == 'p' || adv) ? `<button type="button" class="${c} clk" onclick="sxPay('${m}')"><small>${n}</small><i>${ic}</i></button>` : (c == 'g' || c == 'p') ? `<button type="button" class="${c} clk" onclick="sxRcpt('${m}')"><small>${n}</small><i>${ic}</i></button>` : `<div class="${c}"><small>${n}</small><i>${ic}</i></div>`;
    };
    let h = '';
    for (let g = 0; g < 3; g++) {
      for (let k = 0; k < 4; k++) h += mcell(g * 4 + k);
      const n = g + 1, pd = TF[n] || 0, started = cm >= y + '-' + String(g * 4 + 1).padStart(2, '0'), c = pd > 0 ? 'g' : started ? 'r' : 'f', ic = pd > 0 ? '✔' : started ? '✖' : '·';
      h += pd > 0 ? `<button type="button" class="${c} clk ft" onclick="sxRcT(${n})"><small>ফি ${TRL[g]}</small><i>${ic}</i></button>` : `<div class="${c} ft"><small>ফি ${TRL[g]}</small><i>${ic}</i></div>`;
    }
    return '<div class="sx-mc t5">' + h + '</div><div class="sx-lg"><span class="g">✔ জমা</span><span class="p">◐ আংশিক</span><span class="r">✖ বকেয়া</span><span class="ft">ফি = পরীক্ষার ফি</span></div>';
  };

  /* ---------- হোম ---------- */
  const hwFor = P => { const c = (P.s || {}).cls; return (Array.isArray(S._hw) ? S._hw.filter(h => h.cls == c || h.cls == 'সকল শ্রেণি') : (P.hw || [])).slice().sort((a, b) => (b.date || '').localeCompare(a.date || '')) };
  window.stuHome = (P, prev) => {
    const s = P.s || {}, dd = stuDue(P), A = P.att, pct = A && A.pct != null ? +A.pct : null;
    const R = (P.results || []).filter(r => r.pub), last = R[R.length - 1];
    const td = D7[new Date().getDay()], TC = (P.rt || []).filter(r => r.day == td).sort((a, b) => String(a.time).localeCompare(String(b.time)));
    const N = (S.notices || []).filter(x => x.to != 'শিক্ষক').slice(0, 3);
    const HW = hwFor(P).filter(h => !h.due || h.due >= today()).slice(0, 3);
    const ER = (P.er || []).filter(r => r.date >= today()).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 4);
    const T = (x, c, h) => prev ? `<div class="${c}">${h}</div>` : `<button type="button" class="${c}" onclick="nav('${x}')">${h}</button>`;
    const L = (x, t) => prev ? '' : `<button type="button" class="sx-ln" onclick="nav('${x}')">${t} ›</button>`;
    const Q = [['routine', '⏰', 'রুটিন', '#0ea5e9', 'ক্লাস ও পরীক্ষার রুটিন'], ['exams', '📝', 'ফলাফল', '#8b5cf6', 'পরীক্ষার ফল'], ['homework', '📚', 'হোমওয়ার্ক', '#f97316', 'বাড়ির কাজ'], ['notices', '📢', 'নোটিশ', '#f59e0b', 'সর্বশেষ খবর'], ['att', '📅', 'হাজিরা', '#10b981', 'উপস্থিতির হিসাব'], ['fees', '💳', 'ফি ও বেতন', '#ef4444', 'বকেয়া ও জমা'], ['portal', '🪪', 'আমার তথ্য', '#14b8a6', 'প্রোফাইল দেখুন'], ['inst', '🏫', 'প্রতিষ্ঠান তথ্য', '#0891b2', 'মাদরাসার পরিচিতি'], ['notifs', '🔔', 'নোটিফিকেশন', '#ec4899', 'নতুন বার্তা'], ['support', '🎧', 'লাইভ সাপোর্ট', '#06b6d4', 'কল ও মেসেজ করুন']];
    const MB = prev ? '<span class="sx-mb" aria-hidden="true">' + MENU_SVG + '</span>' : `<button type="button" class="sx-mb" aria-label="মেনু খুলুন" onclick="document.body.classList.toggle('nav')">${MENU_SVG}</button>`;
    const un = prev ? 0 : ntUnread(), BELL = prev ? '<span class="sx-mb sx-bell" aria-hidden="true">' + BELL_SVG + '</span>' : `<button type="button" class="sx-mb sx-bell" aria-label="নোটিফিকেশন" onclick="nav('notifs')">${BELL_SVG}${un ? `<b class="sx-bd">${un > 9 ? '৯+' : bn(un)}</b>` : ''}</button>`;
    return `<div class="sx-hero"><div class="sx-top"><div class="sx-in">${esc(S.inst || '')}</div>${BELL}</div><img alt="" width="1" height="1" style="display:none" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" onload="sxFit()">
    <div class="sx-pr"><div class="sx-av">${av(s)}</div><div class="sx-pn"><b>${esc(s.name || '')}</b>${s.father ? `<small>পিতা: ${esc(s.father)}</small>` : ''}
    <div class="sx-ch"><span>🏫 ${esc(s.cls || '—')}</span>${s.roll ? `<span>রোল ${esc(s.roll)}</span>` : ''}${s.sno ? `<span>আইডি ${esc(s.sno)}</span>` : ''}</div></div></div></div>
  <div class="sx-g2">
    ${T('att', 'sx-s', `<span class="sx-ic" style="--c1:#10b981">👥</span><small>উপস্থিতি</small><b class="${pct == null ? '' : pct >= 75 ? 'g' : 'rd'}">${pct == null ? '—' : bn(Math.round(pct)) + '%'}</b>`)}
    ${T('exams', 'sx-s', `<span class="sx-ic" style="--c1:#8b5cf6">🏆</span><small>সর্বশেষ ফলাফল</small><b class="sx-sv">${last ? esc(last.g) : '—'}</b>`)}
    ${T('fees', 'sx-s', `<span class="sx-ic" style="--c1:#ef4444">💰</span><small>বকেয়া ফি</small><b class="${dd.due ? 'rd' : 'g'}">${tk(dd.due)}</b>`)}
    ${T('homework', 'sx-s', `<span class="sx-ic" style="--c1:#f97316">📚</span><small>হোমওয়ার্ক</small><b>${bn(HW.length)}টি</b>`)}
  </div>
  <h3 class="sx-h"><span>⚡ দ্রুত প্রবেশ</span></h3>
  <div class="sx-q">${Q.map(q => T(q[0], 'sx-qi', `<i style="--c1:${q[3]}">${q[1]}</i><em class="sx-t"><span>${q[2]}</span><small>${q[4]}</small></em>`)).join('')}${T('settings', 'sx-qi wide sx-set', `<i style="--c1:#6366f1">⚙️</i><em class="sx-t"><span>সেটিংস</span><small>থিম, ফন্ট, পাসওয়ার্ড, লগআউট</small></em>`)}</div>
  ${HW.length ? `<h3 class="sx-h"><span>📚 হোমওয়ার্ক</span>${L('homework', 'সব দেখুন')}</h3><div class="sx-c">${HW.map(h => `<div class="sx-nt"><div><b>${esc(h.sub)} — ${esc(h.t)}</b></div><span class="sx-dt">${h.due ? dt(h.due) : ''}</span></div>`).join('')}</div>` : ''}
  ${TC.length ? `<h3 class="sx-h"><span>⏰ আজকের ক্লাস (${td})</span>${L('routine', 'পুরো রুটিন')}</h3><div class="sx-c">${TC.map(r => `<div class="sx-rw"><span class="sx-pill">${esc(r.time || '')}</span><div><b>${esc(r.sub || '')}</b><small>${esc(r.tc || '')}</small></div></div>`).join('')}</div>` : ''}
  <h3 class="sx-h"><span>📢 সর্বশেষ নোটিশ</span>${L('notices', 'সব দেখুন')}</h3>
  <div class="sx-c">${N.map(n => `<div class="sx-nt nt2"><div><b>${esc(n.t)}</b><span class="sx-dt">${dt(n.date)}</span><small>${esc(n.b || '')}</small></div></div>`).join('') || em('📭', 'কোনো নোটিশ নেই')}</div>
  ${ER.length ? `<h3 class="sx-h"><span>📝 আসন্ন পরীক্ষা</span></h3><div class="sx-c">${ER.map(r => `<div class="sx-nt"><div><b>${esc(r.sub || '')}</b><small>${esc(r.exam || '')}</small></div><span class="sx-dt">${dt(r.date)}<br>${D7[new Date(r.date + 'T00:00').getDay()]}</span></div>`).join('')}</div>` : ''}`;
  };

  SPG.dash = () => W(spP().s && spP().s.id ? stuHome(spP()) : em('🎒', 'আপনার অ্যাকাউন্টের সাথে কোনো শিক্ষার্থী যুক্ত নেই। অ্যাডমিনের সাথে যোগাযোগ করুন।'));

  /* ---------- নোটিশ ---------- */
  SPG.notices = () => W(`<div class="sx-c">${(S.notices || []).filter(x => x.to != 'শিক্ষক').map(n => `<div class="sx-nt nt2"><div><b>📢 ${esc(n.t)}</b><span class="sx-dt">${dt(n.date)}</span><small style="white-space:pre-line">${esc(n.b || '')}</small></div></div>`).join('') || em('📭', 'কোনো নোটিশ নেই')}</div>`);

  /* ---------- ফলাফল ---------- */
  SPG.exams = () => W((S._portal || []).map((r, i) => {
    if (!r.pub) return `<div class="sx-c"><b>${esc(r.name)}</b>${em('⏳', 'ফলাফল এখনো প্রকাশিত হয়নি')}</div>`;
    return `<div class="sx-c sx-ex"><div class="sx-eh"><div><b>${esc(r.name)}</b>${r.year ? `<small>${esc(r.year)}</small>` : ''}</div><span class="sx-gd ${r.fail ? 'f' : ''}">${esc(r.g)}</span></div>
    <button type="button" class="sx-pb" onclick="sxPrintRes(${i})">🖨️ রেজাল্ট কার্ড প্রিন্ট করুন</button><div class="sx-g3"><div><small>মোট নম্বর</small><b>${bn(r.tot)}<small>/${bn(r.full)}</small></b></div><div><small>গড়</small><b>${bn(Math.round(r.p * 100) / 100)}%</b></div><div><small>মেধাক্রম</small><b>${r.fail ? '—' : bn(r.pos)}</b></div></div>
    ${r.subs.map(b => { const v = num(b.raw), w = isNaN(v) || !b.m ? null : Math.min(100, v / b.m * 100); return `<div class="sx-sb"><div class="sx-sr"><span>${esc(b.n)}</span><b>${esc(b.raw || '—')} / ${bn(b.m)}</b></div>${w == null ? '' : `<div class="sx-bar"><i class="${w < 33 ? 'r' : w < 60 ? 'y' : ''}" style="width:${w}%"></i></div>`}</div>` }).join('')}</div>`;
  }).join('') || `<div class="sx-c">${em('📝', 'কোনো পরীক্ষার ফলাফল নেই')}</div>`);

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
    d.dataset.th = p.th === null ? (S.theme || '') : p.th;
    if (p.md == 'light' || p.md == 'dark') d.setAttribute('data-theme', p.md); else d.removeAttribute('data-theme');
  };
  window.sxSet = (k, v) => {
    const p = gp(); p[k] = v === '~' ? null : v; spSave(p);
    const y = scrollY; sxApply(); render(); scrollTo(0, y);
  };
  { const r1 = render; render = function () { r1(); try { sxApply(); if (isStu() && page == 'dash') { const q = document.querySelector('.sx-q'); if (q && !q.querySelector('.sx-set')) q.insertAdjacentHTML('beforeend', '<button type="button" class="sx-qi wide sx-set" onclick="nav(\'settings\')">'+`<i style="--c1:#6366f1">⚙️</i><em class="sx-t"><span>সেটিংস</span><small>থিম, ফন্ট, পাসওয়ার্ড, লগআউট</small></em>`+'</button>') } if (isStu() && (page == 'dash' || page == 'fees') && window.sxFpRefresh) setTimeout(() => sxFpRefresh(), 400); if (isStu() && page == 'dash') { const L = ntL(), mx = L.length ? L[0].at : 0, kk = 'ilmora-nt-t-' + ((spP().s || {}).id || ''), un = ntUnread(); if (un && mx > (+localStorage.getItem(kk) || 0)) { localStorage.setItem(kk, String(mx)); toast('🔔 ' + bn(un) + 'টি নতুন নোটিফিকেশন') } } } catch (e) { } } }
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
    const cur = H.filter(h => !h.due || h.due >= td).sort((a, b) => (a.due || '9999').localeCompare(b.due || '9999')), old = H.filter(h => h.due && h.due < td).sort((a, b) => b.due.localeCompare(a.due)).slice(0, 15);
    return W(`<h3 class="sx-h"><span>📚 চলমান হোমওয়ার্ক</span></h3>${cur.map(card).join('') || `<div class="sx-c">${em('🎉', 'এখন কোনো হোমওয়ার্ক নেই')}</div>`}${old.length ? `<h3 class="sx-h"><span>🗂️ আগের হোমওয়ার্ক</span></h3>${old.map(card).join('')}` : ''}`);
  };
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
    const dd0 = stuDue(P), due = Math.max(0, f - ((dd0.ad || {})[m] || 0)), tot = dd0.due, amt0 = all && tot ? tot : (due || f);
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

  /* ================= রেজাল্ট কার্ড প্রিন্ট ================= */
  window.sxPrintRes = i => {
    const s = spP().s || {}, r = (S._portal || [])[i]; if (!r || !r.pub) return;
    const I = S.info || {}, row = (a, b) => b ? `<tr><td>${a}</td><td><b>${esc(b)}</b></td></tr>` : '';
    const h = `<div class="pc"><div class="pc-in"><div class="pc-hd">${I.logo ? `<img src="${esc(I.logo)}" alt="">` : '<span></span>'}<div>${I.ar ? `<div class="pc-ar" dir="rtl">${esc(I.ar)}</div>` : ''}<h1>${esc(S.inst || '')}</h1>${I.addr ? `<p>${esc(I.addr)}</p>` : ''}${I.ph ? `<p>মোবাইল: ${esc(I.ph)}</p>` : ''}</div><span></span></div>
    <div class="pc-tt">রেজাল্ট কার্ড — ${esc(r.name)}${r.year ? ' (' + esc(r.year) + ')' : ''}</div>
    <div class="pc-st">${s.photo ? `<img src="${esc(s.photo)}" alt="">` : ''}<table>${row('নাম', s.name)}${row('শ্রেণি', s.cls)}${row('রোল', s.roll)}${row('শিক্ষার্থী আইডি', s.sno)}${row('পিতার নাম', s.father)}${row('মাতার নাম', s.mother)}</table></div>
    <table class="pc-mk"><thead><tr><th>ক্রম</th><th>বিষয়</th><th>পূর্ণমান</th><th>প্রাপ্ত নম্বর</th></tr></thead><tbody>${(r.subs || []).map((b, k) => `<tr><td>${bn(k + 1)}</td><td>${esc(b.n)}</td><td>${bn(b.m)}</td><td>${esc(b.raw || '—')}</td></tr>`).join('')}</tbody><tfoot><tr><td colspan="2">মোট</td><td>${bn(r.full)}</td><td>${bn(r.tot)}</td></tr></tfoot></table>
    <div class="pc-sm"><div><small>গড়</small><b>${bn(Math.round(r.p * 100) / 100)}%</b></div><div><small>গ্রেড</small><b>${esc(r.g)}</b></div><div><small>মেধাক্রম</small><b>${r.fail ? '—' : bn(r.pos)}</b></div><div><small>ফলাফল</small><b>${r.fail ? 'অনুত্তীর্ণ' : 'উত্তীর্ণ'}</b></div></div>
    <div class="pc-sg"><div>শ্রেণি শিক্ষক</div><div>${I.head ? esc(I.head) + '<br>' : ''}মুহতামিম / প্রধান শিক্ষক</div></div>
    <p class="pc-ft">প্রিন্টের তারিখ: ${dt(today())} · অনলাইন শিক্ষার্থী পোর্টাল থেকে প্রিন্ট করা কপি</p></div></div>`;
    const old = document.getElementById('sxPrint'); if (old) old.remove();
    const d = document.createElement('div'); d.id = 'sxPrint'; d.innerHTML = h; document.body.appendChild(d); document.body.classList.add('sxp');
    const done = () => { d.remove(); document.body.classList.remove('sxp'); removeEventListener('afterprint', done) };
    addEventListener('afterprint', done);
    setTimeout(() => { try { print() } catch (e) { done() } }, 200);
  };

  /* ================= অ্যাডমিন: ফি জমার অনুরোধ যাচাই ================= */
  if (typeof PG !== 'undefined' && PG.portal && typeof adminLike === 'function') {
    let busy = 0, last = 0;
    const ok = () => adminLike() && TN && !(CTX && CTX.demo);
    const pend = () => (window.FPAY || []).filter(x => x.st == 'pending').length;
    let seen = -1;
    const loadFp = async quiet => {
      if (busy || !ok() || !navigator.onLine || Date.now() - last < 15000) return; busy = 1; last = Date.now();
      const had = window.FPAY !== undefined, n0 = pend();
      try { window.FPERR = ''; window.FPAY = (await listDocs('tenants/' + TN + '/fpay')).map(x => Object.assign(x, { id: x._id })) }
      catch (e) { window.FPERR = msgOf(e) }
      busy = 0;
      if (had && pend() > n0) toast('🔔 ' + bn(pend() - n0) + 'টি নতুন ফি জমার অনুরোধ এসেছে');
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
      const mb = document.querySelector('.top button'); if (mb) mb.insertAdjacentHTML('beforeend', b);
      document.title = '(' + bn(n) + ') ' + t;
      const m = document.getElementById('main');
      if (m && page === 'dash') m.insertAdjacentHTML('afterbegin', `<div id="sxAlert" class="card sx-al" role="button" tabindex="0" onclick="nav('portal')" onkeydown="if(event.key=='Enter')nav('portal')"><b class="sx-nb big">${bn(n)}</b><div><b>💰 ফি জমার অনুরোধ অপেক্ষায় আছে</b><small>টাকা মিলিয়ে যাচাই করতে এখানে চাপুন</small></div><span>›</span></div>`);
    };
    const _R = window.render;
    if (typeof _R === 'function') window.render = function () { const r = _R.apply(this, arguments); try { if (window.FPAY === undefined) loadFp(1); fpBadge() } catch (e) { } return r };
    const poll = () => { if (!document.hidden && ok()) loadFp(1) };
    setInterval(poll, 180000); addEventListener('online', poll); document.addEventListener('visibilitychange', poll); setTimeout(poll, 4000);
    const _ps = window.pubSync;
    if (typeof _ps === 'function') window.pubSync = async function () { if (window.FPAY === undefined) await loadFp(1); return _ps.apply(this, arguments) };
    let FPF = 'pend', FPQ = '', FPN = 30;
    window.fpFilt = v => { FPF = v; FPN = 30; render() };
    window.fpQ = v => { FPQ = String(v || '').trim(); FPN = 30; render() };
    window.fpMore = () => { FPN += 30; render() };
    const mk = m => m == 'নগদ' ? 'ng' : m == 'রকেট' ? 'rk' : 'bk';
    const fpCard = () => {
      if (!ok()) return '';
      if (window.FPAY === undefined) { loadFp(); return `<div class="card"><b>💰 ফি জমার অনুরোধ</b><p class="em">${window.FPERR ? esc(window.FPERR) + ' — Firestore rules আপডেট করেছেন কি?' : 'লোড হচ্ছে… (ইন্টারনেট দরকার)'}</p></div>` }
      const A = window.FPAY, q = FPQ.toLowerCase(), C = { pend: A.filter(x => x.st == 'pending').length, ok: A.filter(x => x.st == 'ok').length, no: A.filter(x => x.st == 'no').length, all: A.length };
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
    window.__fpCard = fpCard; window.__numCard = () => ok() ? numCard() : ''; window.__fpPend = () => ok() && window.FPAY ? pend() : 0;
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
  window.sxFit = () => { document.querySelectorAll('.sx-top .sx-in').forEach(e => { e.style.fontSize = ''; let f = parseFloat(getComputedStyle(e).fontSize) || 20; while (e.scrollWidth > e.clientWidth + 1 && f > 10) { f -= 1; e.style.fontSize = f + 'px' } }) };
  addEventListener('resize', () => window.sxFit && window.sxFit());
  /* ================= লাইভ সাপোর্ট: শিক্ষার্থী ↔ মাদরাসা ম্যানেজমেন্ট =================
     • অ্যাডমিন "সাপোর্ট" পাতায় নাম/পদবি/মোবাইল যোগ করেন (S.sup) → প্রকাশিত cfg-র সাথে শিক্ষার্থীর কাছে যায়
     • শিক্ষার্থী নম্বরে চাপলে ফোনের ডায়াল প্যাড/এসএমএস খোলে; মেসেজ লিখলে tenants/{t}/smsg/{sid} ডকুমেন্টে জমা হয়
     • ডকুমেন্টে q = শিক্ষার্থীর মেসেজ, r = অ্যাডমিনের রিপ্লাই (দুটো আলাদা ফিল্ড; rules-এ আলাদা অনুমতি) */
  try {
    const i0 = NAV.findIndex(x => x[0] == 'portal');
    if (NAV.every(x => x[0] != 'support')) NAV.splice(i0 < 0 ? NAV.length : i0 + 1, 0, ['support', 'সাপোর্ট', '🎧']);
    if (!SV.includes('support')) SV.push('support');
  } catch (e) { }
  const smOk = () => !!(TN && CTX && !CTX.demo && !CTX.none);
  const smP = () => 'tenants/' + TN + '/smsg/';
  const smTel = p => en(String(p || '')).replace(/[^\d+]/g, '');
  const smJ = s => { try { const a = JSON.parse(s || '[]'); return Array.isArray(a) ? a.filter(x => x && typeof x.t == 'string' && +x.at > 0) : [] } catch (e) { return [] } };
  const smTm = ms => { const d = new Date(ms); return dt(dkey(ms)) + ' · ' + t12(pad2(d.getHours()) + ':' + pad2(d.getMinutes())) };
  const smMk = tx => ({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 4), t: tx, at: Date.now() });
  const smBub = (x, fromStu, right) => `<div class="sm-b ${right ? 'me' : 'ad'}"><p>${esc(x.t)}</p><small>${fromStu ? 'শিক্ষার্থী' : 'মাদরাসা'} · ${smTm(x.at)}</small></div>`;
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
  window.smRefresh = () => { smLoad(true); toast('হালনাগাদ হচ্ছে…') };
  let smSending = 0;
  window.smSend = e => {
    e.preventDefault();
    if (smSending) return false;
    const f = e.target, tx = String(f.m.value || '').trim().slice(0, 600); if (!tx) return false;
    if (!smOk()) { toast('ডেমো অবস্থায় মেসেজ পাঠানো যায় না', 1); return false }
    if (!navigator.onLine) { toast('ইন্টারনেট নেই — চালু হলে আবার পাঠান', 1); return false }
    const s = spP().s || {}; if (!s.id || !safeId(s.id)) { toast('আপনার অ্যাকাউন্টের সাথে শিক্ষার্থী যুক্ত নেই', 1); return false }
    const b = f.querySelector('button'), lb = b.textContent, m = smMk(tx), base = SM && Date.now() - smLast < 120000 ? SM : null;
    smSending = 1; b.disabled = true; b.textContent = '⏳ পাঠানো হচ্ছে…';
    /* সাথে সাথে বাবল দেখানো ও বক্স খালি করা — যেন ট্যাপ কাজ করেছে বোঝা যায় */
    SM = { q: ((SM ? SM.q : [])).concat([m]).slice(-30), r: SM ? SM.r : [] }; f.m.value = ''; smStuShow();
    (async () => {
      try {
        let q, r;
        if (base) { q = base.q.concat([m]).slice(-30); r = base.r }
        else { const d = await smRead(smP() + s.id); q = (d ? smJ(d.q) : []).concat([m]).slice(-30); r = d ? smJ(d.r) : [] }
        await setDoc(smP() + s.id, { sid: s.id, nm: String(s.name || '').slice(0, 100), cls: String(s.cls || '').slice(0, 60), q: JSON.stringify(q), lq: Date.now(), st: 'new' }, ['sid', 'nm', 'cls', 'q', 'lq', 'st']);
        SM = { q, r }; smLast = Date.now(); smStuShow(); toast('মেসেজ পাঠানো হয়েছে — মাদরাসা উত্তর দিলে এখানে দেখতে পাবেন');
      } catch (x) {
        if (SM) SM = { q: SM.q.filter(y => y.id != m.id), r: SM.r }; smStuShow();
        const t = document.querySelector('.sm-f textarea'); if (t && !t.value) t.value = tx;
        toast(msgOf(x) + (/PERMISSION/i.test(String(x && (x.fs || x.message))) ? ' — Firestore rules আপডেট করেছেন কি?' : ''), 1);
      }
      smSending = 0; const b2 = document.querySelector('.sm-f button') || b; b2.disabled = false; b2.textContent = lb;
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
    <form onsubmit="return smSend(event)" class="sm-f"><textarea name="m" rows="3" maxlength="600" required placeholder="আপনার প্রশ্ন বা বিষয় লিখুন…"></textarea><button class="btn" onmousedown="event.preventDefault()">📨 মেসেজ পাঠান</button></form>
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
    if (page == 'support' && !document.querySelector('#main textarea:focus') && ![...document.querySelectorAll('#main textarea')].some(t => t.value)) render(); else smBadge();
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
  window.amReply = (e, sid) => {
    e.preventDefault(); const f = e.target, tx = String(f.m.value || '').trim().slice(0, 600); if (!tx) return false;
    if (!navigator.onLine) { toast('ইন্টারনেট নেই', 1); return false }
    const b = f.querySelector('button'), lb0 = b.textContent; b.disabled = true; b.textContent = '⏳ পাঠানো হচ্ছে…';
    (async () => {
      try {
        const cur = await smRead(smP() + sid), r = (cur ? smJ(cur.r) : []).concat([smMk(tx)]).slice(-30), more = cur && (+cur.lq || 0) > (+((AM || []).find(x => x._id == sid) || {}).lq || 0);
        await setDoc(smP() + sid, { r: JSON.stringify(r), lr: Date.now(), st: more ? 'new' : 'done' }, ['r', 'lr', 'st']);
        toast('রিপ্লাই পাঠানো হয়েছে'); document.querySelectorAll('.md').forEach(x => x.remove()); amLast = 0; AM = (AM || []).filter(x => x._id != sid); await amLoad(true); if (page == 'support') render();
      } catch (x) { toast(msgOf(x), 1) }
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
        <form onsubmit="return amReply(event,'${jx(sid)}')" class="sm-f"><textarea name="m" rows="2" maxlength="600" required placeholder="রিপ্লাই লিখুন…"></textarea><button class="btn s">↩ রিপ্লাই পাঠান</button></form>
        <button class="x" onclick="amDel('${jx(sid)}',this)">🗑 মুছুন</button></details>` }).join('') || '<p class="em">এখনো কোনো মেসেজ আসেনি</p>'}</div>`;
    }
    return num + msg;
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
      <form onsubmit="return amReply(event,'${jx(sid)}')" class="sm-f"><textarea name="m" rows="3" maxlength="600" required placeholder="রিপ্লাই লিখুন…"></textarea><button class="btn">↩ রিপ্লাই পাঠান</button></form>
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
    if (isStu()) { if (page == 'support') { const t = document.getElementById('ttl'); if (t) t.textContent = 'লাইভ সাপোর্ট'; const a = document.querySelector('#side a[href="#support"]'); if (a && a.lastChild) a.lastChild.textContent = 'লাইভ সাপোর্ট' } else if (smOk()) smLoad() }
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
