/* My Thoughts (Dec 24 2026).  #thoughts = admin only: her own opinions, kept apart from the bank and the Catalog.
   #thoughts everything   #thoughts-saved her saved posts (saved.js)   #thoughts-titles by title   #thoughts-s-ID one section   #thoughts-k-KEY one book, show, etc.
   Each thought is a row with src "th" (ref = the Catalog's key for what it's about, sec = its sections). It saves like My bank: this device,
   then her private sheet. Nothing here goes in this public repo, and the Board, Catalog, timelines and sharing all skip these rows.
   Section names live in the _meta row (ths). The rating is the same one the Catalog shows. */
(function(){
"use strict";
const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const ADMIN=()=>!!(window.YCH_EDIT&&window.YCH_EDIT.isAdmin&&window.YCH_EDIT.isAdmin()),IO=()=>window.YCH_DROP.io,CAT=()=>window.MMM_CAT;
const hash=()=>{try{return decodeURIComponent(location.hash.slice(1))}catch(e){return location.hash.slice(1)}},HERE=()=>/^thoughts(-|$)/.test(hash());
const META=()=>IO().all().get("_meta")||IO().meta(),pl=(n,a)=>n+" "+a+(n===1?"":"s"),plain=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f'\u2019.]/g,"");
const date=n=>n?new Date(n).toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"}):"";
const GRIP='<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.8"/><circle cx="15" cy="6" r="1.8"/><circle cx="9" cy="12" r="1.8"/><circle cx="15" cy="12" r="1.8"/><circle cx="9" cy="18" r="1.8"/><circle cx="15" cy="18" r="1.8"/></svg>';
const START=[{id:"s1",t:"Opinions"},{id:"s2",t:"Reactions"},{id:"s3",t:"Lines that stuck"},{id:"s4",t:"Still figuring out"}];
/* the section named Book Notes holds pages (notes.js). Once it has docs:1 it can be renamed. */
const secs=()=>(META().ths||START).map(s=>s.docs===undefined&&/^book notes$/i.test(s.t.trim())?Object.assign({},s,{docs:1}):s),NB=()=>window.MMM_NOTES,keepSecs=L=>{const m=META();m.ths=L;IO().keep(m)};
const all=()=>[...IO().all().values()].filter(x=>x.src==="th"&&!x.del).sort((a,b)=>a.o-b.o);
const secOf=x=>secs().filter(s=>(x.sec||[]).includes(s.id));
const keep=x=>{x.tags=secOf(x).map(s=>s.t);IO().keep(x)};
let R=new Map(),Q="",BIG=new Set(),VIEW=null,LATE=false,P=null;
const rec=x=>x.ref?R.get(x.ref)||{key:x.ref,t:x.t0||x.t||"Untitled",type:["Other"],by:"",y:"",gone:1}:null;

/* ---------- the box at the top: what she's writing now. Kept on this device until it's saved, so a closed tab loses nothing ---------- */
let N={d:"",ref:"",sec:[]};try{const s=JSON.parse(localStorage.getItem("mmm-thdraft")||"null");if(s&&s.d)N=s}catch(e){}
const draft=()=>{try{N.d.trim()?localStorage.setItem("mmm-thdraft",JSON.stringify(N)):localStorage.removeItem("mmm-thdraft")}catch(e){}};
function commit(){const d=N.d.trim();if(!d)return false;const r=N.ref&&R.get(N.ref),x={id:IO().uid(),src:"th",k:"Thought",t:r?r.t:"",t0:r?r.t:"",ref:N.ref,d,sec:N.sec,f:"",url:"",cover:"",o:-Date.now(),at:Date.now()};
 keep(x);N={d:"",ref:"",sec:[]};draft();IO().toast("Saved.",()=>{x.del=1;keep(x);if(HERE())draw()});return true}

/* ---------- where she is ---------- */
const where=()=>{const h=hash();let m;if((m=/^thoughts-n-(.+)$/.exec(h))&&window.MMM_NOTES)return {v:"note",id:m[1]};if(h==="thoughts-titles")return {v:"titles"};if(h==="thoughts-saved"&&window.MMM_SAVED)return {v:"saved"};if((m=/^thoughts-s-(.+)$/.exec(h))){const s=secs().find(s=>s.id===m[1]);if(s)return {v:"sec",s}}if((m=/^thoughts-k-(.+)$/.exec(h)))return {v:"key",k:m[1]};return {v:"all"}};
const link=k=>"#thoughts-k-"+encodeURIComponent(k);
const stars=n=>n?`<span class="ths" role="img" aria-label="${n} out of 5">${"\u2605".repeat(n)}${"\u2606".repeat(5-n)}</span>`:"";
const TX='contenteditable="plaintext-only" spellcheck="true" role="textbox" aria-multiline="true"';
const chips=L=>L.length?L.map(s=>`<i>${esc(s.t)}</i>`).join(""):'<span class="add">Add to a section</span>';
function card(x,W){const r=rec(x),big=BIG.has(x.id);return `<article class="thc${big?" big":""}" data-i="${esc(x.id)}"><header><span class="thg" data-grip role="button" tabindex="0" aria-label="Drag to move">${GRIP}</span>${W.v==="key"?"":r?`<a class="tha" href="${link(r.key)}" data-k="${esc(r.key)}">${CAT().cc(r)}<b>${esc(r.t)}</b></a>`:`<button type="button" class="lk" data-about>What's it about?</button>`}<button type="button" class="thx" data-del aria-label="Remove this thought">&times;</button></header>
 <div class="thd" ${TX} data-ed aria-label="Your thought">${esc(x.d)}</div><footer><button type="button" class="cp" data-secs aria-label="Sections">${chips(secOf(x))}</button><span>${W.v!=="key"&&r?`<button type="button" class="lk" data-about>Change title</button>`:""}<button type="button" class="lk" data-big aria-expanded="${big}"${big?"":" hidden"}>${big?"Shrink":"Expand"}</button><small>${date(x.at)}</small></span></footer></article>`}
function box(W){const r=N.ref&&rec(N);return `<section class="thn" aria-label="New thought"><div class="thd" ${TX} data-new data-ph="${r?`What do you think of ${esc(r.t)}?`:"What do you think?"}" aria-label="Write a new thought">${esc(N.d)}</div><footer>${W.v==="key"?"":`<button type="button" class="cb" data-about>${r?"About: "+esc(r.t):"Pick a book, show or movie"}</button>`}<button type="button" class="cp" data-secs aria-label="Sections">${chips(secOf(N))}</button><small>Tap off and it saves</small></footer></section>`}
const hits=x=>{const w=plain(Q).split(/\s+/).filter(Boolean),t=plain([x.d,(rec(x)||{}).t,(rec(x)||{}).by,secOf(x).map(s=>s.t).join(" ")].join(" "));return w.every(k=>t.includes(k))};
const load=()=>{R=new Map(CAT().titles().map(r=>[r.key,r]))};
function draw(){const e=$("#th");if(!e)return;LATE=false;load();const W=where(),A=all(),y=scrollY,byT=new Map();A.forEach(x=>x.ref&&byT.set(x.ref,(byT.get(x.ref)||0)+1));
 const T=[...new Set([...byT.keys(),...[...R.values()].filter(r=>r.rt&&!r.hide).map(r=>r.key)])];
 if(!N.d.trim())N={d:"",ref:W.v==="key"?W.k:"",sec:W.v==="sec"?[W.s.id]:[]};
 const go=(h,t,n)=>`<a href="#${h}"${(W.v==="all"?"thoughts":W.v==="titles"?"thoughts-titles":W.v==="saved"?"thoughts-saved":"")===h?' aria-current="page"':""}><span>${t}</span><b>${n}</b></a>`;
 $("#th-r").innerHTML=go("thoughts","Everything",A.length)+go("thoughts-titles","By title",T.length)+(window.MMM_SAVED?go("thoughts-saved","Saved posts",window.MMM_SAVED.count()):"")+`<h3>Sections</h3><div id="th-s">${secs().map(s=>`<div class="thr" data-s="${esc(s.id)}"><span class="thg" data-grip role="button" tabindex="0" aria-label="Drag ${esc(s.t)} to move it">${GRIP}</span><a href="#thoughts-s-${esc(s.id)}"${W.v==="sec"&&W.s.id===s.id?' aria-current="page"':""}><span>${esc(s.t)}</span><b>${A.filter(x=>(x.sec||[]).includes(s.id)).length+(s.docs&&NB()?NB().count(s.id):0)}</b></a></div>`).join("")}</div><button type="button" class="lk" data-news>Add a section</button>`;
 const M=$("#th-m"),grid=(L,none)=>L.length?`<div class="thl">${L.map(x=>card(x,W)).join("")}</div>`:`<p class="none">${none}</p>`,find=n=>n?`<input type="search" data-q value="${esc(Q)}" placeholder="Search your thoughts" aria-label="Search your thoughts">`:"";
 e.classList.toggle("nd",W.v==="note");if(W.v==="note"){$("#th-st").innerHTML="";const x=NB().row(W.id),s=x&&secs().find(s=>s.id===x.sec);NB().open(M,W.id,draw,s&&s.t);scrollTo(0,y);return}
 if(W.v==="saved"){$("#th-st").innerHTML="";window.MMM_SAVED.draw(M);return}
 if(W.v==="titles"){const L=T.map(k=>rec({ref:k,t0:(A.find(x=>x.ref===k)||{}).t0})).sort((a,b)=>(+b.rt||0)-(+a.rt||0)||(byT.get(b.key)||0)-(byT.get(a.key)||0)||a.t.localeCompare(b.t));
  M.innerHTML=`<p><button type="button" class="cb go" data-open>Pick a book, show or movie</button></p>${L.length?`<div class="cg">${L.map(r=>`<a class="co tht" href="${link(r.key)}" data-k="${esc(r.key)}">${CAT().cc(r)}<b>${esc(r.t)}</b><small>${stars(+r.rt)} ${byT.get(r.key)?pl(byT.get(r.key),"thought"):""}</small></a>`).join("")}</div>`:'<p class="none">What you rate or write about shows up here.</p>'}`}
 else if(W.v==="key"){const r=rec({ref:W.k,t0:(A.find(x=>x.ref===W.k)||{}).t0});
  M.innerHTML=`<section class="thk" data-k="${esc(r.key)}">${CAT().cc(r)}<div><h2>${esc(r.t)}</h2><p>${esc([r.type.join(" and "),r.y,r.by].filter(Boolean).join(", "))}</p>${r.gone?"":`<div class="thz" role="group" aria-label="Your rating">${[1,2,3,4,5].map(n=>`<button type="button" data-rate="${n}" aria-pressed="${n===+r.rt}" aria-label="${n} out of 5">${n<=+r.rt?"\u2605":"\u2606"}</button>`).join("")}</div><button type="button" class="lk" data-cat>Open in the Catalog</button>`}</div></section>${box(W)}${grid(A.filter(x=>x.ref===W.k),"Nothing written about this one yet.")}`}
 else{const L0=W.v==="sec"?A.filter(x=>(x.sec||[]).includes(W.s.id)):A,L=L0.filter(hits);
  M.innerHTML=(W.v==="sec"?`<div class="thh"><h2 ${TX} data-sn="t" aria-label="Section name">${esc(W.s.t)}</h2><button type="button" class="lk" data-dels>Remove this section</button></div><p class="thp" ${TX} data-sn="d" data-ph="Add a line about this section" aria-label="About this section">${esc(W.s.d||"")}</p>`:"")+(W.v==="sec"&&W.s.docs&&NB()?NB().list(W.s.id)+(L0.length?find(L0.length>1||Q)+grid(L,"Nothing matches."):""):box(W)+find(L0.length>1||Q)+grid(L,Q.trim()?"Nothing matches.":W.v==="sec"?"Nothing in this section yet.":"Your thoughts show up here, newest first. Drag them to change the order."));const nl=$(".nb-list",M);if(nl){NB().redraw(draw);NB().wireList(nl)}}
 $("#th-st").innerHTML=IO().ON()?"Saved to your private sheet. Only you see this page.":'Saved in this browser only. <button type="button" class="lk" data-conn>Connect my sheet</button>';
 $$("[data-k]",e).forEach(n=>{const r=R.get(n.dataset.k);if(r)CAT().need(r)});fit();scrollTo(0,y)}
const fit=()=>$$("#th .thc:not(.big)").forEach(c=>{const d=$(".thd",c);$("[data-big]",c).hidden=d.scrollHeight<=d.clientHeight+4});

/* ---------- pickers ---------- */
function dlg(t,b){let d=$("#th-x");if(!d){d=document.createElement("dialog");d.id="th-x";d.className="pe-free ct";document.body.appendChild(d);
  d.addEventListener("click",e=>{if(e.target===d)return d.close();const b=e.target.closest("button");if(!b)return;const D=b.dataset;
   if(D.shut!==undefined)d.close();else if(D.sec!==undefined)toggle(D.sec);else if(D.key!==undefined)chose(D.key);
   else if(D.out){const [k,i]=D.out.split("|"),o=P.R[k][+i];chose(CAT().make({t:o.t,k,by:o.by,y:o.w,url:o.url,cover:o.cover,d:o.d||""}).id)}
   else if(D.hand!==undefined)chose(CAT().make({t:P.q,k:"Other"}).id)});
  d.addEventListener("input",e=>{if(e.target.dataset.aq!==undefined)hunt(e.target.value);if(e.target.name==="v"){const w=e.target.value.trim().toLowerCase();$$("[data-sec]",d).forEach(b=>b.hidden=!!w&&!b.textContent.toLowerCase().includes(w))}});
  d.addEventListener("submit",e=>{e.preventDefault();const v=e.target.v.value.trim();if(!v)return;let s=secs().find(s=>s.t.toLowerCase()===v.toLowerCase());if(!s){s={id:IO().uid(),t:v};keepSecs(secs().concat(s))}if(!P.x.sec.includes(s.id))toggle(s.id);else secBox(P.x)});
  d.addEventListener("close",()=>{d.innerHTML="";const p=P;P=null;draw();if(p&&p.x===N){const n=$("#th [data-new]");if(n){n.focus();getSelection().selectAllChildren(n);getSelection().collapseToEnd()}}})}
 d.innerHTML=`<div class="dh"><h2>${esc(t)}</h2><button type="button" class="cb" data-shut>Done</button></div>${b}`;if(!d.open)d.showModal();return d}
function secBox(x){x.sec=x.sec||[];P={x};dlg("Sections",`<form class="nv"><input name="v" maxlength="60" autocomplete="off" placeholder="Find or add a new one" aria-label="Find or add a new one"><button class="cb go">Add</button></form><div class="pl">${secs().map(s=>`<button type="button" data-sec="${esc(s.id)}" aria-pressed="${x.sec.includes(s.id)}">${esc(s.t)}</button>`).join("")}</div><p class="hint">Pick as many as you like.</p>`)}
function toggle(id){const x=P.x;x.sec=x.sec.includes(id)?x.sec.filter(s=>s!==id):x.sec.concat(id);x===N?draft():keep(x);secBox(x)}
/* x = the thought it's for, or nothing to just open that title's page */
let HT=0,CACHE=new Map();function aboutBox(x){load();P={x,q:"",R:{},n:0};dlg("What's it about?",`<input type="search" data-aq autocomplete="off" spellcheck="false" placeholder="Start typing a title or a person" aria-label="Find a title">${x&&x.ref?`<p><button type="button" class="lk" data-key="">Not about one title</button></p>`:""}<div id="th-f"></div>`);$("#th-x [data-aq]").focus();rows()}
function chose(k){const x=P.x;if(!x){P=null;$("#th-x").close();location.hash=link(k).slice(1);return}load();const r=R.get(k);x.ref=k;if(x!==N){x.t=x.t0=r?r.t:"";keep(x)}else draft();$("#th-x").close()}
const row=(a,o,em)=>`<button type="button" ${a}>${CAT().cc(o)}<span><b>${esc(o.t)}</b><small>${esc([o.type.join(" and "),o.y||o.w,o.by].filter(Boolean).join(", "))}</small></span><em class="${em?"plus":""}">${em}</em></button>`;
function rows(){const b=$("#th-f");if(!b||!P)return;const q=P.q,W=plain(q).split(/\s+/).filter(Boolean),L=[...R.values()].filter(r=>!r.hide&&W.every(w=>plain(r.t+" "+r.by).includes(w))).sort((a,b)=>W.length?plain(b.t).startsWith(W[0])-plain(a.t).startsWith(W[0])||a.t.localeCompare(b.t):(b.at||0)-(a.at||0)||a.t.localeCompare(b.t));
 b.innerHTML=(L.length?`<h3>In your catalog</h3><div class="ar">${L.slice(0,q?8:12).map(r=>row(`data-key="${esc(r.key)}"`,r,"")).join("")}</div>`:"")+(q.length<2?"":CAT().src.map(([k,t])=>{const F=P.R[k];if(!F)return F===0?`<h3>${t}</h3><p class="hint">That didn't load.</p>`:`<h3>${t}</h3><p class="hint">Looking...</p>`;const G=F.map((o,i)=>[o,i]).filter(([o])=>!o.loose&&!CAT().logged(o,k).hit).slice(0,4);return G.length?`<h3>${t}</h3><div class="ar">${G.map(([o,i])=>row(`data-out="${esc(k)}|${i}"`,Object.assign({},o,{type:[k]}),"Add")).join("")}</div>`:""}).join("")+`<p><button type="button" class="cb" data-hand>Add "${esc(q)}" myself</button></p><p class="hint">What you add also goes in your Catalog.</p>`)}
function hunt(q){q=q.trim();P.q=q;P.R={};const n=++P.n,p=P;clearTimeout(HT);const ck=k=>k+"|"+q.toLowerCase();CAT().src.forEach(([k])=>{if(CACHE.has(ck(k)))P.R[k]=CACHE.get(ck(k))});rows();if(q.length<2)return;
 HT=setTimeout(()=>CAT().src.forEach(async([k,,f])=>{if(p.R[k])return;let L=0;try{L=CAT().tidy(await f(q),q,k);CACHE.set(ck(k),L)}catch(e){}if(P!==p||n!==p.n)return;p.R[k]=L;rows()}),350)}

/* ---------- taps, typing, dragging ---------- */
const txt=e=>e.innerText.replace(/\u00a0/g," ").trim(),busy=()=>{const a=document.activeElement;return !!(a&&a.isContentEditable&&a.closest("#th"))||!!P},find=id=>IO().all().get(id);
function drop1(x,old){x.del=1;keep(x);draw();IO().toast("Removed.",()=>{if(old!==undefined)x.d=old;delete x.del;IO().all().set(x.id,x);keep(x);draw()})}
function wire(e){
 e.addEventListener("click",v=>{const b=v.target.closest("button");if(!b)return;const D=b.dataset,c=b.closest("[data-i]"),x=c?find(c.dataset.i):N;
  if(D.about!==undefined)return aboutBox(x);if(D.secs!==undefined)return secBox(x);if(D.open!==undefined)return aboutBox(null);if(D.del!==undefined)return drop1(x);if(D.conn!==undefined)return IO().connect();
  if(D.big!==undefined){BIG.has(x.id)?BIG.delete(x.id):BIG.add(x.id);return draw()}
  if(D.rate){const k=where().k,r=R.get(k);CAT().rate(k,r.rt===D.rate?"":D.rate);return draw()}if(D.cat!==undefined)return CAT().show(where().k);
  if(D.news!==undefined){const s={id:IO().uid(),t:"New section"};keepSecs(secs().concat(s));location.hash="thoughts-s-"+s.id;setTimeout(()=>{const h=$("#th [data-sn=t]");if(h){h.focus();getSelection().selectAllChildren(h)}},80);return}
  if(D.dels!==undefined){const o=secs(),s=where().s;if(s.docs&&NB()&&NB().count(s.id))return IO().toast("This section still has pages. Open and remove those first.");keepSecs(o.filter(z=>z.id!==s.id));location.hash="thoughts";return IO().toast("Section removed. Its thoughts are still in Everything.",()=>{keepSecs(o);if(HERE())draw()})}});
 e.addEventListener("input",v=>{const t=v.target;if(t.dataset.new!==undefined){N.d=t.innerText.replace(/\u00a0/g," ");draft()}else if(t.dataset.q!==undefined){Q=t.value;const W=where(),L=(W.v==="sec"?all().filter(x=>(x.sec||[]).includes(W.s.id)):all()).filter(hits),o=$(".thl,.none",e);o.outerHTML=L.length?`<div class="thl">${L.map(x=>card(x,W)).join("")}</div>`:'<p class="none">Nothing matches.</p>';fit()}});
 e.addEventListener("focusout",v=>{const t=v.target,D=t.dataset||{};
  if(D.ed!==undefined){const x=find(t.closest("[data-i]").dataset.i),d=txt(t);if(x&&!x.del&&d!==x.d){if(!d){const old=x.d;setTimeout(()=>drop1(x,old),150)}else{x.d=d;keep(x);fit()}}}
  else if(D.sn){const s=where().s,d=txt(t).replace(/\s+/g," ");if(s&&d!==(s[D.sn]||"")){if(!d&&D.sn==="t")t.textContent=s.t;else{keepSecs(secs().map(z=>z.id===s.id?Object.assign({},z,{[D.sn]:d}):z));if(D.sn==="t")all().filter(x=>(x.sec||[]).includes(s.id)).forEach(keep);LATE=true}}}
  else if(D.new!==undefined&&v.relatedTarget&&!v.relatedTarget.closest(".thn,#th-x")&&v.relatedTarget!==document.body)setTimeout(()=>{if(!busy()&&commit())draw()},200);
  if(LATE)setTimeout(()=>{if(!busy())draw()},300)});
 e.addEventListener("keydown",v=>{const t=v.target;if(v.key==="Escape"&&t.isContentEditable){v.preventDefault();v.stopPropagation();t.blur();if(t.dataset.new!==undefined&&commit())draw();return}
  if(t.dataset.grip!==undefined&&/^Arrow/.test(v.key)){v.preventDefault();const c=t.closest(".thc,.thr"),back=/Left|Up/.test(v.key),o=back?c.previousElementSibling:c.nextElementSibling;if(o){back?o.before(c):o.after(c);dropped(c);const id=c.dataset.i||c.dataset.s,n=$(`#th [data-${c.dataset.i?"i":"s"}="${CSS.escape(id)}"] [data-grip]`);if(n)n.focus()}}});
 e.addEventListener("dragstart",v=>v.preventDefault());
 e.addEventListener("pointerdown",v=>{const g=v.target.closest("[data-grip]");if(!g||v.button)return;v.preventDefault();const c=g.closest(".thc,.thr"),kind=c.matches(".thc")?".thc":".thr";c.classList.add("drag");let x=v.clientX,y=v.clientY,moved=false,to=null,raf;
  const at=()=>{const h=document.elementFromPoint(x,y);if(to)to.classList.remove("on");to=kind===".thc"&&h?h.closest(".thr"):null;if(to){to.classList.add("on");return}const o=h&&h.closest(kind);if(!o||o===c||o.parentNode!==c.parentNode)return;const r=o.getBoundingClientRect();(r.width>o.parentNode.clientWidth*.7?y>r.top+r.height/2:x>r.left+r.width/2)?o.after(c):o.before(c);moved=true};
  const tick=()=>{const d=y<70?-14:y>innerHeight-70?14:0;if(d){scrollBy(0,d);at()}raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick);
  const mv=m=>{x=m.clientX;y=m.clientY;at()},up=m=>{cancelAnimationFrame(raf);removeEventListener("pointermove",mv);removeEventListener("pointerup",up);removeEventListener("pointercancel",up);c.classList.remove("drag");if(to&&m.type==="pointerup"){to.classList.remove("on");const t=find(c.dataset.i),s=secs().find(s=>s.id===to.dataset.s);if(!(t.sec||[]).includes(s.id)){t.sec=(t.sec||[]).concat(s.id);keep(t)}draw();IO().toast(`In ${s.t}.`)}else if(moved)dropped(c)};
  addEventListener("pointermove",mv);addEventListener("pointerup",up);addEventListener("pointercancel",up)})}
function dropped(c){if(c.dataset.s){const ids=$$("#th-s .thr").map(n=>n.dataset.s);keepSecs(secs().slice().sort((a,b)=>ids.indexOf(a.id)-ids.indexOf(b.id)));return draw()}
 const o=n=>n&&n.dataset.i?find(n.dataset.i).o:null,a=o(c.previousElementSibling),b=o(c.nextElementSibling),x=find(c.dataset.i);x.o=a===null?b-1000:b===null?a+1000:(a+b)/2;keep(x);draw()}
/* tapping off the box saves it, after whatever was tapped has done its own thing */
document.addEventListener("click",e=>{if(!N.d.trim()||!$("#th")||P)return;if(e.composedPath().some(n=>n.matches&&n.matches(".thn,#th-x")))return;if(commit())draw()});

function page(V){if(!ADMIN()){V.innerHTML='<div class="pe-free sup"><section class="card"><h3 class="lsec">This page is for the site\'s admin</h3><button type="button" class="btn ghost" data-go="">Go home</button></section></div>';return}
 V.innerHTML=`<section class="ucover noprint" style="background:var(--soft,#e6f3fb);min-height:0;padding-top:12px;padding-bottom:14px"><div class="unum long"><span data-tn="thoughts">My Thoughts</span></div><p style="max-width:none">Just your opinions. Only you see this page.</p></section><div class="pe-free ct" id="th"><nav id="th-r" aria-label="My Thoughts"></nav><div><div id="th-m"></div><p class="hint" id="th-st"></p></div></div>`;
 const e=$("#th"),h=hash();wire(e);IO().boot().then(()=>{if($("#th")!==e)return;load();if(VIEW!==h){Q="";commit()}VIEW=h;draw();IO().sync()})}
addEventListener("mybank-change",()=>{if(!$("#th"))return;if(busy())LATE=true;else draw()});
addEventListener("mybank-connected",()=>{if($("#th")&&!busy())draw()});
addEventListener("hashchange",()=>{const d=$("#th-x");if(d&&d.open){P=null;d.close()}if(!HERE()){VIEW=null;if(ADMIN()&&N.d.trim())IO().boot().then(()=>{load();commit()})}});
let RT;addEventListener("resize",()=>{clearTimeout(RT);RT=setTimeout(fit,200)});
window.MMM_TH={page,count:k=>all().filter(x=>x.ref===k).length};
const st=document.createElement("style");st.textContent=`
#th{display:grid;grid-template-columns:232px minmax(0,1fr);gap:22px;align-items:start;margin-top:10px}#th-r{position:sticky;top:8px}#th-r a{display:flex;justify-content:space-between;gap:8px;align-items:center;min-height:40px;padding:4px 10px;border-radius:7px;color:inherit;text-decoration:none;font-weight:700;flex:1;min-width:0;overflow-wrap:anywhere;box-sizing:border-box}#th-r a:hover{background:light-dark(#eef4f4,#26383b)}#th-r a[aria-current]{background:light-dark(#dcebf5,#1d3b4d);font-weight:900}#th-r a b{color:var(--mute);font-size:14px}#th-r h3{font-size:15px;margin:14px 10px 4px;color:var(--mute)}.thr{display:flex;align-items:center;border-radius:7px;background:light-dark(#fafbfb,#12191b)}.thr.on{outline:3px solid light-dark(#0a6fb0,#5db4ea)}#th-r>.lk{margin-left:8px}
.thg{flex:none;display:inline-grid;place-items:center;width:26px;height:34px;cursor:grab;touch-action:none;color:var(--mute)}#th .drag{opacity:.5;outline:2px dashed light-dark(#0a6fb0,#5db4ea)}
.thn,.thc{border:1px solid var(--b1);border-radius:10px;background:var(--card)}.thn{border-color:light-dark(#0a6fb0,#5db4ea);padding:12px 14px;margin-bottom:14px}.thn .thd{min-height:64px;font-size:18px}.thn footer{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;margin-top:8px}.thn .cp{width:auto}.thn small{margin-left:auto;color:var(--mute)}
#th .thd{white-space:pre-wrap;overflow-wrap:anywhere;cursor:text;outline-offset:3px;border-radius:4px}#th [data-ph]:empty::before{content:attr(data-ph);color:var(--mute)}
.thl{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,310px),1fr));gap:12px;align-items:start}#th [data-q]{width:100%;margin-bottom:14px}.thc{display:flex;flex-direction:column;height:236px;box-sizing:border-box;padding:8px 12px 6px}.thc.big{height:auto;min-height:236px}.thc header{display:flex;align-items:center;gap:6px;min-height:46px}.thc .thd{flex:1;min-height:0;overflow:auto;scrollbar-width:thin;padding:6px 2px;font-size:16px}.tha{display:flex;align-items:center;gap:9px;color:inherit;text-decoration:none;min-width:0;flex:1}.tha:hover b{text-decoration:underline}.tha b{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;line-height:1.2}.tha .cc{width:30px;flex:none;border-radius:2px}.tha .cc em{font-size:5px}.thx{margin-left:auto;border:0;background:none;font-size:22px!important;line-height:1;width:36px;height:36px;cursor:pointer;color:var(--mute)!important;flex:none}
.thc footer{border-top:1px solid var(--b1);padding-top:3px}.thc footer .cp{flex-wrap:nowrap;overflow:hidden}.thc footer .cp i{white-space:nowrap}.thc footer>span{display:flex;gap:12px;align-items:center}.thc footer .lk{font-size:14px;padding:2px 0}.thc footer small{margin-left:auto;color:var(--mute)}
.thk{display:flex;gap:18px;align-items:center;margin-bottom:16px;--sz:130px}.thk .cc{width:110px;flex:none}.thk h2,.thh h2{font:800 26px/1.2 Nunito,sans-serif!important;margin:0}.thk p{margin:2px 0;color:var(--mute)}.thz{display:flex;margin-left:-6px}.thz button{border:0;background:none;font-size:28px!important;line-height:1;width:40px;height:44px;cursor:pointer;color:light-dark(#9a6a00,#f2c46b)!important}.ths{color:light-dark(#8a5f00,#f2c46b)}.thh{display:flex;align-items:center;justify-content:space-between;gap:12px}.thh h2{min-width:120px}.thp{margin:2px 0 12px;color:var(--mute);min-height:22px}
#th .cg{--sz:130px}#th .tht{color:inherit;text-decoration:none}
#th-x{border:1px solid var(--b1);border-radius:12px;background:var(--card);padding:16px 18px;width:min(600px,calc(100vw - 20px));max-height:calc(100dvh - 30px);overflow:auto;box-sizing:border-box}#th-x::backdrop{background:#0a1414a0}#th-x [data-aq]{width:100%;font-size:18px;min-height:50px}#th-x h3{font-size:16px;margin:16px 0 2px}#th-x #th-f{min-height:50vh}
@media(max-width:799px){#th{grid-template-columns:minmax(0,1fr);gap:12px}#th-r{position:static;display:flex;flex-wrap:wrap;gap:4px}#th-r h3{display:none}#th-r a{flex:none;border:1px solid var(--b1);gap:8px}#th-s{display:contents}.thr .thg{display:none}}@media print{#th{display:block}#th-r,.thn,.thc footer .lk,.thg,.thx,#th [data-q],#th-st{display:none!important}.thc{height:auto!important;break-inside:avoid}}`;
document.head.appendChild(st);if(HERE()&&window.route)window.route();
})();
