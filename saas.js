/* ILMORA SaaS লেয়ার — Firebase Authentication + Firestore (REST), মাল্টি-মাদরাসা, অফলাইন-ফার্স্ট
   Spark Plan-এ চলে: Cloud Functions বা Billing লাগে না।
   মূল অ্যাপের (index.html) গ্লোবাল ভ্যারিয়েবল ও ফাংশন ব্যবহার করে; index.html-এর শেষে লোড হয়। */
(function () {
'use strict';
const W = window;
const GMAIL_ONLY = true;                       // false করলে যেকোনো বৈধ ইমেইল চলবে
const emKey = s => String(s || '').trim().toLowerCase();
const emOk = e => GMAIL_ONLY ? /^[a-z0-9][a-z0-9._+-]{2,63}@gmail\.com$/.test(e) : /^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/.test(e);
const EMMSG = GMAIL_ONLY ? 'সঠিক Gmail ঠিকানা দিন (যেমন name@gmail.com)' : 'সঠিক ইমেইল ঠিকানা দিন';
const SDOM = '@stu.ilmora.app';                 // শিক্ষার্থীর লগইন: মোবাইল/Gmail থেকে তৈরি অভ্যন্তরীণ Auth ঠিকানা (কোনো মেইল যায় না)
const stuKey = raw => { const x = String(raw || '').trim().toLowerCase(); const m = emKey(x); if (m.includes('@')) return emOk(m) ? 'g-' + m.replace('@', '_at_') : ''; const p = phKey(x); return /^01\d{9}$/.test(p) ? 'p' + p : '' };
const ADOM = '@adm.ilmora.app';                 // সুপার অ্যাডমিনের তৈরি মাদরাসা-অ্যাডমিনের অভ্যন্তরীণ Auth ঠিকানা (Gmail যাচাই লাগে না; গ্রাহক নিজের Gmail + পাসওয়ার্ডেই ঢোকেন)
const admKey = em => 'a-' + emKey(em).replace('@', '_at_');
const stuEm = (k, v) => k + '.' + (v || 0) + (String(k).startsWith('a-') ? ADOM : SDOM);
const isStuEm = e => String(e || '').endsWith(SDOM) || String(e || '').endsWith(ADOM);
const REGK = 'ilmora-reg';                      // নিবন্ধনের তথ্য (Gmail যাচাইয়ের পর মাদরাসা তৈরি হবে)
const CF_URL = '';                              // Cloudflare Worker-এর ঠিকানা (README দেখুন); ফাঁকা থাকলে ফাইল স্টোরেজ বন্ধ
const RC = { admin: 'অ্যাডমিন', accountant: 'হিসাবরক্ষক', teacher: 'শিক্ষক', student: 'শিক্ষার্থী' };
const RCI = { 'অ্যাডমিন': 'admin', 'হিসাবরক্ষক': 'accountant', 'শিক্ষক': 'teacher', 'শিক্ষার্থী': 'student' };
const RECC = ['students', 'teachers', 'tx', 'notices', 'exams', 'hifz', 'leaves', 'smsq', 'routine', 'examRt', 'homework', 'course'];
const CNK = ['prod', 'sales', 'buys', 'exp', 'cust', 'led', 'cash', 'ret'];
const MONEYC = ['tx', 'course'].concat(CNK.map(k => 'cn.' + k));   // আর্থিক রেকর্ড: firestore.rules-এর isMoney(t) সীমার সাথে মিলিয়ে রাখা
const MAPK = ['att', 'tatt', 'tattT'];
const LOCALK = ['fs'];                          // ডিভাইসভিত্তিক সেটিং: সিঙ্ক হয় না
const UNS = ['notices', 'leaves', 'smsq', 'homework'];      // নতুনটি আগে দেখানো হয় (unshift)
const CKEY = 'ilmora-ctx2', OFFL = 'ilmora-offl', MIGK = 'ilmora-mig';
const DAY = 864e8;                              // ১ দিন, মাইক্রোসেকেন্ডে

/* ---------- ছোট সহায়ক ---------- */
const jp = (s, d) => { try { const v = JSON.parse(s); return v == null ? d : v } catch (e) { return d } };
const ls = { g: k => { try { return localStorage.getItem(k) } catch (e) { return null } }, s: (k, v) => { try { localStorage.setItem(k, v); return true } catch (e) { return false } }, r: k => { try { localStorage.removeItem(k) } catch (e) { } } };
const hs = s => { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0, c; i < s.length; i++) { c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677) } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36) };
const AL = 'abcdefghjkmnpqrstuvwxyz23456789';
const rnd = n => { const a = new Uint8Array(n); crypto.getRandomValues(a); return Array.from(a, x => AL[x % AL.length]).join('') };
const phKey = s => { let p = en(String(s || '')).replace(/\D/g, ''); if (/^8801\d{9}$/.test(p)) p = p.slice(2); return p };
const phOk = p => /^\d{6,15}$/.test(p);
const safeId = s => /^[\w\-]{1,60}$/.test(String(s));
const now = () => Date.now();
const ro = s => new Promise(r => setTimeout(r, s));

/* ---------- Firestore / Auth REST ---------- */
const FS = () => 'https://firestore.googleapis.com/v1/projects/' + CC.pid + '/databases/(default)/documents';
const IDT = 'https://identitytoolkit.googleapis.com/v1/accounts:';
const F = v => typeof v === 'string' ? { stringValue: v } : typeof v === 'boolean' ? { booleanValue: v } : typeof v === 'number' ? (Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v }) : v == null ? { nullValue: null } : Array.isArray(v) ? { arrayValue: { values: v.map(F) } } : { mapValue: { fields: toF(v) } };
const toF = o => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined).map(([k, v]) => [k, F(v)]));
const U = f => f == null ? null : 'stringValue' in f ? f.stringValue : 'integerValue' in f ? Number(f.integerValue) : 'doubleValue' in f ? f.doubleValue : 'booleanValue' in f ? f.booleanValue : 'arrayValue' in f ? (f.arrayValue.values || []).map(U) : 'mapValue' in f ? fromF(f.mapValue.fields || {}) : null;
const fromF = fs => Object.fromEntries(Object.entries(fs || {}).map(([k, v]) => [k, U(v)]));
const dd = d => d ? Object.assign(fromF(d.fields), { _id: decodeURIComponent(d.name.split('/').pop()) }) : null;

async function fr(u, o) { const r = await fetch(u, o); const j = await r.json().catch(() => ({})); return { ok: r.ok, s: r.status, j } }
function ferr(r) { const e = (r.j && r.j.error) || {}; const x = new Error(e.status || e.message || ('HTTP ' + r.s)); x.http = r.s; x.fs = e.status || ''; x.msg = e.message || ''; return x }
W.pushCtx = async () => {
  if (!TN || !CTX) return null;
  const sids = CTX.role === 'student' ? [...new Set([CTX.sid, ...((TM && memSids(TM)) || [])])].filter(Boolean) : [];
  return { t: TN, sids, idt: await token() };
};
async function api(method, path, body, qs) {
  const t = await token();
  const r = await fr(FS() + (path[0] === ':' ? path : '/' + path) + (qs || ''), { method, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + t }, body: body ? JSON.stringify(body) : undefined });
  if (r.s == 404) return null;
  if (!r.ok) throw ferr(r);
  return r.j;
}
const getDoc = async p => dd(await api('GET', p));
async function pubGet(p) { const r = await fr(FS() + '/' + p); if (r.s == 404) return null; if (!r.ok) throw ferr(r); return dd(r.j) }
const setDoc = (p, o, mask, qs) => api('PATCH', p, { fields: toF(o) }, (mask ? '?' + mask.map(k => 'updateMask.fieldPaths=' + encodeURIComponent(k)).join('&') : '') + (qs ? (mask ? '&' : '?') + qs : ''));
const createDoc = (p, o) => api('PATCH', p, { fields: toF(o) }, '?currentDocument.exists=false');
const delDoc = p => api('DELETE', p);
async function listDocs(path, max) {
  const out = []; let tok = '';
  do { const j = await api('GET', path, null, '?pageSize=300' + (tok ? '&pageToken=' + encodeURIComponent(tok) : '')); if (!j) break; (j.documents || []).forEach(d => out.push(dd(d))); tok = j.nextPageToken || ''; if (max && out.length >= max) break } while (tok);
  return out;
}
async function runQuery(parent, sq) { const j = await api('POST', parent + ':runQuery', { structuredQuery: sq }); return j || [] }
const docName = p => 'projects/' + CC.pid + '/databases/(default)/documents/' + p;
const commit = ws => api('POST', ':commit', { writes: ws });

async function rawSignUp(em, pw) {
  const r = await fr(IDT + 'signUp?key=' + CC.key, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: em, password: pw, returnSecureToken: true }) });
  if (!r.ok) throw new Error((r.j.error && r.j.error.message) || 'HTTP ' + r.s);
  return { uid: r.j.localId, tok: r.j.idToken, rt: r.j.refreshToken };
}
async function rawSignIn(em, pw) {
  const r = await fr(IDT + 'signInWithPassword?key=' + CC.key, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: em, password: pw, returnSecureToken: true }) });
  if (!r.ok) throw new Error((r.j.error && r.j.error.message) || 'HTTP ' + r.s);
  return { uid: r.j.localId, tok: r.j.idToken };
}
async function rawDelete(tok) { await fr(IDT + 'delete?key=' + CC.key, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken: tok }) }) }
async function oob(type, o) {       // ইমেইল যাচাই / পাসওয়ার্ড রিসেটের মেইল পাঠানো (Firebase নিজেই পাঠায়)
  const r = await fr(IDT + 'sendOobCode?key=' + CC.key, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ requestType: type }, o)) });
  if (!r.ok) throw new Error((r.j.error && r.j.error.message) || 'HTTP ' + r.s);
}
async function lookupEv(tok) {      // ইমেইল যাচাই হয়েছে কি না
  const r = await fr(IDT + 'lookup?key=' + CC.key, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken: tok }) });
  if (!r.ok) throw new Error((r.j.error && r.j.error.message) || 'HTTP ' + r.s);
  return !!((r.j.users || [])[0] || {}).emailVerified;
}
const isBad = x => /INVALID_LOGIN_CREDENTIALS|INVALID_PASSWORD|EMAIL_NOT_FOUND|INVALID_EMAIL|MISSING_PASSWORD/.test(String(x && x.message));
const isNet = x => /Failed to fetch|NetworkError|Load failed|network/i.test(String(x && x.message));
const msgOf = x => { const m = String(x && x.message || x); return /TOO_MANY_ATTEMPTS/.test(m) ? 'অনেকবার ভুল চেষ্টা হয়েছে; কিছুক্ষণ পরে আবার চেষ্টা করুন' : /EMAIL_EXISTS/.test(m) ? 'এই Gmail দিয়ে আগেই অ্যাকাউন্ট আছে; লগইন করুন' : /INVALID_EMAIL/.test(m) ? 'ইমেইল ঠিকানা সঠিক নয়' : /WEAK_PASSWORD/.test(m) ? 'পাসওয়ার্ড দুর্বল' : isNet(x) ? 'ইন্টারনেট সংযোগ নেই' : /PERMISSION_DENIED|insufficient/i.test(m) ? 'অনুমতি নেই (Firestore Rules)' : /OPERATION_NOT_ALLOWED/.test(m) ? 'Firebase Console-এ Email/Password লগইন চালু করুন' : m };

/* ---------- সেশন / কনটেক্সট ---------- */
let CTX = null;     // {uid,em,ph,name,sa,tid,role,sid,mc,none,tn}
let TM = null;      // মাদরাসার তথ্য {id,name,st,plan,exp,own}
let PLANS = null;   // প্যাকেজ (ক্যাশ)
let MEM = null;     // সদস্য তালিকা (অ্যাডমিন)
let PORTAL = null;  // শিক্ষার্থী পোর্টালের ফলাফল
let SESSPW = '';    // শুধু মেমরিতে (পেজ রিলোডে মুছে যায়)
const kFor = () => !TN ? tKey('') : (CTX && CTX.role === 'student' && !CTX.sa) ? tKey(TN) + ':stu:' + CTX.uid : tKey(TN);
const ctxSave = () => { if (CTX && CTX.demo) return; if (CTX) ls.s(CKEY, JSON.stringify({ CTX, TM })); else ls.r(CKEY) };
const staff = () => CTX && !CTX.none && (CTX.sa || ['admin', 'accountant', 'teacher'].includes(CTX.role));
const isExp = () => !!(TM && TM.exp > 0 && now() > TM.exp && !(CTX && CTX.sa));
const DEFPLANS = [
  { id: 'basic', name: 'স্টার্টার (Starter)', price: 990, maxStudents: 100, maxUsers: 3, portal: false, lock: ['canteen', 'report'], order: 1, note: 'ছোট মাদরাসা / মক্তবের জন্য',
    perks: ['শিক্ষার্থী ১০০ জন পর্যন্ত', 'স্টাফ ইউজার ৩ জন (অ্যাডমিন + ২)', 'শিক্ষার্থী, শিক্ষক, হাজিরা, ফি, আয়-ব্যয়, নোটিশ, রুটিন', 'পরীক্ষা ও রেজাল্ট', 'অফলাইনে কাজ + ক্লাউড ব্যাকআপ ও সিঙ্ক'] },
  { id: 'medium', name: 'প্রফেশনাল (Professional)', price: 1290, maxStudents: 300, maxUsers: 10, portal: true, lock: ['canteen'], order: 2, note: 'মাঝারি আকারের মাদরাসার জন্য',
    perks: ['শিক্ষার্থী ৩০০ জন পর্যন্ত', 'স্টাফ ইউজার ১০ জন', 'বেসিকের সব সুবিধা', 'রিপোর্ট ও হিসাব', 'শিক্ষার্থী পোর্টাল (শিক্ষার্থী নিজের ফলাফল/তথ্য দেখবে)'] },
  { id: 'super', name: 'প্রিমিয়াম (Premium)', price: 1490, maxStudents: 0, maxUsers: 0, portal: true, lock: [], order: 3, note: 'বড় প্রতিষ্ঠানের জন্য — সীমাহীন',
    perks: ['শিক্ষার্থী ও ইউজার সীমাহীন', 'মিডিয়ামের সব সুবিধা', 'ক্যান্টিন ব্যবস্থাপনা', 'অগ্রাধিকার সাপোর্ট'] }
];
const NOPLAN = { id: 'none', name: 'নেই', price: 0, maxStudents: 0, maxUsers: 0, portal: false, lock: [], order: 0, note: '', perks: [] };
const planOf = id => (!id || id === 'none') ? NOPLAN : ((PLANS || DEFPLANS).find(p => p.id === id)) || NOPLAN;
async function plansLoad(force) {
  if (PLANS && !force) return PLANS;
  try { const l = await listDocs('plans'); PLANS = l.length ? l.map(p => Object.assign(p, { id: p._id, lock: Array.isArray(p.lock) ? p.lock : [], perks: Array.isArray(p.perks) ? p.perks : [], portal: !!p.portal })).map(p => { const u = ({basic:['বেসিক','স্টার্টার (Starter)',990],medium:['মিডিয়াম','প্রফেশনাল (Professional)',1290],super:['সুপার','প্রিমিয়াম (Premium)',1490]})[p.id]; return u && p.name === u[0] ? Object.assign(p, { name: u[1], price: u[2] }) : p }).sort((a, b) => (a.order || 0) - (b.order || 0)) : DEFPLANS.slice() } catch (e) { PLANS = PLANS || DEFPLANS.slice() }
  return PLANS;
}

function applyCtx() {
  if (!CTX || CTX.none) { TN = ''; SAF = 0; K = tKey(''); S = JSON.parse(SDEF); syReset(); return }
  SAF = CTX.sa ? 1 : 0; TN = CTX.sa ? (CTX.tn || '') : CTX.tid; K = kFor(); loadS(); syLoad(); bigLoad();
}
async function loadCtx() {
  const uid_ = CC.uid, em = CC.email;
  CC.exp = 0; ccSave(); await token();                                         // যাচাইয়ের পর নতুন টোকেন (email_verified দাবিসহ)
  const sa = isStuEm(em) ? null : await getDoc('superAdmins/' + uid_);
  if (sa) { CTX = { uid: uid_, em, sa: 1, name: sa.name || 'সুপার এডমিন', tn: '' }; TM = null; return }
  let ut = await getDoc('utn/' + uid_);
  if (!ut || !safeId(ut.t)) {
    const pr = jp(ls.g(REGK), null);                                            // যাচাইয়ের আগে দেওয়া নিবন্ধনের তথ্য থাকলে মাদরাসা এখন তৈরি হবে
    if (pr && pr.uid === uid_) { try { await regFinish(pr); ut = await getDoc('utn/' + uid_) } catch (x) { } }
  }
  if (!ut || !safeId(ut.t)) { CTX = { uid: uid_, em, none: 1 }; TM = null; return }
  const [t, m] = await Promise.all([getDoc('tenants/' + ut.t), getDoc('tenants/' + ut.t + '/members/' + uid_)]);
  if (!t || !m || m.st !== 'active' || !RC[m.role]) { CTX = { uid: uid_, em, none: 1, off: m && m.st !== 'active' ? 1 : 0 }; TM = null; return }
  CTX = { uid: uid_, em, tid: ut.t, role: m.role, name: m.name || '', sid: m.sid || '', mc: !!m.mc, vf: !!m.vf, idn: m.em || '', pm: Array.isArray(m.pm) ? m.pm : null };
  if (m.role === 'student') { CTX.sids = memSids(m); let pk = ''; try { pk = ls.g(asKey(uid_)) || '' } catch (e) { } CTX.sid = CTX.sids.includes(pk) ? pk : (CTX.sids[0] || '') }
  TM = { id: ut.t, name: t.name, st: t.status, plan: t.plan || 'none', exp: t.expiresAt || 0, own: t.ownerUid };
  CTX.tids = tnIds(ut); CTX.tns = [];
  if (m.role !== 'student' && CTX.tids.length > 1) {       // একাধিক মাদরাসা: যেগুলোতে সত্যিই সক্রিয় সদস্য সেগুলোই তালিকায়
    const r = await Promise.all(CTX.tids.map(async id => { if (id === ut.t) return { id, name: t.name || id, role: m.role, st: t.status }; try { const [t2, m2] = await Promise.all([getDoc('tenants/' + id), getDoc('tenants/' + id + '/members/' + uid_)]); return t2 && m2 && m2.st === 'active' && RC[m2.role] ? { id, name: t2.name || id, role: m2.role, st: t2.status } : null } catch (e) { return null } }));
    CTX.tns = r.filter(Boolean);
  }
}
// অনুমোদনের অপেক্ষায় থাকলে ১৫ সেকেন্ড পরপর দেখে; অনুমোদন হলেই অ্যাপ খুলে যায়
setInterval(() => { if (!document.hidden && CTX && !CTX.sa && TM && TM.st === 'pending') refreshTM(); }, 15000);
async function refreshTM() {
  if (!CTX || CTX.sa || CTX.none || !navigator.onLine || !CC.rt) return;
  try {
    const [t, m] = await Promise.all([getDoc('tenants/' + CTX.tid), getDoc('tenants/' + CTX.tid + '/members/' + CTX.uid)]);
    if (!t || !m || m.st !== 'active') { toast('আপনার অ্যাকাউন্ট বন্ধ বা সরানো হয়েছে'); return logout() }
    const wasP = TM && TM.st !== 'active', oldPlan = TM && TM.plan;
    TM = { id: CTX.tid, name: t.name, st: t.status, plan: t.plan || 'none', exp: t.expiresAt || 0, own: t.ownerUid };
    if (m.role !== CTX.role) CTX.role = m.role; if (m.role === 'student') { CTX.sids = memSids(m); if (!CTX.sids.includes(CTX.sid)) CTX.sid = CTX.sids[0] || '' } else { CTX.sids = []; CTX.sid = '' }
    CTX.mc = !!m.mc; CTX.vf = !!m.vf; CTX.name = m.name || CTX.name; ctxSave();
    if (!wasP && oldPlan !== TM.plan) { await plansLoad(true); render(); toast('প্যাকেজ হালনাগাদ হয়েছে: ' + planOf(TM.plan).name) }
    if (wasP && t.status === 'active') { applyCtx(); page = 'dash'; render(); toast('অ্যাকাউন্ট চালু হয়েছে'); setTimeout(() => sync('connect'), 100); }
  } catch (e) { if (/PERMISSION/.test(String(e.message))) { /* সদস্যপদ বাতিল */ } }
}
/* একই অভিভাবকের একাধিক সন্তান: সদস্য-ডকুমেন্টে মূল sid + অতিরিক্ত sids[] ; সক্রিয় সন্তান CTX.sid-এ থাকে */
const memSids = m => { const a = [], add = x => { x = String(x || ''); if (x && safeId(x) && !a.includes(x)) a.push(x) }; add(m && m.sid); (m && Array.isArray(m.sids) ? m.sids : []).forEach(add); return a };
const asKey = u => 'ilmora-as-' + u;
/* ---------- একাধিক মাদরাসা: utn/{uid} = { t: বর্তমান মাদরাসা, ts: [সব মাদরাসার আইডি] } ---------- */
const tnIds = ut => { const a = []; [ut && ut.t].concat(ut && Array.isArray(ut.ts) ? ut.ts : []).forEach(x => { x = String(x || ''); if (x && safeId(x) && !a.includes(x)) a.push(x) }); return a.slice(0, 20) };
const tnBtn = () => CTX && !CTX.sa && (CTX.tns || []).length > 1 ? `<button class="btn" onclick="FBX.tnSwitchUI()">🔄 অন্য মাদরাসায় যান</button>` : '';
function tnMenu() {
  if (!CTX || CTX.sa || CTX.none || CTX.demo || CTX.role === 'student') return '';
  const many = (CTX.tns || []).length > 1, can = CTX.role === 'admin' && TM && TM.own === CTX.uid;
  if (!many && !can) return '';
  return `<div class="tnb">${many ? `<button type="button" onclick="document.body.classList.remove('nav');FBX.tnSwitchUI()">🔄 মাদরাসা বদলান <b>${CTX.tns.length}</b></button>` : ''}${can ? `<button type="button" onclick="document.body.classList.remove('nav');FBX.tnAddUI()">➕ নতুন মাদরাসা যোগ করুন</button>` : ''}</div>`;
}
function tnSwitchUI() {
  const L = CTX && CTX.tns || []; if (L.length < 2) return;
  const stl = x => x === 'pending' ? 'পেমেন্টের অপেক্ষায়' : x === 'suspended' ? 'বন্ধ' : '';
  mdl('মাদরাসা বেছে নিন', `<p class="em" style="text-align:left">কোন মাদরাসার কাজ করতে চান?</p>${L.map(x => `<button type="button" class="tn-it ${x.id === CTX.tid ? 'on' : ''}" onclick="FBX.tnPick('${jx(x.id)}')"><span><b>${esc(x.name)}</b><small>${esc(RC[x.role] || x.role)}${stl(x.st) ? ' · ' + stl(x.st) : ''}</small></span>${x.id === CTX.tid ? '<i>✓</i>' : ''}</button>`).join('')}`, { nopdf: 1 });
}
async function tnPick(id) {
  document.querySelectorAll('.md').forEach(x => x.remove());
  if (!CTX || CTX.sa || !(CTX.tids || []).includes(id) || id === CTX.tid) return;
  if (!navigator.onLine) return toast('মাদরাসা বদলাতে ইন্টারনেট দরকার', 1);
  try {
    try { await sync('push') } catch (e) { }
    toast('মাদরাসা বদলানো হচ্ছে…');
    const ids = CTX.tids.slice();
    await setDoc('utn/' + CTX.uid, { t: id, ts: ids }, ['t', 'ts']);
    MEM = null; PORTAL = null; PAYS = null;
    await afterAuth(SESSPW, '');
    try { const o = jp(ls.g(OFFL), {}); if (o[CTX.uid]) { o[CTX.uid].ctx = CTX; o[CTX.uid].tm = TM; ls.s(OFFL, JSON.stringify(o)) } } catch (e) { }
  } catch (x) { toast(msgOf(x) + (/PERMISSION|অনুমতি/i.test(String(x && (x.fs || x.message)) + msgOf(x)) ? ' — Firestore rules আপডেট করে Publish করেছেন কি?' : ''), 1) }
}
function tnAddUI() {
  if (!CTX || CTX.role !== 'admin' || !TM || TM.own !== CTX.uid) return;
  mdl('নতুন মাদরাসা যোগ করুন', `<p class="em" style="text-align:left">একই লগইনে আরেকটি মাদরাসা চালাতে পারবেন। নতুন মাদরাসা প্রথমে "পেমেন্টের অপেক্ষায়" থাকবে; প্যাকেজ বেছে পেমেন্ট করলে ও যাচাই হলে চালু হবে। প্রতিটি মাদরাসার তথ্য আলাদা থাকে।</p><form onsubmit="return FBX.tnAdd(event)"><label>নতুন মাদরাসার নাম<input name="name" required maxlength="120"></label><label>এই মাদরাসায় আপনার নাম<input name="an" required maxlength="80" value="${esc(CTX.name || '')}"></label><button class="btn">✅ মাদরাসা তৈরি করুন</button></form>`, { nopdf: 1 });
}
async function tnAdd(e) {
  e.preventDefault(); if (!CTX || CTX.role !== 'admin' || !TM || TM.own !== CTX.uid) return false;
  if (!navigator.onLine) { toast('ইন্টারনেট দরকার', 1); return false }
  const d = Object.fromEntries(new FormData(e.target)), name = String(d.name || '').trim(), an = String(d.an || '').trim(); if (!name || !an) return false;
  const b = e.target.querySelector('button'); if (b) b.disabled = true;
  const u = CTX.uid, tid = 'm' + uid(), t0 = now(), ids = (CTX.tids || [CTX.tid]).concat([tid]);
  try {
    try { await sync('push') } catch (y) { }
    await setDoc('tenants/' + tid, { name, status: 'pending', plan: 'none', expiresAt: 0, ownerUid: u, createdAt: t0 });
    try {
      await setDoc('tenants/' + tid + '/members/' + u, { role: 'admin', name: an, em: CC.email, st: 'active', sid: '', mc: false, at: t0 });
      await setDoc('utn/' + u, { t: tid, ts: ids }, ['t', 'ts']);
    } catch (x) { try { await delDoc('tenants/' + tid + '/members/' + u); await delDoc('tenants/' + tid) } catch (y) { } throw x }
    document.querySelectorAll('.md').forEach(x => x.remove());
    MEM = null; PORTAL = null; PAYS = null;
    await afterAuth(SESSPW, '');
    toast('নতুন মাদরাসা তৈরি হয়েছে — এখন প্যাকেজ বেছে পেমেন্ট করুন');
  } catch (x) { toast(msgOf(x) + (/PERMISSION|অনুমতি/i.test(String(x && (x.fs || x.message)) + msgOf(x)) ? ' — Firestore rules আপডেট করে Publish করেছেন কি?' : ''), 1); if (b) b.disabled = false }
  return false;
}
let LASTID = '';
async function afterAuth(pw, em) {
  await loadCtx();
  if (pw && em && !CTX.unv) { try { const h = await hashPw(pw); const o = jp(ls.g(OFFL), {}); o[CTX.uid] = { em, id: LASTID, h, ctx: CTX, tm: TM }; ls.s(OFFL, JSON.stringify(o)) } catch (e) { } }
  SESSPW = pw || ''; APPLOCKED = false;
  ctxSave(); applyCtx(); page = CTX.sa ? 'sa' : 'dash';
  try { history.replaceState(history.state, '', '#' + page) } catch (e) { }
  render(); setTimeout(connect, 200);
}

