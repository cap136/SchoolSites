/* Toolboxes: pages. Toolboxes are the ones built on the site (numbers from 101, saved in data/site.js).
   A toolbox holds tools. A tool has a picture and works like a folder: it can open a link, hold things inside, or both.
   Tools can sit loose in the toolbox (dr:"") or in a drawer. Drawers are for sub skills. A tool is {id,t,d,u,k,ic,dr,in:[things]}. Pictures are in icons.js.
   The Reference bank is what they pull from: its sections (numbers 1 to 13) come from boxes.js, and 14 from sheets.js.
   #  home: her toolboxes   #u101 a toolbox   #bank the Reference bank   #u3 a bank section, #u3-all, #u3-<drawer>
   #sheets handouts and worksheets, #s-<id> one of them (sheets.js)   #mine My picks   #share=... picks someone sent   #help */
(function(){
"use strict";
const X=window.TBX,$=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const clone=o=>JSON.parse(JSON.stringify(o));
const YE=()=>window.YCH_EDIT||{},ADMIN=()=>!!(YE().isAdmin&&YE().isAdmin()),EDITING=()=>ADMIN()&&document.documentElement.classList.contains("pe-on");
const SITE=()=>YE().site||window.YCH_SITE||{};
const store={get(k,d){try{const v=localStorage.getItem("tbx-"+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem("tbx-"+k,JSON.stringify(v))}catch(e){}}};
const V=()=>document.getElementById("view"),H=()=>{const h=(location.hash||"").slice(1);try{return decodeURIComponent(h)}catch(e){return h}};
const GRIP='<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.8"/><circle cx="15" cy="6" r="1.8"/><circle cx="9" cy="12" r="1.8"/><circle cx="15" cy="12" r="1.8"/><circle cx="9" cy="18" r="1.8"/><circle cx="15" cy="18" r="1.8"/></svg>';
const HOME='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/></svg>';
let TT;function toast(m,undo){let t=$("#mm-toast");if(!t){t=document.createElement("div");t.id="mm-toast";t.className="lan-toast pe-free";t.setAttribute("role","status");document.body.appendChild(t)}t.innerHTML=esc(m)+(undo?' <button type="button">Undo</button>':"");t.style.pointerEvents=undo?"auto":"";if(undo)t.querySelector("button").onclick=()=>{undo();t.classList.remove("on")};t.classList.add("on");clearTimeout(TT);TT=setTimeout(()=>t.classList.remove("on"),undo?7000:3000)}

/* ---------- pictures on the front of each toolbox ---------- */
const I=window.TBI,art=i=>I.svg(i);

/* ---------- toolboxes: the ones from boxes.js, then the ones made here ---------- */
const saved=()=>SITE().bank||{};
const S0=()=>{const s=Object.assign({hid:[]},clone(saved()));if(!s.boxes)s.boxes=clone(X.START);s.boxes.forEach(fixBox);return s};
const fixBox=b=>{b.dr=b.dr||[];b.items=b.items||[];b.items.forEach(x=>{if(!b.dr.some(d=>d.id===x.dr))x.dr=""});return b};
const own=()=>clone(saved().boxes||X.START).map(fixBox);
const hid=()=>new Set((SITE().bank||{}).hid||[]);
const boxes=()=>X.BOXES.concat(own().map(b=>Object.assign({c:b.c||"#d9a400",i:"mine",mine:1,sites:[]},b,{b:b.bg||"#fff7c2"})));
const box=n=>boxes().find(b=>b.n===+n);
const tname=n=>((SITE().themes||{})[n]||{}).name||(box(n)||{}).t||"",tsub=n=>((SITE().themes||{})[n]||{}).sub||(box(n)||{}).d||"";
/* edit.js changes names and colors through these */
const UT={};const syncUT=()=>{boxes().forEach(b=>{if(!UT[b.n])UT[b.n]={bg:b.b}});Object.keys(UT).forEach(n=>{if(!box(n))delete UT[n]});window.PE=boxes().map(b=>({n:b.n,t:b.t,d:b.d||"",lessons:[]}))};syncUT();
const BG=n=>((SITE().unitBg||{})[n])||(UT[n]||{}).bg||"#fff7c2",COL=n=>(box(n)||{}).c||"#5b6b7d";
const save=(f,msg)=>{const s=S0(),before=clone(saved());f(s);if(!YE().setBank||!YE().setBank(s)){toast("Sign in with Admin to change this.");return false}syncUT();if(msg)toast(msg,()=>{YE().setBank(before);syncUT();go()});return true};
const items=async n=>{const b=box(n);if(!b)return [];if(b.mine)return (b.items||[]).map(x=>Object.assign({tags:[]},x));return X.load(+n)};
const shown=L=>{const h=hid();return h.size?L.filter(x=>!h.has(x.id)):L};

/* ---------- My picks (this device) ---------- */
let ME=store.get("mine",[]);const inMine=id=>ME.some(x=>x.id===id),keepMine=()=>store.set("mine",ME);
const snapOf=x=>{const o={id:x.id,b:x.b,t:x.t,d:String(x.d||"").slice(0,600),u:x.u,k:x.k};if(x.img)o.img=x.img;if(x.pic)o.pic=1;if(x.note)o.note=x.note;return o};
/* the same, ready to sit in a toolbox: with a picture */
const toolOf=x=>Object.assign(snapOf(x),{ic:x.pic&&/^https:/.test(x.img||"")?x.img:I.auto(x)});

/* ---------- top bar ---------- */
function crumbs(){const h=H(),home=!h,m=/^u(\d+)(?:-(.+))?$/.exec(h),sh=/^s-(.+)$/.exec(h),T=[["bank","Reference bank"],["sheets","Handouts and worksheets"],["mine",`My picks${ME.length?" ("+ME.length+")":""}`]];
 $("#crumbs").innerHTML=(home&&!EDITING()?"":`<button data-go="" class="homeb"${home?' aria-current="page"':""}>${HOME}Home</button>`)+(m&&box(m[1])?`<button class="tb-trail" data-go="u${m[1]}">${esc(tname(m[1]))}</button>`:"")+(sh&&TBS.get(sh[1])?`<button class="tb-trail" data-go="${esc(h)}">${esc(TBS.name(sh[1]))}</button>`:"")+T.map(([k,t],i)=>`<button class="${i?"reqb2":"reqb"}" data-go="${k}"${h===k||(k==="bank"&&m&&+m[1]<100&&+m[1]!==TBS.N)||(k==="sheets"&&m&&+m[1]===TBS.N)?' aria-current="page"':""}>${esc(t)}</button>`).join("")+`<button class="reqb2 helpb" data-go="help"${h==="help"?' aria-current="page"':""}>Help</button>`}
const setCat=n=>{const v=V();v.classList.toggle("catc",!!n);if(n){v.style.setProperty("--cat",COL(n));v.style.setProperty("--catbg",BG(n))}else{v.style.removeProperty("--cat");v.style.removeProperty("--catbg")}};

/* her devices: signed in to one of her other sites, so the building buttons show here and ask for the PIN */
const HERS=()=>{if(ADMIN())return true;try{return ["mmm-admin","ych-admin","tbx-admin"].some(k=>localStorage.getItem(k)==="true")}catch(e){return false}};
const asAdmin=f=>{if(ADMIN())return f();if(YE().askPin)YE().askPin(()=>{go();f()})};
/* ---------- home ---------- */
const CNT=store.get("counts",{});
const many=n=>n===1?"1 tool":Number(n).toLocaleString()+" tools";
function tile(b){const n=(b.items||[]).length;return `<button data-go="u${b.n}" data-pe="v.box${b.n}" class="tile utile tkb" style="--c:${b.c};background:${BG(b.n)};color:#13201f"><span class="tkb-h" aria-hidden="true"></span><span class="tkb-lid" aria-hidden="true"><i></i></span><span class="tkb-in"><span class="tkb-w"><h3 data-bind="tn:${b.n}:name">${esc(tname(b.n))}</h3><p data-bind="tf:${b.n}:sub">${esc(tsub(b.n))}</p></span><span class="tkb-a">${art(b.i)}</span></span><span class="stars"><span class="chip">${n?many(n):"Empty"}</span></span></button>`}
function home(){setCat(0);const O=boxes().filter(b=>b.mine);
 const start=store.get("hidestart",false)?`<p class="noprint" style="margin:10px 0 0"><button class="starthide" data-act="showstart">Show "Start here"</button></p>`:`<section class="start noprint" aria-label="Start here"><h2>Start here</h2><p>What do you need?</p><div class="sgrid">
 <div class="scard"><h3>Open a toolbox</h3><p>Pick one below. Its drawers hold the tools for that job.</p>${O.length?`<button class="btn" data-go="u${O[0].n}">Open the first one</button>`:""}</div>
 <div class="scard"><h3>Look something up</h3><p>The Reference bank has everything from the other sites in one place.</p><button class="btn" data-go="bank">Open the Reference bank</button></div>
 ${HERS()?`<div class="scard"><h3>Build a new one</h3><p>Pick a template, name it, then fill the drawers from the bank.</p><button class="btn" data-act="newbox">Make a new toolbox</button></div>`:`<div class="scard"><h3>Save what you like</h3><p>Add tools to My picks, then print the list or send a link.</p><button class="btn" data-go="mine">Open My picks</button></div>`}</div>
 <button class="starthide" data-act="hidestart">Hide "Start here"</button></section>`;
 V().innerHTML=start+`<h2 class="lsec" style="margin-top:6px">Pick a toolbox</h2><div class="grid tkbs">${O.map(tile).join("")}${HERS()?`<button type="button" class="tile tkb tkb-new pe-free" data-act="newbox"><span class="tkb-h" aria-hidden="true"></span><span class="tkb-plus" aria-hidden="true">+</span><h3>Make a new toolbox</h3><p>Start from a template</p></button>`:""}</div>`}
function setCnt(n,c){if(!c)return;CNT[n]=c;store.set("counts",CNT);const el=$(`[data-cnt="${n}"]`);if(el)el.textContent=Number(c).toLocaleString()}

/* ---------- one tool ---------- */
const KC=["#2f6fe0","#1fa86a","#c93a9c","#f37321","#7a48d6","#0f7f8a","#b3261e","#5b6b7d","#8a5a32"];
const kcol=k=>{let h=0;for(const c of String(k))h=(h*31+c.charCodeAt(0))>>>0;return KC[h%KC.length]};
const oneTag=t=>`<button type="button" class="tb-tag" data-tag="${esc(t)}">${esc(t)}</button>`;
/* where a tool opens: ones made here open right here, the rest in a new tab */
const to=x=>{const m=/^sheet:/.test(x.id)&&/#s-[\w-]+$/.exec(x.u||"");return m?`href="${m[0]}"`:`href="${esc(x.u)}" target="_blank" rel="noopener"`};
const pickBtn=x=>`<button type="button" class="lnk mm-add${inMine(x.id)?" on":""}" data-act="mine" aria-pressed="${inMine(x.id)}">${inMine(x.id)?"In my picks":"Add to my picks"}</button>`;
function card(x,o){o=o||{};const v=X.yt(x.u);
 return `<article class="mm-c tb-c${x.pic?" tb-pic":""}" data-i="${esc(x.id)}">
 ${x.img?`<a class="tb-img" ${to(x)} tabindex="-1" aria-hidden="true"><img src="${esc(x.img)}" alt="" loading="lazy"></a>`:""}
 <div class="mm-h"><h4>${x.u?`<a ${to(x)}>${esc(x.t)}</a>`:esc(x.t)}</h4></div>
 ${x.d?`<p data-d>${esc(x.d)}</p>`:""}${x.q?`<p class="mm-q">${esc(x.q)}</p>`:""}
 <p class="mm-m"><i style="--k:${kcol(x.k)}">${esc(x.k||"Tool")}</i>${esc(x.note||"")}${o.where?`<a class="mm-tp" href="#u${x.b}" style="--c:${COL(x.b)};--b:${BG(x.b)}">${esc(tname(x.b))}</a>`:""}</p>
 ${x.need?`<p class="tb-need"><b>You need:</b> ${esc(x.need)}</p>`:""}${x.warn?`<p class="msafe">${esc(x.warn)}</p>`:""}
 ${x.tags&&x.tags.length&&!o.noTags?`<p class="tb-tags">${x.tags.slice(0,6).map(oneTag).join("")}</p>`:""}
 <div class="mm-a noprint">${x.u?`<a class="lnk tb-open" ${to(x)}>${v?"Watch":x.pic?"Open picture":"Open"}</a>`:""}${(x.more||[]).filter(l=>X.web(l[1])&&l[1]!==x.u).map(l=>`<a class="lnk" href="${esc(l[1])}" target="_blank" rel="noopener">${esc(l[0])}</a>`).join("")}${pickBtn(x)}${HERS()?`<button type="button" class="lnk" data-act="put">Put in a toolbox</button>`:""}${EDITING()&&!o.mine?`<button type="button" class="lnk" data-act="hide1">Hide from this site</button>`:""}</div></article>`}
/* every tool drawn on the page, by id, so buttons know what they are on */
const ON=new Map();const draw=(L,o)=>L.map(x=>{ON.set(x.id,x);return card(x,o)}).join("");

/* ---------- finding things ---------- */
let F={q:"",k:new Set(),t:new Set(),box:new Set(),view:store.get("view","cards")},SHOW=48,LIST=null;
const clearF=()=>{F.q="";F.k.clear();F.t.clear();F.box.clear();SHOW=48};
const words=()=>F.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
const hay=x=>x._h||(Object.defineProperty(x,"_h",{value:[x.t,x.d,x.q,x.k,x.g,x.note,x.x,x.need,(x.tags||[]).join(" ")].join(" ").toLowerCase(),configurable:true}),x._h);
const hit=x=>words().every(w=>hay(x).includes(w))&&(!F.k.size||F.k.has(x.k))&&(!F.t.size||(x.tags||[]).some(t=>F.t.has(t)));
const rank=L=>{const w=words();if(!w.length)return L;const s=x=>{const t=x.t.toLowerCase();return (t.startsWith(w[0])?0:1)+(w.every(y=>t.includes(y))?0:3)};return L.map((x,i)=>[s(x),i,x]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(a=>a[2])};
const tally=(L,f)=>{const m=new Map();L.forEach(x=>[].concat(f(x)||[]).forEach(v=>m.set(v,(m.get(v)||0)+1)));return [...m].sort((a,b)=>b[1]-a[1]||String(a[0]).localeCompare(b[0]))};
/* a dropdown where several can be checked, with a box to find one */
const pickBox=(key,label,opts,set)=>opts.length<2?"":`<details class="tb-pick" data-pick="${key}"><summary>${esc(label)}${set.size?` <b>${set.size}</b>`:""}</summary><div class="tb-pl">${opts.length>12?`<input type="search" data-pf placeholder="Find one" aria-label="Find one in ${esc(label)}">`:""}<div class="tb-po">${opts.slice(0,150).map(([v,n,t])=>`<label><input type="checkbox" value="${esc(v)}"${set.has(v)||set.has(+v)?" checked":""}><span>${esc(t||v)}</span><small>${n.toLocaleString()}</small></label>`).join("")}</div></div></details>`;
const tools=(ph,L,o)=>`<div class="mtools noprint"><input type="search" data-q value="${esc(F.q)}" placeholder="${esc(ph)}" aria-label="${esc(ph)}">${o&&o.boxes?pickBox("box","Section",X.BOXES.map(b=>[String(b.n),L.filter(x=>x.b===b.n).length,tname(b.n)]).filter(x=>x[1]),F.box):""}${pickBox("k","Kind",tally(L,x=>x.k),F.k)}${pickBox("t","Tags",tally(L,x=>x.tags),F.t)}<div class="mtypes" role="group" aria-label="How it looks">${[["cards","Cards"],["list","List"]].map(([k,t])=>`<button type="button" class="chipb${F.view===k?" on":""}" data-view="${k}" aria-pressed="${F.view===k}">${t}</button>`).join("")}</div></div>`;
const table=(L,o)=>`<div class="rq-tw"><table class="rq-t mm-t"><thead><tr><th>Name</th><th>Kind</th>${o.where?"<th>Section</th>":"<th>Drawer</th>"}<th>Tags</th><th class="noprint">My picks</th></tr></thead><tbody>${L.map(x=>{ON.set(x.id,x);return `<tr data-i="${esc(x.id)}"><td>${x.u?`<a class="mopen" ${to(x)}>${esc(x.t)}</a>`:esc(x.t)}<small>${esc(x.note||"")}</small></td><td>${esc(x.k)}</td><td>${o.where?`<a class="mm-tp" href="#u${x.b}" style="--c:${COL(x.b)};--b:${BG(x.b)}">${esc(tname(x.b))}</a>`:esc(x.g||"")}</td><td>${(x.tags||[]).slice(0,4).map(oneTag).join("")}</td><td class="noprint"><button type="button" class="lnk mm-add${inMine(x.id)?" on":""}" data-act="mine" aria-pressed="${inMine(x.id)}">${inMine(x.id)?"In":"Add"}</button></td></tr>`}).join("")}</tbody></table></div>`;
function results(L,o){const f=rank(L.filter(hit));
 if(!f.length)return `<p class="tb-none">Nothing matches. <button type="button" class="tr-a" data-act="clearq">Clear the search</button></p>`;
 return `<p class="note tb-n" role="status">${many(f.length)}${F.k.size||F.t.size||F.box.size||F.q?` <button type="button" class="tr-a" data-act="clearq">Clear</button>`:""}</p>${F.view==="list"?table(f.slice(0,SHOW),o):`<div class="mm-grid">${draw(f.slice(0,SHOW),o)}</div>`}${f.length>SHOW?`<button type="button" class="btn ghost" data-act="more" style="margin:16px 0">Show more</button>`:""}`}
const wait=t=>`<p class="tb-none" role="status">Opening ${esc(t)}...</p>`,oops=`<p class="tb-none">This part of the bank couldn't open right now. <button type="button" class="tr-a" data-act="again">Try again</button></p>`;

/* ---------- a section of the bank, or a toolbox ---------- */
function cover(b,sub){return `<section class="ucover tb-cover" style="background:${BG(b.n)};--c:${b.c}"><div class="unum long" data-bind="tn:${b.n}:name">${esc(tname(b.n))}</div><p data-bind="tf:${b.n}:sub">${esc(sub||tsub(b.n))}</p><span class="art" aria-hidden="true">${art(b.i)}</span></section>`}
let TURN=0;
async function boxPage(n,dr){const b=box(n),me=++TURN;setCat(n);
 const links=(b.sites||[]).map(s=>`<a href="${esc(X.url(s[0],s[2]))}" target="_blank" rel="noopener">Open ${esc(s[1])}</a>`).join("");
 const frame=(menu,body)=>V().innerHTML=cover(b)+`<div class="umenu noprint">${menu}${links}</div><div class="upanel pe-free">${body}</div>`;
 if(b.mine)return ownBox(b,b.items||[],frame);
 if(!X.DATA[n])frame("",wait(tname(n)));
 let L;try{L=shown(await items(n))}catch(e){if(me===TURN)frame("",oops);return}if(me!==TURN)return;setCnt(n,L.length);
 const G=[];L.forEach(x=>{let g=G.find(y=>y.t===x.g);if(!g)G.push(g={t:x.g,id:X.slug(x.g),n:0,p:[]});g.n++;if(g.p.length<3)g.p.push(x.t)});
 const g=dr&&dr!=="all"?G.find(y=>y.id===dr):null,closed=!dr||(dr!=="all"&&!g),W=g?L.filter(x=>x.g===g.t):L;
 const hidden=EDITING()?(await items(n)).filter(x=>hid().has(x.id)):[];if(me!==TURN)return;
 frame(`<button data-go="u${n}"${closed?' class="on" aria-current="page"':""}>Drawers</button><button data-go="u${n}-all"${dr==="all"?' class="on" aria-current="page"':""}>Everything</button>${g?`<button class="on" aria-current="page" data-go="u${n}-${g.id}">${esc(g.t)}</button>`:""}`,
  tools(g?"Search this drawer":"Search this section",W)+(L.miss?`<p class="msafe">Part of this section didn't load. <button type="button" class="tr-a" data-act="again">Try again</button></p>`:"")+`<div id="mm-list"></div>`+(hidden.length?`<h3 class="lsec">Hidden from this site</h3><p class="lede">Only you see this list. The sites they come from didn't change.</p><ul class="tb-hid">${hidden.map(x=>`<li data-h="${esc(x.id)}">${esc(x.t)} <button type="button" class="tr-a" data-act="show1">Put back</button></li>`).join("")}</ul>`:""));
 LIST=()=>{const busy=words().length||F.k.size||F.t.size;$("#mm-list").innerHTML=closed&&!busy?`<div class="tb-chest">${G.map(y=>`<button type="button" class="tb-dr" data-go="u${n}-${y.id}"><span class="tb-lab"><b>${esc(y.t)}</b><small>${esc(y.p.join(", "))}</small></span><span class="tb-pull" aria-hidden="true"></span><span class="tb-dn">${y.n.toLocaleString()}</span></button>`).join("")}</div>`:results(W,{})};LIST()}
/* a toolbox built on this site: a list of tools, loose or in drawers. Signed in, it's always ready to build. */
const OPENT=new Set(),grip=`<span class="shop-grip" data-grip role="button" tabindex="0" aria-label="Drag to move. Arrow keys work too.">${GRIP}</span>`;
const inside=(c,ed)=>c?c+" inside":ed?"Put things inside":"";
/* one line in the list. p: the tool it is inside of, if it is a thing inside a tool */
function row(x,ed,p){ON.set(x.id,x);const E=(k,ph)=>ed?` class="shop-ed" contenteditable="true" spellcheck="true" data-f="${k}" data-ph="${ph}"`:"",c=(x.in||[]).length,open=OPENT.has(x.id);
 return `<article class="tb-tl${p?" tb-th":" tb-tool"}${!p&&open?" open":""}" data-i="${esc(x.id)}"${p?` data-in="${esc(p.id)}"`:""}><div class="tb-tr">${ed?grip:""}${p?"":ed?`<button type="button" class="tb-ti" data-act="seticon" aria-label="Change the picture" title="Change the picture">${art(x.ic||I.auto(x))}</button>`:`<span class="tb-ti">${art(x.ic||I.auto(x))}</span>`}
 <div class="tb-tw"><h4${E("t","Name")}>${ed||!x.u?esc(x.t):`<a ${to(x)}>${esc(x.t)}</a>`}</h4>${x.d||ed?`<p${E("d","A few words about it")}>${esc(x.d||"")}</p>`:""}${x.u&&x.k||x.note?`<small>${esc([x.u&&x.k,x.note].filter(Boolean).join(" · "))}</small>`:""}</div>
 <div class="tb-tb noprint">${x.u?`<a class="lnk tb-open" ${to(x)}>${X.yt(x.u)?"Watch":"Open"}</a>`:""}${!p&&(c||ed)?`<button type="button" class="lnk tb-tog" data-act="opent" aria-expanded="${open}">${inside(c,ed)}</button>`:""}${ed?`<button type="button" class="tr-a" data-act="delown">Remove</button>`:x.u?pickBtn(x):""}</div></div>
 ${!p&&(c||ed)?`<div class="tb-inn"><div class="tb-list" data-own="${x.b}" data-lv="in">${(x.in||[]).map(y=>row(y,ed,x)).join("")}</div>${ed?`<div class="tb-adds noprint"><button type="button" class="lnk" data-act="pull">Pull from the bank</button><button type="button" class="lnk" data-act="addown">Add a link</button><button type="button" class="lnk" data-act="addnote">Write a note</button><button type="button" class="lnk" data-act="addsheet">Make a handout or worksheet</button></div>`:""}</div>`:""}</article>`}
function ownBox(b,L,frame){const ed=ADMIN(),n=b.n,E=(k,ph)=>ed?` contenteditable="true" spellcheck="true" data-df="${k}" data-ph="${ph}"`:"";
 const set=(d,T)=>{const loose=!d.id;return `<section class="tb-set${loose?" tb-loose":""}" data-drw="${esc(d.id)}">${loose&&!b.dr.length?"":`<header>${ed&&!loose?`<span class="shop-grip" data-dgrip role="button" tabindex="0" aria-label="Drag this drawer. Arrow keys work too.">${GRIP}</span>`:""}<div class="tb-sh"><h3${ed&&!loose?' class="shop-ed"'+E("t","Name this sub skill"):""}>${esc(d.t)}</h3>${d.p||ed?`<p${ed&&!loose?' class="shop-ed"'+E("p","A few words about this sub skill"):""}>${esc(d.p||"")}</p>`:""}</div><span class="tb-dn">${T.length}</span>${ed&&!loose?`<button type="button" class="tr-a" data-act="deldr">Remove</button>`:""}${loose?"":'<span class="tb-pull" aria-hidden="true"></span>'}</header>`}<div class="tb-in"><div class="tb-list" data-own="${n}" data-lv="tool">${T.map(x=>row(Object.assign({},x,{b:x.b||n}),ed)).join("")}</div>${T.length?"":`<p class="note">${ed?"No tools yet.":"Nothing in here yet."}</p>`}${ed?`<div class="tb-adds noprint"><button type="button" class="btn" data-act="addtool">Add a tool</button><button type="button" class="btn ghost" data-act="pull">Pull from the bank</button><button type="button" class="btn ghost" data-act="addsheet">Make a handout or worksheet</button></div>`:""}</div></section>`};
 const free=L.filter(x=>!x.dr),D=b.dr.map(d=>[d,L.filter(x=>x.dr===d.id)]).filter(([,T])=>ed||T.length);
 frame(ed?`<button type="button" data-act="adddr">Add a drawer</button><button type="button" data-act="setbox">Name, color and picture</button>${b.dr.length?`<button type="button" data-act="samebox">New toolbox with these drawers</button>`:""}${L.length?`<button type="button" data-act="print">Print</button>`:""}<button type="button" data-act="delbox">Remove this toolbox</button>`:`${HERS()?`<button type="button" class="on" data-act="build">Build this toolbox</button>`:""}${L.length?`<button type="button" data-act="print">Print</button>`:""}`,
  `<div class="tb-sets" data-box="${n}">${ed||free.length||!D.length?set({id:"",t:"Tools",p:ed?"Not in a drawer":""},free):""}${D.map(([d,T])=>set(d,T)).join("")}</div>`)}

/* ---------- search everything ---------- */
const TOPICS=[["Calming",/\bcalm|\bbreath|regulat/],["Feelings",/\bfeeling|\bemotion/],["Waiting and turns",/\bwait(ing)?\b(?! until)|tak(e|ing) turns|turn-taking|\bmy turn\b/],["Transitions",/\btransition|\bline up|lining up|\bclean ?up/],["Asking for help",/ask(ing)? for (help|a break|what)|\brequesting|request a break/],["Friendship",/\bfriend/],["Communication",/\bcommunicat|\baac\b|talking board/],["Reinforcement",/\breinforce|\btoken|\breward/],["Why behavior happens",/functions? of behavior|\bfba|why behavior/],["The brain",/\bbrain(?! break)/],["Following directions",/follow(ing)? (a |the |\d-step )?direction|follow(ing)? instruction/],["Self-control",/self-control|self control|\bimpuls/]];
let ANY=null;const topicHit=x=>!ANY||ANY.test(hay(x));
async function bankPage(){setCat(0);const me=++TURN;
 V().innerHTML=`<section class="ucover noprint" style="background:var(--soft)"><div class="unum long"><span data-tn="bank">Reference bank</span></div><p>Everything from the other sites, in one place. Search it, or open a section.</p><span class="art" aria-hidden="true">${art("books")}</span></section><div class="pe-free"><div class="tb-top noprint" role="group" aria-label="Common topics">${TOPICS.map(([t],i)=>`<button type="button" class="chipb" data-topic="${i}" aria-pressed="false">${esc(t)}</button>`).join("")}</div><div id="tb-tools"></div><div id="mm-list"></div></div>`;
 let L=[],left=X.BOXES.length,bad=0;const drawTools=()=>{if($(".tb-pick[open]"))return;const a=document.activeElement,was=a&&a.matches("[data-q]"),at=was?a.selectionStart:0;$("#tb-tools").innerHTML=tools("Search tools, topics or titles",L,{boxes:1});if(was){const i=$("#tb-tools [data-q]");i.focus();i.setSelectionRange(at,at)}};
 LIST=()=>{const busy=words().length||F.k.size||F.t.size||F.box.size||ANY;const load=left?`<p class="note" role="status">Still opening ${left} section${left===1?"":"s"}...</p>`:bad?`<p class="msafe">${bad} section${bad===1?"":"s"} didn't open, so this isn't everything. <button type="button" class="tr-a" data-act="again">Try again</button></p>`:"";
  if(!busy){$("#mm-list").innerHTML=(left?"":load)+`<div class="tb-chest tb-bank">${X.BOXES.map(b=>`<button type="button" class="tb-dr" data-go="u${b.n}" style="background:${BG(b.n)};border-top:12px solid ${COL(b.n)}"><span class="tb-lab"><b>${esc(tname(b.n))}</b><small>${esc(tsub(b.n))}</small></span><span class="tb-pull" aria-hidden="true"></span><span class="tb-dn" data-cnt="${b.n}">${CNT[b.n]?CNT[b.n].toLocaleString():"Open"}</span></button>`).join("")}</div>`;return}
  const f=rank(L.filter(x=>(!F.box.size||F.box.has(x.b))&&topicHit(x)&&hit(x)));
  if(!f.length){$("#mm-list").innerHTML=load+(left?"":results([],{}));return}
  if(F.box.size===1||F.view==="list"){const w=F.q;$("#mm-list").innerHTML=load+results(f,{where:1});return}
  const by=tally(f,x=>x.b);$("#mm-list").innerHTML=load+`<p class="note tb-n" role="status">${many(f.length)} in ${by.length} section${by.length===1?"":"s"} <button type="button" class="tr-a" data-act="clearq">Clear</button></p>`+by.map(([n,c])=>`<section class="mm-g" style="--cat:${COL(n)}"><h3 class="lsec"><a href="#u${n}">${esc(tname(n))}</a></h3><div class="mm-grid">${draw(f.filter(x=>x.b===n).slice(0,4),{})}</div>${c>4?`<button type="button" class="btn ghost" data-act="onebox" data-n="${n}" style="margin-top:12px">See all ${c.toLocaleString()} in ${esc(tname(n))}</button>`:""}</section>`).join("")};
 X.BOXES.forEach(b=>X.load(b.n).then(I=>{const S=shown(I);setCnt(b.n,S.length);if(me===TURN)L=L.concat(S)},()=>{bad++}).then(()=>{left--;if(me!==TURN)return;drawTools();clearTimeout(bankPage.t);bankPage.t=setTimeout(()=>{if(me===TURN)LIST()},left?120:0)}));drawTools();LIST()}

/* ---------- My picks, and picks somebody sent ---------- */
const packed=()=>btoa(unescape(encodeURIComponent(JSON.stringify(ME.map(x=>[x.t,x.u,x.k,x.b,x.id]))))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const unpacked=s=>{try{return JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g,"+").replace(/_/g,"/"))))).filter(a=>Array.isArray(a)&&a[0]).slice(0,300).map(a=>({t:String(a[0]),u:X.web(a[1]),k:String(a[2]||"Tool"),b:box(a[3])?+a[3]:1,id:String(a[4]||a[1]),d:"",tags:[]}))}catch(e){return []}};
function minePage(sent){setCat(0);TURN++;const L=sent||ME;
 V().innerHTML=`<section class="ucover" style="background:var(--soft)"><div class="unum long"><span data-tn="mine">${sent?"Picks for you":"My picks"}</span></div><p>${sent?"Someone picked these tools for you.":"The tools you picked. They stay on this device until you send a link."}</p><span class="art" aria-hidden="true">${art("mine")}</span></section>
 <div class="pe-free"><div class="row noprint tb-row">${sent?`<button class="btn" data-act="take">Add these to my picks</button>`:""}${L.length?`<button class="btn${sent?" ghost":""}" data-act="print">Print</button>`:""}${!sent&&L.length?`<button class="btn ghost" data-act="send">Copy a link to send</button><button class="btn ghost" data-act="empty">Empty it</button>${ADMIN()?`<button class="btn ghost" data-act="keepbox">Make these a toolbox</button>`:""}`:""}</div>
 ${L.length?`<div class="mm-grid"${sent?"":' data-own="mine"'}>${draw(L.map(x=>Object.assign({tags:[]},x)),{where:1,noTags:1,mine:1}).replace(/<article class="mm-c tb-c([^>]*)>/g,(m)=>sent?m:m+`<div class="mm-tools noprint"><span class="shop-grip" data-grip role="button" tabindex="0" aria-label="Drag to move. Arrow keys work too.">${GRIP}</span></div>`)}</div>`:`<p class="tb-none">${sent?"This link doesn't have any tools in it.":'Nothing here yet. Tap Add to my picks on anything you find. <button type="button" class="tr-a" data-go="bank">Open the Reference bank</button>'}</p>`}</div>`}

/* ---------- help ---------- */
function help(){setCat(0);TURN++;const q=[["Where do the tools in the bank come from?","From the sites they belong to. The bank reads them each time, so when a site changes, the bank changes too."],["Why does a tool open another site?","It opens in a new tab, right where that tool lives. Videos play here in a box."],["Where do My picks go?","They stay on this device. Use Copy a link to send them to someone or open them on your phone."],["Can I print?","Yes. Print a toolbox or My picks. Worksheets and cards print from the site they open."],["Something didn't load.","Tap Try again. The rest still works while one site is down."],["Do I need to sign in?","No."],["Where are the pictures from?","Most were drawn for this site. The Social Story Builder set is from ARASAAC (Sergio Palao, Government of Aragon, CC BY-NC-SA)."]];
 V().innerHTML=`<section class="card hpage"><h2>Help</h2><p class="lede">Toolboxes for a job, filled from one big Reference bank.</p><div class="hnav noprint"><button class="btn" data-act="tour">Take the 1-minute tour</button></div>
 <h3>How it's set up</h3><ul><li><b>Toolboxes</b> are on the home page. Each one is for a job, like a hard conversation.</li><li><b>Tools</b> are the list inside. A tool can open something, hold a few things inside, or both.</li><li><b>Drawers</b> are the sub skills. Not every toolbox has them.</li><li><b>Reference bank</b> has everything from the other sites. Search it, tap a topic, or open a section. Kind and Tags are lists, so check as many as you want.</li><li><b>Handouts and worksheets</b> has the pages made here, ready to print.</li><li><b>My picks</b> holds what you save, to print or send.</li></ul>
 ${HERS()?`<h3>Building a toolbox</h3><ol><li>Tap <b>Make a new toolbox</b>, pick a template and name it.</li><li>Tap <b>Add a tool</b>, name it and pick a picture. The pictures that fit the name come up first.</li><li>Tap <b>Put things inside</b> on a tool to add from the bank, add a link or write a note.</li><li><b>Pull from the bank</b> under a list adds something from the bank as its own tool.</li><li><b>Add a drawer</b> makes a sub skill, with its own list of tools. Removing a drawer keeps its tools.</li><li>Tap any words to change them, or a picture to swap it. Tap off to save. Changing words here doesn't change the bank.</li><li>Drag tools by the dots, even into another drawer. Drag drawers the same way.</li><li><b>New toolbox with these drawers</b> uses a toolbox you like as the template for the next one.</li></ol>
 <h3>Making a handout or worksheet</h3><ol><li>In <b>Handouts and worksheets</b>, tap <b>Make a new one</b>. Or tap <b>Make a handout or worksheet</b> in a toolbox, and it goes right in.</li><li>Tap any words on the page to change them. In a list, Enter adds the next line. Anything left empty doesn't print.</li><li>Tap a piece on the page, then tap one under <b>Add a piece</b>. The new one goes under it. Drag pieces by the dots.</li><li><b>Print the answer key</b> shows when a page has answers.</li><li><b>Make adapted versions</b> opens the pick, match or sort parts in made4u, to print for different students.</li><li><b>Add one I already have</b> puts a Drive, Canva or PDF link in the same bank.</li></ol>
 <h3>Also for you</h3><ul><li>From the bank, <b>Put in a toolbox</b> sends something to any toolbox, drawer or tool.</li><li><b>Edit page</b> is the same editor as your other sites, for titles, headers and design.</li><li>In Edit page, <b>Hide from this site</b> takes a tool out of the bank here. The site it came from doesn't change.</li><li>Toolboxes are on the public site, so keep student names and private links out.</li><li>To save for everyone, your GitHub key has to include <b>Toolboxes</b>.</li></ul>`:""}
 <h3>Questions</h3><div class="faq">${q.map(([a,b])=>`<details><summary>${esc(a)}</summary><p>${esc(b)}</p></details>`).join("")}</div></section>`}

/* ---------- 1-minute tour ---------- */
const TOUR={on:false,i:0,steps:[["",".tkbs .tkb","Pick a toolbox","Each one is for a job, like building resilience."],["first",".tb-set","Inside are the tools","Some toolboxes sort them into drawers, one for each sub skill."],["bank",".mtools","The Reference bank","One search across everything from the other sites."],["bank",".tb-chest","Or open a section","Visuals, trainings, media, goals and more."],["u1-all",".tb-c","Grab a tool","Open it, or save it to My picks."],["mine",".ucover","My picks","What you saved, ready to print or send."]]};
function tourGo(){const s=TOUR.steps[TOUR.i],to=s[0]==="first"?"u"+(own()[0]||{n:1}).n:s[0];if(H()!==to)location.hash=to;let n=0;const w=()=>{if(!TOUR.on)return;if($(s[1])||n++>30)tourDraw();else setTimeout(w,150)};setTimeout(w,180)}
function tourEnd(){TOUR.on=false;const t=$("#tour");if(t)t.remove()}
function tourDraw(){if(!TOUR.on)return;const s=TOUR.steps[TOUR.i],el=$(s[1]),n=TOUR.steps.length,last=TOUR.i===n-1;let t=$("#tour");if(!t){t=document.createElement("div");t.id="tour";t.className="tour";t.setAttribute("role","dialog");t.setAttribute("aria-modal","true");t.setAttribute("aria-labelledby","tourh");document.body.appendChild(t)}
 t.innerHTML=`<div class="tspot${el?"":" none"}"></div><div class="ttip"><span class="tcount">${TOUR.i+1} of ${n}</span><h3 id="tourh">${esc(s[2])}</h3><p>${esc(s[3])}</p><div class="row">${TOUR.i?`<button class="btn ghost" data-tour="back">Back</button>`:""}<button class="btn" data-tour="next">${last?"Finish":"Next"}</button>${last?"":`<button class="tskip" data-tour="end">Skip the tour</button>`}</div></div>`;
 if(el){const r=el.getBoundingClientRect();if(r.top<70||r.bottom>innerHeight-40)el.scrollIntoView({block:r.height>innerHeight*.6?"start":"center"})}tourPlace();t.querySelector('[data-tour="next"]').focus()}
function tourPlace(){const t=$("#tour");if(!t||!TOUR.on)return;const el=$(TOUR.steps[TOUR.i][1]),sp=$(".tspot",t),tip=$(".ttip",t),tw=tip.offsetWidth,th=tip.offsetHeight;if(!el){tip.style.left=(innerWidth-tw)/2+"px";tip.style.top=(innerHeight-th)/2+"px";return}
 const r=el.getBoundingClientRect(),top=Math.max(4,r.top-8),bot=Math.min(innerHeight-4,r.bottom+8);Object.assign(sp.style,{left:Math.max(4,r.left-8)+"px",top:top+"px",width:Math.min(innerWidth-8,r.width+16)+"px",height:Math.max(20,bot-top)+"px"});let y=bot+12;if(y+th>innerHeight-8)y=top-th-12;if(y<8)y=Math.max(8,innerHeight-th-12);tip.style.left=Math.min(Math.max(12,r.left),Math.max(12,innerWidth-tw-12))+"px";tip.style.top=y+"px"}
addEventListener("scroll",tourPlace,{passive:true});addEventListener("resize",tourPlace);
document.addEventListener("click",e=>{const b=e.target.closest("[data-tour]");if(!b)return;e.stopPropagation();const k=b.dataset.tour;if(k==="end"||(k==="next"&&TOUR.i===TOUR.steps.length-1))return tourEnd();TOUR.i+=k==="next"?1:-1;tourGo()},true);
document.addEventListener("keydown",e=>{if(TOUR.on&&e.key==="Escape")tourEnd()});

/* ---------- boxes to fill in (admin): one at a time ---------- */
function dlg(title,body){let d=$("#mm-dlg");if(!d){d=document.createElement("dialog");d.id="mm-dlg";d.className="pe-free sup mm-dlg";document.body.appendChild(d);d.addEventListener("click",e=>{if(e.target===d||e.target.closest("[data-x]"))d.close()})}
 d.innerHTML=`<form><div class="mm-dh"><h3 class="lsec">${esc(title)}</h3><button type="button" class="btn ghost" data-x>Close</button></div>${body}<p class="sup-err" role="alert" hidden></p></form>`;if(!d.open)d.showModal();return d}
const bad=(d,m)=>{const p=$(".sup-err",d);p.hidden=false;p.textContent=m};
const SW=[["#ff5a5f","#ffe1e1"],["#2f6fe0","#dce7ff"],["#1fa86a","#d3f3e2"],["#d9a400","#fff0bf"],["#8b238f","#f0dcf2"],["#f37321","#ffe2cc"],["#0f9aa8","#cff0f3"],["#5b6b7d","#e3e8ef"]];
/* choosing a picture: ones that fit the words first, then the whole bank, then the pictures from Social Story Builder */
const icons=cur=>`<fieldset class="tb-ic"><legend>Picture</legend><input type="hidden" name="i" value="${esc(cur||"")}"><div class="tb-iq"><span class="tb-ti" data-now>${art(cur)}</span><input type="search" data-iq placeholder="Search pictures, like calm or talk" aria-label="Search pictures" autocomplete="off"></div><div class="tb-il"></div></fieldset>`;
/* text: gives the words to match.  from: the box to watch while they type.  pick: runs when one is tapped */
function wireIcons(d,o){const F0=$(".tb-ic",d),now=$("[name=i]",F0),q=$("[data-iq]",F0),box=$(".tb-il",F0);let set=!!now.value,pics=[];
 const one=(id,t)=>`<button type="button" data-ic="${esc(id)}" aria-pressed="${id===now.value}" aria-label="${esc(t)}" title="${esc(t)}">${art(id)}</button>`,grp=(t,h)=>h?`<h4>${esc(t)}</h4><div class="tb-ig">${h}</div>`:"",A=id=>one(id,I.ALL[id].t);
 const show=()=>{const w=q.value.trim().toLowerCase();if(w){const L=[...new Set(I.guess(w,30).concat(Object.keys(I.ALL).filter(id=>I.ALL[id].k.includes(w))))],P=pics.filter(x=>x.t.toLowerCase().includes(w));box.innerHTML=grp("Matches",L.map(A).join("")+P.map(x=>one(x.img,x.t)).join(""))||`<p class="note">No picture for that yet. Try another word.</p>`;return}
  box.innerHTML=grp("Fits the name",I.guess(o.text(),8).map(A).join(""))+I.GROUPS.map(([g,ids])=>grp(g,ids.map(A).join(""))).join("")+grp("From Social Story Builder (ARASAAC)",pics.map(x=>one(x.img,x.t)).join(""))};
 const put=id=>{now.value=id;$("[data-now]",F0).innerHTML=art(id);$$("[data-ic]",box).forEach(b=>b.setAttribute("aria-pressed",b.dataset.ic===id))};
 box.onclick=e=>{const b=e.target.closest("[data-ic]");if(!b)return;set=true;put(b.dataset.ic);if(o.pick)o.pick(b.dataset.ic)};
 q.oninput=show;q.onkeydown=e=>{if(e.key==="Enter")e.preventDefault()};if(o.from)o.from.addEventListener("input",()=>{if(!set)put(I.guess(o.text(),1)[0]||"mine");if(!q.value)show()});
 X.load(1).then(L=>{pics=L.filter(x=>x.pic&&/^https:/.test(x.img));if(box.isConnected)show()},()=>{});if(!now.value)put(I.guess(o.text(),1)[0]||"mine");show()}
const swatches=cur=>`<fieldset class="tb-sw"><legend>Color</legend>${SW.map((c,i)=>`<label style="--c:${c[0]};--b:${c[1]}"><input type="radio" name="c" value="${i}"${i===cur?" checked":""} aria-label="Color ${i+1}"></label>`).join("")}</fieldset>`;
const nextN=()=>Math.max(100,...own().map(b=>b.n))+1;
/* o.items: tools to start with.  o.dr: drawers to copy instead of a template.  o.then: what to do after */
function newBox(o){o=o||{};const d=dlg("Make a new toolbox",`<label><span>What's it for?</span><input name="t" required maxlength="60" autocomplete="off" placeholder="Tools for..."></label>
 ${o.dr&&o.dr.length?`<p style="margin:0;font-weight:700">It starts with these drawers, empty: ${esc(o.dr.map(x=>x.t).join(", "))}.</p>`:`<fieldset class="tb-tm"><legend>Template</legend>${X.TEMPLATES.map((t,i)=>`<label><input type="radio" name="m" value="${t.id}"${i?"":" checked"}><b>${esc(t.t)}</b><small>${esc(t.d)}</small><span class="tb-mini" aria-hidden="true">${t.dr.map(x=>`<i>${esc(x[0])}</i>`).join("")}</span></label>`).join("")}</fieldset>`}
 ${swatches(own().length%SW.length)}${icons("")}<button class="btn">Make it</button>`);wireIcons(d,{text:()=>$("[name=t]",d).value,from:$("[name=t]",d)});
 $("form",d).onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),t=String(f.get("t")||"").trim();if(!t)return;const n=nextN(),c=SW[+f.get("c")||0],dr=o.dr?o.dr.map((x,i)=>({id:"d"+(i+1),t:x.t,p:x.p||""})):X.drawers(f.get("m"));if(save(s=>s.boxes.push({n,t,d:"",c:c[0],bg:c[1],i:f.get("i")||"mine",dr,items:(o.items||[]).map(x=>Object.assign(toolOf(x),{dr:""}))}),"Toolbox made.")){d.close();if(o.then)o.then(n);else location.hash="u"+n}};$("input",d).focus()}
function setBoxLook(n){const b=own().find(x=>x.n===n),d=dlg("Name, color and picture",`<label><span>Name</span><input name="t" maxlength="60" value="${esc(tname(n))}" autocomplete="off"></label><label><span>A line under the name</span><input name="d" maxlength="120" value="${esc(tsub(n))}" autocomplete="off"></label>${swatches(SW.findIndex(c=>c[0]===b.c))}${icons(b.i||"mine")}`);wireIcons(d,{text:()=>tname(n),pick:i=>{save(s=>{s.boxes.find(x=>x.n===n).i=i});go()}});
 $("form",d).onsubmit=e=>e.preventDefault();
 $("form",d).onchange=e=>{const t=e.target,v=t.value.trim();if(t.name==="t"){if(v)YE().bindText("tn:"+n+":name",v)}else if(t.name==="d")YE().bindText("tf:"+n+":sub",v);else if(t.name==="c")save(s=>{const y=s.boxes.find(x=>x.n===n);y.c=SW[+v][0];y.bg=SW[+v][1];if(UT[n])UT[n].bg=y.bg});else return;go()}}
/* where something is in a toolbox: "d:" a drawer (or loose, when nothing follows), "t:" inside a tool */
const placeOf=(b,id)=>{const x=b.items.find(y=>y.id===id);if(x)return "d:"+x.dr;const t=b.items.find(y=>(y.in||[]).some(z=>z.id===id));return t?"t:"+t.id:null};
const takeOut=(b,id)=>{let had=b.items.find(y=>y.id===id);b.items=b.items.filter(y=>y.id!==id);b.items.forEach(t=>{const z=(t.in||[]).find(y=>y.id===id);if(z){had=had||z;t.in=t.in.filter(y=>y.id!==id)}});return had};
const putAt=(b,x,at)=>{const id=at.slice(2);if(at[0]==="t"){const t=b.items.find(y=>y.id===id);if(t)(t.in=t.in||[]).push(x)}else b.items.push(Object.assign(x,{dr:id,ic:x.ic||I.auto(x)}))};
/* put one thing from the bank in a toolbox. One place per toolbox. */
function putIn(x){const d=dlg("Put it in a toolbox",`<p style="margin:0;font-weight:800">${esc(x.t)}</p><div class="tb-put">${own().map(b=>{const at=placeOf(b,x.id),me=b.items.find(y=>y.id===x.id),line=(v,t,c)=>`<label${c?` class="${c}"`:""}><input type="checkbox" value="${esc(v)}"${at===v?" checked":""}> ${esc(t)}</label>`,T=dr=>me&&(me.in||[]).length?"":b.items.filter(y=>y.dr===dr&&y.id!==x.id).map(y=>line("t:"+y.id,"Inside "+y.t,"sub")).join("");return `<fieldset data-n="${b.n}"><legend>${esc(tname(b.n))}</legend>${line("d:","As its own tool")}${T("")}${b.dr.map(r=>line("d:"+r.id,r.t+" drawer")+T(r.id)).join("")}</fieldset>`}).join("")}</div><button type="button" class="btn ghost" data-nb>Make a new toolbox for it</button>`);
 $("form",d).onsubmit=e=>e.preventDefault();$("[data-nb]",d).onclick=()=>newBox({items:[x],then:()=>go()});
 $$("input[type=checkbox]",d).forEach(i=>i.onchange=()=>{const F1=i.closest("fieldset"),n=+F1.dataset.n;if(i.checked)$$("input",F1).forEach(j=>{if(j!==i)j.checked=false});save(s=>{const b=s.boxes.find(y=>y.n===n),had=takeOut(b,x.id);if(i.checked)putAt(b,had||toolOf(x),i.value)})})}
/* the bank, opened from a drawer. It stays open so several can go in. */
/* at: "d:" + drawer, or "t:" + the tool it goes inside */
function pullBox(n,at){const b=own().find(x=>x.n===n),r=(at[0]==="t"?b.items:b.dr).find(x=>x.id===at.slice(2))||{t:tname(n)},d=dlg("Pull from the bank",`<p style="margin:0;font-weight:800">Into: ${esc(r.t)}</p><div class="tb-pr"><input type="search" name="q" placeholder="Search the bank" aria-label="Search the bank" autocomplete="off"><select name="s" aria-label="Section"><option value="">Every section</option><option value="mine">My picks</option>${X.BOXES.map(y=>`<option value="${y.n}">${esc(tname(y.n))}</option>`).join("")}</select></div><div class="tb-res"></div>`);
 let all=[],left=X.BOXES.length,max=40,T;const box=$(".tb-res",d),q=$("[name=q]",d),sel=$("[name=s]",d),inn=id=>{const p=placeOf(own().find(x=>x.n===n),id);return at[0]==="t"?p===at:!!p&&p[0]==="d"};
 const show=()=>{const w=q.value.trim().toLowerCase().split(/\s+/).filter(Boolean),src=sel.value==="mine"||(!w.length&&!sel.value)?ME.map(x=>Object.assign({tags:[]},x)):sel.value?all.filter(x=>x.b===+sel.value):all;
  let L=src.filter(x=>w.every(y=>hay(x).includes(y)));if(w.length)L=L.map((x,i)=>[w.every(y=>x.t.toLowerCase().includes(y))?0:1,i,x]).sort((a,c)=>a[0]-c[0]||a[1]-c[1]).map(a=>a[2]);
  L.forEach(x=>ON.set(x.id,x));box.innerHTML=(!w.length&&!sel.value?`<p class="note">${ME.length?"Your picks are below. Type to search the whole bank.":"Type to search the whole bank, or choose a section."}</p>`:`<p class="note" role="status">${many(L.length)}${left&&sel.value!=="mine"?". Still opening the rest...":""}</p>`)+L.slice(0,max).map(x=>`<div class="tb-ro" data-r="${esc(x.id)}"><div><b>${esc(x.t)}</b><small>${esc([x.k,tname(x.b),x.note].filter(Boolean).join(" · "))}</small>${x.d?`<p>${esc(x.d)}</p>`:""}</div>${x.u?`<a ${to(x)} data-yt-out>Look</a>`:""}<button type="button" class="lnk${inn(x.id)?" on":""}" aria-pressed="${inn(x.id)}">${inn(x.id)?"Added":"Add"}</button></div>`).join("")+(L.length>max?`<button type="button" class="btn ghost" data-mo>Show more</button>`:"")};
 $("form",d).onsubmit=e=>e.preventDefault();q.oninput=()=>{clearTimeout(T);max=40;T=setTimeout(show,140)};sel.onchange=()=>{max=40;show()};
 box.onclick=e=>{if(e.target.closest("[data-mo]")){max+=60;show();return}const u=e.target.closest(".tb-ro button");if(!u)return;const x=ON.get(u.closest("[data-r]").dataset.r),on=inn(x.id);const was=own().find(y=>y.n===n).items.find(y=>y.id===x.id);if(was&&(was.in||[]).length||at==="t:"+x.id){toast("That one has things inside it. Move or remove it from the toolbox page.");return}if(save(s=>{const y=s.boxes.find(z=>z.n===n),had=takeOut(y,x.id);if(!on)putAt(y,had||toolOf(x),at)})){u.classList.toggle("on",!on);u.textContent=on?"Add":"Added";u.setAttribute("aria-pressed",!on)}};
 d.addEventListener("close",()=>go(),{once:true});
 X.BOXES.forEach(y=>X.load(y.n).then(I=>{all=all.concat(shown(I))},()=>{}).then(()=>{left--;if(d.open&&box.isConnected&&(q.value||sel.value))show()}));show();q.focus()}
const link=u=>{u=String(u||"").trim();if(!u)return "";try{const x=new URL(/^https?:/i.test(u)?u:"https://"+u);return /^https?:$/.test(x.protocol)&&/\.[a-z]{2,}$/i.test(x.hostname)?(window.YCH_VIDEO?window.YCH_VIDEO.fix(x.href):x.href):""}catch(e){return ""}};
function addOwn(n,at){const d=dlg("Add a link",`<label><span>Link</span><input name="u" inputmode="url" required autocomplete="off"></label><label><span>Name</span><input name="t" required autocomplete="off"></label><label><span>A few words about it</span><input name="d" autocomplete="off"></label><label><span>Kind</span><input name="k" list="tb-kinds" autocomplete="off" value="Website"><datalist id="tb-kinds">${["Website","Video","Printable","Slideshow","Book","Game","Tool","Handout"].map(k=>`<option value="${k}">`).join("")}</datalist></label><button class="btn">Add it</button>`);
 $("form",d).onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),v=k=>String(f.get(k)||"").trim(),u=link(v("u"));if(!u)return bad(d,"That link doesn't look right. Paste the whole address.");if(save(s=>putAt(s.boxes.find(y=>y.n===n),{id:"own:"+Date.now().toString(36),own:1,b:n,t:v("t"),d:v("d"),u,k:v("k")||"Website"},at),"Added.")){d.close();go()}};$("input",d).focus()}

/* a new tool: a name and a picture. The link is only for tools that open something. */
function addTool(n,at){const d=dlg("Add a tool",`<label><span>Name</span><input name="t" required maxlength="90" autocomplete="off"></label><label><span>A few words about it (you can skip this)</span><input name="d" autocomplete="off"></label><label><span>Link (you can skip this)</span><input name="u" inputmode="url" autocomplete="off"></label>${icons("")}<div class="tb-adds tb-stick"><button class="btn">Add it</button><button class="btn ghost" value="more">Add it and make another</button></div>`),t=$("[name=t]",d);
 wireIcons(d,{text:()=>t.value,from:t});t.focus();
 $("form",d).onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),v=k=>String(f.get(k)||"").trim(),u=link(v("u"));if(!v("t"))return bad(d,"Give it a name.");if(v("u")&&!u)return bad(d,"That link doesn't look right. Paste the whole address.");
  const id="tool:"+Date.now().toString(36),x={id,own:1,b:n,t:v("t"),d:v("d"),k:u?X.yt(u)?"Video":"Website":"Tool",ic:v("i")||"mine"};if(u)x.u=u;
  if(!save(s=>putAt(s.boxes.find(y=>y.n===n),x,at),"Added."))return;go();if(e.submitter&&e.submitter.value==="more"){addTool(n,at);return}d.close();const el=$(`[data-i="${id}"]`);if(el)el.scrollIntoView({block:"center"})}}
function setIcon(n,id){const x=own().find(y=>y.n===n).items.find(y=>y.id===id),d=dlg("Picture for "+x.t,icons(x.ic||I.auto(x)));$("form",d).onsubmit=e=>e.preventDefault();wireIcons(d,{text:()=>x.t+" "+(x.d||""),pick:i=>{save(s=>{s.boxes.find(y=>y.n===n).items.find(y=>y.id===id).ic=i});d.close();go()}})}

/* ---------- building right on the page (signed in, in a toolbox) ---------- */
/* the tool, or the thing inside a tool, that a line on the page stands for */
const itemOf=(b,el)=>{const p=el.dataset.in,A=p===undefined?b.items:(b.items.find(y=>y.id===p)||{}).in||[];return A.find(y=>y.id===el.dataset.i)};
const ownN=t=>{const g=t.closest("[data-box]");return g?+g.dataset.box:0};
document.addEventListener("focusout",e=>{const t=e.target;if(t.dataset&&t.dataset.df&&ADMIN()){const n=+t.closest("[data-box]").dataset.box,id=t.closest("[data-drw]").dataset.drw,k=t.dataset.df,v=t.innerText.replace(/\u00a0/g," ").trim(),r=own().find(b=>b.n===n).dr.find(y=>y.id===id);if(!r||(r[k]||"")===v)return;if(!v&&k==="t"){t.textContent=r.t;return}save(s=>{s.boxes.find(b=>b.n===n).dr.find(y=>y.id===id)[k]=v});return}
 if(!t.dataset||!t.dataset.f||!ADMIN())return;const n=ownN(t);if(!n)return;const el=t.closest("[data-i]"),k=t.dataset.f,v=t.innerText.replace(/\u00a0/g," ").trim(),x=itemOf(own().find(b=>b.n===n),el);if(!x||(x[k]||"")===v)return;if(!v&&k==="t"){t.textContent=x.t;return}save(s=>{itemOf(s.boxes.find(b=>b.n===n),el)[k]=v})});
document.addEventListener("paste",e=>{const t=e.target.closest&&e.target.closest("#view .shop-ed");if(!t)return;e.preventDefault();document.execCommand("insertText",false,e.clipboardData.getData("text/plain"))});
document.addEventListener("keydown",e=>{const t=e.target.closest&&e.target.closest("#view .shop-ed");if(t){if(e.key==="Escape")t.blur();else if(e.key==="Enter"){e.preventDefault();document.execCommand("insertLineBreak")}}
 const g=e.target.closest&&e.target.closest("[data-grip]");if(g&&/^Arrow/.test(e.key)){e.preventDefault();const c=g.closest(RW),f=/Left|Up/.test(e.key),o=f?c.previousElementSibling:c.nextElementSibling;if(o){f?o.before(c):o.after(c);dropped(c);g.focus()}}});
const RW=".mm-c,.tb-tl",lvl=c=>c.parentNode.dataset.lv;
function dropped(c){const G=c.closest("[data-own]");if(!G)return;if(G.dataset.own==="mine"){const ids=$$(".mm-c",G).map(x=>x.dataset.i);ME.sort((a,b)=>ids.indexOf(a.id)-ids.indexOf(b.id));keepMine();return}
 const n=+G.closest("[data-box]").dataset.box,kids=D=>[...D.children].filter(z=>z.matches(".tb-tl"));let twice=false;
 save(s=>{const b=s.boxes.find(y=>y.n===n),old=clone(b.items),get=(p,id)=>(p===undefined?old:(old.find(y=>y.id===p)||{}).in||[]).find(y=>y.id===id),out=[];
  $$("[data-drw]").forEach(D=>kids($('[data-lv="tool"]',D)).forEach(r=>{const x=clone(get(undefined,r.dataset.i)),Z=$('[data-lv="in"]',r);x.dr=D.dataset.drw;if(Z){const seen=new Set();x.in=kids(Z).map(z=>get(z.dataset.in,z.dataset.i)).filter(z=>z&&(seen.has(z.id)?(twice=true,false):seen.add(z.id)))}out.push(x)}));b.items=out});
 $$('.tb-tool').forEach(r=>$$(".tb-th",r).forEach(z=>z.dataset.in=r.dataset.i));if(twice)go();else nums()}
const nums=()=>{$$("[data-drw]").forEach(D=>{const c=$$(".tb-tool",D).length,h=$(".tb-dn",D);if(h)h.textContent=c;const p=$(".tb-in>.note",D);if(p)p.hidden=!!c});$$(".tb-tool").forEach(r=>{const t=$(".tb-tog",r);if(t)t.textContent=inside($$(".tb-th",r).length,ADMIN())})};
function drDropped(D){const ids=$$("[data-drw]").map(x=>x.dataset.drw),n=+D.closest("[data-box]").dataset.box;save(s=>s.boxes.find(b=>b.n===n).dr.sort((a,b)=>ids.indexOf(a.id)-ids.indexOf(b.id)))}
document.addEventListener("keydown",e=>{const g=e.target.closest&&e.target.closest("[data-dgrip]");if(!g||!/^Arrow/.test(e.key))return;e.preventDefault();const D=g.closest("[data-drw]"),f=/Left|Up/.test(e.key),o=f?D.previousElementSibling:D.nextElementSibling;if(o&&o.dataset.drw){f?o.before(D):o.after(D);drDropped(D);g.focus()}});
document.addEventListener("pointerdown",e=>{const g=e.target.closest&&e.target.closest("#view [data-dgrip]");if(!g)return;e.preventDefault();const D=g.closest("[data-drw]"),B=D.parentNode;B.classList.add("fold");D.classList.add("drag");scrollBy(0,D.getBoundingClientRect().top-e.clientY+30);let y=e.clientY,moved=false,raf;
 const at=()=>{const m=D.getBoundingClientRect();if(y>=m.top&&y<=m.bottom)return;const o=$$("[data-drw]",B).find(z=>{const r=z.getBoundingClientRect();return z!==D&&z.dataset.drw&&y>r.top&&y<r.bottom});if(o){const r=o.getBoundingClientRect();if(r.top>m.top)o.after(D);else o.before(D);moved=true}};
 const tick=()=>{const d=y<90?-12:y>innerHeight-90?12:0;if(d){scrollBy(0,d);at()}raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick);
 const mv=v=>{y=v.clientY;at()},up=()=>{cancelAnimationFrame(raf);removeEventListener("pointermove",mv);removeEventListener("pointerup",up);removeEventListener("pointercancel",up);B.classList.remove("fold");D.classList.remove("drag");if(moved)drDropped(D)};addEventListener("pointermove",mv);addEventListener("pointerup",up);addEventListener("pointercancel",up)});
document.addEventListener("pointerdown",e=>{const g=e.target.closest&&e.target.closest("#view [data-grip]");if(!g)return;e.preventDefault();const c=g.closest(RW),G=c.closest("[data-own]");if(!G)return;const lv=lvl(c);c.classList.add("drag");let y=e.clientY,x=e.clientX,raf,moved=false;
 const at=()=>{const el=document.elementFromPoint(x,y);let o=el&&el.closest(RW);while(o&&lvl(o)!==lv)o=o.parentNode.closest(RW);
  /* over an empty list: a drawer for tools, an open tool for things inside */
  const D=el&&(lv==="in"?el.closest(".tb-tool.open"):lv==="tool"?el.closest("[data-drw]"):null);
  if(D&&!o&&!D.contains(c)){$(`[data-lv="${lv}"]`,D).appendChild(c);moved=true}else if(o&&o!==c&&(G.contains(o)||D)){const r=o.getBoundingClientRect();(r.width>G.clientWidth*.7?y>r.top+r.height/2:x>r.left+r.width/2)?o.after(c):o.before(c);moved=true}};
 const tick=()=>{const d=y<90?-14:y>innerHeight-90?14:0;if(d){scrollBy(0,d);at()}raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick);
 const mv=v=>{x=v.clientX;y=v.clientY;at()},up=()=>{cancelAnimationFrame(raf);removeEventListener("pointermove",mv);removeEventListener("pointerup",up);removeEventListener("pointercancel",up);c.classList.remove("drag");if(moved)dropped(c)};addEventListener("pointermove",mv);addEventListener("pointerup",up);addEventListener("pointercancel",up)});

/* ---------- taps ---------- */
const lookMine=id=>{const on=inMine(id);$$(`[data-i="${CSS.escape(id)}"] .mm-add`).forEach(b=>{if(b.closest("[data-i]").dataset.i!==id)return;b.classList.toggle("on",on);b.setAttribute("aria-pressed",on);b.textContent=b.closest("tr")?(on?"In":"Add"):on?"In my picks":"Add to my picks"});crumbs();if(window.PageEditor&&PageEditor.refresh)PageEditor.refresh()};
document.addEventListener("click",e=>{
 $$(".tb-pick[open]").forEach(d=>{if(!d.contains(e.target))d.open=false});
 const h1=e.target.closest(".mast h1[data-go]");if(h1&&!EDITING()){location.hash="";return}
 const b=e.target.closest("button");if(!b)return;const D=b.dataset;
 if(D.go!==undefined){if(H()===D.go)go();else location.hash=D.go;return}
 if(D.view){F.view=D.view;store.set("view",D.view);SHOW=48;$$("[data-view]").forEach(x=>{const on=x.dataset.view===D.view;x.classList.toggle("on",on);x.setAttribute("aria-pressed",on)});LIST&&LIST();return}
 if(D.topic!==undefined){const was=b.classList.contains("on");$$("[data-topic]").forEach(x=>{const on=x===b&&!was;x.classList.toggle("on",on);x.setAttribute("aria-pressed",on)});ANY=was?null:TOPICS[+D.topic][1];SHOW=48;LIST&&LIST();return}
 if(D.tag!==undefined&&!EDITING()){if(!LIST)return;const p=$('[data-pick="t"]');F.t=new Set([D.tag]);SHOW=48;if(p){$$("input[type=checkbox]",p).forEach(i=>i.checked=F.t.has(i.value));sum(p,F.t)}LIST();const l=$("#mm-list");if(l&&l.getBoundingClientRect().top<0)l.scrollIntoView();return}
 const a=D.act,c=b.closest("[data-i]"),x=c&&ON.get(c.dataset.i);if(!a)return;
 if(a==="mine"){const id=c.dataset.i,on=inMine(id),old=ME.slice();ME=on?ME.filter(y=>y.id!==id):ME.concat(snapOf(x));keepMine();lookMine(id);if(H()==="mine")minePage();toast(on?"Out of your picks.":"In your picks.",on?()=>{ME=old;keepMine();go()}:0);return}
 if(a==="opent"){const id=c.dataset.i,on=!OPENT.has(id);on?OPENT.add(id):OPENT.delete(id);c.classList.toggle("open",on);b.setAttribute("aria-expanded",on);return}
 if(a==="more"){SHOW+=72;LIST();return}
 if(a==="clearq"){clearF();ANY=null;go();return}
 if(a==="onebox"){F.box=new Set([+D.n]);const p=$('[data-pick="box"]');if(p){$$("input[type=checkbox]",p).forEach(i=>i.checked=i.value===D.n);sum(p,F.box)}LIST();$("#tb-tools").scrollIntoView();return}
 if(a==="again"){go();return}
 if(a==="print"){window.print();return}
 if(a==="hidestart"||a==="showstart"){store.set("hidestart",a==="hidestart");go();return}
 if(a==="tour"){TOUR.on=true;TOUR.i=0;tourGo();return}
 if(a==="take"){const L=unpacked(H().slice(6));L.forEach(y=>{if(!inMine(y.id))ME.push(snapOf(y))});keepMine();location.hash="mine";toast("Added to your picks.");return}
 if(a==="send"){const u=location.origin+location.pathname+"#share="+packed();navigator.clipboard.writeText(u).then(()=>toast("Link copied."),()=>prompt("Copy this link:",u));return}
 if(a==="empty"){const old=ME;ME=[];keepMine();go();toast("Your picks are empty.",()=>{ME=old;keepMine();go()});return}
 if(a==="newbox"){asAdmin(()=>newBox());return}
 if(a==="build"){asAdmin(()=>{});return}
 if(a==="put"&&x){asAdmin(()=>putIn(x));return}
 if(!ADMIN())return;
 const bn=+(/^u(\d+)/.exec(H())||[])[1],dw=(b.closest("[data-drw]")||{dataset:{}}).dataset.drw,tl=b.closest(".tb-tool"),at=tl?"t:"+tl.dataset.i:"d:"+(dw||"");
 if(a==="keepbox")newBox({items:ME});else if(a==="addown")addOwn(bn,at);else if(a==="addtool")addTool(bn,at);else if(a==="addsheet")TBS.make({n:bn,at});else if(a==="seticon")setIcon(bn,c.dataset.i);else if(a==="pull")pullBox(bn,at);else if(a==="setbox")setBoxLook(bn);else if(a==="samebox")newBox({dr:own().find(y=>y.n===bn).dr});
 else if(a==="adddr"){const id="d"+Date.now().toString(36);save(s=>s.boxes.find(y=>y.n===bn).dr.push({id,t:"New sub skill",p:""}));go();const h=$(`[data-drw="${id}"] h3`);if(h){h.scrollIntoView({block:"center"});h.focus();getSelection().selectAllChildren(h)}}
 else if(a==="deldr"){save(s=>{const z=s.boxes.find(w=>w.n===bn);z.dr=z.dr.filter(w=>w.id!==dw);z.items.forEach(w=>{if(w.dr===dw)w.dr=""})},"Drawer removed. Its tools are still in the toolbox.");go()}
 else if(a==="addnote"){const id="note:"+Date.now().toString(36);save(s=>putAt(s.boxes.find(y=>y.n===bn),{id,own:1,b:bn,t:"New note",d:"",k:"Note"},at));go();const h=$(`[data-i="${id}"] [data-f="t"]`);if(h){h.scrollIntoView({block:"center"});h.focus();getSelection().selectAllChildren(h)}}
 else if(a==="hide1"){save(s=>{s.hid=[...new Set((s.hid||[]).concat(c.dataset.i))]},"Hidden from this site.");go()}
 else if(a==="show1"){const id=b.closest("[data-h]").dataset.h;save(s=>{s.hid=s.hid.filter(y=>y!==id)},"Put back.");go()}
 else if(a==="delown"){const id=c.dataset.i,p=c.dataset.in;save(s=>{const y=s.boxes.find(z=>z.n===bn),h=p===undefined?y:y.items.find(z=>z.id===p),k=p===undefined?"items":"in";h[k]=h[k].filter(z=>z.id!==id)},"Removed.");go()}
 else if(a==="delbox"){const n=+/^u(\d+)/.exec(H())[1];if(save(s=>{s.boxes=s.boxes.filter(y=>y.n!==n)},"Toolbox removed."))location.hash=""}});
const sum=(p,set)=>{const s=$("summary",p),b=$("b",s);if(b)b.remove();if(set.size)s.insertAdjacentHTML("beforeend",` <b>${set.size}</b>`)};
document.addEventListener("input",e=>{const t=e.target;if(t.matches("#view [data-q]")){F.q=t.value;SHOW=48;clearTimeout(LT);LT=setTimeout(()=>LIST&&LIST(),120)}
 else if(t.matches("[data-pf]")){const w=t.value.trim().toLowerCase();$$("label",t.parentNode).forEach(l=>l.hidden=!l.textContent.toLowerCase().includes(w))}});let LT;
document.addEventListener("change",e=>{const t=e.target,p=t.closest&&t.closest(".tb-pick");if(!p||t.type!=="checkbox")return;const k=p.dataset.pick,v=k==="box"?+t.value:t.value;t.checked?F[k].add(v):F[k].delete(v);sum(p,F[k]);SHOW=48;LIST&&LIST()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){const d=$(".tb-pick[open]");if(d){d.open=false;$("summary",d).focus()}}});

/* ---------- pages ---------- */
let LAST=null;
function go(){syncUT();const y=scrollY,h=H();let m;LIST=null;crumbs();
 if(!h||h==="admin"){TURN++;home()}else if((m=/^u(\d+)(?:-(.+))?$/.exec(h))&&box(m[1]))+m[1]===TBS.N?location.replace("#sheets"):boxPage(+m[1],m[2]);else if(h==="bank"||h==="all")bankPage();else if(h==="sheets"){const me=++TURN;TBS.bankPage(()=>me===TURN)}else if((m=/^s-(.+)$/.exec(h))){TURN++;TBS.sheetPage(m[1])}else if(h==="mine")minePage();else if(/^share=/.test(h))minePage(unpacked(h.slice(6)));else if(h==="help")help();else{TURN++;home()}
 scrollTo(0,h===LAST?y:0);LAST=h}
window.route=go;window.YCH_APP={UT,EXTRA:[],get redraw(){return go}};
addEventListener("hashchange",()=>{clearF();ANY=null;const d=$("#mm-dlg");if(d&&d.open)d.close();TBS.reset();go()});
TBS.init({esc,save,site:SITE,ADMIN,HERS,asAdmin,V,H,go:()=>go(),GRIP,art,setCat,box,tname,BG,tools,results,shown,list:f=>{LIST=f;LIST()},dlg,bad,icons,wireIcons,link,toolOf,putAt,takeOut,putIn,toast});
let was=EDITING()+"|"+ADMIN();new MutationObserver(()=>{const n=EDITING()+"|"+ADMIN();if(n!==was){was=n;go()}}).observe(document.documentElement,{attributes:true,attributeFilter:["class"]});
go();
})();
