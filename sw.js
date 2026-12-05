const C='ilmora-v40';
const A=['./','index.html','saas.js','ui.css','ui.js','inst.js','portal.js','portal.css','manifest.json','icon.svg','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png','designs/adm_seal.png','designs/sal-bg1.jpg','designs/sal-bg2.jpg','designs/sal-bg3.jpg','designs/adm1.png','designs/adm2.png','designs/adm3.png','designs/adm4.png','designs/adm5.png','fonts/SolaimanLipi.ttf','fonts/nf1.woff','fonts/nf2.woff','fonts/nf3.woff','fonts/nf4.woff','fonts/nf5.woff','fonts/nf6.woff','fonts/nf7.woff','fonts/nf8.woff','fonts/nf9.woff','fonts/nf10.woff','fonts/nf11.woff','fonts/nf12.woff','fonts/nf13.woff'];
/* এই পাতাগুলো কোড (লজিক) — এগুলো সবসময় ইন্টারনেট থাকলে সরাসরি নেটওয়ার্ক থেকে আনা হবে, যাতে নতুন আপডেট দিলে কাউকে ম্যানুয়াল রিফ্রেশ/ক্যাশ ভার্সন বাড়াতে না হয়। অফলাইনে পুরনো কপি থেকে চলবে। */
const SHELL=new Set(['./','index.html','saas.js','ui.js','inst.js','portal.js','ui.css','portal.css','manifest.json']);
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(A.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>0)))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{
const r=e.request,u=new URL(r.url);if(r.method!='GET')return;
if(u.origin!=location.origin&&!/^(fonts\.|cdnjs\.cloudflare\.com$)/.test(u.hostname))return;
const nav=r.mode=='navigate',root=u.pathname==new URL('./',location).pathname,name=root?'./':u.pathname.split('/').pop();
const key=nav&&root?'./':r,isShell=nav||root||SHELL.has(name);
if(isShell){
/* দ্রুত খোলা: ক্যাশ থেকে সাথে সাথে দেখায়, পেছনে নতুন কপি এনে ক্যাশ হালনাগাদ করে; বদলালে পেজকে জানায় (পরের বার খুললে নতুন ভার্সন চলে) */
e.respondWith(caches.match(key,{ignoreSearch:nav}).then(hit=>{
const net=fetch(r,{cache:'no-store'}).then(async x=>{
if(x&&(x.ok||x.type=='opaque')){const c=await caches.open(C);let ch=true;
try{if(hit&&x.ok)ch=(await hit.clone().text())!==(await x.clone().text())}catch(_){}
await c.put(key,x.clone());
if(hit&&ch)self.clients.matchAll().then(cs=>cs.forEach(c=>c.postMessage({t:'upd'})))}
return x}).catch(()=>null);
if(hit){e.waitUntil(net);return hit}
return net.then(x=>x||caches.match('./')||new Response('',{status:504}))}));
return;
}
/* স্থির ফাইল (ছবি/ফন্ট): আগে ক্যাশ (সাথে সাথে খোলে), পেছনে নেটওয়ার্ক থেকে নতুন কপি এনে ক্যাশ হালনাগাদ */
e.respondWith(caches.match(r).then(hit=>{
const net=fetch(r).then(x=>{if(x.ok||x.type=='opaque'){const k=x.clone();caches.open(C).then(c=>c.put(key,k))}return x}).catch(()=>null);
if(hit){e.waitUntil(net);return hit}
return net.then(x=>x||new Response('',{status:504}))}))});
