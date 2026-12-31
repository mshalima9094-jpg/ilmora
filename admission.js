/* অনলাইন ভর্তি: অ্যাডমিন নোটিফিকেশন, সেটিংস, অনুমোদন; শিক্ষার্থী পোর্টালে রিসিট */
let ADM=[],admSeen=0,admMine;
const admIsAdmin=()=>CTX&&!CTX.none&&CTX.role==='admin'&&TN&&!CTX.demo;
let admBtn=null;
function admPlace(){const b=admBtn,m=document.getElementById('main');if(!b||!m)return;if(page!=='students'){b.remove();return}const h=m.querySelector('.bkb');if(h)h.after(b);else m.prepend(b)}
async function admPoll(){
  let b=admBtn;
  if(!admIsAdmin()||APPLOCKED){if(b)b.remove();admBtn=null;return}
  if(!b){b=admBtn=document.createElement('button');b.id='admbtn';b.className='btn';b.style.cssText='margin:0 0 12px';b.onclick=admOpen}
  try{ADM=(await listDocs('tenants/'+TN+'/adm')).filter(a=>a.st==='pending')}catch(e){}
  try{REA=(await listDocs('tenants/'+TN+'/readm')).filter(a=>a.st==='pending')}catch(e){}
  const n=ADM.length+REA.length;b.textContent='📥 ভর্তি আবেদন'+(n?' ('+n+')':'');
  if(n>admSeen)toast('নতুন ভর্তি আবেদন এসেছে');admSeen=n;
  admPlace();
}
async function admOpen(){
  mdl('অ্যাডমিশন পোর্টালের আবেদন',ADM.map(a=>`<div class="row"><div><b>${esc(a.name)}</b><small>${esc(a.phone)} · ${esc(a.method)} ${esc(a.trx)} · ৳${+a.amt}</small></div><button class="btn s" onclick="admView('${jx(a._id)}')">দেখুন</button></div>`).join('')||'<p class="em">নতুন আবেদন নেই</p>')+'<h4>পুনর্ভর্তি</h4>'+(REA.map(a=>`<div class="row"><div><b>${esc(a.name)}</b><small>${esc(a.cls)} → ${esc(a.next)} · ৳${+a.amt}</small></div><button class="btn s" onclick="reView('${jx(a._id)}')">দেখুন</button></div>`).join('')||'<p class="em">নতুন আবেদন নেই</p>');
}
const admClose=()=>document.querySelectorAll('.md').forEach(x=>x.remove());
let ADMC,admCt;
function admSettingsUI(){
  if(admCt!==TN){admCt=TN;ADMC=undefined;getDoc('admcfg/'+TN).then(c=>{ADMC=c||{};render()}).catch(x=>{admCt=null;toast(msgOf(x))})}
  if(!ADMC)return '<div class="card">লোড হচ্ছে… (ইন্টারনেট প্রয়োজন)</div>';
  const c=ADMC,link=new URL('admit.html?m='+TN,location.href).href,inp=(n,l)=>`<label>${l}<input name="${n}" value="${esc(c[n]||'')}"></label>`;
  return `<div class="card"><b>${c.on?'✅ অ্যাডমিশন পোর্টাল চালু আছে':'⛔ অ্যাডমিশন পোর্টাল বন্ধ আছে'}</b>
  <div class="f2"><button type="button" class="btn s ${c.on?'':'o'}" onclick="this.closest('.card').querySelector('form').requestSubmit()">চালু</button><button type="button" class="btn s ${c.on?'o':''}" onclick="admOff()">বন্ধ</button></div>
  <form onsubmit="return admSave(event)">${inp('fee','সাধারণ ভর্তি ফি (৳)')}<b>শ্রেণিভিত্তিক ভর্তি ফি (খালি রাখলে সাধারণ ফি)</b>${stCls().map((k,i)=>`<label>${esc(k)}<input name="cf_${i}" inputmode="numeric" value="${esc((JSON.parse(c.fees||'{}'))[k]??'')}"></label>`).join('')}${inp('bkash','বিকাশ নম্বর')}${inp('nagad','নগদ নম্বর')}${inp('rocket','রকেট নম্বর')}<button class="btn">${c.on?'পরিবর্তন সংরক্ষণ':'অ্যাডমিশন পোর্টাল পাবলিশ করুন'}</button></form>
  ${c.on?`<p style="word-break:break-all">${esc(link)}</p><button type="button" class="btn s o" onclick="navigator.clipboard.writeText('${jx(link)}').then(()=>toast('লিঙ্ক কপি হয়েছে'))">🔗 লিঙ্ক কপি</button>`:''}</div>`;
}
async function admSave(e){e.preventDefault();const d=Object.fromEntries(new FormData(e.target)),I=S.info||{};
  try{d.fee=+en(d.fee)||0;const F={};stCls().forEach((k,i)=>{const v=String(d['cf_'+i]||'').trim();delete d['cf_'+i];if(v!=='')F[k]=+en(v)||0});d.fees=JSON.stringify(F);if((d.fee||Object.values(F).some(Boolean))&&!(d.bkash||d.nagad||d.rocket)){toast('অন্তত একটি পেমেন্ট নম্বর দিন');return false}
  const o=Object.assign(d,{on:true,name:String(S.inst||'মাদরাসা'),logo:I.logo||'',ph:I.ph||'',addr:I.addr||'',cls:stCls().join('|')});
  await setDoc('admcfg/'+TN,o);ADMC=o;render();toast('অ্যাডমিশন পোর্টাল পাবলিশ হয়েছে')}catch(x){toast(msgOf(x))}return false}
