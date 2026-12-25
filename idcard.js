/* আইডি কার্ড — ৫টি ডিজাইন (সামনে+পেছনে), শ্রেণিভিত্তিক হাই-রেজল্যুশন PDF */
const IDC=[{"f":{"logo":[[755,182,114]],"photo":["o",755,1087,265],"t":[["ar",755,386,1080,105,72,"#fff"],["nm",755,492,1390,100,74,"#e9c87e"],["adph",755,585,1260,60,44,"#fff"],["sn",755,1475,800,135,100,"#17629a"],["tf",755,2338,1000,75,48,"#fff"]],"r":{"lx":380,"cx":685,"vx":738,"vw":540,"ys":[1617,1718,1815,1914,2015,2115],"ref":212},"bn":[755,707,490,44,"#14213d"]},"b":{"logo":[[756,222,155]],"t":[["ar",756,470,1290,115,70,"#fff"],["nm",756,600,1340,105,100,"#fff"],["ad",756,712,900,72,54,"#fff"],["ph",756,797,600,70,52,"#fff"],["tb",756,2344,1360,85,56,"#fff"]],"qr":[495,1470,522,522,500],"sg":[756,2150,430,130,"#14213d",0]}},{"f":{"logo":[[755,124,78],[757,2188,100]],"photo":["a",534,640,979,1180,890],"t":[["ar",765,298,1150,100,70,"#fff"],["nm",750,396,1230,100,72,"#fff"],["ad",762,486,760,62,44,"#fff"],["ph",732,555,500,58,42,"#fff"],["sn",755,1250,580,100,74,"#fff"],["tf",755,2316,780,60,40,"#fff"]],"r":{"lx":421,"cx":668,"vx":742,"vw":440,"ys":[1522,1616,1711,1807,1905,2000],"ref":177},"bn":[755,1371,370,40,"#fff"]},"b":{"logo":[[755,190,150]],"t":[["ar",765,445,1120,100,70,"#14512f"],["nm",756,565,1220,105,100,"#14512f"],["ad",745,682,800,72,54,"#14512f"],["ph",725,770,520,65,52,"#14512f"],["tb",755,2290,1330,95,56,"#fff"]],"qr":[479,1401,557,594,525],"sg":[756,2165,430,130,"#ffffff",2215]}},{"f":{"logo":[[756,155,92]],"photo":["r",566,808,946,1230,45],"t":[["ar",765,328,1150,95,70,"#fff"],["nm",750,430,1230,100,72,"#fff"],["ad",762,520,760,58,44,"#fff"],["ph",748,585,500,54,42,"#fff"],["sn",756,1362,650,100,74,"#fff"],["tf",755,2316,780,60,40,"#fff"]],"r":{"lx":420,"cx":670,"vx":742,"vw":540,"ys":[1512,1598,1687,1774,1861,1945],"ref":177},"bn":[755,693,470,44,"#3a2a05"]},"b":{"logo":[[755,202,165]],"t":[["ar",765,440,1120,100,70,"#14512f"],["nm",745,548,1340,105,100,"#14512f"],["ad",745,668,800,72,54,"#14512f"],["ph",725,760,520,65,52,"#14512f"],["tb",755,2292,1330,95,56,"#fff"]],"qr":[510,1381,490,539,465],"sg":[756,2086,400,108,"#14512f",2128]}},{"f":{"logo":[[755,183,105]],"photo":["a",545,925,968,1350,1090],"t":[["ar",755,385,1010,95,70,"#fff"],["nm",755,485,1390,100,74,"#ecc873"],["ad",755,600,800,64,48,"#14213d"],["ph",755,683,540,58,46,"#fff"],["sn",755,1425,640,100,76,"#fff"],["tf",755,2355,960,70,46,"#fff"]],"r":{"lx":388,"cx":683,"vx":735,"vw":560,"ys":[1580,1690,1792,1897,2000,2105],"ref":212},"bn":[755,785,470,44,"#f3d78d"]},"b":{"logo":[[756,235,128]],"t":[["ar",765,472,1140,100,70,"#14294f"],["nm",750,592,1340,108,100,"#14294f"],["ad",745,712,810,72,54,"#14294f"],["ph",725,803,540,65,52,"#14294f"],["tb",755,2298,1330,85,56,"#fff"]],"qr":[563,1481,387,400,368],"sg":[756,2110,420,118,"#14294f",2158]}},{"f":{"logo":[[741,176,100]],"photo":["a",528,930,953,1420,1110],"t":[["ar",741,383,1060,100,70,"#fff"],["nm",741,498,1365,100,72,"#eec06a"],["adph",741,606,1240,58,44,"#fff"],["sn",740,1510,660,105,78,"#fff"],["tf",741,2450,930,66,46,"#fff"]],"r":{"lx":375,"cx":676,"vx":728,"vw":580,"ys":[1683,1795,1905,2015,2125,2235],"ref":208},"bn":[741,740,500,46,"#4a0f16"]},"b":{"logo":[[742,235,138]],"t":[["ar",755,515,1150,100,70,"#5a1218"],["nm",737,632,1340,108,100,"#5a1218"],["ad",737,742,860,74,54,"#5a1218"],["ph",715,830,540,64,52,"#5a1218"],["tb",741,2445,1310,82,56,"#fff"]],"qr":[562,1597,362,374,342],"sg":[743,2232,430,135,"#5a1218",2284]}}];
let idcFontOn=0;
function idcFonts(){if(idcFontOn)return Promise.resolve();return new Promise(r=>{document.head.insertAdjacentHTML('beforeend','<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@500;700&family=Amiri:wght@700&display=swap">');const l=document.head.lastElementChild;l.onload=()=>{idcFontOn=1;r()};l.onerror=()=>{l.remove();r()};setTimeout(r,4000)})}
const idcTitle=te=>{const v=String((S.info||{})[te?'idcTt':'idcTs']||'').trim();return v||(te?'শিক্ষক আইডি কার্ড':'শিক্ষার্থী আইডি কার্ড')};
/* পদবি দেখে কর্মচারী চেনা; ব্যক্তির নিজস্ব শিরোনাম থাকলে সেটাই আগে */
const idcStaffRe=new RegExp('দারোয়ান|প্রহরী|গার্ড|হিসাব|বাবুর্চি|রাঁধুনি|খাদেম|পরিচ্ছন্ন|ঝাড়ুদার|আয়া|পিয়ন|অফিস|কেরানি|ড্রাইভার|চালক|কর্মচারী'.normalize('NFC'));
const idcTitleOf=s=>{if(!s._te)return idcTitle(false);const own=String(s.ctitle||'').trim(),d=String(s.desig||'').normalize('NFC');if(own)return own;
return idcStaffRe.test(d)&&!d.includes('শিক্ষক')?String((S.info||{}).idcTk||'').trim()||'আইডি কার্ড':idcTitle(true)};
const idcS=k=>((S.info||{}).idcZ||{})[k]||1;
let idcW='s',idcC='',idcL='a4',idcBusy=0;
const IDC_F="'Hind Siliguri','SolaimanLipi','Noto Sans Bengali',sans-serif",IDC_IMG={};
const idcImg=u=>!u?Promise.resolve(null):IDC_IMG[u]||(IDC_IMG[u]=new Promise(r=>{const i=new Image();if(!/^data:/.test(u))i.crossOrigin='anonymous';i.onload=()=>r(i);i.onerror=()=>{delete IDC_IMG[u];r(null)};i.src=u}));
const idcPh=p=>{const n=en(p||'').replace(/\D/g,'').replace(/^88/,'');return n?bn(n.length==11?n.slice(0,5)+'-'+n.slice(5):n):''};
const idcBG={'A+':'এ পজেটিভ','A-':'এ নেগেটিভ','B+':'বি পজেটিভ','B-':'বি নেগেটিভ','AB+':'এবি পজেটিভ','AB-':'এবি নেগেটিভ','O+':'ও পজেটিভ','O-':'ও নেগেটিভ'};
function idcData(s){const te=!!s._te;const I=S.info||{},y=String(I.idcYear||I.year||new Date().getFullYear()),ph=I.ph?'মোবাঃ '+idcPh(I.ph):'';
return{ar:I.ar||'',nm:S.inst||'',ad:I.addr||'',ph,adph:[I.addr,ph].filter(Boolean).join(' • '),
tf:I.idcTf??'শুধু শিক্ষাই নয়- বরং সুশিক্ষাই জাতির মেরুদণ্ড',tb:I.idcTb??'ধর্মীয় ও জেনারেল শিক্ষার সমন্বিত অনন্য এক শিক্ষা প্রতিষ্ঠান।',
sn:s.name||'',yr:/^[\d০-৯-]+$/.test(y)?bn(y)+' খ্রিস্টাব্দ':y,fa:s.father||'',cl:te?s.desig||'':s.cls||'',bg:idcBG[s.bg]||s.bg||'',id:bn(s.sno||s.roll||(te?S.teachers.findIndex(t=>t.id==s.id)+1:'')),mo:idcPh(te?s.ph:s.fph||s.mph)}}
/* স্বাক্ষরের ছবি: কাগজের সাদা অংশ বাদ, চারপাশের ফাঁকা ছাঁটা; গাঢ় ডিজাইনে কালি সাদা হয় */
const IDC_SG={};
async function idcSig(u,white){const im=await idcImg(u);if(!im)return null;const key=(white?'w':'d')+u;if(IDC_SG[key])return IDC_SG[key];
const k=Math.min(1,900/im.width),W=Math.max(1,Math.round(im.width*k)),H=Math.max(1,Math.round(im.height*k)),c=document.createElement('canvas');c.width=W;c.height=H;
const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,H);x.drawImage(im,0,0,W,H);
let D;try{D=x.getImageData(0,0,W,H)}catch(e){return null}
const p=D.data,lum=i=>.299*p[i]+.587*p[i+1]+.114*p[i+2],hist=new Array(256).fill(0);
for(let i=0;i<p.length;i+=4)hist[lum(i)|0]++;
let bg=255,sum=0;for(;bg>0;bg--){sum+=hist[bg];if(sum>W*H*.3)break}
let l=W,t=H,r=0,b=0;
for(let i=0,n=0;i<p.length;i+=4,n++){const a=Math.max(0,Math.min(1,(bg-28-lum(i))/70));
if(white)p[i]=p[i+1]=p[i+2]=255;p[i+3]=a*255;
if(a>.35){const X=n%W,Y=n/W|0;if(X<l)l=X;if(X>r)r=X;if(Y<t)t=Y;if(Y>b)b=Y}}
if(r<=l||b<=t)return null;
x.putImageData(D,0,0);const o=document.createElement('canvas');o.width=r-l+1;o.height=b-t+1;o.getContext('2d').drawImage(c,l,t,o.width,o.height,0,0,o.width,o.height);
return IDC_SG[key]=o}
async function idcSigUp(i){if(!i.files[0]||!atWOk()){i.value='';return}const g=await imgFit(i.files[0],'logo',2);if(!g){i.value='';return}S.info=S.info||{};S.info.idcSign=g;save();render()}
function idcSigDel(){if(!atWOk()||!confirm('স্বাক্ষরটি মুছে ফেলবেন?'))return;delete S.info.idcSign;save();render()}
function idcPath(x,p){const[t,a,b,c,d,e]=p;x.beginPath();
if(t=='o')x.arc(a,b,c,0,7);
else if(t=='r'){x.moveTo(a+e,b);x.arcTo(c,b,c,d,e);x.arcTo(c,d,a,d,e);x.arcTo(a,d,a,b,e);x.arcTo(a,b,c,b,e)}
else{const m=(a+c)/2;x.moveTo(a,d);x.lineTo(a,e);x.bezierCurveTo(a,b+(e-b)*.35,m-(m-a)*.35,b+(e-b)*.3,m,b);x.bezierCurveTo(m+(c-m)*.35,b+(e-b)*.3,c,b+(e-b)*.35,c,e);x.lineTo(c,d)}
x.closePath()}
/* side: 'f' সামনে, 'b' পেছনে */
async function idcDraw(n,side,s){const d=IDC[n-1][side],bg=await idcImg('designs/idc/'+side+n+'.jpg');if(!bg)throw new Error('ডিজাইন লোড হয়নি');
const c=document.createElement('canvas'),W=1276,k=W/bg.width;c.width=W;c.height=Math.round(bg.height*k);
await idcFonts();await document.fonts.load('700 40px "Hind Siliguri"','শিক্ষা').catch(()=>{});
const x=c.getContext('2d');x.scale(k,k);x.drawImage(bg,0,0);
const logo=await idcImg((S.info||{}).logo);
d.logo.forEach(([a,b,r])=>{x.save();x.beginPath();x.arc(a,b,r,0,7);x.fillStyle='#fff';x.fill();x.clip();
if(logo){const q=Math.min(r*1.8/logo.width,r*1.8/logo.height),w=logo.width*q,h=logo.height*q;x.drawImage(logo,a-w/2,b-h/2,w,h)}else{x.font=Math.round(r)+'px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#000';x.fillText('🕌',a,b)}x.restore()});
if(side=='f'){const im=await idcImg(s.photo),p=d.photo,o=p[0]=='o',L=o?p[1]-p[3]:p[1],T=o?p[2]-p[3]:p[2],w=o?p[3]*2:p[3]-p[1],h=o?p[3]*2:p[4]-p[2];
x.save();idcPath(x,p);x.clip();x.fillStyle='#e8eef0';x.fillRect(L,T,w,h);
if(im){const q=Math.max(w/im.width,h/im.height);x.drawImage(im,L+(w-im.width*q)/2,T+(h-im.height*q)*.3,im.width*q,im.height*q)}x.restore()}
if(n==4&&side=='f'){const q=x.createLinearGradient(300,0,1212,0);q.addColorStop(0,'#d4ab55');q.addColorStop(.5,'#f3d78d');q.addColorStop(1,'#d4ab55');x.fillStyle=q;idcPath(x,['r',300,552,1212,638,42]);x.fill()}
const D=idcData(s);x.textBaseline='middle';
if(side=='f'){const[a,b,w,z0,col]=d.bn;let z=Math.round(z0*1.2*idcS('bn'));const t=idcTitleOf(s),f=()=>x.font='700 '+z+'px '+IDC_F;f();while(x.measureText(t).width>w&&z>20){z-=2;f()}x.textAlign='center';x.fillStyle=col;x.fillText(t,a,b)}
d.t.forEach(([key,a,b,w,h,size,col])=>{const v=String(D[key]||'');if(!v)return;const left=false;
let z=Math.round(size*1.2*idcS(key=='adph'?'ad':key));const f=()=>x.font=(key=='ar'?'':'700 ')+z+'px '+(key=='ar'?"'Amiri','Noto Naskh Arabic',serif":IDC_F);f();while(x.measureText(v).width>w&&z>20){z-=2;f()}
x.direction=key=='ar'?'rtl':'ltr';x.textAlign=left?'left':'center';x.fillStyle=col;x.fillText(v,a,b)});
if(side=='f'){const r=d.r,ff=z=>'700 '+z+'px '+IDC_F;x.font=ff(100);const z=Math.round(r.ref/x.measureText('শিক্ষাবর্ষ').width*100*idcS('inf'));
x.font=ff(z);x.fillStyle='#111';x.direction='ltr';x.textAlign='left';x.textBaseline='alphabetic';
[['শিক্ষাবর্ষ','yr'],['পিতা','fa'],[s._te?'পদবি':'শ্রেণি','cl'],['ব্লাড গ্রুপ','bg'],['আইডি নং','id'],['মোবাইল','mo']].forEach(([l,key],i)=>{const y=r.ys[i]+z*.32;x.fillText(l,r.lx,y,r.cx-r.lx-14);x.fillText(':',r.cx-7,y);x.fillText(String(D[key]||''),r.vx,y,r.vw)})}
if(side=='b'){const[a,b,w,h,q]=d.qr,rr=(X,Y,W,H,R)=>{idcPath(x,['r',X,Y,X+W,Y+H,R])};x.fillStyle='#fff';rr(a,b,w,h,[40,47,42,19,18][n-1]);x.fill();
const m=window.QRMake&&QRMake('MA:'+(s._te?'t':'s')+':'+s.id);if(!m)throw new Error('QR তৈরি হয়নি');
const v=q-24,u=v/m.length,ox=a+(w-v)/2,oy=b+(h-v)/2;x.save();rr(ox,oy,v,v,u*1.6);x.clip();x.fillStyle='#000';m.forEach((row,j)=>row.forEach((on,i)=>{if(on)x.fillRect(ox+i*u,oy+j*u,u+.4,u+.4)}));x.restore();
const[gx,gy,gw,gh,gc,ly]=d.sg,sg=await idcSig((S.info||{}).idcSign,gc=='#ffffff');
if(sg){const q=Math.min(gw/sg.width,gh/sg.height)*idcS('sg'),sw=sg.width*q,sh=sg.height*q;x.drawImage(sg,gx-sw/2,gy-sh-2,sw,sh)}
if(ly){x.fillStyle=gc;x.fillRect(gx-200,gy,400,3);x.font='700 52px '+IDC_F;x.textAlign='center';x.textBaseline='middle';x.direction='ltr';x.fillText('মুহতামিমের স্বাক্ষর',gx,ly)}}
return c}
/* ছোট PDF লেখক: প্রতি পাতায় JPEG ছবি বসানো, বাইরের লাইব্রেরি লাগে না */
function idcPDF(){const E=new TextEncoder(),parts=[],off=[];let len=0,n=2;const pages=[];
const put=v=>{const b=typeof v=='string'?E.encode(v):v;parts.push(b);len+=b.length};
const obj=(id,head,data)=>{off[id]=len;put(id+' 0 obj\n'+head);if(data){put('\nstream\n');put(data);put('\nendstream')}put('\nendobj\n')};
put('%PDF-1.4\n');
return{img(cv){const b=atob(cv.toDataURL('image/jpeg',.96).split(',')[1]),a=Uint8Array.from(b,ch=>ch.charCodeAt(0)),id=++n;obj(id,`<</Type/XObject/Subtype/Image/Width ${cv.width}/Height ${cv.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${a.length}>>`,a);return id},
page(W,H,list){const body=E.encode(list.map(([id,x,y,w,h])=>`q ${w} 0 0 ${h} ${x} ${H-y-h} cm /I${id} Do Q`).join('\n')),c=++n,p=++n;obj(c,`<</Length ${body.length}>>`,body);obj(p,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]/Resources<</XObject<<${list.map(l=>`/I${l[0]} ${l[0]} 0 R`).join('')}>>>>/Contents ${c} 0 R>>`);pages.push(p)},
done(){obj(1,'<</Type/Catalog/Pages 2 0 R>>');obj(2,`<</Type/Pages/Count ${pages.length}/Kids[${pages.map(p=>p+' 0 R').join(' ')}]>>`);const at=len;put(`xref\n0 ${n+1}\n0000000000 65535 f \n`);for(let i=1;i<=n;i++)put(String(off[i]).padStart(10,'0')+' 00000 n \n');put(`trailer\n<</Size ${n+1}/Root 1 0 R>>\nstartxref\n${at}\n%%EOF`);return new Blob(parts,{type:'application/pdf'})}}}
const idcList=()=>idcW=='t'?(S.teachers||[]).map(t=>Object.assign({_te:1},t)):S.students.filter(s=>idcC=='*'||s.cls==idcC).sort((a,b)=>CL().indexOf(a.cls)-CL().indexOf(b.cls)||byRoll(a,b));
async function idcDownload(){const n=+(S.info||{}).idc,L=idcList();if(!n)return toast('আগে একটি ডিজাইন বেছে নিন');if(!L.length)return toast(idcW=='t'?'কোনো শিক্ষক যোগ করা নেই':'এই শ্রেণিতে শিক্ষার্থী নেই');if(idcBusy)return;idcBusy=1;
const st=()=>$('#idcst'),mm=v=>+(v*72/25.4).toFixed(2),cw=mm(54),ch=mm(86),P=idcPDF(),per=idcL=='a4'?9:1;
try{
for(let i=0;i<L.length;i+=per){const F=[],B=[];
for(let j=0;j<per&&i+j<L.length;j++){if(st())st().textContent=`তৈরি হচ্ছে ${bn(i+j+1)} / ${bn(L.length)}`;const s=L[i+j],f=P.img(await idcDraw(n,'f',s)),b=P.img(await idcDraw(n,'b',s));
if(per==1){P.page(cw,ch,[[f,0,0,cw,ch]]);P.page(cw,ch,[[b,0,0,cw,ch]])}
else{const col=j%3,row=j/3|0,g=mm(4),ox=(595.28-3*cw-2*g)/2,oy=(841.89-3*ch-2*g)/2,y=+(oy+row*(ch+g)).toFixed(2);F.push([f,+(ox+col*(cw+g)).toFixed(2),y,cw,ch]);B.push([b,+(ox+(2-col)*(cw+g)).toFixed(2),y,cw,ch])}
await new Promise(r=>setTimeout(r))}
if(per>1){P.page(595.28,841.89,F);P.page(595.28,841.89,B)}}
const a=document.createElement('a');a.href=URL.createObjectURL(P.done());a.download=`id-card-${idcW=='t'?'teachers':idcC=='*'?'all':idcC}.pdf`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);if(st())st().textContent='✅ PDF তৈরি হয়েছে'}
catch(e){if(st())st().textContent='❌ '+(e.name=='SecurityError'?'কোনো ছবি/লোগো বাইরের লিংক থেকে আসায় নেওয়া যাচ্ছে না':e.message)}
idcBusy=0}
function idcSet(k,v){if(!atWOk())return;S.info=S.info||{};S.info[k]=v;save();render()}
const idcSample=()=>idcList()[0]||{id:'demo',_te:idcW=='t',name:idcW=='t'?'শিক্ষকের নাম':'শিক্ষার্থীর নাম',father:'পিতার নাম',cls:'ইবতেদায়ী',desig:'সহকারী শিক্ষক',bg:'B+',sno:'101',fph:'01700000000',ph:'01700000000'};
let idcRun=0;
async function idcPreview(){const run=++idcRun,I=S.info||{},s=idcSample(),small=(c,css)=>{const t=document.createElement('canvas');t.width=420;t.height=Math.round(c.height*420/c.width);t.getContext('2d').drawImage(c,0,0,t.width,t.height);t.style.cssText=css;return t};
for(const n of[+I.idc||0,1,2,3,4,5]){if(!n)continue;for(const side of['f','b']){const c=await idcDraw(n,side,s);if(run!=idcRun)return;
const th=$('#idct'+n+side);if(th){th.innerHTML='';th.append(small(c,'width:100%;display:block'))}
if(n==I.idc){const q=$('#idcp'+side);if(q){q.innerHTML='';q.append(small(c,'width:100%;display:block;border-radius:8px'))}}}}}
function idcZ(k,d){if(!atWOk())return;S.info=S.info||{};const z=Object.assign({},S.info.idcZ),r=k=='inf'?[.8,1.2]:[.6,1.6];z[k]=Math.min(r[1],Math.max(r[0],+((z[k]||1)+d*.05).toFixed(2)));S.info.idcZ=z;save();const e=$('#idcz_'+k);if(e)e.textContent=bn(Math.round(z[k]*100))+'%';idcPreview()}
const idcPM=(k,l)=>`<div style="display:flex;align-items:center;gap:8px;margin:8px 0"><span style="flex:1">${l}</span><button type="button" class="btn s o" style="width:44px;margin:0" onclick="idcZ('${k}',-1)">−</button><b id="idcz_${k}" style="min-width:52px;text-align:center">${bn(Math.round(idcS(k)*100))}%</b><button type="button" class="btn s o" style="width:44px;margin:0" onclick="idcZ('${k}',1)">+</button></div>`;
AT.id=()=>{const I=S.info||{},cls=CL(),te=idcW=='t';if(idcC!='*'&&!cls.includes(idcC))idcC=cls[0]||'*';setTimeout(idcPreview);
const tab=(k,l)=>`<button type="button" class="btn s ${idcW==k?'':'o'}" style="flex:1;margin:0" onclick="idcW='${k}';render()">${l}</button>`;
return atHd('🪪 আইডি কার্ড')+`<div class="card" style="display:flex;gap:8px">${tab('s','শিক্ষার্থী আইডি কার্ড')}${tab('t','শিক্ষক আইডি কার্ড')}</div>
<div class="card"><b>১. ডিজাইন বেছে নিন</b>${[1,2,3,4,5].map(n=>`<div onclick="idcSet('idc',${n})" style="display:flex;gap:6px;padding:6px;margin-top:8px;border-radius:10px;cursor:pointer;border:3px solid ${I.idc==n?'var(--g)':'transparent'}"><div id="idct${n}f" style="width:50%;aspect-ratio:.628">…</div><div id="idct${n}b" style="width:50%;aspect-ratio:.628">…</div></div>`).join('')}</div>
<div class="card"><b>২. লেখা ছোট-বড় করুন</b><div style="display:flex;gap:8px;margin:8px 0"><div id="idcpf" style="width:50%"></div><div id="idcpb" style="width:50%"></div></div>
${idcPM('nm','মাদরাসার নাম')}${idcPM('ar','আরবি নাম')}${idcPM('ad','ঠিকানা')}${idcPM('ph','মোবাইল (উপরের)')}<label>কার্ডের শিরোনাম (ইচ্ছামতো লিখুন)<input value="${esc(idcTitle(te))}" onchange="idcSet('${te?'idcTt':'idcTs'}',this.value.trim())"></label>${te?`<label>কর্মচারীদের কার্ডের শিরোনাম<input value="${esc((I.idcTk||'').trim()||'আইডি কার্ড')}" onchange="idcSet('idcTk',this.value.trim())"></label>`:''}${idcPM('bn','শিরোনামের সাইজ')}${idcPM('sn',te?'শিক্ষকের নাম':'শিক্ষার্থীর নাম')}${idcPM('inf','তথ্যের লেখা')}${idcPM('tf','সামনের স্লোগান')}${idcPM('tb','পেছনের স্লোগান')}
<label>মুহতামিমের স্বাক্ষর (সাদা কাগজে গাঢ় কালিতে সই করে ছবি দিন)<input type="file" accept="image/*" onchange="idcSigUp(this)"></label>
${I.idcSign?`<div style="display:flex;align-items:center;gap:10px;margin:8px 0"><img src="${esc(I.idcSign)}" alt="স্বাক্ষর" style="max-height:56px;max-width:60%;background:#fff;border-radius:6px"><button type="button" class="btn s o" style="margin:0" onclick="idcSigDel()">✕ মুছুন</button></div>${idcPM('sg','স্বাক্ষরের সাইজ')}`:''}
<label>সামনের স্লোগান<input value="${esc(idcData({}).tf)}" onchange="idcSet('idcTf',this.value)"></label><label>পেছনের স্লোগান<input value="${esc(idcData({}).tb)}" onchange="idcSet('idcTb',this.value)"></label></div>
<div class="card"><b>৩. ডাউনলোড করুন</b>${te?'':`<label>শ্রেণি<select onchange="idcC=this.value;render()"><option value="*" ${idcC=='*'?'selected':''}>সকল শ্রেণি</option>${cls.map(c=>`<option ${idcC==c?'selected':''}>${esc(c)}</option>`).join('')}</select></label>`}
<label>পাতার ধরন<select onchange="idcL=this.value"><option value="a4" ${idcL=='a4'?'selected':''}>A4 — প্রতি পাতায় ৯টি</option><option value="one" ${idcL=='one'?'selected':''}>প্রতি পাতায় ১টি</option></select></label>
<label>শিক্ষাবর্ষ<input value="${esc(I.idcYear||I.year||'')}" onchange="idcSet('idcYear',this.value)"></label>
<button class="btn" onclick="idcDownload()">⬇ ${te?'শিক্ষক':'শিক্ষার্থী'} আইডি কার্ড ডাউনলোড (PDF) — ${bn(idcList().length)} জন</button><p id="idcst" class="em"></p></div>`};
