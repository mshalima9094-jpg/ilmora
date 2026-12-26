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
${stPlan ? `<div class="card"><button type="button" class="btn s" onclick="pdfFlow($('#stout'),{land:true,title:'সিট বন্টন'})">⬇ PDF / প্রিন্ট</button>${stPlan.some(g => { const f = g.flat(), n = f.filter(Boolean).length; return f.slice(0, n).includes(null); }) ? '<p class="em">একই শ্রেণি যেন কাছে না বসে, তাই কিছু আসন ফাঁকা থাকতে পারে।</p>' : ''}<div id="stout" style="overflow-x:auto">${stPlan.map(hall).join('')}</div></div>` : ''}`;
}
