/* qpaper.js — প্রশ্নপত্র মেনু (স্মার্ট পরীক্ষকের “প্রশ্নপত্র ২.০”, qpaper.html ফ্রেমে চলে) */
(function () {
  const ID = 'qpaper';
  if (NAV.every(x => x[0] != ID)) { const i = NAV.findIndex(x => x[0] == 'exams'); NAV.splice(i < 0 ? NAV.length : i + 1, 0, [ID, 'প্রশ্নপত্র', '📄']); }
  PG[ID] = () => '';

  let box = null, fr = null, owner = '';
  const theme = () => document.documentElement.dataset.theme || '';
  const post = m => { try { fr.contentWindow.postMessage(m, '*'); } catch (e) { } };
  const lk = () => K + ':qm2';                       // ডিভাইসে রাখা কপি (প্রতিষ্ঠানভিত্তিক)
  const shared = () => canW(ID);                     // অ্যাডমিন/হিসাবরক্ষক: ক্লাউডে সিঙ্ক হয়
  const load = () => {
    try { const l = JSON.parse(localStorage.getItem(lk()) || 'null'); if (l && (!shared() || l.local)) return l.d; } catch (e) { }
    return (S.qm2 || {}).d || null;
  };
  const keep = d => {
    const big = new Blob([JSON.stringify(d)]).size > 850000;   // ক্লাউডের এক রেকর্ডের সীমার নিচে
    if (shared() && !big) { try { localStorage.removeItem(lk()); } catch (e) { } S.qm2 = { d }; save(); return; }
    try { localStorage.setItem(lk(), JSON.stringify({ d, local: 1 })); if (big) toast('প্রশ্নপত্র অনেক বড় — শুধু এই ডিভাইসে সংরক্ষিত হলো'); }
    catch (e) { toast('সংরক্ষণ করা যায়নি: জায়গা শেষ'); }
  };

  addEventListener('message', e => {
    const m = e.data;
    if (!fr || e.source !== fr.contentWindow || !m || !m.qm2 || owner !== K) return;
    if (m.qm2 === 'ready') post({ qm2: 'load', d: load(), fonts: null, info: { name: S.inst, addr: (S.info || {}).addr }, theme: theme() });
    if (m.qm2 === 'save' && page === ID) keep(m.d);    // ফন্ট ফ্রেম নিজেই IndexedDB-তে রাখে
  });

  function sync() {
    const on = page === ID && !!me() && canV(ID) && FBX.pageOk(ID) && !FBX.gate();
    if (fr && (!on || owner !== K)) { box.remove(); box = fr = null; }
    $('#main').style.cssText = on ? 'min-height:0;padding-bottom:0' : '';
    if (!on) return;
    if (fr) { post({ qm2: 'theme', theme: theme() }); return; }
    owner = K;
    box = document.createElement('div');
    box.className = 'qpbox';
    fr = document.createElement('iframe');
    fr.title = 'প্রশ্নপত্র'; fr.src = 'qpaper.html';
    fr.style.cssText = 'width:100%;min-height:420px;border:0;border-radius:14px;background:#fff;display:block';
    box.appendChild(fr);
    const w = document.createElement('p'); w.className = 'em'; w.textContent = '⏳ প্রশ্নপত্র খুলছে…';
    box.prepend(w); fr.addEventListener('load', () => w.remove());
    $('#main').after(box);                            // #main-এর বাইরে, যাতে রি-রেন্ডারে লেখা হারায় না
  }
  const r0 = window.render;
  window.render = function () { const r = r0.apply(this, arguments); try { sync(); } catch (e) { console.warn('qpaper', e); } return r; };
  if (location.hash === '#' + ID) page = ID;
  render();
})();