/* ---------- লগইন (Gmail + পাসওয়ার্ড) ---------- */
async function offlineLogin(em, pw) {
  const o = jp(ls.g(OFFL), {});
  for (const k of Object.keys(o)) {
    const e = o[k];
    if ((e.em === em || (e.id && e.id === em)) && await verifyPw(pw, e.h)) { CTX = e.ctx; TM = e.tm; SESSPW = ''; APPLOCKED = false; ctxSave(); applyCtx(); page = CTX.sa ? 'sa' : 'dash'; render(); toast('অফলাইন মোডে লগইন (ইন্টারনেট এলে সিঙ্ক হবে)'); return true }
  }
  return false;
}
async function stuSignIn(raw, pw) {         // শিক্ষার্থী: মোবাইল/Gmail -> বর্তমান সংস্করণের অভ্যন্তরীণ ঠিকানা
  const k = stuKey(raw), bad = () => new Error('INVALID_LOGIN_CREDENTIALS');
  if (!k) throw bad();
  const d = await pubGet('sidx/' + encodeURIComponent(k)); if (!d) throw bad();
  await auth('signInWithPassword', stuEm(k, +d.v || 0), pw);
}
async function admSignIn(em, pw) {         // সুপার অ্যাডমিনের তৈরি অ্যাডমিন: Gmail -> অভ্যন্তরীণ ঠিকানা
  const bad = () => new Error('INVALID_LOGIN_CREDENTIALS');
  const d = await pubGet('sidx/' + encodeURIComponent(admKey(em))); if (!d) throw bad();
  await auth('signInWithPassword', stuEm(admKey(em), +d.v || 0), pw);
}
async function doLogin(raw, pw) {
  const x = String(raw || '').trim(), em = emKey(x), mail = em.includes('@'), k = stuKey(x);
  if (mail ? !emOk(em) : !k) { toast('সঠিক মোবাইল নম্বর (০১XXXXXXXXX) বা Gmail ঠিকানা দিন'); const q = new Error('q'); q.quiet = 1; throw q }
  const idn = k || em; LASTID = idn;
  if (!navigator.onLine) { if (await offlineLogin(mail ? em : idn, pw) || (mail && k && await offlineLogin(k, pw))) return; const e = new Error('bad'); e.bad = 1; throw e }
  const bad = () => { const e = new Error('bad'); e.bad = 1; return e };
  if (mail) {
    try { await auth('signInWithPassword', em, pw) }                              // মাদরাসা অ্যাডমিন / স্টাফ / সুপার অ্যাডমিন: আসল Gmail
    catch (y) { if (!isBad(y)) throw y; try { await admSignIn(em, pw) } catch (w) { if (!isBad(w)) throw w; try { await stuSignIn(em, pw) } catch (z) { if (!isBad(z)) throw z; throw bad() } } }   // না মিললে: সুপার অ্যাডমিনের তৈরি অ্যাডমিন-লগইন, তারপর Gmail দিয়ে খোলা শিক্ষার্থী-লগইন
  } else {
    try { await stuSignIn(x, pw) } catch (y) { if (!isBad(y)) throw y; throw bad() }
  }
  await afterAuth(pw, CC.email);
}
async function login(e) {
  e.preventDefault();
  const w = lkWait(); if (w > 0) { toast('অনেকবার ভুল হয়েছে; ' + w + ' সেকেন্ড পরে চেষ্টা করুন'); return false }
  const d = Object.fromEntries(new FormData(e.target)), b = e.target.querySelector('button'); if (b) b.disabled = true;
  try {
    // কিবোর্ডভেদে বাংলা/ইংরেজি সংখ্যা, বাড়তি ফাঁকা বা অদৃশ্য অক্ষর: ভুল হলে এই রূপগুলোও মিলিয়ে দেখা
    const raw = String(d.pw || ''), t = raw.replace(/[\u200B-\u200D\uFEFF]/g, '').trim(), id = String(d.em || '').replace(/[\s\u200B-\u200D\uFEFF]/g, '');
    const tries = [...new Set([raw, t, t.normalize('NFC'), en(t), t.replace(/[0-9]/g, c => '০১২৩৪৫৬৭৮৯'[c])])];
    for (let i = 0; ; i++) { try { await doLogin(id, tries[i]); break } catch (x) { if (!x.bad || i >= tries.length - 1) throw x } }
    lkOk()
  }
  catch (x) { if (x.bad) { lkFail(); toast('মোবাইল/Gmail বা পাসওয়ার্ড ভুল') } else if (x.quiet) { } else toast(msgOf(x)) }
  if (b) b.disabled = false;
  return false;
}
async function forgot() {
  const f = document.querySelector('form input[name=em]');
  let em = emKey(f && f.value);
  if (em && !em.includes('@')) return toast('শিক্ষার্থী হলে মাদরাসার অ্যাডমিনকে বলুন — তিনি পাসওয়ার্ড রিসেট করে নতুন ওয়ান-টাইম পাসওয়ার্ড দেবেন', 1);
  if (!emOk(em)) em = emKey(prompt('মাদরাসা অ্যাডমিনের Gmail ঠিকানা দিন (শিক্ষার্থীরা অ্যাডমিনের কাছে রিসেট চাইবে)'));
  if (!em) return;
  if (!emOk(em)) return toast(EMMSG);
  if (!navigator.onLine) return toast('ইন্টারনেট দরকার');
  try { await oob('PASSWORD_RESET', { email: em }) } catch (x) { if (!/EMAIL_NOT_FOUND/.test(String(x.message))) return toast(msgOf(x)) }
  toast('এই Gmail-এ অ্যাকাউন্ট থাকলে পাসওয়ার্ড রিসেটের লিংক পাঠানো হয়েছে (স্প্যাম ফোল্ডারও দেখুন)');
}
async function verResend() {
  if (!navigator.onLine) return toast('ইন্টারনেট দরকার');
  try { await oob('VERIFY_EMAIL', { idToken: await token() }); toast('যাচাইকরণ ইমেইল পাঠানো হয়েছে') } catch (x) { toast(msgOf(x)) }
}
async function verCheck() {
  if (!navigator.onLine) return toast('ইন্টারনেট দরকার');
  try { await afterAuth(SESSPW, CTX && CTX.em); if (CTX && CTX.unv) toast('এখনো যাচাই হয়নি — ইমেইলের লিংকে ক্লিক করে আবার চেষ্টা করুন') } catch (x) { toast(msgOf(x)) }
}


/* ---------- নতুন মাদরাসা নিবন্ধন ---------- */
function regUI() {
  const hasLeg = !REG.sa && (() => { const o = jp(ls.g(K0), null); return o && ((o.students || []).length || (o.teachers || []).length || (o.tx || []).length) })();
  const o = document.createElement('div'); o.className = 'md';
  o.innerHTML = `<div class="tb"><b style="font-size:18px">🏫 নতুন মাদরাসা নিবন্ধন</b><button class="btn s o" onclick="this.parentNode.parentNode.remove()">✕ বন্ধ</button></div>
  <p class="em" style="text-align:left">Gmail দিয়ে নিবন্ধন করুন। নিবন্ধন করলেই প্যাকেজের পেমেন্ট পাতা আসবে; পেমেন্ট নিশ্চিত হলে অ্যাপ চালু হবে। ${hasLeg ? '<b>এই ফোনের পুরোনো তথ্য নিরাপদে সাথে যাবে; কিছু মুছবে না।</b>' : ''}</p>
  <form onsubmit="return FBX.register(event)">${inp('মাদরাসার নাম', 'name', 'required')}${inp('অ্যাডমিনের নাম', 'an', 'required')}${inp('Gmail ঠিকানা (লগইন আইডি)', 'em', 'required type="email" inputmode="email" autocomplete="username"')}
  <label>পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)<input type="password" name="pw" required minlength="8" autocomplete="new-password"></label>
  ${hasLeg ? '<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" name="leg" value="1" checked style="width:auto"> এই ফোনের পুরোনো তথ্য সাথে নিন</label>' : ''}
  <button class="btn">নিবন্ধন করুন</button></form>`;
  document.body.append(o);
}
async function register(e) {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(e.target)), b = e.target.querySelector('button.btn'), em = emKey(d.em), pw = String(d.pw || '');
  if (!emOk(em)) { toast(EMMSG); return false }
  if (pw.length < 8 || pwWeak(pw)) { toast(PWMSG); return false }
  if (!navigator.onLine) { toast('নিবন্ধনের জন্য ইন্টারনেট দরকার'); return false }
  if (b) b.disabled = true;
  try {
    await auth('signUp', em, pw);
    ls.s(REGK, JSON.stringify({ uid: CC.uid, name: String(d.name).trim(), an: String(d.an).trim(), leg: d.leg ? '1' : '' }));
    document.querySelectorAll('.md').forEach(x => x.remove());
    toast('নিবন্ধন সম্পন্ন — প্যাকেজ বেছে পেমেন্ট করুন');
    await afterAuth(pw, em);
  } catch (x) { toast(msgOf(x)); if (b) b.disabled = false }
  return false;
}
async function regFinish(o) {            // Gmail যাচাইয়ের পর মাদরাসা + অ্যাডমিন সদস্য তৈরি (pending = পেমেন্টের অপেক্ষায়)
  const u = CC.uid, tid = 'm' + uid(), t0 = now();
  try {
    await setDoc('tenants/' + tid, { name: String(o.name).trim(), status: 'pending', plan: 'none', expiresAt: 0, ownerUid: u, createdAt: t0 });
    await setDoc('tenants/' + tid + '/members/' + u, { role: 'admin', name: String(o.an).trim(), em: CC.email, st: 'active', sid: '', mc: false, at: t0 });
    await setDoc('utn/' + u, { t: tid });
  } catch (x) { try { await delDoc('tenants/' + tid + '/members/' + u); await delDoc('utn/' + u); await delDoc('tenants/' + tid) } catch (y) { } throw x }
  if (o.leg) { const raw = ls.g(K0); if (raw) ls.s(tKey(tid), raw) }     // পুরোনো লোকাল ডেটা কপি (মূল কপি অক্ষত)
  ls.r(REGK);
}
async function regComplete(e) {
  e.preventDefault(); const d = Object.fromEntries(new FormData(e.target));
  if (!navigator.onLine) { toast('ইন্টারনেট দরকার'); return false }
  try { await regFinish({ name: d.name, an: d.an, leg: '' }); await afterAuth(SESSPW, CTX.em) } catch (x) { toast(msgOf(x)) }
  return false;
}

/* ---------- লগআউট / পাসওয়ার্ড ---------- */
function logout() {
  try { Object.keys(sessionStorage).filter(k => k.startsWith('ilmora-sv:')).forEach(k => sessionStorage.removeItem(k)) } catch (x) { }
  demoClean(); clearTimeout(SY.t); CTX = null; TM = null; MEM = null; PORTAL = null; SESSPW = ''; ctxSave();
  CC = { key: CC.key, pid: CC.pid }; ccSave();
  TN = ''; SAF = 0; SE = ''; K = tKey(''); S = JSON.parse(SDEF); syReset();
  document.body.classList.remove('nav'); render();
}
async function cpw(p0) {
  if (!CTX || !CC.rt) return toast('অনলাইনে লগইন করা নেই');
  const p = typeof p0 === 'string' ? p0 : prompt('নতুন পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)'); if (!p) return;
  if (p.length < 8 || pwWeak(p)) return toast(PWMSG);
  try {
    const j = await jf(IDT + 'update?key=' + CC.key, { method: 'POST', body: JSON.stringify({ idToken: await token(), password: p, returnSecureToken: true }) });
    Object.assign(CC, { rt: j.refreshToken, tok: j.idToken, exp: now() + (+j.expiresIn - 60) * 1000 }); ccSave();
    const ph = CTX.em;
    if (ph) { const o = jp(ls.g(OFFL), {}); o[CTX.uid] = Object.assign(o[CTX.uid] || { em: ph, ctx: CTX, tm: TM }, { h: await hashPw(p) }); ls.s(OFFL, JSON.stringify(o)) }
    if (CTX.mc && !CTX.sa) { await setDoc('tenants/' + CTX.tid + '/members/' + CTX.uid, { mc: false }, ['mc']); CTX.mc = false; ctxSave() }
    toast('পাসওয়ার্ড বদলেছে'); render();
  } catch (e) { toast(/CREDENTIAL_TOO_OLD|TOKEN_EXPIRED/.test(String(e.message)) ? 'নিরাপত্তার জন্য লগআউট করে আবার লগইন করে চেষ্টা করুন' : msgOf(e)) }
}
async function reauth() {
  const p = prompt('অনলাইন সিঙ্ক চালু করতে পাসওয়ার্ড দিন'); if (!p) return;
  try { const em = CTX.em; await auth('signInWithPassword', em, p); SESSPW = p; toast('সংযুক্ত হয়েছে'); connect() } catch (e) { toast(isBad(e) ? 'পাসওয়ার্ড ভুল' : msgOf(e)) }
}

/* ======================================================================
   সিঙ্ক ইঞ্জিন: রেকর্ড-ভিত্তিক, অফলাইন-ফার্স্ট, সংঘর্ষ-নিরাপদ
   - S (অ্যাপের ডেটা) ভেঙে প্রতিটি রেকর্ড আলাদা Firestore ডকুমেন্ট (tenants/{t}/records)
   - save() হলেই কোন রেকর্ড বদলেছে তা শনাক্ত হয় (শেষ সিঙ্কের হ্যাশের সাথে তুলনা)
   - প্রতিটি পরিবর্তনে সম্পাদনার সময় (u) বসে; সংঘর্ষে নতুনটি জেতে, হেরে যাওয়াটি সংরক্ষিত থাকে
   - অন্য ডিভাইসে পুরোনো থাকা কপি নতুন ডেটা মুছতে পারে না (শুধু বদলানো রেকর্ডই push হয়)
   ====================================================================== */
const SY = { sh: {}, pn: {}, pt: 0, conf: [], hold: null, busy: 0, again: 0, t: 0, fail: 0, err: '', last: 0, skew: 0, lastU: 0, ph: {}, pubDirty: 1 };
const syK = s => K + ':' + s;
function syReset() { Object.assign(SY, { sh: {}, pn: {}, pt: 0, conf: [], hold: null, err: '', fail: 0, ph: {}, pubDirty: 1 }) }
function syLoad() {
  syReset(); if (!TN) return;
  SY.sh = jp(ls.g(syK('sh')), {}); SY.pn = jp(ls.g(syK('pn')), {}); SY.pt = +ls.g(syK('pt')) || 0;
  SY.conf = jp(ls.g(syK('cf')), []); SY.ph = jp(ls.g(syK('ph')), {}); SY.last = +ls.g(syK('ls')) || 0;
}
function syPersist() {
  if (!TN) return;
  ls.s(syK('sh'), JSON.stringify(SY.sh)); ls.s(syK('pn'), JSON.stringify(SY.pn)); ls.s(syK('pt'), String(SY.pt)); ls.s(syK('cf'), JSON.stringify(SY.conf));
}
const SU = () => { let t = (now() + SY.skew) * 1000; if (t <= SY.lastU) t = SY.lastU + 1; SY.lastU = t; return t };
const kc = k => k.slice(0, k.indexOf('~')), ki = k => k.slice(k.indexOf('~') + 1);
const idOk = x => x && typeof x === 'object' && !Array.isArray(x) && x.id != null && String(x.id).length <= 100 && !/[\/\u0000]/.test(String(x.id)) && String(x.id) !== '.' && String(x.id) !== '..';
const validC = c => c === 'cfg' || RECC.includes(c) || MAPK.includes(c) || /^cn\.(prod|sales|buys|exp|cust|led|cash|ret)$/.test(c);

function explode(s) {
  const m = new Map(), cfg = {};
  for (const k of Object.keys(s)) {
    const v = s[k];
    if (k === 'users' || k === '_meta' || k === '_portal' || LOCALK.includes(k)) continue;
    if (RECC.includes(k) && Array.isArray(v) && v.every(idOk)) { v.forEach((x, ix) => m.set(k + '~' + x.id, { c: k, i: String(x.id), v: x, o: ix })); continue }
    if (k === 'cn' && v && typeof v === 'object' && !Array.isArray(v)) {
      const rest = {};
      for (const sk of Object.keys(v)) { const a = v[sk]; if (CNK.includes(sk) && Array.isArray(a) && a.every(idOk)) a.forEach((x, ix) => m.set('cn.' + sk + '~' + x.id, { c: 'cn.' + sk, i: String(x.id), v: x, o: ix })); else rest[sk] = a }
      cfg.cn = rest; continue;
    }
    if (MAPK.includes(k) && v && typeof v === 'object' && !Array.isArray(v)) { for (const d of Object.keys(v)) if (d && !d.includes('/')) m.set(k + '~' + d, { c: k, i: d, v: v[d] }); continue }
    cfg[k] = v;
  }
  if (cfg.attCfg && typeof cfg.attCfg === 'object') { cfg.attCfg = Object.assign({}, cfg.attCfg); delete cfg.attCfg.waKey }
  m.set('cfg~main', { c: 'cfg', i: 'main', v: cfg });
  return m;
}
const loc = c => c.startsWith('cn.') ? (S.cn && S.cn[c.slice(3)]) : S[c];
function localGet(c, i) { if (c === 'cfg') return null; if (MAPK.includes(c)) return (S[c] || {})[i]; const a = loc(c); return Array.isArray(a) ? a.find(x => String(x.id) === i) : undefined }
function localSet(c, i, v, del) {
  if (c === 'cfg') {
    const wa = S.attCfg && S.attCfg.waKey;
    for (const k of Object.keys(v)) {
      if (LOCALK.includes(k) || k === 'users' || k === '_meta' || RECC.includes(k) && Array.isArray(v[k]) && v[k].length && v[k].every(idOk)) continue;
      if (k === 'cn') S.cn = Object.assign(S.cn || {}, v.cn); else if (k === 'attCfg') S.attCfg = Object.assign({}, v.attCfg, wa ? { waKey: wa } : {}); else S[k] = v[k];
    }
    return;
  }
  if (MAPK.includes(c)) { S[c] = S[c] && typeof S[c] === 'object' && !Array.isArray(S[c]) ? S[c] : {}; if (del) delete S[c][i]; else S[c][i] = v; return }
  let host = S, name = c; if (c.startsWith('cn.')) { S.cn = S.cn || {}; host = S.cn; name = c.slice(3) }
  if (!Array.isArray(host[name])) host[name] = [];
  const a = host[name], ix = a.findIndex(x => String(x.id) === i);
  if (del) { if (ix >= 0) a.splice(ix, 1) } else { if (v.id == null) v.id = i; if (ix >= 0) a[ix] = v; else a.push(v) }
}

/* স্থানীয় পরিবর্তন শনাক্ত (save()-এর সময় চলে) */
function scan(force) {
  if (!TN || !CTX || CTX.none || CTX.role === 'student') return 0;
  const cur = explode(S), pn = SY.pn, sh = SY.sh, fresh = !Object.keys(sh).length && !Object.keys(pn).length;
  let ch = 0; const dels = [];
  for (const [k, r] of cur) {
    const h = hs(JSON.stringify(r.v)), p = pn[k], s0 = sh[k];
    if (s0 && s0.h === h) { if (p) { delete pn[k]; ch++ } continue }
    if (p && !p.d && p.h === h) continue;
    const u = SU(), o = s0 && s0.o != null ? s0.o : (fresh && r.o != null ? r.o : (UNS.includes(r.c) ? -u : u));
    pn[k] = { u, h, o, c: r.c, i: r.i }; ch++;
  }
  for (const k of Object.keys(sh)) if (!cur.has(k) && !(pn[k] && pn[k].d)) dels.push(k);
  for (const k of Object.keys(pn)) if (!cur.has(k) && !pn[k].d && !sh[k]) { delete pn[k]; ch++ }
  if (dels.length) {
    const tot = Object.keys(sh).length;
    const wiped = tot > 1 && (cur.size <= 1 || dels.length >= tot * 0.9);    // লোডের পর S প্রায় খালি/অস্বাভাবিক কম অথচ আগে অনেক রেকর্ড ছিল — করাপশন/রেসের লক্ষণ; tombstone পুশ করা হবে না, force দিয়েও না
    if (wiped) SY.hold = dels;
    else if (!force && dels.length >= 10 && dels.length >= tot * 0.5) SY.hold = dels;    // একসাথে অনেক রেকর্ড মুছতে চাইলে আটকে নিশ্চিতকরণ চাই
    else { SY.hold = null; for (const k of dels) { const s0 = sh[k]; pn[k] = { u: SU(), d: 1, c: kc(k), i: ki(k), o: s0.o, h: 'del' }; ch++ } }
  } else SY.hold = null;
  return ch;
}
function onSave() {
  if (!CTX || !TN || CTX.none || CTX.demo || CTX.role === 'student') return;
  scan(); ls.s(syK('pn'), JSON.stringify(SY.pn)); SY.pubDirty = 1;
  clearTimeout(SY.ta); SY.ta = setTimeout(attPub, 700);
  clearTimeout(SY.t); SY.t = setTimeout(() => sync('push'), 4000); netUI();
  clearTimeout(SY.tp); SY.tp = setTimeout(() => { if (SY.pubDirty && navigator.onLine && !SY.busy && adminLike() && !isExp()) pubSync().catch(() => { }) }, 3500);
}

/* রিমোট থেকে আনা */
function applyRemote(d, touched) {
  const c = d.c, i = d.i;
  if (!validC(c) || typeof i !== 'string' || !i) return 0;
  const k = c + '~' + i, s0 = SY.sh[k], p = SY.pn[k], u = d.u || 0;
  if (s0 && (s0.u || 0) >= u) return 0;
  if (!s0 && d.d && !p) return 0;
  if (p && p.u >= u) return 0;                         // আমার পরিবর্তন নতুন: রাখব, পরে push হবে
  let v = null;
  if (!d.d) { v = safeParse(d.j); if (!v || typeof v !== 'object' || Array.isArray(v)) return 0 }
  if (p) { SY.conf.unshift({ k, c, i, u: p.u, at: now(), d: p.d ? 1 : 0, v: localGet(c, i) || null }); SY.conf.length = Math.min(SY.conf.length, 30); delete SY.pn[k] }
  if (d.d) { localSet(c, i, null, 1); delete SY.sh[k] }
  else { localSet(c, i, v, 0); SY.sh[k] = { h: c === 'cfg' ? '' : hs(JSON.stringify(localGet(c, i))), o: d.o, u } }
  touched.add(c); return 1;
}
function finishApply(touched) {
  for (const c of touched) {
    if (c === 'cfg') { const e = explode(S).get('cfg~main'); SY.sh['cfg~main'].h = hs(JSON.stringify(e.v)); continue }
    if (MAPK.includes(c)) continue;
    const host = c.startsWith('cn.') ? (S.cn || {}) : S, name = c.startsWith('cn.') ? c.slice(3) : c, a = host[name];
    if (Array.isArray(a) && a.length > 1) { const ox = x => { const e = SY.sh[c + '~' + x.id]; return e && e.o != null ? e.o : 1e18 }; a.sort((x, y) => ox(x) - ox(y)) }
  }
  if (!ls.s(K, JSON.stringify(S))) { toast('সংরক্ষণ ব্যর্থ (স্টোরেজ পূর্ণ?) — সিঙ্ক আটকে রাখা হলো', 1); return }
  syPersist(); SY.pubDirty = 1; uiRefresh();
}
function uiRefresh() {
  const a = document.activeElement, typing = a && /INPUT|TEXTAREA|SELECT/.test(a.tagName);
  if (document.querySelector('body>.md,body>.ov') || typing) { SY.stale = 1; toast('অন্য ডিভাইস থেকে নতুন তথ্য এসেছে — পাতা রিফ্রেশ করুন'); return }
  const y = scrollY; try { render() } catch (e) { } scrollTo(0, y);
}
async function pull(wide) {
  let cur = wide ? Math.max(0, SY.pt - DAY) : SY.pt, ch = 0; const touched = new Set();
  const excl = adminLike() ? null : MONEYC;   // শিক্ষকের কোয়েরি থেকেই tx/cn.* বাদ, নইলে রুলস পুরো পেজ কোয়েরি বাতিল করে দেবে
  for (let pg = 0; pg < 400; pg++) {
    const uf = { fieldFilter: { field: { fieldPath: 'u' }, op: 'GREATER_THAN', value: { integerValue: String(cur) } } };
    const where = excl ? { compositeFilter: { op: 'AND', filters: [uf, { fieldFilter: { field: { fieldPath: 'c' }, op: 'NOT_IN', value: { arrayValue: { values: excl.map(c => ({ stringValue: c })) } } } }] } } : uf;
    const rs = await runQuery('tenants/' + TN, { from: [{ collectionId: 'records' }], where, orderBy: [{ field: { fieldPath: 'u' }, direction: 'ASCENDING' }], limit: 200 });
    const rt = rs.find(x => x.readTime); if (rt) { const sk = Date.parse(rt.readTime) - now(); if (Math.abs(sk) < 7 * 864e5) SY.skew = sk }
    const docs = rs.filter(x => x.document).map(x => dd(x.document));
    for (const d of docs) { cur = Math.max(cur, d.u || 0); if (applyRemote(d, touched)) ch++ }
    if (docs.length < 200) break;
  }
  if (cur > SY.pt) SY.pt = cur;
  if (ch) finishApply(touched); else syPersist();
  return ch;
}
const rbytes = s => new TextEncoder().encode(s).length;
async function push() {
  const ks = Object.keys(SY.pn);
  if (!ks.length || isExp()) return;
  const cur = explode(S), items = []; SY.big = [];
  for (const k of ks) {
    const p = SY.pn[k], r = cur.get(k), del = !!(p.d || !r), c = p.c || kc(k), i = p.i != null ? p.i : ki(k), o = Number.isInteger(p.o) ? p.o : 0;
    const f = del ? { c, i, j: '', u: p.u, d: true, o } : { c, i, j: JSON.stringify(r.v), u: p.u, d: false, o };
    const sz = rbytes(f.j); if (sz > 950000) { SY.big.push(k); continue }
    items.push({ k, p, del, f, sz });
  }
  let batch = [], sz = 0;
  const flush = async () => {
    if (!batch.length) return; const b = batch; batch = []; sz = 0;
    await commit(b.map(x => ({ update: { name: docName('tenants/' + TN + '/records/' + x.f.c + '~' + x.f.i), fields: toF(x.f) } })));
    for (const x of b) { const q = SY.pn[x.k]; if (q && q.u === x.p.u) { delete SY.pn[x.k]; if (x.del) delete SY.sh[x.k]; else SY.sh[x.k] = { h: x.p.h, o: x.p.o, u: x.p.u } } }
    syPersist();
  };
  for (const it of items) { if (batch.length >= 40 || sz + it.sz > 3.5e6) await flush(); batch.push(it); sz += it.sz }
  await flush();
  if (SY.big.length) throw new Error('কিছু রেকর্ড খুব বড় (ছবি ছোট করুন): ' + SY.big.slice(0, 2).join(', '));
}

