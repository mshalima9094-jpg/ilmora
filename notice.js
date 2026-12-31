/* অফলাইন (দেয়ালে টানানোর) A4 নোটিশ */
(function(){
const W=1654,H=2339,F="'SolaimanLipi','Noto Sans Bengali',sans-serif";
const N={bn:'মাদরাসার নাম (বাংলা)',en:'ইংরেজি নাম',ar:'আরবি নাম',logo:'লোগো',ad:'ঠিকানা ও মোবাইল',ref:'সূত্র',date:'তারিখ',title:'শিরোনাম',body:'মূল লেখা',sign:'স্বাক্ষর অংশ',slogan:'স্লোগান'};
/* x,y = অবস্থান; s = অক্ষরের মাপ; w = সর্বোচ্চ চওড়া */
const D={bn:[827,125,100,1220],en:[460,222,36,560],ar:[1198,224,46,420],logo:[827,235,170,170],ad:[827,382,40,1400],ref:[100,490,34,500],date:[1240,490,34,320],title:[827,690,90,1300],body:[140,850,45,1374],sign:[1310,1890,45,500],slogan:[827,2268,38,1500]};
let L,T,plain=0,slo=1,el='body',cv,logo=null,boxes={},tm;
const I=()=>S.info||(S.info={});
const auto={bn:()=>S.inst||'',en:()=>'',ar:()=>I().ar||'',ad:()=>[I().addr,I().ph&&'মোবাঃ '+I().ph].filter(Boolean).join(' । '),slogan:()=>'শুধু শিক্ষাই নয়, সুশিক্ষাই জাতির মেরুদণ্ড',ref:()=>'সূত্র:',date:()=>'তারিখঃ '+dt(today()),title:()=>'বিশেষ ঘোষণা',body:()=>'এতদ্বারা অত্র মাদরাসার সকল ছাত্র-ছাত্রী ও সম্মানিত অভিভাবকদের অবগতির জন্য জানানো যাচ্ছে যে, ',sign:()=>'আদেশক্রমে\nমাদরাসা কর্তৃপক্ষ'};
const txt=k=>T[k]!=null?T[k]:auto[k]?auto[k]():'';
function wrap(x,t,w){const o=[];t.split('\n').forEach(p=>{let l='';p.split(' ').forEach(a=>{const n=l?l+' '+a:a;if(l&&x.measureText(n).width>w){o.push(l);l=a}else l=n});o.push(l)});return o}
function draw(c,sel){const x=c.getContext('2d');boxes={};x.fillStyle='#fff';x.fillRect(0,0,W,H);
let g=x.createLinearGradient(0,0,W,0);g.addColorStop(0,'#f4f8cf');g.addColorStop(.4,'#fff');g.addColorStop(1,'#d3efc0');x.fillStyle=g;if(!plain)x.fillRect(0,0,W,415);
x.fillStyle='#111';x.fillRect(0,418,W,5);x.fillRect(0,429,W,5);x.fillStyle='#053d0a';if(slo)x.fillRect(0,2235,W,68);
if(logo){x.globalAlpha=.09;const k=850/Math.max(logo.width,logo.height);x.drawImage(logo,(W-logo.width*k)/2,(H-logo.height*k)/2,logo.width*k,logo.height*k);x.globalAlpha=1}
for(const k in D){const[a,b,s,w]=L[k];let box;
if(k=='logo'){if(!logo)continue;const f=s/Math.max(logo.width,logo.height),lw=logo.width*f,lh=logo.height*f;x.drawImage(logo,a-lw/2,b-lh/2,lw,lh);box=[a-lw/2,b-lh/2,lw,lh]}
else{const t=k=='slogan'&&!slo?'':txt(k);if(!t)continue;const bold=/^(bn|en|title)$/.test(k),left=/^(ref|date|body)$/.test(k);
x.fillStyle=k=='bn'?'#065a12':k=='slogan'?'#fff':/^(en|ar)$/.test(k)?'#14305a':'#111';x.textBaseline='middle';x.textAlign=left?'left':'center';x.direction=k=='ar'?'rtl':'ltr';
let z=s,ls;for(;;){x.font=(bold?'700 ':'400 ')+z+'px '+F;ls=k=='body'||k=='sign'?wrap(x,t,w):/^(en|ar)$/.test(k)&&x.measureText(t).width>w?wrap(x,t,w):t.split('\n');if(k!='body'||z<=24||b+ls.length*z*1.55<L.sign[1]-40)break;z-=2}
let mw=0;ls.forEach((l,i)=>{x.fillText(l,a,b+i*z*1.5,w);mw=Math.max(mw,Math.min(w,x.measureText(l).width))});box=[left?a:a-mw/2,b-z*.7,mw,(ls.length-1)*z*1.5+z*1.4]}
boxes[k]=box}
x.direction='ltr';if(sel&&boxes[el]){x.strokeStyle='#e11d48';x.lineWidth=4;x.setLineDash([14,10]);x.strokeRect(...boxes[el]);x.setLineDash([])}}
const redraw=()=>draw(cv,1);
const keep=()=>{clearTimeout(tm);tm=setTimeout(()=>{if(canW()){I().opn={L,T,plain,slo};save()}},700)};
function panel(){const q=i=>document.getElementById(i),v=L[el];q('opk').value=el;q('ops').value=v[2];q('opw').value=v[3];
q('opt').value=el=='logo'?'':txt(el);q('opt').hidden=el=='logo';redraw()}
window.opSet=(i,v)=>{const p=L[el];if(i=='t')T[el]=v;else p[i]=+v;redraw();keep()};
window.opPlain=v=>{plain=v?1:0;redraw();keep()};
window.opSlo=v=>{slo=v?1:0;redraw();keep()};
window.opPick=k=>{el=k;panel()};
window.opMove=(dx,dy)=>{L[el][0]+=dx;L[el][1]+=dy;redraw();keep()};
window.opReset=()=>{if(!confirm('সব লেখা ও অবস্থান আগের মতো করবেন?'))return;L=JSON.parse(JSON.stringify(D));T={};panel();keep()};
window.opOut=async pdf=>{try{const c=document.createElement('canvas');c.width=W;c.height=H;draw(c,0);
if(pdf)await repSave(pdfFn('notice'),mkPdf([{d:await jpgB(c),w:W,h:H,pw:595.28,ph:841.89}]));
else await repSave('notice-'+today()+'.png',await new Promise(r=>c.toBlob(r,'image/png')));redraw()}catch(e){toast('তৈরি হয়নি: '+e.message,1)}};
window.opNotice=async()=>{const s=I().opn||{};L=Object.assign(JSON.parse(JSON.stringify(D)),JSON.parse(JSON.stringify(s.L||{})));T=Object.assign({},s.T);plain=s.plain?1:0;slo=s.slo===0?0:1;el='body';
const o=document.createElement('div');o.className='md';
o.innerHTML=`<div class="tb"><b style="font-size:18px">অফলাইন নোটিশ (A4)</b><button class="btn s o" onclick="this.closest('.md').remove()">✕ বন্ধ</button></div>
<div style="max-width:560px;margin:auto"><canvas width="${W}" height="${H}" style="width:100%;border:1px solid #9ca3af;background:#fff"></canvas>
<div class="card"><small>যেকোনো অংশে চেপে ধরে টেনে সরান, অথবা নিচ থেকে বেছে নিন।</small><label style="display:flex;gap:8px;align-items:center;margin:8px 0"><input type="checkbox" id="opp" style="width:22px;height:22px;flex:none" onchange="opPlain(this.checked)"> সাদা পাতা (রং ছাড়া, জলছাপ লোগো থাকবে)</label><label style="display:flex;gap:8px;align-items:center;margin:8px 0"><input type="checkbox" id="opsl" style="width:22px;height:22px;flex:none" onchange="opSlo(this.checked)"> নিচের স্লোগান দেখান</label><label>কোন অংশ<select id="opk" onchange="opPick(this.value)">${Object.keys(N).map(k=>`<option value="${k}">${N[k]}</option>`).join('')}</select></label>
<label>লেখা<textarea id="opt" rows="4" oninput="opSet('t',this.value)"></textarea></label>
<label>ছোট / বড়<input id="ops" type="range" min="20" max="360" oninput="opSet(2,this.value)"></label><label>চওড়া (পাশে কমানো)<input id="opw" type="range" min="100" max="1550" oninput="opSet(3,this.value)"></label>
<div style="display:flex;gap:6px;flex-wrap:wrap">${[['⬅',-8,0],['➡',8,0],['⬆',0,-8],['⬇',0,8]].map(b=>`<button class="btn s o" onclick="opMove(${b[1]},${b[2]})">${b[0]}</button>`).join('')}<button class="btn s o" onclick="opReset()">↺ রিসেট</button></div></div>
<button class="btn" onclick="opOut(1)">⬇ A4 PDF</button> <button class="btn o" onclick="opOut(0)">🖼 ছবি সেভ</button></div>`;
document.body.appendChild(o);o.querySelector('#opp').checked=!!plain;o.querySelector('#opsl').checked=!!slo;cv=o.querySelector('canvas');await pdfLib();
logo=null;if(I().logo)logo=await new Promise(r=>{const m=new Image;m.onload=()=>r(m);m.onerror=()=>r(null);m.src=I().logo});panel();
let d=null;const pt=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]};
/* কোনো অংশে আঙুল রাখলে টানা যাবে, ফাঁকা জায়গায় রাখলে পাতা স্ক্রল হবে */
cv.addEventListener('touchstart',e=>{const[x,y]=pt(e.touches[0]);if(Object.values(boxes).some(([a,b,w,h])=>x>=a-15&&x<=a+w+15&&y>=b-15&&y<=b+h+15))e.preventDefault()},{passive:false});
cv.onpointerdown=e=>{const[x,y]=pt(e),k=Object.keys(boxes).reverse().find(k=>{const[a,b,w,h]=boxes[k];return x>=a-15&&x<=a+w+15&&y>=b-15&&y<=b+h+15});if(!k)return;el=k;d=[x-L[k][0],y-L[k][1]];cv.setPointerCapture(e.pointerId);panel()};
cv.onpointermove=e=>{if(!d)return;const[x,y]=pt(e);L[el][0]=Math.round(x-d[0]);L[el][1]=Math.round(y-d[1]);redraw()};
cv.onpointerup=cv.onpointercancel=()=>{if(d){d=null;keep()}}};
})();
