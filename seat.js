/* সিট বন্টন — পাশাপাশি ও সামনে-পেছনে একই শ্রেণির শিক্ষার্থী বসে না */
let stOff = [], stSeat = 2, stLine = 3, stBench = 8, stKey = null, stPlan = null;
function seatMake(list, per, lines, benches) {
  const pool = {};
  list.forEach(s => (pool[s.cls || '—'] = pool[s.cls || '—'] || []).push({ n: s.name, c: s.cls || '—', r: s.roll || '' }));
  Object.values(pool).forEach(a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } });
  const halls = [], W = per * lines; let left = list.length;
  while (left) {
    const g = [];
    for (let y = 0; y < benches && left; y++) {
      g.push(Array(W).fill(null));
      for (let x = 0; x < W && left; x++) {
        const at = (dx, dy) => ((g[y + dy] || [])[x + dx] || {}).c;
        const bad = [at(-1, 0), at(0, -1)], diag = [at(-1, -1), at(1, -1)];
        const ok = Object.keys(pool).filter(c => pool[c].length && !bad.includes(c));
        if (!ok.length) continue;                       // একই শ্রেণি পাশে পড়লে আসন ফাঁকা থাকে
        const score = c => pool[c].length - (diag.includes(c) ? .5 : 0) + Math.random() * .9;
        const c = ok.map(c => [score(c), c]).sort((a, b) => b[0] - a[0])[0][1];
        g[y][x] = pool[c].pop(); left--;
      }
    }
    halls.push(g);
  }
  return halls;
}
const stList = () => S.students.filter(s => !stOff.includes(s.cls || '—'));
const stStore = () => { try { localStorage.setItem(K + ':seat', JSON.stringify({ stOff, stSeat, stLine, stBench, stPlan })); } catch (e) { } };
function stTick(i, on) { const c = stClasses()[i]; stOff = stOff.filter(x => x != c); if (!on) stOff.push(c); stPlan = null; stStore(); render(); }
function stAll(on) { stOff = on ? [] : stClasses(); stPlan = null; stStore(); render(); }
function stNum(k, v) { v = Math.max(1, Math.min(k == 's' ? 4 : k == 'l' ? 8 : 30, parseInt(en(v)) || 1)); if (k == 's') stSeat = v; else if (k == 'l') stLine = v; else stBench = v; stPlan = null; stStore(); render(); }
function stRun() { const L = stList(); if (!L.length) return toast('কোনো শিক্ষার্থী বাছাই করা হয়নি'); stPlan = seatMake(L, stSeat, stLine, stBench); stStore(); render(); }
const stClasses = () => { const have = [...new Set(S.students.map(s => s.cls || '—'))], o = CL(); return have.sort((a, b) => o.indexOf(a) - o.indexOf(b)); };
function seatPage() {
  if (stKey !== K) { stKey = K; stOff = []; stPlan = null; try { const v = JSON.parse(localStorage.getItem(K + ':seat') || 'null'); if (v) ({ stOff, stSeat, stLine, stBench, stPlan } = v); } catch (e) { } }
  const cls = stClasses(), num = (k, l, v) => `<label style="flex:1">${l}<input type="number" inputmode="numeric" min="1" value="${v}" onchange="stNum('${k}',this.value)"></label>`;
  if (!cls.length) return `<div class="card"><p class="em">আগে শিক্ষার্থী যোগ করুন</p></div>`;
  const COL = ['#0f7a43', '#1d4ed8', '#b45309', '#a21caf', '#be123c', '#0e7490', '#4d7c0f', '#6d28d9', '#c2410c', '#334155'];
  const col = c => COL[Math.max(0, cls.indexOf(c)) % COL.length];
  const chips = cls.map((c, i) => { const on = !stOff.includes(c); return `<label style="display:flex;align-items:center;gap:6px;margin:0;width:auto;white-space:nowrap;flex-direction:row;padding:7px 12px;border-radius:99px;cursor:pointer;border:1.5px solid ${col(c)};background:${on ? col(c) : 'transparent'};color:${on ? '#fff' : col(c)};font-weight:700"><input type="checkbox" style="display:none!important" ${on ? 'checked' : ''} onchange="stTick(${i},this.checked)">${on ? '✓ ' : ''}${esc(c)} <span style="opacity:.85">${bn(S.students.filter(s => (s.cls || '—') == c).length)}</span></label>`; }).join('');
  const seat = s => s ? `<div style="flex:1;min-width:0;background:#fff;border-radius:10px;border:1px solid ${col(s.c)}55;overflow:hidden;text-align:center">
<div style="background:${col(s.c)};color:#fff;font-size:11px;font-weight:700;padding:3px 4px">${esc(s.c)}</div>
<div style="padding:6px 4px 7px;color:#14211a"><div style="font-weight:700;font-size:13px;line-height:1.35;overflow-wrap:anywhere">${esc(s.n)}</div>${s.r ? `<div style="display:inline-block;margin-top:4px;padding:1px 9px;border-radius:99px;background:${col(s.c)}1a;color:${col(s.c)};font-size:11px;font-weight:700">রোল ${bn(s.r)}</div>` : ''}</div></div>`
    : '<div style="flex:1;min-width:0;border:1.5px dashed #c5cdc8;border-radius:10px;display:flex;align-items:center;justify-content:center;color:#9aa59f;font-size:12px;min-height:66px">ফাঁকা</div>';
  const hall = (g, h) => {
    const used = g.flat().filter(Boolean), sum = cls.map(c => [c, used.filter(s => s.c == c).length]).filter(x => x[1]);
    const lines = Array.from({ length: stLine }, (_, l) => {
      const rows = g.map((r, y) => [r.slice(l * stSeat, (l + 1) * stSeat), y]).filter(([b]) => b.some(Boolean));
      return rows.length ? `<div><div style="text-align:center;font-weight:700;font-size:13px;color:#14532d;background:#e3efe7;border-radius:8px;padding:5px;margin-bottom:8px">লাইন ${bn(l + 1)}</div>${rows.map(([b, y]) => `<div style="display:flex;gap:6px;align-items:stretch;background:#efe6d6;border:1px solid #dccca9;border-bottom:4px solid #c9b284;border-radius:14px;padding:6px;margin-bottom:9px"><div style="width:22px;flex:none;display:flex;align-items:center;justify-content:center;font-weight:700;color:#7a6231;font-size:13px">${bn(y + 1)}</div>${b.map(seat).join('')}</div>`).join('')}</div>` : '';
    }).join('');
    return `<div style="background:#fbfcfb;border:1px solid #cfdcd3;border-radius:16px;overflow:hidden;margin-top:14px;color:#14211a">
<div style="background:linear-gradient(135deg,var(--p),var(--pd));color:#fff;text-align:center;padding:12px;border-bottom:3px solid #d4ab55"><div style="font-weight:700;font-size:16px">${esc(S.inst)}</div><div style="font-size:13px;opacity:.92">সিট বন্টন • হল/রুম ${bn(h + 1)} • মোট ${bn(used.length)} জন</div></div>
<div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;padding:10px 10px 0">${sum.map(([c, n]) => `<span style="font-size:12px;font-weight:700;color:${col(c)};background:${col(c)}17;border-radius:99px;padding:3px 10px">● ${esc(c)}: ${bn(n)}</span>`).join('')}</div>
<div style="margin:10px 40px;text-align:center;background:#1f2d26;color:#fff;border-radius:6px;font-size:12px;padding:4px">সামনে (বোর্ড)</div>
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(${Math.min(330, 40 + stSeat * 120)}px,1fr));gap:14px;padding:2px 10px 8px">${lines}</div></div>`;
  };
  return `<div class="card"><b>🪑 সিট বন্টন</b>
<div style="display:flex;gap:8px;margin:10px 0"><button type="button" class="btn s o" style="margin:0" onclick="stAll(true)">সব শ্রেণি</button><button type="button" class="btn s o" style="margin:0" onclick="stAll(false)">সব বাদ</button></div>
<div style="display:flex;flex-wrap:wrap;gap:8px">${chips}</div>
<div style="display:flex;gap:8px;margin-top:10px">${num('s', 'প্রতি টেবিলে জন', stSeat)}${num('l', 'টেবিলের লাইন', stLine)}${num('b', 'প্রতি লাইনে টেবিল', stBench)}</div>
<button type="button" class="btn" onclick="stRun()">🔀 ${stPlan ? 'আবার এলোমেলো বন্টন' : 'সিট বন্টন করুন'} — ${bn(stList().length)} জন</button></div>
${stPlan ? `<div class="card"><button type="button" class="btn s" onclick="stPdf()">⬇ PDF / প্রিন্ট</button>${stPlan.some(g => { const f = g.flat(), n = f.filter(Boolean).length; return f.slice(0, n).includes(null); }) ? '<p class="em">একই শ্রেণি যেন কাছে না বসে, তাই কিছু আসন ফাঁকা থাকতে পারে।</p>' : ''}<div id="stout" style="overflow-x:auto">${stPlan.map(hall).join('')}</div></div>` : ''}`;
}

