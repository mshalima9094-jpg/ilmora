/* আইডি কার্ড — ৫টি ডিজাইন (সামনে+পেছনে), শ্রেণিভিত্তিক হাই-রেজল্যুশন PDF */
const IDC=[{"f":{"logo":[[755,182,114]],"photo":["o",755,1087,265],"t":[["ar",755,386,1080,105,72,"#fff"],["nm",755,492,1390,100,74,"#e9c87e"],["adph",755,585,1260,60,44,"#fff"],["sn",755,1475,800,135,100,"#17629a"],["tf",755,2338,1000,75,48,"#fff"]],"r":{"lx":380,"cx":685,"vx":738,"vw":540,"ys":[1617,1718,1815,1914,2015,2115],"ref":212}},"b":{"logo":[[756,222,155]],"t":[["ar",756,470,1290,115,70,"#fff"],["nm",756,600,1340,105,74,"#fff"],["ad",756,712,900,72,54,"#fff"],["ph",756,797,600,70,52,"#fff"],["tb",756,2344,1360,85,56,"#fff"]],"qr":[495,1470,522,522,500]}},{"f":{"logo":[[755,124,78],[757,2188,100]],"photo":["a",534,640,979,1180,890],"t":[["ar",765,298,1150,100,70,"#fff"],["nm",750,396,1230,100,72,"#fff"],["ad",762,486,760,62,44,"#fff"],["ph",732,555,500,58,42,"#fff"],["sn",755,1250,580,100,74,"#fff"],["tf",755,2316,780,60,40,"#fff"]],"r":{"lx":421,"cx":668,"vx":742,"vw":440,"ys":[1522,1616,1711,1807,1905,2000],"ref":177}},"b":{"logo":[[755,190,150]],"t":[["ar",765,445,1120,100,70,"#14512f"],["nm",745,565,1180,105,74,"#14512f"],["ad",745,682,800,72,54,"#14512f"],["ph",725,770,520,65,52,"#14512f"],["tb",755,2290,1330,95,56,"#fff"]],"qr":[405,1408,705,752,665]}},{"f":{"logo":[[756,155,92]],"photo":["r",566,808,946,1230,45],"t":[["ar",765,328,1150,95,70,"#fff"],["nm",750,430,1230,100,72,"#fff"],["ad",762,520,760,58,44,"#fff"],["ph",748,585,500,54,42,"#fff"],["sn",756,1362,650,100,74,"#fff"],["tf",755,2316,780,60,40,"#fff"]],"r":{"lx":420,"cx":670,"vx":742,"vw":540,"ys":[1512,1598,1687,1774,1861,1945],"ref":177}},"b":{"logo":[[755,202,165]],"t":[["ar",765,440,1120,100,70,"#14512f"],["nm",745,548,1180,105,74,"#14512f"],["ad",745,668,800,72,54,"#14512f"],["ph",725,760,520,65,52,"#14512f"],["tb",755,2292,1330,95,56,"#fff"]],"qr":[405,1390,700,770,665]}},{"f":{"logo":[[755,183,105]],"photo":["a",545,925,968,1350,1090],"t":[["ar",755,385,1010,95,70,"#fff"],["nm",755,485,1390,100,74,"#ecc873"],["ad",755,600,800,64,48,"#14213d"],["ph",755,683,540,58,46,"#fff"],["sn",755,1425,640,100,76,"#fff"],["tf",755,2355,960,70,46,"#fff"]],"r":{"lx":388,"cx":683,"vx":735,"vw":560,"ys":[1580,1690,1792,1897,2000,2105],"ref":212}},"b":{"logo":[[756,235,128]],"t":[["ar",765,472,1140,100,70,"#14294f"],["nm",750,592,1200,108,74,"#14294f"],["ad",745,712,810,72,54,"#14294f"],["ph",725,803,540,65,52,"#14294f"],["tb",755,2298,1330,85,56,"#fff"]],"qr":[512,1522,490,506,466]}},{"f":{"logo":[[741,176,100]],"photo":["a",528,930,953,1420,1110],"t":[["ar",741,383,1060,100,70,"#fff"],["nm",741,498,1365,100,72,"#eec06a"],["adph",741,606,1240,58,44,"#fff"],["sn",740,1510,660,105,78,"#fff"],["tf",741,2450,930,66,46,"#fff"]],"r":{"lx":375,"cx":676,"vx":728,"vw":580,"ys":[1683,1795,1905,2015,2125,2235],"ref":208}},"b":{"logo":[[742,235,138]],"t":[["ar",755,515,1150,100,70,"#5a1218"],["nm",737,632,1230,108,74,"#5a1218"],["ad",737,742,860,74,54,"#5a1218"],["ph",715,830,540,64,52,"#5a1218"],["tb",741,2445,1310,82,56,"#fff"]],"qr":[505,1622,476,492,450]}}];
let idcC='',idcL='a4',idcBusy=0;
const IDC_F="'Hind Siliguri','SolaimanLipi','Noto Sans Bengali',sans-serif",IDC_IMG={};
const idcImg=u=>!u?Promise.resolve(null):IDC_IMG[u]||(IDC_IMG[u]=new Promise(r=>{const i=new Image();if(!/^data:/.test(u))i.crossOrigin='anonymous';i.onload=()=>r(i);i.onerror=()=>{delete IDC_IMG[u];r(null)};i.src=u}));
const idcPh=p=>{const n=en(p||'').replace(/\D/g,'').replace(/^88/,'');return n?bn(n.length==11?n.slice(0,5)+'-'+n.slice(5):n):''};
const idcBG={'A+':'এ পজেটিভ','A-':'এ নেগেটিভ','B+':'বি পজেটিভ','B-':'বি নেগেটিভ','AB+':'এবি পজেটিভ','AB-':'এবি নেগেটিভ','O+':'ও পজেটিভ','O-':'ও নেগেটিভ'};
function idcData(s){const I=S.info||{},y=String(I.idcYear||I.year||new Date().getFullYear()),ph=I.ph?'মোবাঃ '+idcPh(I.ph):'';
return{ar:I.ar||'',nm:S.inst||'',ad:I.addr||'',ph,adph:[I.addr,ph].filter(Boolean).join(' • '),
tf:I.idcTf??'শুধু শিক্ষাই নয়- বরং সুশিক্ষাই জাতির মেরুদণ্ড',tb:I.idcTb??'ধর্মীয় ও জেনারেল শিক্ষার সমন্বিত অনন্য এক শিক্ষা প্রতিষ্ঠান।',
sn:s.name||'',yr:/^[\d০-৯-]+$/.test(y)?bn(y)+' খ্রিস্টাব্দ':y,fa:s.father||'',cl:s.cls||'',bg:idcBG[s.bg]||s.bg||'',id:bn(s.sno||s.roll||''),mo:idcPh(s.fph||s.mph)}}
function idcPath(x,p){const[t,a,b,c,d,e]=p;x.beginPath();
if(t=='o')x.arc(a,b,c,0,7);
else if(t=='r'){x.moveTo(a+e,b);x.arcTo(c,b,c,d,e);x.arcTo(c,d,a,d,e);x.arcTo(a,d,a,b,e);x.arcTo(a,b,c,b,e)}
else{const m=(a+c)/2;x.moveTo(a,d);x.lineTo(a,e);x.bezierCurveTo(a,b+(e-b)*.35,m-(m-a)*.35,b+(e-b)*.3,m,b);x.bezierCurveTo(m+(c-m)*.35,b+(e-b)*.3,c,b+(e-b)*.35,c,e);x.lineTo(c,d)}
x.closePath()}
/* side: 'f' সামনে, 'b' পেছনে */
async function idcDraw(n,side,s){const d=IDC[n-1][side],bg=await idcImg('designs/idc/'+side+n+'.jpg');if(!bg)throw new Error('ডিজাইন লোড হয়নি');
const c=document.createElement('canvas'),W=1276,k=W/bg.width;c.width=W;c.height=Math.round(bg.height*k);
await document.fonts.load('700 40px "Hind Siliguri"','শিক্ষা').catch(()=>{});
const x=c.getContext('2d');x.scale(k,k);x.drawImage(bg,0,0);
const logo=await idcImg((S.info||{}).logo);
d.logo.forEach(([a,b,r])=>{x.save();x.beginPath();x.arc(a,b,r,0,7);x.fillStyle='#fff';x.fill();x.clip();
if(logo){const q=Math.min(r*1.8/logo.width,r*1.8/logo.height),w=logo.width*q,h=logo.height*q;x.drawImage(logo,a-w/2,b-h/2,w,h)}else{x.font=Math.round(r)+'px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#000';x.fillText('🕌',a,b)}x.restore()});
if(side=='f'){const im=await idcImg(s.photo),p=d.photo,o=p[0]=='o',L=o?p[1]-p[3]:p[1],T=o?p[2]-p[3]:p[2],w=o?p[3]*2:p[3]-p[1],h=o?p[3]*2:p[4]-p[2];
x.save();idcPath(x,p);x.clip();x.fillStyle='#e8eef0';x.fillRect(L,T,w,h);
if(im){const q=Math.max(w/im.width,h/im.height);x.drawImage(im,L+(w-im.width*q)/2,T+(h-im.height*q)*.3,im.width*q,im.height*q)}x.restore()}
if(n==4&&side=='f'){const q=x.createLinearGradient(300,0,1212,0);q.addColorStop(0,'#d4ab55');q.addColorStop(.5,'#f3d78d');q.addColorStop(1,'#d4ab55');x.fillStyle=q;idcPath(x,['r',300,552,1212,638,42]);x.fill()}
const D=idcData(s);x.textBaseline='middle';
d.t.forEach(([key,a,b,w,h,size,col])=>{const v=String(D[key]||'');if(!v)return;const left=false;
let z=Math.round(size*1.2);const f=()=>x.font=(key=='ar'?'':'700 ')+z+'px '+(key=='ar'?"'Amiri','Noto Naskh Arabic',serif":IDC_F);f();while(x.measureText(v).width>w&&z>20){z-=2;f()}
x.direction=key=='ar'?'rtl':'ltr';x.textAlign=left?'left':'center';x.fillStyle=col;x.fillText(v,a,b)});
if(side=='f'){const r=d.r,ff=z=>'700 '+z+'px '+IDC_F;x.font=ff(100);const z=Math.round(r.ref/x.measureText('শিক্ষাবর্ষ').width*100);
x.font=ff(z);x.fillStyle='#111';x.direction='ltr';x.textAlign='left';x.textBaseline='alphabetic';
[['শিক্ষাবর্ষ','yr'],['পিতা','fa'],['শ্রেণি','cl'],['ব্লাড গ্রুপ','bg'],['আইডি নং','id'],['মোবাইল','mo']].forEach(([l,key],i)=>{const y=r.ys[i]+z*.32;x.fillText(l,r.lx,y,r.cx-r.lx-14);x.fillText(':',r.cx-7,y);x.fillText(String(D[key]||''),r.vx,y,r.vw)})}
if(side=='b'){const[a,b,w,h,q]=d.qr;x.fillStyle='#fff';x.fillRect(a,b,w,h);const m=window.QRMake&&QRMake('MA:s:'+s.id);if(!m)throw new Error('QR তৈরি হয়নি');
const u=q/m.length,ox=a+(w-q)/2,oy=b+(h-q)/2;x.fillStyle='#000';m.forEach((row,j)=>row.forEach((on,i)=>{if(on)x.fillRect(ox+i*u,oy+j*u,u+.4,u+.4)}))}
return c}
/* ছোট PDF লেখক: প্রতি পাতায় JPEG ছবি বসানো, বাইরের লাইব্রেরি লাগে না */
function idcPDF(){const E=new TextEncoder(),parts=[],off=[];let len=0,n=2;const pages=[];
const put=v=>{const b=typeof v=='string'?E.encode(v):v;parts.push(b);len+=b.length};
const obj=(id,head,data)=>{off[id]=len;put(id+' 0 obj\n'+head);if(data){put('\nstream\n');put(data);put('\nendstream')}put('\nendobj\n')};
put('%PDF-1.4\n');
return{img(cv){const b=atob(cv.toDataURL('image/jpeg',.92).split(',')[1]),a=Uint8Array.from(b,ch=>ch.charCodeAt(0)),id=++n;obj(id,`<</Type/XObject/Subtype/Image/Width ${cv.width}/Height ${cv.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${a.length}>>`,a);return id},
page(W,H,list){const body=E.encode(list.map(([id,x,y,w,h])=>`q ${w} 0 0 ${h} ${x} ${H-y-h} cm /I${id} Do Q`).join('\n')),c=++n,p=++n;obj(c,`<</Length ${body.length}>>`,body);obj(p,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]/Resources<</XObject<<${list.map(l=>`/I${l[0]} ${l[0]} 0 R`).join('')}>>>>/Contents ${c} 0 R>>`);pages.push(p)},
done(){obj(1,'<</Type/Catalog/Pages 2 0 R>>');obj(2,`<</Type/Pages/Count ${pages.length}/Kids[${pages.map(p=>p+' 0 R').join(' ')}]>>`);const at=len;put(`xref\n0 ${n+1}\n0000000000 65535 f \n`);for(let i=1;i<=n;i++)put(String(off[i]).padStart(10,'0')+' 00000 n \n');put(`trailer\n<</Size ${n+1}/Root 1 0 R>>\nstartxref\n${at}\n%%EOF`);return new Blob(parts,{type:'application/pdf'})}}}
const idcList=()=>S.students.filter(s=>idcC=='*'||s.cls==idcC).sort((a,b)=>CL().indexOf(a.cls)-CL().indexOf(b.cls)||byRoll(a,b));
async function idcDownload(){const n=+(S.info||{}).idc,L=idcList();if(!n)return toast('আগে একটি ডিজাইন বেছে নিন');if(!L.length)return toast('এই শ্রেণিতে শিক্ষার্থী নেই');if(idcBusy)return;idcBusy=1;
const st=()=>$('#idcst'),mm=v=>+(v*72/25.4).toFixed(2),cw=mm(54),ch=mm(86),P=idcPDF(),per=idcL=='a4'?9:1;
try{
for(let i=0;i<L.length;i+=per){const F=[],B=[];
for(let j=0;j<per&&i+j<L.length;j++){if(st())st().textContent=`তৈরি হচ্ছে ${bn(i+j+1)} / ${bn(L.length)}`;const s=L[i+j],f=P.img(await idcDraw(n,'f',s)),b=P.img(await idcDraw(n,'b',s));
if(per==1){P.page(cw,ch,[[f,0,0,cw,ch]]);P.page(cw,ch,[[b,0,0,cw,ch]])}
else{const col=j%3,row=j/3|0,g=mm(4),ox=(595.28-3*cw-2*g)/2,oy=(841.89-3*ch-2*g)/2,y=+(oy+row*(ch+g)).toFixed(2);F.push([f,+(ox+col*(cw+g)).toFixed(2),y,cw,ch]);B.push([b,+(ox+(2-col)*(cw+g)).toFixed(2),y,cw,ch])}
await new Promise(r=>setTimeout(r))}
if(per>1){P.page(595.28,841.89,F);P.page(595.28,841.89,B)}}
const a=document.createElement('a');a.href=URL.createObjectURL(P.done());a.download=`id-card-${idcC=='*'?'all':idcC}.pdf`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);if(st())st().textContent='✅ PDF তৈরি হয়েছে'}
catch(e){if(st())st().textContent='❌ '+(e.name=='SecurityError'?'কোনো ছবি/লোগো বাইরের লিংক থেকে আসায় নেওয়া যাচ্ছে না':e.message)}
idcBusy=0}
function idcSet(k,v){if(!atWOk())return;S.info=S.info||{};S.info[k]=v;save();render()}
async function idcPreview(){const n=+(S.info||{}).idc,box=$('#idcpv');if(!n||!box)return;const s=idcList()[0]||S.students[0];if(!s)return;
for(const side of['f','b']){const c=await idcDraw(n,side,s);c.style.cssText='width:48%;border-radius:8px';box.append(c)}}
AT.id=()=>{const I=S.info||{},cls=CL();if(idcC!='*'&&!cls.includes(idcC))idcC=cls[0]||'*';setTimeout(idcPreview);
return atHd('🪪 আইডি কার্ড')+`<div class="card"><b>১. ডিজাইন বেছে নিন</b>${[1,2,3,4,5].map(n=>`<div onclick="idcSet('idc',${n})" style="display:flex;gap:6px;justify-content:center;padding:6px;margin-top:8px;border-radius:10px;cursor:pointer;border:3px solid ${I.idc==n?'var(--g)':'transparent'}"><img loading="lazy" src="designs/idc/f${n}.jpg" style="width:45%"><img loading="lazy" src="designs/idc/b${n}.jpg" style="width:45%"></div>`).join('')}<small style="color:var(--m)">প্রিভিউর ফাঁকা জায়গায় আপনার মাদরাসা ও শিক্ষার্থীর তথ্য বসবে।</small></div>
<div class="card"><b>২. আইডি কার্ড ডাউনলোড করুন</b><label>শ্রেণি<select onchange="idcC=this.value;render()"><option value="*" ${idcC=='*'?'selected':''}>সকল শ্রেণি</option>${cls.map(c=>`<option ${idcC==c?'selected':''}>${esc(c)}</option>`).join('')}</select></label>
<label>পাতার ধরন<select onchange="idcL=this.value"><option value="a4" ${idcL=='a4'?'selected':''}>A4 — প্রতি পাতায় ৯টি (দুই পিঠে প্রিন্ট)</option><option value="one" ${idcL=='one'?'selected':''}>প্রতি পাতায় ১টি (কার্ড সাইজ)</option></select></label>
<label>শিক্ষাবর্ষ<input value="${esc(I.idcYear||I.year||'')}" onchange="idcSet('idcYear',this.value)"></label>
<label>সামনের স্লোগান<input value="${esc(idcData({}).tf)}" onchange="idcSet('idcTf',this.value)"></label>
<label>পেছনের স্লোগান<input value="${esc(idcData({}).tb)}" onchange="idcSet('idcTb',this.value)"></label>
<button class="btn" onclick="idcDownload()">⬇ আইডি কার্ড ডাউনলোড করুন (PDF) — ${bn(idcList().length)} জন</button><p id="idcst" class="em"></p><div id="idcpv" style="display:flex;justify-content:space-between"></div></div>`};
