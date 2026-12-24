/* ILMORA — ZKTeco হাজিরা মেশিন রিসিভার (Cloudflare Worker + D1, কার্ড ছাড়াই ফ্রি প্ল্যানে চলে)
 *
 * মেশিন  ──(ADMS/Push)──▶  এই Worker  ──▶  D1 (punches)
 * অ্যাপ  ──(/api/pull)──▶  এই Worker  ──▶  নতুন পাঞ্চ নামায়, হাজিরায় বসিয়ে /api/ack দিয়ে মুছে দেয়
 *
 * Worker-এর Settings → Bindings → D1 database: Variable name = DB
 * (ঐচ্ছিক) Settings → Variables → SETUP_CODE = আপনার গোপন সেটআপ কোড (এটা থাকলে শুধু কোড জানা মাদরাসাই মেশিন যোগ করতে পারবে)
 */
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'POST, OPTIONS', 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400' };
const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', ...CORS } });
const T = (s, c = 200) => new Response(s, { status: c, headers: { 'content-type': 'text/plain' } });
const SN_RE = /^[A-Za-z0-9_-]{4,40}$/, TK_RE = /^[A-Za-z0-9]{20,64}$/;
const KEEP_MS = 7 * 864e5;                 // অ্যাপ না নিলে ৭ দিন পর পাঞ্চ মুছে যায়
const OPTS = sn => ['GET OPTION FROM:' + sn, 'ATTLOGStamp=None', 'OPERLOGStamp=9999', 'ATTPHOTOStamp=None', 'ErrorDelay=60', 'Delay=30', 'TransTimes=00:00;14:05', 'TransInterval=1', 'TransFlag=1111000000', 'Realtime=1', 'Encrypt=None', ''].join('\n');
const TS = /(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2}:\d{2})/;

async function sha(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('') }
async function authed(env, list) {         // [{sn,tk}] → যাদের কী মিলেছে তাদের sn তালিকা
  const ok = [];
  for (const d of (Array.isArray(list) ? list : []).slice(0, 12)) {
    if (!d || !SN_RE.test(d.sn || '') || !TK_RE.test(d.tk || '')) continue;
    const r = await env.DB.prepare('SELECT th FROM devices WHERE sn=?').bind(d.sn).first();
    if (r && r.th === await sha(d.tk)) ok.push(d.sn);
  }
  return ok;
}
const ph = n => Array(n).fill('?').join(',');