/* শিক্ষার্থী-পোর্টাল: অ্যাডমিন/হিসাবরক্ষক নিরাপদ আলাদা কপি প্রকাশ করেন; শিক্ষার্থী শুধু নিজেরটা পড়ে */
/* শিক্ষার্থীর নোটিফিকেশন বক্স: হাজিরার প্রবেশ/প্রস্থান, ফি গ্রহণ/বাতিল, জমার রিসিট ও নোটিশ — প্রকাশিত ডকুমেন্টের সাথে যায় */
const portalNt = s => {
  try {
    const out = [], c = atCfg(), k = 's:' + s.id, td = today();
    (s.rem || []).forEach(x => out.push({ id: x.id, ty: 'fee', ic: '⏰', tx: x.tx, at: x.at }));
    const fill = (tp, tm, d) => { let x = String(tp).replace(/\{নাম\}/g, s.name).replace(/\{শ্রেণি\}/g, s.cls || '').replace(/\{সময়\}/g, tm).replace(/\{তারিখ\}/g, dt(d)).replace(/\{মাদরাসা\}/g, S.inst || ''); if (d !== td) x = x.replace(/আজ\s*/, dt(d) + ' '); return x };
    Object.keys(S.att || {}).sort().slice(-14).forEach(d => {
      const r = atRec(d, k);
      if (r.st && !r.i) out.push({ id: 'a' + d + 's' + r.st, ty: 'att', ic: r.st == 'অনুপস্থিত' ? '🔴' : '🟢', tx: s.name + ' — ' + (d === td ? 'আজ' : dt(d)) + ' হাজিরা: ' + r.st, at: d === td ? new Date(d + 'T00:00:00').getTime() + 1000 * 60 * 60 * 8 : new Date(d + 'T08:00:00').getTime() });
      [['i', 'in'], ['o', 'out'], ['i2', 'in'], ['o2', 'out']].forEach(([f, a]) => {
        if (!r[f]) return; const at = new Date(d + 'T' + r[f] + ':00').getTime(); if (isNaN(at)) return;
        out.push({ id: 'a' + d + f, ty: 'att', ic: a == 'in' ? '🟢' : '🔴', tx: fill(a == 'in' ? c.tIn : c.tOut, t12(r[f]), d), at });
      });
    });
    (window.FPAY || []).filter(x => (!window.reqAlive || reqAlive(x)) && x.sid == s.id && x.st && x.st !== 'pending' && x.dt).forEach(x => out.push({ id: 'p' + x.trx + x.st, ty: 'fee', ic: x.st == 'ok' ? '✅' : '❌', tx: x.st == 'ok' ? mn(x.mo) + ' মাসের ' + tk(x.amt) + ' ফি গৃহীত হয়েছে' + (x.rn ? ' — রিসিট নং ' + x.rn : '') : mn(x.mo) + ' মাসের ফি-র অনুরোধ বাতিল হয়েছে' + (x.rs ? ': ' + x.rs : ''), at: x.dt }));
    (S.tx || []).filter(t => t.kind == 'fee' && t.sid == s.id && !t.trxid).sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 6).forEach(t => { const at = new Date((t.date || td) + 'T12:00:00').getTime(); out.push({ id: 't' + (t.id || t.no), ty: 'fee', ic: '💰', tx: tk(t.amt) + ' ফি জমা হয়েছে' + (t.month ? ' (' + mn(t.month) + ' মাস)' : '') + (t.no ? ' — রিসিট নং ' + t.no : ''), at: isNaN(at) ? 0 : at }) });
    (S.notices || []).filter(x => x.to !== 'শিক্ষক').slice(0, 10).forEach((n, i) => { const at = new Date((n.date || td) + 'T08:00:00').getTime(); out.push({ id: 'n' + (n.id || (n.date || '') + i), ty: 'nt', ic: '📢', tx: 'নতুন নোটিশ: ' + (n.t || ''), at: isNaN(at) ? 0 : at }) });
    (window.DPAY || []).filter(x => (!window.reqAlive || reqAlive(x)) && x.sid == s.id && x.st && x.st !== 'pending' && x.dt).forEach(x => out.push({ id: 'd' + x.trx + x.st, ty: 'fee', ic: x.st == 'ok' ? '🤲' : '❌', tx: x.st == 'ok' ? tk(x.amt) + ' অনুদান গৃহীত হয়েছে' + (x.rn ? ' — রিসিট নং ' + x.rn : '') : 'অনুদানের অনুরোধ বাতিল হয়েছে' + (x.rs ? ': ' + x.rs : ''), at: x.dt }));
    if (atAbsDue() && !atRec(td, k).i && !atRec(td, k).st) out.push({ id: 'a' + td + 'x', ty: 'att', ic: '🔴', tx: 'সম্মানিত অভিভাবক, আপনার সন্তান ' + s.name + ' আজ এখনও মাদরাসায় উপস্থিত হয়নি। — ' + (S.inst || ''), at: atAbsAt() });
    return out.sort((a, b) => b.at - a.at).slice(0, 40);
  } catch (x) { return [] }
};
const portalOf = s => ({
  s: { id: s.id, name: s.name, cls: s.cls, roll: s.roll || '', sno: s.sno || '', fee: s.fee || 0, hfee: s.hfee || 0, adate: s.adate || '', gph: s.gph || '', father: s.father || '', mother: s.mother || '', res: s.res || '', photo: (s.photo && s.photo.length < 90000) ? s.photo : '' },
  att: (() => { try { const days = Object.keys(S.att || {}).filter(atWork).sort(), k = 's:' + s.id, c = atCnt(k, days), base = days.length - c.v; return { u: c.u, a: c.a, v: c.v, pct: base > 0 ? Math.round(c.u / base * 100) : null, ft: atFT(k) ? 1 : 0, recent: days.slice(-60).reverse().map(d => { const r = atRec(d, k); return [d, atStat(d, k) || 'অনুপস্থিত', r.i || '', r.o || '', r.i2 || '', r.o2 || ''] }) } } catch (x) { return null } })(),
  nt: portalNt(s),
  hw: (S.homework || []).filter(h => h.cls == s.cls || h.cls == 'সকল শ্রেণি').sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 40).map(h => ({ id: h.id, sub: h.sub, t: h.t, b: h.b || '', due: h.due || '', date: h.date || '' })),
  rt: (S.routine || []).filter(r => r.cls == s.cls).map(r => ({ day: r.day, time: r.time, sub: r.sub, tc: r.tc })),
  er: (S.examRt || []).filter(r => r.cls == s.cls || r.cls == 'সকল শ্রেণি').map(r => ({ exam: r.exam, date: r.date, sub: r.sub, time: r.time || '' })),
  /* ম্যানেজমেন্টের "পরীক্ষার রুটিন সারণি"-র (সম্পাদিত) নিজের শ্রেণির কলাম — পোর্টালেও একই লেখা দেখাবে */
  ert: (() => { try { const r = S.rt; if (!r || !Array.isArray(r.cols)) return null; const nm = x => String(x || '').replace(/শ্রেণি/g, '').replace(/\s+/g, ''), ci = r.cols.findIndex(c => nm(c) == nm(s.cls)); if (ci < 0) return null; return { title: r.title || '', note: r.note || '', rows: (r.rows || []).map(w => ({ d: w.d || '', w: w.w || '', c: String((w.c || [])[ci] ?? '') })).filter(x => x.c.trim()) } } catch (e) { return null } })(),
  fees: (S.tx || []).filter(t => t.kind == 'fee' && t.sid == s.id).map(t => { if ((t.ftype || 'salary') == 'salary') return t; try { const m = fgMaps(), r = fgTerm(t, m.cm, m.ex); return r ? Object.assign({}, t, { tm: r.n, tfy: r.fy }) : t } catch (e) { return t } }),
  ...(window.FPAY ? { pays: window.FPAY.filter(x => (!window.reqAlive || reqAlive(x)) && x.sid == s.id && x.st && x.st !== 'pending').sort((a, b) => (b.dt || 0) - (a.dt || 0)).slice(0, 30).map(x => ({ trx: x.trx, st: x.st, mo: x.mo, amt: x.amt, rs: x.rs || '' })) } : {}),
  ...(window.DPAY ? { dn: window.DPAY.filter(x => (!window.reqAlive || reqAlive(x)) && x.sid == s.id && x.st && x.st !== 'pending').sort((a, b) => (b.dt || 0) - (a.dt || 0)).slice(0, 30).map(x => ({ trx: x.trx, st: x.st, rn: x.rn || '', dd: x.dd || '', amt: x.amt, cat: x.cat || '', who: x.who || '', addr: x.addr || '', mt: x.mt || '', rs: x.rs || '', dt: x.dt || 0, at: x.at || 0 })) } : {}),
  adm: exOf(s).filter(e => e.spa).map(e => ({ name: e.name, year: e.year || '' })),
  results: exOf(s).filter(e => e.sp && e.sp.d && e.sp.d[s.id]).map(e => { const r = e.sp.d[s.id]; return { name: e.name + (e.cls != s.cls ? ' (' + e.cls + ')' : ''), year: e.year || '', pub: 1, subs: r.subs, tot: r.tot, full: r.full, p: r.p, g: r.g, fail: !!r.fail, pos: r.pos } })
});
const adminLike = () => CTX && (CTX.sa || ['admin', 'accountant'].includes(CTX.role));
async function hwPub() {
  if (!TN || !CTX || CTX.role === 'student' || CTX.sa || isExp() || !navigator.onLine) return;
  const lim = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
  const j = JSON.stringify((S.homework || []).filter(h => !h.due || h.due >= lim).slice(0, 300).map(h => ({ id: h.id, cls: h.cls, sub: h.sub, t: h.t, b: h.b || '', due: h.due || '', date: h.date || '' })));
  const hh = hs(j); if (SY.ph.hw === hh || rbytes(j) > 900000) return;
  await setDoc('tenants/' + TN + '/pub/hw', { j, u: now() }); SY.ph.hw = hh; ls.s(syK('ph'), JSON.stringify(SY.ph));
}
W.hwPub = hwPub;
/* যে-কেউ (অ্যাডমিন/হিসাবরক্ষক/শিক্ষক) হাজিরা নিলে সাথে সাথে পোর্টালে প্রকাশ ও পুশ (ফি/আর্থিক তথ্য ছাড়া) */
let attBusy = 0, attAgain = 0;
setInterval(() => { if (!CTX || CTX.none || CTX.demo || CTX.sa || CTX.role === 'student' || isExp()) return; try { autoFee(); attPub().catch(() => { }) } catch (e) { } }, 60000);
async function attPub() {
  if (!TN || !CTX || CTX.none || CTX.demo || CTX.role === 'student' || isExp() || !navigator.onLine) return;
  if (attBusy) { attAgain = 1; return }
  attBusy = 1;
  try {
    const recent = Object.keys(S.att || {}).sort().slice(-14), todo = [];
    for (const s of S.students || []) {
      const k = 's:' + s.id, raw = recent.map(d => (S.att[d] || {})[k] ? [d, S.att[d][k]] : null).filter(Boolean);
      const ab = atAbsDue() && !(S.att[today()] || {})[k];
      if (!raw.length && !ab) continue;
      const h = hs(JSON.stringify(raw) + (ab ? today() : ''));
      if (SY.ph['att_' + s.id] !== h) todo.push({ s, h, last: ab ? today() : raw[raw.length - 1][0] });
    }
    if (!todo.length) return;
    todo.sort((a, b) => b.last.localeCompare(a.last));   // আজকেরগুলো আগে
    await setDoc('tenants/' + TN + '/pub/staff', { j: '1', u: now() });
    for (let i = 0; i < todo.length; i += 8) {
      await Promise.all(todo.slice(i, i + 8).map(async ({ s, h }) => {
        const o = { att: portalOf(s).att, nt: portalNt(s).filter(n => n.ty === 'att') };
        await setDoc('tenants/' + TN + '/pub/att_' + s.id, { j: JSON.stringify(o), u: now() });
        if (W.pushSend) W.pushSend(s.id, o.nt);
        SY.ph['att_' + s.id] = h;
      }));
      ls.s(syK('ph'), JSON.stringify(SY.ph));
      if (W.pushFlush) W.pushFlush();
    }
  } catch (e) { console.warn('attPub', e) }
  finally { attBusy = 0; if (attAgain) { attAgain = 0; setTimeout(attPub, 300) } }
}
async function pubSync() {
  if (!TN || isExp()) return;
  if (!adminLike()) { if (CTX && CTX.role === 'teacher') { await hwPub() } return }
  const docs = {};
  docs.notices = JSON.stringify((S.notices || []).filter(x => x.to !== 'শিক্ষক').slice(0, 60));
  docs.cfg = JSON.stringify({ inst: S.inst, info: S.info || {}, inc: (typeof CI === 'function' ? CI() : []).slice(0, 40).map(x => String(x).slice(0, 60)), theme: S.theme || '', cl: (typeof CL === 'function' ? CL() : []), sup: (Array.isArray(S.sup) ? S.sup : []).slice(0, 20).map(c => ({ id: String(c.id), n: String(c.n || '').slice(0, 60), d: String(c.d || '').slice(0, 60), ph: String(c.ph || '').slice(0, 20) })) });
  docs.hw = JSON.stringify((S.homework || []).filter(h => !h.due || h.due >= new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10)).slice(0, 300).map(h => ({ id: h.id, cls: h.cls, sub: h.sub, t: h.t, b: h.b || '', due: h.due || '', date: h.date || '' })));
  const ms = MEM || await memLoad().catch(() => null) || [];
  for (const m of ms) { if (m.role !== 'student' || m.st !== 'active') continue; const ids = memSids(m), sib = ids.length > 1 ? ids.map(id => (S.students || []).find(x => x.id == id)).filter(Boolean).map(x => ({ id: x.id, name: x.name, cls: x.cls })) : null; for (const id of ids) { const s = (S.students || []).find(x => x.id == id); if (s) { const o = portalOf(s); if (sib && sib.length > 1) o.sib = sib; docs['p_' + id] = JSON.stringify(o) } } }
  for (const [id, j] of Object.entries(docs)) {
    const h = hs(j); if (SY.ph[id] === h || rbytes(j) > 950000) continue;
    await setDoc('tenants/' + TN + '/pub/' + id, { j, u: now() }); if (id.startsWith('p_') && W.pushSend) W.pushSend(id.slice(2), JSON.parse(j).nt); SY.ph[id] = h; ls.s(syK('ph'), JSON.stringify(SY.ph));
  }
  SY.pubDirty = 0;
}
/* শিক্ষার্থী পোর্টালের তথ্য localStorage-এ না ধরলে IndexedDB-তে থাকে */
  const bigOp = (mode, fn) => new Promise((res, rej) => { const o = indexedDB.open('ilm-big', 1); o.onupgradeneeded = () => o.result.createObjectStore('kv'); o.onerror = () => rej(o.error); o.onsuccess = () => { const db = o.result, tx = db.transaction('kv', mode), r = fn(tx.objectStore('kv')); tx.oncomplete = () => { db.close(); res(r.result) }; tx.onabort = tx.onerror = () => { db.close(); rej(tx.error) } } });
  const bigSet = (k, v) => bigOp('readwrite', s => s.put(v, k)), bigGet = k => bigOp('readonly', s => s.get(k)), bigDel = k => { bigOp('readwrite', s => s.delete(k)).catch(() => { }) };
  function bigLoad() {
    const key = K; if (!key.includes(':stu:') || ls.g(key)) return;
    bigGet(key).then(d => { if (d && K === key && !(S.students || []).length) { S = Object.assign(JSON.parse(SDEF), JSON.parse(d)); render() } }).catch(() => { });
  }
  async function stuPull() {
  const b = 'tenants/' + TN + '/pub/';
  const [n, c, p, hw] = await Promise.all([getDoc(b + 'notices'), getDoc(b + 'cfg'), CTX.sid && safeId(CTX.sid) ? getDoc(b + 'p_' + CTX.sid) : null, getDoc(b + 'hw').catch(() => null)]);
  const ad = CTX.sid && safeId(CTX.sid) ? await getDoc(b + 'att_' + CTX.sid).catch(() => null) : null;
  const hwj = hw ? safeParse(hw.j) : null;
  const cj = c ? safeParse(c.j) || {} : {}, pj = p ? safeParse(p.j) : null, nj = n ? safeParse(n.j) : [];
  const aj = ad ? safeParse(ad.j) : null;
  if (pj && aj && +ad.u > +(p.u || 0)) { pj.att = aj.att; pj.nt = (pj.nt || []).filter(x => x.ty !== 'att').concat(aj.nt || []).sort((a, b) => b.at - a.at); }
  S = Object.assign(JSON.parse(SDEF), { inst: cj.inst || 'আমার প্রতিষ্ঠান', info: cj.info || {}, ...(Array.isArray(cj.inc) && cj.inc.length ? { in: cj.inc } : {}), theme: cj.theme || '', notices: Array.isArray(nj) ? nj : [], students: pj && pj.s ? [pj.s] : [], tx: pj && Array.isArray(pj.fees) ? pj.fees : [], _portal: pj && Array.isArray(pj.results) ? pj.results : [], _pj: pj || null, _hw: Array.isArray(hwj) ? hwj : [], _cl: Array.isArray(cj.cl) ? cj.cl : null, sup: Array.isArray(cj.sup) ? cj.sup : [] });
  const js = JSON.stringify(S), key = K;
    if (ls.s(key, js)) bigDel(key);
    else { ls.r(key); try { await bigSet(key, js) } catch (e) { toast('সংরক্ষণ ব্যর্থ (স্টোরেজ পূর্ণ?) — তথ্য এই সেশনেই শুধু দেখা যাচ্ছে', 1) } }
  const ta = document.querySelector('.sm-f textarea');
  if (page === 'support' && ta && (ta.value || document.activeElement === ta)) { /* মেসেজ লেখার সময় পাতা রিফ্রেশ করে লেখা মুছব না */ } else render();
}

/* সিঙ্কের মূল ফাংশন */
async function sync(mode) {
  if (!CTX || CTX.none || !TN) return;
  if (!navigator.onLine) return netUI();
  if (!CC.rt) { SY.err = 'reauth'; return netUI() }
  if (TM && TM.st !== 'active' && !CTX.sa) return;
  if (SY.busy) { SY.again = 1; return }
  SY.busy = 1; netUI();
  try {
    if (CTX.role === 'student' && !CTX.sa) await stuPull();
    else {
      await pull(mode === 'connect');
      if (mode === 'connect') { scan(); syPersist() }
      await push();
      if (SY.pubDirty || mode === 'connect') await pubSync();
    }
    SY.err = ''; SY.fail = 0; SY.last = now(); ls.s(syK('ls'), String(SY.last));
  } catch (e) {
    SY.fail++; SY.err = msgOf(e);
    if (/PERMISSION_DENIED/.test(String(e.message))) refreshTM();
    if (/INVALID_REFRESH_TOKEN|TOKEN_EXPIRED|USER_NOT_FOUND|USER_DISABLED|INVALID_GRANT/.test(String(e.message))) { CC.rt = ''; ccSave(); SY.err = 'reauth' }
  } finally { SY.busy = 0; netUI(); if (CTX && CTX.role === 'student' && !CTX.sa) stuLd(0); if (SY.again) { SY.again = 0; setTimeout(() => sync('push'), 800) } }
}
async function connect() {
  if (!CTX || CTX.none) return;
  if (!navigator.onLine) return netUI();
  if (!CC.rt) { SY.err = 'reauth'; netUI(); return CTX.sa && !TN ? 0 : 0 }
  const isS = CTX.role === 'student' && !CTX.sa;
  const rp = !CTX.sa ? refreshTM() : null;          // শিক্ষার্থীর ক্ষেত্রে যাচাই ও তথ্য আনা একসাথে চলে (দ্রুত লোড)
  if (!isS) { await rp; plansLoad() }
  if (CTX.sa && !TN) { await saLoad(); return }
  if (!isS) render();
  if (TM && TM.st !== 'active' && !CTX.sa) return;
  if (isS) await Promise.all([rp, sync('connect')]); else await sync('connect');
  if (CTX && (CTX.sa || CTX.role === 'admin')) memLoad().then(() => { if (page === 'users') render() }).catch(() => { });
}
setInterval(() => {
  if (!CTX || CTX.none || !TN || document.hidden || !navigator.onLine) return;
  if (Date.now() - _act > 6e5) return;
  if (SY.fail >= 3 && now() - SY.last < 6e5) return;
  sync('poll');
}, 120000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && CTX && TN && !CTX.none && navigator.onLine) sync('poll') });
function netUI0() {
  const n = $('#net'); if (!n) return;
  if (CTX && CTX.demo) { n.textContent = '🧪 ডেমো'; return }
  const p = Object.keys(SY.pn).length;
  n.textContent = (navigator.onLine ? '🟢' : '⚪') + (CTX && TN && !CTX.none ? (SY.busy ? ' ⟳' : SY.err ? ' ⚠' : p || SY.hold ? ' ☁⏳' + (p ? bn(p) : '') : ' ☁✓') : '');
}
W.netUI = netUI0;
const conflictsKeep = () => {
  let n = 0; for (const c of SY.conf) { if (c.v && !c.d) { localSet(c.c, c.i, c.v, 0); n++ } }
  SY.conf = []; ls.s(K, JSON.stringify(S)); scan(true); syPersist(); render(); sync('push'); toast(n + 'টি পরিবর্তন ফিরিয়ে আনা হয়েছে')
};
const holdOk = btn => {
  const keys = SY.hold || [];
  if (keys.length >= 10 && btn && !btn.dataset.s) { btn.dataset.s = 1; btn.textContent = 'নিশ্চিত? আবার চাপুন'; return }    // অনেক রেকর্ড হলে দুইবার চাপতে হবে
  const cur = explode(S);
  for (const k of keys) { const s0 = SY.sh[k]; if (s0 && !cur.has(k)) SY.pn[k] = { u: SU(), d: 1, c: kc(k), i: ki(k), o: s0.o, h: 'del' } }    // ব্যবহারকারী নিজে নিশ্চিত করেছেন, তাই wiped-সুরক্ষা এখানে খাটবে না
  SY.hold = null; syPersist(); sync('push'); render();
};
const holdNo = () => { for (const k of (SY.hold || [])) delete SY.sh[k]; SY.hold = null; SY.pt = 0; syPersist(); render(); sync('connect'); toast('ক্লাউড থেকে রেকর্ড ফিরিয়ে আনা হচ্ছে') };

/* ======================================================================
   ইউজার / রোল ব্যবস্থাপনা (Firebase Auth + members)
   ====================================================================== */
