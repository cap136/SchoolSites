/* Edit tools for the Connect to ____ page. They only show while editing.
   Send back = takes a slide off the page and keeps it as a row in the Idea Log sheet (status Parked).
   Bring in  = puts an idea from the Idea Log on the page (status Used).
   What's on the page is kept with the rest of her edits: bank.items["cx-<slide>"] = {off, res} for the starting slides,
   and bank.items["idea-..."] for ideas she added. The Idea Log is only read or changed with the Editor PIN (Code.gs v3). */
const CIC={"Try this":"#8fd3bd","Say this":"#ffd37e","Keep in mind":"#a9c8ea","More ideas":"#f3c19b"};
const CISL={};                                  /* slides on the page right now, by key */
let cnPlaces=[];                                /* who the Ways to connect slides are about right now */
const ciX=pe=>items(bankOf())["cx-"+pe]||{};
const ciRes=x=>(x.idea?x.idea.res:ciX(x.pe).res)||[];
/* take out what was sent back, and add her own ideas in with their kind */
function ciSlides(id,sl){
  const out=sl.filter(x=>!ciX(x.pe).off),at=id==="ideas"?cnPlaces:[id];
  D.idea.filter(i=>at.includes(i.place)).sort((a,b)=>(a.at||0)-(b.at||0)).forEach(i=>{
    const g=id!=="ideas"?"More ideas":i.place==="who-self"&&i.g==="Say this"?"Ask yourself":CIC[i.g]?i.g:"Try this";
    const w=i.place.startsWith("who-")&&i.place!=="who-self"?BY[i.place]:null;
    const x={g:id==="props"?"p":g,c:CIC[i.g]&&id==="ideas"?CIC[i.g]:CIC["More ideas"],k:id==="props"?"More ideas":w&&cnPlaces.length>1?g+", for "+w.name:undefined,pe:i.id,y:i.id,idea:i,h:`<p class="cn-bigt">${i.g==="Say this"&&id==="ideas"?'"':""}${F(i,"text")}${i.g==="Say this"&&id==="ideas"?'"':""}</p>`};
    let j=-1;out.forEach((y,n)=>{if(y.g===x.g)j=n});
    if(j<0){const O=["Try this","Say this","Ask yourself","Your part","Keep in mind"],me=O.indexOf(x.g);j=me<0?out.length-1:out.reduce((m,y,n)=>O.indexOf(y.g)<me?n:m,-1)}
    out.splice(j+1,0,x)});
  out.forEach(x=>{CISL[x.pe]=x});return out;
}
const ciB=(a,t,x="")=>`<button type="button" class="tbx" data-tb="ci" data-ci="${a}"${x}>${t}</button>`;
const ciRow=x=>`<div class="ci-row">${ciB("back","Send back to Idea Log",` data-pe2="${esc(x.pe)}"`)}${ciB("res","Add a resource",` data-pe2="${esc(x.pe)}"`)}</div>`;
const ciBar=id=>`<div class="ci-bar" data-pe="v.ci-${id}">${ciB("new","Add an idea",` data-deck="${id}"`)}${ciB("list","Bring in from Idea Log",` data-deck="${id}"`)}</div>`;
const ciLinks=x=>ciRes(x).map((r,i)=>`${link(r.u)?`<a class="cn-r" href="${esc(link(r.u))}" target="_blank" rel="noopener">${esc(r.t)}</a>`:`<span class="cn-r">${esc(r.t)}</span>`}${ciB("resback","Send back",` data-pe2="${esc(x.pe)}" data-i="${i}" aria-label="Send ${esc(r.t)} back to the Idea Log"`)}`).join("");

/* ---------- where an idea can go ---------- */
const ciCap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const ciWhere=()=>[["Connecting to",D.age.map(a=>[a.id,ciCap(a.name)])],["When a kid is connecting to",[["kid-child","A child"],["kid-teen","A teen"],["kid-grown","A grown-up"]]],["How I know them",D.who.map(w=>[w.id,ciCap(w.name)])],["Other tabs",[["kinds","Kinds of connection"],["props","What makes it play"]]]];
const ciPlace=p=>{for(const [g,l] of ciWhere())for(const [v,n] of l)if(v===p)return g==="Other tabs"?n:(g==="How I know them"?"Ways to connect:":g)+" "+n.charAt(0).toLowerCase()+n.slice(1);return "Connect page"};
const ciSpot=(on,x)=>(on?"On the page: ":"Saved for later: ")+x;
const ciTxt=h=>{const d=document.createElement("div");d.innerHTML=h;return [...d.querySelectorAll("h3,p,li")].map(n=>n.textContent.trim()).filter(Boolean).join("\n")||d.textContent.trim()};

