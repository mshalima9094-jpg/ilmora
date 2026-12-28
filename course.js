/* কোর্স সমূহ: ILMORA-র নিজস্ব কার্ড/বোতাম ব্যবহার করে; টাকা S.tx (মূল খাতা)-এ যায় */
(function(){
if(NAV.every(x=>x[0]!='course')){const i=NAV.findIndex(x=>x[0]=='fees');NAV.splice(i<0?NAV.length:i,0,['course','কোর্স সমূহ','📘'])}
if(typeof FIN!='undefined'&&!FIN.includes('course'))FIN.push('course');
let tab='',bid='',eid='';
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
const money=(type,amt,cat,who,x)=>{S.tx.push(Object.assign({id:uid(),type,kind:'course',cat,amt,date:ld(),no:'CR-'+uid(),who,addr:'',note:'কোর্স সমূহ',method:'',fund:typeof FU!='undefined'?FU[0]:''},x))};
const cname=b=>b.course||b.name;
/* কোর্সের তালিকা → ব্যাচ → (ফলাফল)। অবস্থান ঠিকানায় থাকে, তাই ব্যাক এক ধাপ করে ফেরে */
const drill=(t,f,deep)=>{const [,c,b]=String(cv).split('.'),all=D().b,first=all.find(x=>x.id==c),tile=(to,h)=>`<div class="card" style="cursor:pointer" onclick="nav('course/${to}')">${h} ›</div>`;
if(!first){const m=new Map();all.forEach(x=>m.has(cname(x))||m.set(cname(x),x.id));return[...m].map(([n,id])=>tile(t+'.'+id,`<b>📘 ${esc(n)}</b>`)).join('')||card('এখনো কোনো কোর্স নেই।')}
const list=all.filter(x=>cname(x)==cname(first)),one=list.find(x=>x.id==b),head=`<h4>${esc(one?title(one):cname(first))}</h4>`;
if(!deep)return head+list.map(f).join('');
return head+(one?f(one):list.map(x=>tile(`${t}.${c}.${x.id}`,`<b>${esc(title(x))}</b>`)).join(''))};
const resultOf=b=>{const subs=b.subs||[],st=D().s.filter(s=>s.bid==b.id);
return card(`<b>বিষয়সমূহ (প্রতিটি ১০০ নম্বর)</b>${subs.map((n,i)=>`<div style="display:flex;justify-content:space-between;align-items:center;margin:6px 0">${esc(n)}${btn('মুছুন',`CRS.delSub('${b.id}',${i})`,'s o')}</div>`).join('')}<label>নতুন বিষয়<input id="csub"></label>${btn('বিষয় যোগ করুন',`CRS.addSub('${b.id}')`,'s')}`)+(st.map(s=>{const m=s.marks||{},got=subs.filter(n=>m[n]!=null),total=got.reduce((a,n)=>a+m[n],0),avg=subs.length&&got.length==subs.length?total/subs.length:null;
return card(`<b>${esc(s.name)}</b><div class="f2">${subs.map((n,i)=>`<label>${esc(n)}<input type="number" min="0" max="100" value="${m[n]??''}" onchange="CRS.mark('${s.id}',${i},this.value)"></label>`).join('')}</div>${subs.length?`মোট ${bn(total)}${avg==null?'':' · '+(got.some(n=>m[n]<33)?'রাসিব':grade(avg))}`:s.mark!=null?'আগের নম্বর: '+bn(s.mark):'আগে বিষয় যোগ করুন'}`)}).join('')||card('এই ব্যাচে কোনো শিক্ষার্থী নেই।'))};
const editCard=b=>card(`<b>কোর্স এডিট</b><div class="f2">${inp('কোর্সের নাম','ebn','text',esc(cname(b)))}${inp('কততম ব্যাচ','ebno','number',b.no)}${inp('ব্যাচের নাম (ঐচ্ছিক)','ebm','text',esc(b.bname||''))}${inp('কোর্স ফি','ebf','number',b.fee)}${inp('মেয়াদ (কত দিন)','ebd','number',b.days)}${inp('শুরুর তারিখ','ebs','date',b.start)}</div><label><input type="checkbox" id="ebx" ${b.done?'checked':''} style="width:auto"> কোর্স সমাপ্ত</label><div style="display:flex;gap:8px;margin-top:8px">${btn('সংরক্ষণ করুন',`CRS.update('${b.id}')`,'s')}${btn('বাতিল',"CRS.edit('')",'s o')}</div>`);
const newForm=(name,no)=>card(`<div class="f2">${name?`<input id="cbn" type="hidden" value="${esc(name)}">`:inp('কোর্সের নাম','cbn')}${inp('কততম ব্যাচ','cbno','number',no)}${inp('ব্যাচের নাম (ঐচ্ছিক)','cbm')}${inp('কোর্স ফি','cbf','number')}<label>কোর্সের মেয়াদ (কত দিন)<input id="cbd" type="number" min="1" inputmode="numeric" oninput="CRS.end()"></label><label>শুরুর তারিখ<input id="cbs" type="date" value="${ld()}" onchange="CRS.end()"></label><label>শেষ তারিখ (নিজে থেকে বসবে)<input id="cbe" type="date" readonly></label></div>${btn(name?'ব্যাচ তৈরি করুন':'কোর্স তৈরি করুন','CRS.addBatch()')}`);
/* কোর্সের পাতা: আগে শুধু তালিকা; নিচের বোতামে চাপলে তবেই ফর্ম (নতুন কোর্স বা নতুন ব্যাচ) */
const batchPage=()=>{const [,c,b]=String(cv).split('.'),first=D().b.find(x=>x.id==c),list=first?D().b.filter(x=>cname(x)==cname(first)):[];
if(c=='new')return '<h4>নতুন কোর্স তৈরি করুন</h4>'+newForm('',1);
if(first&&b=='new')return `<h4>${esc(cname(first))} — নতুন ব্যাচ</h4>`+newForm(cname(first),Math.max(0,...list.map(x=>+x.no||0))+1);
return drill('batch',b=>eid==b.id?editCard(b):card(`<b>${esc(title(b))}</b><br>${b.days?bn(b.days)+' দিনের কোর্স<br>':''}${dt(b.start)} – ${dt(b.end)} · ফি ${tk(b.fee)}<br>শিক্ষার্থী ${bn(D().s.filter(s=>s.bid==b.id).length)} জন · ${b.done?'সমাপ্ত':'চলমান'}<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px">${b.done?'':btn('সমাপ্ত করুন',`CRS.finish('${b.id}')`,'s o')}${btn('✏️ এডিট',`CRS.edit('${b.id}')`,'s o')}${btn('⬇ PDF',`CRS.pdf('${b.id}')`,'s')}${btn('🗑 ডিলিট',`CRS.remove('${b.id}')`,'s o')}</div>`))+btn(first?'➕ নতুন ব্যাচ তৈরি করুন':'➕ নতুন কোর্স তৈরি করুন',`nav('course/batch.${first?c+'.new':'new'}')`)};
const TABS={
batch:['🗂️','কোর্স',()=>batchPage()],
admit:['➕','ভর্তি',()=>sel()+(bat()?card(`<div class="f2">${inp('নাম','csn')}${inp('পিতার নাম','csf')}${inp('মোবাইল','csp','tel')}${inp('ঠিকানা','csa')}${inp('বর্তমান বা পূর্ব প্রতিষ্ঠানের নাম','csi')}</div>${btn('ভর্তি করুন','CRS.admit()')}`):'')],
fee:['💳','শিক্ষার্থী ও ফি',()=>sel()+list(s=>`<b>${esc(s.name)}</b><br>পিতা: ${esc(s.father)} · ${esc(s.ph)}<br>${s.prev?'প্রতিষ্ঠান: '+esc(s.prev)+'<br>':''}জমা ${tk(paid(s))} · বকেয়া ${tk(due(s))}${due(s)?`<label>জমার পরিমাণ<input id="p${s.id}" type="number" value="${due(s)}"></label>${btn('ফি জমা নিন',`CRS.pay('${s.id}')`,'s')}`:''}`)],
att:['📅','হাজিরা',()=>sel()+card('আজকের হাজিরা: '+dt(ld()))+list(s=>{const a=(s.att||{})[ld()];return`<b>${esc(s.name)}</b><br>${btn('উপস্থিত',`CRS.att('${s.id}',1)`,a===1?'s':'s o')} ${btn('অনুপস্থিত',`CRS.att('${s.id}',0)`,a===0?'s':'s o')}`})],
result:['📝','ফলাফল',()=>drill('result',resultOf,true)],
exp:['💰','আয় ও ব্যয়',()=>card(`<div class="f2">${inp('খরচের বিবরণ','ced')}${inp('টাকা','cea','number')}</div>${btn('খরচ যোগ করুন','CRS.spend()')}`)+tx().slice().reverse().map(t=>card(`${esc(t.type=='in'?t.who:t.note)} · ${dt(t.date)}<br><b>${t.type=='in'?'+':'−'}${tk(t.amt)}</b>`)).join('')]};
PG.course=()=>{tab=String(cv).split('.')[0];const t=TABS[tab];if(t)return atHd(t[0]+' '+t[1])+t[2]();
const i=sum(tx().filter(x=>x.type=='in')),o=sum(tx().filter(x=>x.type=='out'));
return card(`চালু ব্যাচ <b>${bn(D().b.filter(b=>!b.done).length)}</b> · শিক্ষার্থী <b>${bn(D().s.length)}</b><br>আয় <b>${tk(i)}</b> · ব্যয় <b>${tk(o)}</b> · বকেয়া <b>${tk(D().s.reduce((a,s)=>a+due(s),0))}</b>`)+`<div class="atg">${Object.entries(TABS).map(([k,x])=>`<div class="atl" onclick="CRS.go('${k}')"><span>${x[0]}</span><b>${x[1]}</b></div>`).join('')}</div>`};
window.CRS={
go(t){eid='';nav('course/'+t)},edit(id){eid=id;render()},
update(id){const b=D().b.find(x=>x.id==id),course=V('ebn'),no=N('ebno'),fee=N('ebf'),days=N('ebd'),start=V('ebs');if(!b)return;if(!course||!(no>=1&&no%1==0))return toast('কোর্সের নাম ও কততম ব্যাচ দিন',1);if(!start||!(days>=1&&days<=3660&&days%1==0))return toast('শুরুর তারিখ ও কত দিনের কোর্স দিন',1);if(!(fee>=0))return toast('কোর্স ফি দিন',1);const x=new Date(start+'T00:00:00Z');x.setUTCDate(x.getUTCDate()+days-1);Object.assign(b,{course,no,bname:V('ebm'),fee,days,start,end:x.toISOString().slice(0,10),done:document.getElementById('ebx').checked});b.name=title(b);eid='';done()},
remove(id){const b=D().b.find(x=>x.id==id);if(!b)return;if(!canW('course'))return toast('এই ভূমিকায় পরিবর্তনের অনুমতি নেই',1);const n=D().s.filter(s=>s.bid==id).length;if(!confirm(`"${title(b)}" ডিলিট করবেন?\n${bn(n)} জন শিক্ষার্থীর ভর্তি, হাজিরা ও ফলাফলও মুছে যাবে। মূল হিসাবের আয়-ব্যয় থেকে যাবে। এটা আর ফেরানো যাবে না।`))return;S.course=S.course.filter(x=>x.id!=id&&!(x.k=='s'&&x.bid==id));bid='';eid='';save();nav('course/batch');render();toast('ডিলিট হয়েছে')},
async pdf(id){const b=D().b.find(x=>x.id==id);if(!b)return;const st=D().s.filter(s=>s.bid==id),subs=b.subs||[],c='border:1px solid #999;padding:5px 7px;text-align:left';
const row=(a,h)=>'<tr>'+a.map(v=>`<${h?'th':'td'} style="${c}">${v}</${h?'th':'td'}>`).join('')+'</tr>';
const h=fgPdfBox(`<div style="width:760px;background:#fff;color:#111;padding:4px"><p>শুরু: ${dt(b.start)} · শেষ: ${dt(b.end)} · মেয়াদ: ${b.days?bn(b.days)+' দিন':'—'} · ফি: ${tk(b.fee)}<br>অবস্থা: ${b.done?'সমাপ্ত':'চলমান'} · শিক্ষার্থী: ${bn(st.length)} জন · আদায়: ${tk(st.reduce((a,s)=>a+paid(s),0))} · বকেয়া: ${tk(st.reduce((a,s)=>a+due(s),0))}</p><table style="width:100%;border-collapse:collapse;font-size:13px">${row(['ক্রম','নাম','পিতা','মোবাইল','ঠিকানা','প্রতিষ্ঠান','জমা','বকেয়া','উপস্থিত','নম্বর'],1)}${st.map((s,i)=>{const m=s.marks||{},g=subs.filter(n=>m[n]!=null),at=Object.values(s.att||{});return row([bn(i+1),esc(s.name),esc(s.father),esc(s.ph),esc(s.addr||''),esc(s.prev||''),tk(paid(s)),tk(due(s)),bn(at.filter(v=>v===1).length)+'/'+bn(at.length),g.length?bn(g.reduce((a,n)=>a+m[n],0)):s.mark!=null?bn(s.mark):'—'])}).join('')}</table></div>`);
try{await pdfFlow(h.firstElementChild,{title:title(b),width:760})}finally{h.remove()}},batch(v){bid=v;render()},
end(){const s=V('cbs'),d=N('cbd'),e=document.getElementById('cbe');if(!s||!(d>=1&&d<=3660&&d%1==0)){e.value='';return}const x=new Date(s+'T00:00:00Z');x.setUTCDate(x.getUTCDate()+d-1);e.value=x.toISOString().slice(0,10)},
addBatch(){CRS.end();const course=V('cbn'),no=N('cbno'),bname=V('cbm'),days=N('cbd'),start=V('cbs'),end=V('cbe'),fee=N('cbf');if(!course||!(no>=1&&no%1==0))return toast('কোর্সের নাম ও কততম ব্যাচ দিন',1);if(!start||!end)return toast('শুরুর তারিখ ও কত দিনের কোর্স দিন',1);if(!(fee>=0))return toast('কোর্স ফি দিন',1);const b={id:uid(),k:'b',course,no,bname,days,start,end,fee};b.name=title(b);D();S.course.push(b);bid=b.id;done();goBack('course/batch')},
finish(id){const b=D().b.find(x=>x.id==id);if(b){b.done=true;done()}},
admit(){const b=bat(),o={id:uid(),k:'s',bid:b.id,name:V('csn'),father:V('csf'),ph:en(V('csp')),addr:V('csa'),prev:V('csi')};if(b.done)return toast('সমাপ্ত ব্যাচে ভর্তি হবে না',1);if(!o.name||!o.father||!o.ph)return toast('নাম, পিতার নাম ও মোবাইল দিন',1);if(mine().some(s=>s.name==o.name&&s.father==o.father&&s.ph==o.ph))return toast('আগেই ভর্তি আছে',1);S.course.push(o);done('ভর্তি হয়েছে');nav('course/fee')},
pay(id){const s=D().s.find(x=>x.id==id),a=N('p'+id);if(!(a>0&&a<=due(s)))return toast('সঠিক পরিমাণ দিন',1);money('in',a,'কোর্স ফি',s.name,{crs:s.id});done('মূল হিসাবে জমা হয়েছে')},
spend(){const d=V('ced'),a=N('cea');if(!d||!(a>0))return toast('বিবরণ ও টাকা দিন',1);money('out',a,'কোর্স ব্যয়',d,{note:d});done()},
att(id,v){const s=D().s.find(x=>x.id==id);(s.att=s.att||{})[ld()]=v;done()},
addSub(id){const b=D().b.find(x=>x.id==id),n=V('csub');if(!n||(b.subs||[]).includes(n))return toast('নতুন বিষয়ের নাম দিন',1);b.subs=[...(b.subs||[]),n];done()},
delSub(id,i){const b=D().b.find(x=>x.id==id);if(confirm('বিষয়টি মুছবেন?')){b.subs.splice(i,1);done()}},
mark(id,i,v){const x=D().s.find(y=>y.id==id),n=D().b.find(b=>b.id==x.bid).subs[i],m=+en(v);if(v!==''&&!(m>=0&&m<=100))return toast('০–১০০ দিন',1);x.marks=x.marks||{};if(v==='')delete x.marks[n];else x.marks[n]=m;done()}};
})();
