/* কোর্স বিভাগ: ILMORA-র নিজস্ব কার্ড/বোতাম ব্যবহার করে; টাকা S.tx (মূল খাতা)-এ যায় */
(function(){
if(NAV.every(x=>x[0]!='course')){const i=NAV.findIndex(x=>x[0]=='fees');NAV.splice(i<0?NAV.length:i,0,['course','কোর্স বিভাগ','📘'])}
if(typeof FIN!='undefined'&&!FIN.includes('course'))FIN.push('course');
let tab='',bid='';
/* ফায়ারবেজ: প্রতিটি ব্যাচ (k:'b') ও শিক্ষার্থী (k:'s') আলাদা রেকর্ড (c='course') */
const D=()=>{S.course=S.course||[];if(S.crs){for(const k of['b','s'])(S.crs[k]||[]).forEach(x=>S.course.push(Object.assign({k},x)));delete S.crs}return{b:S.course.filter(x=>x.k=='b'),s:S.course.filter(x=>x.k=='s')}};
const V=i=>(document.getElementById(i).value||'').trim(),N=i=>+en(V(i));
const bat=()=>D().b.find(x=>x.id==bid)||D().b[0];
const mine=()=>bat()?D().s.filter(s=>s.bid==bat().id):[];
const tx=()=>(S.tx||[]).filter(t=>t.kind=='course');
const sum=a=>a.reduce((x,t)=>x+(+t.amt||0),0);
const paid=s=>sum(tx().filter(t=>t.type=='in'&&t.crs==s.id));
const due=s=>Math.max(0,(+(D().b.find(b=>b.id==s.bid)||{}).fee||0)-paid(s));
const ord=n=>bn(n)+(n==1||n==5||(n>=7&&n<=10)?'ম':n==2||n==3?'য়':n==4?'র্থ':n==6?'ষ্ঠ':'তম');
const title=b=>b.course?`${b.course} — ${ord(b.no)} ব্যাচ${b.bname?' ('+b.bname+')':''}`:b.name;
const card=h=>`<div class="card">${h}</div>`;
const inp=(l,i,t,v)=>`<label>${l}<input id="${i}" type="${t||'text'}" value="${v||''}"></label>`;
const btn=(l,f,c)=>`<button class="btn ${c||''}" onclick="${f}">${l}</button>`;
const sel=()=>bat()?card(`<label>কোর্স ও ব্যাচ<select onchange="CRS.batch(this.value)">${D().b.map(b=>`<option value="${b.id}" ${b.id==bat().id?'selected':''}>${esc(title(b))}${b.done?' (সমাপ্ত)':''}</option>`).join('')}</select></label>`):card('আগে "ব্যাচ" থেকে একটি ব্যাচ তৈরি করুন।');
const list=f=>bat()?(mine().map(s=>card(f(s))).join('')||card('এই ব্যাচে কোনো শিক্ষার্থী নেই।')):'';
const grade=m=>m>=80?'মুমতাজ':m>=65?'জায়্যিদ জিদ্দান':m>=50?'জায়্যিদ':m>=33?'মকবুল':'রাসিব';
const done=m=>{save();render();toast(m||'সংরক্ষিত হয়েছে')};
const money=(type,amt,cat,who,x)=>{S.tx.push(Object.assign({id:uid(),type,kind:'course',cat,amt,date:ld(),no:'CR-'+uid(),who,addr:'',note:'কোর্স বিভাগ',method:'',fund:typeof FU!='undefined'?FU[0]:''},x))};
const TABS={
batch:['🗂️','ব্যাচ',()=>card(`<div class="f2">${inp('কোর্সের নাম','cbn')}${inp('কততম ব্যাচ','cbno','number')}${inp('ব্যাচের নাম (ঐচ্ছিক)','cbm')}${inp('কোর্স ফি','cbf','number')}<label>কোর্সের মেয়াদ (কত দিন)<input id="cbd" type="number" min="1" inputmode="numeric" oninput="CRS.end()"></label><label>শুরুর তারিখ<input id="cbs" type="date" value="${ld()}" onchange="CRS.end()"></label><label>শেষ তারিখ (নিজে থেকে বসবে)<input id="cbe" type="date" readonly></label></div>${btn('ব্যাচ তৈরি করুন','CRS.addBatch()')}`)+D().b.map(b=>card(`<b>${esc(title(b))}</b><br>${b.days?bn(b.days)+' দিনের কোর্স<br>':''}${dt(b.start)} – ${dt(b.end)} · ফি ${tk(b.fee)}<br>${b.done?'সমাপ্ত':btn('সমাপ্ত করুন',`CRS.finish('${b.id}')`,'s o')}`)).join('')],
admit:['➕','ভর্তি',()=>sel()+(bat()?card(`<div class="f2">${inp('নাম','csn')}${inp('পিতার নাম','csf')}${inp('মোবাইল','csp','tel')}${inp('ঠিকানা','csa')}</div>${btn('ভর্তি করুন','CRS.admit()')}`):'')],
fee:['💳','শিক্ষার্থী ও ফি',()=>sel()+list(s=>`<b>${esc(s.name)}</b><br>পিতা: ${esc(s.father)} · ${esc(s.ph)}<br>জমা ${tk(paid(s))} · বকেয়া ${tk(due(s))}${due(s)?`<label>জমার পরিমাণ<input id="p${s.id}" type="number" value="${due(s)}"></label>${btn('ফি জমা নিন',`CRS.pay('${s.id}')`,'s')}`:''}`)],
att:['📅','হাজিরা',()=>sel()+card('আজকের হাজিরা: '+dt(ld()))+list(s=>{const a=(s.att||{})[ld()];return`<b>${esc(s.name)}</b><br>${btn('উপস্থিত',`CRS.att('${s.id}',1)`,a===1?'s':'s o')} ${btn('অনুপস্থিত',`CRS.att('${s.id}',0)`,a===0?'s':'s o')}`})],
result:['📝','ফলাফল',()=>sel()+list(s=>`<b>${esc(s.name)}</b><label>প্রাপ্ত নম্বর (১০০-র মধ্যে)<input type="number" min="0" max="100" value="${s.mark??''}" onchange="CRS.mark('${s.id}',this.value)"></label>${s.mark==null?'':grade(s.mark)}`)],
exp:['💰','আয় ও ব্যয়',()=>card(`<div class="f2">${inp('খরচের বিবরণ','ced')}${inp('টাকা','cea','number')}</div>${btn('খরচ যোগ করুন','CRS.spend()')}`)+tx().slice().reverse().map(t=>card(`${esc(t.type=='in'?t.who:t.note)} · ${dt(t.date)}<br><b>${t.type=='in'?'+':'−'}${tk(t.amt)}</b>`)).join('')]};
PG.course=()=>{const t=TABS[tab];if(t)return atHd(t[0]+' '+t[1])+`<div style="margin-bottom:10px">${btn('← কোর্স বিভাগ',"CRS.go('')",'s o')}</div>`+t[2]();
const i=sum(tx().filter(x=>x.type=='in')),o=sum(tx().filter(x=>x.type=='out'));
return card(`চালু ব্যাচ <b>${bn(D().b.filter(b=>!b.done).length)}</b> · শিক্ষার্থী <b>${bn(D().s.length)}</b><br>আয় <b>${tk(i)}</b> · ব্যয় <b>${tk(o)}</b> · বকেয়া <b>${tk(D().s.reduce((a,s)=>a+due(s),0))}</b>`)+`<div class="atg">${Object.entries(TABS).map(([k,x])=>`<div class="atl" onclick="CRS.go('${k}')"><span>${x[0]}</span><b>${x[1]}</b></div>`).join('')}</div>`};
window.CRS={
go(t){tab=t;render()},batch(v){bid=v;render()},
end(){const s=V('cbs'),d=N('cbd'),e=document.getElementById('cbe');if(!s||!(d>=1&&d<=3660&&d%1==0)){e.value='';return}const x=new Date(s+'T00:00:00Z');x.setUTCDate(x.getUTCDate()+d-1);e.value=x.toISOString().slice(0,10)},
addBatch(){CRS.end();const course=V('cbn'),no=N('cbno'),bname=V('cbm'),days=N('cbd'),start=V('cbs'),end=V('cbe'),fee=N('cbf');if(!course||!(no>=1&&no%1==0))return toast('কোর্সের নাম ও কততম ব্যাচ দিন',1);if(!start||!end)return toast('শুরুর তারিখ ও কত দিনের কোর্স দিন',1);if(!(fee>=0))return toast('কোর্স ফি দিন',1);const b={id:uid(),k:'b',course,no,bname,days,start,end,fee};b.name=title(b);D();S.course.push(b);bid=b.id;done()},
finish(id){const b=D().b.find(x=>x.id==id);if(b){b.done=true;done()}},
admit(){const b=bat(),o={id:uid(),k:'s',bid:b.id,name:V('csn'),father:V('csf'),ph:en(V('csp')),addr:V('csa')};if(b.done)return toast('সমাপ্ত ব্যাচে ভর্তি হবে না',1);if(!o.name||!o.father||!o.ph)return toast('নাম, পিতার নাম ও মোবাইল দিন',1);if(mine().some(s=>s.name==o.name&&s.father==o.father&&s.ph==o.ph))return toast('আগেই ভর্তি আছে',1);S.course.push(o);tab='fee';done('ভর্তি হয়েছে')},
pay(id){const s=D().s.find(x=>x.id==id),a=N('p'+id);if(!(a>0&&a<=due(s)))return toast('সঠিক পরিমাণ দিন',1);money('in',a,'কোর্স ফি',s.name,{crs:s.id});done('মূল হিসাবে জমা হয়েছে')},
spend(){const d=V('ced'),a=N('cea');if(!d||!(a>0))return toast('বিবরণ ও টাকা দিন',1);money('out',a,'কোর্স ব্যয়',d,{note:d});done()},
att(id,v){const s=D().s.find(x=>x.id==id);(s.att=s.att||{})[ld()]=v;done()},
mark(id,v){const m=+en(v);if(v!==''&&!(m>=0&&m<=100))return toast('০–১০০ দিন',1);D().s.find(x=>x.id==id).mark=v===''?null:m;done()}};
})();