const canAdm = () => CTX && (CTX.sa || CTX.role === 'admin');
async function memLoad(tid) {
  tid = tid || TN; if (!tid) return [];
  if (CTX && CTX.demo) return MEM || [];
  const l = (await listDocs('tenants/' + tid + '/members')).map(x => Object.assign(x, { uid: x._id }));
  if (tid === TN) MEM = l; return l;
}
function within(kind) {
  if (!TM || (CTX && CTX.sa)) return true;
  const p = planOf(TM.plan), lim = kind === 'students' ? p.maxStudents : p.maxUsers;
  if (!lim) return true;
  const n = kind === 'students' ? (S.students || []).length : (MEM || []).filter(m => m.role !== 'student').length;
  if (n >= lim) { toast('এই প্যাকেজে সর্বোচ্চ ' + bn(lim) + ' জন; প্যাকেজ আপগ্রেড করুন'); return false }
  return true;
}
const planHas = (pl, p) => !(pl.lock || []).includes(p) && (p !== 'portal' || !!pl.portal);
const pageOk = p => !TM || (CTX && CTX.sa) || TM.plan === 'none' || planHas(planOf(TM.plan), p);
const shortPlan = n => String(n || '').replace(/\s*\(.*\)\s*$/, '');
function lockCard(p) {
  const cur = planOf(TM && TM.plan), up = (PLANS || DEFPLANS).filter(x => x.order > cur.order && planHas(x, p)).sort((a, b) => a.order - b.order).map(x => shortPlan(x.name));
  const want = up.length ? up.join(' অথবা ') : 'প্রিমিয়াম', f = LOCKABLE().find(n => n[0] === p);
  return `<div class="card" style="text-align:center;border:2px solid var(--p)"><div style="font-size:44px">🔒</div><b style="display:block;font-size:19px;margin:6px 0">${esc(want)} প্যাকেজ নিন</b><p class="em">${f ? '“' + esc(f[1]) + '” ' : 'এই '}ফিচারটি আপনার বর্তমান প্যাকেজে (${esc(shortPlan(cur.name))}) নেই।</p>${CTX && CTX.role === 'admin' ? '<button class="btn" onclick="nav(\'setup\')">💎 প্যাকেজ আপগ্রেড করুন</button>' : '<p class="em">মাদরাসার অ্যাডমিনকে প্যাকেজ আপগ্রেড করতে বলুন।</p>'}</div>`;
}
function saGive(id) {
  const t = SAD.T.find(x => x.id === id), top = (PLANS || DEFPLANS).filter(x => x.price > 0).sort((a, b) => b.order - a.order)[0];
  if (!saOk() || !t || !top) return;
  if (!confirm('“' + t.name + '”-কে ' + top.name + ' প্যাকেজ দেবেন?')) return;
  const o = { plan: top.id };
  if (t.status === 'pending') { o.status = 'active'; o.expiresAt = 0 } else if (t.expiresAt && t.expiresAt < now()) o.expiresAt = 0;
  saSet(id, o).then(() => { const n = SAD.T.find(x => x.id === id); if (n && n.plan === top.id) toast(shortPlan(top.name) + ' প্যাকেজ দেওয়া হয়েছে') });
}
const mPath = (t, u) => 'tenants/' + t + '/members/' + u;
async function makeUser(tid, o) {      // Auth অ্যাকাউন্ট (আসল Gmail) + member + utn; ব্যর্থ হলে রোলব্যাক
  const em = emKey(o.em); if (!emOk(em)) throw new Error(EMMSG);
  const a = await rawSignUp(em, o.pw);
  try {
    await setDoc(mPath(tid, a.uid), Object.assign({ role: o.role, name: o.name, em, st: o.st || 'active', sid: o.role === 'student' ? (o.sid || '') : '', mc: o.mc !== false, at: now() }, Array.isArray(o.pm) ? { pm: o.pm } : {}));
    await setDoc('utn/' + a.uid, { t: tid });
  } catch (x) { try { await delDoc(mPath(tid, a.uid)); await delDoc('utn/' + a.uid) } catch (y) { } await rawDelete(a.tok); throw x }
  
  return { uid: a.uid, em };
}
async function makeAdm(tid, o) {        // সুপার অ্যাডমিনের তৈরি মাদরাসা-অ্যাডমিন: Gmail + পাসওয়ার্ড, কোনো যাচাই-মেইল ছাড়া সরাসরি চালু
  const em = emKey(o.em); if (!emOk(em)) throw new Error(EMMSG);
  const k = admKey(em);
  if (await getDoc('sidx/' + k)) throw new Error('এই Gmail দিয়ে আগেই একটি অ্যাডমিন অ্যাকাউন্ট আছে');
  let a = null, v = 0;
  for (; v < 5 && !a; v++) { try { a = await rawSignUp(stuEm(k, v), o.pw) } catch (x) { if (!/EMAIL_EXISTS/.test(String(x.message))) throw x } }
  if (!a) throw new Error('অ্যাকাউন্ট তৈরি করা যায়নি; কিছুক্ষণ পরে আবার চেষ্টা করুন');
  v--;
  try {
    await createDoc('sidx/' + k, { t: tid, v });
    await setDoc(mPath(tid, a.uid), { role: 'admin', name: o.name, em, sk: k, st: 'active', sid: '', mc: o.mc !== false, at: now() });
    await setDoc('utn/' + a.uid, { t: tid });
  } catch (x) { try { await delDoc(mPath(tid, a.uid)); await delDoc('utn/' + a.uid); await delDoc('sidx/' + k) } catch (y) { } await rawDelete(a.tok); throw x }
  return { uid: a.uid, em };
}
async function makeStu(tid, o) {        // শিক্ষার্থীর লগইন: মোবাইল বা Gmail + ওয়ান-টাইম পাসওয়ার্ড; কোনো মেইল/SMS যায় না
  const k = stuKey(o.id); if (!k) throw new Error('সঠিক মোবাইল নম্বর (০১XXXXXXXXX) বা Gmail দিন');
  if (await getDoc('sidx/' + k)) throw new Error('এই মোবাইল/Gmail দিয়ে আগেই একটি শিক্ষার্থী-লগইন আছে');
  let a = null, v = 0;
  for (; v < 5 && !a; v++) { try { a = await rawSignUp(stuEm(k, v), o.pw) } catch (x) { if (!/EMAIL_EXISTS/.test(String(x.message))) throw x } }
  if (!a) throw new Error('লগইন তৈরি করা যায়নি; কিছুক্ষণ পরে আবার চেষ্টা করুন');
  v--;
  let step = 'sidx';
  try {
    await createDoc('sidx/' + k, { t: tid, v });
    step = 'members';
    await setDoc(mPath(tid, a.uid), { role: 'student', name: o.name, em: String(o.id).trim(), sk: k, st: o.st || 'active', sid: o.sid || '', mc: true, vf: true, at: now() });
    step = 'utn';
    await setDoc('utn/' + a.uid, { t: tid });
  } catch (x) { try { x.step = step } catch (z) { } try { await delDoc(mPath(tid, a.uid)); await delDoc('utn/' + a.uid); await delDoc('sidx/' + k) } catch (y) { } await rawDelete(a.tok); throw x }
  return { uid: a.uid };
}
/* ---------- হিসাবরক্ষক/শিক্ষকের জন্য সূক্ষ্ম অনুমতি (pm): অ্যাডমিন টিক দিয়ে ঠিক করবেন কোন কোন অংশ তিনি দেখতে/করতে পারবেন ---------- */
const ACCPERM = () => NAV.filter(n => !['sa', 'dash', 'users'].includes(n[0])).concat([['homework', 'হোমওয়ার্ক', '📓']]);
const TCHPERM = () => ACCPERM().filter(n => !FIN.includes(n[0]) && n[0] !== 'setup' && n[0] !== 'portal');
const permKeysFor = roleBn => roleBn === 'শিক্ষক' ? TCHPERM() : roleBn === 'হিসাবরক্ষক' ? ACCPERM() : [];
function pmFields(roleBn, existing) {
  const keys = permKeysFor(roleBn);
  if (!keys.length) return '';
  const on = k => !existing || existing.includes(k);
  return `<div style="margin-top:10px;border-top:1px solid var(--b);padding-top:8px"><b style="font-size:14px">🔐 কোন কোন অংশে অ্যাক্সেস পাবে</b><small style="display:block;color:var(--m);margin:2px 0 6px">টিক দেওয়া অংশ দেখতে ও (অনুমতি থাকলে) কাজ করতে পারবে; টিক তুলে দিলে ওই অংশ তার কাছে দেখাই যাবে না</small>${keys.map(n => `<label style="display:flex;gap:8px;align-items:center;margin:6px 0"><input type="checkbox" name="pm" value="${esc(n[0])}" ${on(n[0]) ? 'checked' : ''} style="width:auto;margin:0"> ${esc(n[2])} ${esc(n[1])}</label>`).join('')}</div>`;
}
function permShow(sel) {
  const box = sel.closest('form') && sel.closest('form').querySelector('.pmbox'); if (!box) return;
  box.innerHTML = pmFields(sel.value, null);
}
function pmFromForm(e, role) {
  if (role !== 'accountant' && role !== 'teacher') return null;
  return [...e.target.querySelectorAll('input[name=pm]:checked')].map(x => x.value);
}
async function memAdd(e) {
  e.preventDefault(); if (!canAdm()) { toast('অনুমতি নেই'); return false }
  const d = Object.fromEntries(new FormData(e.target)), role = RCI[d.role], pw = String(d.pw || ''), em = emKey(d.em), b = e.target.querySelector('button.btn'), pm = pmFromForm(e, role);
  if (!role) return toast('ভূমিকা বেছে নিন'), false;
  if (role === 'student' ? !stuKey(d.em) : !emOk(em)) return toast(role === 'student' ? 'সঠিক মোবাইল নম্বর (০১XXXXXXXXX) বা Gmail দিন' : EMMSG), false;
  if (role === 'student' && !d.sid) return toast('শিক্ষার্থী বেছে নিন'), false;
  if (pw.length < 8 || pwWeak(pw)) return toast(PWMSG), false;
  if (!navigator.onLine) return toast('ইউজার যোগ করতে ইন্টারনেট দরকার'), false;
  if (role === 'student' && !(CTX.sa || planOf(TM && TM.plan).portal)) return toast('শিক্ষার্থী পোর্টাল মিডিয়াম বা সুপার প্যাকেজে পাওয়া যায়'), false;
  if (!MEM) await memLoad().catch(() => { });
  if (role !== 'student' && !within('users')) return false;
  if (b) b.disabled = true;
  try { const st = d.st === 'নিষ্ক্রিয়' ? 'disabled' : 'active'; if (role === 'student') await makeStu(TN, { id: d.em, name: String(d.name).trim(), sid: d.sid, pw, st }); else await makeUser(TN, { em, name: String(d.name).trim(), role, sid: d.sid, pw, st, pm }); await memLoad(); SY.pubDirty = 1; toast(role === 'student' ? 'শিক্ষার্থীর লগইন তৈরি হয়েছে — মোবাইল/Gmail ও অস্থায়ী পাসওয়ার্ড তাকে জানান; প্রথম লগইনে সে নতুন পাসওয়ার্ড দেবে' : 'ইউজার যোগ হয়েছে — তার Gmail-এ যাচাইকরণ মেইল গেছে; প্রথম লগইনে পাসওয়ার্ড বদলাতে হবে'); e.target.reset(); render() }
  catch (x) {
    const ex = role === 'student' && /আগেই একটি শিক্ষার্থী-লগইন/.test(String(x && x.message)) ? (MEM || []).find(u => u.role === 'student' && u.sk === stuKey(d.em)) : null;
    if (ex && d.sid && memSids(ex).indexOf(d.sid) < 0) { if (b) b.disabled = false; await memLinkDo(ex.uid, d.sid, 1); e.target.reset(); return false }
    toast(msgOf(x) + (x && x.step && /PERMISSION|অনুমতি/i.test(String(x.message || x.fs || '') + msgOf(x)) ? ' [ধাপ: ' + x.step + ']' : ''));
  }
  if (b) b.disabled = false; return false;
}
function showPw(title, rows) {
  mdl(title, `<p class="em" style="text-align:left">নিচের অস্থায়ী পাসওয়ার্ডগুলো <b>শুধু এখন</b> দেখানো হচ্ছে। ব্যবহারকারীকে নিরাপদে জানান; প্রথম লগইনে তাদের নতুন পাসওয়ার্ড দিতে হবে।</p>${rows.map(r => `<div class="row"><div><b>${esc(r[0])}</b><small>${esc(r[1])}</small></div><b style="font-size:20px;letter-spacing:1px;user-select:all">${esc(r[2])}</b></div>`).join('')}`);
}
async function memReset(uid_, tid) {      // পাসওয়ার্ড রিসেট: ইউজারের Gmail-এ Firebase-এর রিসেট লিংক যায়
  tid = tid || TN; if (!canAdm()) return toast('অনুমতি নেই');
  const l = tid === TN ? (MEM || []) : await memLoad(tid), m = l.find(x => x.uid === uid_); if (!m) return;
  if (uid_ === CTX.uid) return toast('নিজের পাসওয়ার্ড "পাসওয়ার্ড বদলান" বাটন থেকে বদলান');
  if (!navigator.onLine) return toast('ইন্টারনেট দরকার');
  if (m.sk) {                                // শিক্ষার্থী (মোবাইল/Gmail লগইন): নতুন ওয়ান-টাইম পাসওয়ার্ড তৈরি
    if (!confirm(m.name + '-এর জন্য নতুন ওয়ান-টাইম পাসওয়ার্ড তৈরি হবে; পুরোনো পাসওয়ার্ড আর কাজ করবে না। এগিয়ে যাবেন?')) return;
    let a = null, v = (+m.v || 0) + 1; const pw = rnd(10);
    try {
      for (let i = 0; i < 5 && !a; i++, v++) { try { a = await rawSignUp(stuEm(m.sk, v), pw) } catch (x) { if (!/EMAIL_EXISTS/.test(String(x.message))) throw x } }
      if (!a) throw new Error('রিসেট করা যায়নি; আবার চেষ্টা করুন');
      v--;
      try {
        await setDoc(mPath(tid, a.uid), { role: m.role || 'student', name: m.name, em: m.em, sk: m.sk, st: m.st, sid: m.sid || '', ...(Array.isArray(m.sids) && m.sids.length ? { sids: m.sids } : {}), mc: true, vf: !!m.vf, at: now() });
        await setDoc('utn/' + a.uid, { t: tid });
        await setDoc('sidx/' + m.sk, { t: tid, v });
      } catch (x) { try { await delDoc(mPath(tid, a.uid)); await delDoc('utn/' + a.uid) } catch (y) { } await rawDelete(a.tok); throw x }
      try { await delDoc(mPath(tid, uid_)); await delDoc('utn/' + uid_) } catch (y) { }
      await memLoad(tid); SY.pubDirty = 1; render();
      showPw('পাসওয়ার্ড রিসেট — ' + m.name, [[m.name, m.em, pw]]);
    } catch (x) { toast(msgOf(x)) }
    return;
  }
  if (!m.em) return toast('এই ইউজারের Gmail সংরক্ষিত নেই');
  if (!confirm(m.name + '-এর ' + m.em + ' ঠিকানায় পাসওয়ার্ড রিসেটের লিংক পাঠানো হবে। এগিয়ে যাবেন?')) return;
  try { await oob('PASSWORD_RESET', { email: m.em }); toast('রিসেট লিংক পাঠানো হয়েছে') } catch (x) { toast(msgOf(x)) }
}
async function memToggle(u) {
  const m = (MEM || []).find(x => x.uid === u); if (!m || !canAdm()) return;
  if (u === CTX.uid) return toast('নিজের অ্যাকাউন্ট নিষ্ক্রিয় করা যাবে না');
  try { await setDoc(mPath(TN, u), { st: m.st === 'active' ? 'disabled' : 'active' }, ['st']); await memLoad(); render() } catch (x) { toast(msgOf(x)) }
}
async function memDel(u) {
  const m = (MEM || []).find(x => x.uid === u); if (!m || !canAdm()) return;
  if (u === CTX.uid) return toast('নিজের অ্যাকাউন্ট মুছা যাবে না');
  if (m.role === 'admin' && (MEM || []).filter(x => x.role === 'admin' && x.st === 'active').length < 2) return toast('অন্তত একজন সক্রিয় অ্যাডমিন রাখতে হবে');
  if (!confirm(m.name + ' কে মুছে ফেলবেন?')) return;
  try { await delDoc(mPath(TN, u)); try { const ux = await getDoc('utn/' + u); if (ux && ux.t === TN) await delDoc('utn/' + u) } catch (e) { } if (m.sk) await delDoc('sidx/' + m.sk); await memLoad(); render(); toast('ইউজার মুছে ফেলা হয়েছে') } catch (x) { toast(msgOf(x)) }
}
function memEdit(u) {
  const m = (MEM || []).find(x => x.uid === u); if (!m || !canAdm()) return;
  const o = document.createElement('div'); o.className = 'md';
  o.innerHTML = `<div class="tb"><b style="font-size:18px">ইউজার সম্পাদনা</b><button class="btn s o" onclick="this.parentNode.parentNode.remove()">✕ বন্ধ</button></div>
  <form onsubmit="return FBX.memSave(event,'${jx(u)}')">${inp('নাম', 'name', `required value="${esc(m.name)}"`)}<label>ভূমিকা<select name="role" onchange="FBX.permShow(this)">${ROLES.map(x => `<option ${x == RC[m.role] ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></label><div class="pmbox">${pmFields(RC[m.role], m.pm || null)}</div>
  <label>শিক্ষার্থী (শুধু "শিক্ষার্থী" ভূমিকার জন্য)<select name="sid"><option value="">— নেই —</option>${S.students.map(s => `<option value="${esc(s.id)}" ${s.id == m.sid ? 'selected' : ''}>${esc(s.name)} (${esc(s.cls)})</option>`).join('')}</select></label><button class="btn">সংরক্ষণ</button></form>`;
  document.body.append(o);
}
async function memSave(e, u) {
  e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)), m = (MEM || []).find(x => x.uid === u), role = RCI[d.role];
  if (!m || !role) return false;
  if (role === 'student' && !d.sid) return toast('শিক্ষার্থী বেছে নিন'), false;
  if (m.role === 'admin' && role !== 'admin' && (MEM || []).filter(x => x.role === 'admin' && x.st === 'active').length < 2) return toast('অন্তত একজন সক্রিয় অ্যাডমিন রাখতে হবে'), false;
  const pm = pmFromForm(e, role), data = { role, name: String(d.name).trim(), sid: role === 'student' ? d.sid : '' }, mask = ['role', 'name', 'sid'];
  if (pm !== null) { data.pm = pm; mask.push('pm') } else if (m.role === 'accountant' || m.role === 'teacher') mask.push('pm');   // রোল বদলে গেলে আগের pm মুছে যাবে
  try { await setDoc(mPath(TN, u), data, mask); document.querySelectorAll('.md').forEach(x => x.remove()); await memLoad(); SY.pubDirty = 1; render() } catch (x) { toast(msgOf(x)) }
  return false;
}
/* ---------- একই অভিভাবকের একাধিক সন্তান: অ্যাডমিন নিশ্চিত করে এক লগইনে যুক্ত করেন ---------- */
async function memLinkDo(uid, sid, fromAdd) {
  if (!canAdm()) return toast('অনুমতি নেই');
  if (!navigator.onLine) return toast('ইন্টারনেট দরকার');
  const m = (MEM || []).find(x => x.uid === uid), c = (S.students || []).find(x => x.id == sid);
  if (!m || m.role !== 'student' || !c) return toast('শিক্ষার্থী পাওয়া যায়নি');
  const ids = memSids(m); if (ids.includes(sid)) return toast('এই সন্তান আগেই যুক্ত আছে');
  const kids = ids.map(id => (S.students.find(x => x.id == id) || {}).name || id).join(', ');
  const other = (MEM || []).find(x => x.uid !== uid && x.role === 'student' && memSids(x).includes(sid));
  const msg = (fromAdd ? 'এই মোবাইল/Gmail দিয়ে ' + m.name + '-এর লগইন আগে থেকেই আছে (সন্তান: ' + kids + ').\n\n' : '') + c.name + ' (' + (c.cls || '') + ') কে এই লগইনে (' + (m.em || m.name) + ') যুক্ত করবেন?\n\nএই লগইনে ঢুকলে অভিভাবক ' + (kids ? kids + ' ও ' : '') + c.name + ' — দুজনেরই ফলাফল, ফি, হাজিরা ও মেসেজ দেখতে পাবেন; উপরের বাটন দিয়ে সুইচ করা যাবে।' + (other ? '\n\n⚠ ' + c.name + '-এর আলাদা লগইনও আছে (' + other.name + '); সেটিও চালু থাকবে।' : '') + '\n\nনিশ্চিত যুক্ত করবেন?';
  if (!confirm(msg)) return;
  try {
    const extra = (Array.isArray(m.sids) ? m.sids : []).filter(x => x && x !== m.sid); if (!extra.includes(sid)) extra.push(sid);
    await setDoc(mPath(TN, uid), { sids: extra }, ['sids']);
    document.querySelectorAll('.md').forEach(x => x.remove()); await memLoad(); SY.pubDirty = 1;
    try { SY.ph = {}; await pubSync() } catch (y) { }
    toast(c.name + ' কে ' + m.name + '-এর লগইনে যুক্ত করা হয়েছে'); render();
  } catch (x) { toast(msgOf(x) + (/PERMISSION/i.test(String(x && (x.fs || x.message))) ? ' — Firestore rules আপডেট করে Publish করেছেন কি?' : ''), 1) }
}
async function memLink(e, uid) { e.preventDefault(); const sid = String(new FormData(e.target).get('sid') || ''); if (!sid) { toast('সন্তান বেছে নিন'); return false } await memLinkDo(uid, sid); return false }
async function memUnlink(uid, sid) {
  if (!canAdm()) return toast('অনুমতি নেই');
  const m = (MEM || []).find(x => x.uid === uid), c = (S.students || []).find(x => x.id == sid) || {};
  if (!m || sid === m.sid) return;
  if (!confirm((c.name || 'এই সন্তান') + ' কে এই লগইন থেকে সরাবেন? অভিভাবক আর তার তথ্য এই লগইনে দেখতে পাবেন না।')) return;
  try { await setDoc(mPath(TN, uid), { sids: (Array.isArray(m.sids) ? m.sids : []).filter(x => x && x !== sid && x !== m.sid) }, ['sids']); document.querySelectorAll('.md').forEach(x => x.remove()); await memLoad(); SY.pubDirty = 1; toast('সরানো হয়েছে'); render() } catch (x) { toast(msgOf(x)) }
}
function memKids(uid) {
  const m = (MEM || []).find(x => x.uid === uid); if (!m || !canAdm()) return;
  const ids = memSids(m), nm = id => (S.students || []).find(x => x.id == id) || {};
  mdl('সন্তান যুক্ত করুন — ' + esc(m.name), `<p class="em" style="text-align:left">লগইন: <b>${esc(m.em || '')}</b>. একই অভিভাবকের আরেক সন্তানকে এই লগইনে যুক্ত করলে অভিভাবক এক লগইনেই সুইচ করে দুজনকে দেখতে পারবেন। যুক্ত করার আগে নিশ্চিত হয়ে নিন এরা একই অভিভাবকের সন্তান।</p>${ids.map(id => `<div class="row"><div><b>${esc(nm(id).name || id)}</b><small>${esc(nm(id).cls || '')}${id === m.sid ? ' · মূল সন্তান' : ''}</small></div>${id === m.sid ? '' : `<button class="x" onclick="FBX.memUnlink('${jx(uid)}','${jx(id)}')">সরান</button>`}</div>`).join('')}<form onsubmit="return FBX.memLink(event,'${jx(uid)}')"><label>আরেক সন্তান বেছে নিন<select name="sid" required><option value="">— বেছে নিন —</option>${(S.students || []).filter(x => !ids.includes(x.id)).map(x => `<option value="${esc(x.id)}">${esc(x.name)} (${esc(x.cls)})</option>`).join('')}</select></label><button class="btn">✅ নিশ্চিত করে যুক্ত করুন</button></form>`, { nopdf: 1 });
}
PG.users = () => {
  if (!MEM && navigator.onLine && CTX && !CTX.none && !PG._ml) { PG._ml = 1; memLoad().then(() => { PG._ml = 0; if (page === 'users') render() }).catch(() => { PG._ml = 0 }) }
  if (!canAdm()) return '<div class="card"><p class="em">শুধু অ্যাডমিন ইউজার ব্যবস্থাপনা করতে পারেন</p></div>';
  const L = MEM || [], nm = id => (S.students.find(s => s.id == id) || {}).name, p = planOf(TM && TM.plan);
  return `<div class="card"><details><summary>＋ নতুন ইউজার</summary><form onsubmit="return FBX.memAdd(event)">${inp('নাম', 'name', 'required')}${inp('মোবাইল নম্বর বা Gmail (শিক্ষার্থীর জন্য মোবাইল চলবে; বাকিদের Gmail)', 'em', 'required autocomplete="off"')}<label>অস্থায়ী পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)<input type="password" name="pw" required minlength="8" autocomplete="new-password"></label><label>ভূমিকা<select name="role" onchange="FBX.permShow(this)">${ROLES.map(x => `<option>${esc(x)}</option>`).join('')}</select></label><div class="pmbox">${pmFields(ROLES[0], null)}</div><label>শিক্ষার্থী (শুধু "শিক্ষার্থী" ভূমিকার জন্য)<select name="sid"><option value="">— নেই —</option>${S.students.map(s => `<option value="${esc(s.id)}">${esc(s.name)} (${esc(s.cls)})</option>`).join('')}</select></label>${sel('অবস্থা', 'st', ['সক্রিয়', 'নিষ্ক্রিয়'])}<button class="btn">সংরক্ষণ করুন</button></form></details>${p.maxUsers ? `<small style="color:var(--m)">প্যাকেজ সীমা: ${bn(L.length)}/${bn(p.maxUsers)} জন</small>` : ''}</div>
  <div class="card">${MEM ? '' : '<p class="em">লোড হচ্ছে… (ইন্টারনেট দরকার)</p>'}${L.map(u => `<div class="row" style="flex-wrap:wrap"><div style="flex:1;min-width:160px"><b>${esc(u.name)}</b><small>${esc(RC[u.role] || u.role)} · ${u.st === 'active' ? 'সক্রিয়' : 'নিষ্ক্রিয়'}${u.em ? ' · ' + esc(u.em) : ''}${memSids(u).length ? ' · ' + memSids(u).map(id => esc(nm(id) || id)).join(' + ') : ''}${u.mc ? ' · পাসওয়ার্ড বদলানো বাকি' : ''}</small></div><div class="r" style="gap:6px;flex-wrap:wrap">${u.role === 'student' && u.sk ? `<button class="btn s o" onclick="FBX.memKids('${jx(u.uid)}')">👨‍👦 সন্তান যুক্ত</button>` : ''}<button class="btn s o" onclick="FBX.memEdit('${jx(u.uid)}')">সম্পাদনা</button><button class="btn s o" onclick="FBX.memReset('${jx(u.uid)}')">পাসওয়ার্ড রিসেট</button><button class="btn s o" onclick="FBX.memToggle('${jx(u.uid)}')">${u.st === 'active' ? 'নিষ্ক্রিয়' : 'সক্রিয়'}</button><button class="x" onclick="FBX.memDel('${jx(u.uid)}')">মুছুন</button></div></div>`).join('') || (MEM ? '<p class="em">কোনো ইউজার নেই</p>' : '')}</div>
  <div class="card"><b>ভূমিকা অনুযায়ী অনুমতি</b><div class="row"><div><b>অ্যাডমিন</b><small>সবকিছু দেখা, করা ও ইউজার ব্যবস্থাপনা</small></div></div><div class="row"><div><b>হিসাবরক্ষক</b><small>সবকিছু দেখা ও করা (ইউজার ব্যবস্থাপনা ছাড়া) — নিচে ইউজার যোগ/সম্পাদনার সময় টিক দিয়ে নির্দিষ্ট অংশে সীমিত করা যায়</small></div></div><div class="row"><div><b>শিক্ষক</b><small>নোটিশ, রুটিন ও পরীক্ষা/রেজাল্ট তৈরি ও সম্পাদনা; বাকি সব শুধু দেখা — এখানেও টিক দিয়ে নির্দিষ্ট অংশে সীমিত করা যায়</small></div></div><div class="row"><div><b>শিক্ষার্থী</b><small>শুধু নিজের রেজাল্ট, নোটিশ, মাসিক ফি ও প্রতিষ্ঠানের তথ্য দেখা</small></div></div><p class="em" style="text-align:left">হিসাবরক্ষক/শিক্ষক ইউজার যোগ বা সম্পাদনা করার সময় "কোন কোন অংশে অ্যাক্সেস পাবে" তালিকায় টিক দিয়ে/তুলে ঠিক করুন সে কী দেখতে ও করতে পারবে। এই অনুমতিগুলো Firebase সার্ভারের Security Rules দিয়ে প্রয়োগ হয়; ব্রাউজারের ডেটা বদলে কেউ অন্য মাদরাসা, ভূমিকা বা নিষিদ্ধ অংশের ডেটা পাবে না।</p></div>`;
};

/* ======================================================================
   Super Admin প্যানেল: মাদরাসা অনুমোদন, প্যাকেজ, মেয়াদ, পেমেন্ট
   ====================================================================== */
const SAD = { T: [], pay: [], ok: 0, err: '' };
let PLAT = null, PAYS = null;
const bdPlat = () => Object.assign({ bkash: '', nagad: '', rocket: '' }, Object.fromEntries(Object.entries(PLAT || {}).filter(e => e[1])));
const pnum = n => n ? esc(n) : '<i class="em">সুপার এডমিন এখনো সেট করেননি</i>';   // সোর্সে কোনো ব্যক্তিগত নম্বর হার্ডকোড নেই; শুধু platform/settings থেকে
const saOk = () => { if (!(CTX && CTX.sa)) { toast('অনুমতি নেই'); return false } return true };
async function saLoad() {
  if (!CTX || !CTX.sa) return;
  try {
    SAD.err = '';
    const [t, pr] = await Promise.all([listDocs('tenants'), runQuery('', { from: [{ collectionId: 'payments' }], where: { fieldFilter: { field: { fieldPath: 'st' }, op: 'EQUAL', value: { stringValue: 'pending' } } }, limit: 100 })]);
    SAD.T = t.map(x => Object.assign(x, { id: x._id })).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    SAD.pay = pr.filter(x => x.document).map(x => { const d = dd(x.document); d.id = d._id; return d });
    await plansLoad(true); PLAT = await getDoc('platform/settings').catch(() => null); SAD.ok = 1;
  } catch (e) { SAD.err = msgOf(e) }
  if (page === 'sa' && !TN) render();
}
const stBadge = s => s === 'pending' ? '<span class="rd">পেমেন্টের অপেক্ষায়</span>' : s === 'suspended' ? '<span class="rd">বন্ধ</span>' : 'সক্রিয়';
async function saSet(id, o, mask) { if (!saOk()) return; try { await setDoc('tenants/' + id, o, mask || Object.keys(o)); await saLoad() } catch (e) { toast(msgOf(e)) } }
const saApprove = id => { const t = SAD.T.find(x => x.id === id); saSet(id, { status: 'active', plan: t && t.plan && t.plan !== 'none' ? t.plan : 'basic', expiresAt: 0 }) };
const saTog = id => { const t = SAD.T.find(x => x.id === id); if (t) saSet(id, { status: t.status === 'suspended' ? 'active' : 'suspended' }) };
const saPlan = (id, v) => saSet(id, { plan: v });
function saExt(id, days) { const t = SAD.T.find(x => x.id === id); if (!t) return; const base = Math.max(now(), t.expiresAt || 0); saSet(id, { expiresAt: days ? base + days * 864e5 : 0 }) }
async function listNames(path) {          // ডকুমেন্টের পুরো নামসহ তালিকা (আইডিতে বিশেষ অক্ষর থাকলেও মোছা যায়)
  const out = []; let tok = '';
  do { const j = await api('GET', path, null, '?pageSize=300' + (tok ? '&pageToken=' + encodeURIComponent(tok) : '')); if (!j) break; (j.documents || []).forEach(d => out.push(d)); tok = j.nextPageToken || '' } while (tok);
  return out;
}
async function delMany(docs) { for (let i = 0; i < docs.length; i += 100) await commit(docs.slice(i, i + 100).map(d => ({ delete: d.name }))) }
async function tenantPurge(tid) {          // যেকোনো মাদরাসা (সক্রিয়/বন্ধ/পেন্ডিং/অর্ধেক-মোছা) পুরোপুরি মোছে
  if (!safeId(tid)) throw new Error('মাদরাসার আইডি সঠিক নয়');
  await delMany(await listNames('tenants/' + tid + '/records'));
  await delMany(await listNames('tenants/' + tid + '/pub'));
  try {                                    // অপেক্ষমাণ পেমেন্ট বাতিল (অনুমোদিত/বাতিল পেমেন্ট হিসাবের জন্য থাকে; TrxID পুনর্ব্যবহার ঠেকাতে মোছা হয় না)
    const pr = await runQuery('', { from: [{ collectionId: 'payments' }], where: { fieldFilter: { field: { fieldPath: 't' }, op: 'EQUAL', value: { stringValue: tid } } }, limit: 200 });
    for (const x of pr) { if (!x.document) continue; const d = dd(x.document); if (d.st === 'pending') await setDoc('payments/' + d._id, { st: 'rejected' }, ['st']) }
  } catch (e) { }
  const ms = await listNames('tenants/' + tid + '/members');
  for (const m of ms) { const u = decodeURIComponent(m.name.split('/').pop()); try { const x = await getDoc('utn/' + u); if (x && x.t === tid) await delDoc('utn/' + u) } catch (e) { } }
  await delMany(ms);
  await delDoc('tenants/' + tid);          // সবার শেষে; মাঝপথে থামলে আবার চেষ্টা করা যাবে
}
async function saDel(id) {
  if (!saOk()) return;
  try { await tenantPurge(id); toast('মাদরাসা ক্লাউড থেকে মুছে ফেলা হয়েছে'); await saLoad() } catch (e) { toast('মোছা যায়নি: ' + msgOf(e)); await saLoad() }
}
const saUnpaid = () => { const paid = new Set(SAD.pay.map(p => p.t)); return SAD.T.filter(t => t.status === 'pending' && !paid.has(t.id)) };   // পেমেন্ট জমা না দেওয়া নিবন্ধন
async function saClean() {
  if (!saOk()) return; const L = saUnpaid(); if (!L.length) return;
  if (!confirm(bn(L.length) + 'টি পেমেন্টহীন অসম্পূর্ণ নিবন্ধন মুছে ফেলবেন? (এদের কেউ পেমেন্ট জমা দেয়নি)')) return;
  let n = 0;
  for (const t of L) {
    try {
      const r = await runQuery('', { from: [{ collectionId: 'payments' }], where: { fieldFilter: { field: { fieldPath: 't' }, op: 'EQUAL', value: { stringValue: t.id } } }, limit: 1 });
      if (r.some(x => x.document)) continue;                       // যেকোনো পেমেন্ট থাকলে মোছা হবে না
      await tenantPurge(t.id); n++;
    } catch (e) { }
  }
  toast(bn(n) + 'টি মুছে ফেলা হয়েছে'); await saLoad();
}
async function saEnter(id) {
  if (!saOk()) return;
  let t = null; try { t = await getDoc('tenants/' + id) } catch (e) { }
  TM = { id, name: t ? t.name : id, st: t ? t.status : 'active', plan: t ? t.plan || 'none' : 'none', exp: t ? t.expiresAt || 0 : 0, own: t && t.ownerUid };
  CTX.tn = id; TN = id; MEM = null; K = kFor(); loadS(); syLoad(); ctxSave(); page = 'dash';
  try { history.replaceState(history.state, '', '#dash') } catch (e) { }
  render(); setTimeout(() => sync('connect'), 100); memLoad(id).catch(() => { });
}
function saHome() { if (!CTX) return; CTX.tn = ''; TN = ''; TM = null; MEM = null; K = tKey(''); S = JSON.parse(SDEF); syReset(); ctxSave(); page = 'sa'; try { history.replaceState(history.state, '', '#sa') } catch (e) { } render(); saLoad() }
async function saNew(e) {
  e.preventDefault(); if (!saOk()) return false;
  const d = Object.fromEntries(new FormData(e.target)), pw = String(d.pw || ''), em = emKey(d.em), b = e.target.querySelector('button.btn');
  if (!emOk(em)) return toast(EMMSG), false;
  if (pw.length < 8 || pwWeak(pw)) return toast(PWMSG), false;
  if (b) b.disabled = true; const tid = 'm' + uid();
  try {
    await setDoc('tenants/' + tid, { name: String(d.name).trim(), status: 'active', plan: d.plan || 'basic', expiresAt: 0, ownerUid: CTX.uid, createdAt: now() });
    try { await makeAdm(tid, { em, name: String(d.an).trim(), pw, mc: true }) } catch (x) { await delDoc('tenants/' + tid); throw x }
    toast('মাদরাসার একাউন্ট তৈরি হয়েছে — পেমেন্ট ও ভেরিফিকেশন ছাড়াই চালু (মেয়াদ সীমাহীন)'); e.target.reset(); await saLoad();
  } catch (x) { toast(msgOf(x)) }
  if (b) b.disabled = false; return false;
}
/* ---------- সুপার অ্যাডমিন: এক মাদরাসার অ্যাডমিনকে আরেক মাদরাসাতেও অ্যাডমিন করা (একই লগইনে মাদরাসা বদলানো যাবে) ---------- */
function saLinkUI(tid) {
  if (!saOk()) return; const t = SAD.T.find(x => x.id === tid); if (!t) return;
  const others = SAD.T.filter(x => x.id !== tid && x.status !== 'pending');
  if (!others.length) return toast('যুক্ত করার মতো অন্য কোনো সক্রিয় মাদরাসা নেই');
  mdl('অ্যাডমিন যুক্ত করুন — ' + esc(t.name), `<p class="em" style="text-align:left">অন্য মাদরাসার একজন অ্যাডমিনকে এই মাদরাসাতেও অ্যাডমিন বানান। তিনি একই লগইনে দুই মাদরাসার মধ্যে মেনু থেকে বদলাতে পারবেন; দুই মাদরাসার তথ্য আলাদা থাকবে।</p><label>যে মাদরাসার অ্যাডমিন<select onchange="FBX.saLinkSrc('${jx(tid)}',this.value)"><option value="">— বেছে নিন —</option>${others.map(x => `<option value="${esc(x.id)}">${esc(x.name)}</option>`).join('')}</select></label><div id="saLa"></div>`, { nopdf: 1 });
}
async function saLinkSrc(tid, src) {
  const box = document.getElementById('saLa'); if (!box) return; if (!src) { box.innerHTML = ''; return }
  box.innerHTML = '<p class="em">লোড হচ্ছে…</p>';
  try {
    const [a, b] = await Promise.all([memLoad(src), memLoad(tid)]), have = new Set(b.map(x => x.uid));
    const L = a.filter(m => m.role === 'admin' && m.st === 'active' && !have.has(m.uid));
    box.innerHTML = L.length ? L.map(m => `<div class="row"><div><b>${esc(m.name)}</b><small>${esc(m.em || '')}</small></div><button class="btn s" onclick="FBX.saLink('${jx(tid)}','${jx(src)}','${jx(m.uid)}')">যুক্ত করুন</button></div>`).join('') : '<p class="em">যুক্ত করার মতো কোনো অ্যাডমিন নেই (সবাই আগেই এখানে আছেন, অথবা ওই মাদরাসায় সক্রিয় অ্যাডমিন নেই)</p>';
  } catch (x) { box.innerHTML = '<p class="rd">' + esc(msgOf(x)) + '</p>' }
}
async function saLink(tid, src, u) {
  if (!saOk()) return; if (!navigator.onLine) return toast('ইন্টারনেট দরকার', 1);
  const t = SAD.T.find(x => x.id === tid), s0 = SAD.T.find(x => x.id === src); if (!t || !s0) return;
  try {
    const m = await getDoc(mPath(src, u)); if (!m || m.role !== 'admin') return toast('অ্যাডমিন পাওয়া যায়নি', 1);
    if (!confirm(m.name + ' (' + (s0.name) + '-এর অ্যাডমিন) কে ' + t.name + '-এও অ্যাডমিন বানাবেন?\n\nতিনি নিজের লগইনেই দুই মাদরাসা দেখতে ও মেনু থেকে বদলাতে পারবেন।')) return;
    const ut = await getDoc('utn/' + u), cur = ut && safeId(ut.t) ? ut.t : src, ids = tnIds(ut || { t: src });
    if (!ids.includes(cur)) ids.unshift(cur); if (!ids.includes(tid)) ids.push(tid);
    await setDoc(mPath(tid, u), { role: 'admin', name: m.name || '', em: m.em || '', st: 'active', sid: '', mc: false, at: now() });
    try { await setDoc('utn/' + u, { t: cur, ts: ids }, ['t', 'ts']) } catch (x) { try { await delDoc(mPath(tid, u)) } catch (y) { } throw x }
    document.querySelectorAll('.md').forEach(x => x.remove()); toast(m.name + ' কে ' + t.name + '-এ যুক্ত করা হয়েছে — পরের বার লগইনে মেনুতে "মাদরাসা বদলান" দেখাবে');
  } catch (x) { toast(msgOf(x) + (/PERMISSION|অনুমতি/i.test(String(x && (x.fs || x.message)) + msgOf(x)) ? ' — Firestore rules আপডেট করে Publish করেছেন কি?' : ''), 1) }
}
async function saReset(id) {
  if (!saOk()) return; const l = await memLoad(id).catch(x => { toast(msgOf(x)); return [] }), a = l.find(m => m.role === 'admin' && m.st === 'active') || l.find(m => m.role === 'admin');
  if (!a) return toast('এই মাদরাসায় কোনো অ্যাডমিন নেই'); memReset(a.uid, id);
}
async function payOk(id, yes) {
  if (!saOk()) return; const p = SAD.pay.find(x => x.id === id), t = p && SAD.T.find(x => x.id === p.t); if (!p) return;
  if (p.st && p.st !== 'pending') return toast('এই অনুরোধ আগেই প্রসেস হয়েছে');    // রিট্রাই/ডাবল-ক্লিকে দ্বিতীয়বার মেয়াদ যোগ হওয়া ঠেকানো
  if (yes && !t) return toast('এই মাদরাসাটি আর নেই; অনুমোদন করা যাবে না — বাতিল করুন');
  if (yes && t) {
    const pr = planOf(p.plan).price;
    if (pr && +p.amt !== +pr && !confirm('পাঠানো টাকা (' + p.amt + ') প্যাকেজের বর্তমান মূল্যের (' + pr + ') সাথে মিলছে না। তবুও অনুমোদন করবেন?')) return;
  }
  try {
    const writes = [];
    if (yes && t) {
      const o = { plan: p.plan, expiresAt: 0 };
      if (t.status === 'pending') o.status = 'active';          // প্রথম পেমেন্ট নিশ্চিত হলে অ্যাপ চালু
      writes.push({ update: { name: docName('tenants/' + t.id), fields: toF(o) }, updateMask: { fieldPaths: Object.keys(o) } });
    }
    writes.push({ update: { name: docName('payments/' + id), fields: toF({ st: yes ? 'approved' : 'rejected' }) }, updateMask: { fieldPaths: ['st'] } });
    await commit(writes);     // মেয়াদ বাড়ানো ও স্ট্যাটাস বদল — একই ব্যাচে, তাই আংশিক প্রয়োগ/ডাবল-অ্যাড হবে না
    toast(yes ? 'পেমেন্ট অনুমোদিত' : 'প্রত্যাখ্যাত'); await saLoad();
  } catch (e) { toast(msgOf(e)) }
}
const LOCKABLE = () => NAV.filter(n => !['sa', 'dash', 'setup', 'settings', 'notifs', 'homework', 'donate'].includes(n[0])).concat(SUBF(), ATT.map(x => ['at_' + x[0], x[2], x[1]]));   // প্যাকেজে চালু/বন্ধ করা যায় এমন পাতা ও ভেতরের ফিচার
const SUBF = () => [['ex_card', 'রেজাল্ট কার্ড', '🧾'], ['ex_adm', 'প্রবেশপত্র', '🎫'], ['ex_seat', 'সিট বন্টন', '🪑'], ['ex_rep', 'পরীক্ষার রিপোর্ট ও পরিসংখ্যান', '📈'], ['ex_pub', 'ফলাফল প্রকাশ', '📢']];
/* প্যাকেজ বাছাই পাতায় ঐ প্যাকেজের চালু ফিচার, আইকনসহ */
const planFeats = p => LOCKABLE().filter(n => !(p.lock || []).includes(n[0]) && (n[0] !== 'portal' || p.portal)).map(n => `<div style="display:flex;gap:8px;margin:4px 0"><span>✅</span><span>${esc(n[2])} ${esc(n[1])}</span></div>`).join('')
async function planSave(e) {
  e.preventDefault(); if (!saOk()) return false;
  const f = e.target, d = Object.fromEntries(new FormData(f)), id = String(d.id || '').trim().toLowerCase();
  if (!/^[a-z0-9_]{2,20}$/.test(id) || id === 'none') return toast('আইডি: ইংরেজি ছোট হাতের অক্ষর/সংখ্যা (none নয়)'), false;
  const price = Math.round(+en(d.price)); if (!(price >= 0) || price > 100000) return toast('মূল্য ০ থেকে ১,০০,০০০ টাকার মধ্যে দিন'), false;
  const on = new Set([...f.querySelectorAll('input[name=pg]:checked')].map(x => x.value));
  const lock = LOCKABLE().map(n => n[0]).filter(x => !on.has(x));
  try { await setDoc('plans/' + id, { name: String(d.name || '').trim() || id, price, maxStudents: Math.max(0, Math.round(+en(d.ms)) || 0), maxUsers: Math.max(0, Math.round(+en(d.mu)) || 0), portal: d.portal === '1', lock, perks: lines(String(d.perks || '')), order: +en(d.ord) || 9, note: String(d.note || '') }); toast('প্যাকেজ সংরক্ষিত'); await saLoad() } catch (x) { toast(msgOf(x)) }
  return false;
}
async function planDel(id) {
  if (!saOk()) return; const n = SAD.T.filter(t => t.plan === id).length;
  if (n) return toast('এই প্যাকেজে ' + bn(n) + 'টি মাদরাসা আছে; আগে তাদের অন্য প্যাকেজে সরান');
  if (!confirm('এই প্যাকেজ মুছে ফেলবেন?')) return;
  try { await delDoc('plans/' + id); toast('প্যাকেজ মুছে ফেলা হয়েছে'); await saLoad() } catch (x) { toast(msgOf(x)) }
}
async function platSave(e) {
  e.preventDefault(); if (!saOk()) return false; const d = Object.fromEntries(new FormData(e.target)), o = {};
  for (const k of ['bkash', 'nagad', 'rocket']) { o[k] = en(d[k]).replace(/[^\d]/g, ''); if (!/^\d{10,15}$/.test(o[k])) return toast('নম্বরটি সঠিক নয় (১০–১৫ সংখ্যা): ' + { bkash: 'বিকাশ', nagad: 'নগদ', rocket: 'রকেট' }[k]), false }
  try { await setDoc('platform/settings', o); PLAT = o; toast('পেমেন্ট নম্বর সংরক্ষিত — সব মাদরাসার পেমেন্ট পাতায় এখন থেকে এই নম্বর দেখাবে'); await saLoad() } catch (x) { toast(msgOf(x)) }
  return false;
}
const planForm = p => {
  const isNew = !p.id, lk = p.lock || [];
  return `<form onsubmit="return FBX.planSave(event)" style="border-top:1px solid var(--b);padding-top:10px;margin-top:10px">${isNew ? '' : `<div class="row"><b style="font-size:17px">${esc(p.name)}</b><b>${tk(p.price)}</b></div>`}<div class="fg">${inp('আইডি (ইংরেজি)', 'id', `required value="${esc(p.id || '')}" ${p.id ? 'readonly' : ''}`)}${inp('নাম', 'name', `required value="${esc(p.name || '')}"`)}${inp('মূল্য (৳)', 'price', `required inputmode="numeric" value="${p.price || 0}"`)}${inp('সর্বোচ্চ শিক্ষার্থী (০=সীমাহীন)', 'ms', `inputmode="numeric" value="${p.maxStudents || 0}"`)}${inp('সর্বোচ্চ ইউজার (০=সীমাহীন)', 'mu', `inputmode="numeric" value="${p.maxUsers || 0}"`)}${inp('ক্রম', 'ord', `inputmode="numeric" value="${p.order || 9}"`)}</div>
  <div style="margin-top:8px"><b style="font-size:14px">✅ চালু ফিচার <small style="font-weight:400;color:var(--m)">(টিক দেওয়া পাতা এই প্যাকেজে পাওয়া যাবে)</small></b>${LOCKABLE().map(n => `<label style="display:flex;gap:8px;align-items:center;margin:6px 0"><input type="checkbox" name="pg" value="${esc(n[0])}" ${isNew || !lk.includes(n[0]) ? 'checked' : ''} style="width:auto;margin:0"> ${esc(n[2])} ${esc(n[1])}</label>`).join('')}</div>
  <label>শিক্ষার্থী পোর্টাল<select name="portal"><option value="1" ${p.portal ? 'selected' : ''}>আছে</option><option value="0" ${p.portal ? '' : 'selected'}>নেই</option></select></label>
  <label>সুবিধার তালিকা — পেমেন্ট পাতায় যা দেখাবে (প্রতি লাইনে একটি)<textarea name="perks" rows="5">${esc((p.perks || []).join('\n'))}</textarea></label>${inp('মন্তব্য (প্যাকেজের নিচে ছোট লেখা)', 'note', `value="${esc(p.note || '')}"`)}
  <div class="f2" style="margin-top:6px"><button class="btn s">${isNew ? 'প্যাকেজ যোগ করুন' : 'সংরক্ষণ'}</button>${isNew ? '' : `<button type="button" class="x" onclick="FBX.planDel('${jx(p.id)}')">প্যাকেজ মুছুন</button>`}</div></form>`;
};
let SAT = '';
const saTab = t => { SAT = t; render() };
PG.sa = () => {
  if (ROLE() != 'সুপার এডমিন') return '';
  const T = SAD.T, pl = PLANS || DEFPLANS, un = new Set(saUnpaid().map(t => t.id)), vis = T.filter(t => !un.has(t.id)), hid = T.length - vis.length, pt = bdPlat();
  const tab = SAT || (SAD.pay.length ? 'req' : 'mad');
  const tb = (id, l) => `<button class="${tab === id ? 'on' : ''}" onclick="FBX.saTab('${id}')">${l}</button>`;
  const head = SAD.err ? `<div class="card"><b class="rd">লোড হয়নি:</b> ${esc(SAD.err)} <button class="btn s o" onclick="FBX.saLoad()">আবার</button></div>` : !SAD.ok ? '<div class="card"><p class="em">লোড হচ্ছে… (ইন্টারনেট দরকার)</p></div>' : '';
  let body = '';
  if (tab === 'req') {
    body = `<div class="card"${SAD.pay.length ? ' style="border:2px solid var(--p)"' : ''}><b>💳 পেমেন্ট অনুরোধ (${bn(SAD.pay.length)})</b><p class="em" style="text-align:left">শুধু যারা পেমেন্ট জমা দিয়েছেন তাদের অনুরোধই এখানে আসে। বিকাশ/নগদ/রকেটের অ্যাপে TrxID ও টাকা মিলিয়ে অনুমোদন দিন; অনুমোদনে মেয়াদ সীমাহীন হয়।</p>${SAD.pay.map(p => { const t = T.find(x => x.id === p.t), pr = planOf(p.plan).price; return `<div class="row" style="flex-wrap:wrap"><div style="flex:1;min-width:170px"><b>${esc(t ? t.name : 'মুছে ফেলা মাদরাসা')}</b><small>${esc(planOf(p.plan).name)} · ${tk(p.amt)} · ${esc(p.method)} · TrxID ${esc(p.trx)} · ${esc(p.from)} · ${dt(p.at)}</small>${pr && p.amt !== pr ? `<small class="rd">⚠ প্যাকেজের বর্তমান মূল্য ${tk(pr)}; পাঠানো টাকা মিলিয়ে দেখুন</small>` : ''}</div><div class="r" style="gap:6px">${t ? `<button class="btn s" onclick="FBX.payOk('${jx(p.id)}',1)">অনুমোদন</button>` : ''}<button class="x" onclick="FBX.payOk('${jx(p.id)}',0)">বাতিল</button></div></div>` }).join('') || '<p class="em">কোনো পেমেন্ট অনুরোধ নেই</p>'}</div>`;
  } else if (tab === 'mad') {
    body = `<div class="card"><details><summary>＋ নতুন মাদরাসার একাউন্ট তৈরি</summary><form onsubmit="return FBX.saNew(event)">${inp('মাদরাসার নাম', 'name', 'required')}${inp('অ্যাডমিনের নাম', 'an', 'required')}${inp('অ্যাডমিনের Gmail (লগইন আইডি)', 'em', 'required type="email" inputmode="email"')}<label>অস্থায়ী পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)<input type="password" name="pw" required minlength="8" autocomplete="new-password"></label><label>প্যাকেজ<select name="plan">${pl.map(p => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join('')}</select></label><p class="em" style="text-align:left">এখান থেকে তৈরি অ্যাকাউন্টে পেমেন্ট ও Gmail ভেরিফিকেশন লাগে না; গ্রাহক সরাসরি এই Gmail ও পাসওয়ার্ড দিয়ে ঢুকতে পারবেন।</p><button class="btn">একাউন্ট তৈরি করুন</button></form></details></div>
  <div class="card"><b>🏫 মাদরাসার একাউন্টসমূহ (${bn(vis.length)})</b>${vis.map(t => `<div class="row" style="flex-wrap:wrap"><div style="flex:1;min-width:170px"><b>${esc(t.name)}</b><small>${stBadge(t.status)} · প্যাকেজ: ${esc(planOf(t.plan).name)} · মেয়াদ: ${t.expiresAt ? dt(t.expiresAt) + (t.expiresAt < now() ? ' <span class="rd">(শেষ)</span>' : '') : 'সীমাহীন'}</small></div><div class="r" style="gap:6px;flex-wrap:wrap"><button class="btn s" onclick="FBX.saEnter('${jx(t.id)}')">প্রবেশ</button><button class="btn s" ${planOf(t.plan).order >= Math.max(...pl.map(x => x.order)) ? 'disabled' : ''} onclick="FBX.saGive('${jx(t.id)}')">⭐ প্রিমিয়াম দিন</button><select aria-label="প্যাকেজ বদলান" onchange="FBX.saPlan('${jx(t.id)}',this.value)" style="width:auto">${pl.map(p => `<option value="${esc(p.id)}" ${p.id === t.plan ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select><button class="btn s o" onclick="FBX.saExt('${jx(t.id)}',30)">+১ মাস</button><button class="btn s o" onclick="FBX.saExt('${jx(t.id)}',365)">+১ বছর</button><button class="btn s o" onclick="FBX.saExt('${jx(t.id)}',0)">সীমাহীন</button>${t.status === 'pending' ? '' : `<button class="btn s o" onclick="FBX.saTog('${jx(t.id)}')">${t.status === 'suspended' ? 'চালু করুন' : 'বন্ধ করুন'}</button>`}<button class="btn s o" onclick="FBX.saReset('${jx(t.id)}')">অ্যাডমিন পাসওয়ার্ড রিসেট</button><button class="btn s o" onclick="FBX.saLinkUI('${jx(t.id)}')">🔗 অ্যাডমিন যুক্ত করুন</button><button class="x" onclick="if(!this.dataset.s){this.dataset.s=1;this.textContent='নিশ্চিত? ক্লাউডের সব তথ্য মুছবে';return}FBX.saDel('${jx(t.id)}')">🗑 মুছুন</button></div></div>`).join('') || '<p class="em">কোনো একাউন্ট নেই</p>'}${hid ? `<p class="em" style="text-align:left">পেমেন্ট জমা না দেওয়া ${bn(hid)}টি অসম্পূর্ণ নিবন্ধন তালিকায় দেখানো হচ্ছে না। <button class="btn s o" onclick="FBX.saClean()">এগুলো মুছে ফেলুন</button></p>` : ''}</div>`;
  } else if (tab === 'pkg') {
    body = `<div class="card"><b>📦 প্যাকেজ — মূল্য ও সুবিধা</b><p class="em" style="text-align:left">মূল্য, সীমা, চালু ফিচার ও সুবিধার তালিকা যেকোনো সময় বদলানো যায়। সংরক্ষণ করলে সব মাদরাসার পেমেন্ট পাতায় নতুন মূল্য/সুবিধা দেখাবে; ফিচার বদল চালু মাদরাসাগুলোতেও কার্যকর হবে।</p>${pl.map(planForm).join('')}<details style="margin-top:12px"><summary>＋ নতুন প্যাকেজ</summary>${planForm({})}</details></div>`;
  } else {
    body = `<div class="card"><b>💳 পেমেন্ট নম্বর</b><p class="em" style="text-align:left">মাদরাসাগুলো এই নম্বরে Send Money করবে। বদলালে সব মাদরাসার পেমেন্ট পাতায় সাথে সাথে নতুন নম্বর দেখাবে।</p><form onsubmit="return FBX.platSave(event)"><div class="fg">${inp('বিকাশ', 'bkash', `required inputmode="tel" value="${esc(pt.bkash)}"`)}${inp('নগদ', 'nagad', `required inputmode="tel" value="${esc(pt.nagad)}"`)}${inp('রকেট', 'rocket', `required inputmode="tel" value="${esc(pt.rocket)}"`)}</div><button class="btn">সংরক্ষণ</button></form></div>
  <div class="card"><b>সুপার এডমিন: ${esc(CTX.name || '')}</b><small>UID: ${esc(CTX.uid)}</small><div class="f2" style="margin-top:8px"><button class="btn s o" onclick="FBX.cpw()">🔑 পাসওয়ার্ড বদলান</button><button class="btn s o" onclick="FBX.saLoad()">⟳ রিফ্রেশ</button></div></div>`;
  }
  return `${head}<div class="xt">${tb('req', '💳 পেমেন্ট' + (SAD.pay.length ? ' (' + bn(SAD.pay.length) + ')' : ''))}${tb('mad', '🏫 মাদরাসা')}${tb('pkg', '📦 প্যাকেজ')}${tb('set', '⚙️ পেমেন্ট নম্বর')}</div>${body}`;
};

/* ---------- সাবস্ক্রিপশন (মাদরাসার অ্যাডমিনের পাতা) ---------- */
async function payLoad() { try { const rs = await runQuery('', { from: [{ collectionId: 'payments' }], where: { fieldFilter: { field: { fieldPath: 't' }, op: 'EQUAL', value: { stringValue: TN } } }, limit: 20 }); PAYS = rs.filter(x => x.document).map(x => { const d = dd(x.document); d.id = d._id; return d }).sort((a, b) => b.at - a.at) } catch (e) { PAYS = PAYS || [] } if (page === 'setup' || (CTX && !CTX.sa && TM && (TM.st === 'pending' || isExp()))) render() }
async function payReq(e) {
  e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)), p = planOf(d.plan);
  if (!navigator.onLine) return toast('ইন্টারনেট দরকার'), false;
  const trx = String(en(d.trx)).replace(/[^A-Za-z0-9]/g, '').toUpperCase(), mk = { 'বিকাশ': 'b', 'নগদ': 'n', 'রকেট': 'r' }[d.method], from = en(d.from).trim();
  if (!mk || !/^[A-Z0-9]{6,30}$/.test(trx)) return toast('ট্রানজ্যাকশন আইডি সঠিক নয় (৬-৩০ অক্ষর/সংখ্যা)'), false;
  if (!p.price) return toast('প্যাকেজ বেছে নিন'), false;
  try { await createDoc('payments/tx_' + trx, { t: TN, plan: p.id, amt: p.price, method: d.method, mk, trx, from, st: 'pending', at: now() }); toast('পেমেন্ট জমা হয়েছে — যাচাইয়ের পর অ্যাপ চালু হবে'); e.target.reset(); PAYS = null; payLoad() }
  catch (x) { toast(/ALREADY_EXISTS|PERMISSION|already/i.test(String(x.message)) ? 'এই ট্রানজ্যাকশন আইডি আগেই জমা হয়েছে বা সঠিক নয়' : msgOf(x)) }
  return false;
}
function subCard() {
  if (!TM || !CTX || CTX.none || (CTX.sa && !TN) || CTX.role === 'student') return '';
  if (PAYS === null && CTX.role === 'admin' && navigator.onLine) { PAYS = []; payLoad() }
  const p = planOf(TM.plan), pt = bdPlat(), pl = (PLANS || DEFPLANS).filter(x => x.price > 0);
  return `<div class="card"><b>💎 সাবস্ক্রিপশন</b><div class="row"><span>প্যাকেজ</span><b>${esc(p.name)}${p.price ? ' · ' + tk(p.price) : ''}</b></div><div class="row"><span>মেয়াদ</span><b class="${isExp() ? 'rd' : ''}">${TM.exp ? dt(TM.exp) + (isExp() ? ' (শেষ)' : '') : 'সীমাহীন'}</b></div><div class="row"><span>শিক্ষার্থী সীমা</span><b>${p.maxStudents ? bn((S.students || []).length) + '/' + bn(p.maxStudents) : 'সীমাহীন'}</b></div><div class="row"><span>ইউজার সীমা</span><b>${p.maxUsers ? bn((MEM || []).length) + '/' + bn(p.maxUsers) : 'সীমাহীন'}</b></div>
  ${CTX.role === 'admin' ? `<details style="margin-top:8px"><summary>প্যাকেজ নবায়ন / আপগ্রেড</summary><p class="em" style="text-align:left">বিকাশ ${pnum(pt.bkash)} · নগদ ${pnum(pt.nagad)} · রকেট ${pnum(pt.rocket)} (পার্সোনাল, Send Money)। টাকা পাঠিয়ে নিচের ফর্ম পূরণ করুন।</p><form onsubmit="return FBX.payReq(event)"><label>প্যাকেজ<select name="plan">${pl.map(x => `<option value="${esc(x.id)}">${esc(x.name)} — ${tk(x.price)}</option>`).join('')}</select></label>${sel('মাধ্যম', 'method', ['বিকাশ', 'নগদ', 'রকেট'])}${inp('ট্রানজ্যাকশন আইডি', 'trx', 'required')}${inp('যে নম্বর থেকে পাঠিয়েছেন', 'from', 'required inputmode="tel"')}<button class="btn">অনুরোধ পাঠান</button></form>${(PAYS || []).map(x => `<div class="row"><span>${dt(x.at)} · ${esc(planOf(x.plan).name)}</span><b>${x.st === 'approved' ? 'অনুমোদিত' : x.st === 'rejected' ? 'বাতিল' : 'অপেক্ষমাণ'}</b></div>`).join('')}</details>` : ''}</div>`;
}