async function admOff(){try{await setDoc('admcfg/'+TN,{on:false},['on']);ADMC.on=false;render();toast('অ্যাডমিশন পোর্টাল বন্ধ হয়েছে')}catch(x){toast(msgOf(x))}}
function admView(id){const a=ADM.find(x=>x._id===id);if(!a)return;const d=JSON.parse(a.data);admClose();
  const rows=FLD.students.filter(f=>f[0]!=='#'&&f[2]!=='f'&&d[f[0]]).map(f=>`<p><small>${f[1]}:</small> ${esc(d[f[0]])}</p>`).join('');
  mdl('আবেদন যাচাই',`${/^data:image\/jpeg;base64,[\w+/=]+$/.test(d.photo||'')?`<img src="${d.photo}" style="width:90px">`:''}${rows}<p><b>${esc(a.method)} TrxID: ${esc(a.trx)} · ৳${+a.amt}</b></p><p class="em">টাকা পেয়েছেন কি না নিজে মিলিয়ে তারপর অনুমোদন দিন।</p><form onsubmit="return admDone(event,'${jx(id)}')"><label>আইডি নম্বর<input name="sno" value="${esc(nsno())}" required></label><label>রোল নম্বর<input name="roll" required></label><label>মাসিক ফি (৳)<input name="fee"></label><button class="btn">অনুমোদন ও ভর্তি সম্পন্ন</button></form><button class="btn s o" onclick="admNo('${jx(id)}')">বাতিল করুন</button>`);
}
async function admNo(id){const rs=prompt('বাতিলের কারণ');if(!rs)return;try{await setDoc('tenants/'+TN+'/adm/'+id,{st:'no',rs},['st','rs']);admClose();admPoll()}catch(x){toast(msgOf(x))}}
async function admDone(e,id){e.preventDefault();const f=Object.fromEntries(new FormData(e.target)),a=ADM.find(x=>x._id===id),b=e.target.querySelector('button');
  if(S.students.some(s=>en(String(s.sno||''))===en(f.sno)))return toast('এই আইডি নম্বর আগে ব্যবহার হয়েছে');
  if(!FBX.within('students'))return false;b.disabled=true;
  try{const k='p'+a.phone,old=await getDoc('sidx/'+k),sid=id,d=JSON.parse(a.data),had=S.tx.find(t=>t.adm===id),rn=had?had.no:String(nextNo('in'));
    if(old&&(old.t!==TN||(old.v||0)!==a.v))throw new Error('এই মোবাইল নম্বরে অন্য অ্যাকাউন্ট আছে');
    if(!old)await createDoc('sidx/'+k,{t:TN,v:a.v});
    await setDoc('tenants/'+TN+'/members/'+id,{role:'student',name:a.name,em:a.phone,sk:k,st:'active',sid,mc:false,vf:true,at:Date.now()});
    await setDoc('utn/'+id,{t:TN});
    if(!S.students.some(s=>s.id===sid))S.students.push(Object.assign(d,{id:sid,sno:f.sno,roll:f.roll,fee:+en(f.fee)||0,hfee:0,admRcpt:rn,adate:today()}));
    if(a.amt&&!had)S.tx.push({id:uid(),adm:id,type:'in',cat:'ভর্তি ফি',kind:'fee',ftype:'other',fy:fyOf(fyMk(today())),sid,fund:FU[0],amt:a.amt,no:rn,date:today(),who:a.name,note:a.method+' '+a.trx});
    save();await setDoc('tenants/'+TN+'/adm/'+id,{st:'ok',rn,sno:f.sno,roll:f.roll},['st','rn','sno','roll']);
    admClose();render();admPoll();toast('ভর্তি সম্পন্ন · রিসিট '+rn)}catch(x){b.disabled=false;toast(msgOf(x))}
  return false}