async function api(path, req, env) {
  let b = {}; try { b = JSON.parse(await req.text() || '{}') } catch (e) { return J({ e: 'bad json' }, 400) }
  const now = Date.now();
  if (path === '/api/claim') {             // মেশিন যোগ: প্রথম যে কী দিয়ে দাবি করবে সেটাই মালিক
    const { sn, tk } = b; if (!SN_RE.test(sn || '') || !TK_RE.test(tk || '')) return J({ e: 'সিরিয়াল বা কী ঠিক নয়' }, 400);
    if (env.SETUP_CODE && b.code !== env.SETUP_CODE) return J({ e: 'সেটআপ কোড ভুল' }, 403);
    const th = await sha(tk), r = await env.DB.prepare('SELECT th FROM devices WHERE sn=?').bind(sn).first();
    if (r) return r.th === th ? J({ ok: 1 }) : J({ e: 'এই মেশিন আগেই অন্যের নামে নিবন্ধিত' }, 409);
    const c = await env.DB.prepare('SELECT COUNT(*) n FROM devices').first();
    if (c && c.n >= 300) return J({ e: 'সীমা পূর্ণ' }, 429);
    await env.DB.prepare('INSERT INTO devices(sn,th,seen,at) VALUES(?,?,0,?)').bind(sn, th, now).run();
    return J({ ok: 1 });
  }
  if (path === '/api/unclaim') {
    const ok = await authed(env, [{ sn: b.sn, tk: b.tk }]); if (!ok.length) return J({ e: 'অনুমতি নেই' }, 403);
    await env.DB.batch([env.DB.prepare('DELETE FROM punches WHERE sn=?').bind(b.sn), env.DB.prepare('DELETE FROM devices WHERE sn=?').bind(b.sn)]);
    return J({ ok: 1 });
  }
  if (path === '/api/pull') {
    const ok = await authed(env, b.d); if (!ok.length) return J({ p: [], seen: {} });
    const rows = await env.DB.prepare('SELECT id,sn,pin,ts FROM punches WHERE sn IN (' + ph(ok.length) + ') ORDER BY ts ASC, id ASC LIMIT 1000').bind(...ok).all();
    const sv = await env.DB.prepare('SELECT sn,seen FROM devices WHERE sn IN (' + ph(ok.length) + ')').bind(...ok).all();
    const seen = {}; (sv.results || []).forEach(x => seen[x.sn] = x.seen);
    return J({ p: rows.results || [], seen });
  }
  if (path === '/api/ack') {
    const ok = await authed(env, b.d); if (!ok.length) return J({ ok: 1, n: 0 });
    const ids = (Array.isArray(b.ids) ? b.ids : []).map(x => +x).filter(x => Number.isInteger(x) && x > 0).slice(0, 2000), st = [];
    for (let i = 0; i < ids.length; i += 40) { const ch = ids.slice(i, i + 40); st.push(env.DB.prepare('DELETE FROM punches WHERE id IN (' + ph(ch.length) + ') AND sn IN (' + ph(ok.length) + ')').bind(...ch, ...ok)) }
    if (st.length) await env.DB.batch(st);
    return J({ ok: 1, n: ids.length });
  }
  return J({ e: 'not found' }, 404);
}

async function iclock(url, req, env) {     // ZKTeco ADMS (Push) প্রোটোকল
  const sn = String(url.searchParams.get('SN') || '').trim();
  if (!SN_RE.test(sn)) return T('ERROR', 400);
  const dv = await env.DB.prepare('SELECT sn FROM devices WHERE sn=?').bind(sn).first();
  if (!dv) return T('UNREGISTERED', 403);  // অ্যাপে সিরিয়াল যোগ না হলে মেশিন ডেটা পাঠিয়ে রাখে, আমরা নিই না
  const now = Date.now(); await env.DB.prepare('UPDATE devices SET seen=? WHERE sn=? AND seen<?').bind(now, sn, now - 60000).run();
  const p = url.pathname.toLowerCase();
  if (p.endsWith('/cdata')) {
    if (req.method === 'GET') return T(OPTS(sn));
    if (String(url.searchParams.get('table') || '').toUpperCase() === 'ATTLOG') {
      const rows = [];
      for (const raw of (await req.text()).split(/\r?\n/)) {
        const line = raw.trim(), m = TS.exec(line); if (!m) continue;
        const pin = line.split(/\s+/)[0]; if (!pin || /^\d{4}-\d{2}-\d{2}/.test(pin)) continue;
        rows.push([sn, pin.slice(0, 30), m[1] + ' ' + m[2], now]);
        if (rows.length >= 2000) break;
      }
      for (let i = 0; i < rows.length; i += 50)
        await env.DB.batch(rows.slice(i, i + 50).map(r => env.DB.prepare('INSERT OR IGNORE INTO punches(sn,pin,ts,at) VALUES(?,?,?,?)').bind(...r)));
      if (rows.length) await env.DB.prepare('DELETE FROM punches WHERE at<?').bind(now - KEEP_MS).run();
      return T('OK:' + rows.length);
    }
    return T('OK');
  }
  return T('OK');                          // getrequest / devicecmd ইত্যাদি
}

export default {
  async fetch(req, env) {
    try {
      const url = new URL(req.url);
      if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
      if (url.pathname.startsWith('/api/') && req.method === 'POST') return await api(url.pathname, req, env);
      if (url.pathname.startsWith('/iclock/')) return await iclock(url, req, env);
      return T('ILMORA machine receiver');
    } catch (e) { return T('ERROR', 500) }
  }
};
