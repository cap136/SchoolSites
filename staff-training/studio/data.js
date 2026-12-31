/* Story and Game Maker: saving, pictures and shared pieces (data.js)
   Everything saves by itself to the site's Page Edits sheet, Pages tab, one row per story or game ("_st:<id>").
   Pictures go through the same Add a picture box (../pics.js) and Drive folder as the rest of the site. */
window.ST=(function(){
"use strict";
const C=window.STUDIO||{},LS=C.ls||"stt-pe",PRE=C.pre||"_st:",SK=LS+(C.key?"-"+C.key:"");  /* LS holds the Editor PIN (shared by her sites); SK is this site's own */
const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const esc=t=>String(t==null?"":t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const clone=o=>JSON.parse(JSON.stringify(o));
const get=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
const I=(d,f)=>`<svg viewBox="0 0 24 24" fill="${f?"currentColor":"none"}" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC={back:I('<path d="M15 5l-7 7 7 7"/>'),plus:I('<path d="M12 5v14M5 12h14"/>'),x:I('<path d="M6 6l12 12M18 6L6 18"/>'),theme:I('<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 1.5-2.2-.6-1.6.4-2.8 2-2.800H18a3 3 0 0 0 3-3c0-5.5-4-10-9-10z"/><path d="M7.5 12h.01M10 7.500h.01M15 7.500h.01" stroke-width="3.2"/>'),
gear:I('<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.600l2.1 2.100M16.3 16.300l2.1 2.100M18.4 5.600l-2.1 2.100M7.7 16.300l-2.1 2.1"/>'),eye:I('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),list:I('<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>'),
play:I('<path d="M7 4l13 8-13 8z"/>',1),undo:I('<path d="M9 7L4 12l5 5"/><path d="M4 12h10a6 6 0 0 1 0 12" transform="translate(0,-4)"/>'),grip:I('<path d="M9 5h.01M15 5h.01M9 12h.01M15 12h.01M9 19h.01M15 19h.01" stroke-width="3.4"/>'),copy:I('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>'),
trash:I('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'),up:I('<path d="M6 15l6-6 6 6"/>'),down:I('<path d="M6 9l6 6 6-6"/>'),pic:I('<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 17l-5-5-9 8"/>'),check:I('<path d="M5 13l5 5L20 6"/>'),say:I('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9a4 4 0 0 1 0 6"/>'),
full:I('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),people:I('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-4 3-6 6.5-6s6.5 2 6.5 6"/><path d="M16 5a3.5 3.5 0 0 1 0 6.500M18 14.500c2.2.8 3.5 2.7 3.5 5.5"/>'),link:I('<path d="M10 14a4 4 0 0 0 6 0l4-4a4 4 0 0 0-6-6l-1 1"/><path d="M14 10a4 4 0 0 0-6 0l-4 4a4 4 0 0 0 6 6l1-1"/>')};

/* ---------- block types ---------- */
/* c = tile color, g = group, q = a question people answer, s = small drawing for the tile */
const bar=(x,y,w,o)=>`<rect x="${x}" y="${y}" width="${w}" height="5" rx="2" fill="#13201f" opacity="${o||1}"/>`;
const T={
text:{n:"Text",c:"#ffffff",g:"Story",s:bar(12,9,56,.85)+bar(20,20,40,.35)+bar(16,29,48,.35)},
image:{n:"Picture",c:"#bfe7f2",g:"Story",s:'<rect x="18" y="8" width="44" height="29" rx="4" fill="#fff" stroke="#13201f" stroke-width="3"/><circle cx="31" cy="18" r="4" fill="#13201f"/><path d="M22 34l13-9 8 6 8-8 9 9" fill="none" stroke="#13201f" stroke-width="3"/>'},
video:{n:"Video",c:"#ffb9a8",g:"Story",s:'<rect x="16" y="8" width="48" height="29" rx="6" fill="#fff" stroke="#13201f" stroke-width="3"/><path d="M35 15l14 7.5-14 7.500z" fill="#13201f"/>'},
audio:{n:"Audio",c:"#d9efb4",g:"Story",s:'<g stroke="#13201f" stroke-width="5" stroke-linecap="round"><path d="M24 18v9M32 12v21M40 7v31M48 14v17M56 19v7"/></g>'},
embed:{n:"Embed",c:"#ffe08a",g:"Story",s:'<rect x="16" y="8" width="48" height="29" rx="4" fill="#fff" stroke="#13201f" stroke-width="3"/><path d="M34 16l-7 6.5 7 6.500M46 16l7 6.5-7 6.5" fill="none" stroke="#13201f" stroke-width="3"/>'},
scene:{n:"Media scene",c:"#ffd9c2",g:"Story",s:'<rect x="14" y="7" width="52" height="25" rx="4" fill="#fff" stroke="#13201f" stroke-width="3"/><path d="M35 13l11 6.5-11 6.5z" fill="#13201f"/><path d="M28 39h24" stroke="#13201f" stroke-width="4" stroke-linecap="round"/>'},
idea:{n:"Name the concept",c:"#fff1a8",g:"Story",s:'<circle cx="40" cy="19" r="12" fill="#fff" stroke="#13201f" stroke-width="3"/><path d="M34 36h12M36 41h8" stroke="#13201f" stroke-width="3" stroke-linecap="round"/><path d="M35 19l4 4 7-8" fill="none" stroke="#13201f" stroke-width="3"/>'},
pick:{n:"Pick the answer",c:"#d8cbff",g:"Questions",q:1,s:'<g stroke="#13201f" stroke-width="2.5"><rect x="13" y="7" width="25" height="14" rx="4" fill="#3dc1d3"/><rect x="42" y="7" width="25" height="14" rx="4" fill="#ff8a3d"/><rect x="13" y="25" width="25" height="14" rx="4" fill="#ffd23f"/><rect x="42" y="25" width="25" height="14" rx="4" fill="#fff"/></g>'},
tf:{n:"True or false",c:"#c9f0d8",g:"Questions",q:1,s:'<g stroke="#13201f" stroke-width="3" fill="none"><circle cx="28" cy="23" r="12" fill="#fff"/><circle cx="54" cy="23" r="12" fill="#fff"/><path d="M22 23l4 5 8-9M49 18l10 10M59 18L49 28"/></g>'},
type:{n:"Type the answer",c:"#ffe3ef",g:"Questions",q:1,s:'<rect x="12" y="14" width="56" height="18" rx="5" fill="#fff" stroke="#13201f" stroke-width="3"/><path d="M20 19v8" stroke="#13201f" stroke-width="3"/>'},
list:{n:"Name a few",c:"#cdeee6",g:"Questions",q:1,s:'<g stroke="#13201f" stroke-width="2.5"><rect x="26" y="6" width="38" height="9" rx="3" fill="#fff"/><rect x="26" y="18" width="38" height="9" rx="3" fill="#fff"/><rect x="26" y="30" width="38" height="9" rx="3" fill="#fff"/></g><g fill="#13201f"><circle cx="18" cy="10.5" r="3"/><circle cx="18" cy="22.5" r="3"/><circle cx="18" cy="34.5" r="3"/></g>'},
order:{n:"Put in order",c:"#fde2d4",g:"Questions",q:1,s:'<g fill="#fff" stroke="#13201f" stroke-width="2.5"><rect x="14" y="6" width="40" height="9" rx="3"/><rect x="14" y="18" width="40" height="9" rx="3"/><rect x="14" y="30" width="40" height="9" rx="3"/></g><path d="M63 9v27M58 31l5 6 5-6" stroke="#13201f" stroke-width="3" fill="none"/>'},
scale:{n:"Slide to a number",c:"#d6efff",g:"Questions",q:1,s:'<path d="M12 23h56" stroke="#13201f" stroke-width="4" stroke-linecap="round"/><circle cx="46" cy="23" r="8" fill="#ffd23f" stroke="#13201f" stroke-width="3"/>'},
poll:{n:"Poll",c:"#fff1c2",g:"Ask the room",q:1,s:'<g fill="#fff" stroke="#13201f" stroke-width="2.5"><rect x="17" y="21" width="11" height="17"/><rect x="34" y="8" width="11" height="30"/><rect x="51" y="15" width="11" height="23"/></g>'},
words:{n:"Open question",c:"#dfe6ff",g:"Ask the room",q:1,s:'<path d="M14 8h52v22H36l-9 8v-8H14z" fill="#fff" stroke="#13201f" stroke-width="3" stroke-linejoin="round"/>'+bar(22,14,34,.6)+bar(22,21,22,.35)},
talk:{n:"Talk it over",c:"#e8f7d4",g:"Ask the room",s:'<g fill="#fff" stroke="#13201f" stroke-width="3"><circle cx="29" cy="24" r="12"/><circle cx="51" cy="24" r="12"/></g>'},
/* p = a party round: several steps, needs phones (party.js) */
fool:{n:"Fool the room",c:"#ffd0c2",g:"Party rounds",q:1,p:1,h:"Everyone types a fake answer, then tries to spot the real one.",s:'<path d="M12 10h25v15H25l-7 7v-7h-6z" fill="#fff" stroke="#13201f" stroke-width="3" stroke-linejoin="round"/><path d="M43 14h25v15h-6v7l-7-7H43z" fill="#ffd23f" stroke="#13201f" stroke-width="3" stroke-linejoin="round"/>'},
best:{n:"Best answer",c:"#fff0a8",g:"Party rounds",q:1,p:1,h:"Everyone finishes the line. The room votes for the best one.",s:'<g stroke="#13201f" stroke-width="3" stroke-linejoin="round"><path d="M28 7h24v11a12 12 0 0 1-24 0z" fill="#ffd23f"/><path d="M28 11h-8c0 8 4 11 9 11M52 11h8c0 8-4 11-9 11" fill="none"/><path d="M40 30v6M30 38h20" fill="none" stroke-linecap="round"/></g>'},
odd:{n:"Odd one out",c:"#d9d2ff",g:"Party rounds",q:1,p:1,h:"One person secretly gets a different question. Who was it?",s:'<g stroke="#13201f" stroke-width="3"><circle cx="17" cy="23" r="9" fill="#fff"/><circle cx="40" cy="23" r="9" fill="#fff"/><rect x="54" y="14" width="18" height="18" rx="3" fill="#ff8a3d"/></g>'},
room:{n:"Read the room",c:"#c8eddb",g:"Party rounds",q:1,p:1,h:"Answer in private, then guess how many people said the same.",s:'<path d="M14 32a26 26 0 0 1 52 0z" fill="#fff" stroke="#13201f" stroke-width="3" stroke-linejoin="round"/><path d="M40 32l13-15" stroke="#13201f" stroke-width="4" stroke-linecap="round"/><circle cx="40" cy="32" r="4" fill="#13201f"/>'},
draw:{n:"Draw it",c:"#cfe6ff",g:"Party rounds",q:1,p:1,h:"Draw on your phone. Everyone makes up fake titles for it.",s:'<path d="M14 34c8-16 12 6 20-6s8-14 14-6" fill="none" stroke="#d23b2a" stroke-width="4" stroke-linecap="round"/><path d="M50 25L63 8l6 5-13 16-8 3z" fill="#ffd23f" stroke="#13201f" stroke-width="3" stroke-linejoin="round"/>'},
/* one = also works on one screen with teams, no phones */
feel:{n:"Find the feeling",c:"#e6e0f5",g:"Party rounds",q:1,p:1,one:1,h:"One person gives a clue for a secret feeling. Everyone else finds it on the map.",s:'<g stroke="#13201f" stroke-width="2.5"><rect x="17" y="5" width="22" height="17" rx="3" fill="#f58472"/><rect x="41" y="5" width="22" height="17" rx="3" fill="#ffd23f"/><rect x="17" y="24" width="22" height="17" rx="3" fill="#7fb0f2"/><rect x="41" y="24" width="22" height="17" rx="3" fill="#7fcf97"/></g><circle cx="55" cy="13" r="5.5" fill="#fff" stroke="#13201f" stroke-width="3"/>'},
rate:{n:"Place the feeling",c:"#ffe0ea",g:"Party rounds",q:1,p:1,one:2,h:"Show a clip, picture or scenario. Everyone places the feeling on the map.",s:'<rect x="10" y="9" width="28" height="28" rx="4" fill="#fff" stroke="#13201f" stroke-width="3"/><path d="M20 16l10 7-10 7z" fill="#13201f"/><g stroke="#13201f" stroke-width="2.5"><rect x="44" y="9" width="13" height="13" rx="2" fill="#f58472"/><rect x="59" y="9" width="13" height="13" rx="2" fill="#ffd23f"/><rect x="44" y="24" width="13" height="13" rx="2" fill="#7fb0f2"/><rect x="59" y="24" width="13" height="13" rx="2" fill="#7fcf97"/></g>'},
gw:{n:"Guess the word",c:"#d5f2dc",g:"Party rounds",q:1,p:1,one:2,h:"A clip loops or a picture stays up while everyone guesses the word. Misses pile up in red. Tap the right one to turn it green.",s:'<g stroke="#13201f" stroke-width="2.5"><rect x="9" y="8" width="38" height="30" rx="3" fill="#ffb3a7"/><path d="M18 8v30M28 8v30M38 8v30" fill="none"/><rect x="53" y="15" width="19" height="15" rx="3" fill="#8fe0a6"/></g><path d="M58 22l3.500 3.500 6-7" fill="none" stroke="#13201f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'}
};
const COL=["#3dc1d3","#ff8a3d","#b79bff","#ffd23f","#ff8fc0","#a3cb38","#7fa8ff","#e0b27a"],LET="ABCDEFGH";
const SCORED=b=>["pick","tf","type","list","order","scale"].includes(b.k)&&b.pts!==0;
function blank(k){const b={id:uid(),k};
 if(k==="text")b.h="";
 if(k==="pick")Object.assign(b,{q:"",o:["","","",""],c:[0],secs:20});
 if(k==="tf")Object.assign(b,{q:"",o:["True","False"],c:[0],secs:15});
 if(k==="type")Object.assign(b,{q:"",a:[""],secs:30});
 if(k==="list")Object.assign(b,{q:"",a:["","",""],n:3,secs:60});
 if(k==="order")Object.assign(b,{q:"",o:["","",""],secs:45});
 if(k==="scale")Object.assign(b,{q:"",min:0,max:10,v:5,tol:0,secs:20});
 if(k==="poll")Object.assign(b,{q:"",o:["","",""],secs:30});
 if(k==="words")Object.assign(b,{q:"",secs:60});
 if(k==="talk")Object.assign(b,{q:"",secs:120});
 if(k==="scene")Object.assign(b,{t:"",s:"",kind:"",w:"",q:"",url:""});
 if(k==="idea")Object.assign(b,{t:"",x:"",kid:"",you:"",url:"",lab:""});
 if(k==="fool")Object.assign(b,{q:"",a:[""],o:["",""],secs:60});
 if(k==="best")Object.assign(b,{q:"",vs:0,secs:60});
 if(k==="odd")Object.assign(b,{q:"",q2:"",secs:45});
 if(k==="room")Object.assign(b,{q:"",o:["Yes","No"],secs:20});
 if(k==="draw")Object.assign(b,{q:"Draw what's on your phone",o:["","","",""],n:3,secs:90});
 if(k==="feel")Object.assign(b,{q:"Find the feeling",sm:0,cl:2,wd:1,n:3,secs:45});
 if(k==="rate")Object.assign(b,{t:"",q:"",o:["How do they feel?","How would you feel?"],url:"",sm:0,wd:1,nm:0,nn:0,secs:60});
 if(k==="gw")Object.assign(b,{q:"",t:"",url:"",a:[""],lp:1,sd:0,mb:0,au:0,secs:0});
 return b}
const tile=k=>`<svg viewBox="0 0 80 46" aria-hidden="true">${T[k].s}</svg>`;

/* ---------- themes ---------- */
const TH={
 ink:["Ink","#22302f","#ffffff",1],lake:["Deep teal","#0b5956","#ffffff",1],plum:["Plum","#4a2f5e","#ffffff",1],brick:["Brick","#7a3326","#ffffff",1],pine:["Pine","#23492f","#ffffff",1],night:["Night blue","#22335c","#ffffff",1],
 mist:["Mist","#eaf7f6","#13201f"],sun:["Sunshine","#fff1b8","#13201f"],sky:["Sky","#d6efff","#13201f"],mint:["Mint","#d8f3e0","#13201f"],blush:["Blush","#ffe3ea","#13201f"],lilac:["Lilac","#e9e1ff","#13201f"],paper:["Paper","#f7f3ea","#13201f"]};
const lum=h=>{const n=parseInt(h.slice(1),16);return [16,8,0].map(s=>{const v=((n>>s)&255)/255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0)};
function themeCss(d){const t=/^#[0-9a-f]{6}$/i.test(d.theme||"")?["",d.theme,lum(d.theme)>.3?"#13201f":"#ffffff"]:TH[d.theme]||TH.ink;return `--pg:${t[1]};--pt:${t[2]}`}

/* ---------- the sheet ---------- */
const API=C.api||"";let PAGES={},PICS={},DOCS=get(SK+"-studio",{}),DIRTY=new Set(get(SK+"-studio-dirty",[])),pushT,busy=false,onState=()=>{},state="Saved";
const pin=()=>get(LS+"-pin","");
const canEdit=()=>!API||!!pin();
const setState=s=>{state=s;onState(s)};
async function post(body,keep){const r=await fetch(API,{method:"POST",keepalive:!!keep,body:JSON.stringify(Object.assign({key:pin()},body))});return r.json()}
const keepLocal=()=>{put(SK+"-studio",DOCS);put(SK+"-studio-dirty",[...DIRTY])};
async function load(){if(!API)return;try{const j=await (await fetch(API+"?action=all&t="+Date.now())).json();if(!j.ok)throw 0;const lb=DIRTY.has("=_labels")&&PAGES._labels;PAGES=j.pages||{};if(lb)PAGES._labels=lb;Object.assign(PICS,j.pics||{});const old=DOCS;DOCS={};for(const k in PAGES)if(k.startsWith(PRE))DOCS[k.slice(PRE.length)]=PAGES[k];for(const id of DIRTY)if(!id.startsWith("="))old[id]?DOCS[id]=old[id]:delete DOCS[id];keepLocal();if(DIRTY.size)push()}catch(e){setState("Can't reach the sheet. Showing what's on this device.")}}
/* "=" keys are other rows (the bank card for a story, the My pictures list) */
function queue(k){DIRTY.add(k);keepLocal();setState(API?"Saving…":"Saved on this device");clearTimeout(pushT);if(API)pushT=setTimeout(push,900)}
async function push(keep){if(!API||busy||!DIRTY.size)return;if(!pin()){setState("Saved on this device");return}busy=true;let bad="";
 for(const k of [...DIRTY]){const other=k[0]==="=",v=other?PAGES[k.slice(1)]:DOCS[k],data=v?JSON.stringify(v):"";
  if(data.length>49000){bad="This one is too long for the sheet. Move some blocks into a second one.";continue}
  try{const j=await post({action:"savePage",page:other?k.slice(1):PRE+k,data},keep);const now=other?PAGES[k.slice(1)]:DOCS[k];if(j.ok){if((now?JSON.stringify(now):"")===data)DIRTY.delete(k)}else{bad=j.error==="PIN"?"The Editor PIN changed. Type the new one.":"The sheet said: "+(j.error||"error");if(j.error==="PIN")put(LS+"-pin","");break}}catch(e){bad="Saved on this device. Will try the sheet again.";clearTimeout(pushT);pushT=setTimeout(push,12000);break}}
 busy=false;keepLocal();if(bad)setState(bad);else if(DIRTY.size)push();else setState("Saved")}
addEventListener("pagehide",()=>{if(DIRTY.size)push(true)});
/* BASE: trainings that ship with the site (studio/training.js). Changing one saves a copy in the sheet that shows instead; removing that copy puts the original back. */
const BASE={};(window.STUDIO_DOCS||[]).forEach(d=>BASE[d.id]=d);
const doc=id=>DOCS[id]||(BASE[id]?clone(BASE[id]):null);
function saveDoc(d){d.up=Date.now();DOCS[d.id]=d;queue(d.id);bankCard(d)}
function delDoc(id){delete DOCS[id];queue(id);if(PAGES["_b:st-"+id]){delete PAGES["_b:st-"+id];queue("=_b:st-"+id)}}
/* a party game is a live game made mostly of party rounds */
const kindOf=d=>d.kind==="game"&&(d.party||d.blocks.some(b=>T[b.k]&&T[b.k].p))?"party":d.kind,KN={story:"Story",game:"Live game",party:"Party game"};
const count=d=>{const n=d.blocks.filter(b=>T[b.k].q).length,w=kindOf(d)==="party"?"round":"question";return n+" "+w+(n===1?"":"s")};
/* a finished story or game also shows in the site's bank, with its topics */
function bankCard(d){if(!C.bank)return;const k="_b:st-"+d.id,old=PAGES[k];if(!d.pub&&!old)return;
 const r=Object.assign({links:[]},old,{bank:(old&&old.bank)||C.bank,t:d.t||"Untitled",d:d.d||KN[kindOf(d)],url:"studio/#"+(d.kind==="game"?"open/":"read/")+d.id,tags:d.tags||[]});if(d.pub)delete r.hid;else r.hid=1;if(d.cover&&d.cover.img)r.pic={img:d.cover.img};else delete r.pic;
 if(JSON.stringify(r)!==JSON.stringify(old)){PAGES[k]=r;queue("="+k)}}
const topics=()=>{const r=PAGES["_b:_tags"];return ((r&&r.list)||(window.BK_SEED&&BK_SEED.tags)||[]).filter(t=>t[0]!=="fix")};

/* ---------- filling the page ----------
   Blocks sit two across when they belong together: a scene with the concept after it (unless the scene has a clip or picture, which needs the full width), and any other two neighbors. The rest go all the way across. */
function rows(L){const o=[],n=b=>b.k==="scene"||b.k==="idea";for(let i=0;i<L.length;i++){const a=L[i],b=L[i+1],two=b&&(n(a)||n(b)?a.k==="scene"&&b.k==="idea"&&!a.url&&!a.img:(i>0||a.k!=="text")&&!(a.k==="text"&&n(L[i+2]||{}))&&!(b.k==="text"&&n(L[i+2]||{})));if(two){o.push("h2w","h2w");i++}else o.push("w2w")}return o}
/* ---------- typing right on the page ----------
   Any words marked with W() can be tapped and typed on devices with the Editor PIN. They save to the session itself, so they change everywhere it shows. */
const W=(d,b,f,rich)=>canEdit()&&API&&!d.ready?` contenteditable="${rich?"true":"plaintext-only"}" spellcheck="true" data-w="${esc([d.id,b?b.id:"",f].join("|"))}"`:"";
/* Words that belong to a page and not to a session (a header, the consent words): saved together in the "_labels" row. */
const lv=(k,def)=>(PAGES._labels||{})[k]||def,L=k=>canEdit()&&API?` contenteditable="plaintext-only" spellcheck="true" data-l="${esc(k)}"`:"";let lOld=null;
document.addEventListener("focusin",e=>{const t=e.target;if(t.dataset&&t.dataset.l)lOld={k:t.dataset.l,v:(PAGES._labels||{})[t.dataset.l]||"",now:t.innerText}});
document.addEventListener("input",e=>{const t=e.target;if(!t.dataset||!t.dataset.l)return;const v=t.innerText.replace(/\n$/,"");PAGES._labels=Object.assign({},PAGES._labels,{[t.dataset.l]:v});$$("[data-l]").forEach(x=>{if(x!==t&&x.dataset.l===t.dataset.l)x.textContent=v});queue("=_labels")});
document.addEventListener("focusout",e=>{const t=e.target,o=lOld;if(!t.dataset||!t.dataset.l||!o)return;lOld=null;if(t.innerText===o.now)return;toast("Changed. It saves by itself.","Undo",()=>{PAGES._labels=Object.assign({},PAGES._labels,{[o.k]:o.v});$$("[data-l]").forEach(x=>{if(x.dataset.l===o.k)x.textContent=o.now});queue("=_labels")})});
let wOld=null;
document.addEventListener("focusin",e=>{const t=e.target;if(t.dataset&&t.dataset.w){const d=doc(t.dataset.w.split("|")[0]);wOld=d&&{id:d.id,was:!!DOCS[d.id],j:JSON.stringify(d)}}});
document.addEventListener("input",e=>{const t=e.target;if(!t.dataset||!t.dataset.w)return;const [id,bid,f]=t.dataset.w.split("|"),d=doc(id);if(!d)return;const o=bid?d.blocks.find(b=>b.id===bid):d;if(!o)return;o[f]=f==="h"?clean(t.innerHTML):t.innerText.replace(/\n$/,"");saveDoc(d);
 $$("[data-w]").forEach(x=>{if(x!==t&&x.dataset.w===t.dataset.w)f==="h"?x.innerHTML=o[f]:x.textContent=o[f]})});
document.addEventListener("focusout",e=>{const t=e.target;if(!t.dataset||!t.dataset.w||!wOld)return;const o=wOld,d=doc(o.id);wOld=null;if(!d)return;const a=JSON.parse(o.j);delete a.up;const b=clone(d);delete b.up;if(JSON.stringify(a)===JSON.stringify(b))return;
 toast(API?"Changed. It saves by itself.":"Changed.","Undo",()=>{if(o.was)saveDoc(JSON.parse(o.j));else delDoc(o.id);dispatchEvent(new HashChangeEvent("hashchange"))})});
document.addEventListener("keydown",e=>{const t=e.target;if(t.dataset&&(t.dataset.w||t.dataset.l)&&e.key==="Escape"){e.stopPropagation();t.blur()}},true);
document.addEventListener("paste",e=>{const t=e.target.closest&&e.target.closest('[data-w$="|h"]');if(t){e.preventDefault();document.execCommand("insertText",false,e.clipboardData.getData("text/plain"))}});

/* ---------- pictures ---------- */
const src=k=>!k?"":/^(https?:|data:|blob:)/.test(k)?k:/^slides\//.test(k)?(C.pics||C.home)+k:PICS[k]||(window.PageEditor&&PageEditor.picSrc?PageEditor.picSrc(k):"")||"";
async function putPic(data){const id="i"+uid();PICS[id]=data;if(API&&pin()){try{const j=await post({action:"savePic",id,data});if(j.ok){PICS[id]=j.url;return id}}catch(e){}}
 toast("That picture couldn't be saved to Drive. Check your connection and add it again.");return id}
if(window.PicKit)PicKit.init({put:putPic,src,say:m=>toast(m),lib:()=>(PAGES._pics||{}).lib||[],libSet:L=>{PAGES._pics={lib:L};queue("=_pics")}});

/* ---------- links people paste ---------- */
const https=u=>{u=String(u||"").trim();if(/<iframe/i.test(u)){const m=/src=["']([^"']+)/i.exec(u);u=m?m[1].replace(/&amp;/g,"&"):""}if(u&&!/^[a-z]+:/i.test(u))u="https://"+u;try{const x=new URL(u);return x.protocol==="https:"?x.href:""}catch(e){return ""}};
const yt=u=>{const m=/(?:youtu\.be\/|[?&]v=|shorts\/|embed\/|live\/)([\w-]{11})/.exec(u);return m&&/youtu/.test(u)?m[1]:""};
const secsOf=u=>{const m=/[?&#](?:t|start)=(?:(\d+)m)?(\d+)s?/.exec(u);return m?(+(m[1]||0))*60+ +m[2]:0};
function frame(u,h,t,mw){return `<iframe src="${esc(u)}" title="${esc(t||"Shared page")}" loading="lazy" style="${h?`height:${h}px`:"aspect-ratio:16/9"}${mw?`;max-width:${mw}px;margin-inline:auto`:""}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" sandbox="allow-scripts allow-same-origin allow-popups allow-forms allow-presentation"></iframe>`}
/* lp = play over and over, from b.ls to b.le seconds (both optional). The looper at the end of this file does the jumping back. */
const lpTag=(h,b,u)=>b.lp?h.replace(/^<(iframe|video)/,`<$1 data-lp="${+b.ls||secsOf(u)||0},${+b.le||0}"`).replace('loading="lazy"',""):h;
function media(b){const u=https(b.url);if(!u)return "";const y=yt(u),dr=/drive\.google\.com\/(?:file\/d\/|open\?id=)([\w-]{20,})/.exec(u);let m;
 if(y){const st=b.lp&&+b.ls||secsOf(u);return lpTag(frame(`https://www.youtube-nocookie.com/embed/${y}?rel=0${st?"&start="+Math.floor(st):""}${b.lp?`&enablejsapi=1&autoplay=1&playsinline=1&mute=${b.sd?0:1}&origin=${encodeURIComponent(location.origin)}`:""}`,0,b.cap||"Video"),b,u)}
 if((m=/giphy\.com\/(?:gifs|clips|embed)\/(?:[\w-]*-)?(\w+)/.exec(u)))return frame("https://giphy.com/embed/"+m[1],0,b.cap||"GIF");
 if((m=/tenor\.com\/(?:[\w-]+\/)?(?:view\/[^?#]*?-|embed\/)(\d+)(?:[?#]|$)/.exec(u)))return frame("https://tenor.com/embed/"+m[1],0,b.cap||"GIF");
 if(/\.(gif|webp|png|jpe?g|avif)(\?|#|$)/i.test(u))return `<img src="${esc(u)}" alt="${esc(b.cap||"")}" referrerpolicy="no-referrer">`;
 if((m=/vimeo\.com\/(?:video\/)?(\d+)/.exec(u)))return lpTag(frame("https://player.vimeo.com/video/"+m[1]+(b.lp?`?autoplay=1&loop=1&muted=${b.sd?0:1}`:""),0,b.cap||"Video"),b,u);
 /* Instagram and Facebook only show in a page through their own embed address, so normal links are turned into it */
 if((m=/instagram\.com\/(?!share\/)(?:[\w.]+\/)?(p|reels?|tv)\/([\w-]+)/.exec(u)))return frame(`https://www.instagram.com/${m[1]==="p"||m[1]==="tv"?m[1]:"reel"}/${m[2]}/embed`,b.h||640,b.cap||"Instagram post",420);
 if(/(^|\.)(facebook\.com|fb\.watch)$/.test(new URL(u).hostname)&&!/\/plugins\//.test(u)){const v=/\/(videos|reel|watch|share\/[rv])\b|fb\.watch|[?&]v=\d/.test(u),tall=/\/(reel|share\/r)\//.test(u);return frame(`https://www.facebook.com/plugins/${v?"video":"post"}.php?href=${encodeURIComponent(u)}&show_text=${v?"false":"true"}&width=${tall?340:500}`,v?(tall?600:0):560,b.cap||"Facebook post",v?(tall?340:0):500)}
 if(dr)return frame(`https://drive.google.com/file/d/${dr[1]}/preview`,b.k==="audio"?120:0,b.cap);
 if(/\.(mp4|webm|mov)(\?|$)/i.test(u))return lpTag(`<video controls playsinline ${b.lp?`autoplay loop ${b.sd?"":"muted"}`:""} src="${esc(u)}"></video>`,b,u);
 if(/\.(mp3|m4a|wav|ogg|aac)(\?|$)/i.test(u))return `<audio controls src="${esc(u)}"></audio>`;
 if((m=/open\.spotify\.com\/(?:embed\/)?(track|episode|show|album|playlist)\/(\w+)/.exec(u)))return frame(`https://open.spotify.com/embed/${m[1]}/${m[2]}`,152,b.cap);
 if((m=/canva\.com\/design\/([\w-]+)\/([\w-]+)/.exec(u)))return frame(`https://www.canva.com/design/${m[1]}/${m[2]}/view?embed`,0,b.cap||"Canva design");
 if((m=/docs\.google\.com\/presentation\/d\/([\w-]+)/.exec(u)))return frame(`https://docs.google.com/presentation/d/${m[1]}/embed`,0,b.cap||"Slides");
 return frame(u,b.h||520,b.cap)}

/* share links hide the real address, so Instagram and Facebook often won't show them */
const shareLink=u=>/(instagram|facebook)\.com\/share\/|fb\.watch\//.test(u||"");
/* what shows with the answer: words, a clip, a picture. A clip link typed alone in the Why box counts as the clip. */
const CLIP=/^https?:\/\/\S*(youtu\.?be|instagram\.com|facebook\.com|fb\.watch|vimeo\.com|drive\.google\.com|\.(mp4|webm|mov)(\?|$))\S*$/i;
function rv(b){const y=String(b.why||"").trim(),l=!b.rurl&&CLIP.test(y);return {why:l?"":b.why||"",url:l?y:b.rurl||"",img:src(b.rimg)}}
function rvHtml(b){const r=rv(b),m=r.url?media({k:"video",url:r.url}):"";return m||r.img?`<div class="rvm${/;max-width:\d/.test(m)?" tall":""}" data-b="${esc(b.id)}">${m?`<div class="rvc">${m}</div>`:""}${r.img?`<img src="${esc(r.img)}" alt="" referrerpolicy="no-referrer">`:""}</div>`:""}

/* ---------- words with bold, lists and so on: only safe tags are kept ---------- */
const OKT={B:1,STRONG:1,I:1,EM:1,U:1,H2:1,H3:1,UL:1,OL:1,LI:1,BR:1,P:1,DIV:1,A:1,FONT:1};
function clean(h){const d=new DOMParser().parseFromString("<div>"+(h||"")+"</div>","text/html").body.firstChild;(function w(n){[...n.childNodes].forEach(c=>{if(c.nodeType===3)return;if(c.nodeType!==1||/^(SCRIPT|STYLE)$/.test(c.tagName)){c.remove();return}w(c);if(!OKT[c.tagName]){c.replaceWith(...c.childNodes);return}
 const al=c.style&&c.style.textAlign,co=c.getAttribute("color"),hr=c.getAttribute("href");[...c.attributes].forEach(a=>c.removeAttribute(a.name));if(/^(left|center|right)$/.test(al))c.style.textAlign=al;if(c.tagName==="FONT"&&/^#[0-9a-f]{6}$/i.test(co||""))c.setAttribute("color",co);if(c.tagName==="A"&&https(hr)){c.href=https(hr);c.target="_blank";c.rel="noopener"}})})(d);return d.innerHTML}
const words=h=>{const d=new DOMParser().parseFromString((h||"").replace(/<\/?(br|p|div|li|h\d)\b[^>]*>/gi," "),"text/html");return d.body.textContent.replace(/\s+/g," ").trim()};
const label=b=>(b.k==="text"?words(b.h):b.k==="scene"?[b.t,b.s].filter(Boolean).join(": "):b.k==="idea"?b.t:b.q||b.cap||b.url||"").slice(0,90)||(b.k==="rate"&&b.t)||T[b.k].n;
const time=s=>!s?"No clock":s<60?s+" sec":s<3600?Math.floor(s/60)+" min"+(s%60?" "+s%60+" sec":""):Math.floor(s/3600)+" hr"+(Math.floor(s%3600/60)?" "+Math.floor(s%3600/60)+" min":"");

/* ---------- small things ---------- */
let tt;function toast(m,btn,fn){let t=$("#toast");if(!t){t=document.createElement("div");t.id="toast";t.setAttribute("role","status");document.body.appendChild(t)}t.innerHTML=`<span>${esc(m)}</span>${btn?`<button type="button">${esc(btn)}</button>`:""}`;if(btn)$("button",t).onclick=()=>{t.classList.remove("on");fn()};t.classList.add("on");clearTimeout(tt);tt=setTimeout(()=>t.classList.remove("on"),btn?7000:3800)}
function speak(t){t=String(t).replace(/_{2,}/g," blank ");try{speechSynthesis.cancel();speechSynthesis.speak(Object.assign(new SpeechSynthesisUtterance(t),{rate:.95}))}catch(e){}}
function shuffle(n){const a=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
/* fill in the blank: two or more underscores in a question show as a box. With an answer, the box holds it.
   Two blanks take two answers with a comma between them ("sit, stand"); if the numbers don't match, the boxes stay empty */
function fill(q,a){const h=esc(q||"").replace(/\n/g,"<br>"),n=(h.match(/_{2,}/g)||[]).length;if(!n)return h;const s=String(a==null?"":a).trim(),P=!s?[]:n===1?[s]:s.split(/\s*,\s*/).filter(Boolean),ok=P.length===n;let i=0;return h.replace(/_{2,}/g,()=>ok?`<span class="gap ok">${esc(P[i++])}</span>`:'<span class="gap" role="img" aria-label="blank"></span>')}
const norm=s=>String(s||"").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
async function copy(t,m){try{await navigator.clipboard.writeText(t);toast(m||"Link copied.")}catch(e){prompt("Copy this:",t)}}
const link=(h,id)=>new URL("#"+h+"/"+id,location.href).href;

/* ---------- "Name a few": b.n blanks, b.a = answers that count ---------- */
/* one answer per box or per line; "escape / avoidance" is one answer said two ways. No answers listed = anything counts */
const answers=b=>(b.a||[]).flatMap(x=>String(x).split("\n")).map(x=>x.split("/").map(y=>y.trim()).filter(y=>norm(y))).filter(x=>x.length);
/* which answer someone's words match: its place in the list, the words themselves if the host counted them, or null */
function hit(b,x,ok){const w=norm(x),A=answers(b);if(!w)return null;const i=A.findIndex(y=>y.some(z=>norm(z)===w));return i>-1?i:!A.length||(ok||[]).includes(w)?w:null}
const hits=(b,a,ok)=>new Set((Array.isArray(a)?a:[]).map(x=>hit(b,x,ok)).filter(x=>x!==null));
/* phones send the list as one safe string, because the sheet's script only takes letters, numbers, _ . and - after ~d1 */
const packL=a=>"~d1"+btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(a)))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=/g,"");
const openL=s=>{if(Array.isArray(s))return s;try{const a=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(String(s).slice(3).replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0))));return Array.isArray(a)?a.slice(0,10).map(x=>String(x).slice(0,80)):[]}catch(e){return []}};

/* ---------- checking an answer: 0 to 1 ---------- */
function grade(b,a,ok){if(a==null)return 0;if(b.k==="list")return Math.min(1,hits(b,a,ok).size/(b.n||1));if(b.k==="pick"||b.k==="tf")return (b.c||[]).includes(a)?1:0;if(b.k==="type")return (b.a||[]).some(x=>norm(x)&&norm(x)===norm(a))?1:0;if(b.k==="scale")return Math.abs(+a-b.v)<=(+b.tol||0)+1e-9?1:0;if(b.k==="order"&&Array.isArray(a)){const n=b.o.filter(Boolean).length;return a.filter((x,i)=>x===i).length/n}return 0}
const points=(b,g,ms,fast)=>g?Math.round(1000*(b.pts===2?2:1)*g*(fast?1-Math.min(1,ms/((b.secs||20)*1000))/2:1)):0;
/* what's wrong with a question that isn't finished */
function gap(b){if(b.k==="scene"||b.k==="idea")return String(b.t||"").trim()?"":b.k==="scene"?"Add the show or movie":"Name the concept";if(!T[b.k].q&&b.k!=="talk")return "";if(b.k==="rate"){if(!String(b.q||"").trim()&&!b.url&&!b.img)return "Add a clip, picture or scenario";return b.o.some(x=>x.trim())?"":"Add a question"}if(!String(b.q||"").trim())return "Type the question";if(["pick","poll","order"].includes(b.k)&&b.o.filter(x=>x.trim()).length<2)return "Add at least 2 choices";if(b.k==="pick"&&!(b.c||[]).some(i=>(b.o[i]||"").trim()))return "Mark the right answer";if(b.k==="fool"&&!(b.a[0]||"").trim())return "Type the real answer";if(b.k==="odd"&&!String(b.q2||"").trim())return "Type the different question";if(b.k==="draw"&&b.o.filter(x=>x.trim()).length<3)return "Add at least 3 things to draw";if(b.k==="type"&&!(b.a||[]).some(x=>x.trim()))return "Add an answer that counts";if(b.k==="list"){const n=answers(b).length;if(n&&n<b.n)return `Add ${b.n-n} more ${b.n-n===1?"answer":"answers"}, or ask for fewer`}return ""}

/* seconds typed as 12, 1:05 or 0:04.5 */
const toSec=v=>{const m=/^(?:(\d+):)?(\d+(?:\.\d+)?)$/.exec(String(v).trim());return m?(+(m[1]||0))*60+ +m[2]:null},fromSec=s=>s==null||s===""?"":s>=60?Math.floor(s/60)+":"+String(+(s%60).toFixed(2)).padStart(2,"0"):String(s);
/* ---------- the looper: keeps any clip marked data-lp="from,to" playing between those two times ---------- */
(function(){
 const span=e=>e.dataset.lp.split(",").map(Number),say=(f,o)=>{try{f.contentWindow.postMessage(JSON.stringify(o),"*")}catch(e){}},vim=f=>/vimeo/.test(f.src);
 const back=f=>{const [s]=span(f),now=Date.now();if(now-(f._bk||0)<600)return;f._bk=now;clearTimeout(f._tm);if(vim(f)){say(f,{method:"setCurrentTime",value:s});say(f,{method:"play"})}else{say(f,{event:"command",func:"seekTo",args:[s,true]});say(f,{event:"command",func:"playVideo",args:[]})}};
 const at=(f,t)=>{const [s,e]=span(f);clearTimeout(f._tm);if(e>s&&t>=0){if(t>=e-.05)back(f);else if(e-t<1.2)f._tm=setTimeout(()=>{if(f.isConnected)back(f)},(e-t)*1000)}};
 setInterval(()=>$$("iframe[data-lp]").forEach(f=>{if(f._on)return;if(vim(f)){["timeupdate","ended","play"].forEach(v=>say(f,{method:"addEventListener",value:v}));if(!f._st&&span(f)[0]){say(f,{method:"setCurrentTime",value:span(f)[0]})}}else say(f,{event:"listening",id:1,channel:"widget"})}),400);
 addEventListener("message",ev=>{if(!/^https:\/\/([\w-]+\.)*(youtube(-nocookie)?|vimeo)\.com$/.test(ev.origin))return;const f=$$("iframe[data-lp]").find(x=>x.contentWindow===ev.source);if(!f)return;let d=ev.data;try{if(typeof d==="string")d=JSON.parse(d)}catch(e){return}if(!d)return;
  if(vim(f)){if(d.event==="timeupdate"||d.event==="play"){if(!f._on){f._on=1;const s=span(f)[0];if(s&&d.data&&d.data.seconds<s-.5)return back(f)}if(d.data)at(f,d.data.seconds)}else if(d.event==="ended")back(f);return}
  if(d.info){f._on=1;if(d.info.playerState===0)return back(f);if(typeof d.info.currentTime==="number")at(f,d.info.currentTime)}});
 const vid=(n,fn)=>document.addEventListener(n,e=>{const v=e.target;if(v.tagName==="VIDEO"&&v.dataset.lp)fn(v,...span(v))},true);
 vid("loadedmetadata",(v,s)=>{if(s)v.currentTime=s});vid("timeupdate",(v,s,e)=>{if((e>s&&v.currentTime>=e)||v.currentTime<s-.6){v.currentTime=s;v.play().catch(()=>{})}});
})();

const ready=()=>(window.OTR?OTR.READY:[]).concat(window.PARTY?PARTY.READY:[]);
/* ---------- ready-to-play games from the site's own lessons ---------- */
let LES=null;
async function lessons(){if(!C.lessons)return [];if(LES)return LES;window.PE=window.PE||[];window.UP=window.DN="";window.OKB=[["OK"],["Not OK"]];window.GOODB=[["Good plan"],["Not a good plan"]];window.S=(id,t,d,bins,items)=>({id,ty:"sort",t,d,bins,items});window.Q=(id,t,d,items)=>({id,ty:"quiz",t,d,items:items.map(a=>({s:a[0],o:a[1],x:a[2]||""}))});
 for(let n=1;n<60;n++){const ok=await new Promise(r=>{const s=document.createElement("script");s.src=`${C.home}data/unit${String(n).padStart(2,"0")}.js`;s.onload=()=>r(1);s.onerror=()=>r(0);document.head.appendChild(s)});if(!ok)break}
 LES=[];PE.forEach(u=>u.lessons.forEach(l=>{const bl=[];l.g.forEach(g=>{const n=[];if(!g.items)return;
  if(g.ty==="quiz")g.items.forEach((x,i)=>n.push({id:`${l.n}${g.id}${i}`,k:"pick",q:x.s,o:x.o.slice(0,6),c:[0],secs:20,why:x.x}));
  if(g.ty==="sort"&&g.bins.length<=6)g.items.forEach((x,i)=>n.push({id:`${l.n}${g.id}${i}`,k:"pick",q:x[0],sub:g.d,o:g.bins.map(b=>b[0]),c:[x[1]],secs:20,why:x[2]||"",keep:1}));
  if(g.ty==="sort"){/* mix the piles so the answer isn't always the same */const by=g.bins.map((_,k)=>n.filter(q=>q.c[0]===k)),o=[];while(by.some(p=>p.length))by.forEach((p,k)=>{if(p.length)o.push(p.splice((o.length+k)%p.length,1)[0])});bl.push(o.slice(0,6))}else bl.push(n.slice(0,6))});
  const all=[].concat(...bl).slice(0,15);if(all.length)LES.push({id:"L"+l.n,kind:"game",ready:1,t:l.t,d:`Lesson ${l.n} · ${u.t}`,unit:u.n,theme:["lake","plum","pine","night","brick","ink"][u.n%6],blocks:all})}));return LES}
const find=async id=>doc(id)||ready().find(d=>d.id===id)||(await lessons()).find(d=>d.id===id)||null;

return {C,$,$$,esc,uid,clone,get,put,IC,T,COL,LET,SCORED,blank,tile,TH,themeCss,API,LS,pin,canEdit,post,load,push,doc,docs:()=>Object.values(DOCS).concat(Object.values(BASE).filter(d=>!DOCS[d.id]).map(clone)),isBase:id=>!!BASE[id],changed:id=>!!(BASE[id]&&DOCS[id]),SK,saveDoc,delDoc,topics,src,https,media,rv,rvHtml,shareLink,toSec,fromSec,clean,putPic,words,label,time,toast,speak,fill,shuffle,norm,copy,link,grade,answers,hit,hits,packL,openL,points,gap,lessons,ready,find,rows,W,L,lv,kindOf,KN,count,PRE,
 get state(){return state},set onState(f){onState=f}};
})();