/* ---------- ক্লাউড কার্ড, গেট স্ক্রিন, ব্যানার ---------- */
function cloudUI() {
  if (!CTX || CTX.none) return '';
  if (CTX.demo) return demoCard();
  const p = Object.keys(SY.pn).length, stu = CTX.role === 'student' && !CTX.sa;
  return subCard() + `<div class="card"><b>☁ ক্লাউড সিঙ্ক ও অ্যাকাউন্ট</b><p class="em" style="text-align:left">ডেটা আপনার মাদরাসার আলাদা Firebase অংশে সংরক্ষিত হয়; ইন্টারনেট না থাকলে এই ডিভাইসে জমা থাকে ও পরে নিজে থেকে সিঙ্ক হয়। 🟢 অনলাইন · ⚪ অফলাইন · ☁✓ সিঙ্ক সম্পূর্ণ · ☁⏳ আপলোড বাকি।</p>
  <div class="row"><span>ব্যবহারকারী</span><b>${esc(CTX.name || CTX.em || '')} · ${esc(CTX.sa ? 'সুপার এডমিন' : RC[CTX.role] || '')}</b></div>
  <div class="row"><span>মাদরাসা</span><b>${esc(TM ? TM.name : '—')}</b></div>
  <div class="row"><span>অবস্থা</span><b>${navigator.onLine ? 'অনলাইন' : 'অফলাইন'} · ${SY.err && SY.err != 'reauth' ? '<span class="rd">' + esc(SY.err) + '</span>' : p ? 'আপলোড বাকি: ' + bn(p) : 'আপ-টু-ডেট'}</b></div>
  <div class="row"><span>সর্বশেষ সিঙ্ক</span><b>${SY.last ? new Date(SY.last).toLocaleString('bn-BD', { hour12: true }) : '—'}</b></div>
  <div class="f2" style="margin-top:10px"><button class="btn" onclick="FBX.sync('connect');toast('সিঙ্ক শুরু')">এখনই সিঙ্ক</button><button class="btn o" onclick="appUpdate(this)">🔄 অ্যাপ আপডেট</button>${stu ? '' : '<button class="btn o" onclick="if(!this.dataset.s){this.dataset.s=1;this.textContent=\'নিশ্চিত?\';return}FBX.resync()">ক্লাউড থেকে নতুন করে মেলান</button>'}</div>
  <div class="f2" style="margin-top:10px"><button class="btn o" onclick="FBX.cpw()">🔑 পাসওয়ার্ড বদলান</button><button class="btn" style="background:var(--r)" onclick="logout()">লগআউট</button></div>
  ${stu || ls.g(K + ':pre') === null ? '' : '<div class="f2" style="margin-top:10px"><button class="btn o" onclick="FBX.undoRestore()">↶ শেষ রিস্টোর বাতিল করুন</button></div>'}
  ${stu || p ? '' : '<div style="margin-top:10px"><button class="btn s o" onclick="FBX.wipe()">এই ডিভাইস থেকে মাদরাসার ডেটা মুছুন (ক্লাউডে থাকবে)</button></div>'}</div>`;
}
const gcard = (t, h) => `<div class="card" style="max-width:520px;margin:24px auto"><h3 style="margin:0 0 8px">${t}</h3>${h}</div>`;
let PLATTRY = 0;
function payGate(kind) {
  const out = '<div class="f2" style="margin-top:12px">' + tnBtn() + '<button class="btn" style="background:var(--r)" onclick="logout()">লগআউট</button></div>';
  const title = kind === 'exp' ? '⏰ সাবস্ক্রিপশনের মেয়াদ শেষ' : '💳 প্যাকেজ বেছে নিন';
  if (CTX.role !== 'admin') return gcard(title, `<p class="em" style="text-align:left"><b>${esc(TM.name)}</b>-এর সাবস্ক্রিপশন এখন চালু নেই। মাদরাসার অ্যাডমিনকে পেমেন্ট সম্পন্ন করতে বলুন।</p><button class="btn" onclick="FBX.connect().then(()=>render())">⟳ আবার দেখুন</button>${out}`);
  if (navigator.onLine) {
    if (PLANS === null) plansLoad().then(() => render());
    if (PAYS === null) { PAYS = []; payLoad() }
    if (!PLAT && !PLATTRY) { PLATTRY = 1; getDoc('platform/settings').then(x => { PLAT = x; render() }).catch(() => { }) }
  }
  const pt = bdPlat(), pl = (PLANS || DEFPLANS).filter(x => x.price > 0), P = PAYS || [], pendP = P.some(x => x.st === 'pending');
  return `<div style="max-width:560px;margin:16px auto">
  <div class="card"><h3 style="margin:0 0 6px">${title}</h3><p class="em" style="text-align:left"><b>${esc(TM.name)}</b> চালু করতে একটি প্যাকেজ বেছে পেমেন্ট করুন। পেমেন্ট যাচাই হলেই অ্যাপ চালু হবে।</p>${pendP ? '<p class="rd" style="text-align:left"><b>⏳ আপনার পেমেন্ট যাচাইয়ের অপেক্ষায় আছে।</b></p>' : ''}</div>
  ${pl.map(p => `<div class="card"><div class="row"><b style="font-size:18px">${esc(p.name)}</b><b style="font-size:18px">${tk(p.price)}</b></div>${p.note ? `<small style="color:var(--m)">${esc(p.note)}</small>` : ''}<div style="margin-top:8px"><b>ফিচারসমূহ</b>${planFeats(p)}</div><div style="margin-top:6px">${(p.perks || []).map(x => `<div>✔ ${esc(x)}</div>`).join('')}</div></div>`).join('')}
  <div class="card"><b>পেমেন্ট নম্বর (Send Money — পার্সোনাল)</b><div class="row"><span>বিকাশ</span><b style="user-select:all">${pnum(pt.bkash)}</b></div><div class="row"><span>নগদ</span><b style="user-select:all">${pnum(pt.nagad)}</b></div><div class="row"><span>রকেট</span><b style="user-select:all">${pnum(pt.rocket)}</b></div></div>
  <div class="card"><b>টাকা পাঠানোর পর তথ্য দিন</b><form onsubmit="return FBX.payReq(event)"><label>প্যাকেজ<select name="plan">${pl.map(x => `<option value="${esc(x.id)}">${esc(x.name)} — ${tk(x.price)}</option>`).join('')}</select></label>${sel('মাধ্যম', 'method', ['বিকাশ', 'নগদ', 'রকেট'])}${inp('ট্রানজ্যাকশন আইডি (TrxID)', 'trx', 'required')}${inp('যে নম্বর থেকে পাঠিয়েছেন', 'from', 'required inputmode="tel"')}<button class="btn">পেমেন্ট জমা দিন</button></form></div>
  ${P.length ? `<div class="card"><b>পেমেন্টের অবস্থা</b>${P.map(x => `<div class="row"><span>${dt(x.at)} · ${esc(planOf(x.plan).name)} · ${esc(x.method)}</span><b class="${x.st === 'rejected' ? 'rd' : ''}">${x.st === 'approved' ? 'অনুমোদিত' : x.st === 'rejected' ? 'বাতিল' : 'অপেক্ষমাণ'}</b></div>`).join('')}</div>` : ''}
  <div class="card"><div class="f2"><button class="btn" onclick="FBX.connect().then(()=>render())">⟳ অনুমোদন হয়েছে কি দেখুন</button><button class="btn o" onclick="abFile()">↓ JSON ব্যাকআপ</button></div>${out}</div></div>`;
}
function gate() {
  if (!CTX) return '';
  const out = '<div class="f2" style="margin-top:12px">' + tnBtn() + '<button class="btn" style="background:var(--r)" onclick="logout()">লগআউট</button></div>';
  if (CTX.none) {
    if (CTX.unv) return gcard('✉️ Gmail যাচাই করুন', `<p class="em" style="text-align:left"><b>${esc(CTX.em)}</b>-এ একটি যাচাইকরণ ইমেইল পাঠানো হয়েছে। ইমেইলের লিংকে ক্লিক করুন (না পেলে স্প্যাম/প্রমোশন ফোল্ডার দেখুন), তারপর নিচের বাটন চাপুন।</p><div class="f2"><button class="btn" onclick="FBX.verCheck()">আমি যাচাই করেছি</button><button class="btn o" onclick="FBX.verResend()">আবার পাঠান</button></div>${out}`);
    if (CTX.off) return gcard('🚫 অ্যাকাউন্ট বন্ধ', `<p class="em" style="text-align:left">আপনার অ্যাকাউন্ট নিষ্ক্রিয় করা হয়েছে। অ্যাডমিনের সাথে যোগাযোগ করুন।</p>${out}`);
    return gcard('ℹ️ কোনো মাদরাসার সাথে যুক্ত নন', `<p class="em" style="text-align:left">নতুন মাদরাসার অ্যাডমিন হলে নিচে নিবন্ধন সম্পূর্ণ করুন। অন্য কারও দেওয়া অ্যাকাউন্ট হলে অ্যাডমিনের সাথে যোগাযোগ করুন।</p><form onsubmit="return FBX.regComplete(event)">${inp('মাদরাসার নাম', 'name', 'required')}${inp('অ্যাডমিনের নাম', 'an', 'required')}<button class="btn">নিবন্ধন সম্পূর্ণ করুন</button></form><details style="margin-top:10px"><summary>প্ল্যাটফর্ম মালিক (Super Admin)?</summary><p class="em" style="text-align:left">Firebase Console → Firestore → <b>superAdmins</b> কালেকশনে Document ID হিসেবে নিচের UID দিয়ে একটি ডকুমেন্ট বানান (ফিল্ড: name = আপনার নাম), তারপর লগআউট করে আবার লগইন করুন।</p><div style="font-weight:700;word-break:break-all;user-select:all;padding:10px;border:2px dashed var(--p);border-radius:10px">${esc(CTX.uid)}</div></details>${out}`);
  }
  if (CTX.sa) return '';
  if (!TM) return gcard('লোড হচ্ছে…', `<p class="em">মাদরাসার তথ্য আনা যায়নি। ইন্টারনেট চালু করে আবার চেষ্টা করুন।</p><button class="btn" onclick="FBX.connect()">আবার চেষ্টা</button>${out}`);
  if (TM.st === 'suspended') return gcard('🚫 মাদরাসা বন্ধ আছে', `<p class="em" style="text-align:left">এই মাদরাসার অ্যাক্সেস বন্ধ। Super Admin-এর সাথে যোগাযোগ করুন।</p>${out}`);
  if (TM.st === 'pending') return payGate('new');
  if (isExp()) return payGate('exp');
  if (CTX.mc) return gcard('🔑 নতুন পাসওয়ার্ড দিন', `<p class="em" style="text-align:left">আপনার পাসওয়ার্ড অস্থায়ী। চালিয়ে যেতে নিজের নতুন পাসওয়ার্ড দিন।</p><form onsubmit="event.preventDefault();FBX.cpw(this.p.value)"><label>নতুন পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)<input type="password" name="p" required minlength="8" autocomplete="new-password"></label><button class="btn">সংরক্ষণ</button></form>${out}`);
  // শিক্ষার্থী: নতুন পাসওয়ার্ড দেওয়ার পর আর আইডি/রোল/শ্রেণি যাচাই লাগে না — পোর্টাল নিজে থেকেই চালু হয় (শুধু তথ্য না এলে অপেক্ষার কার্ড)
  if (CTX.role === 'student' && !CTX.sa && !(S.students || [])[0]) return gcard('⏳ আপনার তথ্য লোড হচ্ছে', `<p class="em" style="text-align:left">ইন্টারনেট চালু আছে কিনা দেখুন। তথ্য না এলে অ্যাডমিনকে "শিক্ষার্থী পোর্টাল" পাতা থেকে আপনার তথ্য প্রকাশ করতে বলুন।</p><div class="f2"><button class="btn" onclick="FBX.connect()">আবার চেষ্টা</button></div>${out}`);
  return '';
}
function banners() {
  if (!CTX || CTX.none || !$('#main') || $('#fbn')) return;
  const h = [];
  if (isExp()) h.push('<b class="rd">⚠ সাবস্ক্রিপশনের মেয়াদ শেষ</b> — এখন শুধু দেখা ও ব্যাকআপ নেওয়া যাবে। সেটিং থেকে নবায়ন করুন।');
  if (SY.err === 'reauth' && CTX.role !== 'student' || SY.err === 'reauth') h.push('অনলাইন সিঙ্ক বন্ধ আছে। <a style="cursor:pointer;color:var(--p)" onclick="FBX.reauth()">পাসওয়ার্ড দিয়ে চালু করুন</a>');
  if (SY.hold) h.push(`<b class="rd">⚠ একসাথে ${bn(SY.hold.length)}টি রেকর্ড মুছে গেছে।</b> ভুলে হলে ক্লাউড থেকে ফিরিয়ে আনুন। <div class="f2" style="margin-top:6px"><button class="btn s o" onclick="FBX.holdNo()">ফিরিয়ে আনুন</button><button class="btn s" onclick="FBX.holdOk(this)">মোছা নিশ্চিত করুন</button></div>`);
  if (SY.conf.length) h.push(`অন্য ডিভাইসের নতুন পরিবর্তনের কারণে ${bn(SY.conf.length)}টি পরিবর্তন প্রতিস্থাপিত হয়েছে। <div class="f2" style="margin-top:6px"><button class="btn s o" onclick="FBX.confKeep()">আমারটা রাখুন</button><button class="btn s" onclick="FBX.confClear()">ঠিক আছে</button></div>`);
  if (SY.big && SY.big.length) h.push('<b class="rd">কিছু রেকর্ড (ছবিসহ) খুব বড়; ছবি ছোট করে আবার সংরক্ষণ করুন।</b>');
  if (h.length) $('#main').insertAdjacentHTML('afterbegin', `<div id="fbn" class="card" style="border:2px solid #dc2626">${h.join('<hr style="border:0;border-top:1px solid var(--b)">')}</div>`);
}
const render0w = W.render;
W.render = function () { render0w(); try { banners() } catch (e) { } };

