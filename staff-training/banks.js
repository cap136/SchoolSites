/* Staff Training banks (banks.js): slideshows, slides, videos, books and any list you make,
   with topics and connections between everything.
   - Starting content: slides/index.js (slideshows), slides/<name>.json (the slides), data/banks.js (everything else).
   - Changes save to the same "Staff Training – Page Edits" sheet as the rest of the site, Pages tab, rows that start
     with "_b:" (bank things) and "s-" (slides you've changed). Unchanged slides are never copied to the sheet.
   - Pages: #banks  #bank-<id>  #d-<slideshow>  #s-<slideshow>-<slide>  #i-<thing>  #topics  #topic-<id>
             #build (create a training from other trainings' slides)  #build-<slideshow> (add slides to that one) */
window.BK=(function(){
"use strict";
const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const esc=t=>String(t==null?"":t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const ED=()=>window.PageEditor,ON=()=>!!(ED()&&ED().on());
const clone=o=>JSON.parse(JSON.stringify(o));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,5);
const V=()=>$("#view");
const IDX=window.BK_INDEX||[],SEED=window.BK_SEED||{tags:[],banks:[],seed:[],unitLinks:{},unitTags:{}};
const I=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC={x:I('<path d="M6 6l12 12M18 6L6 18"/>'),grip:I('<path d="M9 5h.01M15 5h.01M9 12h.01M15 12h.01M9 19h.01M15 19h.01" stroke-width="3.4"/>'),plus:I('<path d="M12 5v14M5 12h14"/>'),tag:I('<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1"/>'),link:I('<path d="M10 14a4 4 0 0 0 6 0l4-4a4 4 0 0 0-6-6l-1 1"/><path d="M14 10a4 4 0 0 0-6 0l-4 4a4 4 0 0 0 6 6l1-1"/>'),play:I('<path d="M7 4l13 8-13 8z" fill="currentColor"/>'),L:I('<path d="M15 5l-7 7 7 7"/>'),R:I('<path d="M9 5l7 7-7 7"/>'),copy:I('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>'),back:I('<path d="M4 12a8 8 0 1 0 2.3-5.7L4 8.5"/><path d="M4 4v4.5h4.5"/>'),out:I('<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'),note:I('<path d="M5 4h14v16H5zM8 9h8M8 13h8M8 17h4"/>')};

/* ---------- saved data ---------- */
let LOCAL=null;
function pages(){if(ED())return ED().data().pages;if(!LOCAL){try{LOCAL=(JSON.parse(localStorage.getItem("stt-pe")||"{}").pages)||{}}catch(e){LOCAL={}}}return LOCAL}
/* cover pictures: any thing, bank or topic can have one (Picture button), from the same Add a picture box as the rest of the site */
const picUrl=x=>x&&x.img?(ED()&&ED().picSrc?ED().picSrc(x.img):/^(https?:|slides\/)/.test(x.img)?x.img:""):"";
const cover=x=>{const u=picUrl(x);return u?`<span class="bk-pic cov${x.fit?" whole":""}"><img loading="lazy" src="${esc(u)}" alt="" title="${esc(x.cr||"")}" referrerpolicy="no-referrer"></span>`:""};
const rec=id=>pages()["_b:"+id]||null;
const STACK=[];let BACK=null;
function write(ch,msg){ /* ch: {id:rec|null}; keeps the old ones for Undo */
 const old={},now={};for(const id in ch){old["_b:"+id]=rec(id)?clone(rec(id)):null;now["_b:"+id]=ch[id]}
 return commit(now,old,msg)}
function commit(now,old,msg){STACK.push(old);if(STACK.length>60)STACK.shift();BACK=null;ED().setMany(now);setTimeout(()=>ED().barState(),0);ED().showUndo(msg||"Changed.",ED().undoIcon+"Undo",()=>undo(true));}
function undo(force){if(!force&&!isBankPage())return false;const o=STACK.pop();if(!o)return false;finishTyping();ED().setMany(o);BACK=null;if((CUR.k==='deck'||CUR.k==='slide')&&!get('d:'+CUR.id))location.hash='bank-decks';else if(CUR.k==='slide'&&!slideIds(CUR.id).includes(CUR.sid))location.hash='d-'+CUR.id;else if(CUR.k==='item'&&!get(CUR.id)||CUR.k==='bank'&&!bankOf(CUR.id))location.hash='banks';else if(CUR.k)draw();else if(/^#?(u\d|$)/.test(location.hash))window.route();ED().showUndo("Undid your last change.","OK",()=>$(".pe-undochip").classList.remove("show"));return true}

/* ---------- things: one shape for everything ---------- */
const UORIG={};
(window.PE||[]).forEach(u=>UORIG[u.n]=[u.t,u.d]);
let BASE=null;
function base(){if(BASE)return BASE;const b={},add=o=>{o.tags=o.tags||[];o.links=o.links||[];b[o.id]=o};
 (window.PE||[]).forEach(u=>{const k="u:"+u.n;add({id:k,bank:"trainings",t:UORIG[u.n][0],d:UORIG[u.n][1],url:"#u"+u.n,tags:(SEED.unitTags[k]||[]).slice(),links:(SEED.unitLinks[k]||[]).slice()})});
 IDX.forEach(d=>add({id:"d:"+d.id,bank:"decks",t:d.t,d:d.d,tags:d.tags.slice(),ratio:d.ratio,canva:d.canva,hid:d.hid}));
 SEED.seed.forEach(s=>add(clone(s)));
 (window.PE||[]).forEach(u=>u.lessons.forEach(l=>{const tg=(SEED.unitTags["u:"+u.n]||[]).slice();
  l.g.forEach(g=>add({id:`a-l${l.n}-${g.id}`,bank:"activities",t:g.t,d:g.d,url:`#l${l.n}-${g.id}`,tags:tg.slice(),links:["u:"+u.n]}));
  add({id:`h-l${l.n}-sheet`,bank:"handouts",t:"Worksheet: "+l.t,d:"Printable, with an answer key",url:`#l${l.n}-sheet`,tags:tg.slice(),links:["u:"+u.n]});
  add({id:`h-l${l.n}-cards`,bank:"handouts",t:"Cue and response cards: "+l.t,d:"Ready to print and laminate",url:`#l${l.n}-cards`,tags:tg.slice(),links:["u:"+u.n]})}));
 return BASE=b}
const DX={};IDX.forEach(d=>{DX[d.id]=d;d.by={};d.slides.forEach(s=>d.by[s[0]]=s)});
function slideBase(id){const m=/^s:([\w-]+):(\w+)$/.exec(id);if(!m)return null;const d=DX[m[1]],s=d&&d.by[m[2]];return {id,bank:"slides",deck:m[1],sid:m[2],t:s?s[1]:"New slide",x:s?s[2]:"",tags:[],links:[]}}
function get(id){const b=base()[id]||slideBase(id),r=rec(id);if(!b&&!r)return null;const o=Object.assign({id,t:"",d:"",tags:[],links:[]},b,r);if(id.startsWith("s:")&&!slideIds(o.deck).includes(o.sid))o.gone=1;return o}
function set(id,patch,msg){const r=Object.assign({},rec(id)||{},patch);write({[id]:r},msg)}
function ids(){const s=new Set(Object.keys(base()));for(const k in pages())if(k.startsWith("_b:")&&!k.startsWith("_b:_")&&!k.startsWith("_b:s:"))s.add(k.slice(3));return [...s]}
const ok=o=>o&&!o.del&&!o.gone&&(!o.priv||mine());  /* priv: licensed files, only on devices with the Editor PIN (Dec 17 2026) */
function all(bank,drafts){
 if(bank==="slides"){const out=[];all("decks",drafts).forEach(d=>slidesOf(d.id.slice(2)).forEach(s=>out.push(s)));return out}
 const L=ids().map(get).filter(o=>ok(o)&&o.bank===bank&&(drafts||!o.hid));const ord=(rec("_ord:"+bank)||{}).ids;
 if(ord){const at={};ord.forEach((x,i)=>at[x]=i);L.sort((a,b)=>(at[a.id]??1e6)-(at[b.id]??1e6))}return L}
function slideIds(slug){const r=rec("d:"+slug);if(r&&r.slides)return r.slides;return DX[slug]?DX[slug].slides.map(s=>s[0]):[]}
const slidesOf=slug=>slideIds(slug).map(s=>get(`s:${slug}:${s}`));
/* banks and topics */
const banks=()=>{const r=rec("_banks");return (r&&r.list||SEED.banks).map(b=>({id:b[0],t:b[1],d:b[2],c:b[3],pic:b[4]||null}))};
const bankOf=id=>banks().find(b=>b.id===id);
const shownBanks=()=>banks().filter(b=>b.id!=="slides"); /* slides are picked on the Create a training page */
function setBanks(L,msg){write({_banks:{list:L.map(b=>b.pic?[b.id,b.t,b.d,b.c,b.pic]:[b.id,b.t,b.d,b.c])}},msg)}
const topics=()=>{const r=rec("_tags");return (r&&r.list||SEED.tags).map(t=>({id:t[0],t:t[1],pic:t[2]||null}))};
function setTopics(L,msg){write({_tags:{list:L.map(t=>t.pic?[t.id,t.t,t.pic]:[t.id,t.t])}},msg)}
const topicName=id=>(topics().find(t=>t.id===id)||{}).t;
/* connections work both ways */
function back(){if(BACK)return BACK;const m={};const add=(o)=>{if(ok(o))(o.links||[]).forEach(l=>(m[l]=m[l]||[]).push(o.id))};ids().map(get).forEach(add);for(const k in pages())if(k.startsWith("_b:s:"))add(get(k.slice(3)));return BACK=m}
function conn(id){const o=get(id);if(!o)return [];return [...new Set([...(o.links||[]),...(back()[id]||[])])].filter(x=>x!==id).map(get).filter(x=>ok(x)&&(ON()||!isHid(x)))}
const isHid=o=>!!o.hid||(o.deck&&(get("d:"+o.deck)||{}).hid);
function toggleLink(a,b){const A=get(a),B=get(b),has=A.links.includes(b)||B.links.includes(a);
 if(has){const ch={};if(A.links.includes(b))ch[a]=Object.assign({},rec(a)||{},{links:A.links.filter(x=>x!==b)});if(B.links.includes(a))ch[b]=Object.assign({},rec(b)||{},{links:B.links.filter(x=>x!==a)});fixNew(ch);write(ch,"Not connected anymore.")}
 else{const ch={[a]:Object.assign({},rec(a)||{},{links:A.links.concat(b)})};write(ch,"Connected.")}}
function fixNew(){}

/* ---------- the slides themselves ---------- */
const DECK={},WAIT={};
function load(slug){if(DECK[slug]||!DX[slug])return Promise.resolve(DECK[slug]);return WAIT[slug]=WAIT[slug]||fetch("slides/"+slug+".json?v=1").then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{d.by={};d.slides.forEach(s=>d.by[s.id]=s);return DECK[slug]=d}).catch(()=>{delete WAIT[slug];return null})}
const parseS=k=>{const m=/^s-([\w-]+)-(\w+)$/.exec(k);return m?{slug:m[1],sid:m[2]}:null};
function pristine(k){const p=parseS(k),d=p&&DECK[p.slug],s=d&&d.by[p.sid];if(!s)return null;return {items:clone(s.items),bg:s.bg,ra:d.ratio,notes:s.notes||"",el:{},ord:{},sl:1}}
const pageOf=(slug,sid)=>ED()?ED().page(`s-${slug}-${sid}`):null;
const ratioOf=(slug,p)=>(p&&p.ra)||(get("d:"+slug)||{}).ratio||.5625;
/* little live pictures of slides: drawn only when they scroll into view */
let IO=null;
function watch(root){if(!IO)IO=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){IO.unobserve(e.target);mini(e.target)}}),{rootMargin:"300px"});$$(".bk-mini:not([data-done])",root||document).forEach(n=>IO.observe(n))}
async function mini(n){const {slug,sid}=n.dataset;if(!ED())return;if(!pageOf(slug,sid))await load(slug);const p=pageOf(slug,sid);if(!p||!n.isConnected)return;n.dataset.done=1;ED().paint(n,p,n.clientWidth);n.style.aspectRatio="1/"+ratioOf(slug,p);ED().drawInto(n.firstElementChild,p.items,n.clientWidth)}
const miniHTML=(slug,sid)=>`<span class="bk-mini" data-slug="${esc(slug)}" data-sid="${esc(sid)}" style="aspect-ratio:1/${ratioOf(slug)}"><span class="in"></span></span>`;
let rz;window.addEventListener("resize",()=>{clearTimeout(rz);rz=setTimeout(()=>{$$(".bk-mini[data-done]").forEach(n=>delete n.dataset.done);watch();if(SHOW)showDraw()},180)});