async function admStu(){
  if(!CTX||CTX.none||CTX.role!=='student'||APPLOCKED)return;
  if(!admMine||admMine.u!==CTX.uid){admMine={u:CTX.uid};try{admMine.d=await getDoc('tenants/'+TN+'/adm/'+CTX.uid)}catch(e){admMine=null;return}}
  const a=admMine&&admMine.d,m=document.getElementById('main');
  if(a&&a.st==='ok'&&m&&page==='dash'&&!document.getElementById('admrc'))m.insertAdjacentHTML('afterbegin',`<div class="card" id="admrc">✅ ভর্তি সম্পন্ন · রিসিট নং <b>${esc(a.rn)}</b></div>`);
}
setInterval(()=>{if(!document.hidden&&navigator.onLine)admPoll()},60000);setTimeout(admPoll,5000);setInterval(admStu,3000);

/* ---------- পুনর্ভর্তি ---------- */
let REA=[],RC0,rcT,reMine,reBusy=0;
const rcRows=c=>{try{return JSON.parse((c&&c.rows)||'{}')}catch(e){return{}}};
function reSettingsUI(){
  if(rcT!==TN){rcT=TN;RC0=undefined;getDoc('recfg/'+TN).then(c=>{RC0=c||{};render()}).catch(x=>{rcT=null;toast(msgOf(x))})}
  if(!RC0)return '<div class="card">লোড হচ্ছে… (ইন্টারনেট প্রয়োজন)</div>';
  const c=RC0,R=rcRows(c),inp=(n,l,v)=>`<label>${l}<input name="${n}" value="${esc(v||'')}"></label>`;
  return `<div class="card"><b>${c.on?'✅ পুনর্ভর্তি চালু আছে':'⛔ পুনর্ভর্তি বন্ধ আছে'}</b><form onsubmit="return reSave(event)">${inp('year','কোন শিক্ষাবর্ষের ভর্তি',c.year||new Date().getFullYear()+1)}${inp('bkash','বিকাশ নম্বর',c.bkash)}${inp('nagad','নগদ নম্বর',c.nagad)}${inp('rocket','রকেট নম্বর',c.rocket)}
  <p class="em">প্রতিটি বর্তমান শ্রেণির জন্য পরবর্তী শ্রেণি ও ফি দিন। ফি ফাঁকা রাখলে সেই শ্রেণিতে আবেদন খুলবে না।</p>
  ${stCls().map((k,i)=>{const r=R[k]||{};return `<h4>${esc(k)}</h4><input type="hidden" name="k${i}" value="${esc(k)}">${inp('n'+i,'পরবর্তী শ্রেণি',r.next||stCls()[i+1]||k)}${inp('f'+i,'পুনর্ভর্তি ফি (৳)',r.fee??'')}`}).join('')}
  <button class="btn">${c.on?'পরিবর্তন সংরক্ষণ':'পুনর্ভর্তি চালু করুন'}</button></form>${c.on?'<button type="button" class="btn s o" onclick="reOff()">পুনর্ভর্তি বন্ধ করুন</button>':''}</div>`;
}
async function reSave(e){e.preventDefault();const d=Object.fromEntries(new FormData(e.target)),R={};
  for(let i=0;'k'+i in d;i++)if(String(d['f'+i]).trim()!=='')R[d['k'+i]]={next:d['n'+i].trim(),fee:+en(d['f'+i])||0};
  if(!Object.keys(R).length){toast('অন্তত একটি শ্রেণির ফি দিন');return false}
  if(Object.values(R).some(r=>r.fee)&&!(d.bkash||d.nagad||d.rocket)){toast('অন্তত একটি পেমেন্ট নম্বর দিন');return false}
  const o={on:true,year:+en(d.year)||new Date().getFullYear()+1,bkash:d.bkash,nagad:d.nagad,rocket:d.rocket,rows:JSON.stringify(R)};
  try{await setDoc('recfg/'+TN,o);RC0=o;render();toast('পুনর্ভর্তি চালু হয়েছে')}catch(x){toast(msgOf(x))}return false}
