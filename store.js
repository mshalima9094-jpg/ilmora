/* localStorage-এর জায়গা (প্রায় ৫MB) ভরে গেলে সেই ডেটা নিজে থেকেই বড় স্টোরেজে (IndexedDB) রাখে */
(function(){
const P=Storage.prototype,G=P.getItem,S=P.setItem,R=P.removeItem,M=Object.create(null),MK='il-idb';
const keys=()=>{try{return JSON.parse(G.call(localStorage,MK)||'[]')}catch(e){return[]}};
const op=(mode,fn)=>new Promise((res,rej)=>{const o=indexedDB.open('ilm-store',1);o.onupgradeneeded=()=>o.result.createObjectStore('kv');o.onerror=()=>rej(o.error);
o.onsuccess=()=>{const db=o.result,t=db.transaction('kv',mode),r=fn(t.objectStore('kv'));t.oncomplete=()=>{db.close();res(r.result)};t.onabort=t.onerror=()=>{db.close();rej(t.error)}}});
let warned=0;
/* একই ব্রাউজারের অন্য ট্যাবেও যেন নতুন ডেটা পৌঁছায় */
const bc=window.BroadcastChannel?new BroadcastChannel('ilm-store'):null;if(bc)bc.onmessage=e=>{const[k,v]=e.data;if(v===null)delete M[k];else M[k]=v};
const put=(k,v)=>op('readwrite',s=>s.put(v,k)).then(()=>{const l=keys();if(!l.includes(k)){R.call(localStorage,k);l.push(k);S.call(localStorage,MK,JSON.stringify(l))}})
.catch(()=>{if(!warned&&window.toast){warned=1;toast('ফোনের মেমরি প্রায় শেষ, কিছু ফাইল মুছে জায়গা খালি করুন',1)}});
P.getItem=function(k){return this===localStorage&&k in M?M[k]:G.call(this,k)};
P.setItem=function(k,v){if(this!==localStorage)return S.call(this,k,v);v=String(v);if(!(k in M)){try{return S.call(this,k,v)}catch(e){}}M[k]=v;if(bc)bc.postMessage([k,v]);put(k,v)};
P.removeItem=function(k){if(this===localStorage&&k in M){delete M[k];if(bc)bc.postMessage([k,null]);op('readwrite',s=>s.delete(k)).catch(()=>0);try{S.call(this,MK,JSON.stringify(keys().filter(x=>x!==k)))}catch(e){}}R.call(this,k)};
/* অ্যাপ চালুর আগে বড় স্টোরেজের ডেটা তুলে আনা; না পারলে চালু হবে না (খালি ডেটা সিঙ্ক হওয়া ঠেকাতে) */
window.ILReady=keys().length?Promise.all(keys().map(k=>op('readonly',s=>s.get(k)).then(v=>{if(typeof v=='string')M[k]=v}))):null;
})();