/* ---------- pieces ---------- */
const ytId=u=>{const m=/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/.exec(u||"");return m&&m[1]};
const hrefOf=o=>o.id.startsWith("u:")?"#u"+o.id.slice(2):o.bank==="decks"?"#d-"+o.id.slice(2):o.bank==="slides"?`#s-${o.deck}-${o.sid}`:"#i-"+encodeURIComponent(o.id);
const ed=(f,id,txt,ph,tag,cls)=>`<${tag||"span"} class="bk-ed ${cls||""}" data-ed="${f}" data-id="${esc(id)}" data-ph="${esc(ph||"Type here")}">${esc(txt||"")}</${tag||"span"}>`;
const chips=o=>(o.tags||[]).map(t=>[t,topicName(t)]).filter(x=>x[1]).map(([t,n])=>`<a class="bk-chip${t==="fix"?" fix eo":""}" href="#topic-${esc(t)}">${esc(n)}</a>`).join("");
const initials=o=>({books:'<path d="M14 10h44v78H14z" fill="#4b8bff"/><path d="M58 16h30v72H58z" fill="#ff8a3d"/><path d="M22 24h28M22 34h20M66 30h14" stroke="#fff" stroke-width="5"/>',activities:'<circle cx="50" cy="50" r="36" fill="#a3cb38"/><path d="M40 32l28 18-28 18z" fill="#13201f"/>',handouts:'<path d="M22 8h40l18 18v66H22z" fill="#fff"/><path d="M34 40h34M34 54h34M34 68h22" stroke="#ff5a5f" stroke-width="6"/>',trainings:'<rect x="10" y="14" width="80" height="54" rx="6" fill="#2f5d50"/><path d="M24 32h34M24 46h48" stroke="#fff" stroke-width="6"/><path d="M38 88l12-20 12 20" fill="none" stroke="#13201f" stroke-width="6"/>',questions:'<path d="M8 12h84v54H48L28 88V66H8z" fill="#3dc1d3"/><path d="M40 32q2-10 12-10t11 9q0 8-11 12v6M52 57v1" stroke="#13201f" stroke-width="6" fill="none" stroke-linecap="round"/>',quotes:'<path d="M14 54q0-30 26-34v12q-10 4-10 14h12v28H14zM54 54q0-30 26-34v12q-10 4-10 14h12v28H54z" fill="#f78fb3"/>',ideas:'<path d="M50 8a30 30 0 0 1 16 55v11H34V63A30 30 0 0 1 50 8z" fill="#ffd60a"/><path d="M38 84h24" stroke="#13201f" stroke-width="7"/>'}[o.bank]||'<rect x="14" y="20" width="72" height="62" rx="8" fill="#9b6bff"/><path d="M28 40h44M28 56h30" stroke="#fff" stroke-width="6"/>');
function thumb(o){
 const cv=o.bank!=="slides"&&cover(o.pic);if(cv)return ytId(o.url)&&!(o.tags||[]).includes("fix")?cv.replace(/<\/span>$/,`<i class="bk-pl">${IC.play}</i></span>`):cv;
 if(o.bank==="decks"){const s=slideIds(o.id.slice(2))[0];return s?miniHTML(o.id.slice(2),s):'<span class="bk-pic"></span>'}
 if(o.bank==="slides")return miniHTML(o.deck,o.sid);
 const y=ytId(o.url);if(y&&!(o.tags||[]).includes("fix"))return `<span class="bk-pic"><img loading="lazy" src="https://i.ytimg.com/vi/${y}/mqdefault.jpg" alt=""><i class="bk-pl">${IC.play}</i></span>`;
 return `<span class="bk-pic art" style="background:${(bankOf(o.bank)||{}).c||"#eee"}"><svg viewBox="0 0 100 100" aria-hidden="true">${initials(o)}</svg></span>`}
function card(o,opt){opt=opt||{};const n=opt.small?0:conn(o.id).length,sl=o.bank==="slides",dk=sl&&get("d:"+o.deck);
 const sub=sl?(opt.deck?"":esc(dk?dk.t:"")):o.bank==="decks"?`${slideIds(o.id.slice(2)).length} slides`:"";
 return `<article class="bk-card${isHid(o)?" bk-draft":""}${opt.small?" sm":""}" data-id="${esc(o.id)}"><a class="bk-th" href="${hrefOf(o)}" aria-label="Open ${esc(o.t)}">${thumb(o)}${opt.num?`<b class="bk-num">${opt.num}</b>`:""}</a>
 <div class="bk-b">${isHid(o)&&!sl?'<span class="bk-tagd">Draft: only you see this</span>':""}${opt.small?`<h4><a href="${hrefOf(o)}">${esc(o.t)}</a></h4>`:ed("t",o.id,o.t,"Name it","h4")}${sub?`<small>${sub}</small>`:""}${!opt.small&&!sl?ed("d",o.id,o.d,"Add a few words","p"):""}
 ${opt.small?"":`<div class="bk-chips">${chips(o)}${n?`<a class="bk-cn" href="${hrefOf(o)}" title="${n} connected">${IC.link}${n}</a>`:""}</div>`}</div>
 <div class="bk-edit">${opt.drag?`<button type="button" class="bk-h" title="Drag to move" aria-label="Drag to move">${IC.grip}</button>`:""}${opt.small?"":`<button type="button" data-bk="tags" data-id="${esc(o.id)}">${IC.tag}Topics</button><button type="button" data-bk="conn" data-id="${esc(o.id)}">${IC.link}Connect</button>${sl?"":picBtn("item",o.id,o.pic)}`}${opt.dup?`<button type="button" data-bk="dup" data-id="${esc(o.id)}" title="Make a copy" aria-label="Make a copy">${IC.copy}</button>`:""}${opt.off?`<button type="button" class="bk-x" data-bk="unlink" data-id="${esc(o.id)}" data-from="${esc(opt.off)}" title="Not connected" aria-label="Take off this connection">${IC.x}</button>`:opt.rem?`<button type="button" class="bk-x" data-bk="${opt.rem}" data-id="${esc(o.id)}" title="Remove" aria-label="Remove">${IC.x}</button>`:""}</div></article>`}