async function reOff(){try{await setDoc('recfg/'+TN,{on:false},['on']);RC0.on=false;render();toast('পুনর্ভর্তি বন্ধ হয়েছে')}catch(x){toast(msgOf(x))}}
/* শিক্ষার্থী পোর্টাল: আবেদন ও রিসিট */
async function reStu(){
  const m=document.getElementById('main'),s=spP().s||{};
  if(!CTX||CTX.none||CTX.role!=='student'||APPLOCKED||page!=='dash'||!m||!s.id||reBusy)return;
  if(!reMine||reMine.sid!==s.id||Date.now()-reMine.t>60000){reBusy=1;
    try{const c=await getDoc('recfg/'+TN)||{},y=c.year||new Date().getFullYear(),L=[];
      for(const k of [y,y-1,y-2]){const r=await getDoc('tenants/'+TN+'/readm/'+s.id+'_'+k);if(r)L.push(Object.assign(r,{year:k}))}
      reMine={sid:s.id,t:Date.now(),c,L};const old=document.getElementById('rebox');if(old)old.remove()}catch(e){reMine={sid:s.id,t:Date.now(),c:{},L:[]}}
    reBusy=0;return}
  if(document.getElementById('rebox'))return;
  const {c,L}=reMine,cur=L.find(a=>a.year===c.year),r=rcRows(c)[s.cls];
  let h=L.map(a=>a.st==='ok'?`<p>✅ ${bn(a.year)} পুনর্ভর্তি সম্পন্ন (${esc(a.next)}) · ৳${+a.amt}<br>রিসিট নং <b>${esc(a.rn)}</b></p>`:a.st==='no'?`<p>❌ ${bn(a.year)} আবেদন বাতিল: ${esc(a.rs)}</p>`:`<p>⏳ ${bn(a.year)} আবেদন যাচাইয়ের অপেক্ষায়</p>`).join('');
  if(c.on&&r&&(!cur||cur.st==='no'))h+=`<p>${esc(s.cls)} → <b>${esc(r.next)}</b> · ফি ৳${+r.fee}</p><button type="button" class="btn" onclick="reForm()">পুনর্ভর্তি আবেদন</button>`;
  if(h)m.insertAdjacentHTML('afterbegin',`<div class="card" id="rebox"><b>🔁 পুনর্ভর্তি</b>${h}</div>`);
}
function reForm(){const c=reMine.c,s=spP().s,r=rcRows(c)[s.cls],n=[['বিকাশ',c.bkash],['নগদ',c.nagad],['রকেট',c.rocket]].filter(x=>x[1]);
  mdl('পুনর্ভর্তি আবেদন',`<p>${esc(s.name)} · ${esc(s.cls)} → <b>${esc(r.next)}</b><br>ফি: <b>৳${+r.fee}</b></p><form onsubmit="return reSend(event)">${r.fee?n.map(x=>`<p>${x[0]}: <b>${esc(x[1])}</b></p>`).join('')+`<label>মাধ্যম<select name="method">${n.map(x=>`<option>${x[0]}</option>`).join('')}</select></label><label>ট্রানজ্যাকশন আইডি<input name="trx" required minlength="6" maxlength="30"></label>`:''}<button class="btn">আবেদন জমা দিন</button></form>`,{nopdf:1});}