/* ---------- talking to the Idea Log ---------- */
const ciSay=m=>{const n=$("#note");if(n){n.textContent=m;clearTimeout(ciSay.t);ciSay.t=setTimeout(()=>{if(n.textContent===m)n.textContent=""},9000)}const b=ibox.querySelector(".tb-say");if(b)b.textContent=m};
async function ciPost(b){
  try{const j=await TB_STORE.post(b);if(j&&j.ok)return j;
    ciSay(j&&j.error==="Unknown action"?"The sheet's script needs its update before this works.":"That didn't save: "+((j&&j.error)||"something went wrong")+" Nothing was changed.");return null}
  catch(e){ciSay("Can't reach your Idea Log right now. Nothing was changed.");return null}
}
const ciEdit=fn=>PageEditor.change(s=>{s.bank=s.bank||{};s.bank.items=s.bank.items||{};fn(s.bank.items)});
/* notes are plain words she can read, and they can be read back in when the idea returns */
const ciNotes=(why,res)=>[why&&"Why it works: "+why,...(res||[]).map(r=>"Resource: "+r.t+(r.u?" | "+r.u:""))].filter(Boolean).join("\n");
function ciRead(n){const why=[],res=[];let w=false;String(n||"").split("\n").forEach(l=>{const r=/^Resource: (.*)$/.exec(l);if(r){const [t,u]=r[1].split(" | ");res.push({t:t.trim(),u:(u||"").trim()});w=false}else if(/^Why it works: /.test(l)){why.push(l.slice(14));w=true}else if(w)why.push(l)});return {why:why.join("\n").trim(),res}}

async function ciBack(pe,btn){
  const x=CISL[pe];if(!x)return;btn.disabled=true;btn.textContent="Sending...";
  let p;
  if(x.idea){const i=x.idea;p={id:i.log||"",title:i.text,type:i.g==="Try this"?"To try":"Idea",notes:ciNotes(i.why,i.res),source:"Thrive Bank, Connect page",spot:ciSpot(0,ciPlace(i.place)+" > "+i.g+" ["+i.place+"|"+i.g+"]"),status:"Parked",own:true}}
  else{const t=ciTxt(x.h),solo=x.g==="p"||/^(bond-|def)/.test(pe),w=BY["why-"+x.y],nm=(x.k||x.g).replace(/, for .*/,"");
    p={ref:pe,title:solo?nm:t.split("\n")[0],type:x.g==="Try this"?"To try":"Idea",notes:[solo||t.includes("\n")?t:"",w?ciNotes(w.text,ciRes(x)):"",...(w?w.src.map(k=>"Research: "+SRC[k].full+" "+SRC[k].url):[])].filter(Boolean).join("\n"),source:"Thrive Bank, Connect page",spot:ciSpot(0,(solo?(x.g==="p"?"What makes it play":"Kinds of connection"):ciPlace(pe.replace(/-(w\d+|s\d+|me|fit)$/,""))+" > "+x.g)+" ["+pe+"]"),status:"Parked"}}
  const j=await ciPost({action:"ideaSave",idea:p});
  if(!j){btn.disabled=false;btn.textContent="Send back to Idea Log";return}
  ciEdit(it=>{if(x.idea)delete it[x.idea.id];else it["cx-"+pe]=Object.assign({},it["cx-"+pe],{off:true})});
  ciSay("Sent back to your Idea Log as "+j.id+". Use Undo last or Bring in to put it back.");
}
async function ciResBack(pe,i){
  const x=CISL[pe],r=x&&ciRes(x)[i];if(!r)return;
  const j=await ciPost({action:"ideaSave",idea:{title:r.t,type:"Idea",notes:"Resource: "+r.t+(r.u?" | "+r.u:""),source:r.u||"Thrive Bank, Connect page",spot:ciSpot(0,"Resource for \""+ciTxt(x.h).split("\n")[0].slice(0,70)+"\" [res:"+pe+"]"),status:"Parked",id:r.log||""}});
  if(!j)return;ciSetRes(x,ciRes(x).filter((_,n)=>n!==i));ciSay("Sent back to your Idea Log as "+j.id+".");
}
const ciSetRes=(x,res)=>ciEdit(it=>{const k=x.idea?x.idea.id:"cx-"+x.pe;it[k]=Object.assign({},it[k],{res})});
const ciAdd=(o)=>{const id="idea-"+Date.now().toString(36)+Math.random().toString(36).slice(2,5);ciEdit(it=>{it[id]=Object.assign({isNew:true,list:"idea",at:Date.now(),res:[],why:""},o)});return id};