/* Picture button + its little menu (change, show all of it, take it off) */
const PICI=I('<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 17l-5-5-9 8"/>');
const picBtn=(kind,id,has,big)=>`<button type="button" class="${big?"bk-btn eo":""}" data-bk="pic" data-kind="${kind}" data-id="${esc(id)}">${PICI}${has?"Change picture":big?"Add a picture":"Picture"}</button>`;
const picOf=(kind,id)=>kind==="item"?(get(id)||{}).pic:((kind==="bank"?banks():topics()).find(x=>x.id===id)||{}).pic;
function setCover(kind,id,v){if(kind==="item")set(id,{pic:v},v?"Picture saved.":"Picture removed.");else{const L=kind==="bank"?banks():topics();L.find(x=>x.id===id).pic=v;(kind==="bank"?setBanks:setTopics)(L,v?"Picture saved.":"Picture removed.")}under()}
async function choosePic(kind,id){const h=location.hash;const r=await PicKit.pick({title:"Picture"});if(!r||location.hash!==h)return;const o=picOf(kind,id);setCover(kind,id,{img:r.img,w:r.w,h:r.h,cr:r.cr||undefined,fit:r.see||r.cr||/svg/.test(r.img)?1:(o&&o.fit)||undefined})}
function picPop(near,kind,id){const x=picOf(kind,id);if(!x){choosePic(kind,id);return}const p=openPop("Picture",`<div class="bk-list"><button type="button" data-pc="new">${PICI}Choose another picture</button><button type="button" data-pc="edit">${PICI}Edit this photo</button><button type="button" data-pc="fit">${PICI}${x.fit?"Fill the space":"Show the whole picture"}</button><button type="button" data-pc="off">${IC.x}Take it off</button></div>`,near);p.onclick=async e=>{const b=e.target.closest("[data-pc]");if(!b)return;closePop();const a=b.dataset.pc;if(a==="new")choosePic(kind,id);else if(a==="fit")setCover(kind,id,Object.assign({},x,{fit:x.fit?undefined:1}));else if(a==="off")setCover(kind,id,null);else{const h=location.hash,r=await PicKit.edit(picUrl(x));if(r&&location.hash===h)setCover(kind,id,Object.assign({},x,{img:r.img,w:r.w,h:r.h,fit:r.see?1:x.fit}))}}}
const bigPic=(kind,id,x)=>{const u=picUrl(x);return u?`<figure class="bk-big"><img src="${esc(u)}" alt="" referrerpolicy="no-referrer">${x.cr?`<figcaption>${esc(x.cr)}</figcaption>`:""}</figure>`:""};
const tagRow=id=>{const o=get(id);return `<div class="bk-chips">${chips(o)}<button type="button" class="bk-btn eo" data-bk="tags" data-id="${esc(id)}">${IC.tag}Topics</button></div>`};
function connHTML(id,title){const L=conn(id);const by=banks().map(b=>[b,L.filter(x=>x.bank===b.id)]).filter(x=>x[1].length);
 return `<section class="bk-conn"><div class="bk-hd"><h3>${title||"Goes with"}</h3><button type="button" class="bk-btn eo" data-bk="conn" data-id="${esc(id)}">${IC.link}Connect something</button></div>${by.length?by.map(([b,l])=>`<h4 class="bk-sub">${esc(b.t)}</h4><div class="bk-grid sm">${l.map(x=>card(x,{small:1,off:id})).join("")}</div>`).join(""):'<p class="bk-note eo">Nothing connected yet. Tap Connect something to tie in slideshows, videos, handouts or a training.</p>'}</section>`}

/* ---------- pages ---------- */
let CUR={k:""},LAST="";const FIL={};
const isBankPage=()=>/^(bank|banks|deck|item|topics|topic|build)$/.test(CUR.k);
function crumbs(list){const c=$("#crumbs");if(!c)return;c.innerHTML=`<button data-go="">Home</button>`+list.map(([h,t])=>`<button data-go="${esc(h)}">${esc(t)}</button>`).join("")+`<button class="adapt" data-act="adopen">Adapt</button><a class="pboard" href="studio/">Stories and games</a><a class="pboard" href="board.html">Page Board</a>`}
function syncUnits(){(window.PE||[]).forEach(u=>{const r=rec("u:"+u.n)||{};u.t=r.t||UORIG[u.n][0];u.d=r.d||UORIG[u.n][1]})}
function route(h){
 syncUnits();BACK=null;closePop();document.documentElement.classList.remove("on-slide");
 let m;CUR={k:""};
 if(h==="bank-slides"||h==="build")CUR={k:"build",id:""};else if((m=/^build-([\w-]+)$/.exec(h))&&get("d:"+m[1]))CUR={k:"build",id:m[1]};
 else if(h==="banks")CUR={k:"banks"};else if((m=/^bank-([\w-]+)$/.exec(h))&&bankOf(m[1]))CUR={k:"bank",id:m[1]};
 else if((m=/^d-([\w-]+)$/.exec(h))&&get("d:"+m[1]))CUR={k:"deck",id:m[1]};
 else if((m=parseS(h))&&get("d:"+m.slug))CUR={k:"slide",id:m.slug,sid:m.sid};
 else if((m=/^i-(.+)$/.exec(h))&&get(decodeURIComponent(m[1])))CUR={k:"item",id:decodeURIComponent(m[1])};
 else if(h==="topics")CUR={k:"topics"};else if((m=/^topic-([\w-]+)$/.exec(h))&&topicName(m[1]))CUR={k:"topic",id:m[1]};
 if(!CUR.k){LAST=h;return false}
 const y=LAST===h?window.scrollY:0;draw();window.scrollTo(0,y);LAST=h;return true}
function draw(){const f={banks:pBanks,bank:pBank,deck:pDeck,slide:pSlide,item:pItem,topics:pTopics,topic:pTopic,build:pBuild}[CUR.k];if(f){f();watch()}else if(typeof window.route==="function"){window.route()}}
function refresh(){const y=window.scrollY;draw();window.scrollTo(0,y)}
const bankTile=b=>{const n=all(b.id,ON()).length;return `<button data-go="bank-${esc(b.id)}" class="tile bk-tile" style="background:${esc(b.c||"#eef")};color:#13201f">${cover(b.pic)}<h3>${esc(b.t)}</h3><p>${esc(b.d)}</p><span class="stars"><span class="chip">${n}</span></span></button>`};
const topicTile=()=>`<button data-go="topics" class="tile bk-tile" style="background:#fff;color:#13201f"><h3>Topics</h3><p>Pick a topic and see everything that goes with it.</p><span class="stars"><span class="chip">${topics().length}</span></span></button>`;
/* shows on devices where the Editor PIN was typed, even with editing off; visitors never see it */
const mine=()=>{try{return !!JSON.parse(localStorage.getItem("stt-pe-pin")||'""')}catch(e){return false}};
const buildBtn=(to,txt)=>mine()?`<button type="button" class="bk-btn yel" data-bk="build">${IC.copy}${txt||"Create a training from your slides"}</button>`:"";
function home(v){v.insertAdjacentHTML("beforeend",`<h2 class="xtra-h">Banks</h2><div class="bk bk-acts">${buildBtn()}<button type="button" class="bk-btn eo" data-bk="newbank">${IC.plus}New bank</button></div><div class="grid bk-tiles">${shownBanks().map(bankTile).join("")}${topicTile()}</div>`)}
function unit(u,v){v.insertAdjacentHTML("beforeend",`<div class="bk">${connHTML("u:"+u.n,"Goes with this training")}</div>`);watch(v)}
function pBanks(){crumbs([]);V().innerHTML=`<h2 class="xtra-h">Banks</h2><div class="bk"><div class="bk-rows">${shownBanks().map(b=>`<div class="bk-row" data-id="${esc(b.id)}"><button type="button" class="bk-h eo" aria-label="Drag to move">${IC.grip}</button>${cover(b.pic)||`<i style="background:${esc(b.c)}"></i>`}<div>${ed("bt",b.id,b.t,"Name it","h3")}${ed("bd",b.id,b.d,"What goes in here?","p")}</div>${picBtn("bank",b.id,b.pic,1)}<a class="bk-btn" href="#bank-${esc(b.id)}">Open (${all(b.id,ON()).length})</a>${SEED.banks.some(s=>s[0]===b.id)?"":`<button type="button" class="bk-x eo" data-bk="delbank" data-id="${esc(b.id)}" aria-label="Remove this bank">${IC.x}</button>`}</div>`).join("")}</div><button type="button" class="bk-btn eo" data-bk="newbank">${IC.plus}New bank</button></div>`}
const addWord={decks:"New slideshow",videos:"Add a video",trainings:"New training",books:"Add a book",activities:"Add an activity",handouts:"Add a handout",questions:"Add a question",quotes:"Add a quote",ideas:"Add an idea"};
function pBank(){const b=bankOf(CUR.id),F=FIL[b.id]=FIL[b.id]||{q:"",tags:[],deck:"",n:60};crumbs([["banks","All banks"]]);
 V().innerHTML=`<div class="bk"><div class="bk-top" style="background:${esc(b.c)}">${cover(b.pic)}<div>${ed("bt",b.id,b.t,"Name it","h2")}${ed("bd",b.id,b.d,"What goes in here?","p")}${picBtn("bank",b.id,b.pic,1)}</div></div>
 <div class="bk-bar"><input type="search" class="bk-q" placeholder="Search ${esc(b.t.toLowerCase())}" aria-label="Search" value="${esc(F.q)}"><button type="button" class="bk-btn" data-bk="filter">${IC.tag}<span>${F.tags.length?F.tags.map(topicName).map(esc).join(", "):"Any topic"}</span></button>${b.id==="decks"||b.id==="trainings"?buildBtn("","Create from your trainings"):""}<button type="button" class="bk-btn ${b.id==="decks"||b.id==="trainings"?"":"yel "}eo" data-bk="add">${IC.plus}${addWord[b.id]||"Add something"}</button></div>
 <p class="bk-count"></p><div class="bk-grid" data-list="${esc(b.id)}"></div><button type="button" class="bk-btn bk-more" data-bk="more" hidden>Show more</button></div>`;bankList()}