async function reSend(e){e.preventDefault();const d=Object.fromEntries(new FormData(e.target)),c=reMine.c,s=spP().s,r=rcRows(c)[s.cls],b=e.target.querySelector('button');b.disabled=true;
  try{await setDoc('tenants/'+TN+'/readm/'+s.id+'_'+c.year,{sid:s.id,name:String(s.name||'').slice(0,100),cls:s.cls,next:r.next,amt:r.fee,method:d.method||'',trx:(d.trx||'').trim(),st:'pending',at:Date.now()});reMine=null;admClose();toast('আবেদন জমা হয়েছে')}catch(x){b.disabled=false;toast(msgOf(x))}return false}
/* অ্যাডমিন অনুমোদন */
function reView(id){const a=REA.find(x=>x._id===id),s=a&&S.students.find(x=>x.id===a.sid);if(!s)return toast('শিক্ষার্থী পাওয়া যায়নি; সিঙ্ক হলে আবার দেখুন');admClose();
  mdl('পুনর্ভর্তি যাচাই',`<p><b>${esc(a.name)}</b><br>${esc(a.cls)} → ${esc(a.next)}<br>${esc(a.method)} ${esc(a.trx)} · ৳${+a.amt}</p><p class="em">টাকা মিলিয়ে তারপর অনুমোদন দিন। অনুমোদনের সাথে সাথে শ্রেণি বদলে যাবে।</p><form onsubmit="return reDone(event,'${jx(id)}')"><label>নতুন রোল<input name="roll" value="${esc(s.roll||'')}" required></label><button class="btn">অনুমোদন করুন</button></form><button class="btn s o" onclick="reNo('${jx(id)}')">বাতিল করুন</button>`);}
async function reNo(id){const rs=prompt('বাতিলের কারণ');if(!rs)return;try{await setDoc('tenants/'+TN+'/readm/'+id,{st:'no',rs},['st','rs']);admClose();admPoll()}catch(x){toast(msgOf(x))}}
async function reDone(e,id){e.preventDefault();const a=REA.find(x=>x._id===id),s=S.students.find(x=>x.id===a.sid),roll=new FormData(e.target).get('roll'),key=id+'_'+a.at,had=S.tx.find(t=>t.adm===key),rn=had?had.no:String(nextNo('in')),b=e.target.querySelector('button');b.disabled=true;
  try{await setDoc('tenants/'+TN+'/readm/'+id,{st:'ok',rn},['st','rn']);Object.assign(s,{cls:a.next,roll});
    if(a.amt&&!had)S.tx.push({id:uid(),adm:key,type:'in',cat:'ভর্তি ফি',kind:'fee',ftype:'other',fy:fyOf(fyMk(today())),sid:s.id,fund:FU[0],amt:a.amt,no:rn,date:today(),who:a.name,note:'পুনর্ভর্তি '+a.method+' '+a.trx});
    save();admClose();render();admPoll();toast('পুনর্ভর্তি সম্পন্ন · '+rn)}catch(x){b.disabled=false;toast(msgOf(x))}return false}
setInterval(reStu,3000);