/* ---------- the floating box: one at a time, drag it by the top, shrink it ---------- */
const ibox=document.createElement("div");ibox.className="tb-box ci-box";ibox.hidden=true;ibox.setAttribute("role","dialog");document.body.appendChild(ibox);
let ipos=null,IM=null,ILIST=null,IQ="",IALL=false;
const ID0=()=>({place:"",g:"Try this",text:"",why:"",rt:"",ru:"",log:""});let IDR=ID0();
function iplace(){if(!ipos)ipos={x:innerWidth-ibox.offsetWidth-16,y:80};ipos.x=Math.max(8,Math.min(innerWidth-ibox.offsetWidth-8,ipos.x));ipos.y=Math.max(8,Math.min(innerHeight-60,ipos.y));const h=Math.min(ibox.offsetHeight,innerHeight*.78);if(ipos.y+h>innerHeight-8&&!ibox.classList.contains("small"))ipos.y=Math.max(8,innerHeight-h-8);ibox.style.left=ipos.x+"px";ibox.style.top=ipos.y+"px"}
function iopen(title,body,say){closeBox();PageEditor.deselect();ibox.setAttribute("aria-label",title);ibox.classList.remove("small");
  ibox.innerHTML=`<div class="tb-h"><span>${title}</span><button type="button" data-ix="small" aria-label="Shrink or open the box" title="Shrink">&#8211;</button><button type="button" data-ix="close" aria-label="Close" title="Close">&times;</button></div><div class="tb-b">${body}<div class="tb-say" role="status">${say||""}</div></div>`;ibox.hidden=false;iplace()}
const iclose=()=>{ibox.hidden=true;IM=null};
const iSel=v=>`<select data-if="place">${ciWhere().map(([g,l])=>`<optgroup label="${g}">${l.map(([c,n])=>`<option value="${c}"${c===v?" selected":""}>${esc(n)}</option>`).join("")}</optgroup>`).join("")}</select>`;
function inew(){IM={m:"new"};const d=IDR,other=d.place==="kinds"||d.place==="props";
  iopen("Add an idea",`<label>Where it goes${iSel(d.place)}</label>
  <label${other?" hidden":""}>Kind of idea<select data-if="g">${["Try this","Say this","Keep in mind"].map(g=>`<option${g===d.g?" selected":""}>${g}</option>`).join("")}</select></label>
  <label>The idea<textarea data-if="text" rows="3">${esc(d.text)}</textarea></label>
  <label>Why it works (optional, goes on the back)<textarea data-if="why" rows="2">${esc(d.why)}</textarea></label>
  <label>Resource name (optional)<input type="text" data-if="rt" value="${esc(d.rt)}"></label><label>Resource link (optional)<input type="url" data-if="ru" value="${esc(d.ru)}"></label>
  <button type="button" class="ci-go" data-ix="add">Add to the page</button>${d.log?"":`<button type="button" class="ci-alt" data-ix="later">Save to Idea Log for later</button>`}`,d.log?"This is from your Idea Log. Check the words first, because visitors will see them.":"")}
function ires(pe){const x=CISL[pe];if(!x)return;IM={m:"res",pe};iopen("Add a resource",`<p class="ci-for">For: ${esc(ciTxt(x.h).split("\n")[0])}</p><label>Resource name<input type="text" data-if="rt" value=""></label><label>Link (optional)<input type="url" data-if="ru" value=""></label>
  <button type="button" class="ci-go" data-ix="addres">Add to this slide</button><button type="button" class="ci-alt" data-ix="laterres">Save to Idea Log for later</button>`);IDR.rt=IDR.ru="";ibox.querySelector("input").focus()}