function match(o,F){if(F.deck&&o.deck!==F.deck)return false;const tg=o.bank==="slides"?o.tags.concat((get("d:"+o.deck)||{tags:[]}).tags):o.tags;if(F.tags.length&&!F.tags.some(t=>tg.includes(t)))return false;if(!F.q)return true;const s=(o.t+" "+(o.d||"")+" "+(o.x||"")+" "+tg.map(topicName).join(" ")).toLowerCase();return F.q.toLowerCase().split(/\s+/).every(w=>s.includes(w))}
function bankList(){const b=bankOf(CUR.id),F=FIL[b.id],g=$(".bk-grid[data-list]");if(!g)return;const L=all(b.id,ON()).filter(o=>match(o,F)),S=L.slice(0,F.n);
 g.innerHTML=S.map(o=>card(o,{drag:1,rem:o.id.startsWith("u:")?"":"del"})).join("");
 const c=$(".bk-count");c.textContent=L.length?`${L.length} ${L.length===1?"thing":"things"}${F.q||F.tags.length||F.deck?" match":""}`:F.q||F.tags.length||F.deck?"Nothing matches. Try fewer words or another topic.":"Nothing here yet.";
 $(".bk-more").hidden=L.length<=F.n;watch(g)}
/* ---------- create a training: choose trainings, their slides fill in, tap slides on or off ---------- */
const BLD={decks:[],sel:[],name:"",q:"",sq:""};
function pBuild(){const to=CUR.id,T=to&&get("d:"+to);crumbs([["bank-decks",bankOf("decks").t]].concat(T?[["d-"+to,T.t]]:[]));
 BLD.sel=BLD.sel.filter(x=>ok(get(x)));BLD.decks=BLD.decks.filter(d=>ok(get("d:"+d))&&d!==to);
 V().innerHTML=`<div class="bk bk-build"><div class="bk-head"><h2>${T?`Add slides to ${esc(T.t)}`:"Create a training"}</h2></div>${ON()?`
 ${T?"":`<div class="bk-bar"><input type="text" class="bk-q bk-name" aria-label="Name your new training" placeholder="Name your new training" value="${esc(BLD.name)}"></div>`}<div class="bk-tray"><div class="bk-bar"><b class="bk-n"></b><button type="button" class="bk-btn" data-bk="bnone">Clear</button><button type="button" class="btn" data-bk="bmake">${T?"Add these slides":"Create training"}</button></div><div class="bk-strip"></div></div>
 <h3>1. Choose trainings</h3><div class="bk-bar"><input type="search" class="bk-q" data-bq="q" placeholder="Find a training" aria-label="Find a training" value="${esc(BLD.q)}"></div><div class="bk-decks"></div>
 <h3>2. Tap the slides you want</h3><div class="bk-bar bk-sbar"><input type="search" class="bk-q" data-bq="sq" placeholder="Find a slide in the trainings you chose" aria-label="Find a slide" value="${esc(BLD.sq)}"></div><div class="bk-from"></div>`:(mine()?`<button type="button" class="btn" data-bk="build">Start</button>`:'<p class="bk-note">Only the site owner can create trainings.</p>')}</div>`;
 if(ON()){buildDecks();buildSlides();tray()}}
function buildDecks(){const q=BLD.q.toLowerCase();$(".bk-decks").innerHTML=all("decks",true).filter(d=>d.id.slice(2)!==CUR.id&&(!q||(d.t+" "+d.tags.map(topicName).join(" ")).toLowerCase().includes(q))).map(d=>{const k=d.id.slice(2);return `<label><input type="checkbox" data-bdeck="${esc(k)}"${BLD.decks.includes(k)?" checked":""}><span>${esc(d.t)}<small>${slideIds(k).length} slides</small></span></label>`}).join("")||'<p class="bk-note">No training matches.</p>'}
function buildGroup(k){const d=get("d:"+k),S=slidesOf(k).filter(s=>match(s,{q:BLD.sq,tags:[],deck:""}));if(BLD.sq&&!S.length)return "";
 return `<section class="bk-grp" data-grp="${esc(k)}"><div class="bk-hd"><h4>${esc(d.t)}</h4><button type="button" class="bk-btn" data-bk="ball" data-id="${esc(k)}">Select all</button><button type="button" class="bk-btn" data-bk="bnoneof" data-id="${esc(k)}">Unselect all</button></div><div class="bk-grid pick">${S.map(s=>{const on=BLD.sel.includes(s.id);return `<button type="button" class="bk-pk" data-bk="btog" data-id="${esc(s.id)}" aria-pressed="${on}">${miniHTML(s.deck,s.sid)}<i class="bk-ck">${CHK}</i><span>${esc(s.t)}</span></button>`}).join("")}</div></section>`}
const CHK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5L20 7"/></svg>';
function buildSlides(){const f=$(".bk-from");$(".bk-sbar").hidden=!BLD.decks.length;f.innerHTML=BLD.decks.map(buildGroup).join("")||`<p class="bk-note">${BLD.decks.length?"No slide matches.":"Choose one or more trainings above and their slides show up here."}</p>`;watch(f)}
function tray(){const st=$(".bk-strip");if(!st)return;const n=BLD.sel.length,have={};[...st.children].forEach(c=>have[c.dataset.id]=c);
 BLD.sel.forEach((id,i)=>{let c=have[id];if(!c){const s=get(id);c=document.createElement("div");c.className="bk-tr";c.dataset.id=id;c.innerHTML=`${miniHTML(s.deck,s.sid)}<div><button type="button" class="bk-h" title="Drag to move" aria-label="Drag to move">${IC.grip}</button><b></b><button type="button" class="bk-x" data-bk="btog" data-id="${esc(id)}" aria-label="Take out ${esc(s.t)}">${IC.x}</button></div>`}delete have[id];if(st.children[i]!==c)st.insertBefore(c,st.children[i]||null);$(":scope>div>b",c).textContent=i+1});
 for(const k in have)have[k].remove();$(".bk-n").textContent=n?`${n} slide${n===1?"":"s"} selected`:"No slides selected yet";$('[data-bk="bmake"]').disabled=!n;$('[data-bk="bnone"]').hidden=!n;
 $$(".bk-pk").forEach(b=>b.setAttribute("aria-pressed",BLD.sel.includes(b.dataset.id)));watch(st)}
async function buildMake(){const L=BLD.sel.map(get).filter(ok),to=CUR.id;if(!L.length)return;const b=$('[data-bk="bmake"]');b.disabled=true;b.textContent="Making it…";
 const slug=to||newDeck(BLD.name.trim()||"New training",false);await copyInto(L,slug);
 if(!to&&STACK.length>1){const y=STACK.pop(),x=STACK.pop();STACK.push(Object.assign({},y,x));ED().showUndo("Training created. It’s a draft until you share it.",ED().undoIcon+"Undo",()=>undo(true))}
 const named=!!BLD.name.trim();Object.assign(BLD,{decks:[],sel:[],name:"",q:"",sq:""});location.hash="d-"+slug;if(!to&&!named)setTimeout(()=>{const n=$('.bk-head [data-ed="t"]');if(n)startTyping(n)},200)}
function pDeck(){const id="d:"+CUR.id,o=get(id),S=slidesOf(CUR.id);crumbs([["bank-decks",bankOf("decks").t]]);const gone=DX[CUR.id]?DX[CUR.id].slides.filter(s=>!slideIds(CUR.id).includes(s[0])).length:0;
 V().innerHTML=`<div class="bk"><div class="bk-head">${o.hid?'<span class="bk-tagd">Draft: only you see this in the banks</span>':""}${ed("t",id,o.t,"Name this slideshow","h2")}${ed("d",id,o.d,"Add a few words","p")}${tagRow(id)}
 <div class="bk-acts"><button type="button" class="btn" data-bk="show">${IC.play} Present</button><button type="button" class="bk-btn eo" data-bk="addslide">${IC.plus}Blank slide</button><button type="button" class="bk-btn eo" data-bk="frombank">${IC.copy}Add slides from other trainings</button>${gone?`<button type="button" class="bk-btn eo" data-bk="gone">${IC.back}Removed slides (${gone})</button>`:""}<button type="button" class="bk-btn eo" data-bk="draft">${o.hid?"Share with staff":"Make it a draft"}</button>${picBtn("item",id,o.pic,1).replace("Add a picture","Cover picture").replace("Change picture","Change cover picture")}${o.canva?`<a class="bk-btn eo" href="https://www.canva.com/design/${esc(o.canva)}/edit" target="_blank" rel="noopener">${IC.out}Canva original</a>`:""}</div></div>
 <div class="bk-grid" data-list="deck">${S.map((s,i)=>card(s,{drag:1,rem:"rmslide",dup:1,deck:1,num:i+1})).join("")}</div>${connHTML(id)}</div>`}