/* A4 ল্যান্ডস্কেপ (842×595pt): যতগুলো হল ধরে এক পাতায়; ঘর সর্বোচ্চ ১ ইঞ্চি চওড়া */
function stFit(hs, cols) {
  let best = null;
  for (let k = 1; k <= Math.min(5, hs.length); k++) {
    const per = Math.ceil(hs.length / k), W = (806 - (k - 1) * 14) / k, cw = Math.min(72, (W - 14) / cols);
    let ch = 54;
    for (let i = 0; i < hs.length; i += per) { const col = hs.slice(i, i + per); ch = Math.min(ch, (515 - col.length * 30) / col.reduce((a, h) => a + h.rows.length, 0)); }
    const q = Math.min(cw, ch * 1.6);
    if (!best || q > best.q) best = { q, k, per, W, cw, ch };
  }
  return best;
}
async function stPdf() {
  if (!stPlan) return;
  try {
    toast('PDF তৈরি হচ্ছে…'); await document.fonts.ready;
    const cols = stSeat * stLine, cls = stClasses(), F = "'SolaimanLipi','Noto Sans Bengali',sans-serif";
    const COL = ['#0f7a43', '#1d4ed8', '#b45309', '#a21caf', '#be123c', '#0e7490', '#4d7c0f', '#6d28d9', '#c2410c', '#334155'];
    const halls = stPlan.map((g, i) => ({ no: i + 1, rows: g.filter(r => r.some(Boolean)), n: g.flat().filter(Boolean).length }));
    const pages = []; let cur = [];
    halls.forEach(h => { const f = stFit([...cur, h], cols); if (cur.length && (f.ch < 27 || f.cw < 42)) { pages.push(cur); cur = [h]; } else cur.push(h); });
    pages.push(cur);
    const P = PSZ(true), J = [];
    for (let p = 0; p < pages.length; p++) {
      const hs = pages[p], f = stFit(hs, cols), cv = document.createElement('canvas'); cv.width = P.W; cv.height = P.H;
      const x = cv.getContext('2d'); x.scale(P.W / P.pw, P.H / P.ph); x.fillStyle = '#fff'; x.fillRect(0, 0, 842, 596);
      x.textAlign = 'center'; x.textBaseline = 'middle';
      const text = (t, a, b, w, size, color) => { let z = size; do { x.font = '700 ' + z + 'px ' + F; z -= .5; } while (x.measureText(t).width > w && z > 5); x.fillStyle = color; x.fillText(t, a, b, w); };
      text((S.inst || '') + ' — সিট বন্টন', 421, 26, 800, 16, '#111');
      text('পৃষ্ঠা ' + bn(p + 1) + ' / ' + bn(pages.length), 421, 580, 300, 9, '#555');
      hs.forEach((h, i) => {
        const c = i / f.per | 0, bw = f.cw * cols + 14, left = 18 + c * (f.W + 14) + (f.W - bw) / 2;
        let y = 44 + hs.slice(c * f.per, i).reduce((a, q) => a + q.rows.length * f.ch + 30, 0);
        text('হল/রুম ' + bn(h.no) + ' • ' + bn(h.n) + ' জন • সামনে (বোর্ড) ↑', left + bw / 2, y + 12, bw, 12, '#14532d'); y += 22;
        h.rows.forEach((r, ry) => {
          text(bn(ry + 1), left + 6, y + f.ch / 2, 12, 9, '#555');
          r.forEach((s, j) => {
            const a = left + 14 + j * f.cw, m = a + f.cw / 2, color = s ? COL[Math.max(0, cls.indexOf(s.c)) % COL.length] : '#999';
            x.strokeStyle = '#555'; x.lineWidth = .7; x.strokeRect(a, y, f.cw, f.ch);
            if (j % stSeat == 0) { x.fillStyle = '#000'; x.fillRect(a - .8, y, 2, f.ch); }
            if (!s) return text('ফাঁকা', m, y + f.ch / 2, f.cw - 4, 8, color);
            const z = Math.min(12, f.ch * .3);
            text(s.c, m, y + f.ch * .2, f.cw - 4, z * .85, color);
            text(s.n, m, y + f.ch * .52, f.cw - 4, z, '#111');
            if (s.r) text('রোল ' + bn(s.r), m, y + f.ch * .82, f.cw - 4, z * .9, '#111');
          });
          y += f.ch;
        });
      });
      J.push({ w: P.W, h: P.H, d: await jpgB(cv), pw: P.pw, ph: P.ph });
    }
    await repSave(pdfFn('সিট বন্টন'), mkPdf(J)); toast('PDF তৈরি হয়েছে');
  } catch (e) { toast('PDF তৈরি হয়নি: ' + (e.message || e)); }
}