const onPage=r=>/^On the page:/.test(r.spot);
function ilistHTML(){
  const q=IQ.toLowerCase(),a=ILIST.filter(r=>(IALL||/Thrive Bank/i.test(r.projects+r.spot)||r.spot)&&(!q||(r.title+" "+r.notes+" "+r.tags+" "+r.id).toLowerCase().includes(q)));
  return a.length?a.map(r=>`<div class="ci-it"><b>${esc(r.title)}</b><div class="muted">${esc([r.id,r.spot?r.spot.replace(/ \[[^\]]*\]$/,""):r.type].filter(Boolean).join(" · "))}</div>${onPage(r)?"":`<button type="button" class="ci-alt" data-ix="bring" data-id="${esc(r.id)}">${r.spot?"Put it on the page":"Use this idea"}</button>`}</div>`).join(""):`<p class="muted">${IALL?"Nothing matches.":"Nothing saved for Thrive Bank yet. Pick Everything to see the rest of your Idea Log."}</p>`;
}
async function ilist(){IM={m:"list"};iopen("Bring in from Idea Log","<p>Getting your ideas...</p>");
  const j=await ciPost({action:"ideaList"});if(!IM||IM.m!=="list")return;if(!j){ibox.querySelector(".tb-b p").textContent="Your ideas didn't load.";return}
  ILIST=j.items;idraw()}
