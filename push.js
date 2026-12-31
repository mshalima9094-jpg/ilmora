/* ওয়েব পুশ নোটিফিকেশন (অভিভাবক/শিক্ষার্থীর ফোনে, অ্যাপ বন্ধ থাকলেও) */
(function () {
  const U = 'https://ilmora-machine.hmdmamun281.workers.dev/push/', F = 'ilmora-push';
  const can = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  const call = async (p, b) => { const r = await fetch(U + p, b ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) } : {}); const j = await r.json(); if (!r.ok) throw new Error(j.e || r.status); return j };
  const flag = v => { try { if (v === undefined) return localStorage.getItem(F); v ? localStorage.setItem(F, v) : localStorage.removeItem(F) } catch (e) { return null } };
  const b64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));

  window.pushOn = async function () {
    try {
      if (!can) return toast('এই ফোন/ব্রাউজারে সমর্থন নেই। iPhone হলে আগে Add to Home Screen করুন', 1);
      if (await Notification.requestPermission() != 'granted') return toast('ফোনের সেটিংস থেকে নোটিফিকেশনের অনুমতি দিন', 1);
      const x = await pushCtx(); if (!x || !x.sids.length) return toast('শিক্ষার্থী অ্যাকাউন্ট দিয়ে লগইন করুন');
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription() || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64((await call('key')).key) });
      for (const sid of x.sids) await call('sub', { t: x.t, sid, idt: x.idt, ep: sub.endpoint });
      flag(x.sids.join()); toast('নোটিফিকেশন চালু হয়েছে'); render();
    } catch (e) { toast('চালু করা যায়নি: ' + e.message, 1) }
  };
  async function pushOff() {
    if (!flag()) return; flag('');
    try { const s = await (await navigator.serviceWorker.ready).pushManager.getSubscription(); if (s) { await s.unsubscribe(); await call('unsub', { ep: s.endpoint }) } } catch (e) { }
  }
  const lo = window.logout; if (lo) window.logout = function (...a) { pushOff(); return lo.apply(this, a) };

  /* অ্যাডমিন/হিসাবরক্ষকের ডিভাইস থেকে তথ্য প্রকাশের পরই নতুন বার্তা পাঠানো হয় */
  let Q = [], timer;
  window.pushSend = function (sid, nt) {
    const min = Date.now() - 36 * 36e5, items = (nt || []).filter(n => n.at > min && n.at < Date.now() + 864e5).slice(0, 5);
    if (items.length) Q.push({ sid, items: items.map(n => ({ nid: String(n.id), body: String(n.tx).slice(0, 300) })) });
    clearTimeout(timer); timer = setTimeout(flush, 800);
  };
  window.pushFlush = () => { clearTimeout(timer); flush() };
  let sending = 0;
  async function flush() {
    if (sending) return; sending = 1;
    try {
      while (Q.length) { const x = await pushCtx(); if (!x) return; await call('send', { t: x.t, idt: x.idt, title: String(S.inst || 'ILMORA').slice(0, 80), list: Q.slice(0, 8) }); Q.splice(0, 8) }
    } catch (e) { console.warn('push', e) }
    sending = 0;
  }

  const card = () => !can || (flag() && Notification.permission == 'granted') ? '' : '<div class="card pshc" style="margin:0 0 10px"><b>🔔 হাজিরা ও নোটিশের খবর ফোনে পান</b><button type="button" class="btn" style="margin-top:8px" onclick="pushOn()">নোটিফিকেশন চালু করুন</button></div>';
  /* সাম্প্রতিক বকেয়া রিমাইন্ডার শিক্ষার্থীর হোমে মেসেজ আকারে */
  const remCard = () => { const n = ((S._pj && S._pj.nt) || []).find(x => String(x.id).startsWith('rm') && Date.now() - x.at < 15 * 864e5); return n ? '<div class="card" style="margin:0 0 10px;border:2px solid #e11d48"><b>⏰ বকেয়া রিমাইন্ডার</b><p style="margin:6px 0 0">' + esc(n.tx) + '</p></div>' : '' };
  if (typeof SPG == 'object' && SPG.dash) { const f = SPG.dash; SPG.dash = function (...a) { return remCard() + f.apply(this, a) } }
  if (typeof SPG == 'object') ['dash', 'notifs'].forEach(k => { const f = SPG[k]; if (f) SPG[k] = function (...a) { return card() + f.apply(this, a) } });
  render();
})();
