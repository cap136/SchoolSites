/* Thrive Bank: the Manage page (#manage). Only opens with the Editor PIN.
   Lists everything: what's on the site now, plus the private Library tab of the Page Edits sheet.
   Switch things on or off for visitors, add new ones, tag and group them. Saves as you go. */
(function(){
"use strict";
const ST=window.TB_STORE,QK="thrive-libq";
const LISTS={res:"Resource",book:"Book",media:"Movie or show",calm:"Calm tool"};
let loaded=false,loading=false,err="",Q={};try{Q=JSON.parse(lget(QK)||"{}")}catch(e){}
const V={q:"",view:"all",src:"",type:"",sort:"new",n:60,side:false};
const SEL=new Set();let lastIds=[],NEW=[],openStd="",addText="";

/* ---------- one list of everything ---------- */
const srcOf=u=>{const h=((u||"").match(/^https?:\/\/(?:www\.)?([^/]+)/i)||[])[1]||"";
  return /teacherspayteachers|^tpt/.test(h)?"TPT":/dropbox/.test(h)?"Dropbox":/(docs|drive)\.google/.test(h)?"Google Drive":/canva/.test(h)?"Canva":/youtu/.test(h)?"YouTube":h?"Website":"No link"};
const urlOf=x=>x.url||x.training||x.web||x.pod||"";
function everything(){
  const a=[];
  for(const id in LIB){const r=LIB[id];a.push({id,lib:1,on:!!r.on,title:r.title,note:r.note,type:r.type||"Resource",kind:r.kind||"res",url:r.url||"",std:r.std||[],strat:r.strat||[],ef:r.ef||[],aud:r.aud||[],grp:r.grp||"",src:r.src||srcOf(r.url),cost:r.cost||"",mine:r.mine||"",guess:r.guess||"",pick:!!r.pick,at:r.at||""})}
  for(const l in LISTS)for(const x of Object.values(BY))if(x.list===l&&!x.lib)a.push({id:x.id,on:!x.gone,title:x.title,note:x.note||x.idea||x.moment||"",type:l==="book"?"Book":l==="calm"?"Calm tool":l==="media"?(x.kind||"Movie"):x.type||"Resource",kind:l,url:urlOf(x),std:x.std||[],strat:x.strat||[],ef:x.ef||[],aud:x.aud||[],grp:x.grp||"",src:srcOf(urlOf(x)),cost:x.cost||"",mine:"",guess:"",pick:false,at:""});
  return a;
}
const letter=x=>x.std.includes("*")?["A","B","C","D","E"]:x.std.length?[...new Set(x.std.map(s=>s[0]))]:/^[A-E]\./.test(x.guess)?[x.guess[0]]:[];
const unsorted=x=>!x.std.length&&!x.strat.length&&!x.grp;
const VIEWS={all:["Everything",()=>true],on:["On the site",x=>x.on],off:["Hidden",x=>!x.on],pick:["Top picks to look at",x=>x.pick&&!x.on],uns:["Not sorted yet",unsorted]};
function inView(x,v){if(VIEWS[v])return VIEWS[v][1](x);const [k,c]=[v.slice(0,v.indexOf(":")),v.slice(v.indexOf(":")+1)];
  return k==="area"?letter(x).includes(c):k==="std"?x.std.includes(c)||x.std.includes("*"):k==="strat"?x.strat.includes(c):k==="grp"?x.grp===c:false}
const viewName=v=>{if(VIEWS[v])return VIEWS[v][0];const i=v.indexOf(":"),k=v.slice(0,i),c=v.slice(i+1);return k==="area"?get("comp",c).name:k==="std"?c+" "+get("std",c).text:k==="strat"?get("strat",c).name:c};
/* one line under the heading that says what this area, strategy or group is */
const viewDesc=v=>{const i=v.indexOf(":"),k=v.slice(0,i),c=v.slice(i+1);return k==="area"?get("comp",c).desc:k==="strat"?get("strat",c).desc:k==="grp"?GROUPS[c]||"":k==="std"?(get("comp",c[0]).name+": "+(get("std",c).k2||[]).join("; ")):v==="uns"?"Nothing has been picked for these yet: no standard, strategy or group.":v==="pick"?"Good ones to look at first when you're choosing what to show.":""};
const groups=a=>[...new Set(a.map(x=>x.grp).filter(Boolean).concat(madeGroups))].sort((x,y)=>x.localeCompare(y));
let madeGroups=[];
const priv=u=>privUrl(u);

/* ---------- saving ---------- */
const say=m=>{const n=$("#note");if(n)n.textContent=m};
let pushT,busy=false,OUT={};
function queue(id,patch){Q[id]=patch===null?null:Object.assign({},Q[id]||{},patch);lset(QK,JSON.stringify(Q));say("Saving...");clearTimeout(pushT);pushT=setTimeout(push,700)}
async function push(){
  if(busy)return;const ids=Object.keys(Q);if(!ids.length)return;busy=true;pushT=0;const sent=OUT=Q;Q={};
  const back=()=>{for(const id in sent)Q[id]=Q[id]===null?null:sent[id]===null&&!(id in Q)?null:Object.assign({},sent[id]||{},Q[id]||{});lset(QK,JSON.stringify(Q))};
  try{const j=await ST.post({action:"libSave",items:ids.filter(i=>sent[i]).map(i=>Object.assign({id:i},sent[i])),del:ids.filter(i=>sent[i]===null)});
    if(j&&j.ok){lset(QK,JSON.stringify(Q));say("Saved")}else{back();say("Not saved yet: "+((j&&j.error)||"something went wrong"))}
  }catch(e){back();say("No connection. Your changes are kept here and will save when you're back online.");clearTimeout(pushT);pushT=setTimeout(push,15000)}
  busy=false;OUT={};if(Object.keys(Q).length&&!pushT)pushT=setTimeout(push,2000);
}
addEventListener("online",push);
const overlay=()=>{for(const W of [OUT,Q])for(const id in W){if(W[id]===null)delete LIB[id];else if(LIB[id]||W[id].title)LIB[id]=Object.assign({id},LIB[id]||{},W[id])}};
window.libPending=overlay;
/* change several things at once: fn gets each one and gives back what to change */
function change(ids,fn,msg){
  const all=everything(),by={};all.forEach(x=>{by[x.id]=x});const undo=[],site=[];
  ids.forEach(id=>{const x=by[id];if(!x)return;const p=fn(x);if(!p)return;const old={};for(const k in p)old[k]=x[k];undo.push([id,old]);apply1(x,p,site)});
  if(site.length)PageEditor.change(s=>site.forEach(([id,f,v])=>put(s,id,f,v)));
  libCache();route();if(msg&&undo.length)toast(msg,()=>{const b={};everything().forEach(x=>{b[x.id]=x});const st=[];undo.forEach(([id,o])=>{if(b[id])apply1(b[id],o,st)});if(st.length)PageEditor.change(s=>st.forEach(([id,f,v])=>put(s,id,f,v)));libCache();route()});
}
const NOTEF={res:"note",book:"idea",media:"moment",calm:"note"};
function apply1(x,p,site){
  if(x.lib){Object.assign(LIB[x.id],p);queue(x.id,p);return}
  for(const k in p){if(k==="on")site.push([x.id,"gone",!p.on]);else site.push([x.id,k==="note"?NOTEF[x.kind]:k,p[k]])}
}
window.libSet=(id,p,redraw)=>{if(!LIB[id])return;Object.assign(LIB[id],p);queue(id,p);libCache();if(redraw)route()};
function remove(ids){
  const gone=ids.filter(id=>LIB[id]).map(id=>Object.assign({},LIB[id])),site=ids.filter(id=>!LIB[id]);
  gone.forEach(r=>{delete LIB[r.id];SEL.delete(r.id);queue(r.id,null)});
  if(site.length){change(site,()=>({on:false}));site.forEach(i=>SEL.delete(i))}
  libCache();route();
  toast((gone.length?`Deleted ${gone.length}.`:"")+(site.length?` ${site.length} from the original site ${site.length===1?"was":"were"} hidden instead.`:""),()=>{gone.forEach(r=>{LIB[r.id]=r;queue(r.id,r)});if(site.length)change(site,()=>({on:true}));libCache();route()});
}
const tw=document.createElement("div");tw.className="mg-toast";tw.hidden=true;tw.setAttribute("role","status");document.body.appendChild(tw);let twT;
function toast(m,undo){tw.innerHTML=`<span>${esc(m)}</span>${undo?'<button type="button">Undo</button>':""}`;tw.hidden=false;const b=tw.querySelector("button");if(b)b.onclick=()=>{tw.hidden=true;undo()};clearTimeout(twT);twT=setTimeout(()=>{tw.hidden=true},9000)}

async function load(){
  if(loading)return;loading=true;err="";
  try{const j=await ST.post({action:"lib"});
    if(j&&j.ok&&j.items){for(const k in LIB)delete LIB[k];j.items.forEach(r=>{LIB[r.id]=r});overlay();loaded=true;libCache();if(Object.keys(Q).length)push()}
    else err=(j&&j.error)||"Can't reach the sheet.";
  }catch(e){err="Can't reach the sheet right now."}
  loading=false;if(tbKey()==="manage")route();
}

/* ---------- the page ---------- */
const ms=(attr,lab,opts,on,extra)=>`<details class="ms mg-ms" ${attr}><summary>${lab}</summary><div>${opts.map(([c,n])=>`<label class="ck"><input type="checkbox" value="${esc(c)}"${on.includes(c)?" checked":""}>${esc(n)}</label>`).join("")}${extra||""}</div></details>`;
const stdOpts=()=>[["*","All standards"],...D.std.map(s=>[s.code,s.code+" "+s.text])];
function row(x){
  const p=priv(x.url),tags=[...x.std.map(s=>s==="*"?"All standards":s).map(s=>`<span class="tag std">${s}</span>`),...x.strat.map(s=>`<span class="tag st">${esc(get("strat",s).name)}</span>`),...x.aud.map(s=>`<span class="tag nd">${esc(get("aud",s).name)}</span>`),x.grp?`<span class="tag ef">${esc(x.grp)}</span>`:""].join("");
  return `<div class="mg-row${x.on?" on":""}${SEL.has(x.id)?" sel":""}" data-row="${esc(x.id)}">
  <button type="button" class="mg-grab" aria-label="Drag ${esc(x.title)} to a standard, strategy or group" title="Drag to sort"><svg viewBox="0 0 12 20" aria-hidden="true" fill="currentColor"><circle cx="3" cy="4" r="1.6"/><circle cx="9" cy="4" r="1.6"/><circle cx="3" cy="10" r="1.6"/><circle cx="9" cy="10" r="1.6"/><circle cx="3" cy="16" r="1.6"/><circle cx="9" cy="16" r="1.6"/></svg></button>
  <label class="mg-pick"><input type="checkbox" data-pick="${esc(x.id)}"${SEL.has(x.id)?" checked":""} aria-label="Select ${esc(x.title)}"></label>
  <div class="mg-main"><div class="mg-t" data-ed="title" tabindex="0" role="textbox" aria-label="Name">${esc(x.title)}</div>
  <div class="mg-n${x.note?"":" none"}" data-ed="note" tabindex="0" role="textbox" aria-label="Short description">${esc(x.note||"Add a short description")}</div>
  <div class="tags"><span class="badge">${esc(x.type)}</span><span class="tag">${esc(x.src)}${x.cost?", "+esc(x.cost):""}</span>${tags||(x.guess?`<span class="tag mg-guess">Maybe ${esc(x.guess.replace(/^[A-E]\. /,""))}</span>`:"")}</div>
  ${p?`<div class="mg-warn">${x.on?"Visitors see this without a link, because the file is private in your Dropbox.":"Private Dropbox file. Visitors can't open it."}</div>`:""}
  <div class="btns">${btn(x.url,"Open",1)}${x.mine?btn(x.mine,"My file",1):""}<button type="button" class="btn alt mg-b" data-det="${esc(x.id)}">Details and tags</button></div></div>
  <button type="button" class="mg-sw" role="switch" aria-checked="${x.on}" data-sw="${esc(x.id)}" aria-label="Show ${esc(x.title)} on the site"><i></i><span>${x.on?"On the site":"Hidden"}</span></button></div>`;
}
function managePage(){
  if(ST.hosted||!ST.canEdit)return `<h2>Manage</h2><div class="empty">Managing works on the GitHub site.</div>`;
  if(ST.needPin())return `<div class="card mg-lock"><h2>Manage resources</h2><p>This page is for the site's owner. Type the Editor PIN to open it.</p><div class="btns"><button type="button" class="btn mg-b" data-pin="1">Type the PIN</button></div></div>`;
  if(!loaded){if(!err)setTimeout(load,0);return `<h2>Manage resources</h2><div class="empty">${err?esc(err)+' <button type="button" class="btn mg-b" data-again="1">Try again</button>':"Loading your full list..."}</div>`}
  const all=everything(),cnt=v=>all.filter(x=>inView(x,v)).length;
  const s=(v,n,drop)=>`<button type="button" class="mg-v${V.view===v?" on":""}" data-v="${esc(v)}"${drop?` data-drop="${esc(v)}"`:""}${V.view===v?' aria-current="true"':""}${viewDesc(v)?` title="${esc(viewDesc(v))}"`:""}><span>${esc(n)}</span><b>${cnt(v)}</b></button>`;
  const gs=groups(all),types=uniq(all.map(x=>x.type)),srcs=uniq(all.map(x=>x.src));
  const words=V.q.toLowerCase().split(/\s+/).filter(Boolean);
  let its=all.filter(x=>inView(x,V.view)&&(!V.src||x.src===V.src)&&(!V.type||x.type===V.type)&&(!words.length||words.every(w=>(x.title+" "+x.note+" "+x.grp+" "+x.type+" "+x.src+" "+x.guess).toLowerCase().includes(w))));
  const nw=x=>NEW.indexOf(x.id);
  its.sort((a,b)=>V.sort==="az"?a.title.localeCompare(b.title):V.sort==="on"?b.on-a.on||a.title.localeCompare(b.title):(nw(b)>=0)-(nw(a)>=0)||nw(b)-nw(a)||String(b.at).localeCompare(String(a.at))||b.pick-a.pick||a.title.localeCompare(b.title));
  lastIds=its.map(x=>x.id);const shown=its.slice(0,V.n),sel=all.filter(x=>SEL.has(x.id));
  const every=(k,c)=>sel.length&&sel.every(x=>x[k].includes(c)),having=(k,l)=>l.filter(([c])=>every(k,c)).map(([c])=>c);
  const O=(a,cur,ph)=>`<option value="">${ph}</option>`+a.map(t=>`<option${t===cur?" selected":""}>${esc(t)}</option>`).join("");
  return `<div class="mg-top"><div><h2>Manage resources</h2><p class="muted">Only you can see this page. Turn the switch on to show something to visitors, off to hide it.</p></div><a class="btn" href="#library">See it as a visitor</a></div>
  <div class="card mg-add"><label for="mgadd"><b>Add new ones</b> <span class="muted">Paste a link or type a name. Put each one on its own line.</span></label>
    <textarea id="mgadd" rows="2" placeholder="https://...">${esc(addText)}</textarea>
    <div class="btns"><button type="button" class="btn mg-b" data-add="0">Add, keep hidden</button><button type="button" class="btn alt mg-b" data-add="1">Add and show on the site</button>${/^(std|strat|grp):/.test(V.view)?`<span class="muted">New ones go in ${esc(viewName(V.view))}.</span>`:""}</div></div>
  <div class="mg-cols"><nav class="mg-side${V.side?" open":""}" aria-label="Sort"><button type="button" class="mg-sideb" data-side="1" aria-expanded="${V.side}">Showing: ${esc(viewName(V.view))}</button><div class="mg-in">
    ${Object.keys(VIEWS).map(v=>s(v,VIEWS[v][0],v==="on"||v==="off")).join("")}
    <h3>Ohio standards</h3>${D.comp.map(c=>s("area:"+c.code,c.code+". "+c.name)+(V.view==="area:"+c.code||openStd===c.code?`<div class="mg-sub">${D.std.filter(x=>x.code[0]===c.code).map(x=>s("std:"+x.code,x.code+" "+x.text,1)).join("")}</div>`:"")).join("")}
    <h3>Strategies</h3>${D.strat.map(x=>s("strat:"+x.code,x.name,1)).join("")}
    <h3>My groups</h3>${gs.map(g=>s("grp:"+g,g,1)).join("")||'<p class="muted">None yet.</p>'}
    <button type="button" class="mg-v mg-newg" data-newg="1">New group</button>${V.view.startsWith("grp:")?`<button type="button" class="mg-v mg-newg" data-reng="1">Rename this group</button>`:""}
  </div></nav>
  <div class="mg-list"><h3 class="mg-h">${esc(viewName(V.view))}</h3>${viewDesc(V.view)?`<p class="muted mg-vd">${esc(viewDesc(V.view))}</p>`:""}
    <div class="filters"><input type="search" id="mgq" placeholder="Search everything" aria-label="Search everything" value="${esc(V.q)}"><select data-mf="src" aria-label="Where it is">${O(srcs,V.src,"Anywhere")}</select><select data-mf="type" aria-label="Type">${O(types,V.type,"All types")}</select><select data-mf="sort" aria-label="Order"><option value="new"${V.sort==="new"?" selected":""}>Newest first</option><option value="az"${V.sort==="az"?" selected":""}>A to Z</option><option value="on"${V.sort==="on"?" selected":""}>On the site first</option></select></div>
    <div class="mg-bulk${sel.length?" act":""}"><label class="ck"><input type="checkbox" data-all1="1"${its.length&&its.every(x=>SEL.has(x.id))?" checked":""}${its.length?"":" disabled"}>Select all ${its.length}</label>
    ${sel.length?`<b>${sel.length} selected</b><button type="button" class="chip" data-bk="on">Show on site</button><button type="button" class="chip" data-bk="off">Hide</button>${ms('data-bm="std"',"Standards",stdOpts(),having("std",stdOpts()))}${ms('data-bm="strat"',"Strategies",optsFor("strat"),having("strat",optsFor("strat")))}${ms('data-bm="aud"',"Who it's for",optsFor("aud"),having("aud",optsFor("aud")))}<select data-bg="1" aria-label="Put in a group"><option value="">Put in a group</option>${gs.map(g=>`<option value="g:${esc(g)}">${esc(g)}</option>`).join("")}<option value="none">No group</option></select><button type="button" class="chip" data-bk="del">Delete</button><button type="button" class="chip" data-bk="clear">Clear</button>`:""}</div>
    ${shown.map(row).join("")||'<div class="empty">Nothing here. Try Everything, or clear the search.</div>'}
    ${its.length>shown.length?`<p><button type="button" class="btn mg-b" data-more="1">Show more (${its.length-shown.length} left)</button></p>`:""}</div></div>`;
}
window.managePage=managePage;
/* the Manage button sits by Edit page on devices where the PIN was typed */
window.manageBar=()=>{const k=tbKey()==="manage";document.body.classList.toggle("mg",k);const b=$("#mgb");if(b)b.hidden=!(ST.canEdit&&!ST.hosted&&!ST.needPin());if(k&&window.PageEditor&&PageEditor.isOn())PageEditor.setOn(false)};

/* ---------- adding ---------- */
const typeGuess=(u,t)=>/canva|presentation|\.pptx?/i.test(u)?"Slides":/youtu|vimeo/i.test(u)?"Video":/teacherspay/i.test(u)?(/social stor/i.test(t)?"Social story":/game|bingo/i.test(t)?"Game":/lesson/i.test(t)?"Lesson":"Printable"):/forms\.gle|\/forms\//i.test(u)?"Form":/docs\.google|\.pdf|dropbox/i.test(u)?"Printable":u?"Website":"Resource";
const nice=u=>{try{const a=new URL(u);let p=decodeURIComponent(a.pathname.split("/").filter(x=>x&&!/^(edit|view|d|preview|index\.html?)$/i.test(x)).pop()||"").replace(/\.\w{2,5}$/,"").replace(/-\d{5,}$/,"").replace(/[-_+]+/g," ").trim();return /^[\w ]*[a-z]{3}/i.test(p)&&!/^\S{18,}$/.test(p)&&p!=="watch"?p:a.hostname.replace(/^www\./,"")}catch(e){return u}};
const norm=u=>String(u||"").toLowerCase().replace(/^https?:\/\/(www\.)?/,"").replace(/[?#].*$/,m=>/[?&]v=|[?&]id=/.test(m)?m:"").replace(/\/$/,"");
function add(on){
  const ta=$("#mgadd"),lines=ta.value.split("\n").map(s=>s.trim()).filter(Boolean);if(!lines.length){ta.focus();return}
  const have={};everything().forEach(x=>{if(x.url)have[norm(x.url)]=x});let made=[],dup=[];const now=new Date().toISOString();
  const [vk,vc]=[V.view.split(":")[0],V.view.slice(V.view.indexOf(":")+1)];
  lines.forEach((l,i)=>{const m=l.match(/https?:\/\/\S+|\bwww\.\S+/i);let u=m?m[0]:"";if(u&&!/^http/i.test(u))u="https://"+u;const t=(m?l.replace(m[0],""):l).replace(/^[\s\-:|]+|[\s\-:|]+$/g,"")||nice(u);
    if(u&&have[norm(u)]){dup.push(have[norm(u)]);return}
    const id="lib-n"+Date.now().toString(36)+i,r={id,on,title:t,type:typeGuess(u,t),url:u,note:"",kind:"res",std:vk==="std"?[vc]:[],strat:vk==="strat"?[vc]:[],ef:[],aud:["teacher"],grp:vk==="grp"?vc:"",src:srcOf(u),cost:"",mine:"",guess:"",pick:false,at:now};
    LIB[id]=r;queue(id,r);made.push(id);if(u)have[norm(u)]={id,title:t}});
  NEW=NEW.concat(made);addText="";V.q="";V.src=V.type="";V.sort="new";
  if(!made.length&&dup.length){V.view="all";V.q=dup[0].title}else if(!/^(std|strat|grp):/.test(V.view))V.view="all";
  libCache();route();
  toast((made.length?`Added ${made.length}${on?" and showing on the site":", hidden for now"}.`:"")+(dup.length?` ${dup.length===1?`"${dup[0].title}" is`:dup.length+" are"} already in your list.`:""),made.length?()=>remove(made):null);
  if(made.length===1)openBox(made[0]);
}

/* ---------- taps ---------- */
const here=()=>tbKey()==="manage";
const names=n=>n===1?"1 thing":n+" things";
function show(ids,on){const p=everything().filter(x=>ids.includes(x.id)&&priv(x.url)).length;
  change(ids,()=>({on}),on?`${names(ids.length)} now on the site.${p?` ${p===1?"One has":p+" have"} a private Dropbox link, so visitors won't get a link. If it came from TPT, use its TPT page.`:""}`:`${names(ids.length)} hidden from the site.`)}
function drop(ids,t){
  if(t==="on"||t==="off")return show(ids,t==="on");const i=t.indexOf(":"),k=t.slice(0,i),c=t.slice(i+1);
  if(k==="grp")change(ids,()=>({grp:c}),`Put ${names(ids.length)} in ${c}.`);
  else change(ids,x=>x[k].includes(c)?null:{[k]:x[k].filter(y=>y!=="*").concat(c)},`Tagged ${names(ids.length)}: ${k==="std"?c:get("strat",c).name}.`);
}
function askName(title,val,done){
  const d=document.createElement("dialog");d.className="tb-pin";d.innerHTML=`<form><h3>${esc(title)}</h3><input type="text" aria-label="${esc(title)}" style="letter-spacing:0;font-size:18px"><p></p><button type="submit">Done</button> <button type="button">Cancel</button></form>`;
  const i=d.querySelector("input");i.value=val||"";d.querySelector("[type=button]").onclick=()=>d.close();d.onclose=()=>d.remove();d.querySelector("form").onsubmit=e=>{e.preventDefault();const v=i.value.trim();d.close();if(v)done(v)};document.body.appendChild(d);d.showModal();i.focus();i.select();
}
document.addEventListener("click",async e=>{
  if(!here())return;const t=e.target.closest("[data-pin],[data-again],[data-v],[data-side],[data-newg],[data-reng],[data-add],[data-sw],[data-det],[data-bk],[data-more]");
  if(!t){document.querySelectorAll(".mg-ms[open]").forEach(d=>{if(!d.contains(e.target))d.open=false});return}
  const d=t.dataset;
  if(d.pin){if(await ST.askPin())route()}
  else if(d.again){err="";route()}
  else if(d.v){V.view=d.v;V.n=60;V.side=false;const k=d.v.split(":");openStd=k[0]==="std"?k[1][0]:"";SEL.clear();route()}
  else if(d.side){V.side=!V.side;route()}
  else if(d.newg)askName("New group","",v=>{const ids=[...SEL];madeGroups.push(v);if(ids.length)drop(ids,"grp:"+v);else{V.view="grp:"+v;route();toast("Group made. Drag things onto it, or add new ones here.")}});
  else if(d.reng){const o=V.view.slice(4);askName("Rename this group",o,v=>{madeGroups=madeGroups.map(g=>g===o?v:g);V.view="grp:"+v;change(everything().filter(x=>x.grp===o).map(x=>x.id),()=>({grp:v}));route()})}
  else if(d.add)add(d.add==="1");
  else if(d.sw){show([d.sw],t.getAttribute("aria-checked")!=="true");const b=document.querySelector(`[data-sw="${CSS.escape(d.sw)}"]`);if(b)b.focus({preventScroll:true})}
  else if(d.det)openBox(d.det);
  else if(d.more){V.n+=60;route()}
  else if(d.bk){const ids=[...SEL];if(d.bk==="on"||d.bk==="off")show(ids,d.bk==="on");else if(d.bk==="del")remove(ids);else{SEL.clear();route()}}
});
document.addEventListener("change",e=>{
  if(!here())return;const t=e.target,d=t.dataset;
  if(d.pick){t.checked?SEL.add(d.pick):SEL.delete(d.pick);route()}
  else if(d.all1){lastIds.forEach(i=>t.checked?SEL.add(i):SEL.delete(i));route()}
  else if(d.mf){V[d.mf]=t.value;V.n=60;route()}
  else if(d.bg){const v=t.value;if(v==="none")change([...SEL],()=>({grp:""}),"Taken out of the group.");else if(v)drop([...SEL],"grp:"+v.slice(2))}
  else{const m=t.closest("[data-bm]");if(m){const k=m.dataset.bm,c=t.value,on=t.checked,st=t.closest("div").scrollTop;change([...SEL],x=>({[k]:on?(c==="*"?["*"]:x[k].filter(y=>y!=="*"&&y!==c).concat(c)):x[k].filter(y=>y!==c)}),on?"Tag added.":"Tag removed.");const n=document.querySelector(`[data-bm="${k}"]`);if(n){n.open=true;n.querySelector("div").scrollTop=st}}}
});
let qT;document.addEventListener("input",e=>{if(!here())return;if(e.target.id==="mgadd"){addText=e.target.value;return}if(e.target.id!=="mgq")return;V.q=e.target.value;V.n=60;clearTimeout(qT);qT=setTimeout(()=>{route();const i=$("#mgq");if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}},250)});

/* tap words to change them right there; tap off or Esc saves */
document.addEventListener("focusin",e=>{const t=e.target;if(!here()||!t.dataset||!t.dataset.ed||t.isContentEditable)return;t.dataset.was=t.classList.contains("none")?"":t.textContent;if(t.classList.contains("none")){t.textContent="";t.classList.remove("none")}t.contentEditable="plaintext-only";if(!t.isContentEditable)t.contentEditable="true";t.focus()});
document.addEventListener("focusout",e=>{const t=e.target;if(!here()||!t.dataset||!t.dataset.ed)return;const v=t.innerText.trim(),id=t.closest("[data-row]").dataset.row,f=t.dataset.ed;t.contentEditable="false";
  if(v===t.dataset.was||f==="title"&&!v){t.textContent=t.dataset.was||(f==="note"?"Add a short description":"");t.classList.toggle("none",f==="note"&&!t.dataset.was);return}
  const go=()=>change([id],()=>({[f]:v}));setTimeout(go,0)});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&e.target.dataset&&e.target.dataset.ed)e.target.blur()});

/* drag by the dots onto a standard, strategy or group */
let g=null;
document.addEventListener("pointerdown",e=>{const h=e.target.closest(".mg-grab");if(!h||!here()||e.button)return;e.preventDefault();const id=h.closest("[data-row]").dataset.row,ids=SEL.has(id)?[...SEL]:[id];
  g={ids,h,x:e.clientX,y:e.clientY,el:null,to:null};h.setPointerCapture(e.pointerId)});
document.addEventListener("pointermove",e=>{if(!g)return;if(!g.el){if(Math.hypot(e.clientX-g.x,e.clientY-g.y)<5)return;g.el=document.createElement("div");g.el.className="mg-ghost";g.el.textContent=g.ids.length>1?g.ids.length+" things":g.h.parentElement.querySelector(".mg-t").textContent;document.body.appendChild(g.el);document.body.classList.add("mg-drag")}
  g.el.style.transform=`translate(${e.clientX+12}px,${e.clientY+8}px)`;const o=document.elementFromPoint(e.clientX,e.clientY),t=o&&o.closest("[data-drop]");if(t!==g.to){if(g.to)g.to.classList.remove("over");g.to=t;if(t)t.classList.add("over")}
  const area=o&&o.closest('[data-v^="area:"]');if(area&&area.dataset.v.slice(5)!==openStd){clearTimeout(g.w);const c=area.dataset.v.slice(5);g.w=setTimeout(()=>{if(!g)return;openStd=c;const s=$(".mg-in").scrollTop;openSub(area,c);$(".mg-in").scrollTop=s},350)}
  const sc=$(".mg-in");if(sc){const r=sc.getBoundingClientRect();if(e.clientX>r.left&&e.clientX<r.right){if(e.clientY>r.bottom-40)sc.scrollTop+=10;else if(e.clientY<r.top+40)sc.scrollTop-=10}}});
function openSub(btn,c){document.querySelectorAll(".mg-sub").forEach(n=>n.remove());const s=document.createElement("div");s.className="mg-sub";s.innerHTML=D.std.filter(x=>x.code[0]===c).map(x=>`<button type="button" class="mg-v" data-v="std:${x.code}" data-drop="std:${x.code}"><span>${esc(x.code+" "+x.text)}</span></button>`).join("");btn.after(s)}
const end=ok=>{if(!g)return;const x=g;g=null;clearTimeout(x.w);if(x.el)x.el.remove();document.body.classList.remove("mg-drag");if(x.to)x.to.classList.remove("over");if(ok&&x.el&&x.to)drop(x.ids,x.to.dataset.drop)};
document.addEventListener("pointerup",()=>end(true));document.addEventListener("pointercancel",()=>end(false));
})();