/* ---------- ব্যাকআপ / রিস্টোর (মাদরাসাভিত্তিক) ---------- */
const bk = () => Object.assign(stripSec(S), { _meta: { app: 'ilmora', v: 2, tid: TN || 'main', inst: S.inst, ts: new Date().toISOString() } });
function restoreApp(o) {
  if (!canAdm()) return toast('শুধু অ্যাডমিন রিস্টোর করতে পারেন');
  if (isExp()) return toast('মেয়াদ শেষ; রিস্টোর বন্ধ');
  const meta = o._meta; if (meta && meta.tid && TN && meta.tid !== TN) return toast('এই ব্যাকআপ অন্য মাদরাসার ("' + (meta.inst || meta.tid) + '"); এখানে রিস্টোর করা যাবে না');
  ls.s(K + ':pre', JSON.stringify({ ts: now(), S: stripSec(S) }));
  const users = S.users; S = Object.assign(JSON.parse(SDEF), o); delete S._meta; S.users = users || [];
  ls.s(K, JSON.stringify(S)); scan(true); syPersist(); SY.pubDirty = 1; render(); toast('রিস্টোর হয়েছে; ক্লাউডে সিঙ্ক হচ্ছে'); sync('push');
}
function undoRestore() {
  const o = jp(ls.g(K + ':pre'), null); if (!o) return toast('আগের অবস্থা নেই');
  const users = S.users; S = Object.assign(JSON.parse(SDEF), o.S); S.users = users || []; ls.s(K, JSON.stringify(S)); scan(true); syPersist(); ls.r(K + ':pre'); render(); sync('push'); toast('আগের অবস্থায় ফেরানো হয়েছে')
}
function restoreFile(o) { if (!validAppData(o)) throw 0; restoreApp(o) }
function restoreText(txt) { try { const o = safeParse(txt); if (!validAppData(o)) throw 0; restoreApp(o) } catch (e) { toast('ব্যাকআপ সঠিক নয়') } }
function resync() { SY.pt = 0; syPersist(); sync('connect') }
function wipe() {
  if (Object.keys(SY.pn).length) return toast('আপলোড বাকি আছে; আগে সিঙ্ক করুন');
  if (!confirm('এই ডিভাইস থেকে মাদরাসার স্থানীয় ডেটা মুছে লগআউট হবে। ক্লাউডের ডেটা অক্ষত থাকবে। নিশ্চিত?')) return;
  ['', ':sh', ':pn', ':pt', ':cf', ':ph', ':ls', ':pre'].forEach(s => ls.r(K + s)); logout();
}

/* ---------- শিক্ষার্থী পোর্টালের ফলাফল ---------- */
SPG.exams = () => {
  const R = S._portal || [];
  return R.map(r => !r.pub ? `<div class="card"><b>${esc(r.name)}</b><p class="em">ফলাফল এখনো প্রকাশিত হয়নি</p></div>` : `<div class="card"><b>${esc(r.name)}</b>${r.year ? `<small>${esc(r.year)}</small>` : ''}${r.subs.map(b => `<div class="row"><span>${esc(b.n)}</span><b>${esc(b.raw || '—')} / ${bn(b.m)}</b></div>`).join('')}<div class="row"><span>মোট</span><b>${bn(r.tot)} / ${bn(r.full)}</b></div><div class="row"><span>গড়</span><b>${bn(Math.round(r.p * 100) / 100)}%</b></div><div class="row"><span>গ্রেড</span><b class="${r.fail ? 'rd' : 'g'}">${esc(r.g)}</b></div>${r.fail ? '' : `<div class="row"><span>মেধাক্রম</span><b>${bn(r.pos)}</b></div>`}</div>`).join('') || '<div class="card"><p class="em">কোনো পরীক্ষার ফলাফল নেই</p></div>';
};


/* ================= শিক্ষার্থী পোর্টাল (হোম, হাজিরা, ফি, রুটিন, যাচাই, অ্যাডমিন প্যানেল) ================= */
const D7 = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];
const spP = () => S._pj || { s: (S.students || [])[0] || {}, fees: S.tx || [], results: S._portal || [], att: null, rt: [], er: [] };
function stuDue(P) {
  const s = P.s || {}; fyC = s.cls || ''; const cm = fcm(), y = fyOf(cm), L = []; let due = 0; const pm = {}; (P.fees || []).forEach(t => { if (t.month) pm[t.month] = (pm[t.month] || 0) + (+t.amt || 0) }); const ad = feeCarry(pm, +s.fee || 0, cm, stM(s));
  for (let i = 1; i <= 12; i++) {
    const m = fyMs(y)[i - 1]; if (m > cm) break;
    const pd = ad[m] || 0, d = Math.max(0, dueF(s, m) - pd);
      if (!pd && stM(s) && m < stM(s)) continue;
    L.push({ m, pd, d }); due += d;
  }
  return { L, due, ad };
}
function stuHome(P, prev) {
  const s = P.s || {}, go = x => prev ? '' : `onclick="nav('${x}')"`, dd = stuDue(P), A = P.att;
  const R = (P.results || []).filter(r => r.pub), last = R[R.length - 1];
  const todayN = (P.rt || []).filter(r => r.day == D7[new Date().getDay()]).length;
  const N = (S.notices || []).filter(x => x.to != 'শিক্ষক'), n0 = N[0];
  const ER = (P.er || []).filter(r => r.date >= today()).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 4);
  const Q = [['routine', '⏰', 'ক্লাস রুটিন'], ['exams', '📝', 'ফলাফল'], ['notices', '📢', 'নোটিশ'], ['att', '📅', 'হাজিরা'], ['fees', '💳', 'ফি ও বেতন'], ['portal', '🪪', 'আমার তথ্য']];
  const pct = A && A.pct != null ? A.pct : null;
  return `<div class="sp">
  <div class="sp-ban">🕌 ${esc(S.inst)}</div>
  <div class="sp-pro"><div class="sp-ph">${s.photo ? `<img src="${esc(s.photo)}" alt="">` : `<span>${esc((s.name || '?').trim()[0] || '?')}</span>`}</div>
    <div class="sp-pi"><small>আসসালামু আলাইকুম</small><b>${esc(s.name || '')}</b><small>শ্রেণি: ${esc(s.cls || '—')}${s.roll ? ' &nbsp;|&nbsp; রোল: ' + esc(s.roll) : ''}</small></div>
    <div class="sp-yr">🎓<b>শিক্ষার্থী</b><b>${by(today().slice(0, 4))}</b></div></div>
  <div class="sp-st">
    <div ${go('att')}><i>👥</i><small>উপস্থিতি</small><b class="g">${pct == null ? '—' : bn(pct) + '%'}</b></div>
    <div ${go('exams')}><i>🏆</i><small>সর্বশেষ ফলাফল</small><b>${last ? esc(last.g) : '—'}</b></div>
    <div ${go('fees')}><i>👛</i><small>বকেয়া ফি</small><b class="${dd.due ? 'rd' : 'g'}">${tk(dd.due)}</b></div>
    <div ${go('routine')}><i>🗓️</i><small>আজকের ক্লাস</small><b>${bn(todayN)}টি</b></div></div>
  <div class="sp-h">⚡ দ্রুত প্রবেশ</div>
  <div class="sp-q">${Q.map(q => `<div ${go(q[0])}><i>${q[1]}</i><span>${q[2]}</span></div>`).join('')}</div>
  <div class="sp-h">📢 সর্বশেষ নোটিশ <a ${go('notices')}>আরও দেখুন ›</a></div>
  <div class="sp-c">${n0 ? `<div class="row"><div><b>● ${esc(n0.t)}</b><small>${esc(n0.b || '')}</small></div><small>${dt(n0.date)}</small></div>` : '<p class="em">কোনো নোটিশ নেই</p>'}</div>
  ${ER.length ? `<div class="sp-h">📝 পরীক্ষার নোটিশ / রুটিন</div><div class="sp-c">${ER.map(r => `<div class="row"><div><b>${esc(r.sub || '')}</b><small>${esc(r.exam || '')}</small></div><small>${dt(r.date)} · ${D7[new Date(r.date + 'T00:00').getDay()]}</small></div>`).join('')}</div>` : ''}
  <div class="sp-h">📈 একাডেমিক অগ্রগতি</div>
  <div class="sp-c"><div class="row"><span>মোট উপস্থিতির হার</span><b>${pct == null ? '—' : bn(pct) + '%'}</b></div><div class="sp-bar"><i style="width:${pct || 0}%"></i></div>
  ${dd.L.length ? `<small style="color:var(--m)">বকেয়া মাস: ${dd.L.filter(x => x.d > 0).map(x => mn(x.m)).join(', ') || 'নেই — সব পরিশোধিত ✔'}</small>` : ''}</div></div>`;
}
SPG.dash = () => spP().s && spP().s.id ? stuHome(spP()) : '<div class="card"><p class="em">আপনার অ্যাকাউন্টের সাথে কোনো শিক্ষার্থী যুক্ত নেই। অ্যাডমিনের সাথে যোগাযোগ করুন।</p></div>';
SPG.fees = () => {
  const P = spP(), s = P.s || {}, d = stuDue(P), rc = [...(P.fees || [])].sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 40);
  return `<div class="card"><b>${esc(s.name || '')} — মাসিক ফি ${tk(s.fee || 0)}</b>
  <div class="row"><span>মোট বকেয়া (${by(today().slice(0, 4))} সাল)</span><b class="${d.due ? 'rd' : 'g'}">${tk(d.due)}</b></div></div>
  <div class="card"><b>মাসভিত্তিক অবস্থা</b>${d.L.map(x => `<div class="row"><span>${mn(x.m)}</span><span>${tk(x.pd)} / ${tk(s.fee || 0)}</span>${x.d <= 0 ? '<b class="g">জমা</b>' : x.pd > 0 ? '<b>আংশিক — বাকি ' + tk(x.d) + '</b>' : '<b class="rd">বকেয়া</b>'}</div>`).join('') || '<p class="em">তথ্য নেই</p>'}</div>
  <div class="card"><b>আমার ফি রিসিট</b>${rc.map(t => `<div class="row"><div><b>${esc(t.cat || 'ফি')}</b><small>রিসিট নং ${esc(t.no || '')} · ${dt(t.date)}${t.month ? ' · ' + mn(t.month) : ''}</small></div><b class="g">${tk(t.amt)}</b></div>`).join('') || '<p class="em">কোনো রিসিট নেই</p>'}</div>`;
};
SPG.att = () => {
  const A = spP().att; if (!A) return '<div class="card"><p class="em">হাজিরার তথ্য এখনো প্রকাশিত হয়নি</p></div>';
  return `<div class="card"><b>📅 আমার হাজিরা</b><div class="row"><span>উপস্থিতির হার</span><b class="g">${A.pct == null ? '—' : bn(A.pct) + '%'}</b></div><div class="sp-bar"><i style="width:${A.pct || 0}%"></i></div>
  <div class="row"><span>উপস্থিত</span><b>${bn(A.u)} দিন</b></div><div class="row"><span>অনুপস্থিত</span><b class="rd">${bn(A.a)} দিন</b></div><div class="row"><span>ছুটি</span><b>${bn(A.v)} দিন</b></div></div>
  <div class="card"><b>সাম্প্রতিক দিন</b>${(A.recent || []).map(r => `<div class="row"><span>${dt(r[0])}</span><b class="${r[1] == 'অনুপস্থিত' ? 'rd' : r[1] == 'ছুটি' ? '' : 'g'}">${esc(r[1])}</b></div>`).join('') || '<p class="em">কোনো তথ্য নেই</p>'}</div>`;
};
SPG.routine = () => {
  const L = spP().rt || [], O = ['শনিবার', 'রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার'], days = [...new Set(L.map(r => r.day))].sort((a, b) => O.indexOf(a) - O.indexOf(b));
  return days.map(d => `<div class="card"><b>${esc(d)}${d == D7[new Date().getDay()] ? ' (আজ)' : ''}</b>${L.filter(r => r.day == d).map(r => `<div class="row"><div><b>${esc(r.sub || '')}</b><small>${esc(r.tc || '')}</small></div><span>${esc(r.time || '')}</span></div>`).join('')}</div>`).join('') || '<div class="card"><p class="em">আপনার শ্রেণির রুটিন এখনো দেওয়া হয়নি</p></div>';
};
SPG.portal = () => {
  const s = spP().s || {};
  const R = (l, v) => v ? `<div class="row"><span>${l}</span><b>${esc(v)}</b></div>` : '';
  return `<div class="card"><b>🪪 আমার তথ্য</b>${R('নাম', s.name)}${R('শ্রেণি', s.cls)}${R('রোল', s.roll)}${R('শিক্ষার্থী আইডি', s.sno)}${R('পিতার নাম', s.father)}${R('মাতার নাম', s.mother)}${R('অভিভাবকের মোবাইল', s.gph)}${R('আবাসিক / অনাবাসিক', s.res)}</div>
  <div class="card"><b>🔑 পাসওয়ার্ড বদলান</b><form onsubmit="event.preventDefault();FBX.cpw(this.p.value);this.reset()"><label>নতুন পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)<input type="password" name="p" required minlength="8" autocomplete="new-password"></label><button class="btn">সংরক্ষণ</button></form></div>
  <div class="card"><button class="btn" style="background:var(--r)" onclick="logout()">🚪 লগআউট</button></div>`;
};

