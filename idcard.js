/* আইডি কার্ড — ৫টি ডিজাইন (সামনে+পেছনে), শ্রেণিভিত্তিক হাই-রেজল্যুশন PDF */
const IDC=[{"f":{"logo":[[755,182,114]],"photo":["o",755,1087,265],"t":[["ar",755,386,1080,105,72,"#fff"],["nm",755,492,1390,100,74,"#e9c87e"],["adph",755,585,1260,60,44,"#fff"],["sn",755,1475,800,135,100,"#17629a"],["tf",755,2352,1000,75,48,"#fff"]],"r":{"lx":380,"cx":685,"vx":738,"vw":540,"ys":[1617,1718,1815,1914,2015,2115],"ref":212},"bn":[755,699,490,44,"#14213d"]},"b":{"logo":[[756,222,155]],"t":[["ar",756,470,1180,115,70,"#fff"],["nm",756,600,1200,105,100,"#fff"],["ad",756,712,1180,72,62,"#fff"],["ph",756,797,600,70,52,"#fff"],["tb",756,2358,1360,85,56,"#fff"]],"qr":[495,1470,522,522,500],"sg":[756,2150,430,130,"#14213d",2200]}},{"f":{"logo":[[755,124,78]],"photo":["a",534,640,979,1180,890],"t":[["ar",765,298,1150,100,70,"#fff"],["nm",750,396,1230,100,72,"#fff"],["ad",755,486,1100,62,44,"#fff"],["ph",732,555,500,58,42,"#fff"],["sn",755,1250,580,100,74,"#fff"],["tf",755,2305,780,60,40,"#fff"]],"r":{"lx":421,"cx":668,"vx":742,"vw":440,"ys":[1522,1616,1711,1807,1905,2000],"ref":177},"bn":[755,1364,370,40,"#fff"]},"b":{"logo":[[755,190,150]],"t":[["ar",765,445,1120,100,70,"#14512f"],["nm",756,565,1200,105,100,"#14512f"],["ad",745,682,1180,72,62,"#14512f"],["ph",725,770,520,65,52,"#14512f"],["tb",755,2352,1330,80,56,"#fff"]],"qr":[479,1401,557,594,525],"sg":[756,2235,430,80,"#ffffff",2265]}},{"f":{"logo":[[756,158,128]],"photo":["r",566,808,946,1230,45],"t":[["ar",765,342,1150,95,70,"#fff"],["nm",750,442,1230,100,72,"#fff"],["ad",756,528,1150,58,44,"#fff"],["ph",748,592,500,54,42,"#fff"],["sn",756,1362,650,100,74,"#fff"],["tf",755,2330,780,60,40,"#fff"]],"r":{"lx":420,"cx":670,"vx":742,"vw":540,"ys":[1512,1598,1687,1774,1861,1945],"ref":177},"bn":[755,687,470,44,"#0b3d24"]},"b":{"logo":[[755,202,165]],"t":[["ar",765,440,1120,100,70,"#14512f"],["nm",745,548,1200,105,100,"#14512f"],["ad",745,668,1180,72,62,"#14512f"],["ph",725,760,520,65,52,"#14512f"],["tb",755,2306,1330,95,56,"#fff"]],"qr":[481,1378,550,578,515],"sg":[756,2045,400,85,"#14512f",2082]}},{"f":{"logo":[[755,183,105]],"photo":["a",545,925,968,1350,1090],"t":[["ar",755,385,1010,95,70,"#fff"],["nm",755,485,1390,100,74,"#ecc873"],["ad",755,600,800,64,48,"#14213d"],["ph",755,683,540,58,46,"#fff"],["sn",755,1425,640,100,76,"#fff"],["tf",755,2369,960,70,46,"#fff"]],"r":{"lx":388,"cx":683,"vx":735,"vw":560,"ys":[1580,1690,1792,1897,2000,2105],"ref":212},"bn":[755,785,470,44,"#f3d78d"]},"b":{"logo":[[756,235,128]],"t":[["ar",765,472,1140,100,70,"#14294f"],["nm",750,592,1200,108,100,"#14294f"],["ad",745,712,1180,72,62,"#14294f"],["ph",725,803,540,65,52,"#14294f"],["tb",755,2312,1330,85,56,"#fff"]],"qr":[563,1481,387,400,368],"sg":[756,2110,420,118,"#14294f",2158]}},{"f":{"logo":[[741,176,100]],"photo":["a",528,930,953,1420,1110],"t":[["ar",741,383,1060,100,70,"#fff"],["nm",741,498,1365,100,72,"#eec06a"],["adph",741,606,1240,58,44,"#fff"],["sn",740,1510,660,105,78,"#fff"],["tf",741,2464,930,66,46,"#fff"]],"r":{"lx":375,"cx":676,"vx":728,"vw":580,"ys":[1683,1795,1905,2015,2125,2235],"ref":208},"bn":[741,750,500,46,"#4a0f16"]},"b":{"logo":[[742,235,138]],"t":[["ar",755,515,1150,100,70,"#5a1218"],["nm",737,632,1200,108,100,"#5a1218"],["ad",737,742,1180,74,62,"#5a1218"],["ph",715,830,540,64,52,"#5a1218"],["tb",741,2459,1310,82,56,"#fff"]],"qr":[562,1597,362,374,342],"sg":[743,2232,430,135,"#5a1218",2284]}}];
let idcFontP=null;
function idcFonts(){return idcFontP||(idcFontP=new Promise(r=>{document.head.insertAdjacentHTML('beforeend','<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@500;700&family=Amiri:wght@700&display=swap">');const l=document.head.lastElementChild;l.onload=()=>r();l.onerror=()=>{l.remove();r();setTimeout(()=>{idcFontP=null},60000)};setTimeout(r,4000)}))}
const idcTitle=te=>{const v=String((S.info||{})[te?'idcTt':'idcTs']||'').trim();return v||(te?'শিক্ষক আইডি কার্ড':'শিক্ষার্থী আইডি কার্ড')};
/* পদবি দেখে কর্মচারী চেনা; ব্যক্তির নিজস্ব শিরোনাম থাকলে সেটাই আগে */
const idcStaffRe=new RegExp('দারোয়ান|প্রহরী|গার্ড|হিসাব|বাবুর্চি|রাঁধুনি|খাদেম|পরিচ্ছন্ন|ঝাড়ুদার|আয়া|পিয়ন|অফিস|কেরানি|ড্রাইভার|চালক|কর্মচারী'.normalize('NFC'));
const idcTitleOf=s=>{if(!s._te)return idcTitle(false);const own=String(s.ctitle||'').trim(),d=String(s.desig||'').normalize('NFC');if(own)return own;
return idcStaffRe.test(d)&&!d.includes('শিক্ষক')?String((S.info||{}).idcTk||'').trim()||'আইডি কার্ড':idcTitle(true)};
const idcS=(k,n=+(S.info||{}).idc)=>(((S.info||{}).idcZD||{})[n]||{})[k]||((S.info||{}).idcZ||{})[k]||1;
let idcW='s',idcC='',idcL='a4',idcBusy=0;
const IDC_F="'Hind Siliguri','SolaimanLipi','Noto Sans Bengali',sans-serif",IDC_IMG={};
const idcImg=u=>!u?Promise.resolve(null):IDC_IMG[u]||(IDC_IMG[u]=new Promise(r=>{const i=new Image();if(!/^data:/.test(u))i.crossOrigin='anonymous';i.onload=()=>r(i);i.onerror=()=>{delete IDC_IMG[u];r(null)};i.src=u}));
const idcPh=p=>{const n=en(p||'').replace(/\D/g,'').replace(/^88/,'');return n?by(n.length==11?n.slice(0,5)+'-'+n.slice(5):n):''};
const idcBG={'A+':'এ পজেটিভ','A-':'এ নেগেটিভ','B+':'বি পজেটিভ','B-':'বি নেগেটিভ','AB+':'এবি পজেটিভ','AB-':'এবি নেগেটিভ','O+':'ও পজেটিভ','O-':'ও নেগেটিভ'};
function idcData(s){const te=!!s._te;const I=S.info||{},y=String(I.idcYear||I.year||new Date().getFullYear()),ph=I.ph?'মোবাঃ '+idcPh(I.ph):'';
return{ar:I.ar||'',nm:S.inst||'',ad:I.addr||'',ph,adph:[I.addr,ph].filter(Boolean).join(' • '),
tf:I.idcTf??'শুধু শিক্ষাই নয়- বরং সুশিক্ষাই জাতির মেরুদণ্ড',tb:I.idcTb??'ধর্মীয় ও জেনারেল শিক্ষার সমন্বিত অনন্য এক শিক্ষা প্রতিষ্ঠান।',
sn:s.name||'',yr:/^[\d০-৯-]+$/.test(y)?by(y)+' খ্রিস্টাব্দ':y,fa:s.father||'',cl:te?s.desig||'':s.cls||'',bg:s.bg=='জানা নেই'?'':idcBG[s.bg]||s.bg||'',id:bn(s.sno||s.roll||(te?S.teachers.findIndex(t=>t.id==s.id)+1:'')),mo:idcPh(te?s.ph:s.fph||s.mph)}}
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
/* নতুন পরিষ্কার ব্যাকগ্রাউন্ডে যে শেপগুলো নেই, সেগুলো সংশ্লিষ্ট অংশের সাথে আঁকা হয় — তাই সরালে সাথে সরে */
const IDC_P={"f1":{"r_yr":[270,1577,358,1657],"r_fa":[270,1678,358,1758],"r_cl":[270,1775,358,1855],"r_bg":[270,1874,358,1954],"r_id":[270,1975,358,2055],"r_mo":[270,2075,358,2155]},"f2":{"r_yr":[318,1482,406,1562],"r_fa":[318,1576,406,1656],"r_cl":[318,1671,406,1751],"r_bg":[318,1767,406,1847],"r_id":[318,1865,406,1945],"r_mo":[318,1960,406,2040]},"f4":{"r_yr":[270,1540,358,1620],"r_fa":[270,1650,358,1730],"r_cl":[270,1752,358,1832],"r_bg":[270,1857,358,1937],"r_id":[270,1960,358,2040],"r_mo":[270,2065,358,2145],"logo":[612,40,900,325],"ad":[298,545,1214,642],"title":[165,730,1350,838],"photo":[365,852,1148,1352],"sn":[285,1345,1232,1500]},"f5":{"r_yr":[260,1643,348,1723],"r_fa":[260,1755,348,1835],"r_cl":[260,1865,348,1945],"r_bg":[260,1975,348,2055],"r_id":[260,2085,348,2165],"r_mo":[260,2195,348,2275],"logo":[612,45,872,305]},"b1":{"note":[600,915,912,1000],"qr":[470,1445,1045,2025]},"b2":{"qr":[450,1372,1065,2025]},"b4":{"qr":[455,1425,1060,2040]},"b5":{"qr":[475,1520,1010,2060]}};
function idcShape(x,n,id){const G=(y0,y1,c)=>{const g=x.createLinearGradient(0,y0,0,y1);c.forEach((v,i)=>g.addColorStop(i/(c.length-1),v));return g},gold=['#e6c377','#d2a64c','#c4953b','#d7ae58'];
const P=(pts,f)=>{x.beginPath();pts.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath();x.fillStyle=f;x.fill()},R=(a,b,c,d,r,f)=>{idcPath(x,['r',a,b,c,d,r]);x.fillStyle=f;x.fill()};
if(n==1&&id=='title'){P([[461,649],[1081,649],[1058,731],[1040,749],[430,749]],G(649,749,gold));P([[461,649],[1081,649],[1079,655],[459,655]],'#f2d999')}
if(n==2&&id=='title')R(534,1324,977,1406,28,G(1324,1406,['#0d4a2b','#083a20']));}
/* পেছনের লোগো: পুরোনো ছবির বেরিয়ে থাকা কোণাসহ পুরোটা ঢেকে একটি গোল ফ্রেম */
function idcRing(x,a,b,r){const g=x.createLinearGradient(a-r,b-r,a+r,b+r);['#f6dd98','#b98a2c','#f3d486','#a97b22'].forEach((c,i)=>g.addColorStop(i/3,c));
[[r,g],[r-11,'#fff']].forEach(([q,f])=>{x.beginPath();x.arc(a,b,q,0,7);x.fillStyle=f;x.fill()})}
/* নিজস্ব ফন্ট (মাদরাসার বাংলা ও আরবি নাম) — এই ডিভাইসের IndexedDB-তে থাকে */
const IDC_UF={};
const idcDB=(mode,fn)=>new Promise((res,rej)=>{const o=indexedDB.open('ilmora_idc',1);o.onupgradeneeded=()=>o.result.createObjectStore('f');o.onerror=()=>rej(o.error);o.onsuccess=()=>{const t=o.result.transaction('f',mode),q=fn(t.objectStore('f'));t.oncomplete=()=>{o.result.close();res(q.result)};t.onerror=()=>rej(t.error)}});
async function idcUserFont(k){const key=K+':'+k;if(key in IDC_UF)return IDC_UF[key];let fam='';try{const v=await idcDB('readonly',st=>st.get(key));if(v){fam='idc_'+k+'_'+Date.now();document.fonts.add(await new FontFace(fam,v.data).load())}}catch(e){fam=''}return IDC_UF[key]=fam}
/* কার্ডে আলাদা ফন্ট না দিলে অ্যাপের মাদরাসা-নামের ফন্ট */
const idcNmFont=async()=>await idcUserFont('nm')||(window.appNameFont?appNameFont():'');
async function idcFontUp(k,i){const f=i.files[0];if(!f||!atWOk()){i.value='';return}try{const data=await f.arrayBuffer();await new FontFace('idc_test',data.slice(0)).load();await idcDB('readwrite',st=>st.put({data,name:f.name},K+':'+k));delete IDC_UF[K+':'+k];toast('ফন্ট যোগ হয়েছে');render()}catch(e){toast('এই ফাইলটি ফন্ট হিসেবে নেওয়া গেল না')}}
async function idcFontDel(k){if(!atWOk())return;await idcDB('readwrite',st=>st.delete(K+':'+k));delete IDC_UF[K+':'+k];toast('ডিফল্ট ফন্টে ফিরেছে');render()}
const idcFontIn=(k,l)=>`<label>${l} (.ttf / .otf / .woff)<input type="file" accept=".ttf,.otf,.woff,.woff2" onchange="idcFontUp('${k}',this)"></label><button type="button" class="btn s o" style="margin:0 0 8px" onclick="idcFontDel('${k}')">↺ ${l}: ডিফল্ট</button>`;
/* লেখার কালির মাঝখান ঠিক y-তে বসায়, যাতে শেপের দাগে না লাগে */
const idcMid=(x,v,a,y)=>{x.textBaseline='alphabetic';const m=x.measureText(v);x.fillText(v,a,y+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2)};
/* পেছনের নির্দেশনা: ছবিতে থাকা পুরোনো লেখা মুছে নিজের লেখা বসানো */
const IDC_NOTE='এই কার্ডটি ব্যবহারকারী ব্যতিত অন্য কোথাও পাওয়া গেলে অত্র মাদরাসায় পৌঁছে দেওয়ার জন্য বিশেষভাবে অনুরোধ করা হলো।\nজাযাকাল্লাহ।';
const IDC_NB=[{c:[756,1172,1050,330],e:[[195,992,1315,1352]]},{c:[756,1085,940,330],e:[[262,912,1250,1215],[330,1215,1182,1268]]},{c:[765,1070,950,330],e:[[265,885,1295,1252]]},{c:[756,1120,900,310],e:[[322,948,1208,1062],[270,1060,1240,1250],[332,1250,1188,1292]]},{c:[745,1178,910,320],e:[[278,990,1215,1072],[236,1070,1252,1150],[252,1150,1236,1260],[332,1260,1150,1358]]}];
function idcNote(x,n,text,E,pat){const{c:[cx,cy,w,h]}=IDC_NB[n-1];
 let z=Math.round(58*idcS('note',n)),L;const wrap=()=>{x.font='700 '+z+'px '+IDC_F;L=[];text.split('\n').forEach(par=>{let l='';par.split(/\s+/).filter(Boolean).forEach(q=>{const m=l?l+' '+q:q;if(l&&x.measureText(m).width>w){L.push(l);l=q}else l=m});L.push(l)})};
const lone=()=>text.split('\n').some(par=>{if(par.trim().split(/\s+/).length<4)return false;let l='',k=0;for(const q of par.trim().split(/\s+/)){const m=l?l+' '+q:q;if(l&&x.measureText(m).width>w){l=q;k=1}else{l=m;if(k)k++}}return k==1});
 for(wrap();(L.length*z*1.45>h||L.some(l=>x.measureText(l).width>w)||(lone()&&z>40))&&z>20;wrap())z-=2;
x.fillStyle='#161616';x.textAlign='center';x.direction='ltr';E('note',[cx-w/2,cy-L.length*z*.73,w,L.length*z*1.45],()=>{pat('note');if(n==2||n==5){const[X0,Y0,X1,Y1]=n==2?[215,950,1297,1375]:[236,985,1252,1360];const R=(m,f,w)=>{idcPath(x,['r',X0+m,Y0+m,X1-m,Y1-m,18]);if(f){x.fillStyle=f;x.fill()}x.strokeStyle='#c59b3b';x.lineWidth=w;x.stroke()};R(0,'#fffaf0',5);R(16,'',2)}x.fillStyle='#161616';L.forEach((l,i)=>idcMid(x,l,cx,cy+(i-(L.length-1)/2)*z*1.45))})}
function idcUp(d){if(!atWOk())return;S.info=S.info||{};const n=+S.info.idc;if(!n)return toast('আগে একটি ডিজাইন বেছে নিন');const m=Object.assign({},S.info.idcTfD);m[n]=Math.max(-5,Math.min(10,(+m[n]||0)+d));S.info.idcTfD=m;save();idcPreview()}
function idcPath(x,p){const[t,a,b,c,d,e]=p;x.beginPath();
if(t=='o')x.arc(a,b,c,0,7);
else if(t=='r'){x.moveTo(a+e,b);x.arcTo(c,b,c,d,e);x.arcTo(c,d,a,d,e);x.arcTo(a,d,a,b,e);x.arcTo(a,b,c,b,e)}
else{const m=(a+c)/2;x.moveTo(a,d);x.lineTo(a,e);x.bezierCurveTo(a,b+(e-b)*.35,m-(m-a)*.35,b+(e-b)*.3,m,b);x.bezierCurveTo(m+(c-m)*.35,b+(e-b)*.3,c,b+(e-b)*.35,c,e);x.lineTo(c,d)}
x.closePath()}
/* প্রতিটি অংশের নিজস্ব সরানো (x,y) ও সাইজ (s); bx=[বাম,উপর,চওড়া,উচ্চতা] */
function idcEl(x,hits,n,id,bx,draw){const o=(((S.info||{}).idcPos||{})[n]||{})[id]||{},s=o.s||1,dx=o.x||0,dy=o.y||0,cx=bx[0]+bx[2]/2,cy=bx[1]+bx[3]/2;
x.save();x.translate(cx+dx,cy+dy);x.scale(s,s);x.translate(-cx,-cy);draw();x.restore();
hits[id]=[cx+dx-bx[2]*s/2,cy+dy-bx[3]*s/2,bx[2]*s,bx[3]*s]}
/* side: 'f' সামনে, 'b' পেছনে */
async function idcDraw(n,side,s){const d=IDC[n-1][side],bg=await idcImg('designs/idc/'+side+n+'.jpg');if(!bg)throw new Error('ডিজাইন লোড হয়নি');
const c=document.createElement('canvas'),W=1276,k=W/bg.width;c.width=W;c.height=Math.round(bg.height*k);
await idcFonts();await document.fonts.load('700 40px "Hind Siliguri"','শিক্ষা').catch(()=>{});
const x=c.getContext('2d');x.scale(k,k);x.drawImage(bg,0,0);
const hits={},E=(id,bx,f)=>idcEl(x,hits,n,side+'_'+id,bx,f);c.hits=hits;c.bw=bg.width;
const pk=side+n,PB=IDC_P[pk]||{},PI={};await Promise.all(Object.keys(PB).map(async i=>{PI[i]=await idcImg('designs/idc/p/'+pk+'_'+i+'.png');if(!PI[i])throw new Error('ডিজাইনের অংশ লোড হয়নি, ইন্টারনেট চালু করে আবার চেষ্টা করুন')}));
 const pat=i=>{if(PI[i])x.drawImage(PI[i],PB[i][0],PB[i][1])};
 const logo=await idcImg((S.info||{}).logo);
const drawLogo=(id,a,b,r,ring)=>E(id,PB[id]?[PB[id][0],PB[id][1],PB[id][2]-PB[id][0],PB[id][3]-PB[id][1]]:[a-r-12,b-r-12,r*2+24,r*2+24],()=>{pat(id);if(side=='b'){const R=r+38;idcRing(x,a,b+8,R);b+=8;r=R-24}else if(ring)idcRing(x,a,b,r+12);x.beginPath();x.arc(a,b,r,0,7);x.fillStyle='#fff';x.fill();x.save();x.clip();
 if(logo){const q=Math.min(r*1.66/logo.width,r*1.66/logo.height),w=logo.width*q,h=logo.height*q;x.drawImage(logo,a-w/2,b-h/2,w,h)}else{x.font=Math.round(r)+'px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#000';x.fillText('🕌',a,b)}x.restore()});
 d.logo.forEach(([a,b,r])=>drawLogo('logo',a,b,r,!PB.logo));if(pk=='f2')drawLogo('logo2',756,2150,62,true);
 if(side=='f'){const im=await idcImg(s.photo),p=d.photo,o=p[0]=='o',L=o?p[1]-p[3]:p[1],T=o?p[2]-p[3]:p[2],w=o?p[3]*2:p[3]-p[1],h=o?p[3]*2:p[4]-p[2];
E('photo',[L,T,w,h],()=>{pat('photo');x.save();idcPath(x,p);x.clip();x.fillStyle='#e8eef0';x.fillRect(L,T,w,h);
if(im){const q=Math.max(w/im.width,h/im.height);x.drawImage(im,L+(w-im.width*q)/2,T+(h-im.height*q)*.3,im.width*q,im.height*q)}x.restore()})}
const D=idcData(s),uf={nm:await idcNmFont(),ar:await idcUserFont('ar')};
if(side=='b')idcNote(x,n,String((S.info||{}).idcNote||'').trim()||IDC_NOTE,E,pat);
if(side=='f'){const[a,b,w,z0,col]=d.bn;let z=Math.round(z0*1.2*idcS('bn',n));const t=idcTitleOf(s),f=()=>x.font='700 '+z+'px '+IDC_F;f();while(x.measureText(t).width>w&&z>20){z-=2;f()}x.textAlign='center';x.fillStyle=col;const m=x.measureText(t).width;E('title',[a-m/2,b-z*.7,m,z*1.4],()=>{const c=x.fillStyle;pat('title');idcShape(x,n,'title');x.fillStyle=c;idcMid(x,t,a,b)})}
d.t.forEach(([key,a,b,w,h,size,col])=>{if(key=='tf')b-=10*(+((S.info||{}).idcTfD||{})[n]||0);const v=String(D[key]||'');if(!v)return;const left=false;
const isAd=key=='ad'||key=='adph',fam=(uf[key]?"'"+uf[key]+"',":'')+(key=='ar'?"'Amiri','Noto Naskh Arabic',serif":IDC_F);
let z=Math.round(size*1.2*idcS(isAd?'ad':key,n)),L=[v];const f=()=>x.font=(key=='ar'?'':'700 ')+z+'px '+fam,wide=()=>Math.max(...L.map(t=>x.measureText(t).width));f();
 if(isAd)L=[v.replace(/\s*\n\s*/g,' ')];
 while(wide()>w&&z>16){z-=1;f()}
x.direction=key=='ar'?'rtl':'ltr';x.textAlign=left?'left':'center';x.fillStyle=col;const mw=wide();E(key,[a-mw/2,b-z*.7,mw,z*1.4],()=>{if(side=='f'&&(key=='sn'||key=='ad')){pat(key);if(key=='sn')idcShape(x,n,key);x.fillStyle=col}idcMid(x,v,a,b)})});
 
if(side=='f'){const r=d.r,ff=z=>'700 '+z+'px '+IDC_F;x.font=ff(100);const z=Math.round(r.ref/x.measureText('শিক্ষাবর্ষ').width*100*idcS('inf',n));
x.font=ff(z);x.fillStyle='#111';x.direction='ltr';x.textAlign='left';x.textBaseline='alphabetic';
(s._te?[['পদবি','cl'],['শিক্ষাবর্ষ','yr'],['পিতা','fa']]:[['শিক্ষাবর্ষ','yr'],['পিতা','fa'],['শ্রেণি','cl']]).concat([['ব্লাড গ্রুপ','bg'],['আইডি নং','id'],['মোবাইল','mo']]).forEach(([l,key],i)=>{const y=r.ys[i]+z*.32,val=String(D[key]||'');E('r_'+key,[r.lx,r.ys[i]-z*.6,r.vx-r.lx+Math.max(60,Math.min(r.vw,x.measureText(val).width)),z*1.2],()=>{if(n==2){x.fillStyle=i%2?'#f1f5ef':'#dbe8dd';x.fillRect(307,r.ys[i]-44,900,88)}if(n==4||n==5){x.fillStyle='#d9bd7a';for(let X=r.vx-10;X<1232;X+=10)x.fillRect(X,r.ys[i]+48,5,2)}const q=PB['r_'+key];if(q){x.save();x.translate(0,r.ys[i]-(q[1]+q[3])/2);pat('r_'+key);x.restore()}x.fillStyle='#111';x.fillText(l,r.lx,y,r.cx-r.lx-14);x.fillText(':',r.cx-7,y);{let v=z;while(x.measureText(val).width>r.vw&&v>24)x.font=ff(--v);x.fillText(val,r.vx,y,r.vw);x.font=ff(z)}})})}
if(side=='b'){const[a,b,w,h,q]=d.qr,rr=(X,Y,W,H,R)=>{idcPath(x,['r',X,Y,X+W,Y+H,R])};E('qr',[a,b,w,h],()=>{pat('qr');if(n==3){[[26,'#d4ab55'],[18,'#0d4a2b'],[8,'#d4ab55']].forEach(([p,c])=>{x.fillStyle=c;rr(a-p,b-p,w+2*p,h+2*p,50+p);x.fill()})}x.fillStyle='#fff';rr(a,b,w,h,[40,47,42,19,18][n-1]);x.fill();
const m=window.QRMake&&QRMake('MA:'+(s._te?'t':'s')+':'+s.id);if(!m)throw new Error('QR তৈরি হয়নি');
const v=q-24,u=v/m.length,ox=a+(w-v)/2,oy=b+(h-v)/2;x.save();rr(ox,oy,v,v,u*1.6);x.clip();x.fillStyle='#000';m.forEach((row,j)=>row.forEach((on,i)=>{if(on)x.fillRect(ox+i*u,oy+j*u,u+.4,u+.4)}));x.restore()});
const[gx,gy,gw,gh,gc,ly]=d.sg,sg=await idcSig((S.info||{}).idcSign,gc=='#ffffff');
E('sg',[gx-gw/2,gy-gh,gw,gh+(ly?ly-gy+35:0)],()=>{if(sg){const q=Math.min(gw/sg.width,gh/sg.height)*idcS('sg',n),sw=sg.width*q,sh=sg.height*q;x.drawImage(sg,gx-sw/2,gy-sh-2,sw,sh)}
if(ly){x.fillStyle=gc;x.fillRect(gx-200,gy,400,3);x.font='700 52px '+IDC_F;x.textAlign='center';x.textBaseline='middle';x.direction='ltr';x.fillText('মুহতামিমের স্বাক্ষর',gx,ly)}})}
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
const th=$('#idct'+n+side);if(th){th.innerHTML='';th.append(small(c,'width:100%;display:block'))}}}}
let idcSel='',idcRun2=0;
const idcNames={logo:'লোগো',logo2:'নিচের লোগো',photo:'ছবি',title:'কার্ডের শিরোনাম',nm:'মাদরাসার নাম',ar:'আরবি নাম',ad:'ঠিকানা',adph:'ঠিকানা ও মোবাইল',ph:'মোবাইল (উপরের)',sn:'নাম',tf:'সামনের স্লোগান',tb:'পেছনের স্লোগান',note:'নির্দেশনা',qr:'QR কোড',sg:'স্বাক্ষর',r_yr:'শিক্ষাবর্ষ',r_fa:'পিতা',r_cl:'শ্রেণি/পদবি',r_bg:'ব্লাড গ্রুপ',r_id:'আইডি নং',r_mo:'মোবাইল'};
async function idcBig(){const run=++idcRun2,n=+(S.info||{}).idc;if(!n)return;for(const side of['f','b']){const c=await idcDraw(n,side,idcSample()),q=$('#idcp'+side);if(run!=idcRun2||!q)return;
const t=document.createElement('canvas'),k=840/c.width;t.width=840;t.height=Math.round(c.height*k);const g=t.getContext('2d');g.drawImage(c,0,0,t.width,t.height);
const h=c.hits[idcSel];if(h){const m=840/c.bw;g.strokeStyle='#ff1744';g.lineWidth=4;g.setLineDash([12,8]);g.strokeRect(h[0]*m-4,h[1]*m-4,h[2]*m+8,h[3]*m+8)}
t.style.cssText='width:100%;display:block;border-radius:8px;cursor:pointer';t.onclick=e=>{const b=t.getBoundingClientRect(),px=(e.clientX-b.left)/b.width*c.bw,py=(e.clientY-b.top)/b.height*(t.height/840*c.bw),p=14;
const found=Object.entries(c.hits).filter(([,[X,Y,W,H]])=>px>=X-p&&px<=X+W+p&&py>=Y-p&&py<=Y+H+p).sort((u,v)=>u[1][2]*u[1][3]-v[1][2]*v[1][3])[0];idcSel=found?found[0]:'';idcBar();idcBig()};
q.innerHTML='';q.append(t)}}
function idcMove(mx,my,ms){if(!atWOk()||!idcSel)return;const n=+S.info.idc,P=Object.assign({},S.info.idcPos),m=Object.assign({},P[n]),o=Object.assign({x:0,y:0,s:1},m[idcSel]);
o.x+=mx*8;o.y+=my*8;o.s=Math.min(2.5,Math.max(.4,+(o.s+ms*.05).toFixed(2)));m[idcSel]=o;P[n]=m;S.info.idcPos=P;save();idcBig()}
function idcReset(all){if(!atWOk())return;const n=+(S.info||{}).idc;if(!n||(all&&!confirm('এই ডিজাইনের সব অংশ আগের জায়গায় ফিরবে?')))return;const P=Object.assign({},S.info.idcPos),m=all?{}:Object.assign({},P[n]);delete m[idcSel];P[n]=m;S.info.idcPos=P;save();idcBig()}
function idcBar(){let e=document.getElementById('idcbar');if(!idcSel){e&&e.remove();return}
if(!e){e=document.createElement('div');e.id='idcbar';document.body.append(e);const w=setInterval(()=>{if(!document.getElementById('idcpf')){idcSel='';e.remove()}if(!e.isConnected)clearInterval(w)},400)}
e.style.cssText='position:fixed;left:8px;right:8px;bottom:calc(100px + env(safe-area-inset-bottom,0px));z-index:9999;background:#fff;color:#111;border:2px solid #c59b3b;border-radius:16px;padding:8px;box-shadow:0 6px 24px #0006';
const B=(l,f,a)=>`<button type="button" aria-label="${a}" style="flex:1;height:44px;border:1px solid #bbb;border-radius:10px;background:#f4f4f4;color:#111;font-size:20px" onclick="${f}">${l}</button>`,row=h=>`<div style="display:flex;gap:6px;margin-top:6px">${h}</div>`,id=idcSel.slice(2);
e.innerHTML=`<b>${idcNames[id]||id}</b>`+row(B('−','idcMove(0,0,-1)','ছোট')+B('+','idcMove(0,0,1)','বড়')+B('↺','idcReset()','আগের মতো')+B('✓',"idcSel='';idcBar();idcBig()",'শেষ'))+row(B('←','idcMove(-1,0,0)','বামে')+B('↑','idcMove(0,-1,0)','উপরে')+B('↓','idcMove(0,1,0)','নিচে')+B('→','idcMove(1,0,0)','ডানে'))}
AT.id=()=>{const I=S.info||{},cls=CL(),te=idcW=='t';setTimeout(()=>{idcBar();idcBig()});if(idcC!='*'&&!cls.includes(idcC))idcC=cls[0]||'*';setTimeout(idcPreview);
const tab=(k,l)=>`<button type="button" class="btn s ${idcW==k?'':'o'}" style="flex:1;margin:0" onclick="idcW='${k}';render()">${l}</button>`;
return atHd('🪪 আইডি কার্ড')+`<div class="card" style="display:flex;gap:8px">${tab('s','শিক্ষার্থী আইডি কার্ড')}${tab('t','শিক্ষক আইডি কার্ড')}</div>
<div class="card"><b>১. ডিজাইন বেছে নিন</b>${[1,2,3,4,5].map(n=>`<div onclick="idcSet('idc',${n})" style="display:flex;gap:6px;padding:6px;margin-top:8px;border-radius:10px;cursor:pointer;border:3px solid ${I.idc==n?'var(--g)':'transparent'}"><div id="idct${n}f" style="width:50%;aspect-ratio:.628">…</div><div id="idct${n}b" style="width:50%;aspect-ratio:.628">…</div></div>`).join('')}</div>
<div class="card"><b>২. কার্ড সাজান</b><p class="em">${I.idc?'যে অংশ বদলাতে চান, কার্ডের ওপর সেটিতে ট্যাপ করুন। পরিবর্তন শুধু ডিজাইন '+bn(I.idc)+'-এ হবে।':'আগে একটি ডিজাইন বেছে নিন'}</p><div style="max-width:420px;margin:8px auto"><div id="idcpf"></div><div id="idcpb" style="margin-top:10px"></div></div><button type="button" class="btn s o" onclick="idcReset(1)">↺ সব অংশ আগের মতো করুন</button>
<label>কার্ডের শিরোনাম (ইচ্ছামতো লিখুন)<input value="${esc(idcTitle(te))}" onchange="idcSet('${te?'idcTt':'idcTs'}',this.value.trim())"></label>${te?`<label>কর্মচারীদের কার্ডের শিরোনাম<input value="${esc((I.idcTk||'').trim()||'আইডি কার্ড')}" onchange="idcSet('idcTk',this.value.trim())"></label>`:''}
<label>পেছনের নির্দেশনার লেখা<textarea rows="5" onchange="idcSet('idcNote',this.value)">${esc(String(I.idcNote||'').trim()||IDC_NOTE)}</textarea></label>
${idcFontIn('nm','মাদরাসার বাংলা নামের ফন্ট')}${idcFontIn('ar','আরবি নামের ফন্ট')}
<label>মুহতামিমের স্বাক্ষর (সাদা কাগজে গাঢ় কালিতে সই করে ছবি দিন)<input type="file" accept="image/*" onchange="idcSigUp(this)"></label>
${I.idcSign?`<div style="display:flex;align-items:center;gap:10px;margin:8px 0"><img src="${esc(I.idcSign)}" alt="স্বাক্ষর" style="max-height:56px;max-width:60%;background:#fff;border-radius:6px"><button type="button" class="btn s o" style="margin:0" onclick="idcSigDel()">✕ মুছুন</button></div>`:''}
<label>সামনের স্লোগান<input value="${esc(idcData({}).tf)}" onchange="idcSet('idcTf',this.value)"></label><label>পেছনের স্লোগান<input value="${esc(idcData({}).tb)}" onchange="idcSet('idcTb',this.value)"></label></div>
<div class="card"><b>৩. ডাউনলোড করুন</b>${te?'':`<label>শ্রেণি<select onchange="idcC=this.value;render()"><option value="*" ${idcC=='*'?'selected':''}>সকল শ্রেণি</option>${cls.map(c=>`<option ${idcC==c?'selected':''}>${esc(c)}</option>`).join('')}</select></label>`}
<label>পাতার ধরন<select onchange="idcL=this.value"><option value="a4" ${idcL=='a4'?'selected':''}>A4 — প্রতি পাতায় ৯টি</option><option value="one" ${idcL=='one'?'selected':''}>প্রতি পাতায় ১টি</option></select></label>
<label>শিক্ষাবর্ষ<input value="${esc(I.idcYear||I.year||'')}" onchange="idcSet('idcYear',this.value)"></label>
<button class="btn" onclick="idcDownload()">⬇ ${te?'শিক্ষক':'শিক্ষার্থী'} আইডি কার্ড ডাউনলোড (PDF) — ${bn(idcList().length)} জন</button><p id="idcst" class="em"></p></div>`};
