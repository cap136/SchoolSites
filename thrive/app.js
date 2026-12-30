/* Thrive Bank: pages, filters and the Details box.
   Starting content: data.js and calm.js. Her changes: the "bank" part of the saved "_site" page. */
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const slug=s=>String(s).toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,60);
const lget=k=>{try{return localStorage.getItem(k)}catch(e){return null}},lset=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const link=u=>/^https?:\/\//i.test(u||"")?u:"";

const aud="all"; /* the Viewing bar was taken out, so everyone sees everything */
let emo=lget("thriveEmoji")==="1";
const em=s=>emo?s+" ":"";

/* ---------- starting content, each thing with a lasting id ---------- */
const SEED={};
const seed=(list,arr,idOf)=>{SEED[list]=arr.map(x=>Object.assign({},x,{id:idOf(x),list,code:x.id}))};
seed("kind",Object.entries(KINDS).map(([id,x])=>Object.assign({id},x)),x=>"kind-"+x.id);   /* the five guides on Home */
seed("tier",BUILD,x=>"tier-"+x.id);seed("comp",COMPETENCIES,x=>"comp-"+x.id);seed("std",STANDARDS,x=>"std-"+x.id);seed("ef",EF_SKILLS,x=>"ef-"+x.id);
seed("strat",STRATEGIES,x=>"strat-"+x.id);seed("buddy",BUDDIES,x=>"buddy-"+x.id);seed("needs",NEEDS,x=>"needs-"+x.id);seed("aud",AUDIENCES,x=>"aud-"+x.id);
seed("res",RESOURCES,x=>"res-"+slug(x.title));seed("book",BOOKS,x=>"book-"+slug(x.title));seed("read",RELATED_READS,x=>"read-"+slug(x.title));
seed("media",MEDIA,x=>"media-"+slug(x.title));seed("calm",CALM,x=>"calm-"+slug(x.title));
seed("who",WHO,x=>"who-"+x.id);seed("age",AGE,x=>"age-"+x.id);seed("call",CALL,x=>"call-"+x.id);seed("kid",KID,x=>"kid-"+x.id);seed("why",WHY.map(([id,text,src,res])=>({id,text,src:src.split(" ").filter(Boolean),res:res.split(" ").filter(Boolean)})),x=>"why-"+x.id);seed("idea",[],x=>x.id);seed("topic",TOPICS,x=>"topic-"+x.id);seed("src",SOURCES,x=>"src-"+x.id);seed("note",NOTES,x=>"note-"+x.id);   /* notes.js */
seed("pair",PAIR,x=>"pair-"+x.id);seed("bond",BOND,x=>"bond-"+x.id);seed("prop",PROP,x=>"prop-"+x.id);seed("play",PLAY,x=>"play-"+x.id);   /* connect.js */
SEED.media.forEach(m=>{m.aud=(m.age==="Adults"?["adult","teacher"]:["student","parent","teacher"]).concat(m.also||[]).filter((x,i,a)=>a.indexOf(x)===i)});

/* D = starting content with her changes on top */
let D={},BY={};
const bankOf=()=>{const p=window.PageEditor?PageEditor.data().pages._site:null;return (p&&p.bank)||{}};
const items=b=>b.items||{};
function rebuild(){
  const it=items(bankOf());D={};BY={};
  for(const l in SEED)D[l]=SEED[l].map(x=>Object.assign({},x,it[x.id]||{}));
  for(const id in it){const x=it[id];if(x.isNew&&D[x.list])D[x.list].unshift(Object.assign({id},x))}
  for(const id in LIB)if(LIB[id].on&&!LIB[id].gone){const x=libItem(LIB[id]);(D[x.list]||D.res).push(x)}
  for(const l in D){D[l].forEach(x=>{BY[x.id]=x});D[l]=D[l].filter(x=>!x.gone)}
}
/* ---------- the Library tab of the sheet: things added on the Manage page ----------
   Visitors only ever get the ones switched on. A private Dropbox link isn't shown to them. */
const LIB={};
const privUrl=u=>/^https?:\/\/(www\.)?dropbox\.com\/(preview|home)\//i.test(u||"");
const libItem=r=>({id:r.id,lib:true,list:r.kind||"res",title:r.title,type:r.type,fmt:r.type,kind:r.type,url:privUrl(r.url)?"":r.url,web:privUrl(r.url)?"":r.url,note:r.note,idea:r.note,moment:r.note,author:"",std:r.std||[],strat:r.strat||[],ef:r.ef||[],aud:r.aud||[],buddy:[],cost:r.cost,grp:r.grp});
const libCache=()=>lset("thriveLib",JSON.stringify(Object.values(LIB).filter(r=>r.on).map(r=>Object.assign({},r,{mine:"",guess:""}))));
try{JSON.parse(lget("thriveLib")||"[]").forEach(r=>{LIB[r.id]=r})}catch(e){}
window.tbLib=rows=>{const was=JSON.stringify(Object.values(LIB).filter(r=>r.on).map(r=>libItem(r)));const keep={};rows.forEach(r=>{keep[r.id]=1;LIB[r.id]=Object.assign({},LIB[r.id]||{},r,{on:true,url:r.url||(LIB[r.id]||{}).url||""})});
  for(const id in LIB)if(LIB[id].on&&!keep[id]){if(LIB[id].at===undefined)delete LIB[id];else LIB[id].on=false}
  if(window.libPending)libPending();libCache();return was!==JSON.stringify(Object.values(LIB).filter(r=>r.on).map(r=>libItem(r)))};
const get=(l,code)=>BY[l+"-"+code]||{name:code,id:l+"-"+code};
/* change one thing: field can be "title" or a line in a list such as "talk.1" */
function put(site,id,field,val){
  const b=site.bank=site.bank||{};b.items=b.items||{};const o=b.items[id]=b.items[id]||{};
  const [f,i]=field.split(".");
  if(i==null)o[f]=val;else{const a=(BY[id][f]||[]).slice();a[+i]=val;o[f]=a}
}
window.tbSetField=(site,key,val)=>{const [id,f]=key.split("|");if(LIB[id]){libSet(id,{[f==="idea"||f==="moment"?"note":f]:val});return}put(site,id,f,val)};

/* ---------- small pieces ---------- */
/* text that belongs to the bank: renaming it changes it everywhere it shows */
const F=(x,f,tag="span",attr="")=>{const [a,i]=f.split(".");const v=i==null?x[a]:(x[a]||[])[+i];return `<${tag} data-f="${esc(x.id)}|${f}"${attr}>${esc(v)}</${tag}>`};
const compOf=s=>get("comp",s.code[0]);
const chip=s=>`<span class="code" style="background:${compOf(s).color}">${s.code}</span>`;
const key=x=>`data-pe="v.${x.id}"`;
const audOK=x=>aud==="all"||(x.aud||[]).includes(aud);
const stdHas=(x,c)=>(x.std||[]).includes("*")||(x.std||[]).includes(c);
const tagsOf=(l,cls,ids)=>(ids||[]).map(i=>F(get(l,i),"name","span",` class="tag ${cls}"${get(l,i).kid?` title="${esc(get(l,i).kid)}"`:""}`)).join("");
const stdTags=ids=>(ids||[]).includes("*")?`<span class="tag std">All standards</span>`:(ids||[]).map(i=>`<a class="tag std" href="#standard-${i}">${i}</a>`).join("");
/* parts of the brain: the brain name always comes first, the buddy name is the aside */
const brain=(x,tag="span",attr="")=>x.part?`<${tag}${attr}>${F(x,"part")} <span class="aside">(${F(x,"name")})</span></${tag}>`:F(x,"name",tag,attr);
const brainTags=ids=>(ids||[]).map(i=>brain(get("buddy",i),"span",' class="tag bd"')).join("");
const kindName=k=>{const x=get("kind",k);return F(x,"name")+(x.aside?` <span class="aside">(${F(x,"aside")})</span>`:"")};
const audTags=ids=>(ids||[]).map(i=>F(get("aud",i),"name","span",' class="tag nd"')).join("");
const best=x=>x.best?`<span class="tag best">${em("💛")}Doing their best</span>`:"";
const det=x=>`<button type="button" class="tbx" data-tb="edit" data-id="${esc(x.id)}">Details and tags</button>`;
const addB=(list,lab,pre)=>`<button type="button" class="tbx" data-tb="add" data-list="${list}" data-pre="${esc(JSON.stringify(pre||{}))}">Add ${lab}</button>`;
const btn=(u,l,alt)=>link(u)?`<a class="btn${alt?" alt":""}" href="${esc(link(u))}" target="_blank" rel="noopener">${l}</a>`:"";

