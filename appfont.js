/* অ্যাপের ফন্ট: মাদরাসার নাম আলাদা, বাকি সব লেখা আলাদা (এই ডিভাইসের IndexedDB-তে থাকে) */
(function () {
  const have = { app: '', nmf: '' }, names = { app: '', nmf: '' };
  let style, loadedK = null, base = '';
  const key = k => K + ':' + k;
  async function load() {
    loadedK = K;
    for (const k of ['app', 'nmf']) {
      have[k] = names[k] = '';
      try {
        const v = await idcDB('readonly', s => s.get(key(k)));
        if (v) { const fam = 'ilm_' + k + '_' + Date.now(); document.fonts.add(await new FontFace(fam, v.data).load()); have[k] = fam; names[k] = v.name; }
      } catch (e) { }
    }
    paint();
  }
  function paint() {
    if (!style) { base = getComputedStyle(document.body).fontFamily; style = document.createElement('style'); }
    document.head.appendChild(style);
    const nm = (have.nmf ? "'" + have.nmf + "'," : '') + base;
    style.textContent = (have.app ? `body,body *:not(.ilm-nm){font-family:'ILMAr','${have.app}',${base}!important}` : '') +
      (have.app || have.nmf ? `html body .ilm-nm{font-family:'ILMAr',${nm}!important}` : '');
    mark();
  }
  /* পর্দার যেখানেই মাদরাসার নাম আছে, আলাদা করে চিহ্নিত করা */
  function mark() {
    const n = String((window.S || S).inst || '').trim();
    if (!n || !(have.app || have.nmf)) return;
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), found = [];
    while (w.nextNode()) {
      const t = w.currentNode, p = t.parentElement;
      if (t.data.includes(n) && p && !p.closest('.ilm-nm,script,style,textarea,select,svg')) found.push(t);
    }
    found.forEach(t => {
      const f = document.createDocumentFragment();
      t.data.split(n).forEach((part, i) => {
        if (i) { const s = document.createElement('span'); s.className = 'ilm-nm'; s.textContent = n; f.append(s); }
        if (part) f.append(part);
      });
      t.replaceWith(f);
    });
  }
  let due = 0;
  new MutationObserver(() => {
    if (due) return;
    due = requestAnimationFrame(() => { due = 0; if (K !== loadedK) load(); else mark(); });
  }).observe(document.body, { childList: true, subtree: true, characterData: true });

  window.appFontUp = async (k, i) => {
    const f = i.files[0]; if (!f) return;
    try {
      const data = await f.arrayBuffer();
      await new FontFace('ilm_test', data.slice(0)).load();
      await idcDB('readwrite', s => s.put({ data, name: f.name }, key(k)));
      await load(); toast('ফন্ট চালু হয়েছে'); render();
    } catch (e) { toast('এই ফাইলটি ফন্ট হিসেবে নেওয়া গেল না'); }
  };
  window.appFontDel = async k => { await idcDB('readwrite', s => s.delete(key(k))); await load(); toast('ডিফল্ট ফন্টে ফিরেছে'); render(); };
  window.appNameFont = () => have.nmf;
  const row = (k, label) => `<label>${label}<input type="file" accept=".ttf,.otf,.woff,.woff2" onchange="appFontUp('${k}',this)"></label>` +
    (have[k] ? `<p class="em" style="text-align:left">চালু: ${esc(names[k])}</p><button type="button" class="btn s o" onclick="appFontDel('${k}')">↺ ডিফল্ট ফন্ট</button>` : '');
  window.appFontUI = () => `<div class="card"><b>🖋️ ফন্টের ধরন</b>${row('nmf', 'মাদরাসার নামের ফন্ট')}${row('app', 'বাকি সব লেখার ফন্ট')}${window.arFontRow ? arFontRow() : ''}<p class="em" style="text-align:left">.ttf / .otf / .woff ফাইল। শুধু এই ডিভাইসে প্রযোজ্য।</p></div>`;
  load().then(() => render());
})();
