/* হালকা অ্যানিমেশন: শুধু transform ও opacity, সব ২২০ms-এর কম; "অ্যানিমেশন কমানো" চালু থাকলে বন্ধ */
(function () {
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  if (!Element.prototype.animate) return;
  const go = (el, frames, ms, delay) => { if (el && !still.matches) return el.animate(frames, { duration: ms, delay: delay || 0, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }); };
  const up = [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }];

  /* পাতা বদল */
  let last = null, back = false;
  addEventListener('popstate', () => { back = true; setTimeout(() => back = false, 250); }, true);
  const key = () => { let k = ''; try { k = page + '|' + (page == 'exams' ? cv : page == 'routine' ? rv : '') + '|' + location.hash; } catch (e) { } return k; };
  const r0 = window.render;
  window.render = function () {
    const r = r0.apply(this, arguments), k = key(), m = document.getElementById('main');
    const on = document.querySelector('#main .xt button.on');   // বাছাই করা ট্যাব মাঝখানে
    if (on) { const s = on.parentNode, a = on.getBoundingClientRect(), b = s.getBoundingClientRect(); s.scrollLeft += a.left + a.width / 2 - b.left - b.width / 2; }
    if (window.vtOn) { last = k; return r; }
    if (k !== last && m) {
      const first = last === null; last = k;
      if (!first) {
        const from = page == 'dash' ? 'scale(.97)' : back ? 'translateX(-28px)' : 'translateX(28px)';
        go(m, [{ opacity: 0, transform: from }, { opacity: 1, transform: 'none' }], 190);
        let list = [...m.children]; if (list.length == 1) list = [...list[0].children];
        list.slice(0, 7).forEach((c, i) => go(c, up, 180, 20 + i * 25));
      }
    }
    return r;
  };

  /* পপ-আপ: আসা ও মিলিয়ে যাওয়া */
  const isPop = n => n.nodeType == 1 && (n.classList.contains('md') || n.classList.contains('ov'));
  new MutationObserver(list => list.forEach(x => {
    x.addedNodes.forEach(n => { if (isPop(n)) go(n, [{ opacity: 0, transform: 'translateY(30px) scale(.98)' }, { opacity: 1, transform: 'none' }], 200); });
    x.removedNodes.forEach(n => {
      if (!isPop(n) || still.matches || n.getElementsByTagName('*').length > 1200) return;
      const g = n.cloneNode(true), w = document.createElement('div');   // মোড়কে রাখা, যাতে অ্যাপ একে খোলা পপ-আপ না ধরে
      g.querySelectorAll('[id]').forEach(e => e.removeAttribute('id')); g.removeAttribute('id');
      w.style.pointerEvents = 'none'; g.style.pointerEvents = 'none'; w.appendChild(g); document.body.appendChild(w);
      const a = g.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(30px) scale(.97)' }], { duration: 160, easing: 'ease-in', fill: 'forwards' });
      a.onfinish = a.oncancel = () => w.remove(); setTimeout(() => w.remove(), 400);
    });
  })).observe(document.body, { childList: true });

  /* ভাঁজ-খোলা অংশ (সেটিংস ইত্যাদি) */
  document.addEventListener('toggle', e => { const d = e.target; if (d.open) [...d.children].slice(1).forEach(c => go(c, up, 180)); }, true);

  /* চাপ দিলে ঢেউ */
  document.addEventListener('click', e => {
    if (still.matches || !e.clientX || !e.target.closest || !e.target.closest('button,.btn,summary,a,[onclick]')) return;
    const d = document.createElement('i'); d.className = 'anr'; d.style.left = e.clientX / (+document.documentElement.style.zoom || 1) + 'px'; d.style.top = e.clientY / (+document.documentElement.style.zoom || 1) + 'px';
    document.documentElement.appendChild(d);
    const a = go(d, [{ opacity: .35, transform: 'scale(.2)' }, { opacity: 0, transform: 'scale(1)' }], 220);
    a.onfinish = () => d.remove(); setTimeout(() => d.remove(), 500);
  }, true);

  const s = document.createElement('style');
  s.textContent = `.anr{position:fixed;width:90px;height:90px;margin:-45px;border-radius:50%;background:var(--p,#0a7a38);pointer-events:none;z-index:2147483000;opacity:0}
@media(prefers-reduced-motion:no-preference){button,.btn,summary,[onclick]{-webkit-tap-highlight-color:transparent}
button:active,.btn:active,summary:active{transform:scale(.96);transition:transform .08s}
.nav .shade{animation:anfade .18s}@keyframes anfade{from{opacity:0}}}
@media print{.anr{display:none}}`;
  document.head.appendChild(s);
})();
