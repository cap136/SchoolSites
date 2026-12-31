/* Meaning Making Media: pages. The bank is data/bank.js; words, order and new examples changed on the site save in data/site.js (bank, books, themes).
   #  home   #u3 a topic (-q questions, -clips, -idea)   #bank  #t-the-office one title   #list Plans   #cards discussion cards
   #talk  #check  #books  #training  #drop My bank (admin)  #story Storybooks (story.js)  #thoughts My Thoughts (admin)  #help */
(function(){
"use strict";
const B=window.MMM_BANK,BK=window.MMM_BOOKS;
const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const clone=o=>JSON.parse(JSON.stringify(o));
const YE=()=>window.YCH_EDIT||{},ADMIN=()=>!!(YE().isAdmin&&YE().isAdmin()),EDITING=()=>ADMIN()&&document.documentElement.classList.contains("pe-on");
const SITE=()=>YE().site||window.YCH_SITE||{};
const store={get(k,d){try{const v=localStorage.getItem("mmm-"+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem("mmm-"+k,JSON.stringify(v))}catch(e){}}};
const V=()=>document.getElementById("view"),H=()=>decodeURIComponent((location.hash||"").slice(1));
const slug=s=>s.toLowerCase().replace(/&/g,"and").replace(/['’.!?"“”,:()]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const GRIP='<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.8"/><circle cx="15" cy="6" r="1.8"/><circle cx="9" cy="12" r="1.8"/><circle cx="15" cy="12" r="1.8"/><circle cx="9" cy="18" r="1.8"/><circle cx="15" cy="18" r="1.8"/></svg>';
const PLAY='<svg viewBox="0 0 60 60" width="54" height="54" aria-hidden="true"><circle cx="30" cy="30" r="27" fill="#13201f" stroke="#fff" stroke-width="3"/><path d="M24 18l20 12-20 12z" fill="#fff"/></svg>';
let redraw=null,TT;
function toast(m,undo){let t=$("#mm-toast");if(!t){t=document.createElement("div");t.id="mm-toast";t.className="lan-toast pe-free";t.setAttribute("role","status");document.body.appendChild(t)}t.innerHTML=esc(m)+(undo?' <button type="button">Undo</button>':"");t.style.pointerEvents=undo?"auto":"";if(undo)t.querySelector("button").onclick=()=>{undo();t.classList.remove("on")};t.classList.add("on");clearTimeout(TT);TT=setTimeout(()=>t.classList.remove("on"),undo?7000:3000)}

/* ---------- topics: colors and pictures ---------- */
const st='stroke="#13201f" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"',svg=(b,x)=>`<svg viewBox="0 0 120 120" aria-hidden="true"${x||""}>${b}</svg>`;
const LOOK={
 1:["#2f6fe0","#dce7ff",`<circle cx="38" cy="34" r="16" fill="#ffd23f" ${st}/><path d="M12 104V78c0-14 10-22 26-22s26 8 26 22v26z" fill="#4b8bff" ${st}/><circle cx="86" cy="46" r="13" fill="#ffb37a" ${st}/><path d="M66 104V82c0-11 8-18 20-18s20 7 20 18v22z" fill="#26de81" ${st}/>`],
 2:["#7a48d6","#e7dcfa",`<rect x="12" y="22" width="96" height="64" rx="8" fill="#fff" ${st}/><path d="M24 74c14-30 24-30 36-8s24 14 36-22" fill="none" ${st}/><path d="M44 104h32M60 86v18" ${st}/><path d="M20 14l80 84" stroke="#ff5a5f" stroke-width="9" stroke-linecap="round"/>`],
 3:["#d9a400","#fff0bf",`<path d="M10 104V60l24-18 24 18v44z" fill="#ffd23f" ${st}/><path d="M26 104V80h16v24" fill="#fff" ${st}/><path d="M66 104V26h44v78z" fill="#7fd9ab" ${st}/><path d="M78 42h8M78 58h8M78 74h8M94 42h6M94 58h6M94 74h6" ${st}/><path d="M4 104h112" ${st}/>`],
 4:["#e23d48","#ffdcde",`<path d="M58 18c-10-10-28-4-28 10-14 2-18 18-8 26-8 10-2 24 10 26 2 14 18 18 26 8zM62 18c10-10 28-4 28 10 14 2 18 18 8 26 8 10 2 24-10 26-2 14-18 18-26 8z" fill="#f78fb3" ${st}/><path d="M60 18v72M42 38c6 0 10 4 10 10M78 38c-6 0-10 4-10 10M40 66c6 0 10-4 12-8M80 66c-6 0-10-4-12-8" fill="none" ${st}/>`],
 5:["#1fa86a","#d3f3e2",`<path d="M60 102C20 76 10 56 14 38c4-18 30-22 46 0 16-22 42-18 46 0 4 18-6 38-46 64z" fill="#7fd9ab" ${st}/><path d="M42 54l12 12 24-26" fill="none" ${st}/>`],
 6:["#c93a9c","#f8dbef",`<path d="M22 22h76v36c0 28-20 42-38 50-18-8-38-22-38-50z" fill="#f78fb3" ${st}/><path d="M42 48h.1M78 48h.1" stroke="#13201f" stroke-width="9" stroke-linecap="round"/><path d="M42 72c10 10 26 10 36 0" fill="none" ${st}/>`],
 7:["#f37321","#ffe2cc",`<path d="M14 62h92" ${st}/><circle cx="28" cy="62" r="15" fill="#26de81" ${st}/><circle cx="60" cy="62" r="15" fill="#ffd23f" ${st}/><circle cx="92" cy="62" r="15" fill="#ff5a5f" ${st}/><path d="M60 22l5 10 11 1-8 8 2 11-10-5-10 5 2-11-8-8 11-1z" fill="#fff" ${st}/>`],
 8:["#0f9aa8","#cff0f3",`<path d="M60 106V60" ${st}/><path d="M60 62C30 62 16 46 20 22c24-2 40 12 40 40z" fill="#7bd389" ${st}/><path d="M60 74c24 0 38-12 36-34-22-2-36 10-36 34z" fill="#3dc1d3" ${st}/><path d="M36 106h48" ${st}/>`],
 9:["#3a7d2c","#e0f0d3",`<path d="M14 20h62v40H44L28 74V60H14z" fill="#fff" ${st}/><path d="M106 48H64v36h14v14l14-14h14z" fill="#a3cb38" ${st}/><path d="M28 34h34M28 46h20" ${st}/>`],
 10:["#c0392b","#ffe0d6",`<path d="M18 48v26h18l34 24V24L36 48z" fill="#ff8a3d" ${st}/><path d="M84 42c8 10 8 28 0 38M96 30c16 18 16 44 0 62" fill="none" ${st}/>`],
 11:["#8a5a32","#f1e3d6",`<circle cx="76" cy="44" r="30" fill="#fff" ${st}/><circle cx="76" cy="44" r="17" fill="#ff5a5f" ${st}/><circle cx="76" cy="44" r="4" fill="#13201f"/><path d="M10 110l62-62M10 110l4-18M10 110l18-4" fill="none" ${st}/>`],
 12:["#4b5fd6","#e0e4ff",`<path d="M34 86c-16 0-24-10-24-20s8-18 18-18c2-16 14-26 30-26 18 0 28 12 30 24 12 0 20 8 20 20s-8 20-20 20z" fill="#fff" ${st}/><circle cx="38" cy="100" r="6" fill="#fff" ${st}/><circle cx="24" cy="112" r="3" fill="#fff" ${st}/><path d="M50 50c2-12 20-12 20 0 0 8-10 8-10 16M60 76h.1" fill="none" ${st}/>`],
 13:["#b3261e","#ffd9d4",`<path d="M34 40h52l-6 66H40z" fill="#8eb0f2" ${st}/><path d="M28 40h64M44 28c-4-8 4-12 0-20M60 28c-4-8 4-12 0-20M76 28c-4-8 4-12 0-20" fill="none" ${st}/><path d="M38 66h44" ${st}/>`],
 14:["#027dc7","#d6ecfb",`<path d="M60 12c-22 0-36 16-36 34 0 14 8 20 14 28v12h44V74c6-8 14-14 14-28 0-18-14-34-36-34z" fill="#ffd23f" ${st}/><path d="M44 98h32M50 110h20M60 74V52M48 46l12 8 12-8" fill="none" ${st}/>`],
 15:["#5b6b7d","#e3e8ef",`<circle cx="60" cy="62" r="24" fill="#fff" ${st}/><path d="M60 50v24M48 62h24" ${st}/><circle cx="60" cy="18" r="10" fill="#ff8a3d" ${st}/><circle cx="60" cy="106" r="10" fill="#26de81" ${st}/><circle cx="16" cy="62" r="10" fill="#4b8bff" ${st}/><circle cx="104" cy="62" r="10" fill="#f78fb3" ${st}/>`],
 16:["#8b238f","#f0dcf2",`<path d="M60 26C46 16 26 14 12 18v72c16-4 34-2 48 8zM60 26c14-10 34-12 48-8v72c-16-4-34-2-48 8z" fill="#fff" ${st}/><path d="M60 26v72" ${st}/><path d="M74 44l20 12-20 12z" fill="#ff5a5f" ${st}/>`],
 17:["#2f7d4f","#d9f0df",`<path d="M34 84c-16 0-24-10-24-22 0-10 6-18 14-20 0-16 12-26 26-26s26 10 26 26c8 2 14 10 14 20 0 12-8 22-24 22z" fill="#7bd389" ${st}/><path d="M50 108V62M50 78l12-10" fill="none" ${st}/><path d="M72 90h40M72 78h40M78 90v18M106 90v18" fill="none" ${st}/><path d="M8 108h104" ${st}/>`]};
const UT={};Object.keys(LOOK).forEach(n=>UT[n]={bg:LOOK[n][1]});
/* edit.js renames topics through these */
window.PE=B.topics.map(t=>({n:t.n,t:t.t,d:t.d,lessons:[]}));
const topic=n=>B.topics.find(t=>t.n===+n);
const tname=n=>((SITE().themes||{})[n]||{}).name||topic(n).t,tsub=n=>((SITE().themes||{})[n]||{}).sub||topic(n).d;
const COL=n=>LOOK[n][0],BG=n=>UT[n].bg,art=n=>svg(LOOK[n][2]);

/* ---------- the bank: the starting list plus what was changed on the site ---------- */
const TI=new Map(B.titles.map(t=>[t.t,t]));
const blankS=()=>({over:{},add:[],ord:{},groups:{},newg:[],titles:{}});
const S0=()=>Object.assign(blankS(),clone(SITE().bank||{}));
let CK="",CD=null;
function data(){const s=SITE().bank||{},k=(SITE().t||0)+"|"+Object.keys(s.over||{}).length+"|"+(s.add||[]).length+"|"+ADMIN();if(CD&&k===CK&&!EDITING())return CD;CK=k;
 const o=s.over||{},all=B.items.concat(s.add||[]).map(x=>o[x.id]?Object.assign({},x,o[x.id]):x).filter(x=>!x.del);
 const groups=[];B.topics.forEach(t=>{t.g.forEach(g=>groups.push(Object.assign({n:t.n},g,(s.groups||{})[g.id]||{})));(s.newg||[]).filter(g=>g.n===t.n).forEach(g=>groups.push(Object.assign({},g,(s.groups||{})[g.id]||{})))});
 const titles=new Map();all.forEach(x=>{if(!titles.has(x.t))titles.set(x.t,Object.assign({id:slug(x.t),t:x.t,k:x.k||"Other",y:"",a:[],n:""},TI.get(x.t)||{},(s.titles||{})[x.t]||{},{items:[]}));titles.get(x.t).items.push(x)});
 CD={items:all,groups:groups.filter(g=>!g.del),titles:[...titles.values()].sort((a,b)=>nk(a.t).localeCompare(nk(b.t)))};return CD}
const nk=t=>t.replace(/^(the|a) /i,"").replace(/^["“]/,"");
window.MMM_DATA=()=>data();window.MMM_TN=n=>tname(n);
const info=x=>data().titles.find(t=>t.t===x.t)||{k:"Other",y:"",a:[],n:""};
const save=(f,msg)=>{const s=S0(),before=SITE().bank?clone(SITE().bank):undefined;f(s);if(!YE().setBank||!YE().setBank(s)){toast("Sign in with Admin to change this.");return}CD=null;if(msg)toast(msg,()=>{YE().setBank(before||blankS());CD=null;go()})};
const setF=(id,k,v)=>save(s=>{const a=s.add.find(x=>x.id===id);if(a)a[k]=v;else(s.over[id]=s.over[id]||{})[k]=v});
const inTopic=(x,n)=>x.n===n||(x.also||[]).includes(n);
const order=(gid,L)=>{const o=(SITE().bank||{}).ord||{},k=o[gid];return k?L.slice().sort((a,b)=>{const i=k.indexOf(a.id),j=k.indexOf(b.id);return (i<0?999:i)-(j<0?999:j)}):L};
const yt=u=>{const m=/(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/.exec(u||"");return m?m[1]:""};
const clip=x=>(x.l||[]).find(l=>yt(l[1]));

/* ---------- Plans (this device) ---------- */
let ME=store.get("list",[]);const inList=id=>ME.includes(id),keepList=()=>store.set("list",ME);

/* ---------- top tabs ---------- */
const HOME='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/></svg>';
/* her own tabs come first; the pages made for other people fold away (they open by themselves when she is on one, or editing) */
let PUBO=store.get("pub",false);const WK=k=>!ADMIN()||/^(catalog|drop|time|story|thoughts|examples)$/.test(k),PUB=()=>PUBO||EDITING()||!/^(catalog|drop|time|story|thoughts|examples|ex-)/.test(H());
function crumbs(){const h=H(),home=!h,T=[...(ADMIN()?[["catalog","Catalog"],["drop","Board"],["time","Timelines"],["story","Storybooks"],["thoughts","My Thoughts"],["examples","Examples"]]:[]),["bank","Media bank"],["list",`Plans${ME.length?" ("+ME.length+")":""}`],["cards","Discussion cards"],["talk","Talk about it"],["books","Books and sources"],["check","Before you show it"]];
 if(window.YCH_TRAIN&&window.YCH_TRAIN.show())T.push(["training","Trainings"]);
 $("#crumbs").innerHTML=(home&&!EDITING()?"":`<button data-go="" class="homeb"${home?' aria-current="page"':""}>${HOME}Home</button>`)+T.map(([k,t],i)=>`<button class="${i?"reqb2":"reqb"}${WK(k)?"":" pubt"}" data-go="${k}">${esc(t)}</button>`).join("")+`<button class="reqb2 helpb${ADMIN()?" pubt":""}" data-go="help">Help</button>${ADMIN()&&!EDITING()?`<button type="button" class="reqb2 pubb" data-act="pub" aria-expanded="${PUB()}">${PUB()?"Hide the pages for others":"Pages for others"}</button>`:""}`;$("#crumbs").classList.toggle("pub",!ADMIN()||PUB());if(window.MMM_CAT)window.MMM_CAT.look();
 $$("#crumbs button[data-go]").forEach(b=>{const k=b.dataset.go;if(k&&(h===k||h.startsWith(k+"-")||(k==="bank"&&/^[tx]-/.test(h))||(k==="examples"&&/^ex-/.test(h))))b.setAttribute("aria-current","page")})}
const setCat=n=>{const v=V();v.classList.toggle("catc",!!n);if(n){v.style.setProperty("--cat",COL(n));v.style.setProperty("--catbg",BG(n))}else{v.style.removeProperty("--cat");v.style.removeProperty("--catbg")}};

/* ---------- home ---------- */
function home(){setCat(0);const D=data();
 const start=store.get("hidestart",false)?`<p class="noprint" style="margin:10px 0 0"><button class="starthide" data-act="showstart">Show "Start here"</button></p>`:`<section class="start noprint" aria-label="Start here"><h2>Start here</h2><p>What are you looking for?</p><div class="sgrid">
 <div class="scard"><h3>An idea to teach</h3><p>Pick a topic below. Each one has examples, questions and clips.</p><button class="btn" data-go="u1">Open a topic</button></div>
 <div class="scard"><h3>A show, movie or book</h3><p>The bank lists every title and everything it can be used for.</p><button class="btn" data-go="bank">Open the media bank</button></div>
 <div class="scard"><h3>Something to hand out</h3><p>Print discussion cards for a topic, or for the examples you saved.</p><button class="btn" data-go="cards">Make discussion cards</button></div></div>
 <button class="starthide" data-act="hidestart">Hide "Start here"</button></section>`;
 V().innerHTML=start+`<div class="noprint snapbar" data-snap="quick"><button class="btn alt" data-go="bank"><span data-tn="bank">Media bank</span></button><button class="btn alt" data-go="cards"><span data-tn="cards">Discussion cards</span></button><button class="btn alt" data-go="talk"><span data-tn="talk">Talk about it</span></button><button class="btn alt" data-go="check"><span data-tn="check">Before you show it</span></button></div>
 <h2 class="lsec" style="margin-top:6px">Pick a topic</h2><div class="grid">${B.topics.map(t=>{const n=D.items.filter(x=>inTopic(x,t.n)).length;return `<button data-go="u${t.n}" class="tile utile" style="background:${BG(t.n)};color:#13201f;padding-right:96px;box-shadow:inset 0 12px 0 ${COL(t.n)},7px 7px 0 var(--line)"><span class="mm-art" aria-hidden="true">${art(t.n)}</span><h3 style="margin-top:10px" data-bind="tn:${t.n}:name">${esc(tname(t.n))}</h3><p data-bind="tf:${t.n}:sub">${esc(tsub(t.n))}</p><span class="stars">${n} examples</span></button>`}).join("")}</div>`}

/* ---------- one example ---------- */
const KCOL={"TV show":"#027dc7",Movie:"#c93a9c",Book:"#1fa86a","Real life":"#5b6b7d",Talk:"#8a5a32"};
const yr=y=>String(y||"").replace(/[-–]$/," on");
const kcol=k=>KCOL[k]||(/Book/.test(k)?"#1fa86a":/Movie|film|Documentary|Special/i.test(k)?"#c93a9c":/TV|Reality/.test(k)?"#027dc7":"#5b6b7d");
function linkRow(x){const c=clip(x);return (x.l||[]).filter(l=>l!==c).map(l=>`<a class="lnk" href="${esc(l[1])}" target="_blank" rel="noopener">${esc(l[0])}</a>`).join("")+(!(x.l||[]).length&&/TV|Reality|Movie|film|Documentary|Special/i.test(info(x).k)?`<a class="lnk" href="https://www.youtube.com/results?search_query=${encodeURIComponent((x.t+" "+x.s.replace(/\(S\d+E\d+\)/,"")).replace(/["“”:]/g," ").replace(/\s+/g," ").trim())}" target="_blank" rel="noopener">Search YouTube</a>`:"")}
function thumb(x){const c=clip(x);return c?`<a class="tr-v" href="${esc(c[1])}" target="_blank" rel="noopener" data-title="${esc(x.t+": "+x.s)}" aria-label="Watch: ${esc(x.t+", "+x.s)}"><img src="https://i.ytimg.com/vi/${yt(c[1])}/mqdefault.jpg" alt="" loading="lazy">${PLAY}</a>`:""}
function card(x,o){o=o||{};const m=info(x),ed=o.ed,E=(k,ph)=>ed?` class="shop-ed" contenteditable="true" spellcheck="true" data-f="${k}" data-ph="${ph}"`:"";
 return `<article class="mm-c" data-i="${esc(x.id)}">${ed?`<div class="mm-tools"><span class="shop-grip" data-grip role="button" tabindex="0" aria-label="Drag to move">${GRIP}</span><button type="button" class="tr-a" data-act="delx">Remove</button></div>`:""}
 ${x.v?`<span class="mm-v v${x.v.slice(-6)==="always"?1:x.v==="Sometimes"?2:3}">${esc(x.v)}</span>`:""}${thumb(x)}
 <div class="mm-h"><h4${E("t","Title")}>${ed||o.noTitle?esc(o.noTitle?x.s||x.t:x.t):`<a href="#t-${esc(slug(x.t))}">${esc(x.t)}</a>`}</h4>${o.noTitle?"":`<b${E("s","Scene or character")}>${esc(x.s)}</b>`}</div>
 <p${E("w","What happens")}>${esc(x.w)}</p>${x.q||ed?`<p class="mm-q"><span${E("q","A question to ask")}>${esc(x.q||"")}</span></p>`:""}
 <p class="mm-m"><i style="--k:${kcol(m.k)}">${esc(m.k)}</i>${esc([yr(m.y),(m.a||[]).join(", ")].filter(Boolean).join(" · "))}</p>
 ${m.n&&!o.noNote?`<p class="msafe">${esc(m.n)}</p>`:""}${x.c?`<p class="msafe">Check this one first. The scene hasn't been confirmed.</p>`:""}${x.gone&&!clip(x)?`<p class="msafe">The clip was taken down.</p>`:""}
 ${ed?`<details class="tr-tg"><summary>Topics, link and more</summary><div class="tr-tl">${B.topics.map(t=>`<label><input type="checkbox" data-top="${t.n}"${inTopic(x,t.n)?" checked":""}${x.n===t.n?" disabled":""}> ${esc(tname(t.n))}</label>`).join("")}</div><label class="sup-nl"><span>Link to a clip or article</span><input data-url inputmode="url" value="${esc((x.l&&x.l[0]||["",""])[1])}" placeholder="Paste a link"></label></details>`:""}
 <div class="mm-a noprint">${linkRow(x)}<button type="button" class="lnk mm-add${inList(x.id)?" on":""}" data-act="list" aria-pressed="${inList(x.id)}">${inList(x.id)?"In my plans":"Add to my plans"}</button>${ADMIN()?`<button type="button" class="lnk mm-keep${KEPT(x.id)?" on":""}" data-act="keepx">${KEPT(x.id)?"In my bank":"Add to my bank"}</button>`:""}</div></article>`}
/* My bank (drop.js) */
const DZ=()=>window.YCH_DROP||{},KEPT=id=>!!(DZ().has&&DZ().has(id)),keepLook=()=>$$(".mm-keep").forEach(b=>{const on=KEPT(b.closest("[data-i]").dataset.i);b.classList.toggle("on",on);b.textContent=on?"In my bank":"Add to my bank"});
function keepx(id){if(KEPT(id)){location.hash="drop";return}const x=data().items.find(y=>y.id===id),c=clip(x);if(!x||!DZ().addMedia)return;DZ().addMedia({id,t:x.t,s:x.s,w:x.w,q:x.q,url:c?c[1]:location.origin+location.pathname+"#t-"+slug(x.t),cover:c?`https://i.ytimg.com/vi/${yt(c[1])}/hqdefault.jpg`:""}).then(undo=>{keepLook();toast("Added to your Board, under To sort.",()=>{undo&&undo();keepLook()})})}

/* ---------- a topic ---------- */
let Q="",KF="",AF="";
const words=()=>Q.trim().toLowerCase().split(/\s+/).filter(Boolean);
const hit=x=>{const m=info(x),t=[x.t,x.s,x.w,x.q,m.k,x.idea,tname(x.n)].join(" ").toLowerCase();return words().every(w=>t.includes(w))&&(!KF||(KF==="clip"?!!clip(x):kindIs(m.k,KF)))&&(!AF||(m.a||[]).includes(AF))};
const kindIs=(k,f)=>f==="tv"?/TV|Reality/.test(k):f==="movie"?/movie|film|Documentary|Special/i.test(k):f==="book"?/Book/.test(k):f==="talk"?/Talk|Real life/.test(k):true;
const KINDS=[["","All"],["movie","Movies"],["tv","TV"],["book","Books"],["clip","Has a clip"]];
const tools=(ph,kinds)=>`<div class="mtools noprint"><input type="search" data-q value="${esc(Q)}" placeholder="${ph}" aria-label="${ph}"><div class="mtypes" role="group" aria-label="Kind">${(kinds||KINDS).map(([k,t])=>`<button type="button" class="chipb${KF===k?" on":""}" data-k="${k}" aria-pressed="${KF===k}">${t}</button>`).join("")}</div><label class="mm-age"><span>For</span><select data-age><option value="">Everyone</option>${["Kids","Teens","Adults"].map(a=>`<option${AF===a?" selected":""}>${a}</option>`).join("")}</select></label></div>`;
const TV=[["","Examples"],["q","Questions"],["clips","Clips"],["idea","The big idea"]];
function cover(t,sub){return `<section class="ucover" style="background:${BG(t.n)};box-shadow:inset 0 -14px 0 ${COL(t.n)},6px 6px 0 var(--line)"><div class="unum long" data-bind="tn:${t.n}:name">${esc(tname(t.n))}</div><p data-bind="tf:${t.n}:sub">${esc(sub||tsub(t.n))}</p><span class="art" aria-hidden="true">${art(t.n)}</span></section>`}
function topicPage(n,v){const t=topic(n);setCat(n);v=v||"";const D=data(),L=D.items.filter(x=>inTopic(x,n)),nc=L.filter(clip).length,ed=EDITING();
 const menu=`<div class="umenu noprint">${TV.filter(([k])=>k!=="clips"||nc).map(([k,x])=>`<button data-go="u${n}${k?"-"+k:""}"${k===v?' class="on" aria-current="page"':""}>${x}${k==="clips"?` (${nc})`:""}</button>`).join("")}<button data-go="cards-u${n}">Print cards</button></div>`;
 let body="";
 if(v==="q")body=`<div class="mm-qs">${t.q.map(q=>`<p>${esc(q)}</p>`).join("")}</div><h3 class="lsec">Asked in the examples</h3><ul class="mm-ql">${L.filter(x=>x.q).map(x=>`<li><b>${esc(x.t)}</b>${esc(x.q)}</li>`).join("")}</ul><p class="noprint"><button class="btn ghost" data-act="print">Print these questions</button></p>`;
 else if(v==="idea")body=`<section class="card"><p style="font-size:19px;margin-top:0">${esc(t.big)}</p><p class="mm-key">${esc(t.key)}</p>${t.src?`<p class="note">${esc(t.src)} Its author allows any use of the scale with this citation.</p>`:""}${BK.books.filter(b=>b.n.includes(n)).length?`<h3 class="lsec">Where it comes from</h3><ul>${BK.books.filter(b=>b.n.includes(n)).map(b=>`<li><b>${esc(b.t)}</b>, ${esc(b.a)}</li>`).join("")}</ul><button class="btn ghost" data-go="books">Books and sources</button>`:""}</section>`;
 else body=`<div class="pe-free">${v==="clips"?"":tools("Search this topic")}<div id="mm-list"></div></div>`;
 V().innerHTML=cover(t)+menu+`<div class="upanel${t.spec?" mm-spec":""}">${body}</div>`;
 if(!v||v==="clips"){V().dataset.ed=ed?1:"";const list=()=>{const f=L.filter(x=>v==="clips"?clip(x):hit(x)),gs=D.groups.filter(g=>g.n===n);let h="";
   gs.forEach(g=>{const G=order(g.id,f.filter(x=>x.g===g.id));if(!G.length&&!(ed&&!words().length))return;h+=`<section class="mm-g" data-g="${esc(g.id)}"><h3 class="lsec${ed?" shop-ed":""}"${ed?' contenteditable="true" data-gf="t"':""}>${esc(g.t)}</h3>${g.d||ed?`<p class="lede${ed?" shop-ed":""}"${ed?' contenteditable="true" data-gf="d" data-ph="Add a line about this group"':""}>${esc(g.d)}</p>`:""}<div class="mm-grid">${G.map(x=>card(x,{ed})).join("")}</div>${ed?`<div class="row"><button type="button" class="btn ghost" data-act="addx">Add an example here</button>${G.length?"":`<button type="button" class="btn ghost" data-act="delg">Remove this group</button>`}</div>`:""}</section>`});
   const oth=f.filter(x=>x.n!==n);if(oth.length)h+=`<section class="mm-g"><h3 class="lsec">Also useful here</h3><p class="lede">From other topics.</p><div class="mm-grid">${oth.map(x=>card(x)).join("")}</div></section>`;
   if(ed)h+=`<button type="button" class="btn" data-act="addg" style="margin:10px 0 30px">New group</button>`;
   $("#mm-list").innerHTML=h||`<p class="note">Nothing matches. <button type="button" class="tr-a" data-act="clearq">Show everything</button></p>`};LIST=list;list()}}
let LIST=null;

/* ---------- the bank ---------- */
let BV="titles",TF=0;
function bank(){setCat(0);const D=data();
 V().innerHTML=`<section class="ucover noprint" style="background:var(--soft,#e6f3fb)"><div class="unum long"><span data-tn="bank">Media bank</span></div><h2>Every title, and what it can teach</h2><p>${D.titles.length} titles and ${D.items.length} examples. Tap a title to see all of its scenes.</p></section>
 <div class="pe-free"><div class="umenu noprint"><button type="button" data-bv="titles"${BV==="titles"?' class="on"':""} aria-pressed="${BV==="titles"}">By title</button><button type="button" data-bv="all"${BV==="all"?' class="on"':""} aria-pressed="${BV==="all"}">Every example</button>${ADMIN()?`<button type="button" data-act="addany">Add an example</button>`:""}</div>
 ${tools("Search titles, characters or ideas",[["","All"],["movie","Movies"],["tv","TV"],["book","Books"],["talk","Talks and real life"],["clip","Has a clip"]])}
 <label class="mm-top noprint"><span>Topic</span><select data-tf><option value="0">Every topic</option>${B.topics.map(t=>`<option value="${t.n}"${TF===t.n?" selected":""}>${esc(tname(t.n))}</option>`).join("")}</select></label><div id="mm-list"></div></div>`;
 LIST=()=>{const D=data(),f=D.items.filter(x=>hit(x)&&(!TF||inTopic(x,TF))),none=`<p class="note">Nothing matches. <button type="button" class="tr-a" data-act="clearq">Show everything</button></p>`;
  if(!f.length)return void($("#mm-list").innerHTML=none);
  if(BV==="all")return void($("#mm-list").innerHTML=`<p class="note" role="status">${f.length} example${f.length===1?"":"s"}</p><div class="mm-grid">${f.slice(0,SHOW).map(x=>card(x)).join("")}</div>${f.length>SHOW?`<button type="button" class="btn ghost" data-act="more" style="margin:16px 0">Show more</button>`:""}`);
  const by=new Map();f.forEach(x=>by.set(x.t,(by.get(x.t)||[]).concat(x)));const L=D.titles.filter(t=>by.has(t.t));
  $("#mm-list").innerHTML=`<p class="note" role="status">${L.length} title${L.length===1?"":"s"}</p><div class="rq-tw"><table class="rq-t mm-t"><thead><tr><th>Title</th><th>Kind</th><th>For</th><th>Use it for</th><th>Examples</th></tr></thead><tbody>${L.map(t=>{const X=by.get(t.t),ns=[...new Set(X.map(x=>x.n))];return `<tr><td><a class="mopen" href="#t-${esc(t.id)}">${esc(t.t)}</a>${t.y?`<small>${esc(yr(t.y))}</small>`:""}</td><td>${esc(t.k)}</td><td>${esc((t.a||[]).join(", "))}</td><td>${ns.map(n=>`<a class="mm-tp" href="#u${n}" style="--c:${COL(n)};--b:${BG(n)}">${esc(tname(n))}</a>`).join("")}</td><td>${X.length}${X.some(clip)?`<small>has a clip</small>`:""}</td></tr>`}).join("")}</tbody></table></div>`};LIST()}
let SHOW=40;
function titlePage(id){const D=data(),t=D.titles.find(x=>x.id===id);if(!t)return bank();const ns=[...new Set(t.items.map(x=>x.n))];setCat(ns[0]);
 V().innerHTML=`<section class="ucover" style="background:${BG(ns[0])};box-shadow:inset 0 -14px 0 ${COL(ns[0])},6px 6px 0 var(--line)"><div class="unum long">${esc(t.t)}</div><p>${esc([t.k,yr(t.y),(t.a||[]).length?"For "+t.a.join(", ").toLowerCase():""].filter(Boolean).join(" · "))}</p>${t.n?`<p class="msafe" style="display:inline-block;margin-top:10px">${esc(t.n)}</p>`:""}</section>
 <div class="pe-free"><p class="noprint" style="margin:14px 0 0"><button class="btn ghost" data-go="bank">Back to the bank</button>${ADMIN()&&window.MMM_TH?` <button class="btn ghost" data-go="thoughts-k-t:${esc(t.id)}">My thoughts</button>`:""}</p>${ns.map(n=>`<section class="mm-g" style="--cat:${COL(n)}"><h3 class="lsec"><a href="#u${n}">${esc(tname(n))}</a></h3><div class="mm-grid">${t.items.filter(x=>x.n===n).map(x=>card(x,{noTitle:1,noNote:1,ed:0})).join("")}</div></section>`).join("")}</div>`}

/* one example by itself (New tab on a card) */
function onePage(id){const x=data().items.find(y=>y.id===id);if(!x)return bank();setCat(x.n);V().innerHTML=`<section class="ucover" style="background:${BG(x.n)};box-shadow:inset 0 -14px 0 ${COL(x.n)},6px 6px 0 var(--line)"><div class="unum long">${esc(x.t)}</div><p>${esc(tname(x.n))}</p></section><div class="pe-free mm-one"><p class="noprint" style="margin:14px 0"><a class="btn ghost" href="#t-${esc(slug(x.t))}">Everything from ${esc(x.t)}</a></p><div>${card(x)}</div></div>`}

/* ---------- Plans ---------- */
function listPage(shared){setCat(0);const D=data(),ids=shared||ME,L=ids.map(i=>D.items.find(x=>x.id===i)).filter(Boolean);
 V().innerHTML=`<section class="ucover noprint" style="background:var(--soft,#e6f3fb)"><div class="unum long"><span data-tn="list">Plans</span></div><h2>${shared?"Someone shared their plans with you":"What you're planning to use"}</h2><p>${shared?"Save it to keep it on this device.":"Tap Add to my plans on any example. They stay on this device."}</p></section>
 <div class="pe-free"><div class="row noprint">${shared?`<button class="btn" data-act="takelist">Save to my plans</button>`:""}${L.length?`<button class="btn" data-go="cards-list">Make discussion cards</button><button class="btn ghost" data-act="print">Print</button>${shared?"":`<button class="btn ghost" data-act="sharelist">Copy a link to these plans</button><button class="btn ghost" data-act="clearlist">Clear my plans</button>`}`:""}</div>
 ${L.length?`<div class="mm-grid mm-mine" style="margin-top:18px">${L.map(x=>card(x)).join("")}</div>`:`<p class="tr-none" style="margin-top:18px;padding:24px;border:2px dashed #8889;border-radius:14px">Nothing here yet. <a href="#bank">Open the media bank</a> and add a few examples.</p>`}</div>`}

/* ---------- discussion cards ---------- */
const CO=Object.assign({w:true,size:"4"},store.get("cards",{}));
function cardsPage(w){setCat(0);const D=data(),n=/^u(\d+)$/.exec(w||""),src=w==="list"?"list":n?+n[1]:1;
 let L=src==="list"?ME.map(i=>D.items.find(x=>x.id===i)).filter(Boolean):D.items.filter(x=>x.n===src);
 const spec=src!=="list"&&topic(src).spec;if(spec)L=D.groups.filter(g=>g.n===src).map(g=>({id:g.id,t:g.t,s:"",w:D.items.filter(x=>x.g===g.id).map(x=>x.v+": "+x.s+", "+x.t).join("\n"),q:"Where would you put yourself today?"}));else L=L.filter(x=>x.q);
 V().innerHTML=`<section class="ucover noprint" style="background:var(--soft,#e6f3fb)"><div class="unum long"><span data-tn="cards">Discussion cards</span></div><h2>Print, cut and talk</h2><p>One scene and one question on each card.</p></section>
 <div class="pe-free"><div class="mtools noprint" style="margin-top:16px"><label class="mm-age"><span>Cards for</span><select data-cs><option value="list"${src==="list"?" selected":""}>Plans (${ME.length})</option>${B.topics.filter(t=>t.n!==16).map(t=>`<option value="u${t.n}"${src===t.n?" selected":""}>${esc(tname(t.n))}</option>`).join("")}</select></label><label class="mm-age"><span>On a page</span><select data-cz>${[["2","2 big ones"],["4","4"],["8","8 small ones"]].map(([k,t])=>`<option value="${k}"${CO.size===k?" selected":""}>${t}</option>`).join("")}</select></label><label class="mm-ck"><input type="checkbox" data-cw${CO.w?" checked":""}> Show what happens</label><button class="btn" data-act="print">Print ${L.length} card${L.length===1?"":"s"}</button></div>
 ${L.length?`<div class="dc s${CO.size}">${L.map(x=>`<div class="dc1" style="--k:${COL(src==="list"?x.n:src)}"><b>${esc(x.t)}</b>${x.s?`<i>${esc(x.s)}</i>`:""}${CO.w?`<p>${esc(x.w)}</p>`:""}<strong>${esc(x.q)}</strong></div>`).join("")}</div>`:`<p class="note">No cards yet. ${src==="list"?'Add examples to <a href="#bank">your plans</a> first.':""}</p>`}</div>`}

/* ---------- questions for anything ---------- */
let ASK=-1;const ANY=["What does this character think is normal?","What did we find out later that changed how you saw them?","What story are they telling themselves, and what do they actually know?","Who has the power in this scene, and how do they use it?","What did they need that they didn't ask for?","What would you do next if you were in the room?","Who is missing from this scene?","Did they do it on purpose, or were they having a hard time?","What did they feel in their body before they acted?","What would repair look like here?"];
function talk(){setCat(0);const all=ANY.concat(...B.topics.map(t=>t.q));if(ASK<0)ASK=Math.floor(Math.random()*all.length);
 V().innerHTML=`<section class="ucover noprint" style="background:var(--soft,#e6f3fb)"><div class="unum long"><span data-tn="talk">Talk about it</span></div><h2>Questions that work with any clip</h2><p>Stop the clip, ask one, and wait.</p></section>
 <section class="sup-form cn-ask pe-free noprint"><p class="cn-q" aria-live="polite">${esc(all[ASK])}</p><div class="row"><button class="btn" data-act="ask">Another question</button><button class="btn ghost" data-act="print">Print all the questions</button></div></section>
 <h3 class="lsec">For anything you watch</h3><ul class="mm-ql one">${ANY.map(q=>`<li>${esc(q)}</li>`).join("")}</ul>
 ${B.topics.map(t=>`<h3 class="lsec"><a href="#u${t.n}">${esc(tname(t.n))}</a></h3><ul class="mm-ql one">${t.q.map(q=>`<li>${esc(q)}</li>`).join("")}</ul>`).join("")}`}

/* ---------- before you show it ---------- */
function check(){setCat(0);const D=data(),C=D.items.filter(x=>x.c),A=D.titles.filter(t=>t.a.length===1&&t.a[0]==="Adults"&&t.n&&t.k!=="Talk");
 V().innerHTML=`<section class="ucover" style="background:var(--soft,#e6f3fb)"><div class="unum long"><span data-tn="check">Before you show it</span></div><h2>A two-minute check</h2><p>For staff trainings and for students.</p></section>
 <section class="card"><ol class="mm-steps"><li><b>Watch the whole clip.</b> Check what comes right before and after it too.</li><li><b>Check your rules.</b> Districts have their own rules about ratings, streaming accounts and permission slips.</li><li><b>Read the note on the example.</b> It lists the rating or the hard parts we know about. No note doesn't mean nothing is there.</li><li><b>Give people a way out.</b> Say what it's about first, and let anyone step out without explaining.</li><li><b>Characters aren't diagnoses.</b> Talk about what you see. When a character is autistic or disabled, add something made by autistic or disabled people.</li><li><b>Have a backup.</b> Fan uploads disappear. Ads play. Open the clip ahead of time.</li></ol></section>
 <h3 class="lsec">How sure are these?</h3><p>The quoted episodes in Lies, myths and denial and in Class and cultural codes were looked up. Many other examples describe a character over a whole show and come from general knowledge, so rewatch the scene before you build a lesson on it.</p>
 ${C.length?`<h3 class="lsec">Check these first</h3><p>We haven't confirmed these scenes yet.</p><ul>${C.map(x=>`<li><a href="#t-${esc(slug(x.t))}">${esc(x.t)}</a>: ${esc(x.s)}</li>`).join("")}</ul>`:""}
 <h3 class="lsec">Talk about it, don't screen it</h3><ul><li><a href="#t-30-rock">30 Rock</a>, "Believe in the Stars": pulled for blackface.</li></ul>
 <h3 class="lsec">For adults only</h3><div class="rq-tw"><table class="rq-t"><thead><tr><th>Title</th><th>Know before you show</th></tr></thead><tbody>${A.map(t=>`<tr><td><a class="mopen" href="#t-${esc(t.id)}">${esc(t.t)}</a></td><td>${esc(t.n)}</td></tr>`).join("")}</tbody></table></div>`}

/* ---------- books and sources ---------- */
function books(){setCat(0);
 V().innerHTML=`<section class="ucover" style="background:var(--soft,#e6f3fb)"><div class="unum long"><span data-tn="books">Books and sources</span></div><h2>Where the ideas come from</h2><p>Each book, and the topics that use it.</p></section>
 <div class="mm-grid" style="margin-top:18px">${BK.books.map(b=>`<article class="mm-c"><div class="mm-h"><h4>${esc(b.t)}</h4><b>${esc(b.a)}</b></div><p>${esc(b.d)}</p><p>${b.n.map(n=>`<a class="mm-tp" href="#u${n}" style="--c:${COL(n)};--b:${BG(n)}">${esc(tname(n))}</a>`).join("")}</p><div class="mm-a noprint">${(b.l||[]).map(l=>`<a class="lnk" href="${esc(l[1])}" target="_blank" rel="noopener">${esc(l[0])}</a>`).join("")}</div></article>`).join("")}</div>
 <h3 class="lsec">Articles and papers</h3><ul class="mm-ref">${BK.refs.map(r=>`<li>${esc(r[0])} <a href="${esc(r[1])}" target="_blank" rel="noopener">${esc(r[2])}</a></li>`).join("")}</ul>`}

/* ---------- help ---------- */
function help(){setCat(0);const f=[["How do I find something fast?","Open the Media bank and search. It looks at titles, characters, what happens and the questions."],["Where do my plans go?","They stay on this device. Copy a link to your plans to open them somewhere else or send it to someone."],["Why does a clip open in a box?","YouTube clips play here so nobody has to leave the page. If one won't play, use Open it on YouTube."],["A clip is gone. What now?","Fan uploads get taken down. The example still works: describe the scene, or search the title and scene name."],["Do I need to sign in?","No."],["Can I share this?","Yes. Send the link to the site, a topic or your plans."]];
 V().innerHTML=`<section class="card hpage"><h2>Help</h2><p class="lede">Find a scene, ask a good question, start a real conversation.</p><div class="hnav noprint"><button class="btn" data-act="tour">Take the 1-minute tour</button></div>
 <h3>How it's set up</h3><ul><li><b>Topics</b> on the home page hold the examples. Each has examples, questions, clips and the big idea.</li><li><b>Media bank</b> lists every show, movie and book, with everything it can be used for.</li><li><b>Plans</b> keeps what you picked to use. Turn it into <b>Discussion cards</b> to print.</li><li><b>Talk about it</b> has questions for any clip.</li><li><b>Before you show it</b> has ratings, hard parts and what to check.</li></ul>
 <h3>Questions</h3><div class="faq">${f.map(([q,a])=>`<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div>
 ${ADMIN()?`<h3>For you, as admin</h3><ul><li><b>Edit page</b> turns on editing. On a topic, tap any words to change them, drag cards by the dots, check more topics, add a link, or add an example. It saves by itself.</li><li>Rename a topic once and it changes everywhere.</li><li><b>Catalog</b> is everything in one place: books, shows, movies, articles and what you add. Filter on the left, tap a cover to see and change its details.</li><li><b>Board</b> is the things you added, in folders, and only you see it. Add files, links, notes or media examples, then drag them between folders. Tap a folder name to rename it.</li><li><b>Timelines</b> puts covers along a line of years. Tap a cover to see it or change it, and drag it sideways to change its year. Make a lesson, unit, reference or your own kind with New timeline, and change how it looks with Customize. It stays private until you tap Share.</li><li><b>Storybooks</b> are timelines you page through. Tap Edit to put pictures, songs, covers, notes and links on the pages, and drag the dots underneath to move a page. It stays private until you tap Share.</li><li><b>My Thoughts</b> is just your opinions, and only you see it. Write in the box and tap off to save. Say which book, show or movie it's about, rate it, and sort your thoughts into your own sections.</li><li><b>Examples</b> has a link to send people so they can build their own media timeline. What they submit goes to your private sheet, and this tab shows it with trends.</li><li><b>Home</b> is the page everyone else sees.</li><li>To save for everyone, your GitHub key has to include <b>meaningmakingmedia</b>.</li></ul>`:""}</section>`}

/* ---------- 1-minute tour ---------- */
const TOUR={on:false,i:0,steps:[["",".grid .utile","Pick a topic","Each tile is an idea, like standing up for someone or chasing the wrong thing."],["u1",".umenu","Inside a topic","Examples first. Then questions, clips and the big idea behind it."],["u1",".mm-c","One example","The scene, what happens and a question to ask. Add it to your plans to use later."],["bank",".mtools","The media bank","Search a show, a character or an idea."],["cards",".mtools","Discussion cards","Pick a topic or your plans, then print."],["check",".card","Before you show it","Ratings, hard parts and what to check."]]};
function tourGo(){const s=TOUR.steps[TOUR.i];if(H()!==s[0]){location.hash=s[0];setTimeout(tourDraw,180)}else tourDraw()}
function tourEnd(){TOUR.on=false;const t=$("#tour");if(t)t.remove();store.set("seen",1)}
function tourDraw(){if(!TOUR.on)return;const s=TOUR.steps[TOUR.i],el=$(s[1]),n=TOUR.steps.length,last=TOUR.i===n-1;let t=$("#tour");if(!t){t=document.createElement("div");t.id="tour";t.className="tour";t.setAttribute("role","dialog");t.setAttribute("aria-modal","true");t.setAttribute("aria-labelledby","tourh");document.body.appendChild(t)}
 t.innerHTML=`<div class="tspot${el?"":" none"}"></div><div class="ttip"><span class="tcount">${TOUR.i+1} of ${n}</span><h3 id="tourh">${esc(s[2])}</h3><p>${esc(s[3])}</p><div class="row">${TOUR.i?`<button class="btn ghost" data-tour="back">Back</button>`:""}<button class="btn" data-tour="next">${last?"Finish":"Next"}</button>${last?"":`<button class="tskip" data-tour="end">Skip the tour</button>`}</div></div>`;
 if(el){const r=el.getBoundingClientRect();if(r.top<70||r.bottom>innerHeight-40)el.scrollIntoView({block:r.height>innerHeight*.6?"start":"center"})}tourPlace();t.querySelector('[data-tour="next"]').focus()}
function tourPlace(){const t=$("#tour");if(!t||!TOUR.on)return;const el=$(TOUR.steps[TOUR.i][1]),sp=$(".tspot",t),tip=$(".ttip",t),tw=tip.offsetWidth,th=tip.offsetHeight;if(!el){tip.style.left=(innerWidth-tw)/2+"px";tip.style.top=(innerHeight-th)/2+"px";return}
 const r=el.getBoundingClientRect(),top=Math.max(4,r.top-8),bot=Math.min(innerHeight-4,r.bottom+8);Object.assign(sp.style,{left:Math.max(4,r.left-8)+"px",top:top+"px",width:Math.min(innerWidth-8,r.width+16)+"px",height:Math.max(20,bot-top)+"px"});let y=bot+12;if(y+th>innerHeight-8)y=top-th-12;if(y<8)y=Math.max(8,innerHeight-th-12);tip.style.left=Math.min(Math.max(12,r.left),Math.max(12,innerWidth-tw-12))+"px";tip.style.top=y+"px"}
addEventListener("scroll",tourPlace,{passive:true});addEventListener("resize",tourPlace);
document.addEventListener("click",e=>{const b=e.target.closest("[data-tour]");if(!b)return;e.stopPropagation();const k=b.dataset.tour;if(k==="end"||(k==="next"&&TOUR.i===TOUR.steps.length-1))return tourEnd();TOUR.i+=k==="next"?1:-1;tourGo()},true);
document.addEventListener("keydown",e=>{if(TOUR.on&&e.key==="Escape")tourEnd()});

/* ---------- add an example (admin) ---------- */
function addForm(g){if(!ADMIN())return;const D=data(),G=D.groups.find(x=>x.id===g);let d=$("#mm-dlg");if(!d){d=document.createElement("dialog");d.id="mm-dlg";d.className="pe-free sup mm-dlg";document.body.appendChild(d);d.addEventListener("click",e=>{if(e.target===d)d.close()})}
 d.innerHTML=`<form><div class="mm-dh"><h3 class="lsec">Add an example</h3><button type="button" class="btn ghost" data-x>Close</button></div>
 <label><span>Title</span><input name="t" list="mm-tt" required autocomplete="off"><datalist id="mm-tt">${D.titles.map(t=>`<option value="${esc(t.t)}">`).join("")}</datalist></label>
 <label><span>Kind (for a new title)</span><select name="k">${["TV show","Movie","Book","Book and movie","Short film","Documentary","Talk","Real life"].map(k=>`<option>${k}</option>`).join("")}</select></label>
 <label><span>Scene, episode or character</span><input name="s" autocomplete="off"></label><label><span>What happens</span><textarea name="w" rows="3" required></textarea></label><label><span>A question to ask</span><input name="q" autocomplete="off"></label>
 <label><span>Link to a clip or article</span><input name="u" inputmode="url" autocomplete="off"></label>
 <label><span>Where it goes</span><select name="g">${B.topics.map(t=>`<optgroup label="${esc(tname(t.n))}">${D.groups.filter(x=>x.n===t.n).map(x=>`<option value="${esc(x.id)}"${G&&x.id===G.id?" selected":""}>${esc(x.t)}</option>`).join("")}</optgroup>`).join("")}</select></label>
 <div class="tr-tg"><span style="font-weight:800;font-size:14px">Also useful for</span><div class="tr-tl">${B.topics.map(t=>`<label><input type="checkbox" name="also" value="${t.n}"> ${esc(tname(t.n))}</label>`).join("")}</div></div>
 <p class="sup-err" hidden></p><button class="btn" style="margin-top:12px">Add it</button></form>`;
 d.querySelector("[data-x]").onclick=()=>d.close();d.querySelector("form").onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),v=k=>String(f.get(k)||"").trim(),u=web(v("u")),gr=D.groups.find(x=>x.id===v("g"));if(v("u")&&!u){const p=$(".sup-err",d);p.hidden=false;p.textContent="That link doesn't look right. Paste the whole address.";return}
  const id="x"+Date.now().toString(36),t=v("t"),also=f.getAll("also").map(Number).filter(n=>n!==gr.n);save(s=>{s.add.push({id,t,s:v("s"),w:v("w"),q:v("q"),l:u?[[yt(u)?"Watch the clip":"Open the link",u]]:[],n:gr.n,g:gr.id,also});if(!TI.has(t)&&!s.titles[t])s.titles[t]={k:v("k"),a:[]}},"Added.");d.close();go()};
 d.showModal();$("input",d).focus()}
const web=u=>{u=String(u||"").trim();if(!u)return "";try{const x=new URL(/^https?:/i.test(u)?u:"https://"+u);return /^https?:$/.test(x.protocol)&&/\.[a-z]{2,}$/i.test(x.hostname)?(window.YCH_VIDEO?window.YCH_VIDEO.fix(x.href):x.href):""}catch(e){return ""}};

/* ---------- edits on the page (admin, Edit page on) ---------- */
document.addEventListener("focusout",e=>{const t=e.target;if(!t.closest||!t.closest("#view")||!EDITING())return;
 if(t.dataset.f){const id=t.closest("[data-i]").dataset.i,x=data().items.find(y=>y.id===id),v=t.innerText.replace(/\u00a0/g," ").trim();if(x&&(x[t.dataset.f]||"")!==v){if(!v&&t.dataset.f==="t"){t.textContent=x.t;return}const old=x.t;save(s=>{const a=s.add.find(y=>y.id===id);if(a)a[t.dataset.f]=v;else(s.over[id]=s.over[id]||{})[t.dataset.f]=v;if(t.dataset.f==="t"&&!TI.has(v)&&!s.titles[v])s.titles[v]=clone(Object.assign({},TI.get(old)||{},s.titles[old]||{},{t:v,id:slug(v)}))})}}
 else if(t.dataset.gf){const g=t.closest("[data-g]").dataset.g,v=t.innerText.replace(/\u00a0/g," ").trim(),G=data().groups.find(x=>x.id===g);if(G&&(G[t.dataset.gf]||"")!==v&&(v||t.dataset.gf==="d"))save(s=>{(s.groups[g]=s.groups[g]||{})[t.dataset.gf]=v})}});
document.addEventListener("paste",e=>{const t=e.target.closest&&e.target.closest("#view .shop-ed[data-f],#view .shop-ed[data-gf]");if(!t)return;e.preventDefault();document.execCommand("insertText",false,e.clipboardData.getData("text/plain"))});
document.addEventListener("keydown",e=>{const t=e.target.closest&&e.target.closest("#view .shop-ed");if(t&&e.key==="Escape")t.blur();
 const g=e.target.closest&&e.target.closest("[data-grip]");if(g&&EDITING()&&/^Arrow/.test(e.key)){e.preventDefault();const c=g.closest(".mm-c"),f=/Left|Up/.test(e.key),o=f?c.previousElementSibling:c.nextElementSibling;if(o){f?o.before(c):o.after(c);dropped(c);g.focus()}}});
function dropped(c){const G=c.closest("[data-g]"),g=G.dataset.g,id=c.dataset.i,ids=$$(".mm-c",G).map(x=>x.dataset.i),D=data(),n=D.groups.find(x=>x.id===g).n;save(s=>{s.ord[g]=ids;const a=s.add.find(y=>y.id===id),o=a||(s.over[id]=s.over[id]||{});o.g=g;o.n=n})}
document.addEventListener("pointerdown",e=>{const g=e.target.closest&&e.target.closest("#view [data-grip]");if(!g||!EDITING())return;e.preventDefault();const c=g.closest(".mm-c");c.classList.add("drag");let y=e.clientY,x=e.clientX,raf,moved=false;
 const at=()=>{const el=document.elementFromPoint(x,y),o=el&&el.closest(".mm-c"),G=el&&el.closest("[data-g]");if(o&&o!==c&&o.closest("[data-g]")){const r=o.getBoundingClientRect();(r.width>o.parentNode.clientWidth*.7?y>r.top+r.height/2:x>r.left+r.width/2)?o.after(c):o.before(c);moved=true}else if(G&&!o&&!G.contains(c)){$(".mm-grid",G).appendChild(c);moved=true}};
 const tick=()=>{const d=y<90?-14:y>innerHeight-90?14:0;if(d){scrollBy(0,d);at()}raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick);
 const mv=v=>{x=v.clientX;y=v.clientY;at()},up=()=>{cancelAnimationFrame(raf);removeEventListener("pointermove",mv);removeEventListener("pointerup",up);removeEventListener("pointercancel",up);c.classList.remove("drag");if(moved)dropped(c)};addEventListener("pointermove",mv);addEventListener("pointerup",up);addEventListener("pointercancel",up)});

/* ---------- taps ---------- */
document.addEventListener("click",e=>{if(e.target.classList.contains("modal")){e.target.classList.remove("on");store.set("seen",1);return}
 const h1=e.target.closest(".mast h1[data-go]");if(h1&&!EDITING()){location.hash=ADMIN()?"catalog":"";return}
 const b=e.target.closest("button");if(!b)return;const D=b.dataset;
 if(D.go!==undefined){if(H()===D.go)go();else location.hash=D.go;return}
 if(D.k!==undefined&&b.classList.contains("chipb")){KF=D.k;SHOW=40;$$(".chipb").forEach(x=>{const on=x.dataset.k===KF;x.classList.toggle("on",on);x.setAttribute("aria-pressed",on)});LIST&&LIST();return}
 if(D.bv){BV=D.bv;SHOW=40;bank();return}
 const a=D.act,c=b.closest("[data-i]");if(!a)return;
 if(a==="list"){const id=c.dataset.i,on=inList(id);ME=on?ME.filter(x=>x!==id):ME.concat(id);keepList();$$(`[data-i="${CSS.escape(id)}"] .mm-add`).forEach(x=>{x.classList.toggle("on",!on);x.textContent=on?"Add to my plans":"In my plans";x.setAttribute("aria-pressed",!on)});crumbs();if(window.PageEditor&&PageEditor.refresh)PageEditor.refresh();if(H()==="list")listPage();toast(on?"Out of your plans.":"In your plans.");return}
 if(a==="pub"){if(PUB()&&!PUBO){PUBO=false;location.hash="catalog";return}PUBO=!PUBO;store.set("pub",PUBO);crumbs();return}
 if(a==="keepx"){keepx(c.dataset.i);return}
 if(a==="more"){SHOW+=60;LIST();return}
 if(a==="clearq"){Q="";KF="";AF="";TF=0;go();return}
 if(a==="print"){window.print();return}
 if(a==="ask"){const all=ANY.concat(...B.topics.map(t=>t.q));let n=ASK;while(n===ASK)n=Math.floor(Math.random()*all.length);ASK=n;$(".cn-q").textContent=all[n];return}
 if(a==="hidestart"||a==="showstart"){store.set("hidestart",a==="hidestart");go();return}
 if(a==="tour"){$("#wel").classList.remove("on");store.set("seen",1);TOUR.on=true;TOUR.i=0;tourGo();return}
 if(a==="weloff"){$("#wel").classList.remove("on");store.set("seen",1);return}
 if(a==="takelist"){ME=[...new Set(ME.concat(shared()))];keepList();location.hash="list";toast("Saved to your plans.");return}
 if(a==="sharelist"){const u=location.origin+location.pathname+"#list="+ME.join(",");navigator.clipboard.writeText(u).then(()=>toast("Link copied."),()=>prompt("Copy this link:",u));return}
 if(a==="clearlist"){const old=ME;ME=[];keepList();go();toast("Plans cleared.",()=>{ME=old;keepList();go()});return}
 if(a==="addany"){addForm("");return}
 if(!EDITING())return;
 if(a==="addx"){addForm(b.closest("[data-g]").dataset.g);return}
 if(a==="delx"){const id=c.dataset.i;save(s=>{const i=s.add.findIndex(x=>x.id===id);if(i>=0)s.add.splice(i,1);else(s.over[id]=s.over[id]||{}).del=1},"Removed.");LIST&&go();return}
 if(a==="addg"){const n=+/^u(\d+)/.exec(H())[1],id=n+"-n"+Date.now().toString(36);save(s=>s.newg.push({id,n,t:"New group",d:""}));go();const el=$(`[data-g="${id}"] h3`);if(el){el.scrollIntoView({block:"center"});el.focus();getSelection().selectAllChildren(el)}return}
 if(a==="delg"){const g=b.closest("[data-g]").dataset.g;save(s=>{(s.groups[g]=s.groups[g]||{}).del=1},"Group removed.");go()}});
document.addEventListener("input",e=>{if(e.target.matches("#view [data-q]")){Q=e.target.value;SHOW=40;LIST&&LIST()}});
document.addEventListener("change",e=>{const t=e.target,D=t.dataset||{};if(D.age!==undefined){AF=t.value;LIST&&LIST()}else if(D.tf!==undefined){TF=+t.value;LIST&&LIST()}else if(D.cs!==undefined)location.hash="cards-"+t.value;else if(D.cz!==undefined||D.cw!==undefined){if(D.cz!==undefined)CO.size=t.value;else CO.w=t.checked;store.set("cards",CO);go()}
 else if(D.top&&EDITING()){const id=t.closest("[data-i]").dataset.i,x=data().items.find(y=>y.id===id),n=+D.top;setF(id,"also",t.checked?(x.also||[]).concat(n):(x.also||[]).filter(k=>k!==n))}
 else if(D.url!==undefined&&EDITING()){const id=t.closest("[data-i]").dataset.i,x=data().items.find(y=>y.id===id),u=web(t.value);if(t.value.trim()&&!u){toast("That link doesn't look right.");return}const rest=(x.l||[]).slice(1);setF(id,"l",u?[[yt(u)?"Watch the clip":"Open the link",u],...rest]:rest);toast("Link saved.")}});

/* ---------- pages ---------- */
const shared=()=>{const m=/^list=(.+)$/.exec(H());return m?m[1].split(","):[]};
let LAST=null,LANDED=!!location.hash;
/* signed in, the site opens on the Catalog; Home is still the page everyone else sees */
function go(){if(!LANDED&&ADMIN()){LANDED=true;location.replace("#catalog");return}const y=scrollY,h=H();let m;LIST=null;crumbs();const X=(o,n)=>{setCat(0);o.page(V(),n)};
 if(!h||h==="admin")home();else if((m=/^u(\d+)(?:-(q|clips|idea))?$/.exec(h))&&topic(m[1]))topicPage(+m[1],m[2]);else if(h==="bank")bank();else if((m=/^t-(.+)$/.exec(h)))titlePage(m[1]);else if((m=/^x-(.+)$/.exec(h)))onePage(m[1]);else if(h==="list")listPage();else if(/^list=/.test(h))listPage(shared());else if((m=/^cards(?:-(u\d+|list))?$/.exec(h)))cardsPage(m[1]);else if(h==="talk")talk();else if(h==="check")check();else if(h==="books")books();else if(h==="help")help();
 else if(/^training(-(pull|shelf))?$/.test(h)&&window.YCH_TRAIN)X(window.YCH_TRAIN,h);else if(/^drop(-\w+)?$/.test(h)&&window.YCH_DROP)X(window.YCH_DROP);else if(/^time(-[\w-]+)?$/.test(h)&&window.MMM_TIME)X(window.MMM_TIME);else if(/^story(-[\w-]+)?$/.test(h)&&window.MMM_STORY)X(window.MMM_STORY);else if(h==="catalog"&&window.MMM_CAT)X(window.MMM_CAT);else if(/^thoughts(-.+)?$/.test(h)&&window.MMM_TH)X(window.MMM_TH);else if(/^(examples|ex-\w+)$/.test(h)&&window.MMM_EX)X(window.MMM_EX);else home();
 if(ADMIN()&&DZ().ready)DZ().ready().then(keepLook);
 scrollTo(0,h===LAST?y:0);LAST=h}
window.route=redraw=go;window.YCH_APP={UT,EXTRA:[],get redraw(){return go}};
addEventListener("hashchange",()=>{LANDED=true;Q="";KF="";AF="";if(!/^(bank|t-)/.test(H()))TF=0;const d=$("#mm-dlg");if(d&&d.open)d.close();go()});
let was=EDITING()+"|"+ADMIN();new MutationObserver(()=>{const n=EDITING()+"|"+ADMIN();if(n!==was){was=n;CD=null;go()}}).observe(document.documentElement,{attributes:true,attributeFilter:["class"]});
go();
if(!store.get("seen",0)&&!location.hash)setTimeout(()=>{if(!ADMIN())$("#wel").classList.add("on")},300);
})();