function resCard(r){return `<div class="card res" ${key(r)}><span class="badge">${esc(r.type||"Resource")}</span><div style="flex:1">
  ${F(r,"title","h4")}${F(r,"note","div",' class="muted"')}
  <div class="tags">${best(r)}${stdTags(r.std)}${tagsOf("ef","ef",r.ef)}${tagsOf("strat","st",r.strat)}${audTags(r.aud)}</div>
  <div class="btns">${btn(r.url,"Open")||'<span class="btn dis">Link coming</span>'}${det(r)}</div></div></div>`}
const ntBook=b=>{const s=D.src.find(x=>x.book===b.id),n=s?notesFor(x=>(x.src||[]).includes(s.code)).length:0;return n?`<a class="btn alt" href="#notes" data-set="notes.src=${s.code}">${ntN(n)} from this book</a>`:""};
function bookCard(b){return `<div class="card res" ${key(b)}><span class="badge" style="background:var(--plum)">Book</span><div style="flex:1">
  <h4>${F(b,"title")} ${F(b,"author","span",' class="muted"')}</h4>${F(b,"idea","div")}
  <div class="tags">${best(b)}${stdTags(b.std)}${tagsOf("ef","ef",b.ef)}${tagsOf("strat","st",b.strat)}${audTags(b.aud)}</div>
  <div class="btns">${btn(b.training,"Training slides")}${btn(b.web,"Website",1)}${btn(b.pod,"Podcast",1)}${ntBook(b)}${det(b)}</div></div></div>`}
function mediaCard(m){return `<div class="card media ${m.best?"isbest":""}" ${key(m)}><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap">
  ${F(m,"title","h4",' style="margin:0;font-family:Lato,system-ui,sans-serif"')}<span class="muted">${esc([m.kind,m.age].filter(Boolean).join(", "))}${m.src==="deck"?", from your Regulated Brain deck":""}</span></div>
  ${F(m,"moment","div")}${F(m,"ask","div",' class="kid"')}
  <div class="tags">${best(m)}${stdTags(m.std)}${tagsOf("ef","ef",m.ef)}${tagsOf("strat","st",m.strat)}${brainTags(m.buddy)}</div><div class="btns">${btn(m.url,"Open")}${det(m)}</div></div>`}
function calmCard(c){return `<div class="calm" ${key(c)}>${F(c,"title","h4")}<div class="muted">${esc([c.fmt,c.ages&&"Ages: "+c.ages,c.time,c.cost].filter(Boolean).join(" · "))}</div>${F(c,"note","div")}
  <div class="tags">${tagsOf("strat","st",c.strat)}${audTags(c.aud)}</div><div class="btns">${btn(c.url,"Open")}${det(c)}</div></div>`}
const CARDS={res:resCard,book:bookCard,media:mediaCard,calm:calmCard};
const listOr=(a,fn,msg)=>a.length?a.map(fn).join(""):`<div class="empty">${msg}</div>`;
const byBest=(a,b)=>(b.best?1:0)-(a.best?1:0);

/* ---------- a category you can open: name, what it is and how many, then what's inside ----------
   The button is separate from the words, so the words can still be renamed in place. */
const OPEN={};
const isOpen=(id,d)=>id in OPEN?OPEN[id]:!!d;
function cat(o){const on=isOpen(o.id,o.open),b="cb-"+o.id,h=o.h||"h3";
  return `<div class="cat${o.sub?" sub":""}${on?" open":""}" data-pe="v.cat-${o.id}" data-cat="${o.id}"><div class="cathd">
  <div class="catn" style="background:${o.color}"><b>${o.n}</b>${o.unit?`<span>${o.unit}</span>`:""}</div>
  <div class="catt"><${h}>${o.title}</${h}>${o.desc}${o.meta?`<div class="muted catm">${o.meta}</div>`:""}${o.inside?`<div class="cati"><b>${o.insideLab||"Includes"}:</b> ${o.inside}</div>`:""}</div>
  <button type="button" class="cato" aria-expanded="${on}" aria-controls="${b}" aria-label="${on?"Close":"Open"} ${esc(o.label)}"><span>${on?"Close":"Open"}</span><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 9l7 7 7-7"/></svg></button>
  </div><div class="catbd" id="${b}"${on?"":" hidden"}>${o.body}</div></div>`}
function setCat(el,on){OPEN[el.dataset.cat]=on;el.classList.toggle("open",on);const b=el.querySelector(":scope > .cathd > .cato");
  b.setAttribute("aria-expanded",on);b.firstElementChild.textContent=on?"Close":"Open";b.setAttribute("aria-label",b.getAttribute("aria-label").replace(/^\w+/,on?"Close":"Open"));
  el.querySelector(":scope > .catbd").hidden=!on;
  const all=$("[data-all]");if(all)allBtn(all);if(window.PageEditor)PageEditor.apply()}
const topCats=()=>[...document.querySelectorAll("#view .cat:not(.sub)")];
function allBtn(b){const every=topCats().every(c=>c.classList.contains("open"));b.dataset.all=every?"0":"1";b.textContent=every?"Close all":"Open all"}
const allB=()=>`<button type="button" class="chip" data-all="1">Open all</button>`;
const tally=(a,f)=>{const n={};a.forEach(x=>{const k=f(x);if(k)n[k]=(n[k]||0)+1});return Object.entries(n).sort((x,y)=>y[1]-x[1])};
const MANY={Activity:"Activities",Practice:"Practices"},plural=(w,n)=>n===1?w:MANY[w]||w+"s";
const low=w=>w.startsWith("YouTube")?w:w.toLowerCase();

/* ---------- pages ---------- */
/* ---------- the map: a long header for each big group, with its parts as tabs under it ----------
   Home shows all of them. A part's own page shows the same header and tabs, with that tab open. */
const ARR=`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>`;
const BANDS={
  std:{all:"standards",tabs:()=>D.comp.map(c=>({id:c.id,href:"area-"+c.code,color:c.color,h:`<span class="code" style="background:${c.color}">${c.code}</span>${F(c,"name","b")}`}))},
  ef:{all:"skills",tabs:()=>D.tier.map(t=>({id:t.id,href:"group-"+t.code,color:t.color,h:`<span>${F(t,"name","b")}<small>${t.steps.map(x=>esc(get("ef",x.ef).name)).join(", ")}</small></span>`}))},
  strat:{all:"strategies",tabs:()=>D.strat.map(x=>({id:x.id,href:"strategy-"+x.code,color:get("kind","strat").color,h:F(x,"name","b")}))}};
function band(k,on){
  const x=get("kind",k),b=BANDS[k];
  return `<section class="band${on?" in":""}" data-pe="v.band-${k}" style="--k:${x.color}"><a class="bhead" href="#${b.all}" data-pe="v.bh-${k}"><span class="bname">${kindName(k)}</span><span class="ball">See all ${D[k].length} ${ARR}</span></a>
  <nav class="btabs" data-pe="v.bt-${k}" aria-label="${esc(x.name)}">${b.tabs().map(t=>`<a class="btab${t.id===on?" on":""}" href="#${t.href}" data-pe="v.b-${t.id}" style="--c:${t.color}"${t.id===on?` aria-current="page"`:""}>${t.h}</a>`).join("")}</nav></section>`;
}
const DOORS=[["calm","Calm tools","calm"],["library","Slides, trainings and printables","library"],["books","Books","books"],["media","Movies and shows","media"],["notes","Big ideas from books and podcasts","notes"],["talk","Ways to talk about it","talk"],["connect","Connect to ____","connect"],["crosswalk","See how it all connects","crosswalk"]];
function start(){
  return `<div class="intro" data-pe="v.intro"><h2>Tools for feelings, thinking skills and getting along</h2></div>
  ${band("std")}${band("ef")}${band("strat")}
  <section class="sec" data-pe="v.use"><h3 class="hsec sm">What you can use</h3>
    <div class="doors" data-pe="v.doors">${DOORS.map(([k,t,h])=>`<a class="door" href="#${h}" data-pe="v.d-${k}"><span>${t}</span>${ARR}</a>`).join("")}</div></section>`;
}

