/* Morning to Night: loading and saving edits (store.js). The game and the edit page both use this.
   Reading is open to anyone. Saving needs the Editor PIN, the same one as the rest of Staff Training. */
window.DAYSTORE=(function(){
"use strict";
const API="https://script.google.com/macros/s/AKfycbwV3zygeFlEQ8-wmbO-m1EWiYX3uxbj5nOVFd6Sperlqf635dt68m2AvJhkKLx1ERMK/exec",PRE="_stday:",LS="stt-day-doc-",PIN="stt-pe-pin",VS=["teacher","student"];
const get=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
/* one shape for everything: pick and ask scenes both keep their choices in ch, and the quick fixes travel with the day */
const start=v=>{const d=JSON.parse(JSON.stringify(window.DAYS[v]));d.fix=JSON.parse(JSON.stringify(window.FIXES[v]));d.scenes.forEach(s=>{if(s.th){s.ch=s.th.map(t=>Object.assign({t:t[0],lab:t[1]},t[2]));delete s.th}if(s.c){s.ch=s.c.map(c=>Object.assign({lab:c[0]},c[1]));delete s.c}});return more(v,d)};
/* add the tips and resources, once. A day saved before they existed gets them too, wherever there's nothing yet */
function more(v,d){if(!d.mv)tipsIn(v,d);if(d.mv<2){d.mv=2;window.DAYABOUT(v,d)}if(d.mv<3)quiet(v,d);if(d.mv<4){d.mv=4;window.DAYGEAR(v,d)}return d}
/* times when the building is quiet */
function quiet(v,d){if(v==="teacher")["setup","email","after"].forEach(id=>{const s=d.scenes.find(s=>s.id===id);if(s&&!s.snd)s.snd="hum"})}
function tipsIn(v,d){d.mv=1;const M=window.DAYMORE[v],put=(o,x)=>{if(!x||o.tip||(o.src||[]).length)return;if(x.tip)o.tip=x.tip;if(x.src.length)o.src=JSON.parse(JSON.stringify(x.src))};d.scenes.forEach(s=>{if(s.kind==="then")put(s,M[s.id]);(s.ch||[]).forEach(c=>put(c,M[s.id+"."+c.k]))});const F=window.DAYMORE.fix[v];for(const k in F){const [i,w,j]=k.split("."),f=d.fix[i]&&d.fix[i][w][j];if(f)put(f,F[k])}return d}
const docs={},dirty={};let timer,busy=0,onState=()=>{},state="";
const say=s=>{state=s;onState(s)},pin=()=>get(PIN,"");
VS.forEach(v=>{const c=get(LS+v,null);if(c&&c.d)docs[v]=more(v,c.d);if(c&&c.dirty)dirty[v]=1});
const doc=v=>docs[v]||(docs[v]=start(v)),keep=v=>put(LS+v,{d:docs[v],dirty:dirty[v]?1:0});
const post=async b=>(await fetch(API,{method:"POST",body:JSON.stringify(Object.assign({key:pin()},b))})).json();
/* a day too long for one cell is squeezed first. {"z":...} is a squeezed day */
const b64=u=>{let s="";for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)};
async function squeeze(s){if(s.length<46000||!window.CompressionStream)return s;const b=await new Response(new Blob([s]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer();return JSON.stringify({z:b64(new Uint8Array(b))})}
async function open(d){if(!d||!d.z)return d;const u=Uint8Array.from(atob(d.z),c=>c.charCodeAt(0));return JSON.parse(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream("gzip"))).text())}
async function load(){try{const j=await (await fetch(API+"?action=all&t="+Date.now())).json();if(!j.ok)throw 0;const got={};for(const v of VS)got[v]=await open(j.pages[PRE+v]);VS.forEach(v=>{if(dirty[v])return;const d=got[v];if(d&&d.scenes){docs[v]=more(v,d);keep(v)}else if(docs[v]){delete docs[v];localStorage.removeItem(LS+v)}});if(pin()&&(dirty.teacher||dirty.student))push();return true}catch(e){return false}}
function save(v){dirty[v]=1;if(!keep(v))say("This device is out of room to keep edits.");else say("Saving…");clearTimeout(timer);timer=setTimeout(push,900)}
async function push(){if(busy)return;busy=1;let bad="";for(const v of VS){if(!dirty[v])continue;const plain=dirty[v]==="reset"?"":JSON.stringify(docs[v]),data=await squeeze(plain);if(data.length>49000){bad="This day is too long for the sheet. Take out a scene or shorten some words.";continue}
  try{const j=await post({action:"savePage",page:PRE+v,data});if(j.ok){if((dirty[v]==="reset"?"":JSON.stringify(docs[v]))===plain){delete dirty[v];keep(v)}}else{bad=j.error==="PIN"?"The Editor PIN changed. Tap here to type it.":"The sheet said: "+(j.error||"error");if(j.error==="PIN")put(PIN,"")}}catch(e){bad="Saved on this device. Trying the sheet again soon.";clearTimeout(timer);timer=setTimeout(push,12000)}}
 busy=0;if(bad)say(bad);else if(dirty.teacher||dirty.student)push();else say("Saved")}
async function check(p){const j=await post({action:"check",key:p});if(j.ok)put(PIN,p);return !!j.ok}
addEventListener("pagehide",()=>{VS.forEach(v=>{if(dirty[v]&&pin()&&dirty[v]!=="reset"){const s=JSON.stringify(docs[v]),b=JSON.stringify({key:pin(),action:"savePage",page:PRE+v,data:s});if(s.length<49000&&b.length<60000)try{fetch(API,{method:"POST",keepalive:true,body:b})}catch(e){}}})});
return {squeeze,open,doc,set:(v,d)=>{docs[v]=d;save(v)},save,load,push,check,pin,start,changed:v=>JSON.stringify(doc(v))!==JSON.stringify(start(v)),get state(){return state},set onState(f){onState=f}};
})();
