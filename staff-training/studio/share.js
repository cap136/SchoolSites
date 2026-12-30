/* Sharing answers for training data (share.js). Nothing is saved until someone picks a username and says yes.
   Used by the Baseline Data page, practice quizzes, live games on phones and Training Quizzes. No other file needed.
   One device remembers its username and a private key; the key is what lets that device delete its own answers. */
window.SHARE=(function(){
"use strict";
const LK="stt-data",esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const rnd=n=>{const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]%n};
const id=n=>{const c="abcdefghjkmnpqrstuvwxyz23456789";let s="";for(let i=0;i<n;i++)s+=c[rnd(c.length)];return s};
const A="blue,green,amber,silver,quiet,brave,sunny,misty,lucky,mellow,swift,cozy,golden,coral,violet,gentle,bright,calm,rusty,snowy".split(","),B="otter,heron,maple,fox,river,owl,cedar,robin,comet,badger,willow,finch,pebble,moose,clover,harbor,lark,acorn,panda,meadow".split(",");
const idea=()=>`${A[rnd(A.length)]}-${B[rnd(B.length)]}-${10+rnd(90)}`;
let mem=null;
const me=()=>{try{return JSON.parse(localStorage.getItem(LK))||mem||{}}catch(e){return mem||{}}};
const keep=u=>{const m=Object.assign({k:id(20)},me());m.u=u;m.yes=1;mem=m;try{localStorage.setItem(LK,JSON.stringify(m))}catch(e){}return m};
const forgetLocal=()=>{mem=null;try{localStorage.removeItem(LK)}catch(e){}};
/* the words people read before they say yes. Change them on the Baseline Data page. */
const DEF={
 cq:"May we save your answers?",
 cw:"What's saved: the username you pick, this training, the date, your answers and your score. We don't ask for your name or email.",
 cs:"Who sees it: the person who runs this training. They may keep their own list, on paper, of whose username is whose.",
 cc:"It's your choice. You can say no and still take it.",
 cd:"Changed your mind later? Delete your answers from the Baseline Data page on this same device, or ask the person who runs the training."};
const word=k=>window.ST&&ST.lv?ST.lv(k,DEF[k]):DEF[k];
const list=(ed,live)=>(live?["cs","cc","cd"]:["cw","cs","cc","cd"]).map(k=>`<p${ed?ed(k):""}>${esc(word(k))}</p>`).join("");
const clean=u=>String(u||"").replace(/[<>\s]+/g," ").trim().slice(0,24);
const field=l=>`<label class="shu">${l||"Username"}<span class="row"><input class="in" data-u maxlength="24" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(me().u||"")}" placeholder="Not your real name"><button type="button" class="b" data-idea>Make one for me</button></span></label><p class="hint">Use the same one every time, so before and after can be matched. Write it down.</p><p class="bad" role="alert"></p>`;
const wire=el=>{const i=el.querySelector("[data-u]"),g=el.querySelector("[data-idea]");if(g)g.onclick=()=>{i.value=idea();i.focus()}};
function name(el){const i=el.querySelector("[data-u]"),b=el.querySelector(".bad"),u=clean(i.value),no=u.length<3?"Pick a username with at least 3 letters or numbers.":/@/.test(u)?"Please don't use your email. Pick a username.":"";if(b)b.textContent=no;if(no){i.focus();return ""}return u}
async function send(api,r){const m=keep(r.u),j=await (await fetch(api,{method:"POST",body:JSON.stringify(Object.assign({action:"bSave",yes:true,k:m.k},r))})).json();if(!j.ok)throw j;return j}
async function forget(api){const m=me();if(!m.k)return {ok:true,n:0};const j=await (await fetch(api,{method:"POST",body:JSON.stringify({action:"bForget",k:m.k})})).json();if(!j.ok)throw j;forgetLocal();return j}
/* consent first, then go(username) or go("") */
function gate(el,go,title){el.innerHTML=`<section class="rb shc">${title||""}<h2>${esc(word("cq"))}</h2><div class="shw">${list()}</div>${field()}<div class="row"><button type="button" class="b yel lg" data-y>Yes, save my answers</button><button type="button" class="b lg" data-n>No, just let me take it</button></div></section>`;wire(el);
 el.querySelector("[data-y]").onclick=()=>{const u=name(el);if(u){keep(u);go(u)}};el.querySelector("[data-n]").onclick=()=>go("")}
/* offered at the end. rec() gives {site,tid,t,w,right,of,ans} */
function offer(el,api,rec){el.innerHTML=`<details class="shc sho"><summary>${esc(word("cq"))}</summary><div class="shw">${list()}</div>${field()}<div class="row"><button type="button" class="b yel" data-y>Yes, save my answers</button></div></details>`;wire(el);
 const set=id(12),y=el.querySelector("[data-y]");y.onclick=async()=>{const u=name(el);if(!u)return;y.disabled=true;y.textContent="Saving…";try{await send(api,Object.assign({u,set},rec()));el.innerHTML=`<p class="shd" role="status">Saved under <b>${esc(u)}</b>. Thank you.</p>`}catch(e){y.disabled=false;y.textContent="Try again";el.querySelector(".bad").textContent=why(e)}}}
/* why a save failed, in plain words */
const why=e=>e&&e.ok===false&&e.error!=="busy"?"Saving isn't switched on yet. Let the person running this know.":"That didn't save. Check your internet and try again.";
/* an answer in plain words */
const say=(k,o,a)=>a==null?"":k==="list"?[].concat(a).join(", "):Array.isArray(a)?a.map(i=>o[i]).join(" > "):["pick","tf","poll"].includes(k)?String(o[a]==null?a:o[a]):String(a);
return {me,idea,id,word,DEF,field,wire,name,send,forget,gate,offer,why,say,list,esc}})();
