const C='ilmora-v204-ui';
const A=['./','index.html','idcard.js','store.js','notice.js','saas.js','admission.js','admit.html','ui.css','ui.js','inst.js','portal.js', 'marksheet.js', 'darktext.js','portal.css','qpaper.js','course.js','appfont.js','arfont.js','seat.js','feeyear.js','updates.js','push.js','anim.js','qpaper.html','hafs.ttf','mehr.ttf','qp-400.ttf','qp-700.ttf','manifest.json','icon.svg','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png','designs/adm_seal.png','designs/sal-bg1.jpg','designs/sal-bg2.jpg','designs/sal-bg3.jpg','designs/adm1.png','designs/adm2.png','designs/adm3.png','designs/adm4.png','designs/adm5.png','designs/idc/b1.jpg','designs/idc/b2.jpg','designs/idc/b3.jpg','designs/idc/b4.jpg','designs/idc/b5.jpg','designs/idc/f1.jpg','designs/idc/f2.jpg','designs/idc/f3.jpg','designs/idc/f4.jpg','designs/idc/f5.jpg','designs/idc/p/b1_note.png','designs/idc/p/b1_qr.png','designs/idc/p/b2_qr.png','designs/idc/p/b4_qr.png','designs/idc/p/b5_qr.png','designs/idc/p/f1_r_bg.png','designs/idc/p/f1_r_cl.png','designs/idc/p/f1_r_fa.png','designs/idc/p/f1_r_id.png','designs/idc/p/f1_r_mo.png','designs/idc/p/f1_r_yr.png','designs/idc/p/f2_r_bg.png','designs/idc/p/f2_r_cl.png','designs/idc/p/f2_r_fa.png','designs/idc/p/f2_r_id.png','designs/idc/p/f2_r_mo.png','designs/idc/p/f2_r_yr.png','designs/idc/p/f4_ad.png','designs/idc/p/f4_logo.png','designs/idc/p/f4_photo.png','designs/idc/p/f4_r_bg.png','designs/idc/p/f4_r_cl.png','designs/idc/p/f4_r_fa.png','designs/idc/p/f4_r_id.png','designs/idc/p/f4_r_mo.png','designs/idc/p/f4_r_yr.png','designs/idc/p/f4_sn.png','designs/idc/p/f4_title.png','designs/idc/p/f5_logo.png','designs/idc/p/f5_r_bg.png','designs/idc/p/f5_r_cl.png','designs/idc/p/f5_r_fa.png','designs/idc/p/f5_r_id.png','designs/idc/p/f5_r_mo.png','designs/idc/p/f5_r_yr.png','fonts/SolaimanLipi.ttf','fonts/nf1.woff','fonts/nf2.woff','fonts/nf3.woff','fonts/nf4.woff','fonts/nf5.woff','fonts/nf6.woff','fonts/nf7.woff','fonts/nf8.woff','fonts/nf9.woff','fonts/nf10.woff','fonts/nf11.woff','fonts/nf12.woff','fonts/nf13.woff'];
/* কোড ফাইল: সেভ করা কপি থেকে সাথে সাথে খোলে, পেছনে নতুন কপি নামে; আপডেট দেখা যায় পরের বার খুললে */
const SHELL=new Set(['store.js','notice.js','admission.js','admit.html','./','index.html','idcard.js','saas.js','ui.js','inst.js','portal.js','qpaper.js','course.js','appfont.js','seat.js','feeyear.js','updates.js','push.js','anim.js','qpaper.html','ui.css','portal.css','manifest.json']);
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(A.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>0)))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{
const r=e.request,u=new URL(r.url);if(r.method!='GET')return;
if(u.origin!=location.origin&&!/^(fonts\.|cdnjs\.cloudflare\.com$)/.test(u.hostname))return;
const nav=r.mode=='navigate',root=u.pathname==new URL('./',location).pathname,name=root?'./':u.pathname.split('/').pop();
const key=nav&&root?'./':r,isShell=nav||root||SHELL.has(name);
if(isShell){

const net=fetch(r.url,{cache:'no-store',credentials:'same-origin'}).then(async x=>{if(x.ok){const c=await caches.open(C);await c.put(key,x.clone())}return x}).catch(()=>null);
e.waitUntil(net);
e.respondWith(caches.match(key,{ignoreSearch:true}).then(hit=>hit||net.then(x=>x||caches.match('./')).then(x=>x||new Response('',{status:504}))));
return;
}
/* স্থির ফাইল (ছবি/ফন্ট): আগে ক্যাশ (সাথে সাথে খোলে), পেছনে নেটওয়ার্ক থেকে নতুন কপি এনে ক্যাশ হালনাগাদ */
e.respondWith(caches.match(r).then(hit=>{
const net=fetch(r).then(x=>{if(x.ok||x.type=='opaque'){const k=x.clone();caches.open(C).then(c=>c.put(key,k))}return x}).catch(()=>null);
if(hit){e.waitUntil(net);return hit}
return net.then(x=>x||new Response('',{status:504}))}))});

/* পুশ নোটিফিকেশন: ঘণ্টা বাজলে সার্ভার থেকে বার্তা এনে দেখায় */
const PU='https://ilmora-machine.hmdmamun281.workers.dev/push/msg';
self.addEventListener('push',e=>e.waitUntil((async()=>{
let m=[];try{const s=await self.registration.pushManager.getSubscription();m=(await (await fetch(PU,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({ep:s.endpoint})})).json()).m||[]}catch(x){}
if(!m.length)m=[{id:0,title:'ILMORA',body:'নতুন খবর আছে, অ্যাপ খুলে দেখুন'}];
(await clients.matchAll({type:'window'})).forEach(c=>c.postMessage('il-push'));
await Promise.all(m.map(x=>self.registration.showNotification(x.title,{body:x.body,icon:'icon-192.png',tag:'il'+x.id,badge:'icon-192.png',vibrate:[200,100,200],renotify:true})))})()));
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>l.length?l[0].focus():clients.openWindow('./')))});