async function pSlide(){const {id,sid}=CUR,o=get("d:"+id),L=slideIds(id),i=L.indexOf(sid),s=get(`s:${id}:${sid}`);crumbs([["bank-decks",bankOf("decks").t],["d-"+id,o.t]]);
 const k=`s-${id}-${sid}`;if(!pageOf(id,sid)){V().innerHTML='<p class="bk-note">Opening the slide…</p>';if(!ED())return;await load(id);if(location.hash.slice(1)!==k)return;if(!pageOf(id,sid)){V().innerHTML='<p class="bk-note">That slide couldn’t be opened. Check your internet and try again.</p>';return}}
 const p=pageOf(id,sid),ra=ratioOf(id,p);document.documentElement.classList.add("on-slide");V().style.setProperty("--ar","1/"+ra);
 V().innerHTML=`<div class="sl-stage" style="aspect-ratio:1/${ra};background:${esc(p.bg||"#fff")}"></div><div class="bk sl-under"><div class="sl-nav"><button type="button" class="bk-btn" data-bk="go" data-to="${esc(L[i-1]||"")}" ${i>0?"":"disabled"} aria-label="Slide before">${IC.L}</button><b>${i<0?"Removed":`${i+1} of ${L.length}`}</b><button type="button" class="bk-btn" data-bk="go" data-to="${esc(L[i+1]||"")}" ${i>=0&&i<L.length-1?"":"disabled"} aria-label="Next slide">${IC.R}</button><button type="button" class="btn" data-bk="show">${IC.play} Present</button>
 <button type="button" class="bk-btn eo" data-bk="addslide">${IC.plus}Blank slide after this</button><button type="button" class="bk-btn eo" data-bk="dup" data-id="${esc(s.id)}">${IC.copy}Copy this slide</button><label class="bk-btn eo">Background <input type="color" data-bkbg value="${/^#[0-9a-f]{6}$/i.test(p.bg)?p.bg:"#ffffff"}"></label>${DX[id]&&DX[id].by[sid]&&ED().isEdited(k)?`<button type="button" class="bk-btn eo" data-bk="orig">${IC.back}Put back the original</button>`:""}</div>
 ${ed("t",s.id,s.t,"Name this slide","h3")}${tagRow(s.id)}<div class="sl-notes eo"><h4 class="bk-sub">Speaker notes (show only while you’re editing)</h4>${ed("notes",s.id,p.notes||"","Add notes for yourself","p")}</div>
 <div class="sl-strip">${L.map((x,n)=>`<a href="#s-${esc(id)}-${esc(x)}"${x===sid?' class="on" aria-current="true"':""}>${miniHTML(id,x)}<b>${n+1}</b></a>`).join("")}</div>${connHTML(s.id)}</div>`;
 const on=$(".sl-strip .on");if(on)on.parentNode.scrollLeft=on.offsetLeft-120;ED().apply();watch()}
function pItem(){const o=get(CUR.id),b=bankOf(o.bank)||{id:"banks",t:"Bank"},y=ytId(o.url),links=(o.url&&!y?[["Open",o.url]]:[]).concat(o.urls||[]);crumbs([["bank-"+b.id,b.t]]);
 V().innerHTML=`<div class="bk"><div class="bk-head">${ed("t",o.id,o.t,"Name it","h2")}${ed("d",o.id,o.d,"Add a few words","p")}${tagRow(o.id)}
 ${bigPic("item",o.id,o.pic)}
 ${y?o.tags.includes("fix")?'<p class="bk-fix eo">This clip was taken off YouTube. Tap Change the video and paste a new link.</p>':`<div class="bk-player"><iframe src="https://www.youtube-nocookie.com/embed/${y}?rel=0" title="${esc(o.t)}" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe></div>`:""}
 <div class="bk-acts">${links.map(([n,u])=>`<a class="bk-btn" href="${esc(safe(u))}"${u[0]==="#"?"":' target="_blank" rel="noopener"'}>${IC.out}${esc(n)}</a>`).join("")}<button type="button" class="bk-btn eo" data-bk="urls">${IC.link}${o.bank==="videos"?"Change the video":"Links"}</button>${picBtn("item",o.id,o.pic,1)}</div></div>${connHTML(o.id)}</div>`}
const safe=u=>/^(https?:|#|mailto:|files\/|cps\/|fba\/|studio\/)/i.test(u)?u:"#";  /* files/, cps/ and fba/ are this site's own PDFs and fill-in forms */
function counts(){const c={};ids().map(get).filter(o=>ok(o)&&(ON()||!isHid(o))).forEach(o=>o.tags.forEach(t=>c[t]=(c[t]||0)+1));for(const k in pages())if(k.startsWith("_b:s:")){const o=get(k.slice(3));if(ok(o))o.tags.forEach(t=>c[t]=(c[t]||0)+1)}return c}
function pTopics(){crumbs([["banks","All banks"]]);const c=counts();V().innerHTML=`<div class="bk"><div class="bk-head"><h2>Topics</h2><p>Pick a topic to see every slideshow, video, handout and training that goes with it.</p></div><div class="bk-topics" data-list="topics">${topics().map(t=>`<div class="bk-topic${t.id==="fix"?" eo":""}" data-id="${esc(t.id)}"><button type="button" class="bk-h eo" aria-label="Drag to move">${IC.grip}</button>${cover(t.pic)}${ed("topic",t.id,t.t,"Name it","b")}${picBtn("topic",t.id,t.pic).replace(/>(<svg.*<\/svg>).*<\/button>$/,(m,s)=>` aria-label="Picture for ${esc(t.t)}" title="${t.pic?"Change picture":"Add a picture"}">${s}</button>`)}<a class="bk-btn" href="#topic-${esc(t.id)}">See all (${c[t.id]||0})</a><button type="button" class="bk-x eo" data-bk="deltopic" data-id="${esc(t.id)}" aria-label="Remove topic">${IC.x}</button></div>`).join("")}</div><button type="button" class="bk-btn eo" data-bk="newtopic">${IC.plus}New topic</button></div>`}
function pTopic(){const t=CUR.id;crumbs([["topics","Topics"]]);const L=ids().map(get).filter(o=>ok(o)&&(ON()||!isHid(o))&&o.tags.includes(t));for(const k in pages())if(k.startsWith("_b:s:")){const o=get(k.slice(3));if(ok(o)&&o.tags.includes(t))L.push(o)}
 V().innerHTML=`<div class="bk"><div class="bk-head">${ed("topic",t,topicName(t),"Name it","h2")}${bigPic("topic",t,picOf("topic",t))}${picBtn("topic",t,picOf("topic",t),1)}</div>${banks().map(b=>[b,L.filter(x=>x.bank===b.id)]).filter(x=>x[1].length).map(([b,l])=>`<h3 class="bk-sub">${esc(b.t)}</h3><div class="bk-grid sm">${l.map(x=>card(x,{small:1})).join("")}</div>`).join("")||'<p class="bk-note">Nothing has this topic yet.</p>'}</div>`}

/* ---------- typing right on the page ---------- */
let TY=null;
function startTyping(n){if(TY===n)return;finishTyping();TY=n;n.dataset.was=n.innerText;let pl=false;try{n.contentEditable="plaintext-only";pl=n.contentEditable==="plaintext-only"}catch(e){}if(!pl)n.contentEditable="true";n.focus();const r=document.createRange();r.selectNodeContents(n);if(n.innerText.trim()&&!/^New /.test(n.innerText))r.collapse(false);const s=getSelection();s.removeAllRanges();s.addRange(r)}
function finishTyping(){const n=TY;if(!n)return;TY=null;n.removeAttribute("contenteditable");const v=n.innerText.replace(/\u00a0/g," ").replace(/\n{3,}/g,"\n\n").trim(),was=(n.dataset.was||"").trim();if(v===was)return;const f=n.dataset.ed,id=n.dataset.id;
 if(!v&&/^(t|bt|topic)$/.test(f)){n.textContent=was;return}
 if(f==="t"||f==="d")set(id,{[f]:v},"Saved.");
 else if(f==="bt"||f==="bd"){const L=banks();L.find(b=>b.id===id)[f==="bt"?"t":"d"]=v;setBanks(L,"Saved.")}
 else if(f==="topic"){const L=topics();L.find(b=>b.id===id).t=v;setTopics(L,"Renamed everywhere.")}
 else if(f==="notes"){const m=/^s:([\w-]+):(\w+)$/.exec(id),k=`s-${m[1]}-${m[2]}`,p=clone(ED().page(k)),old={[k]:ED().isEdited(k)?clone(p):null};p.notes=v;commit({[k]:p},old,"Saved.")}
 $$(`[data-ed="${f}"][data-id="${CSS.escape(id)}"]`).forEach(x=>{if(x!==n)x.textContent=v});n.textContent=v;syncUnits()}

/* ---------- floating boxes: one at a time, drag by the top ---------- */
let pop=null;
function closePop(){if(pop){pop.remove();pop=null}}
function openPop(title,html,near){closePop();finishTyping();pop=document.createElement("div");pop.className="bk bk-pop";pop.setAttribute("role","dialog");pop.setAttribute("aria-label",title);pop.innerHTML=`<div class="bk-ph"><b>${esc(title)}</b><button type="button" data-bk="close" aria-label="Close">${IC.x}</button></div><div class="bk-pb">${html}</div>`;document.body.appendChild(pop);
 const r=near?near.getBoundingClientRect():{left:innerWidth/2-160,bottom:120,top:120},w=pop.offsetWidth,h=pop.offsetHeight;let y=r.bottom+8;if(y+h>innerHeight-90)y=Math.max(8,innerHeight-90-h);pop.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left))+"px";pop.style.top=y+"px";return pop}