/* brain and needs show up as tags; tapping one opens its explanation */
const linkTags=x=>{const row=(l,lab,c,h)=>(x[l]||[]).length?`<div class="tags lt"><span class="ltl">${lab}</span>${x[l].map(i=>`<a class="tag ${c}" href="#${h}-${i}">${brain(get(l,i))}</a>`).join("")}</div>`:"";
  return row("buddy",F(get("kind","buddy"),"name"),"bd","brain")+row("needs",F(get("kind","needs"),"name"),"hn","needs")};
const stdCard=s=>`<div class="card gcard" ${key(s)} style="border-top-color:${compOf(s).color}"><a class="stl" href="#standard-${s.code}">${chip(s)}${F(s,"text")}</a>${linkTags(s)}<div class="btns">${det(s)}</div></div>`;
const efCard=(i,color)=>{const st=D.std.filter(s=>(s.ef||[]).includes(i.code)),n=[...D.res,...D.book,...D.calm].filter(r=>(r.ef||[]).includes(i.code)).length;
  return `<div class="card gcard" ${key(i)} style="border-top-color:${color}">${F(i,"name","h3")}<p class="kid">${F(i,"kid")}</p>${linkTags(i)}
    <div class="tags lt"><span class="ltl">Standards</span>${stdTags(st.map(s=>s.code))}</div><div class="btns">${n?`<a class="btn alt" href="#library" data-set="lib.ef=${i.code}">See ${n} resource${n===1?"":"s"}</a>`:""}${det(i)}</div></div>`};