/* ---------- লগইনের পর যাচাই: নাম + শ্রেণি + রোল + (আইডি বা অভিভাবকের মোবাইল) ---------- */
const svK = () => 'ilmora-sv:' + (CTX && CTX.uid);
const SVM = {};   // sessionStorage বন্ধ থাকলেও (ইন-অ্যাপ ব্রাউজার/প্রাইভেট মোড) যাচাই যেন আটকে না যায়
const stuOk = () => { if (CTX && CTX.vf) return true; try { if (sessionStorage.getItem(svK()) === '1') return true } catch (e) { } return !!SVM[svK()] };
// বাংলা কীবোর্ডভেদে য়/ড়/ঢ়/ো-র কোড আলাদা হয় (NFC দিয়ে এক করা হয়), অদৃশ্য অক্ষর ও ফাঁকা/চিহ্ন বাদ যায়
const nrm = x => String(x || '').normalize('NFC').replace(/[\u200b-\u200d\u2060\ufeff]/g, '').replace(/[\s.,:;ঃ'’"“”‘()\-]/g, '').replace(/শ্রেণী/g, 'শ্রেণি').toLowerCase();
const nnum = x => en(String(x || '')).replace(/[\s\-+]/g, '').replace(/^88/, '').toLowerCase();
const nrol = x => nnum(x).replace(/\D/g, '').replace(/^0+(?=\d)/, '');          // রোল: ০১ = ১
const nph = x => nnum(x).replace(/\D/g, '').slice(-10);                          // মোবাইল: +88017…/017…/17… সবই এক
const nid = x => nnum(x).replace(/[^0-9a-z\u0980-\u09ff]/g, '');
function stuVerifyCard(out) {
  const s = (S.students || [])[0];
  if (!s) return gcard('⏳ আপনার তথ্য লোড হচ্ছে', `<p class="em" style="text-align:left">ইন্টারনেট চালু আছে কিনা দেখুন। তথ্য না এলে অ্যাডমিনকে "শিক্ষার্থী পোর্টাল" পাতা থেকে আপনার তথ্য প্রকাশ করতে বলুন।</p><div class="f2"><button class="btn" onclick="FBX.connect()">আবার চেষ্টা</button></div>${out}`);
  if (!s.sno || !s.roll || !s.cls) return gcard('⏳ তথ্য অসম্পূর্ণ', `<p class="em" style="text-align:left">অ্যাডমিন এখনো আপনার আইডি নম্বর, রোল বা শ্রেণি দেননি। অ্যাডমিনকে জানান।</p><div class="f2"><button class="btn" onclick="FBX.connect()">আবার চেষ্টা</button></div>${out}`);
  const cl = Array.isArray(S._cl) && S._cl.length ? `<label>শ্রেণি<select name="cls" required><option value="">— বেছে নিন —</option>${S._cl.map(c => `<option>${esc(c)}</option>`).join('')}</select></label>` : inp('শ্রেণি', 'cls', 'required');
  return gcard('🎓 শিক্ষার্থী যাচাই', `<p class="em" style="text-align:left">আপনার আইডি কার্ডের আইডি নম্বর, রোল নম্বর ও শ্রেণি দিন। তিনটি মিললে আপনার শিক্ষার্থী পোর্টাল চালু হবে।</p><form onsubmit="return stuVerify(event)">${inp('আইডি নম্বর', 'idno', 'required autocomplete="off"')}${inp('রোল নম্বর', 'roll', 'required inputmode="numeric" autocomplete="off"')}${cl}<button class="btn">পোর্টাল চালু করুন</button></form>${out}`);
}
W.stuVerify = e => {
  e.preventDefault(); const w = lkWait(); if (w > 0) { toast('অনেকবার ভুল হয়েছে; ' + w + ' সেকেন্ড পরে চেষ্টা করুন'); return false }
  const d = Object.fromEntries(new FormData(e.target)), s = (S.students || [])[0] || {};
  const ok = !!nid(d.idno) && nid(d.idno) === nid(s.sno) && !!nrol(d.roll) && nrol(d.roll) === nrol(s.roll) && nrm(d.cls) === nrm(s.cls);
  if (!ok) { lkFail(); toast('তথ্য মেলেনি — আইডি নম্বর, রোল ও শ্রেণি অ্যাডমিনের দেওয়া তথ্যের সাথে মিলিয়ে দিন', 1); return false }
  lkOk(); SVM[svK()] = 1; try { sessionStorage.setItem(svK(), '1') } catch (x) { }
  CTX.vf = true; ctxSave();
  setDoc(mPath(CTX.tid, CTX.uid), { vf: true }, ['vf']).catch(() => { CTX.vf = false; ctxSave() });     // পরের লগইনে আর যাচাই লাগবে না
  render(); return false;
};

/* ---------- অ্যাডমিন: শিক্ষার্থী পোর্টাল ম্যানেজমেন্ট ---------- */
let PCLS = '', PTAB = 'stu', HWC = '';
W.portalCls = v => { PCLS = v; render(); scrollTo(0, 0) };
W.portalTab = t => { PTAB = t; render(); scrollTo(0, 0) };
W.hwCls = v => { HWC = v; render(); scrollTo(0, 0) };
const hwList = () => S.homework || (S.homework = []);
const hwIcon = c => c == 'সকল শ্রেণি' ? '🏫' : '📘';
W.hwAdd = async e => {
  e.preventDefault();
  if (!canW('homework')) { toast('এই ভূমিকায় পরিবর্তনের অনুমতি নেই'); return false }
  const d = Object.fromEntries(new FormData(e.target)), sub = String(d.sub || '').trim().slice(0, 60), t = String(d.t || '').trim().slice(0, 120);
  if (!HWC) { toast('আগে শ্রেণি বেছে নিন', 1); return false }
  if (!sub || !t) { toast('বিষয় ও শিরোনাম দিন', 1); return false }
  hwList().unshift({ id: uid(), cls: HWC, sub, t, b: String(d.b || '').trim().slice(0, 1500), due: String(d.due || ''), date: today() });
  save(); render(); toast('হোমওয়ার্ক যোগ হয়েছে');
  try { await hwPub() } catch (x) { }
  return false;
};
W.hwDel = async id => {
  if (!canW('homework')) return toast('এই ভূমিকায় পরিবর্তনের অনুমতি নেই');
  if (!confirm('এই হোমওয়ার্কটি মুছে ফেলবেন?')) return;
  S.homework = hwList().filter(x => x.id != id); save(); render(); toast('মুছে ফেলা হয়েছে');
  try { await hwPub() } catch (x) { }
};
const ptStu = (all, by) => {
  const cnt = c => all.filter(s => s.cls == c).length, onc = c => all.filter(s => s.cls == c && by[s.id] && by[s.id].st === 'active').length;
  if (!PCLS) return `<div class="card"><b>🎒 শ্রেণি বেছে নিন</b><small style="color:var(--m);display:block;margin:4px 0 10px">যে শ্রেণির শিক্ষার্থীদের আইডি ও লগইন দেখতে চান, সেই শ্রেণিতে চাপুন।</small>
  <div class="pt-g">${CL().map(c => `<button type="button" class="pt-c${cnt(c) ? '' : ' off'}" onclick="portalCls('${jx(c)}')"><i>🎒</i><b>${esc(c)}</b><small>${bn(cnt(c))} জন</small><em>লগইন ${bn(onc(c))}</em></button>`).join('')}</div></div>`;
  const L = all.filter(s => s.cls == PCLS);
  return `<div class="card"><div class="row"><b>🎒 ${esc(PCLS)} <small style="font-weight:400;color:var(--m)">· ${bn(L.length)} জন · লগইন চালু ${bn(onc(PCLS))}</small></b><button class="btn s o" onclick="portalCls('')">← সব শ্রেণি</button></div>
  <div class="pt-sw">${CL().map(c => `<button type="button" class="${c == PCLS ? 'on' : ''}" onclick="portalCls('${jx(c)}')">${esc(c)}</button>`).join('')}</div>
  ${!MEM ? '<p class="em">লোড হচ্ছে… (ইন্টারনেট দরকার)</p>' : ''}
  ${L.map((s, i) => { const m = by[s.id]; return `<div class="row pt-st" style="flex-wrap:wrap"><span class="pt-n">${bn(i + 1)}</span><div style="flex:1;min-width:150px"><b>${esc(s.name)}</b><small>${s.roll ? 'রোল ' + esc(s.roll) : ''}${s.sno ? ' · আইডি ' + esc(s.sno) : ''}</small><small>${m ? (m.st === 'active' ? '✅ লগইন চালু' : '⛔ বন্ধ') + (m.em ? ' · ' + esc(m.em) : '') : '— লগইন নেই'}</small></div>
  <div class="r" style="gap:6px;flex-wrap:wrap"><button class="btn s o" onclick="portalPrev('${jx(s.id)}')">👁 হোম</button>${m ? `<button class="btn s o" onclick="FBX.memReset('${jx(m.uid)}')">পাসওয়ার্ড রিসেট</button><button class="btn s o" onclick="FBX.memToggle('${jx(m.uid)}')">${m.st === 'active' ? 'বন্ধ করুন' : 'চালু করুন'}</button>` : `<button class="btn s" onclick="portalNew('${jx(s.id)}')">＋ লগইন তৈরি</button>`}</div></div>` }).join('') || '<p class="em">এই শ্রেণিতে কোনো শিক্ষার্থী নেই</p>'}</div>`;
};
const ptHw = () => {
  const H = hwList(), cnt = c => H.filter(h => h.cls == c).length;
  if (!HWC) return `<div class="card"><b>📚 হোমওয়ার্ক ব্যবস্থাপনা</b><small style="color:var(--m);display:block;margin:4px 0 10px">যে শ্রেণির হোমওয়ার্ক দিতে বা দেখতে চান, সেই শ্রেণিতে চাপুন। শিক্ষার্থীরা নিজেদের পোর্টালে শুধু নিজ শ্রেণির হোমওয়ার্ক দেখবে।</small>
  <div class="pt-g">${['সকল শ্রেণি'].concat(CL()).map(c => `<button type="button" class="pt-c" onclick="hwCls('${jx(c)}')"><i>${hwIcon(c)}</i><b>${esc(c)}</b><small>${cnt(c) ? bn(cnt(c)) + 'টি হোমওয়ার্ক' : 'কিছু নেই'}</small></button>`).join('')}</div></div>`;
  const L = H.filter(h => h.cls == HWC).sort((a, b) => (b.date || '').localeCompare(a.date || '')), subs = [...new Set((S.routine || []).filter(r => r.cls == HWC && r.sub).map(r => r.sub))], td = today();
  return `<div class="card"><div class="row"><b>${hwIcon(HWC)} ${esc(HWC)} — হোমওয়ার্ক</b><button class="btn s o" onclick="hwCls('')">← অন্য শ্রেণি</button></div>
  <form onsubmit="return hwAdd(event)"><datalist id="hwSubs">${subs.map(x => `<option value="${esc(x)}">`).join('')}</datalist>
  <label>বিষয়<input name="sub" list="hwSubs" required maxlength="60" placeholder="যেমন: বাংলা, গণিত"></label>
  <label>শিরোনাম<input name="t" required maxlength="120" placeholder="যেমন: ৫ নম্বর পৃষ্ঠার প্রশ্নগুলো লিখে আনবে"></label>
  <label>বিবরণ (ঐচ্ছিক)<textarea name="b" rows="3" maxlength="1500"></textarea></label>
  <label>জমা দেওয়ার তারিখ (ঐচ্ছিক)<input type="date" name="due" min="${td}"></label>
  <button class="btn">＋ হোমওয়ার্ক সাবমিট করুন</button></form></div>
  <div class="card"><b>📋 দেওয়া হোমওয়ার্ক (${bn(L.length)}টি)</b>
  ${L.map(h => `<div class="row" style="flex-wrap:wrap"><div style="flex:1;min-width:170px"><b>${esc(h.sub)} — ${esc(h.t)}</b>${h.b ? `<small style="white-space:pre-wrap">${esc(h.b)}</small>` : ''}<small>দেওয়া হয়েছে ${dt(h.date)}${h.due ? ' · জমা ' + dt(h.due) + (h.due < td ? ' (মেয়াদ শেষ)' : '') : ''}</small></div><div class="r"><button class="btn s o" onclick="hwDel('${jx(h.id)}')">🗑 মুছুন</button></div></div>`).join('') || '<p class="em">এই শ্রেণির জন্য এখনো কোনো হোমওয়ার্ক দেওয়া হয়নি</p>'}</div>`;
};
PG.homework = () => `<div class="card"><b>📚 হোমওয়ার্ক</b><small style="display:block;color:var(--m)">শ্রেণি বেছে হোমওয়ার্ক দিন — শিক্ষার্থীরা কয়েক সেকেন্ডের মধ্যে নিজেদের পোর্টালে দেখতে পাবে।</small></div>${ptHw()}`;
PG.portal = () => {
  if (!MEM && navigator.onLine && CTX && !CTX.none && !PG._pl) { PG._pl = 1; memLoad().then(() => { PG._pl = 0; if (page === 'portal') render() }).catch(() => { PG._pl = 0 }) }
  const p = planOf(TM && TM.plan), allowed = !CTX || CTX.sa || CTX.demo || p.portal;
  const ms = (MEM || []).filter(m => m.role === 'student' && m.sid), by = {}; ms.forEach(m => { by[m.sid] = m });
  const all = [...(S.students || [])].sort((a, b) => CL().indexOf(a.cls) - CL().indexOf(b.cls) || byRoll(a, b));
  const on = all.filter(s => by[s.id] && by[s.id].st === 'active').length, pn = typeof window.__fpPend === 'function' ? window.__fpPend() : 0;
  const T = [['stu', '🎒', 'শিক্ষার্থী'], ['fee', '💰', 'ফি ও অনুদান'], ['hw', '📚', 'হোমওয়ার্ক'], ['set', '⚙️', 'সেটিং']];
  if (!T.some(t => t[0] === PTAB)) PTAB = 'stu';
  const body = PTAB === 'stu' ? ptStu(all, by) : PTAB === 'fee' ? (typeof window.__fpCard === 'function' ? window.__fpCard() : '') + (typeof window.__dpCard === 'function' ? window.__dpCard() : '') : PTAB === 'hw' ? ptHw() :
    `${typeof window.__numCard === 'function' ? window.__numCard() : ''}<div class="card"><b>🔄 পোর্টালে তথ্য প্রকাশ</b><p class="em" style="text-align:left">ফি, হাজিরা, রুটিন, নোটিশ, হোমওয়ার্ক ও শিক্ষার্থীর তথ্য বদলালে কয়েক সেকেন্ডের মধ্যে নিজে থেকেই শিক্ষার্থীদের পোর্টালে চলে যায়। <b>পরীক্ষার ফলাফল স্বয়ংক্রিয় নয়</b> — ফলাফল পাতা থেকে "শিক্ষার্থী পোর্টালে প্রকাশ করুন" চাপলে তবেই প্রকাশ হয়।</p><button class="btn s o" onclick="portalPub()">🔄 এখনই সিঙ্ক করুন (জরুরি হলে)</button></div>
    <div class="card"><b>ℹ️ লগইন কীভাবে কাজ করে</b><p class="em" style="text-align:left">প্রতিটি শিক্ষার্থীর জন্য আলাদা লগইন দিন। শিক্ষার্থী মোবাইল/Gmail ও ওয়ান-টাইম পাসওয়ার্ড দিয়ে ঢুকে নতুন পাসওয়ার্ড দেবে, তারপর আইডি নম্বর, রোল ও শ্রেণি দিয়ে যাচাই করলে শুধু নিজের ফি, বকেয়া মাস, হাজিরা, রুটিন, নোটিশ, হোমওয়ার্ক ও ফলাফল দেখতে পারবে।</p></div>`;
  return `<div class="card pt-top"><b>🎓 শিক্ষার্থী পোর্টাল</b>
  <div class="pt-stats"><div><small>মোট শিক্ষার্থী</small><b>${bn(all.length)}</b></div><div><small>লগইন চালু</small><b>${bn(on)}</b></div><div><small>লগইন নেই</small><b>${bn(all.length - on)}</b></div><div><small>ফি অনুরোধ</small><b class="${pn ? 'rd' : ''}">${bn(pn)}</b></div></div>
  ${allowed ? '' : '<p class="rd">শিক্ষার্থী পোর্টাল মিডিয়াম বা সুপার প্যাকেজে পাওয়া যায়।</p>'}</div>
  <div class="pt-tabs" role="tablist">${T.map(t => `<button type="button" role="tab" class="${t[0] === PTAB ? 'on' : ''}" onclick="portalTab('${t[0]}')"><i>${t[1]}</i><span>${t[2]}</span>${t[0] === 'fee' && pn ? `<b class="pt-bd">${bn(pn)}</b>` : ''}</button>`).join('')}</div>
  ${body}`;
};
W.exPubCard = e => {
  if (!e || !adminLike() || (CTX && CTX.demo)) return '';
  const sp = e.sp, n = sp && sp.d ? Object.keys(sp.d).length : 0;
  return `<div class="card"><b>🎓 শিক্ষার্থী পোর্টালে ফলাফল প্রকাশ</b> <small style="color:var(--m)">— ${esc(e.name)} (${esc(e.cls)})</small><small style="display:block;color:var(--m);margin:4px 0 8px">${sp ? '✔ প্রকাশিত — ' + dt(sp.at) + ' (' + bn(n) + ' জন)। এরপর নম্বর বদলালে "হালনাগাদ প্রকাশ করুন" না চাপা পর্যন্ত শিক্ষার্থীরা আগেরটাই দেখবে।' : 'এখনো প্রকাশ হয়নি — শিক্ষার্থীরা এই ফলাফল দেখতে পাচ্ছে না। নম্বর তোলা শেষ হলে নিচের বাটন চাপুন।'}</small><button class="btn s" onclick="exSp('${jx(e.id)}')">${sp ? '🔄 হালনাগাদ প্রকাশ করুন' : '🎓 শিক্ষার্থী পোর্টালে প্রকাশ করুন'}</button>${sp ? ` <button class="btn s o" onclick="exSp('${jx(e.id)}',1)">প্রকাশ বন্ধ করুন</button>` : ''}</div>`;
};
W.exSp = async (id, off) => {
  const e = (S.exams || []).find(x => x.id == id); if (!e) return;
  if (!adminLike() || !canW('exams')) return toast('এই ভূমিকায় পরিবর্তনের অনুমতি নেই');
  if (off) { if (!confirm('প্রকাশ বন্ধ করলে শিক্ষার্থীরা এই ফলাফল আর দেখবে না। চালিয়ে যাবেন?')) return; delete e.sp }
  else {
    const d = {}; calc(e).forEach(r => { if (!r.has) return; d[r.s.id] = { subs: e.subs.map((b, i) => ({ n: b.n, m: b.m, raw: String(exRaw(e, r.s.id, i) || '') })), tot: r.tot, full: r.full, p: r.p, g: r.g, fail: !!r.fail, pos: r.pos } });
    if (!Object.keys(d).length) return toast('এখনো কোনো নম্বর তোলা হয়নি', 1);
    e.sp = { at: Date.now(), d };
  }
  save(); render(); toast(off ? 'প্রকাশ বন্ধ হয়েছে' : 'শিক্ষার্থী পোর্টালে ফলাফল প্রকাশ হয়েছে');
  try { SY.ph = {}; await pubSync() } catch (x) { }
};
W.portalPrev = id => { const s = (S.students || []).find(x => x.id == id); if (s) mdl('হোম পেজ — ' + s.name, stuHome(portalOf(s), 1)) };
W.portalPub = async () => { if (!navigator.onLine) return toast('ইন্টারনেট দরকার'); try { SY.ph = {}; await pubSync(); toast('পোর্টালে তথ্য প্রকাশ হয়েছে') } catch (x) { toast(msgOf(x)) } };
W.portalNew = id => {
  const s = (S.students || []).find(x => x.id == id); if (!s) return;
  const pw = Array.from(crypto.getRandomValues(new Uint8Array(10)), x => 'abcdefghjkmnpqrstuvwxyz23456789'[x % 31]).join('');
  mdl('লগইন তৈরি — ' + s.name, `<form onsubmit="return portalAdd(event)"><input type="hidden" name="name" value="${esc(s.name)}"><input type="hidden" name="role" value="শিক্ষার্থী"><input type="hidden" name="sid" value="${esc(s.id)}"><input type="hidden" name="st" value="সক্রিয়">
  ${inp('শিক্ষার্থীর মোবাইল নম্বর (০১XXXXXXXXX) অথবা Gmail', 'em', 'required autocomplete="off"')}<label>ওয়ান-টাইম পাসওয়ার্ড<input name="pw" value="${pw}" required minlength="8"></label><small style="color:var(--m)">এটি ওয়ান-টাইম পাসওয়ার্ড। প্রথম লগইনে শিক্ষার্থী নিজের নতুন পাসওয়ার্ড দেবে, তারপর আইডি নম্বর, রোল ও শ্রেণি দিয়ে পোর্টাল চালু করবে।</small><button class="btn">লগইন তৈরি করুন</button></form>`);
};
W.portalAdd = async e => {
  e.preventDefault(); const f = e.target, d = Object.fromEntries(new FormData(f)); await memAdd(e);
  if ((MEM || []).some(m => m.sid === d.sid && m.role === 'student')) { document.querySelectorAll('.md').forEach(x => x.remove()); showPw('শিক্ষার্থীর লগইন', [[d.name, d.em, d.pw]]) }
  return false;
};

/* ---------- লগইন পাতা ---------- */
W.loginUI = function () {
  $('#ttl').textContent = 'লগইন'; $('#side').innerHTML = '';
  $('#main').innerHTML = `<div class="card" style="max-width:420px;margin:24px auto"><h3 style="margin:0 0 4px">ILMORA</h3><small style="color:var(--m)">মাদরাসা ম্যানেজমেন্ট সিস্টেম</small>
  <form onsubmit="return login(event)" style="margin-top:10px">${inp('মোবাইল নম্বর বা Gmail', 'em', 'required autocomplete="username" autocapitalize="off"')}<label>পাসওয়ার্ড<input type="password" name="pw" required autocomplete="current-password"></label><button class="btn">লগইন</button></form>
  <p style="text-align:center;margin:12px 0 0"><a style="cursor:pointer;color:var(--p)" onclick="FBX.regUI()">🏫 নতুন মাদরাসা নিবন্ধন</a></p>
  <div style="margin-top:14px;padding-top:12px;border-top:1px dashed var(--b)"><button type="button" class="btn o" style="width:100%" onclick="demoStart()">👁 মাদরাসা ম্যানেজমেন্ট ডেমো</button><button type="button" class="btn o" style="width:100%;margin-top:8px" onclick="demoStuStart()">🎓 শিক্ষার্থী পোর্টাল ডেমো</button><button type="button" class="btn" id="instBtn" style="width:100%;margin-top:8px" onclick="appInstall()">📲 অ্যাপ ইনস্টল করুন</button><small style="display:block;text-align:center;color:var(--m);margin-top:6px">রেজিস্ট্রেশন বা পেমেন্ট ছাড়াই নিজে চালিয়ে দেখুন (নমুনা তথ্যসহ)</small></div>
  <p style="text-align:center;margin:8px 0 0"><a style="cursor:pointer;color:var(--p)" onclick="FBX.forgot()">পাসওয়ার্ড ভুলে গেছেন?</a></p></div>`;
};
W.lockHelp = () => mdl('লগইন করতে পারছেন না?', '<p class="em" style="text-align:left"><b>পাসওয়ার্ড ভুলে গেলে:</b> লগইন পাতায় "পাসওয়ার্ড ভুলে গেছেন?" চাপুন; আপনার Gmail-এ রিসেট লিংক যাবে।<br><b>ইউজার/শিক্ষক/শিক্ষার্থী:</b> অ্যাডমিনও ইউজার পাতা থেকে রিসেট লিংক পাঠাতে পারেন।<br>ইন্টারনেট না থাকলে আগে একবার অনলাইনে লগইন করা ডিভাইসে অফলাইন লগইন চলে।</p>');

/* ---------- অনলাইন হলে ---------- */
function online() { netUI(); if (CTX && !CTX.none) { if (!CC.rt && SESSPW) { auth('signInWithPassword', CTX.em, SESSPW).then(connect).catch(() => { }) } else connect() } }
addEventListener('offline', netUI0);

/* ---------- মূল অ্যাপের সাথে সংযোগ ---------- */
const meF = () => {
  if (!CTX || CTX.none) return null;
  if (CTX.sa) return TN ? { id: CTX.uid, role: 'অ্যাডমিন', name: CTX.name || 'সুপার এডমিন', sa: 1 } : { id: CTX.uid, role: 'সুপার এডমিন', name: CTX.name, sa: 1 };
  const r = RC[CTX.role]; return r ? { id: CTX.uid, role: r, name: CTX.name, sid: CTX.sid || '', st: 'সক্রিয়', pm: Array.isArray(CTX.pm) ? CTX.pm : null } : null;
};
function boot() {
  demoClean();
  const o = jp(ls.g(CKEY), null);
  if (o && o.CTX) { CTX = o.CTX; TM = o.TM || null } else { CTX = null; CC = { key: CC.key, pid: CC.pid }; ccSave() }
  if (!ls.g(OFFL) && CTX && !CC.rt && !CTX.none) { /* অফলাইন যাচাই তথ্য নেই; অনলাইনে আবার লগইন লাগবে */ }
  applyCtx(); if (CTX && CTX.sa && !TN) page = 'sa';
  /* শিক্ষার্থী: পুরোনো (ক্যাশ করা) তথ্য ঝলক দিয়ে না দেখিয়ে সর্বশেষ তথ্য আসা পর্যন্ত লোডিং দেখানো (সর্বোচ্চ ৭ সেকেন্ড) */
  const stuW = CTX && !CTX.none && CTX.role === 'student' && !CTX.sa && navigator.onLine && CC.rt;
  W.__BOOT();
  if (stuW) { stuLd(1); setTimeout(() => stuLd(0), 5000) }
  if (CTX && !CTX.none) setTimeout(connect, stuW ? 0 : 300);
}
function stuLd(on) {
  let e = document.getElementById('stuld');
  if (!on) { if (e) e.remove(); return }
  if (e) return;
  e = document.createElement('div'); e.id = 'stuld';
  e.style.cssText = 'position:fixed;inset:0;z-index:99999;display:grid;place-items:center;background:var(--bg,#fff);color:var(--ink,#111);font-weight:700;text-align:center';
  e.innerHTML = '<div><div style="font-size:2.4em">🕌</div><div style="margin-top:8px">সর্বশেষ তথ্য লোড হচ্ছে…</div></div>';
  document.body.appendChild(e);
}

/* ---------- Cloudflare R2 ফাইল স্টোরেজ (ঐচ্ছিক; cloudflare-worker/ ফোল্ডার দেখুন) ---------- */
async function cf(method, name, blob) {
  if (!CF_URL) throw new Error('ফাইল স্টোরেজ চালু নেই');
  if (!TN || !safeId(TN) || !/^[A-Za-z0-9_.-]{1,80}$/.test(name)) throw new Error('ফাইলের নাম সঠিক নয়');
  const r = await fetch(CF_URL.replace(/\/$/, '') + '/f/' + TN + '/' + name, { method, headers: Object.assign({ Authorization: 'Bearer ' + await token() }, blob ? { 'Content-Type': blob.type } : {}), body: blob });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return method === 'GET' ? r.blob() : true;
}
W.login = login; W.logout = logout; W.saEnter = saEnter; W.saHome = saHome;
W.FBX = {
  me: meF, ro: isExp, gate, onSave, boot, login, register, regUI, cpw, reauth, cloudUI, within, pageOk, lockCard, saGive, bk, restoreFile, restoreText, undoRestore, resync, wipe, sync, connect, online,
  memAdd, memLink, memUnlink, memKids, permShow, tnMenu, tnSwitchUI, tnPick, tnAddUI, tnAdd, saLinkUI, saLinkSrc, saLink, memEdit, memSave, memReset, memToggle, memDel, saLoad, saTab, saClean, planDel, saApprove, saTog, saPlan, saExt, saDel, saEnter, saNew, saReset, payOk, planSave, platSave, payReq, forgot, verCheck, verResend, regComplete, cfPut: (n, b) => cf('PUT', n, b), cfGet: n => cf('GET', n), cfDel: n => cf('DELETE', n),
  holdOk, holdNo, confKeep: conflictsKeep, confClear: () => { SY.conf = []; syPersist(); render() },
  _t: { pubSync, get MEM() { return MEM }, explode, scan, pull, push, SY, applyRemote, get CTX() { return CTX }, set CTX(v) { CTX = v }, get TM() { return TM }, set TM(v) { TM = v }, applyCtx, makeUser, phKey, hs }
};
/* ---------- ডেমো মোড: নিবন্ধন/পেমেন্ট ছাড়াই সুপার প্যাকেজের সব সুবিধা নমুনা তথ্যসহ চালিয়ে দেখা ----------
   ডেমোর তথ্য শুধু এই ব্রাউজারে (আলাদা কী-তে) থাকে; ক্লাউডে কিছু যায় না, লগআউট/রিলোডে মুছে যায়। */
function demoClean() {
  try { const p = tKey('demo'); Object.keys(localStorage).filter(k => k === p || k.indexOf(p + ':') === 0).forEach(k => localStorage.removeItem(k)) } catch (e) { }
  const b = document.getElementById('demobar'); if (b) b.remove(); document.body.style.paddingBottom = '';
}
function demoData() {
  const D = new Date(), iso = d => d.toISOString().slice(0, 10), ago = n => { const x = new Date(D); x.setDate(x.getDate() - n); return iso(x) };
  const ym = n => { const x = new Date(D.getFullYear(), D.getMonth() - n, 1); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') };
  const cls = ['প্লে', 'নার্সারি', 'প্রথম শ্রেণি', 'দ্বিতীয় শ্রেণি', 'তৃতীয় শ্রেণি', 'হিফজ'];
  const nm = ['আব্দুল্লাহ', 'মুহাম্মাদ ইউসুফ', 'আহমাদ উল্লাহ', 'ইব্রাহীম খলিল', 'ওমর ফারুক', 'আব্দুর রহমান', 'হামজা আলী', 'সাঈদ হাসান', 'তালহা বিন জুবায়ের', 'যায়েদ বিন হারিস', 'মুসআব উমায়ের', 'বিলাল হোসেন', 'আনাস মাহমুদ', 'খালিদ বিন ওয়ালিদ', 'জাফর সাদিক', 'আব্দুল্লাহ আল মামুন', 'রায়হান কবির', 'সালমান ফারসী', 'মাহদী হাসান', 'নাঈম উদ্দিন', 'ইমরান হোসাইন', 'ফাহিম আহমাদ', 'আয়মান সাদিক', 'তামিম ইকবাল'];
  const vil = ['উত্তর পাড়া', 'দক্ষিণ পাড়া', 'মধ্য বাজার', 'নতুন বাজার'];
  const st = nm.map((n, i) => ({ id: 'ds' + (i + 1), name: n, sno: String(i + 1), cls: cls[i % cls.length], roll: String(Math.floor(i / cls.length) + 1), dob: (2012 + (i % 6)) + '-0' + (1 + i % 9) + '-1' + (i % 9), father: 'মো. ' + nm[(i + 7) % nm.length].split(' ')[0] + ' মিয়া', mother: 'মোছা. ফাতেমা বেগম', guard: 'পিতা', gph: '017' + String(10000000 + i * 1234567).slice(0, 8), vil: vil[i % 4], po: 'ডেমো', upz: 'সদর', dist: 'ঢাকা', fee: 300 + (i % 4) * 100 }));
  const tc = [['মাওলানা আব্দুল করিম', 'মুহতামিম', 'ফুলটাইম', 15000], ['মুফতি হাবিবুল্লাহ', 'নায়েবে মুহতামিম', 'ফুলটাইম', 12000], ['হাফেজ আনোয়ার হোসেন', 'হিফজ উস্তাদ', 'ফুলটাইম', 10000], ['মাওলানা রফিকুল ইসলাম', 'সহকারী শিক্ষক', 'ফুলটাইম', 9000], ['ক্বারী মাহমুদুল হাসান', 'ক্বিরাত শিক্ষক', 'হাফটাইম', 4000]];
  const te = tc.map((x, i) => ({ id: 'dt' + (i + 1), name: x[0], post: x[1], jt: x[2], sal: x[3], ph: '018' + String(20000000 + i * 777777).slice(0, 8), father: 'মরহুম আব্দুস সালাম', bg: ['A+', 'B+', 'O+', 'AB+', 'A-'][i], cvil: 'ডেমো গ্রাম', cdist: 'ঢাকা', edu: 'দাওরায়ে হাদীস', exp: (3 + i * 2) + ' বছর' }));
  const fu = (typeof FU !== 'undefined' && FU[0]) || '', ci = (typeof CI === 'function' && CI()[0]) || 'দান', co = (typeof CO === 'function' && CO()[0]) || 'অন্যান্য';
  let no = 100; const tx = [];
  st.forEach((s, i) => { [1, 0].forEach(m => { if (m === 0 && i % 5 === 4) return; tx.push({ id: 'dtx' + (++no), kind: 'fee', type: 'in', sid: s.id, ftype: 'salary', month: ym(m), amt: s.fee, date: ago(m * 30 + (i % 20)), no: String(no), cat: 'শিক্ষার্থী ফি', who: s.name, method: i % 2 ? 'বিকাশ' : 'ক্যাশ', fund: fu }) }) });
  tx.push({ id: 'dtx' + (++no), kind: 'in', type: 'in', cat: ci, amt: 25000, date: ago(6), no: String(no), who: 'আলহাজ্ব আব্দুর রশীদ', note: 'মাসিক অনুদান', method: 'ক্যাশ', fund: fu });
  tx.push({ id: 'dtx' + (++no), kind: 'in', type: 'in', cat: ci, amt: 8000, date: ago(2), no: String(no), who: 'এলাকাবাসী', note: 'জুমার দান', method: 'ক্যাশ', fund: fu });
  [['শিক্ষক বেতন', 51000, 8], ['বিদ্যুৎ বিল', 3200, 5], ['খাবার ও রান্না', 14500, 3]].forEach((x, i) => tx.push({ id: 'dtx' + (++no), kind: 'out', type: 'out', cat: i ? co : co, amt: x[1], date: ago(x[2]), no: String(i + 1), who: '', note: x[0], method: 'ক্যাশ', fund: fu }));
  const subs = [{ n: 'কুরআন', m: 100 }, { n: 'আরবি', m: 100 }, { n: 'বাংলা', m: 100 }, { n: 'গণিত', m: 100 }];
  const marks = {}; st.filter(x => x.cls === 'প্রথম শ্রেণি').forEach((x, i) => { marks[x.id] = {}; subs.forEach((_, j) => marks[x.id][j] = String(48 + ((i * 17 + j * 11) % 50))) });
  const exams = [{ id: 'dex1', name: 'প্রথম সাময়িক পরীক্ষা', cls: 'প্রথম শ্রেণি', year: bd(D.getFullYear()), subs, mode: 'g', pass: 33, grades: JSON.parse(JSON.stringify(typeof GG !== 'undefined' ? GG : [])), marks }];
  const att = {}; for (let n = 1; n <= 6; n++) { const d = ago(n); att[d] = {}; st.forEach((s, i) => { att[d]['s:' + s.id] = { st: (i * 3 + n) % 7 === 0 ? 'অনুপস্থিত' : 'উপস্থিত' } }); te.forEach((t, i) => { att[d]['t:' + t.id] = { st: (i + n) % 9 === 0 ? 'অনুপস্থিত' : 'উপস্থিত' } }) }
  const prod = [{ id: 'dp1', name: 'বিস্কুট', unit: 'প্যাকেট', buy: 8, sell: 10, stock: 60, min: 10 }, { id: 'dp2', name: 'খাতা', unit: 'পিস', buy: 20, sell: 25, stock: 40, min: 10 }, { id: 'dp3', name: 'কলম', unit: 'পিস', buy: 5, sell: 8, stock: 8, min: 15 }, { id: 'dp4', name: 'পানি (বোতল)', unit: 'পিস', buy: 12, sell: 15, stock: 30, min: 10 }];
  const sale = (id, d, items) => { const L = items.map(([p, q]) => { const x = prod.find(z => z.id === p); return { pid: x.id, n: x.name, u: x.unit, q, p: x.sell, c: x.buy } }); return { id, date: d, tm: '11:30', pay: 'নগদ', cid: '', total: L.reduce((a, l) => a + l.p * l.q, 0), cost: L.reduce((a, l) => a + l.c * l.q, 0), items: L } };
  const cn = { prod, sales: [sale('dsl1', ago(2), [['dp1', 6], ['dp4', 3]]), sale('dsl2', ago(1), [['dp2', 4], ['dp3', 5]]), sale('dsl3', ago(0), [['dp1', 10]])], buys: [], exp: [{ id: 'dce1', date: ago(4), cat: 'ভাড়া', amt: 500, note: 'দোকান ভাড়া' }], cust: [], led: [], cash: [], ret: [], open: 2000 };
  return {
    inst: 'দারুল ইলম মাদরাসা (ডেমো)', students: st, teachers: te, tx, exams, att, cn, hifz: [], leaves: [], attCfg: {}, smsq: [], tatt: {}, users: [],
    info: { addr: 'ডেমো রোড, সদর, ঢাকা', ph: '01700000000', year: bd(D.getFullYear()), est: '২০১০', head: 'মাওলানা আব্দুল করিম', inst: 'দারুল ইলম মাদরাসা (ডেমো)' },
    notices: [{ id: 'dn1', t: 'বার্ষিক পরীক্ষার সময়সূচি', b: 'আগামী মাসের ১০ তারিখ থেকে বার্ষিক পরীক্ষা শুরু হবে। সবাই প্রস্তুতি নিন।', to: 'সবাই', date: ago(3) }, { id: 'dn2', t: 'অভিভাবক সভা', b: 'শুক্রবার জুমার পর অভিভাবক সভা অনুষ্ঠিত হবে।', to: 'সবাই', date: ago(1) }],
    routine: [['প্রথম শ্রেণি', 'শনিবার', '৮:০০-৯:০০', 'কুরআন', te[2].name], ['প্রথম শ্রেণি', 'শনিবার', '৯:০০-১০:০০', 'আরবি', te[3].name], ['প্রথম শ্রেণি', 'রবিবার', '৮:০০-৯:০০', 'বাংলা', te[3].name], ['প্রথম শ্রেণি', 'রবিবার', '৯:০০-১০:০০', 'গণিত', te[1].name]].map((r, i) => ({ id: 'dr' + i, cls: r[0], day: r[1], time: r[2], sub: r[3], tc: r[4] }))
  };
}
function demoCard() {
  return `<div class="card"><b>🧪 ডেমো মোড</b><p class="em" style="text-align:left">আপনি এখন ডেমো দেখছেন: <b>সুপার প্যাকেজের সব সুবিধা</b> খোলা আছে এবং নমুনা তথ্য দেওয়া আছে। নিজে তথ্য যোগ, মুছুন, পিডিএফ/প্রিন্ট সবই চালিয়ে দেখতে পারেন। এই তথ্য ক্লাউডে যায় না এবং বের হলে বা পাতা রিলোড করলে মুছে যায়।</p>
  <p class="em" style="text-align:left">ক্লাউড সিঙ্ক, সাবস্ক্রিপশন পেমেন্ট, ইউজার তৈরি ও পাসওয়ার্ড বদল ডেমোতে বন্ধ; নিবন্ধন করলে চালু হবে।</p>
  <div class="f2" style="margin-top:10px"><button class="btn" onclick="demoToReg()">🏫 নিবন্ধন করুন</button><button class="btn o" onclick="logout()">ডেমো থেকে বের হোন</button></div></div>`;
}
function demoBar() {
  let b = document.getElementById('demobar');
  if (!b) { b = document.createElement('div'); b.id = 'demobar'; b.style.cssText = 'position:fixed;left:10px;right:10px;z-index:35;background:#7c3aed;color:#fff;padding:7px 10px;border-radius:12px;display:flex;gap:8px;align-items:center;justify-content:space-between;font-size:12.5px;box-shadow:0 2px 10px rgba(0,0,0,.25)'; document.body.appendChild(b) }
  const bn_ = document.getElementById('bnav'), on = bn_ && getComputedStyle(bn_).display !== 'none'; b.style.bottom = on ? 'calc(var(--bnh,64px) + 20px + env(safe-area-inset-bottom,0px))' : '10px';
  b.innerHTML = '<span>🧪 ডেমো মোড — সব সুবিধা খোলা; তথ্য সংরক্ষিত হয় না</span><span style="display:flex;gap:6px;flex-shrink:0"><button onclick="demoToReg()" style="border:0;border-radius:6px;padding:6px 10px;background:#fff;color:#7c3aed;font-weight:700">নিবন্ধন</button><button onclick="logout()" style="border:1px solid #fff;border-radius:6px;padding:6px 10px;background:transparent;color:#fff">বের হোন</button></span>';
  document.body.style.paddingBottom = '64px';
}
function demoStart() {
  demoClean();
  CTX = { uid: 'demo', em: 'demo@ilmora.app', name: 'ডেমো অ্যাডমিন', role: 'admin', tid: 'demo', demo: 1, mc: false };
  TM = { id: 'demo', name: 'দারুল ইলম মাদরাসা (ডেমো)', st: 'active', plan: 'super', exp: 0, own: 'demo' };
  PLANS = null; MEM = [{ uid: 'demo', _id: 'demo', name: 'ডেমো অ্যাডমিন', role: 'admin', st: 'active', em: 'demo@ilmora.app' }, { uid: 'demo2', _id: 'demo2', name: 'হিসাবরক্ষক (নমুনা)', role: 'accountant', st: 'active', em: 'accountant@example.com' }, { uid: 'demo3', _id: 'demo3', name: 'শিক্ষক (নমুনা)', role: 'teacher', st: 'active', em: 'teacher@example.com' }];
  CC = { key: CC.key, pid: CC.pid }; SESSPW = '';
  TN = 'demo'; SAF = 0; SE = ''; K = tKey('demo'); syReset();
  S = Object.assign(JSON.parse(SDEF), demoData()); ls.s(K, JSON.stringify(S));
  page = 'dash'; try { history.replaceState(history.state, '', '#dash') } catch (e) { }
  try { rcls = 'প্রথম শ্রেণি' } catch (e) { } render(); demoBar(); setTimeout(demoBar, 400);
}
/* শিক্ষার্থী পোর্টালের ডেমো: নমুনা শিক্ষার্থীর চোখে পোর্টাল (হোম, হাজিরা, ফি, রুটিন, ফলাফল) — নেটওয়ার্ক লাগে না */
function demoStuStart() {
  demoClean();
  const D = demoData(); S = Object.assign(JSON.parse(SDEF), D); S.homework = S.homework || [];
  const s = S.students.find(x => x.cls === 'প্রথম শ্রেণি') || S.students[0], ago = n => { const x = new Date(); x.setDate(x.getDate() - n); return x.toISOString().slice(0, 10) };
  S.homework = [{ id: 'dh1', cls: s.cls, sub: 'গণিত', t: 'যোগ-বিয়োগের অনুশীলনী', b: 'পৃষ্ঠা ১২–১৪ এর সব অঙ্ক খাতায় করে আনবে।', due: ago(-2), date: ago(0) }, { id: 'dh2', cls: s.cls, sub: 'কুরআন', t: 'সূরা ফীল মুখস্থ', b: 'আগামী ক্লাসে শুনানো হবে।', due: ago(-1), date: ago(1) }];
  const pj = JSON.parse(JSON.stringify(portalOf(s)));
  try { const ex = (D.exams || [])[0], mk = ex && ex.marks && ex.marks[s.id]; if (mk) { const subs = ex.subs.map((b, j) => ({ n: b.n, m: b.m, raw: String(mk[j] || '') })), tot = subs.reduce((a, b) => a + (+b.raw || 0), 0), full = subs.reduce((a, b) => a + b.m, 0), p = full ? tot / full * 100 : 0; pj.results = [{ name: ex.name, year: ex.year, pub: 1, subs, tot, full, p, g: p >= 80 ? 'A+' : p >= 70 ? 'A' : p >= 60 ? 'A-' : p >= 50 ? 'B' : 'C', fail: false, pos: 1 }] } } catch (e) { }
  CTX = { uid: 'demostu', em: 'student@demo.ilmora.app', name: s.name, role: 'student', tid: 'demo', sid: s.id, demo: 1, mc: false, vf: true };
  TM = { id: 'demo', name: D.inst, st: 'active', plan: 'super', exp: 0, own: 'demo' };
  PLANS = null; MEM = null; CC = { key: CC.key, pid: CC.pid }; SESSPW = '';
  TN = 'demo'; SAF = 0; SE = ''; K = tKey('demo') + ':stu:demostu'; syReset();
  S = Object.assign(JSON.parse(SDEF), { inst: D.inst, info: D.info, theme: '', notices: D.notices, students: [pj.s], tx: pj.fees, _portal: pj.results || [], _pj: pj, _hw: (pj.hw || []).map(h => Object.assign({ cls: s.cls }, h)), _cl: null, sup: [] });
  ls.s(K, JSON.stringify(S));
  page = 'dash'; try { history.replaceState(history.state, '', '#dash') } catch (e) { }
  render(); demoBar(); setTimeout(demoBar, 400);
}
/* অ্যাপ ইনস্টল */
let _ip = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); _ip = e });
window.addEventListener('appinstalled', () => { _ip = null; toast('অ্যাপ ইনস্টল হয়েছে ✅') });
W.appInstall = async function () {
  if (_ip) { _ip.prompt(); try { await _ip.userChoice } catch (e) { } _ip = null; return }
  if (/iphone|ipad|ipod/i.test(navigator.userAgent)) { toast('Safari-তে শেয়ার (⬆️) বাটন চেপে "Add to Home Screen" নিন'); return }
  if (window.matchMedia && matchMedia('(display-mode: standalone)').matches) { toast('অ্যাপ আগেই ইনস্টল করা আছে'); return }
  toast('ব্রাউজারের মেনু (⋮) থেকে "ইনস্টল" বা "Add to Home screen" চাপুন')
};
function demoToReg() { logout(); setTimeout(() => FBX.regUI(), 50) }
W.demoStart = demoStart; W.demoStuStart = demoStuStart; W.demoToReg = demoToReg;
['memAdd', 'memEdit', 'memSave', 'memReset', 'memToggle', 'memDel', 'cpw', 'payReq', 'resync', 'wipe', 'cfPut'].forEach(k => { const o = W.FBX[k]; if (typeof o !== 'function') return; W.FBX[k] = function (...a) { if (CTX && CTX.demo) { const e = a[0]; if (e && e.preventDefault) e.preventDefault(); toast('ডেমোতে এটি বন্ধ — নিবন্ধন করলে চালু হবে'); return false } return o.apply(this, a) } });