document.addEventListener("pointerdown",e=>{const b=e.target.closest(".bk-ph");if(b&&!e.target.closest("button")){const r=pop.getBoundingClientRect(),dx=e.clientX-r.left,dy=e.clientY-r.top;e.preventDefault();const mv=v=>{pop.style.left=v.clientX-dx+"px";pop.style.top=Math.max(0,v.clientY-dy)+"px"},up=()=>{removeEventListener("pointermove",mv);removeEventListener("pointerup",up)};addEventListener("pointermove",mv);addEventListener("pointerup",up)}
 if(TY&&!TY.contains(e.target))finishTyping();
 if(pop&&!pop.contains(e.target)&&!e.target.closest("[data-bk],.pe-undochip,.pk-box"))closePop()},true);
function tagPop(near,title,has,toggle,canAdd){const p=openPop(title,`<input type="text" class="bk-in" placeholder="${canAdd?"Find or add a topic":"Find a topic"}" aria-label="Find a topic"><div class="bk-list"></div>`,near),inp=$(".bk-in",p),list=$(".bk-list",p);
 const dr=()=>{const q=inp.value.trim().toLowerCase(),T=topics().filter(t=>!q||t.t.toLowerCase().includes(q)),H=has();list.innerHTML=T.map(t=>`<label><input type="checkbox" value="${esc(t.id)}"${H.includes(t.id)?" checked":""}><span>${esc(t.t)}</span></label>`).join("")+(canAdd&&q&&!topics().some(t=>t.t.toLowerCase()===q)?`<button type="button" class="bk-btn yel" data-new>${IC.plus}Add “${esc(inp.value.trim())}”</button>`:"")};
 inp.oninput=dr;const add=()=>{const t=inp.value.trim();if(!t)return;const hit=topics().find(x=>x.t.toLowerCase()===t.toLowerCase());if(hit){if(!has().includes(hit.id))toggle(hit.id)}else if(canAdd){const id="t"+uid();setTopics(topics().concat({id,t}),"Topic added.");toggle(id)}inp.value="";dr()};
 inp.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();add()}};list.onclick=e=>{if(e.target.closest("[data-new]"))add()};list.onchange=e=>{toggle(e.target.value);dr()};dr();if(matchMedia("(hover:hover)").matches)inp.focus()}
function connPop(near,id){const me=get(id),p=openPop("Connect to "+(me.t.length>34?me.t.slice(0,32)+"…":me.t),`<input type="text" class="bk-in" placeholder="Search everything" aria-label="Search everything"><select class="bk-sel" aria-label="Which bank"><option value="">Every bank</option>${banks().map(b=>`<option value="${esc(b.id)}">${esc(b.t)}</option>`).join("")}</select><div class="bk-list"></div>`,near),inp=$(".bk-in",p),sel=$("select",p),list=$(".bk-list",p);
 const pool=banks().flatMap(b=>all(b.id,true));
 const dr=()=>{const on=new Set(conn(id).map(x=>x.id)),F={q:inp.value.trim(),tags:[],deck:""};let L=pool.filter(o=>o.id!==id&&(!sel.value||o.bank===sel.value)&&match(o,F)&&(F.q||sel.value||o.bank!=="slides"||on.has(o.id)));L.sort((a,b)=>on.has(b.id)-on.has(a.id));const n=L.length;L=L.slice(0,80);
  list.innerHTML=L.map(o=>`<label><input type="checkbox" value="${esc(o.id)}"${on.has(o.id)?" checked":""}><span>${esc(o.t)}<small>${esc((bankOf(o.bank)||{}).t||"")}${o.deck?": "+esc((get("d:"+o.deck)||{}).t||""):""}</small></span></label>`).join("")+(n>80?`<p class="bk-note">${n-80} more. Type a few words to narrow it down.</p>`:n?"":'<p class="bk-note">Nothing matches.</p>')};
 inp.oninput=dr;sel.onchange=dr;list.onchange=e=>{toggleLink(id,e.target.value);under()};dr()}