function areaPage(c){
  const x=BY["comp-"+c];if(!x)return start();
  return `${backHome}${band("std",x.id)}<div class="bpanel" data-pe="v.panel"><h2>${F(x,"name")}</h2>${F(x,"desc","p")}
  <div class="grid" data-pe="v.gl">${D.std.filter(s=>s.code[0]===c).map(stdCard).join("")}</div></div>`;
}
const efGroup=t=>`<div class="grid" data-pe="v.gl-${t.code}">${t.steps.map(s=>efCard(get("ef",s.ef),t.color)).join("")}</div>`;
function groupPage(c){
  const t=BY["tier-"+c];if(!t)return start();
  return `${backHome}${band("ef",t.id)}<div class="bpanel" data-pe="v.panel"><h2>${F(t,"name")}</h2>${F(t,"desc","p")}${efGroup(t)}<div class="btns gbtns" data-pe="v.gb"><a class="btn" href="#order">How to build these skills</a></div></div>`;
}
const backHome=`<a class="back" href="#start">Back to Home</a>`;
function skills(){
  const x=get("kind","ef");
  return `${backHome}${band("ef")}${F(x,"desc","p")}<div class="btns gbtns" data-pe="v.gb"><a class="btn" href="#order">See a suggested building order</a><a class="btn alt" href="#crosswalk" data-set="x.mode=ef">See them beside the standards</a></div>
  ${D.tier.map(t=>`<section class="sec" data-pe="v.sg-${t.code}"><h3 class="bth" style="--c:${t.color}">${F(t,"name")}</h3>${efGroup(t)}</section>`).join("")}`;
}
/* what the brain and needs tags mean, with everything tagged to each one */
function guide(k){
  const x=get("kind",k);
  return `${backHome}<h2>${kindName(k)}</h2>${F(x,"desc","p")}
  <div class="btns gbtns" data-pe="v.gb"><a class="btn" href="#crosswalk" data-set="x.mode=${k}">See them beside the standards</a></div>
  <div class="grid" data-pe="v.gl">${D[k].map(i=>{const st=D.std.filter(s=>(s[k]||[]).includes(i.code)),ef=D.ef.filter(s=>(s[k]||[]).includes(i.code));return `<div class="card gcard" id="t-${i.code}" tabindex="-1" ${key(i)} style="border-top-color:${x.color}">${brain(i,"h3")}${F(i,"desc","p")}
    ${st.length?`<div class="tags lt"><span class="ltl">Standards</span>${stdTags(st.map(s=>s.code))}</div>`:""}${ef.length?`<div class="tags lt"><span class="ltl">Skills</span>${ef.map(e=>{const t=D.tier.find(t=>t.steps.some(s=>s.ef===e.code));return `<a class="tag ef" href="#group-${t?t.code:"base"}">${F(e,"name")}</a>`}).join("")}</div>`:""}</div>`}).join("")}</div>`;
}
/* after a brain or needs tag is tapped, go to that card */
function toTag(){const m=/^#(?:brain|needs)-(\w+)$/.exec(location.hash),t=m&&document.getElementById("t-"+m[1]);if(t){t.classList.add("hit");t.scrollIntoView({block:"center"});t.focus({preventScroll:true})}}
/* every calm tool in one list; the Strategies page sorts the same tools by strategy */
function calmPage(){
  const f=FL.calm,its=D.calm.filter(c=>hitQ(c,f.q)&&(!f.fmt||c.fmt===f.fmt)&&(!f.strat||(c.strat||[]).includes(f.strat)));
  return `${backHome}<h2>Calm tools</h2><p>Short videos, websites, apps and activities for calming down or resetting. Check videos before students watch.</p>
  <div class="filters" data-pe="v.flt">${search("calm","Search calm tools")}${sel("calm","fmt",uniq(D.calm.map(c=>c.fmt)).map(x=>[x,x]),"All types")}${sel("calm","strat",optsFor("strat"),"All strategies")}<button type="button" class="chip" data-reset="calm">Reset</button>${addB("calm","a calm tool",{strat:[f.strat||"breath"],aud:["student","teacher"],fmt:"Website"})}</div>
  <p class="muted count">${its.length} tool${its.length===1?"":"s"}. <a href="#strategies">See them by strategy</a></p>
  <div class="grid" data-pe="v.calml">${listOr(its,calmCard,"Nothing matches. Try Reset.")}</div>`;
}

function home(){
  return `<h2>Ohio SEL Standards, K-2</h2>
  ${F(get("kind","std"),"desc","p")}
  <p>Ohio sorts its ${D.std.length} K-2 standards into ${D.comp.length} areas. The letter is the area and the number is the standard, so <b>B1</b> is the first standard in ${esc(get("comp","B").name)}.</p>
  <p class="muted">Tap a standard to see what it covers, what to say to kids, and everything linked to it.</p>
  <div class="grid">${D.comp.map(c=>`<div class="comp" ${key(c)}><div class="top" style="background:${c.color}">${c.code}. ${F(c,"name")}</div>${F(c,"desc","p",' class="compd"')}<ul>
    ${D.std.filter(s=>s.code[0]===c.code).map(s=>`<li><a href="#standard-${s.code}">${chip(s)}${F(s,"text")}</a></li>`).join("")}</ul></div>`).join("")}</div>`;
}

const PAND={ef:"Thinking skills this standard leans on.",strat:"Ways to stay calm that fit this standard.",buddy:"Where in the brain the work happens. Buddy names are beside them.",needs:"What has to be in place before this can be learned."};
function standardPage(code){
  const s=BY["std-"+code];if(!s)return `<div class="empty">That standard isn't here. <a href="#standards">See all standards</a></div>`;
  const c=compOf(s);
  const panel=(id,title,list,f,color,extra)=>`<div class="panel" data-pe="v.panel-${id}" style="border-top-color:${color}"><h4>${title}</h4><p class="muted pand">${esc(PAND[id])}</p><ul>
    ${D[list].map(x=>`<li class="${(s[f]||[]).includes(x.code)?"on":"off"}">${brain(x)}${extra(x)}</li>`).join("")}</ul></div>`;
  const res=D.res.filter(r=>stdHas(r,code)&&audOK(r)),own=res.filter(r=>!r.std.includes("*")),gen=res.filter(r=>r.std.includes("*"));
  const books=D.book.filter(b=>stdHas(b,code)&&audOK(b)),media=D.media.filter(m=>stdHas(m,code)&&audOK(m)).sort(byBest),reads=D.read.filter(r=>stdHas(r,code)),ideas=notesFor(x=>stdHas(x,code)).sort((a,b)=>a.std.indexOf(code)-b.std.indexOf(code));
  const i=D.std.indexOf(s),prev=D.std[i-1],next=D.std[i+1],pre={std:[code],aud:aud==="all"?["teacher"]:[aud]};
  const n=k=>D.calm.filter(t=>t.strat[0]===k&&audOK(t)).length;
  return `${backHome}${band("std",c.id)}
  <div class="card" data-pe="v.head" style="border-left:8px solid ${c.color}">
    <div class="muted">${F(c,"name")}</div>
    <h2 style="display:flex;gap:10px;align-items:center">${chip(s)} ${F(s,"text")}</h2>
    <h4>K-2 indicators</h4><ul>${s.k2.map((k,j)=>`<li>${F(s,"k2."+j)}</li>`).join("")}</ul><div class="btns">${det(s)}</div>
  </div>
  <p class="muted">In each list, the bold ones go with this standard.</p>
  <div class="panels" data-pe="v.panels">
    ${panel("ef",em("🧠")+"Executive functioning skills","ef","ef","var(--mint)",x=>` <span class="kid">(${F(x,"kid")})</span>`)}
    ${panel("strat",em("🌬️")+"Regulation strategies","strat","strat","var(--sun)",()=>"")}
    ${panel("buddy",em("🦸")+`Parts of the brain at work <span class="aside">(Brain Buddies)</span>`,"buddy","buddy","var(--rose)",()=>"")}
    ${panel("needs",em("🌱")+"Needs that come first","needs","needs","var(--ink2)",()=>"")}
  </div>
  <section class="sec" data-pe="v.talk"><h2>${em("💬")}Ways to say it to kids</h2><div class="card"><ul class="talk">${s.talk.map((t,j)=>`<li>${F(s,"talk."+j)}</li>`).join("")}</ul></div></section>
  <section class="sec" data-pe="v.calm"><h2>${em("🌿")}Calm tools that fit</h2><div class="jump">${(s.strat||[]).map(k=>`<a href="#strategy-${k}">${esc(get("strat",k).name)}: ${n(k)} tool${n(k)===1?"":"s"}</a>`).join("")}</div></section>
  <section class="sec" data-pe="v.tools"><h2>${em("🛠️")}Tools, slides and trainings</h2><div data-pe="v.toolsl">${addB("res","a resource",pre)}${listOr(own,resCard,"Nothing tagged for this view yet.")}</div>
    ${gen.length?`<details><summary class="muted" style="cursor:pointer">${gen.length} more that cover all standards</summary>${gen.map(resCard).join("")}</details>`:""}</section>
  ${ideas.length?`<section class="sec" data-pe="v.ideas"><h2>Big ideas from books and podcasts</h2><div class="ntg" data-pe="v.ideasl">${ideas.slice(0,3).map(noteCard).join("")}</div>${ideas.length>3?noteMore("std","More big ideas for "+code,ideas.slice(3)):""}</section>`:""}
  <section class="sec" data-pe="v.books"><h2>${em("📚")}Books</h2><div data-pe="v.booksl">${addB("book","a book",pre)}${listOr(books,bookCard,"No books tagged for this view.")}</div>
    ${reads.length?`<p class="muted"><b>Related reads, not on your shelf yet:</b> ${reads.map(r=>`<i>${esc(r.title)}</i> by ${esc(r.author)}`).join("; ")}</p>`:""}</section>
  <section class="sec" data-pe="v.media"><h2>${em("🎬")}Media examples</h2><div data-pe="v.medial">${addB("media","a movie or show",Object.assign({age:"Kids"},pre))}${listOr(media,mediaCard,"No media tagged for this view.")}</div></section>
  <div class="btns" data-pe="v.next" style="margin-top:20px">${prev?`<a class="btn alt" href="#standard-${prev.code}">Back to ${prev.code}</a>`:""}${next?`<a class="btn alt" href="#standard-${next.code}">Next: ${next.code}</a>`:""}</div>`;
}

const optsFor=(l,f="name")=>D[l].map(x=>[x.code,l==="std"?x.code+" "+x.text.slice(0,42):x.part?x.part+" ("+x.name+")":x[f]]);
const sel=(o,k,opts,ph)=>`<select data-flt="${o}.${k}" aria-label="${ph}"><option value="">${ph}</option>${opts.map(([v,n])=>`<option value="${esc(v)}"${FL[o][k]===v?" selected":""}>${esc(n)}</option>`).join("")}</select>`;
const FL={lib:{q:"",type:"",std:"",ef:"",strat:"",grp:""},media:{best:"",age:"",std:""},calm:{q:"",fmt:"",strat:""},notes:{q:"",topic:"",src:"",std:"",strat:""},x:{mode:"ef"}};
const uniq=a=>[...new Set(a.filter(Boolean))].sort();
const hitQ=(x,q)=>!q||JSON.stringify([x.title,x.author,x.note,x.idea,x.moment,x.tags,x.fmt,x.type]).toLowerCase().includes(q.toLowerCase());
const search=(o,ph)=>`<input type="search" data-flt="${o}.q" placeholder="${ph}" aria-label="${ph}" value="${esc(FL[o].q)}">`;

function strategies(only){
  const f=FL.calm,list=D.calm.filter(c=>audOK(c)&&hitQ(c,f.q)&&(!f.fmt||c.fmt===f.fmt));
  const ss=only?D.strat.filter(s=>s.code===only):D.strat;
  const tools=(s,mine,show)=>`<div class="grid" data-pe="v.sg-${s.code}">${listOr(show,calmCard,"No calm tools match this view yet.")}</div>${mine.length>show.length?`<p><a class="btn" href="#strategy-${s.code}">See all ${mine.length}</a></p>`:""}`;
  const stdsOf=s=>D.std.filter(x=>x.strat.includes(s.code)),mineOf=s=>list.filter(c=>(c.strat||[])[0]===s.code);
  const flt=`<div class="filters" data-pe="v.flt">${search("calm","Search calm tools")}${sel("calm","fmt",uniq(D.calm.map(c=>c.fmt)).map(x=>[x,x]),"All formats")}${only?"":allB()}${addB("calm","a calm tool",{strat:[only||"breath"],aud:["student","teacher"],fmt:"Website"})}</div>`;
  if(!only)return `<h2>${em("🌬️")}The 5 regulation strategies</h2><p>Ways to handle a big feeling, before it starts or while it's happening. Open one to see when it helps and the calm tools that go with it.</p><p class="muted">Tools come from the Emotion Regulation Strategy Library. Check videos before students watch.</p>
  ${flt}<div data-pe="v.cats">${ss.map(s=>{const mine=mineOf(s),show=f.q||f.fmt?mine:mine.slice(0,6);
    return cat({id:"s-"+s.code,h:"h3",n:mine.length,unit:mine.length===1?"tool":"tools",color:"var(--sun)",open:f.q&&mine.length,title:F(s,"name"),label:s.name,desc:F(s,"desc","p"),
      meta:mine.length?tally(mine,c=>c.fmt).map(([k,n])=>n+" "+low(plural(k,n))).join(", "):"No calm tools match this view yet",
      body:`${s.when?`<p><b>Good for:</b> ${F(s,"when")}</p>`:""}<h4>Standards it supports</h4><ul class="stdl two">${stdsOf(s).map(x=>`<li><a href="#standard-${x.code}">${chip(x)}<span>${esc(x.text)}</span></a></li>`).join("")}</ul><h4>Calm tools</h4>${tools(s,mine,show)}`})}).join("")}</div>`;
  return `${backHome}${band("strat","strat-"+only)}${flt}
  ${ss.map(s=>{const mine=mineOf(s),also=list.filter(c=>(c.strat||[]).slice(1).includes(s.code));
    return `<section class="sec" data-pe="v.s-${s.code}"><div class="card strat" data-pe="v.sc-${s.code}"><h2 style="border:0">${F(s,"name")}</h2>${F(s,"desc","p")}${s.when?`<p><b>Good for:</b> ${F(s,"when")}</p>`:""}<div class="tags">${stdTags(stdsOf(s).map(x=>x.code))}</div></div>
    ${tools(s,mine,mine)}
    ${also.length?`<h3>Also fits this strategy</h3><div class="grid" data-pe="v.sa-${s.code}">${also.map(calmCard).join("")}</div>`:""}${noteMore("s-"+s.code,"Big ideas from books and podcasts that fit",notesFor(x=>(x.strat||[]).includes(s.code)))}</section>`}).join("")}`;
}

function crosswalk(){
  const m=FL.x.mode,cols=D[m],names={ef:"Executive functioning",strat:"Regulation strategies",buddy:"Parts of the brain",needs:"Human needs"};
  return `<h2>Crosswalk: standards and ${names[m].toLowerCase()}${m==="buddy"?` <span class="aside">(Brain Buddies)</span>`:""}</h2>
  <p>${F(get("kind",m),"desc")} A dot means the standard uses it.</p>
  <div class="filters" data-pe="v.flt">${Object.keys(names).map(k=>`<button type="button" class="chip ${m===k?"on":""}" data-mode="${k}">${names[k]}${k==="buddy"?" (Brain Buddies)":""}</button>`).join("")}</div>
  <p class="muted tip">${m==="ef"?"The 12 executive skills from Dawson and Guare, Smart but Scattered. <a href=\"#order\">See a suggested building order</a>.":m==="buddy"?"From the Relaxed & Regulated deck. Calm, connect, then think. Each brain part is explained under the table.":"Each column is explained under the table."}</p>
  <div class="scroll" tabindex="0"><table class="x"><thead><tr><th>Standard</th>${cols.map(c=>brain(c,"th",c.kid?` title="${esc(c.kid)}"`:"")).join("")}</tr></thead><tbody>
  ${D.std.map(s=>`<tr><td class="l"><a href="#standard-${s.code}">${chip(s)}</a> <span class="muted">${esc(s.text)}</span></td>${cols.map(c=>{const on=(s[m]||[]).includes(c.code);return `<td class="dotc" data-tb="dot" data-id="${s.id}" data-l="${m}" data-c="${c.code}" aria-label="${esc(s.code+" "+(c.part?c.part+" ("+c.name+")":c.name)+": "+(on?"yes":"no"))}">${on?`<span class="dot" style="background:${compOf(s).color}"></span>`:""}</td>`}).join("")}</tr>`).join("")}
  <tr><td class="l"><b>How many standards use it</b></td>${cols.map(c=>`<td><b>${D.std.filter(s=>(s[m]||[]).includes(c.code)).length}</b></td>`).join("")}</tr></tbody></table></div>
  <div class="grid" style="margin-top:14px">${cols.map(c=>`<div class="card" ${key(c)}>${brain(c,"b")}<br>${F(c,c.desc?"desc":c.kid?"kid":"part","span",' class="muted"')}</div>`).join("")}</div>`;
}

/* the skills as blocks that stack, then a card for each one with matching resources */
function order(){
  let n=0;const tiers=D.tier.map(t=>({...t,steps:t.steps.map(s=>({...s,x:get("ef",s.ef),n:t.help?0:++n}))}));
  const block=s=>`<button type="button" class="bblock" data-jump="${s.ef}">${s.n?`<b>${s.n}</b>`:""}<span>${esc(s.x.name)}</span></button>`;
  const layer=(t,c="")=>`<div class="blayer ${c}" style="--c:${t.color}"><div class="blab">${esc(t.name)}</div><div class="bblocks">${t.steps.map(block).join("")}</div></div>`;
  const found=c=>[...D.res,...D.book,...D.calm].filter(r=>audOK(r)&&(r.ef||[]).includes(c));
  const uses=c=>{const its=found(c),top=its.filter(r=>link(r.url||r.training||r.web)).sort((a,b)=>a.ef.length-b.ef.length).slice(0,3);
    return its.length?`<div class="bres"><b>Resources that fit:</b> ${top.map(r=>`<a href="${esc(link(r.url||r.training||r.web))}" target="_blank" rel="noopener">${esc(r.title)}</a>`).join(", ")}</div><div class="btns"><a class="btn alt" href="#library" data-set="lib.ef=${c}">${its.length===1?"See it in the library":`See all ${its.length} in the library`}</a></div>`:`<p class="muted">No resources for this view yet.</p>`};
  return `<h2>Executive functioning skills: a suggested building order</h2>
  <p>Skills stack like blocks, so each one is easier when the ones under it are stronger. This is a suggestion for K-2, not a rule. If a student needs a skill that's higher up, start there, at the level they're at now.</p>
  <p class="muted">Read the picture from the bottom up. Tap a block to jump to that skill.</p>
  <div class="bpic" data-pe="v.bpic"><div class="bstack">${[tiers[2],tiers[1],tiers[0]].map(t=>layer(t)).join("")}</div>${layer(tiers[3],"side")}</div>
  <div class="card" data-pe="v.bpace"><b>How long to spend:</b> about 3 weeks on each numbered skill, with a review week after every two. Keep practicing the earlier ones as you add new ones.</div>
  ${tiers.map((t,i)=>`<section class="sec" data-pe="v.bt${i}"><h3 class="bth" style="--c:${t.color}">${F(t,"name")}</h3>${F(t,"desc","p")}<div class="${t.help?"grid":""}">${t.steps.map(s=>`<div class="card bstep" id="b-${s.ef}" tabindex="-1" data-pe="v.b-${s.ef}" style="--c:${t.color}"><h4>${s.n?`<span class="bnum">${s.n}</span>`:""}${F(s.x,"name")} <span class="aside">(${F(s.x,"kid")})</span></h4>
    ${s.on?`<p><b>How it builds:</b> ${esc(s.on)}</p>`:""}<p><b>${t.help&&i===2?"Supports to use":"Ways to practice"}:</b> ${esc(s.try)}</p>${s.next?`<p><b>Ready for the next block when:</b> ${esc(s.next)}</p>`:""}${uses(s.ef)}</div>`).join("")}</div></section>`).join("")}
  <p class="muted" data-pe="v.bsrc">Based on the order in Dawson and Guare's list of executive skills, with Emotional Control moved ahead of Working Memory. Adele Diamond's research also describes flexibility as building on self-control and working memory. No one order has been proven best.</p>`;
}
document.addEventListener("click",e=>{const b=e.target.closest("[data-jump]"),t=b&&document.getElementById("b-"+b.dataset.jump);if(t){t.scrollIntoView({block:"center",behavior:"smooth"});t.focus({preventScroll:true})}});

function library(){
  const f=FL.lib,ty=x=>x.list==="book"?"Book":x.list==="calm"?"Calm tool":x.type,all=[...D.res,...D.book,...D.calm];
  const its=all.filter(r=>audOK(r)&&(!f.type||ty(r)===f.type)&&(!f.std||stdHas(r,f.std))&&(!f.ef||(r.ef||[]).includes(f.ef))&&(!f.strat||(r.strat||[]).includes(f.strat))&&(!f.grp||r.grp===f.grp)&&hitQ(r,f.q)),grps=uniq(all.map(r=>r.grp));
  const calm=its.filter(x=>x.list==="calm"),rest=its.filter(x=>x.list!=="calm");
  return `<h2>Library: everything in one place</h2>
  <p>Slides, trainings, printables, books and calm tools together. Use the lists to narrow it by type, standard, skill, strategy${grps.length?" or topic":""}.</p>
  <div class="filters" data-pe="v.flt">${search("lib","Search titles, notes, authors")}${sel("lib","type",uniq(all.map(ty)).map(t=>[t,t]),"All types")}${sel("lib","std",optsFor("std"),"All standards")}${sel("lib","ef",optsFor("ef"),"All EF skills")}${sel("lib","strat",optsFor("strat"),"All strategies")}${grps.length?sel("lib","grp",grps.map(g=>[g,g]),"All topics"):""}<button type="button" class="chip" data-reset="lib">Reset</button>${addB("res","a resource",{aud:["teacher"],std:["*"]})}</div>
  <p class="muted count">${its.length} item${its.length===1?"":"s"}${f.grp&&GROUPS[f.grp]?`. <b>${esc(f.grp)}:</b> ${esc(GROUPS[f.grp])}`:""}</p>
  <div data-pe="v.lib">${rest.map(x=>CARDS[x.list](x)).join("")||(calm.length?"":`<div class="empty">Nothing matches. Try Reset.</div>`)}</div>
  ${calm.length?`<h3>Calm tools</h3><div class="grid" data-pe="v.libc">${calm.map(calmCard).join("")}</div>`:""}`;
}

function mediaPage(){
  const f=FL.media,its=D.media.filter(m=>audOK(m)&&(!f.best||m.best)&&(!f.age||m.age===f.age)&&(!f.std||stdHas(m,f.std))).sort(byBest);
  return `<h2>${em("🎬")}Media: stories that teach it</h2>
  <div class="card" data-pe="v.lens" style="border-left:6px solid var(--sun)"><p style="margin:0"><b>Doing their best:</b> stories where a character learns the other person <i>wasn't doing it on purpose just to make them mad</i>. They were scared, hurting, protecting someone, or doing the best they could with what they had. Great for C1 (empathy), D3 (conflict) and reframing.</p></div>
  <div class="filters" data-pe="v.flt"><button type="button" class="chip ${f.best?"on":""}" data-best="1" aria-pressed="${!!f.best}">${em("💛")}Only "doing their best" stories</button>${sel("media","age",["Kids","Teens","Adults"].map(a=>[a,a]),"All ages")}${sel("media","std",optsFor("std"),"All standards")}${addB("media","a movie or show",{age:"Kids",aud:["student","parent","teacher"],std:["C1"],best:true})}</div>
  <p class="muted count">${its.length} example${its.length===1?"":"s"}. Check ratings before showing clips to students.</p>
  <div data-pe="v.medial">${listOr(its,mediaCard,"Nothing matches these filters.")}</div>`;
}

function booksPage(){
  return `<h2>${em("📚")}Bookshelf</h2><p class="muted">From your <i>Media Made Meaningful</i> Bookshelf deck, with training slides, websites and podcasts.</p>
  <div data-pe="v.booksl">${addB("book","a book",{aud:["adult","teacher"],std:["A1"]})}${listOr(D.book.filter(audOK),bookCard,"No books for this view.")}</div>
  <section class="sec" data-pe="v.reads"><h2>Related reads</h2><p class="muted">Not on your shelf yet. These are the sources behind ideas used in this bank.</p>
  ${D.read.map(r=>`<div class="card" ${key(r)}>${F(r,"title","b")} ${F(r,"author","span",' class="muted"')}${F(r,"why","div")}<div class="tags">${best(r)}${stdTags(r.std)}</div></div>`).join("")}</section>`;
}

function talkPage(){
  const box=(k,c,h,l)=>`<div class="card" data-pe="v.t-${k}" style="border-left:6px solid var(--${c})"><h3>${h}</h3><ul class="talk">${l.map(x=>`<li>${x}</li>`).join("")}</ul></div>`;
  return `<h2>${em("💬")}Ways to talk about it</h2><div class="quote" data-pe="v.best"><h3>${em("💛")}What if they're doing the best they can?</h3>
      <p>Brené Brown spent a chapter of <i>Rising Strong</i> on this question. Her husband Steve's answer: "my life is better when I assume that people are doing their best." Ross Greene says it for kids: <b>kids do well if they can.</b></p>
      <div class="btns"><a class="btn" href="#media-best">See it in movies and shows</a></div></div><div class="grid" data-pe="v.tg" style="margin-top:14px">
  ${box("kids","sun","With kids: were they doing it on purpose?",["Hmm, was that on purpose or an accident?","Maybe their amygdala (the Alarm) was ringing. What might they have been feeling?","What if they're doing the best they can right now?","Remember when Joy thought Sadness was ruining everything?","You can be upset AND they can be having a hard time. Both can be true."])}
  ${box("staff","mint","With staff: the reframe",["Kids do well if they can. What skill is lagging?","What's the unsolved problem here?","Is this won't, or can't right now?","Be curious, not judgmental.","Calm, connect, then think: which step are we on?"])}
  ${box("self","rose","For yourself",["I'm doing the very best I can right now.","What story am I making up about this person?","Did I deal with the stressor, or with the stress?","What would I say to a friend in this spot?","Assuming good intent doesn't mean no boundaries."])}</div>
  <section class="sec" data-pe="v.ntsay"><h2>Words to try, from the big ideas</h2><p class="muted">Based on the books and podcasts in <a href="#notes">Big ideas</a>.</p><div class="grid" data-pe="v.ntsayg">${D.topic.map(t=>{const l=notesFor(x=>x.say&&x.topic[0]===t.code);return l.length?`<div class="card" data-pe="v.nts-${t.code}" style="border-left:6px solid ${t.color}"><h3>${esc(t.name)}</h3><ul class="talk">${l.map(x=>`<li>${F(x,"say")}</li>`).join("")}</ul></div>`:""}).join("")}</div></section>
  <section class="sec" data-pe="v.phr"><h2>Phrase bank by standard</h2>
  ${D.std.map(s=>`<div class="card" ${key(s)}><a href="#standard-${s.code}" style="text-decoration:none">${chip(s)}</a> ${F(s,"text","b")}<ul class="talk">${s.talk.map((t,j)=>`<li>${F(s,"talk."+j)}</li>`).join("")}</ul><div class="btns">${det(s)}</div></div>`).join("")}</section>`;
}

function aboutPage(){
  const gone=Object.values(BY).filter(x=>x.gone);
  return `<h2>About this bank</h2>
  <div class="card" data-pe="v.a0"><h3>How this bank is built</h3><p>The <b>Ohio SEL standards</b> come first. Each one shows the <b>executive functioning skills</b> it leans on, the <b>regulation strategies</b> that fit, the <b>parts of the brain</b> (Brain Buddies) at work, and the <b>human needs</b> that have to be met first. Then come the slides, trainings, books, games and media.</p><div class="btns"><a class="btn" href="#crosswalk">Open the crosswalk</a><a class="btn alt" href="#library">Browse everything</a></div></div>
  <div class="card" data-pe="v.a1"><h3>Changing things</h3><ul>
  <li>Tap Edit page at the top. It asks for the Editor PIN once on each device.</li><li>Tap any words, then tap again to type. Enter makes a new line; tap away when you're done.</li><li>Renaming a resource, skill or strategy changes it everywhere it shows.</li><li>Details and tags opens the links and tags for one card. Add buttons show up on each list.</li><li>On the Crosswalk, tap a square to turn a connection on or off.</li><li>Canva and Drive links open for other people only if they're shared as "Anyone with the link."</li></ul></div>
  ${gone.length?`<div class="card gone noprint tbgone" data-pe="v.a2"><h3>Removed from the bank</h3><ul>${gone.map(x=>`<li>${esc(x.title||x.name)} <button type="button" class="tbx" data-tb="back" data-id="${esc(x.id)}">Put it back</button></li>`).join("")}</ul></div>`:""}
  <div class="card" data-pe="v.a3"><h3>Sources</h3><ul>
  <li>Ohio Department of Education and Workforce, <a href="https://education.ohio.gov/Topics/Learning-in-Ohio/Social-and-Emotional-Learning" target="_blank" rel="noopener">Ohio's K-12 Social and Emotional Learning Standards</a> (2019). K-2 indicators checked against the full PDF in December 2026.</li>
  <li>Dawson, P. and Guare, R. <i>Smart but Scattered</i>: 12 executive skills.</li><li>Brackett, M. <i>Permission to Feel</i>: RULER and the Meta-Moment.</li><li>Brown, B. (2015). <i>Rising Strong</i>, chapter 6. Greene, R. <i>The Explosive Child</i>.</li>
  <li>Brown, B. and Grant, A. (Hosts). (2026, October 8). <a href="${POD.url}" target="_blank" rel="noopener">The four kinds of connections we need</a> [Audio podcast episode]. In <i>The Curiosity Shop with Brené Brown and Adam Grant</i>. Vox Media Podcast Network.</li>
  <li>Brown, B. (2021). <i>Atlas of the Heart</i>: definition of connection. Grant, A. (2026). <i>Vibe</i>: four kinds of connection. Brown, S., with Vaughan, C. (2009). <i>Play</i>: seven properties of play.</li>
  <li>Big ideas page: taken from Caitlin's notes on the books and podcasts named on each card, in our own words.</li>
  <li>Perry and Winfrey (2021); Siegel and Bryson (2011); Nagoski and Nagoski (2019); Deci and Ryan, self-determination theory.</li></ul></div>`;
}

/* ---------- which page ---------- */
const PAGES={start,home,skills,needs:()=>guide("needs"),brain:()=>guide("buddy"),calm:calmPage,connect:()=>connectPage(),manage:()=>window.managePage?managePage():"",strategies:()=>strategies(),order,crosswalk,library,media:mediaPage,books:booksPage,notes:notesPage,talk:talkPage,about:aboutPage};
window.tbKey=()=>{
  let h=decodeURIComponent((location.hash||"").slice(1)).replace(/^\//,"").replace(/^standard\//,"standard-").split("?")[0];
  if(h==="media-best")return "media";
  h=h.replace(/^(brain|needs)-\w+$/,"$1");
  return h==="standards"?"home":PAGES[h]||/^(standard|strategy|area|group)-/.test(h)?h:"start";
};
function route(){
  rebuild();const k=tbKey(),m=/^(standard|strategy|area|group)-(\w+)$/.exec(k);
  $("#view").innerHTML=m?({standard:standardPage,strategy:strategies,area:areaPage,group:groupPage})[m[1]](m[2]):PAGES[k]();
  const all=$("[data-all]");if(all)allBtn(all);
  tbMast();if(window.manageBar)manageBar();
}
/* the header is fixed HTML, so her edits to it stay put; only highlights and shared names change */
function tbMast(){
  const k=tbKey(),top=/^standard|^area/.test(k)?"home":k.startsWith("strategy")?"strategies":["skills","needs","brain","calm"].includes(k)||k.startsWith("group")?"start":k;
  document.querySelectorAll(".tabs a").forEach(a=>{const on=a.dataset.k===top;a.classList.toggle("on",on);on?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current")});
  const e=$("#emob");e.textContent="Emojis: "+(emo?"on":"off");e.setAttribute("aria-pressed",emo);
}
let lastKey=tbKey();
window.addEventListener("hashchange",()=>{if(location.hash==="#media-best")FL.media.best="1";closeBox();route();const k=tbKey();if(k!==lastKey){lastKey=k;window.scrollTo(0,0)}toTag()});

/* ---------- categories: tap the button, or anywhere on the row ---------- */
document.addEventListener("click",e=>{
  const all=e.target.closest("[data-all]");if(all){const on=all.dataset.all==="1";topCats().forEach(c=>setCat(c,on));return}
  const go=e.target.closest("[data-set]");if(go){const [k,v]=go.dataset.set.split("="),[o,f]=k.split(".");for(const x in FL[o])FL[o][x]="";FL[o][f]=v;return}
  const hd=e.target.closest(".cathd");if(hd&&!e.target.closest("a")&&!String(getSelection()||""))setCat(hd.parentElement,!hd.parentElement.classList.contains("open"));
});

/* ---------- filters ---------- */
document.addEventListener("click",e=>{
  const t=e.target.closest("[data-mode],[data-best],[data-reset],#emob,#printb");if(!t)return;
  if(t.dataset.mode)FL.x.mode=t.dataset.mode;
  else if(t.dataset.best)FL.media.best=FL.media.best?"":"1";
  else if(t.dataset.reset)for(const k in FL[t.dataset.reset])FL[t.dataset.reset][k]="";
  else if(t.id==="emob"){emo=!emo;lset("thriveEmoji",emo?"1":"0")}
  else{printPage();return}
  route();
});
document.addEventListener("change",e=>{const d=e.target.dataset&&e.target.dataset.flt;if(!d||e.target.type==="search")return;const [o,k]=d.split(".");FL[o][k]=e.target.value;route()});
let qT;document.addEventListener("input",e=>{const d=e.target.dataset&&e.target.dataset.flt;if(!d||e.target.type!=="search")return;const o=d.split(".")[0];FL[o].q=e.target.value;clearTimeout(qT);
  qT=setTimeout(()=>{route();const i=$(`[data-flt="${d}"]`);if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}},250)});

/* ---------- print: on claude.ai a page can't open the printer, so it hands over a printable copy ---------- */
async function printPage(){
  if(!TB_STORE.hosted){window.print();return}
  const v=$("#view").cloneNode(true);
  v.querySelectorAll(".pe-sel,.pe-tools,.pe-guide,.pe-gridov,.filters,.tbx,.btns,.noprint,.back,.tip").forEach(n=>n.remove());
  v.querySelectorAll("details").forEach(d=>d.open=true);
  v.querySelectorAll("[data-pe],[data-f]").forEach(n=>{["data-pe","data-f","data-v","data-tb"].forEach(a=>n.removeAttribute(a))});
  const name=($("#view h2")||{}).innerText||"Page",css=document.querySelector("style").textContent;
  const html=`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Thrive Bank: ${esc(name)}</title><style>${css}\n#view{position:relative}.pe-layer{position:absolute;left:0;top:0;width:100%}.pe-item{position:absolute}.pe-hid,.pe-del{display:none!important}.scroll{max-height:none;overflow:visible}body{background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}.card,.calm,.panel,.comp,tr{break-inside:avoid}@page{margin:.5in}</style></head><body><main>${v.outerHTML}</main></body></html>`;
  const ok=await TB_STORE.download("Thrive Bank - "+slug(name).slice(0,40)+".html",new Blob([html],{type:"text/html"}));
  $("#note").textContent=ok?"Saved a printable copy. Open it, then print.":"The printable copy wasn't saved.";setTimeout(()=>{$("#note").textContent=""},8000);
}

/* ---------- Details box: links and tags for one thing. One box at a time, saves as you go ---------- */
const ALLSTD=()=>[["*","All standards"],...optsFor("std")];
const FIELDS={
  res:[["title","Name"],["type","Type","pick"],["url","Link","url"],["note","Short description","area"],["std","Standards","multi"],["aud","Who it's for","multi"],["ef","EF skills","multi"],["strat","Strategies","multi"],["best","\"Doing their best\" resource","check"]],
  book:[["title","Title"],["author","Author"],["idea","Big idea","area"],["training","Training slides link","url"],["web","Website link","url"],["pod","Podcast link","url"],["std","Standards","multi"],["aud","Who it's for","multi"],["ef","EF skills","multi"],["strat","Strategies","multi"],["best","\"Doing their best\" book","check"]],
  media:[["title","Title"],["kind","Movie, show, episode...","pick"],["age","Age","pick"],["url","Link (optional)","url"],["moment","What happens","area"],["ask","Question to ask","area"],["std","Standards","multi"],["aud","Who it's for","multi"],["ef","EF skills","multi"],["strat","Strategies","multi"],["buddy","Parts of the brain (Brain Buddies)","multi"],["best","\"Doing their best\" story","check"]],
  calm:[["title","Name"],["url","Link","url"],["fmt","Format","pick"],["note","How to use it","area"],["strat","Strategies (the first one you pick is its main one)","multi"],["aud","Who it's for","multi"],["ages","Ages"],["time","How long it takes"],["cost","Cost"]],
  std:[["text","Standard","area"],["k2","K-2 indicators, one per line","lines"],["talk","Ways to say it, one per line","lines"],["ef","EF skills","multi"],["strat","Strategies","multi"],["buddy","Parts of the brain (Brain Buddies)","multi"],["needs","Needs that come first","multi"]]
};
FIELDS.ef=[["name","Skill"],["kid","In kid words"],["buddy","Parts of the brain (Brain Buddies)","multi"],["needs","Human needs","multi"]];
FIELDS.note=[["title","Title"],["idea","The idea","area"],["tryit","Try it","area"],["say","Say it","area"],["topic","Topics (the first one you pick is where it shows)","multi"],["src","Books and podcasts","multi"],["srcx","Another book or podcast, if it isn't in that list"],["std","Standards","multi"],["aud","Who it's for","multi"],["strat","Strategies","multi"],["ef","EF skills","multi"],["best","\"Doing their best\" idea","check"]];
const box=document.createElement("div");box.className="tb-box";box.hidden=true;box.setAttribute("role","dialog");box.setAttribute("aria-label","Details and tags");document.body.appendChild(box);
let boxId=null,boxT=null,boxSnap=false,pos=null;
FIELDS.lib=[["title","Name"],["type","Type","pick"],["url","Link","url"],["note","Short description","area"],["kind","Show it with","sel"],["grp","My group","pick"],["std","Standards","multi"],["aud","Who it's for","multi"],["strat","Strategies","multi"],["ef","EF skills","multi"],["cost","Cost"]];
["res","book","media","calm"].forEach(l=>FIELDS[l].splice(2,0,["grp","My group","pick"]));
const boxX=()=>LIB[boxId]||BY[boxId];
const optList=f=>f==="std"?ALLSTD():optsFor(f);
function msHTML(x,f,lab){const v=x[f]||[];const o=optList(f);return `<details class="ms" data-k="${f}"><summary><b>${lab}:</b> <span>${esc(v.map(c=>f==="std"?(c==="*"?"All":c):(o.find(y=>y[0]===c)||[c,c])[1]).join(", ")||"none yet")}</span></summary><div>${o.map(([c,n])=>`<label class="ck"><input type="checkbox" value="${esc(c)}"${v.includes(c)?" checked":""}>${esc(n)}</label>`).join("")}</div></details>`}
function openBox(id){
  flush();const x=LIB[id]||BY[id];if(!x)return;PageEditor.deselect();boxId=id;boxSnap=false;
  box.innerHTML=`<div class="tb-h"><span>Details and tags</span><button type="button" data-x="small" aria-label="Shrink or open the box" title="Shrink">&#8211;</button><button type="button" data-x="close" aria-label="Close" title="Close">&times;</button></div><div class="tb-b">
  ${FIELDS[LIB[id]?"lib":x.list].map(([f,lab,k])=>{const v=x[f];
    if(k==="multi")return msHTML(x,f,lab);
    if(k==="check")return `<label class="ck"><input type="checkbox" data-k="${f}"${v?" checked":""}>${esc(lab)}</label>`;
    if(k==="area")return `<label>${esc(lab)}<textarea data-k="${f}">${esc(v)}</textarea></label>`;
    if(k==="lines")return `<label>${esc(lab)}<textarea data-k="${f}" data-lines="1" rows="5">${esc((v||[]).join("\n"))}</textarea></label>`;
    if(k==="sel")return `<label>${esc(lab)}<select data-k="${f}">${[["res","Resources"],["calm","Calm tools"],["book","Books"],["media","Movies and shows"]].map(([c,n])=>`<option value="${c}"${(v||"res")===c?" selected":""}>${n}</option>`).join("")}</select></label>`;
    if(k==="pick"){const o=f==="age"?["Kids","Teens","Adults"]:f==="grp"?uniq(Object.values(LIB).concat(Object.values(BY)).map(y=>y.grp)):uniq((LIB[id]?Object.values(LIB).concat(D.res):D[x.list]).map(y=>y[f]));return `<label>${esc(lab)}<input type="text" data-k="${f}" list="dl-${f}" value="${esc(v)}"><datalist id="dl-${f}">${o.map(y=>`<option value="${esc(y)}">`).join("")}</datalist></label>`}
    return `<label>${esc(lab)}<input type="${k==="url"?"url":"text"}" data-k="${f}" value="${esc(v)}"></label>`}).join("")}
  ${x.list==="std"||x.list==="ef"?"":`<button type="button" class="tb-del" data-x="del">${LIB[id]||tbKey()==="manage"?"Hide from the site":"Remove from the bank"}</button>`}<div class="tb-say" role="status">Saves as you go. Tap outside to close.</div></div>`;
  box.hidden=false;box.classList.remove("small");
  if(!pos)pos={x:innerWidth-box.offsetWidth-16,y:90};placeBox();
}
function placeBox(){pos.x=Math.max(8,Math.min(innerWidth-box.offsetWidth-8,pos.x));pos.y=Math.max(8,Math.min(innerHeight-60,pos.y));const h=Math.min(box.offsetHeight,innerHeight*.78);if(pos.y+h>innerHeight-8&&!box.classList.contains("small"))pos.y=Math.max(8,innerHeight-h-8);box.style.left=pos.x+"px";box.style.top=pos.y+"px"}
const pend={};
function flush(){clearTimeout(boxT);if(!boxId||!Object.keys(pend).length)return;const p=Object.assign({},pend);for(const k in pend)delete pend[k];const id=boxId;
  if(LIB[id]){libSet(id,p,true);return}
  PageEditor.change(s=>{for(const f in p)put(s,id,f,p[f])},boxSnap);boxSnap=true}
function closeBox(){if(box.hidden)return;flush();box.hidden=true;boxId=null}
const later=(f,v)=>{pend[f]=v;clearTimeout(boxT);boxT=setTimeout(flush,450)};
const fixUrl=u=>{u=u.trim();return !u||/^https?:\/\//i.test(u)?u:/^[a-z]+:/i.test(u)?"":"https://"+u};
box.addEventListener("input",e=>{const t=e.target,ms=t.closest(".ms");
  if(ms){const f=ms.dataset.k,x=boxX();let v=(pend[f]||x[f]||[]).filter(c=>c!==t.value);if(t.checked)v=t.value==="*"?["*"]:v.filter(c=>c!=="*").concat(t.value);
    if(f==="std")ms.querySelectorAll("input").forEach(i=>{i.checked=v.includes(i.value)});
    const o=optList(f);ms.querySelector("summary span").textContent=v.map(c=>f==="std"?(c==="*"?"All":c):(o.find(y=>y[0]===c)||[c,c])[1]).join(", ")||"none yet";later(f,v);return}
  const f=t.dataset.k;if(!f)return;
  later(f,t.type==="checkbox"?t.checked:t.dataset.lines?t.value.split("\n").map(s=>s.trim()).filter(Boolean):t.type==="url"?fixUrl(t.value):t.value)});
box.addEventListener("click",e=>{const b=e.target.closest("[data-x]");if(!b)return;
  if(b.dataset.x==="close")closeBox();
  else if(b.dataset.x==="small"){box.classList.toggle("small");placeBox()}
  else if(b.dataset.x==="del"){flush();const id=boxId;box.hidden=true;boxId=null;if(LIB[id])libSet(id,{on:false},true);else PageEditor.change(s=>put(s,id,"gone",true))}});
{let d=null;box.addEventListener("pointerdown",e=>{const h=e.target.closest(".tb-h");if(!h||e.target.closest("button"))return;d={x:e.clientX-pos.x,y:e.clientY-pos.y};h.setPointerCapture(e.pointerId);e.preventDefault()});
 box.addEventListener("pointermove",e=>{if(d){pos={x:e.clientX-d.x,y:e.clientY-d.y};placeBox()}});box.addEventListener("pointerup",()=>{d=null});box.addEventListener("pointercancel",()=>{d=null})}
document.addEventListener("pointerdown",e=>{if(!box.hidden&&!box.contains(e.target)&&!e.target.closest("[data-tb],[data-det]"))closeBox()},true);
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!box.hidden)closeBox()});
addEventListener("resize",()=>{if(!box.hidden)placeBox()});
addEventListener("pagehide",()=>flush());

/* buttons that only work while editing */
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-tb]");if(!b||!window.PageEditor||!PageEditor.isOn())return;const id=b.dataset.id,a=b.dataset.tb;
  if(a==="edit")openBox(id);
  else if(a==="back")PageEditor.change(s=>put(s,id,"gone",false));
  else if(a==="dot"){const l=b.dataset.l,c=b.dataset.c,v=BY[id][l]||[],sc=$(".scroll"),y=sc.scrollTop,x=sc.scrollLeft;PageEditor.change(s=>put(s,id,l,v.includes(c)?v.filter(z=>z!==c):v.concat(c)));const n=$(".scroll");n.scrollTop=y;n.scrollLeft=x}
  else if(a==="add"){const list=b.dataset.list,nid=list+"-n"+Date.now().toString(36),base={res:{title:"New resource",type:"Website"},book:{title:"New book",author:"Author"},media:{title:"New movie or show",kind:"Movie"},calm:{title:"New calm tool"},note:{title:"New idea",idea:"What the book or podcast says, in your own words."}}[list];
    closeBox();if(list==="calm"){const p=JSON.parse(b.dataset.pre||"{}");OPEN["s-"+(p.strat||["breath"])[0]]=true}if(list==="note")OPEN["nt-"+(JSON.parse(b.dataset.pre||"{}").topic||["feel"])[0]]=true;for(const o of ["lib","calm","media","notes"])for(const k in FL[o])FL[o][k]="";
    PageEditor.change(s=>{s.bank=s.bank||{};s.bank.items=s.bank.items||{};s.bank.items[nid]=Object.assign({isNew:true,list},base,JSON.parse(b.dataset.pre||"{}"),aud==="all"?{}:{aud:[aud]})});
    openBox(nid);const t=box.querySelector("input");if(t){t.focus();t.select()}}
});
if(location.hash==="#media-best")FL.media.best="1";
route();