/* portal.js আলাদা <script>-এ, এই IIFE-এর বাইরে লোড হয়; নিচের জিনিসগুলো portal.js সরাসরি (বিনা FBX./window. প্রিফিক্সে) ব্যবহার করে,
   তাই window-এ এক্সপোজ করা বাধ্যতামূলক — নইলে "X is not defined" এরর দিয়ে শিক্ষার্থী পোর্টালের ফি/পেমেন্ট ফিচার নিঃশব্দে ভেঙে পড়ে। */
W.getDoc = getDoc; W.setDoc = setDoc; W.createDoc = createDoc; W.listDocs = listDocs; W.msgOf = msgOf; W.delDoc = delDoc; W.safeId = safeId;
W.adminLike = adminLike; W.spP = spP; W.stuDue = stuDue; W.D7 = D7; W.pubSync = pubSync;
Object.defineProperty(W, 'CTX', { get: () => CTX, set: v => CTX = v, configurable: true });
W.SY = SY;

try { if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', ev => { if (ev.data && ev.data.t === 'upd' && !W.__updShown) { W.__updShown = 1; updBar() } }) } catch (e) { }
/* ===== হাজিরা মেশিন (ZKTeco): নেটওয়ার্ক (Cloud Function → punches) ও ক্যাবেল (USB/ফাইল ইম্পোর্ট) — দুটোই একই হাজিরা রেকর্ডে বসে ===== */
const MC = { devs: [], ld: 0, busy: 0, msg: '', has: null }; W.MC = MC;
const MCW = 'https://ilmora-machine.hmdmamun281.workers.dev';                                                // মেশিন-রিসিভার (Cloudflare Worker) এর ঠিকানা, যেমন 'https://ilmora-machine.আপনার-নাম.workers.dev' — গাইড দেখুন; ফাঁকা থাকলে মেশিন (নেটওয়ার্ক) বন্ধ, USB ফাইল চলবে
W.mcHost = () => MCW.replace(/^https?:\/\//, '').replace(/\/+$/, '');
const mcEn = v => String(v == null ? '' : v).replace(/[০-৯]/g, c => '০১২৩৪৫৬৭৮৯'.indexOf(c)).trim();
const mcPin = v => mcEn(v).replace(/^0+(?=\d)/, '');
function mcFind(pin) {                                         // মেশিনের আইডি = শিক্ষার্থীর "আইডি নং" (শিক্ষকের ক্ষেত্রে তার আইডি/সিরিয়াল নং)
  const p = mcPin(pin); if (!p) return '';
  const st = (S.students || []).find(x => mcPin(x.sno) === p); if (st) return 's:' + st.id;
  const tc = (S.teachers || []).find(x => mcPin(x.sno || x.tno || x.eno || x.pin) === p); return tc ? 't:' + tc.id : '';
}
function mcApply(pin, ds, tm) {                                // ১ = বসেছে, ০ = আগেই ছিল/বাদ, -১ = আইডি মেলেনি
  const k = mcFind(pin); if (!k) return -1;
  const r = atGet(ds, k), FT = atFT(k), seq = FT ? ['i', 'o', 'i2', 'o2'] : ['i', 'o'], gap = Math.max(1, +atCfg().gap || 10);
  const n = seq.findIndex(f => !r[f]); if (n < 0) return 0;
  if (n > 0 && atMinOf(tm) - atMinOf(r[seq[n - 1]]) < gap) return 0;   // দ্বিতীয়বার চেপে ধরা / একই পাঞ্চ আবার আসা
  r[seq[n]] = tm; if (r.st == 'অনুপস্থিত' || r.st == 'ছুটি') delete r.st;
  return 1;
}
function mcRun(list) {                                         // list: [{pin, ts:'YYYY-MM-DD HH:MM'}] → {ok, un:{pin:true}, done:[index]}
  list.sort((a, b) => a.ts.localeCompare(b.ts));
  const res = { ok: 0, dup: 0, un: {}, unIdx: [], all: false }, lim = atAdd(today(), 1);
  res.all = atWMut(() => { list.forEach((x, i) => { const ds = x.ts.slice(0, 10), tm = x.ts.slice(11, 16); if (ds > lim) return; const r = mcApply(x.pin, ds, tm); if (r > 0) res.ok++; else if (r < 0) { res.un[mcPin(x.pin)] = 1; res.unIdx.push(i) } else res.dup++ }) });
  return res;
}
async function mcw(path, body) {                                // Cloudflare Worker-এর সাথে যোগাযোগ
  if (!MCW) throw new Error('মেশিন-সার্ভারের (Cloudflare Worker) ঠিকানা এখনো বসানো হয়নি');
  const r = await fetch(MCW.replace(/\/+$/, '') + path, { method: 'POST', headers: { 'content-type': 'text/plain' }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({})); if (!r.ok) { const e = new Error(j.e || ('HTTP ' + r.status)); e.http = r.status; throw e }
  return j;
}
const mcDv = () => (MC.devs || []).filter(d => d.tk).map(d => ({ sn: d._id, tk: d.tk }));
async function mcPull() {                                      // মেশিনের পাঞ্চ Worker থেকে নামিয়ে হাজিরায় বসানো (অ্যাপ খোলা থাকলে প্রতি ৩০ সেকেন্ডে ও নেট ফিরলে)
  if (!MCW || MC.busy || !TN || !CTX || CTX.demo || CTX.sa || !adminLike() || isExp() || !navigator.onLine || SY.busy || typeof atWMut !== 'function') return;
  if (!canW('att')) return;                                    // অনুমতি না থাকলে চুপচাপ বাদ
  MC.busy = 1;
  try {
    if (MC.has === null) { try { await W.mcLoad() } catch (x) { if (x && (x.http === 403 || /PERMISSION/.test(String(x.fs || x.message)))) MC.has = false; return } }
    if (!MC.has) return;                                       // মেশিন নিবন্ধিত না থাকলে কিছুই করা হয় না
    const dv = mcDv(); if (!dv.length) return;
    const r = await mcw('/api/pull', { d: dv });
    (MC.devs || []).forEach(d => { if (r.seen && r.seen[d._id]) d.seen = r.seen[d._id] });
    const ds = r.p || []; if (!ds.length) return;
    const list = ds.map(d => ({ pin: d.pin, ts: String(d.ts || '').slice(0, 16), id: d.id })).filter(x => /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(x.ts));
    const bad = ds.filter(d => !/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(String(d.ts || '')));
    const old = atAdd(today(), -7), res = mcRun(list); if (!res.all) return;
    const del = list.filter((x, i) => !res.unIdx.includes(i) || x.ts.slice(0, 10) < old).map(x => x.id).concat(bad.map(d => d.id));   // আইডি না-মেলা পাঞ্চ ৭ দিন রাখা হয় (পরে শিক্ষার্থী যোগ করলে বসবে)
    if (del.length) await mcw('/api/ack', { d: dv, ids: del });
    const un = Object.keys(res.un).length;
    if (res.ok) { try { render() } catch (e) { } toast('🖥️ মেশিন থেকে ' + res.ok + ' টি হাজিরা বসেছে' + (un ? ' · ' + un + ' টি আইডি মেলেনি' : '')) }
  } finally { MC.busy = 0 }
}
W.mcPull = mcPull;
W.mcLoad = async () => {
  if (!TN) return; const rs = await runQuery('', { from: [{ collectionId: 'devices' }], where: { fieldFilter: { field: { fieldPath: 't' }, op: 'EQUAL', value: { stringValue: TN } } } });
  MC.devs = rs.filter(x => x.document).map(x => dd(x.document)); MC.has = MC.devs.length > 0;
};
const mcKey = () => { const a = new Uint8Array(24); crypto.getRandomValues(a); return Array.from(a, x => 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'[x % 62]).join('') };
W.mcAdd = async e => {
  e.preventDefault(); const f = e.target.elements, sn = String(f.sn.value || '').trim(), nm = String(f.nm.value || '').trim().slice(0, 60), code = String(f.cd.value || '').trim();
  if (!/^[A-Za-z0-9_-]{4,40}$/.test(sn)) { toast('সিরিয়াল নং ঠিক নয় (ইংরেজি অক্ষর/সংখ্যা, ৪-৪০ ঘর)'); return false }
  try {
    const old = (MC.devs || []).find(d => d._id === sn); if (old) { toast('এই মেশিন আগেই যোগ করা আছে'); return false }
    const tk = mcKey(); await mcw('/api/claim', { sn, tk, code });                // আগে Worker-এ নিবন্ধন (কী সহ)
    try { await createDoc('devices/' + sn, { t: TN, nm: nm || 'মেশিন', at: now(), tk }) }
    catch (x) { try { await mcw('/api/unclaim', { sn, tk }) } catch (y) { } throw x }
    await W.mcLoad(); toast('মেশিন যোগ হয়েছে'); render(); setTimeout(() => mcPull().catch(() => { }), 500);
  } catch (x) { toast(/ALREADY_EXISTS|exist/i.test(String(x.message)) ? 'এই সিরিয়াল আগেই নিবন্ধিত' : msgOf(x)) }
  return false;
};
W.mcDel = async sn => {
  if (!confirm('এই মেশিনের সংযোগ মুছবেন?')) return;
  try { const d = (MC.devs || []).find(x => x._id === sn); if (d && d.tk && MCW) { try { await mcw('/api/unclaim', { sn, tk: d.tk }) } catch (y) { } } await delDoc('devices/' + sn); await W.mcLoad(); render() } catch (x) { toast(msgOf(x)) }
};
W.mcFile = inp => {                                            // ক্যাবেল/USB: মেশিন থেকে নামানো attlog.dat / CSV / TXT
  const fl = inp.files && inp.files[0]; if (!fl) return; if (!atWOk()) { inp.value = ''; return }
  const fr2 = new FileReader();
  fr2.onload = () => {
    const list = [];
    String(fr2.result || '').split(/\r?\n/).forEach(l => {
      l = mcEn(l); let m = /(\d{4})-(\d{2})-(\d{2})[ T]+(\d{1,2}):(\d{2})/.exec(l), d, t;
      if (m) { d = m[1] + '-' + m[2] + '-' + m[3]; t = m[4].padStart(2, '0') + ':' + m[5] }
      else { m = /(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})[ T]+(\d{1,2}):(\d{2})/.exec(l); if (!m) return; d = m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0'); t = m[4].padStart(2, '0') + ':' + m[5] }
      const pin = l.split(/[\t,;\s]+/).filter(Boolean)[0]; if (!pin || /^\d{4}-/.test(pin)) return;
      list.push({ pin, ts: d + ' ' + t });
    });
    if (!list.length) { MC.msg = 'ফাইলে কোনো হাজিরা লাইন পাওয়া যায়নি (তারিখ-সময়সহ লাইন লাগবে)'; render(); return }
    const res = mcRun(list), un = Object.keys(res.un);
    MC.msg = '✅ ' + res.ok + ' টি নতুন হাজিরা বসেছে · ' + res.dup + ' টি আগেই ছিল' + (un.length ? ' · আইডি মেলেনি: ' + un.slice(0, 20).join(', ') + (un.length > 20 ? '…' : '') : '');
    render();
  };
  fr2.readAsText(fl); inp.value = '';
};
setInterval(() => { if (!document.hidden) mcPull().catch(() => { }) }, 30000);
addEventListener('online', () => setTimeout(() => mcPull().catch(() => { }), 1500));   // নেট ফিরলেই সঙ্গে সঙ্গে আপডেট

/* স্বয়ংক্রিয় প্রকাশ: আটকে থাকলে প্রতি মিনিটে ও নেট ফিরলে আবার চেষ্টা (ফলাফল বাদে সবকিছু) */
const autoPub = () => { if (!document.hidden) attPub(); if (!document.hidden && navigator.onLine && TN && CTX && CTX.role === 'teacher' && !SY.busy) hwPub().catch(() => { }); if (!document.hidden && SY.pubDirty && navigator.onLine && !SY.busy && TN && CTX && !CTX.demo && adminLike() && !isExp()) pubSync().catch(() => { }) };
setInterval(autoPub, 60000); addEventListener('online', () => setTimeout(autoPub, 1500));

/* পুশ এলে খোলা পোর্টাল সাথে সাথে হালনাগাদ */
if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('message', e => { if (e.data === 'il-push' && CTX && CTX.role === 'student') sync('push') });
if (window.ILReady) ILReady.then(boot, () => toast('তথ্য খোলা যায়নি, অ্যাপ বন্ধ করে আবার খুলুন', 1)); else boot();
})();
