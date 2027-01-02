/* ডার্ক মোড: সব থিমে লেখা/আইকন সাদা (আয় সবুজ ও ব্যয় লাল বাদে) */
(() => {
const H = document.documentElement, SKIP = '.xc,.xpg,#pa,.rcw,.g,.rd,[class^="dz"],[class^="idc"],[class*=" dz"],[class*=" idc"]';
document.head.insertAdjacentHTML('beforeend', `<style>html[data-theme=dark] .dkw{color:#fff!important;-webkit-text-fill-color:#fff!important}
html[data-theme=dark] input.dkw::placeholder{color:#c9c9d4!important;-webkit-text-fill-color:#c9c9d4!important}
html[data-theme=dark] .dkf{fill:#fff!important}html[data-theme=dark] .dks{stroke:#fff!important}
html[data-theme=dark] .dkbg{background:#171922!important}
html[data-theme=dark] details.acc>summary .acci{background:#fff!important}
.dkscan *{transition:none!important}</style>`);
const rgb = c => { const m = String(c).match(/[\d.]+/g); if (!m || !/^rgb/.test(c)) return null; return [+m[0], +m[1], +m[2], m[3] === undefined ? 1 : +m[3]] };
const lum = c => (.299 * c[0] + .587 * c[1] + .114 * c[2]) / 255;
const onLight = el => { for (; el && el !== document.body; el = el.parentElement) { const s = getComputedStyle(el), b = rgb(s.backgroundColor); if (b && b[3] > .5) return lum(b) > .6 } return false };
let mo, t;
function scan() {
  mo.disconnect(); H.classList.add('dkscan');
  document.querySelectorAll('.dkw,.dkf,.dks,.dkbg').forEach(e => e.classList.remove('dkw', 'dkf', 'dks', 'dkbg'));
  if (H.dataset.theme === 'dark') {
    const p = document.createElement('i'); document.body.appendChild(p);
    const keep = ['--g', '--r'].map(v => { p.style.color = `var(${v})`; return getComputedStyle(p).color }); p.remove();
    const all = document.body.querySelectorAll('*');
    const home = document.body.classList.contains('on-dash');
    all.forEach(el => { if (!(home || el.closest('.top')) || el.closest(SKIP) || el.closest('#bnav') || /^(IMG|INPUT)$/.test(el.tagName)) return; const b = rgb(getComputedStyle(el).backgroundColor); if (b && b[3] > .5 && lum(b) > .8) el.classList.add('dkbg') });
    all.forEach(el => {
      if (el.closest(SKIP)) return;
      const svg = el.ownerSVGElement, field = /^(INPUT|SELECT|TEXTAREA|SUMMARY|BUTTON)$/.test(el.tagName);
      if (!svg && !field && ![...el.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim())) return;
      const s = getComputedStyle(el);
      if (onLight(el)) return;
      if (svg) { const f = rgb(s.fill), k = rgb(s.stroke); if (f && f[3] && lum(f) < .75 && !keep.includes(s.fill)) el.classList.add('dkf'); if (k && k[3] && lum(k) < .75 && !keep.includes(s.stroke)) el.classList.add('dks'); return }
      const c = rgb(s.color); if (c && !keep.includes(s.color) && (lum(c) < .93 || /text/.test(s.webkitBackgroundClip))) el.classList.add('dkw');
    });
  }
  void document.body.offsetWidth; H.classList.remove('dkscan'); watch();
}
const later = () => { clearTimeout(t); t = setTimeout(scan, 60) };
const watch = () => { mo.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] }); mo.observe(H, { attributes: true, attributeFilter: ['data-theme', 'style'] }) };
addEventListener('DOMContentLoaded', () => { mo = new MutationObserver(later); scan() });
})();