function idraw(){iopen("Bring in from Idea Log",`<input type="text" data-iq placeholder="Search your ideas" aria-label="Search your ideas" value="${esc(IQ)}"><div class="ci-tabs" role="group" aria-label="Which ideas">${[[0,"For Thrive Bank"],[1,"Everything"]].map(([v,n])=>`<button type="button" data-ix="all" data-v="${v}" aria-pressed="${IALL===!!v}">${n}</button>`).join("")}</div><div class="ci-list">${ilistHTML()}</div>`)}
async function ibring(id,btn){
  const r=ILIST.find(y=>y.id===id);if(!r)return;const m=/\[([^\]]+)\]$/.exec(r.spot||""),c=ciRead(r.notes);
  if(!m){IDR=Object.assign(ID0(),{place:ciHere(IM.deck),text:r.title,why:r.notes,log:r.id,ru:link(r.source)||"",rt:link(r.source)?r.title:""});inew();return}
  btn.disabled=true;const k=m[1],used={action:"ideaSave",idea:{id:r.id,status:"Used",spot:r.spot.replace(/^Saved for later:/,"On the page:")}};
  if(!(await ciPost(used))){btn.disabled=false;return}
  if(k.startsWith("res:")){const pe=k.slice(4),res=Object.assign(c.res[0]||{t:r.title,u:link(r.source)||""},{t:r.title,log:r.id});
    ciEdit(it=>{const kk=pe.startsWith("idea-")?pe:"cx-"+pe;if(pe.startsWith("idea-")&&!it[kk])return;it[kk]=Object.assign({},it[kk],{res:((it[kk]||{}).res||[]).concat(res)})})}
  else if(k.includes("|")){const [place,g]=k.split("|");ciAdd({place,g,text:r.title,why:c.why,res:c.res,log:r.id})}
  else ciEdit(it=>{const o=Object.assign({},it["cx-"+k]);delete o.off;if(Object.keys(o).length)it["cx-"+k]=o;else delete it["cx-"+k]});
  r.spot=used.idea.spot;if(IM&&IM.m==="list"){ibox.querySelector(".ci-list").innerHTML=ilistHTML();ciSay("It's on the page"+(k.startsWith("res:")||cnPlaces.some(p=>k.startsWith(p))||/^(prop|bond|def|kinds|props)/.test(k)?".":": "+r.spot.replace(/^On the page: /,"").replace(/ \[.*/,"")+"."))}
}
const ciHere=deck=>deck&&deck!=="ideas"?deck:cnPlaces[cnPlaces.length-1]||"age-child";
const ciUrl=()=>{const u=fixUrl(IDR.ru||"");return u};
ibox.addEventListener("input",e=>{const t=e.target;if(t.dataset.iq!==undefined){IQ=t.value;ibox.querySelector(".ci-list").innerHTML=ilistHTML();return}const f=t.dataset.if;if(f){IDR[f]=t.value;if(f==="place"){const o=t.value==="kinds"||t.value==="props";ibox.querySelector("[data-if=g]").parentElement.hidden=o}}});
ibox.addEventListener("click",async e=>{const b=e.target.closest("[data-ix]");if(!b)return;const a=b.dataset.ix,d=IDR,t=d.text.trim(),rs=d.rt.trim()||d.ru.trim()?[{t:d.rt.trim()||d.ru.trim(),u:ciUrl()}]:[];
  if(a==="close")iclose();
  else if(a==="small"){ibox.classList.toggle("small");iplace()}
  else if(a==="all"){IALL=b.dataset.v==="1";idraw()}
  else if(a==="bring")ibring(b.dataset.id,b);
  else if(a==="add"||a==="later"){if(!t){ciSay("Type the idea first.");return}b.disabled=true;const g=d.place==="kinds"||d.place==="props"?"More ideas":d.g;
    if(a==="add"){if(d.log&&!(await ciPost({action:"ideaSave",idea:{id:d.log,status:"Used",spot:ciSpot(1,ciPlace(d.place)+" > "+g+" ["+d.place+"|"+g+"]")}}))){b.disabled=false;return}
      ciAdd({place:d.place,g,text:t,why:d.why.trim(),res:rs,log:d.log});const p=ciPlace(d.place);IDR=Object.assign(ID0(),{place:d.place,g:d.g});inew();ciSay("Added under "+p+".")}
    else{const j=await ciPost({action:"ideaSave",idea:{title:t,type:g==="Try this"?"To try":"Idea",notes:ciNotes(d.why.trim(),rs),source:"Thrive Bank, Connect page",spot:ciSpot(0,ciPlace(d.place)+" > "+g+" ["+d.place+"|"+g+"]"),status:"Simple"}});if(!j){b.disabled=false;return}IDR=Object.assign(ID0(),{place:d.place,g:d.g});inew();ciSay("Saved to your Idea Log as "+j.id+".")}}
  else if(a==="addres"||a==="laterres"){const x=CISL[IM.pe];if(!rs.length){ciSay("Type a name or paste a link first.");return}b.disabled=true;
    if(a==="addres"){ciSetRes(x,ciRes(x).concat(rs));iclose();ciSay("Resource added to the back of that slide.")}
    else{const j=await ciPost({action:"ideaSave",idea:{title:rs[0].t,type:"Idea",notes:ciNotes("",rs),source:rs[0].u||"Thrive Bank, Connect page",spot:ciSpot(0,"Resource for \""+ciTxt(x.h).split("\n")[0].slice(0,70)+"\" [res:"+IM.pe+"]"),status:"Simple"}});if(!j){b.disabled=false;return}iclose();ciSay("Saved to your Idea Log as "+j.id+".")}}
});
{let d=null;ibox.addEventListener("pointerdown",e=>{const h=e.target.closest(".tb-h");if(!h||e.target.closest("button"))return;d={x:e.clientX-ipos.x,y:e.clientY-ipos.y};h.setPointerCapture(e.pointerId);e.preventDefault()});
 ibox.addEventListener("pointermove",e=>{if(d){ipos={x:e.clientX-d.x,y:e.clientY-d.y};iplace()}});["pointerup","pointercancel"].forEach(n=>ibox.addEventListener(n,()=>{d=null}))}
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!ibox.hidden)iclose()});
addEventListener("hashchange",iclose);addEventListener("resize",()=>{if(!ibox.hidden)iplace()});
document.addEventListener("click",e=>{
  if(e.target.closest(".pe-toggle")&&!ibox.hidden)iclose();
  const b=e.target.closest("[data-ci]");if(!b||!window.PageEditor||!PageEditor.isOn())return;const a=b.dataset.ci,pe=b.dataset.pe2;
  if(a==="back")ciBack(pe,b);else if(a==="res")ires(pe);else if(a==="resback")ciResBack(pe,+b.dataset.i);
  else if(a==="new"){const h=ciHere(b.dataset.deck);if(!IDR.text||IDR.log)IDR=Object.assign(ID0(),{place:h});inew()}
  else if(a==="list"){ilist();IM.deck=b.dataset.deck}
});
