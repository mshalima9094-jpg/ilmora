/* আরবি লেখায় সবখানে হাফস (চাইলে অন্য ফন্ট) + রসিদ এডিটরে নিজস্ব ফন্ট যোগ। এই ডিভাইসের IndexedDB-তে থাকে */
(function () {
  const R = 'U+0600-06FF,U+0750-077F,U+0870-089F,U+08A0-08FF,U+FB50-FDFF,U+FE70-FEFF';
  const q = s => String(s || '').replace(/["']/g, '').trim();
  const st = document.createElement('style');
  let ar = null, mine = [], loadedK;
  const get = async k => { try { return await idcDB('readonly', s => s.get(K + ':' + k)) } catch (e) { return null } };
  const put = (k, v) => idcDB('readwrite', s => v ? s.put(v, K + ':' + k) : s.delete(K + ':' + k));
  const dataURL = f => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(f) });
  const read = async f => { const url = await dataURL(f); await new FontFace('ilm_test', 'url("' + url + '")').load(); return { url, name: f.name.replace(/\.\w+$/, '').replace(/[<>&"']/g, '') } };

  function paint() {
    const fams = new Map();
    const add = (f, w, s) => fams.set(f + '|' + w + '|' + s, [f, w, s]);
    ['ILMAr', 'Amiri', 'Scheherazade New', 'Noto Naskh Arabic', 'Traditional Arabic', 'SolaimanLipi'].forEach(f => { add(f, 'normal', 'normal'); add(f, 'bold', 'normal') });
    for (const ss of document.styleSheets) {
      if (ss.ownerNode === st) continue;
      try {
        for (const r of ss.cssRules) {
          const f = r.type === 5 && q(r.style.getPropertyValue('font-family'));
          if (f) add(f, r.style.getPropertyValue('font-weight') || 'normal', r.style.getPropertyValue('font-style') || 'normal');
        }
      } catch (e) { }
    }
    const src = 'url("' + (ar ? ar.url : 'hafs.ttf') + '")';
    st.textContent = [...fams.values()].map(([f, w, s]) => `@font-face{font-family:"${f}";src:${src};font-weight:${w};font-style:${s};font-display:swap;unicode-range:${R}}`).join('') +
      mine.map(f => `@font-face{font-family:"${f.id}";src:url("${f.url}");font-display:swap}`).join('');
    document.body.appendChild(st);
    ['ILMAr', 'SolaimanLipi', 'Amiri'].forEach(f => document.fonts.load('20px "' + f + '"', 'ب').catch(() => { }));
  }

  function list() {
    const X = window.rcFonts; if (!X) return;
    for (let i = X.FFS.length - 1; i >= 0; i--) if (X.FFS[i][0].startsWith('uf_')) { delete X.FF[X.FFS[i][0]]; X.FFS.splice(i, 1) }
    mine.forEach(f => { const css = `'${f.id}','ILMAr','SolaimanLipi',sans-serif`; X.FFS.push([f.id, f.name, css]); X.FF[f.id] = css });
  }

  async function load() {
    loadedK = K;
    ar = await get('arfont'); mine = (await get('rcfonts')) || [];
    list(); paint();
  }

  window.arFontUp = async i => {
    const f = i.files[0]; if (!f) return;
    try { await put('arfont', await read(f)); await load(); toast('আরবি ফন্ট চালু হয়েছে'); render() }
    catch (e) { toast('এই ফাইলটি ফন্ট হিসেবে নেওয়া গেল না') }
  };
  window.arFontDel = async () => { await put('arfont', null); await load(); toast('হাফস ফন্টে ফিরেছে'); render() };
  window.arFontRow = () => `<label>আরবি লেখার ফন্ট (ডিফল্ট: হাফস)<input type="file" accept=".ttf,.otf,.woff,.woff2" onchange="arFontUp(this)"></label>` +
    (ar ? `<p class="em" style="text-align:left">চালু: ${ar.name}</p><button type="button" class="btn s o" onclick="arFontDel()">↺ হাফস ফন্ট</button>` : '');
  window.rcFontUp = async (ty, i) => {
    const f = i.files[0]; if (!f) return;
    try {
      const v = await read(f); v.id = 'uf_' + Date.now();
      await put('rcfonts', mine.concat(v)); await load();
      toast('ফন্ট যোগ হয়েছে'); rcEdSet(ty, 'ff', v.id);
    } catch (e) { toast('এই ফাইলটি ফন্ট হিসেবে নেওয়া গেল না') }
  };
  new MutationObserver(() => { if (K !== loadedK) load() }).observe(document.body, { childList: true, subtree: true });
  load();
})();
