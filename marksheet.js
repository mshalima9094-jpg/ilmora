/* রেজাল্ট কার্ড: ৫টি মার্কশিট ডিজাইন (তথ্য একই, সাজ আলাদা) */
(() => {
const css = `
.xc.ms{--a:#06452f;--b:#e8f1f1;--t:#fff3b0;display:flex;padding:9mm;color:#151515}
.ms .f{flex:1;display:flex;flex-direction:column;border:4px double var(--a);padding:8mm}
.ms .h h3{font-size:var(--nm,29px)}.ms .h .ar{font-size:var(--ar,15px)}.ms .h .ad{font-size:var(--ad,14px)}.ms .h .lg{width:var(--lg,100px);height:var(--lg,100px)}.ms .in,.ms table,.ms .rs,.ms .gl,.ms .sg{zoom:var(--z,1)}
.ms .h{display:flex;align-items:center;gap:12px;text-align:center}
.ms .lg,.ms .ph{width:100px;height:100px;flex:none;display:flex;align-items:center;justify-content:center;font-size:44px}
.ms .ph{height:124px;border:1px solid #444;font-size:13px;overflow:hidden}
.ms .h img{width:100%;height:100%;object-fit:contain}
.ms .h .n{flex:1}.ms h3{margin:0;font-size:29px;color:var(--a)}.ms .n div{font-size:14px}
.ms .bn{display:flex;justify-content:space-between;background:var(--a);color:#fff;padding:10px 20px;margin:16px 0;font-weight:700;font-size:18px}.ms .bn b{color:var(--t)}
.ms .in{display:grid;grid-template-columns:1.5fr 1fr;grid-auto-flow:row;gap:6px 20px;font-size:15px}.ms .in small{display:inline-block;width:115px;font-size:14px}
.ms table{width:100%;border-collapse:collapse;margin:18px 0;font-size:15px}
.ms table th,.ms table td{border:1px solid #888!important;padding:11px 4px;text-align:center;color:#151515}
.ms table th{background:var(--b)!important;color:var(--a)!important}.ms tr.tt td{font-weight:700;background:#fdf3dc}
.ms.many table th,.ms.many table td{padding:4px 3px;font-size:13px}
.ms .rs{display:grid;grid-template-columns:1.2fr 1fr 1.6fr 1.8fr;border:1px solid #444}.ms .rs div{padding:12px 16px;border-right:1px solid #aaa}.ms .rs small{display:block;font-size:13px}.ms .rs b{font-size:21px;color:var(--a)}
.ms .rs div:last-child{background:var(--a);color:#fff;border:0}.ms .rs div:last-child b{color:var(--t);font-size:27px}
.ms .gl{display:flex;justify-content:space-between;font-size:12px;margin-top:14px}
.ms .sg{margin-top:auto;display:flex;gap:28px;padding-top:40px}.ms .sg span{flex:1;border-top:1px solid #222;text-align:center;font-size:13px;padding-top:4px}
.xc.ms2{--a:#13285c;--b:#f4ead0;--t:#f1cd6b}.ms2 .f{border:3px solid var(--a);outline:2px solid #c9a227;outline-offset:5px;border-radius:18px}.ms2 .bn{border-radius:40px;border:3px solid #c9a227}
.ms2 .in{border:1px solid #c9a227;border-radius:12px;padding:12px;background:#fffbf0}.ms2 table th,.ms2 table td{border-width:0 0 1px!important}.ms2 tbody tr:nth-child(even){background:#f3f5fb}.ms2 .rs{border:0;gap:8px}.ms2 .rs div{border:2px solid var(--a);border-radius:12px;text-align:center}
.xc.ms3{--a:#7a1436;--b:#7a1436;--t:#ffd9a0;padding:0}.ms3 .f{border:0;border-left:16mm solid var(--a);padding:12mm 10mm}.ms3 .h{flex-direction:row;text-align:left;border-bottom:5px solid var(--a);padding-bottom:12px}.ms3 .bn{background:#fbeaf0;color:var(--a);border-left:8px solid var(--a)}.ms3 .bn b{color:var(--a)}.ms3 table th{color:#fff!important}.ms3 .rs{border:2px solid var(--a)}
.xc.ms4{--a:#00696d;--b:#d5f0ee;--t:#fff}.ms4 .f{border:0;padding:0}.ms4 .h{background:linear-gradient(120deg,#004d54,#00908a);color:#fff;padding:18px;border-radius:16px}.ms4 h3,.ms4 .h{color:#fff}.ms4 .lg,.ms4 .ph{background:#fff;color:#222;border-radius:12px}.ms4 .bn{background:var(--b);color:var(--a);border-radius:10px}.ms4 .bn b{color:var(--a)}.ms4 table th,.ms4 table td{border-color:#b5dcda!important}.ms4 .rs{border:0;border-radius:14px;overflow:hidden;background:var(--b)}
.xc.ms5{--a:#111;--b:#fff;--t:#fff}.ms5 .f{border:2px solid #000;outline:6px solid #000;outline-offset:5px}.ms5 .h{flex-direction:row-reverse}.ms5 .bn{background:#fff;color:#000;border-block:3px double #000;justify-content:center;gap:30px}.ms5 .bn b{color:#000}.ms5 .in>span{border-bottom:1px dotted #555}.ms5 table th,.ms5 table td{border-color:#000!important}`;
document.head.insertAdjacentHTML('beforeend', '<style>' + css + '</style>');
const PT = { 'A+': 5, A: 4, 'A-': 3.5, B: 3, C: 2, D: 1, F: 0 };
const SZ = [['nm', 'মাদরাসার বাংলা নাম', 29, 16, 48], ['ar', 'আরবি নাম', 15, 10, 40], ['ad', 'ঠিকানা ও মোবাইল', 14, 9, 24], ['lg', 'লোগো', 100, 50, 160], ['z', 'তথ্য ও টেবিল (%)', 100, 70, 125]];
window.msSet = (k, v) => { S.info.msz = Object.assign({}, S.info.msz, { [k]: +v }); save(); render() };
window.msReset = () => { delete S.info.msz; save(); render() };
window.msUI = () => `<div><b>🔠 লেখা ও লোগো ছোট-বড়</b>${SZ.map(([k, n, d, a, b]) => { const v = (S.info.msz || {})[k] || d; return `<label>${n}: ${bn(v)}<input type="range" min="${a}" max="${b}" value="${v}" onchange="msSet('${k}',this.value)" style="width:100%"></label>` }).join('')}<button type="button" class="btn s o" onclick="msReset()">↺ আগের মাপ</button> <button type="button" class="btn s" onclick="msEdit()">✎ লেখা সাজান (সরান / বড়-ছোট)</button></div>`;
window.msCard = (k, e, r, o) => {
  const s = r.s, I = S.info, { mx, gs, P, fg } = o, f2 = v => v == null ? '-' : bn(v.toFixed(2));
  let full = 0, sum = 0, known = true;
  const rows = e.subs.map((b, i) => {
    const v = exRaw(e, s.id, i), m = +en(v) || 0, no = v === '', bad = !no && m < b.m * P / 100, g = no ? '-' : bad ? fg : gOf(e, m / b.m * 100), p = bad ? 0 : PT[g];
    full += +b.m; if (no || p == null) known = false; else sum += p;
    return `<tr><td>${bn(i + 1)}</td><td>${esc(b.n)}</td><td>${XD(b.m)}</td><td>${bn(Math.ceil(b.m * P / 100))}</td><td>${XD(mx[i])}</td><td><b>${no ? '-' : XD(m)}</b></td><td>${esc(g)}</td><td>${no ? '-' : f2(p)}</td></tr>`;
  }).join('');
  const ok = r.has && !r.fail, gpa = !r.has || !known || !e.subs.length ? null : r.fail ? 0 : sum / e.subs.length, g = r.has ? esc(ok ? r.g : fg) : '-';
  const ev = gpa == null ? '-' : gpa >= 5 ? 'অতি উত্তম' : gpa >= 4 ? 'উত্তম' : gpa >= 3 ? 'ভালো' : gpa > 0 ? 'সন্তোষজনক' : 'উন্নতি প্রয়োজন';
  const yr = e.year || I.year || '', inf = (l, v) => `<span><small>${l}</small>: <b>${v || '—'}</b></span>`;
  const z = I.msz || {}, st = SZ.filter(x => z[x[0]]).map(([x]) => `--${x}:${x === 'z' ? z[x] / 100 : z[x] + 'px'}`).join(';');
  return `<div style="${st}" class="xc ms ms${k[1]}${e.subs.length > 9 ? ' many' : ''}"><div class="f"><div class="h"><div class="lg">${I.logo ? `<img src="${esc(I.logo)}">` : '🕌'}</div><div class="n">${I.ar ? `<div class="ar" dir="rtl">${esc(I.ar)}</div>` : ''}<h3>${esc(S.inst)}</h3><div class="ad">${esc(I.addr || '')}</div><div class="ad">${I.ph ? 'মোবাইল: ' + esc(I.ph) : ''}</div></div><div class="ph">${s.photo ? `<img src="${esc(s.photo)}">` : 'ছবি'}</div></div>
<div class="bn"><span>একাডেমিক ট্রান্সক্রিপ্ট</span><b>${esc(e.name)}${yr && !String(e.name).includes(yr) ? ' – ' + esc(yr) : ''}</b></div>
<div class="in">${inf('শিক্ষার্থীর নাম', esc(s.name))}${inf('শ্রেণি', esc(e.cls))}${inf('পিতার নাম', esc(s.father || ''))}${inf('শিক্ষাবর্ষ', esc(yr))}${inf('মাতার নাম', esc(s.mother || ''))}${inf('রোল নং', xdg(esc(s.roll || '')))}</div>
<table><thead><tr>${['ক্রম', 'বিষয়ের নাম', 'পূর্ণমান', 'পাস মার্ক', 'শ্রেণি সর্বোচ্চ', 'প্রাপ্ত নম্বর', 'গ্রেড', 'পয়েন্ট'].map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows}<tr class="tt"><td colspan="2">মোট</td><td>${XD(full)}</td><td></td><td></td><td>${r.has ? XD(r.tot) : '-'}</td><td>${g}</td><td>${f2(gpa)}</td></tr></tbody></table>
<div class="rs"><div><small>ফলাফল</small><b>${!r.has ? 'অপেক্ষমাণ' : ok ? 'উত্তীর্ণ' : 'অকৃতকার্য'}</b></div><div><small>মেধাক্রম</small><b>${r.has ? bn(r.pos) : '-'}</b></div><div><small>মূল্যায়ন</small><b>${ev}</b></div><div><small>সর্বমোট ফলাফল (GPA)</small><b>${g} (${f2(gpa)})</b></div></div>
<div class="gl">${gs.map((x, i) => `<span><b>${esc(x.name)}</b> ${i && i == gs.length - 1 && x.min <= 0 ? 'পাস মার্কের কম' : bn(x.min) + '%+'}</span>`).join('')}</div>
<div class="sg"><span>ইস্যুর তারিখ</span><span>অভিভাবকের স্বাক্ষর</span><span>পরীক্ষা নিয়ন্ত্রক</span><span>প্রতিষ্ঠান প্রধান</span></div></div></div>`;
};
})();