function under(){const y=window.scrollY;if(isBankPage())draw();else if(CUR.k==="slide"){const s=`s:${CUR.id}:${CUR.sid}`,c=$(".sl-under .bk-conn");if(c)c.outerHTML=connHTML(s);const t=$(".sl-under>.bk-chips");if(t)t.outerHTML=tagRow(s);watch()}else{const m=/^u(\d+)/.exec(location.hash.slice(1)),c=$("#view .bk-conn");if(m&&c){c.outerHTML=connHTML("u:"+m[1],"Goes with this training");watch()}}window.scrollTo(0,y)}
function urlsPop(near,id){const o=get(id),vid=o.bank==="videos";
 const p=openPop(vid?"YouTube link":"Links",vid?`<input type="text" class="bk-in" data-u="url" value="${esc(o.url||"")}" placeholder="Paste a YouTube link" aria-label="YouTube link"><p class="bk-note">Close the box when you’re done. It saves by itself.</p>`:`<div class="bk-urls"></div><button type="button" class="bk-btn" data-addu>${IC.plus}Add a link</button><p class="bk-note">Close the box when you’re done. It saves by itself.</p>`,near);
 if(vid){$(".bk-in",p).onchange=async e=>{const u=e.target.value.trim(),y=ytId(u),pt={url:u};if(u&&!y&&!/^https?:/i.test(u))pt.url="https://"+u;if(y&&(!o.t||/^New /.test(o.t))){try{const j=await (await fetch("https://www.youtube.com/oembed?format=json&url="+encodeURIComponent("https://www.youtube.com/watch?v="+y))).json();if(j.title)pt.t=j.title}catch(x){}}if(y&&y!==ytId(o.url)&&o.tags.includes("fix")){pt.tags=o.tags.filter(t=>t!=="fix")}set(id,pt,"Saved.");closePop();refresh()};$(".bk-in",p).focus();return}
 let L=(o.url?[["Open",o.url]]:[]).concat(o.urls||[]).map(x=>x.slice());if(!L.length)L=[["",""]];
 const box=$(".bk-urls",p),dr=()=>box.innerHTML=L.map((x,i)=>`<div class="bk-u"><input class="bk-in" data-i="${i}" data-f="0" value="${esc(x[0])}" placeholder="Button words" aria-label="Button words"><input class="bk-in" data-i="${i}" data-f="1" value="${esc(x[1])}" placeholder="Paste the link" aria-label="Link"><button type="button" class="bk-x" data-del="${i}" aria-label="Remove link">${IC.x}</button></div>`).join("");
 const sv=()=>{set(id,{url:"",urls:L.filter(x=>x[1].trim()).map(x=>[x[0].trim()||"Open",/^(https?:|#|mailto:)/i.test(x[1].trim())?x[1].trim():"https://"+x[1].trim()])},"Saved.");refresh()};
 box.onchange=e=>{L[+e.target.dataset.i][+e.target.dataset.f]=e.target.value;sv()};p.onclick=e=>{const d=e.target.closest("[data-del]");if(d){L.splice(+d.dataset.del,1);dr();sv()}else if(e.target.closest("[data-addu]")){L.push(["",""]);dr()}};dr()}

/* ---------- adding and copying slides ---------- */
const newPage=(ra)=>({items:[],bg:"#ffffff",ra:ra||.5625,notes:"",el:{},ord:{},sl:1});
function titlePage(t){const p=newPage();p.items=[{k:"shape",sh:"rect",id:"i"+uid(),x:0,y:0,w:24,h:562.5,fill:"#0d8f8a",sw:0},{k:"text",id:"i"+uid(),x:80,y:190,w:840,h:80,t,font:"Lilita One",fs:64,c:"#13201f",al:"left"},{k:"text",id:"i"+uid(),x:80,y:300,w:840,h:40,t:"Tap to add a few words",font:"Nunito",fs:28,c:"#4d6260",al:"left"}];return p}
async function copyInto(list,slug,at){ /* copies, so changing one never changes the other */
 for(const s of list)await load(s.deck);const now={},old={},add=[],names={};
 for(const s of list){const p=pageOf(s.deck,s.sid);if(!p)continue;const sid="n"+uid()+Math.floor(Math.random()*90+10),k=`s-${slug}-${sid}`,c=clone(p);c.sl=1;c.ra=ratioOf(s.deck,p);now[k]=c;old[k]=null;add.push(sid);now["_b:s:"+slug+":"+sid]={t:s.t,deck:slug,sid,bank:"slides",tags:s.tags.slice(),links:[]};old["_b:s:"+slug+":"+sid]=null}
 const L=slideIds(slug).slice();L.splice(at==null?L.length:at,0,...add);const dk="_b:d:"+slug;old[dk]=rec("d:"+slug)?clone(rec("d:"+slug)):null;now[dk]=Object.assign({},rec("d:"+slug)||{},{slides:L});commit(now,old,add.length===1?"Slide added.":add.length+" slides added.");return add}
function blank(slug,at){const sid="n"+uid(),k=`s-${slug}-${sid}`,L=slideIds(slug).slice();L.splice(at,0,sid);commit({[k]:newPage((get("d:"+slug)||{}).ratio),["_b:s:"+slug+":"+sid]:{t:"New slide",deck:slug,sid,bank:"slides",tags:[],links:[]},["_b:d:"+slug]:Object.assign({},rec("d:"+slug)||{},{slides:L})},{[k]:null,["_b:s:"+slug+":"+sid]:null,["_b:d:"+slug]:rec("d:"+slug)?clone(rec("d:"+slug)):null},"Blank slide added.");location.hash=k}
function newDeck(name,withTitle){const slug="k"+uid(),sid="n1",now={["_b:d:"+slug]:{bank:"decks",t:name,d:"",tags:[],links:[],slides:withTitle?[sid]:[],hid:1}},old={["_b:d:"+slug]:null};if(withTitle){now[`s-${slug}-${sid}`]=titlePage(name);old[`s-${slug}-${sid}`]=null;now[`_b:s:${slug}:${sid}`]={t:name,deck:slug,sid,bank:"slides",tags:[],links:[]};old[`_b:s:${slug}:${sid}`]=null}
 const o=rec("_ord:decks"),idsNow=all("decks",true).map(x=>x.id);now["_b:_ord:decks"]={ids:["d:"+slug].concat(idsNow)};old["_b:_ord:decks"]=o?clone(o):null;commit(now,old,"New slideshow made. It’s a draft until you share it.");return slug}

/* ---------- buttons ---------- */
document.addEventListener("click",async e=>{
 const t=e.target;
 /* videos and links inside slides */
 const it=t.closest(".pe-item");if(it&&(!ON()||it.closest(".bk-show"))&&!it.closest(".bk-mini")){
  const a=t.closest("a[href]");if(SHOW&&a&&a.getAttribute("href")[0]==="#"){e.preventDefault();showGo(a.getAttribute("href"));return}
  if(it.dataset.vid&&!it.querySelector("iframe,video")){const v=it.dataset.vid;it.insertAdjacentHTML("beforeend",`<iframe src="https://www.youtube-nocookie.com/embed/${esc(v)}?autoplay=1&rel=0" title="Video" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>`);return}
  if(it.dataset.href&&!a){const u=it.dataset.href;if(u[0]==="#"){SHOW?showGo(u):location.hash=u}else window.open(u,"_blank","noopener");return}}
 const b=t.closest("[data-bk]");
 if(!b){const n=t.closest(".bk [data-ed]");if(n&&ON()){e.preventDefault();startTyping(n);return}
  const c=t.closest(".bk-card");if(c&&!ON()&&!t.closest("a,button")){const a=$(".bk-th",c);if(a)location.hash=a.getAttribute("href").slice(1)}return}
 const a=b.dataset.bk,id=b.dataset.id;
 if(a==="close"){closePop();return}if(a==="show"){present(CUR.id,CUR.sid);return}
 if(a==="go"){if(b.dataset.to)location.hash=`s-${CUR.id}-${b.dataset.to}`;return}
 if(a==="more"){FIL[CUR.id].n+=60;bankList();return}
 if(a==="filter"){const F=FIL[CUR.id];tagPop(b,"Show these topics",()=>F.tags,x=>{F.tags=F.tags.includes(x)?F.tags.filter(y=>y!==x):F.tags.concat(x);$("span",b).textContent=F.tags.length?F.tags.map(topicName).join(", "):"Any topic";bankList()});return}
 if(a==="build"){if(!ON())ED().setOn(true);location.hash="build";return}
 if(!ON())return;finishTyping();
 if(a==="tags"){tagPop(b,"Topics",()=>get(id).tags,x=>{const T=get(id).tags;set(id,{tags:T.includes(x)?T.filter(y=>y!==x):T.concat(x)},"Topics changed.");under()},true);return}
 if(a==="conn"){connPop(b,id);return}
 if(a==="pic"){picPop(b,b.dataset.kind,id);return}
 if(a==="unlink"){toggleLink(b.dataset.from,id);under();return}
 if(a==="urls"){urlsPop(b,id||CUR.id);return}
 if(a==="del"){set(id,{del:1},"Removed. Undo brings it back.");refresh();return}
 if(a==="newbank"){const L=banks(),nid="k"+uid(),C=["#ffcf7a","#c9f0d8","#dfe6ff","#ffe3ef","#fff1c2","#e8f7d4","#d6efff"];L.push({id:nid,t:"New bank",d:"",c:C[L.length%C.length]});setBanks(L,"New bank made.");location.hash="bank-"+nid;setTimeout(()=>{const n=$('.bk-top [data-ed="bt"]');if(n)startTyping(n)},120);return}
 if(a==="delbank"){if(!b.dataset.sure&&all(id,true).length){b.dataset.sure=1;b.textContent="Tap again";return}setBanks(banks().filter(x=>x.id!==id),"Bank removed. Undo brings it back.");refresh();return}
 if(a==="newtopic"){const nid="t"+uid();setTopics(topics().concat({id:nid,t:"New topic"}),"Topic added.");draw();startTyping($(`[data-ed="topic"][data-id="${nid}"]`));return}
 if(a==="deltopic"){setTopics(topics().filter(x=>x.id!==id),"Topic removed. Undo brings it back.");refresh();return}
 if(a==="add"){if(CUR.id==="decks"){location.hash="d-"+newDeck("New slideshow",true);setTimeout(()=>{const n=$('.bk-head [data-ed="t"]');if(n)startTyping(n)},150);return}
  const nid="n"+uid(),o=rec("_ord:"+CUR.id),L=all(CUR.id,true).map(x=>x.id),nm="New "+({videos:"video",trainings:"training",books:"book",activities:"activity",handouts:"handout",questions:"question",quotes:"quote",ideas:"idea"}[CUR.id]||"thing");FIL[CUR.id].q="";FIL[CUR.id].tags=[];write({[nid]:{bank:CUR.id,t:nm,d:"",tags:[],links:[]},["_ord:"+CUR.id]:{ids:[nid].concat(L)}},"Added.");const v=CUR.id==="videos";draw();window.scrollTo(0,0);const n=$(`[data-ed="t"][data-id="${nid}"]`);if(v)urlsPop(n,nid);else startTyping(n);return}
 if(a==="btog"){BLD.sel=BLD.sel.includes(id)?BLD.sel.filter(x=>x!==id):BLD.sel.concat(id);tray();if(BLD.sel.includes(id)){const st=$(".bk-strip");st.scrollLeft=st.scrollWidth}return}
 if(a==="ball"){const S=$$(`[data-grp="${CSS.escape(id)}"] .bk-pk`).map(x=>x.dataset.id);BLD.sel=BLD.sel.concat(S.filter(x=>!BLD.sel.includes(x)));tray();return}
 if(a==="bnoneof"){BLD.sel=BLD.sel.filter(x=>!x.startsWith("s:"+id+":"));tray();return}
 if(a==="bnone"){BLD.sel=[];tray();return}
 if(a==="bmake"){buildMake();return}
 if(a==="frombank"){location.hash="build-"+CUR.id;return}
 if(a==="addslide"){const L=slideIds(CUR.id);blank(CUR.id,CUR.k==="slide"?L.indexOf(CUR.sid)+1:L.length);return}
 if(a==="dup"){const s=get(id),add=await copyInto([s],s.deck,slideIds(s.deck).indexOf(s.sid)+1);if(CUR.k==="slide"&&add[0])location.hash=`s-${s.deck}-${add[0]}`;else refresh();return}
 if(a==="rmslide"){const s=get(id);set("d:"+s.deck,{slides:slideIds(s.deck).filter(x=>x!==s.sid)},"Slide removed. Undo brings it back.");refresh();return}
 if(a==="gone"){openPop("Removed slides",`<div class="bk-list">${DX[CUR.id].slides.filter(s=>!slideIds(CUR.id).includes(s[0])).map(s=>`<button type="button" data-bk="ungone" data-id="${esc(s[0])}">${IC.back}${esc(s[1])}</button>`).join("")}</div>`,b);return}
 if(a==="ungone"){const L=slideIds(CUR.id).slice(),o=DX[CUR.id].slides.map(s=>s[0]),i=o.indexOf(id);let at=L.length;for(let j=i+1;j<o.length;j++)if(L.includes(o[j])){at=L.indexOf(o[j]);break}L.splice(at,0,id);set("d:"+CUR.id,{slides:L},"Put back.");closePop();refresh();return}
 if(a==="draft"){const o=get("d:"+CUR.id);set("d:"+CUR.id,{hid:o.hid?0:1},o.hid?"Shared. Staff can see it in the banks now.":"It’s a draft now. Staff won’t see it in the banks.");refresh();return}
 if(a==="orig"){const k=`s-${CUR.id}-${CUR.sid}`;commit({[k]:null},{[k]:clone(ED().page(k))},"Back to how it came from Canva.");await load(CUR.id);refresh();return}
});
document.addEventListener("input",e=>{const t=e.target;if(CUR.k==="build"){if(t.classList.contains("bk-name")){BLD.name=t.value;return}if(t.dataset.bq){BLD[t.dataset.bq]=t.value;t.dataset.bq==="q"?buildDecks():buildSlides();return}}if(t.classList.contains("bk-q")&&CUR.k==="bank"){FIL[CUR.id].q=t.value;FIL[CUR.id].n=60;bankList()}
 if(t.dataset&&t.dataset.bkbg!==undefined&&CUR.k==="slide")$(".sl-stage").style.backgroundColor=t.value});
document.addEventListener("change",e=>{const t=e.target;
 if(t.dataset&&t.dataset.bdeck){const k=t.dataset.bdeck;if(t.checked){BLD.decks=BLD.decks.concat(k)}else{BLD.decks=BLD.decks.filter(x=>x!==k);BLD.sel=BLD.sel.filter(x=>!x.startsWith("s:"+k+":"))}
  const f=$(".bk-from");if(t.checked&&BLD.decks.length>1&&!BLD.sq){f.insertAdjacentHTML("beforeend",buildGroup(k));watch(f)}else if(!t.checked&&BLD.decks.length){const g=$(`[data-grp="${CSS.escape(k)}"]`);if(g)g.remove()}else buildSlides();tray()}
 if(t.dataset&&t.dataset.bkbg!==undefined&&CUR.k==="slide"){const k=`s-${CUR.id}-${CUR.sid}`,p=ED().page(k);ED().snap();p.bg=t.value;ED().save([k]);refresh()}});
document.addEventListener("keydown",e=>{if(SHOW)return showKey(e);if(e.key==="Escape"){if(TY)finishTyping();else closePop();return}
 if(CUR.k==="slide"&&!ON()&&!/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)&&(e.key==="ArrowRight"||e.key==="ArrowLeft")){const L=slideIds(CUR.id),n=L[L.indexOf(CUR.sid)+(e.key==="ArrowRight"?1:-1)];if(n)location.hash=`s-${CUR.id}-${n}`}});

/* ---------- drag the dots to move things ---------- */
document.addEventListener("pointerdown",e=>{const h=e.target.closest(".bk-h");if(!h||!ON())return;e.preventDefault();const el=h.closest("[data-id]:not(button)"),par=el.parentElement;let moved=false,ghost=null,raf=0,px=e.clientX,py=e.clientY;const r=el.getBoundingClientRect(),ox=px-r.left,oy=py-r.top;
 const tick=()=>{const m=70;if(par.matches(".bk-strip")){const z=par.getBoundingClientRect();if(px<z.left+50)par.scrollLeft-=10;else if(px>z.right-50)par.scrollLeft+=10}else if(py<m)window.scrollBy(0,-12);else if(py>innerHeight-m-60)window.scrollBy(0,12);place();raf=requestAnimationFrame(tick)};
 const place=()=>{ghost.style.left=px-ox+"px";ghost.style.top=py-oy+"px";const o=document.elementFromPoint(px,py),s=o&&[...par.children].find(c=>c!==el&&c.contains(o));if(s){const k=[...par.children],b=k.indexOf(el)<k.indexOf(s);const q=s.getBoundingClientRect(),past=par.matches(".bk-grid,.bk-strip")?(px-q.left)/q.width:(py-q.top)/q.height;if(b?past>.35:past<.65)par.insertBefore(el,b?s.nextSibling:s)}};
 const mv=v=>{px=v.clientX;py=v.clientY;if(!moved){if(Math.hypot(px-e.clientX,py-e.clientY)<5)return;moved=true;ghost=el.cloneNode(true);ghost.className+=" bk-ghost";ghost.style.width=r.width+"px";document.body.appendChild(ghost);el.classList.add("bk-lift");raf=requestAnimationFrame(tick)}};
 const up=()=>{removeEventListener("pointermove",mv);removeEventListener("pointerup",up);removeEventListener("pointercancel",up);cancelAnimationFrame(raf);if(!moved)return;ghost.remove();el.classList.remove("bk-lift");const vis=[...par.children].map(c=>c.dataset.id);drop(el.dataset.id,vis)};
 addEventListener("pointermove",mv);addEventListener("pointerup",up);addEventListener("pointercancel",up)});
function drop(id,vis){const i=vis.indexOf(id),nx=vis[i+1],pv=vis[i-1];const put=L=>{L=L.filter(x=>x!==id);const at=nx!=null?L.indexOf(nx):pv!=null?L.indexOf(pv)+1:L.length;L.splice(at<0?L.length:at,0,id);return L};
 if(CUR.k==="deck"){const n=vis.map(x=>x.split(":")[2]);set("d:"+CUR.id,{slides:n},"Moved.");refresh()}
 else if(CUR.k==="bank"){write({["_ord:"+CUR.id]:{ids:put(all(CUR.id,true).map(x=>x.id))}},"Moved.")}
 else if(CUR.k==="build"){BLD.sel=vis;tray()}
 else if(CUR.k==="banks"){const L=banks();setBanks(vis.map(x=>L.find(b=>b.id===x)).concat(L.filter(b=>!vis.includes(b.id))),"Moved.")}
 else if(CUR.k==="topics"){const L=topics();setTopics(vis.map(x=>L.find(b=>b.id===x)),"Moved.")}}

/* ---------- present ---------- */
let SHOW=null;
async function present(slug,sid){await load(slug);const L=slideIds(slug).filter(s=>pageOf(slug,s));if(!L.length)return;const o=document.createElement("div");o.className="bk bk-show";o.innerHTML=`<div class="bk-scr"></div><div class="bk-ctl"><button type="button" data-sh="p" aria-label="Back">${IC.L}</button><span></span><button type="button" data-sh="n" aria-label="Next">${IC.R}</button>${ON()?`<button type="button" data-sh="t" aria-label="Speaker notes" title="Speaker notes">${IC.note}</button>`:""}<button type="button" data-sh="x" aria-label="Stop presenting" title="Stop presenting">${IC.x}</button></div><div class="bk-snote" hidden></div>`;document.body.appendChild(o);document.documentElement.style.overflow="hidden";
 SHOW={slug,L,i:Math.max(0,L.indexOf(sid)),o,notes:false};try{const f=o.requestFullscreen||o.webkitRequestFullscreen;if(f){const r=f.call(o);if(r&&r.catch)r.catch(()=>{})}}catch(e){}
 o.addEventListener("click",e=>{const b=e.target.closest("[data-sh]");if(b){const a=b.dataset.sh;if(a==="x")showEnd();else if(a==="t"){SHOW.notes=!SHOW.notes;showDraw()}else showStep(a==="n"?1:-1);return}if(e.target.closest("a,[data-vid],[data-href],iframe,.bk-snote"))return;showStep(e.clientX<innerWidth*.25?-1:1)});
 let sx=null;o.addEventListener("touchstart",e=>{sx=e.touches[0].clientX},{passive:true});o.addEventListener("touchend",e=>{if(sx==null)return;const d=e.changedTouches[0].clientX-sx;sx=null;if(Math.abs(d)>50){e.preventDefault();showStep(d<0?1:-1)}});
 showDraw()}
function showDraw(){const S=SHOW;if(!S)return;const sid=S.L[S.i],p=pageOf(S.slug,sid),ra=ratioOf(S.slug,p),h=innerHeight-(S.notes?Math.min(220,innerHeight*.3):0),w=Math.min(innerWidth,h/ra),s=$(".bk-scr",S.o);Object.assign(s.style,{width:w+"px",height:w*ra+"px",left:(innerWidth-w)/2+"px",top:(h-w*ra)/2+"px"});ED().paint(s,p,w);ED().drawInto(s,p.items,w);$(".bk-ctl span",S.o).textContent=`${S.i+1} / ${S.L.length}`;const n=$(".bk-snote",S.o);n.hidden=!S.notes;n.textContent=p.notes||"No notes on this slide."}
function showStep(d){const S=SHOW,n=S.i+d;if(n<0||n>=S.L.length)return;S.i=n;showDraw()}
function showGo(u){const p=parseS(u.slice(1));if(p&&p.slug===SHOW.slug&&SHOW.L.includes(p.sid)){SHOW.i=SHOW.L.indexOf(p.sid);showDraw()}}
function showEnd(){const S=SHOW;if(!S)return;SHOW=null;S.o.remove();document.documentElement.style.overflow="";try{if(document.fullscreenElement)document.exitFullscreen()}catch(e){}if(CUR.k==="slide"&&S.L[S.i]!==CUR.sid)location.hash=`s-${S.slug}-${S.L[S.i]}`}
function showKey(e){if(/^(ArrowRight|PageDown| |Enter)$/.test(e.key)){e.preventDefault();showStep(1)}else if(/^(ArrowLeft|PageUp)$/.test(e.key)){e.preventDefault();showStep(-1)}else if(e.key==="Escape"){showEnd()}else if(e.key==="n"){const b=$('[data-sh="t"]',SHOW.o);if(b)b.click()}}
document.addEventListener("fullscreenchange",()=>{if(SHOW){if(!document.fullscreenElement&&SHOW.full)showEnd();else if(SHOW){SHOW.full=!!document.fullscreenElement;setTimeout(showDraw,60)}}});

/* Edit page on/off changes what shows (drafts, buttons) */
let wasOn=null;new MutationObserver(()=>{const n=document.documentElement.classList.contains("pe-on");if(n!==wasOn&&wasOn!==null&&CUR.k)setTimeout(()=>{finishTyping();refresh()},0);wasOn=n}).observe(document.documentElement,{attributes:true,attributeFilter:["class"]});
return {route,home,unit,pristine,undo,canUndo:()=>isBankPage()&&STACK.length>0,ready(){wasOn=document.documentElement.classList.contains("pe-on");if(CUR.k||/^u\d/.test(location.hash.slice(1)))draw2();},get,all,places};
/* every page on the site, for the editor's link picker */
function places(){const P=window.PE||[];return [["Main pages",[["home","Home"],["banks","All banks"],["topics","Topics"]]],["Trainings",P.map(u=>["u"+u.n,u.t])],["Lessons",P.flatMap(u=>u.lessons.map(l=>["l"+l.n,`Lesson ${l.n}: ${l.t}`]))],["Banks",shownBanks().map(b=>["bank-"+b.id,b.t])],["Slideshows",all("decks",true).map(d=>["d-"+d.id.slice(2),d.t])]].concat(CUR.k==="slide"?[["Slides in this one",slidesOf(CUR.id).map((s,i)=>[`s-${s.deck}-${s.sid}`,`${i+1}. ${s.t}`])]]:[])}
function draw2(){if(CUR.k)draw();else if(typeof window.route==="function")window.route()}
})();
