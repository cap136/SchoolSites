/* =====================================================================
   TEACHER TODAY and CLASS TODAY
   Two tabs on Teacher Dash.
   - Teacher Today (#teacher): your plan for one day: reminders, staff and
     student changes, home notes and data, who's where on the schedule.
   - Class Today (#class): the board display for the class: date, weather,
     special, lunch, picture schedule, who's here, class jobs, what's new.
   Choose what each one shows in Settings → Teacher Today and Class Today.

   Saved on this device only (never published): everything typed on these
   two tabs, your team's names and who's-where assignments.
   Published with your settings: the sections you chose, repeating
   reminders, class jobs, specials, lunch and the weather town.
   Uses helpers from index.html (CFG, STU, store, esc, uid, TDPics…).
   ===================================================================== */
(function () {
"use strict";

/* ---------- Sections ---------- */
const TT={
 plan:{n:"Today's plan & reminders",e:"📋",d:"Meetings, IEPs, duties, deadlines and repeating reminders."},
 assign:{n:"Schedule & staff",e:"🗓️",d:"Who's where for each part of the day. Flags blocks that need coverage.",wide:true},
 staff:{n:"Staff changes",e:"🧑‍🏫",d:"Who's out, subs, late, leaving early."},
 kids:{n:"Student changes",e:"🧒",d:"Absent, late, early pickup, pull-outs, related services."},
 notes:{n:"Home notes & data",e:"✉️",d:"Home notes left to write, data to take, students to check in with."},
 jot:{n:"Notes for today",e:"🟨",d:"A sticky note just for this day (sub notes, things to remember)."}
};
const CT={
 date:{n:"Date & weather",e:"☀️",d:"Today is…, the date, the weather and what to wear."},
 special:{n:"Special & lunch",e:"🎨",d:"Today's special and lunch, with pictures."},
 schedule:{n:"Picture schedule + now/next",e:"🗓️",d:"Now, next and the whole day as pictures.",wide:true},
 here:{n:"Who's here",e:"👋",d:"Students tap themselves in. Absent students show as home.",wide:true},
 jobs:{n:"Class jobs",e:"⭐",d:"Today's helpers. Rotate, shuffle or pick."},
 news:{n:"Something new today",e:"📣",d:"Visitors, changes to the day, birthdays and celebrations."}
};
const PK={meeting:["🤝","Meeting"],iep:["🎯","IEP / ETR"],duty:["🦺","Duty"],deadline:["⏰","Due today"],call:["📞","Call or email"],reminder:["📌","Reminder"]};
const SK={absent:["🚫","Out today"],sub:["🔁","Sub coming"],late:["⏰","In late"],early:["🚪","Leaving early"],out:["📍","Out of the room for a while"],other:["📝","Other"]};
const KK={absent:["🏠","Absent"],late:["⏰","Late"],early:["🚗","Early pickup"],pull:["🚪","Pull-out"],service:["🧩","Related service"],other:["📝","Other"]};
const DK={data:["📊","Take data"],probe:["🧪","Probe"],check:["💬","Check in"],bip:["🧭","BIP data"]};
const WX={sun:["☀️","Sunny"],part:["⛅","Partly cloudy"],cloud:["☁️","Cloudy"],rain:["🌧️","Rainy"],storm:["⛈️","Stormy"],snow:["❄️","Snowy"],wind:["🌬️","Windy"],fog:["🌫️","Foggy"]};
const NEWS_QUICK=[["👋","We have a visitor today"],["🎤","Assembly today"],["🚒","Fire drill today"],["🧑‍🏫","A substitute teacher is here today"],["🚌","Field trip today"],["🎂","Happy birthday!"],["📸","Picture day"],["🏠","Indoor recess today"],["🕐","Early dismissal today"],["🎉","Celebration today"]];
const WDL=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];

/* ---------- Settings (published) ---------- */
const TDEF={tt:Object.keys(TT),ttOff:[],ct:Object.keys(CT),ctOff:[],ctTitle:"",hereShow:"both",rotate:"manual",
 jobs:[{name:"Line leader",pic:"🚶"},{name:"Door holder",pic:"🚪"},{name:"Lights",pic:"💡"},{name:"Calendar helper",pic:"📅"},{name:"Weather reporter",pic:"🌦️"},{name:"Lunch helper",pic:"🍎"}],
 specials:{},lunch:{},city:"",units:"F",recur:[]};
function TC(){
 const c=Object.assign({},JSON.parse(JSON.stringify(TDEF)),JSON.parse(JSON.stringify(CFG.today||{})));
 const fix=(a,defs)=>{a=(a||[]).filter(k=>defs[k]);Object.keys(defs).forEach(k=>{if(!a.includes(k))a.push(k)});return a};
 c.tt=fix(c.tt,TT);c.ct=fix(c.ct,CT);c.ttOff=c.ttOff||[];c.ctOff=c.ctOff||[];c.jobs=c.jobs||[];c.recur=c.recur||[];c.specials=c.specials||{};c.lunch=c.lunch||{};
 return c;
}
function saveTC(c){const s=store.get("cfg",{});s.today=c;store.set("cfg",s);CFG.today=c;changed()}

/* ---------- One day (this device only) ---------- */
const kDate=k=>{const [y,m,d]=k.split("-").map(Number);return new Date(y,m-1,d)};
function schoolDay(k,n){const d=kDate(k);do{d.setDate(d.getDate()+n)}while(d.getDay()===0||d.getDay()===6);return dkey(d)}
const DAY0=()=>({plan:[],staff:[],kids:[],data:[],assign:{},jot:"",recurDone:[],ct:{here:{},jobs:null,news:[],lunch:null,special:null,wx:""}});
function dayGet(k){const z=DAY0(),d=store.get("tday:"+k,null);if(!d)return z;return Object.assign(z,d,{ct:Object.assign(z.ct,d.ct||{})})}
function dayEdit(k,f){const d=dayGet(k);f(d);store.set("tday:"+k,d);return d}
const staffList=()=>store.get("staff",[]);
const opts=(M,sel)=>Object.entries(M).map(([k,[e,n]])=>`<option value="${k}" ${k===sel?"selected":""}>${e} ${esc(n)}</option>`).join("");
const pic=(p,alt)=>window.TDPics?TDPics.html(p||"",  "tdpic",alt||""):esc(p||"");
const stuByName=n=>STU.find(s=>s.name.trim().toLowerCase()===String(n||"").trim().toLowerCase());
const initials=n=>String(n||"?").trim().split(/\s+/).map(w=>w[0]).join("").slice(0,2).toUpperCase();

/* =====================================================================
   TEACHER TODAY
   ===================================================================== */
let ttDay=null,asEdit=false;
function teacherView(){
 if(!ttDay)ttDay=dkey();
 const C=TC(),on=C.tt.filter(k=>!C.ttOff.includes(k)),isT=ttDay===dkey();
 V().innerHTML=`<div class="sect tt">
 <div class="hello"><div><h2>🧑‍🏫 Teacher Today</h2><p style="margin:0;font-weight:800">${esc(dnice(ttDay))}${isT?" · today":""}</p></div>
  <div class="row noprint" style="margin:0"><button class="btn gh sm" data-tday="-1" aria-label="Previous school day">◀</button><button class="btn gh sm" data-tday="0">Today</button><button class="btn gh sm" data-tday="1" aria-label="Next school day">▶</button><input type="date" id="ttDate" value="${ttDay}" aria-label="Pick a day" style="width:auto;min-height:36px"><button class="btn gh sm" id="ttPrint">🖨️ Print</button><a class="btn gh sm" href="#setup" data-tcust>⚙️ Customize</a></div></div>
 <div class="tt-sum" id="ttSum"></div>
 <div class="home">${on.map(k=>`<div class="${TT[k].wide?"wide":""}" id="tt-${k}"></div>`).join("")||`<div class="card empty wide">Every section is off. Turn them on in Settings → Teacher Today and Class Today.</div>`}</div></div>`;
 document.querySelectorAll("[data-tday]").forEach(b=>b.onclick=()=>{const n=+b.dataset.tday;ttDay=n?schoolDay(ttDay,n):dkey();asEdit=false;teacherView()});
 $("#ttDate").onchange=e=>{if(e.target.value){ttDay=e.target.value;asEdit=false;teacherView()}};
 $("#ttPrint").onclick=()=>window.print();
 on.forEach(k=>TTD[k]());ttSum();
}
function ttRedraw(...ks){ks.forEach(k=>{if($("#tt-"+k))TTD[k]()});ttSum()}
function box(k,inner,extra){const el=$("#tt-"+k);if(!el)return null;el.innerHTML=`<div class="card" style="height:100%"><div class="row" style="margin:0 0 8px;justify-content:space-between"><h3 style="margin:0">${TT[k].e} ${TT[k].n}</h3>${extra||""}</div>${inner}</div>`;return el}
function ttSum(){
 const el=$("#ttSum");if(!el)return;const D=dayGet(ttDay),C=TC(),wd=kDate(ttDay).getDay(),N=store.get("notes",{});
 const rec=C.recur.filter(r=>(r.days||[]).includes(wd));
 const left=D.plan.filter(x=>!x.done).length+rec.filter(r=>!D.recurDone.includes(r.id)).length;
 const sOut=D.staff.filter(c=>c.kind==="absent"),kOut=D.kids.filter(c=>c.kind==="absent");
 const notes=STU.filter(s=>N[s.id+"|"+ttDay]).length,need=coverageNeeds(D).length,data=D.data.filter(x=>!x.done).length;
 el.innerHTML=[`📋 ${left} to do`,sOut.length?`🚫 Staff out: ${sOut.map(c=>esc(c.who)).join(", ")}`:"🧑‍🏫 Whole team in",kOut.length?`🏠 Students out: ${kOut.map(c=>esc(c.who)).join(", ")}`:"🧒 No absences yet",need?`⚠️ ${need} block${need>1?"s need":" needs"} coverage`:"",STU.length?`✉️ ${notes} of ${STU.length} home notes`:"",data?`📊 ${data} data to take`:""].filter(Boolean).map(t=>`<span class="chip">${t}</span>`).join("");
}
const TTD={
 plan(){
  const D=dayGet(ttDay),C=TC(),wd=kDate(ttDay).getDay();
  const rec=C.recur.filter(r=>(r.days||[]).includes(wd)).map(r=>({...r,rec:true,done:D.recurDone.includes(r.id)}));
  const L=[...rec,...D.plan].sort((a,b)=>(toMin(a.time)??9999)-(toMin(b.time)??9999));
  const nx=schoolDay(ttDay,1);
  const el=box("plan",`<ul class="todo">${L.map(x=>`<li class="${x.done?"ok":""}"><input type="checkbox" data-pdone="${x.rec?"r:":""}${x.id}" ${x.done?"checked":""} aria-label="Done"><span>${x.time?`<b class="tt-t">${esc(nice(x.time))}</b> `:""}${(PK[x.kind]||PK.reminder)[0]} ${esc(x.text)}${x.rec?` <small class="tag">repeats</small>`:""}</span>${x.rec?"":`<button class="x" data-pdel="${x.id}" aria-label="Remove">✕</button>`}</li>`).join("")||`<li class="note">Nothing planned yet.</li>`}</ul>
   <form class="tt-form noprint" id="planF"><input type="time" id="planT" aria-label="Time (optional)"><select id="planK" aria-label="Kind">${opts(PK,"reminder")}</select><input type="text" id="planX" placeholder="IEP for J.R., room 12" aria-label="What" class="span2"><button class="btn alt">Add</button></form>
   <div class="row noprint">${D.plan.some(x=>!x.done)?`<button class="btn gh sm" id="planMove">➡️ Move unfinished to ${esc(kDate(nx).toLocaleDateString(undefined,{weekday:"long"}))}</button>`:""}<a class="btn gh sm" href="#setup" data-tcust>🔁 Repeating reminders</a></div>`);
  el.querySelector("#planF").onsubmit=e=>{e.preventDefault();const t=$("#planX").value.trim();if(!t)return;dayEdit(ttDay,d=>d.plan.push({id:uid(),time:$("#planT").value,kind:$("#planK").value,text:t,done:false}));ttRedraw("plan");$("#planX")?.focus()};
  el.onclick=e=>{const b=e.target.closest("[data-pdone],[data-pdel],#planMove");if(!b)return;
   if(b.dataset.pdone){const id=b.dataset.pdone;dayEdit(ttDay,d=>{if(id.startsWith("r:")){const r=id.slice(2);d.recurDone=b.checked?[...new Set([...d.recurDone,r])]:d.recurDone.filter(x=>x!==r)}else{const x=d.plan.find(v=>v.id===id);if(x)x.done=b.checked}})}
   else if(b.dataset.pdel)dayEdit(ttDay,d=>d.plan=d.plan.filter(v=>v.id!==b.dataset.pdel));
   else{const mv=dayGet(ttDay).plan.filter(x=>!x.done);dayEdit(nx,d=>mv.forEach(x=>d.plan.push({...x,id:uid()})));dayEdit(ttDay,d=>d.plan=d.plan.filter(x=>x.done))}
   ttRedraw("plan")};
 },
 staff(){
  const D=dayGet(ttDay),S=staffList();
  const el=box("staff",`${D.staff.map(c=>`<div class="res"><span><b>${(SK[c.kind]||SK.other)[0]} ${esc(c.who)}</b> · ${esc((SK[c.kind]||SK.other)[1])}${c.time?" · "+esc(nice(c.time)):""}${c.cover?` · covered by <b>${esc(c.cover)}</b>`:""}${c.note?`<small>${esc(c.note)}</small>`:""}</span><span class="row noprint" style="margin:0"><button class="btn gh sm" data-stell="${c.id}" title="Add it to Class Today">📣 Tell the class</button><button class="x" data-sdel="${c.id}" aria-label="Remove">✕</button></span></div>`).join("")||`<p class="note" style="margin:0">No staff changes.</p>`}
   <form class="tt-form noprint" id="stF"><input type="text" id="stW" list="ttStaffL" placeholder="Who" aria-label="Who"><select id="stK" aria-label="What">${opts(SK,"absent")}</select><input type="time" id="stT" aria-label="Time (optional)"><input type="text" id="stC" list="ttStaffL" placeholder="Covered by (optional)" aria-label="Covered by"><input type="text" id="stN" placeholder="Note (optional)" aria-label="Note" class="span2"><button class="btn alt">Add</button></form>
   <datalist id="ttStaffL">${S.map(s=>`<option value="${esc(s.name)}">`).join("")}</datalist>
   <details class="noprint tt-team"${S.length?"":" open"}><summary>👥 My team (${S.length})</summary>
    ${S.map(s=>`<div class="res"><span><b>${esc(s.name)}</b>${s.role?`<small>${esc(s.role)}</small>`:""}</span><button class="x" data-tmx="${s.id}" aria-label="Remove ${esc(s.name)}">✕</button></div>`).join("")||`<p class="note">Add the adults in your room. They become the columns of Schedule & staff.</p>`}
    <form class="tt-form" id="tmF"><input type="text" id="tmN" placeholder="Name (Ms. K)" aria-label="Name"><input type="text" id="tmR" placeholder="Role (RBT, para, SLP)" aria-label="Role"><button class="btn gh sm">+ Add</button></form>
    <p class="note">Your team's names stay on this device only.</p></details>`);
  el.querySelector("#stF").onsubmit=e=>{e.preventDefault();const w=$("#stW").value.trim();if(!w)return;dayEdit(ttDay,d=>d.staff.push({id:uid(),who:w,kind:$("#stK").value,time:$("#stT").value,cover:$("#stC").value.trim(),note:$("#stN").value.trim()}));ttRedraw("staff","assign")};
  el.querySelector("#tmF").onsubmit=e=>{e.preventDefault();const n=$("#tmN").value.trim();if(!n)return;const L=staffList();L.push({id:uid(),name:n,role:$("#tmR").value.trim()});store.set("staff",L);ttRedraw("staff","assign");$("#tt-staff details").open=true;$("#tmN").focus()};
  el.onclick=e=>{const b=e.target.closest("[data-sdel],[data-tmx],[data-stell]");if(!b)return;
   if(b.dataset.sdel){dayEdit(ttDay,d=>d.staff=d.staff.filter(v=>v.id!==b.dataset.sdel));ttRedraw("staff","assign")}
   else if(b.dataset.tmx){store.set("staff",staffList().filter(s=>s.id!==b.dataset.tmx));ttRedraw("staff","assign");$("#tt-staff details").open=true}
   else{const c=dayGet(ttDay).staff.find(v=>v.id===b.dataset.stell);if(!c)return;const tx={absent:`${c.who} is away today.`,sub:`${c.who} has a substitute today.`,late:`${c.who} will be here later.`,early:`${c.who} leaves early today.`,out:`${c.who} will be out of the room for a while.`}[c.kind]||`${c.who}: ${c.note||""}`;
    dayEdit(ttDay,d=>d.ct.news.push({id:uid(),pic:(SK[c.kind]||SK.other)[0]==="🚫"?"🏠":(SK[c.kind]||SK.other)[0],text:tx+(c.cover?` ${c.cover} is helping.`:"")}));b.textContent="✅ On Class Today";b.disabled=true}};
 },
 kids(){
  const D=dayGet(ttDay);
  const el=box("kids",`${D.kids.map(c=>`<div class="res"><span><b>${(KK[c.kind]||KK.other)[0]} ${esc(c.who)}</b> · ${esc((KK[c.kind]||KK.other)[1])}${c.time?" · "+esc(nice(c.time)):""}${c.note?`<small>${esc(c.note)}</small>`:""}</span><button class="x noprint" data-kdel="${c.id}" aria-label="Remove">✕</button></div>`).join("")||`<p class="note" style="margin:0">No student changes.</p>`}
   <form class="tt-form noprint" id="kdF"><input type="text" id="kdW" list="ttStuL" placeholder="Student" aria-label="Student"><select id="kdK" aria-label="What">${opts(KK,"absent")}</select><input type="time" id="kdT" aria-label="Time (optional)"><input type="text" id="kdN" placeholder="Note (OT with Mrs. P, back at 10)" aria-label="Note" class="span2"><button class="btn alt">Add</button></form>
   <datalist id="ttStuL">${STU.map(s=>`<option value="${esc(s.name)}">`).join("")}</datalist>
   <p class="note noprint">Absent students show as home on Class Today.</p>`);
  el.querySelector("#kdF").onsubmit=e=>{e.preventDefault();const w=$("#kdW").value.trim();if(!w)return;const s=stuByName(w);dayEdit(ttDay,d=>d.kids.push({id:uid(),who:w,sid:s?s.id:"",kind:$("#kdK").value,time:$("#kdT").value,note:$("#kdN").value.trim()}));ttRedraw("kids")};
  el.onclick=e=>{const b=e.target.closest("[data-kdel]");if(!b)return;dayEdit(ttDay,d=>d.kids=d.kids.filter(v=>v.id!==b.dataset.kdel));ttRedraw("kids")};
 },
 notes(){
  const D=dayGet(ttDay),N=store.get("notes",{});const done=STU.filter(s=>N[s.id+"|"+ttDay]);
  const el=box("notes",`<h4 class="tt-h4">Home notes</h4>${STU.length?`<p class="note" style="margin:0 0 6px">${done.length} of ${STU.length} written${done.length<STU.length?`. Still to write: ${STU.filter(s=>!N[s.id+"|"+ttDay]).map(s=>esc(s.name)).join(", ")}`:" 🎉"}</p><div class="chips noprint">${STU.map(s=>`<a class="chip" href="#notes" data-hnstu="${s.id}" style="text-decoration:none;color:inherit" aria-pressed="${!!N[s.id+"|"+ttDay]}">${N[s.id+"|"+ttDay]?"✓ ":""}${esc(s.name)}</a>`).join("")}</div>`:`<p class="note" style="margin:0">Add students on the Students tab.</p>`}
   <h4 class="tt-h4">Data and check-ins</h4>
   <ul class="todo">${D.data.map(x=>`<li class="${x.done?"ok":""}"><input type="checkbox" data-ddone="${x.id}" ${x.done?"checked":""} aria-label="Done"><span>${(DK[x.kind]||DK.data)[0]} ${x.who?`<b>${esc(x.who)}</b>: `:""}${esc(x.what)}</span><button class="x noprint" data-ddel="${x.id}" aria-label="Remove">✕</button></li>`).join("")||`<li class="note">Nothing to take yet.</li>`}</ul>
   <form class="tt-form noprint" id="daF"><input type="text" id="daW" list="ttStuL2" placeholder="Student" aria-label="Student"><select id="daK" aria-label="Kind">${opts(DK,"data")}</select><input type="text" id="daX" placeholder="Frequency of hand-raising, AM" aria-label="What" class="span2"><button class="btn alt">Add</button></form>
   <datalist id="ttStuL2">${STU.map(s=>`<option value="${esc(s.name)}">`).join("")}</datalist>
   <div class="row noprint"><button class="btn gh sm" id="daCopy">📋 Copy last school day's list</button></div><p class="note toast" id="daMsg"></p>`);
  el.querySelector("#daF").onsubmit=e=>{e.preventDefault();const t=$("#daX").value.trim();if(!t)return;dayEdit(ttDay,d=>d.data.push({id:uid(),who:$("#daW").value.trim(),kind:$("#daK").value,what:t,done:false}));ttRedraw("notes")};
  el.onclick=e=>{const b=e.target.closest("[data-ddone],[data-ddel],[data-hnstu],#daCopy");if(!b)return;
   if(b.dataset.hnstu){curStu=b.dataset.hnstu;store.set("cur",curStu);hnDay=ttDay;return}
   if(b.dataset.ddone)dayEdit(ttDay,d=>{const x=d.data.find(v=>v.id===b.dataset.ddone);if(x)x.done=b.checked});
   else if(b.dataset.ddel)dayEdit(ttDay,d=>d.data=d.data.filter(v=>v.id!==b.dataset.ddel));
   else{let k=ttDay,src=null;for(let i=0;i<20&&!src;i++){k=schoolDay(k,-1);const d=dayGet(k);if(d.data.length)src=d}
    if(!src){$("#daMsg").textContent="No data list in the last few weeks.";return}
    dayEdit(ttDay,d=>src.data.forEach(x=>{if(!d.data.some(y=>y.who===x.who&&y.what===x.what))d.data.push({...x,id:uid(),done:false})}))}
   ttRedraw("notes")};
 },
 assign(){
  const S=staffList(),B=CFG.schedule.filter(b=>b.what),D=dayGet(ttDay),def=store.get("assign",{}),isT=ttDay===dkey(),n=hm(new Date());
  const out=outMap(D);
  const val=(b,s)=>{const o=D.assign[b.what];if(o&&s.id in o)return {v:o[s.id],ov:true};return {v:(def[b.what]||{})[s.id]||"",ov:false}};
  const ed=asEdit&&S.length&&B.length;
  let inner;
  if(!S.length)inner=`<p class="note" style="margin:0">Add your team under Staff changes → 👥 My team. Then fill in who's where for each part of the day.</p>`;
  else if(!B.length)inner=`<p class="note" style="margin:0">Add your schedule on the <a href="#today">Today</a> tab first.</p>`;
  else inner=`<div class="tt-wrap"><table class="tt-tbl"><thead><tr><th>Time</th>${S.map(s=>{const o=out.get(s.name.toLowerCase());return `<th class="${o?"out":""}">${o?"🚫 ":""}${esc(s.name)}${s.role?`<small>${esc(s.role)}</small>`:""}${o?`<small>${o.cover?"Covered by "+esc(o.cover):"Out today"}</small>`:""}</th>`}).join("")}</tr></thead><tbody>
   ${B.map((b,bi)=>{const a=toMin(b.start),z=toMin(b.end);const now=isT&&a!=null&&z!=null&&n>=a&&n<z;
    return `<tr class="${now?"now":""}"><td><b>${esc(b.what)}</b><small>${esc(nice(b.start))}${b.end?"–"+esc(nice(b.end)):""}</small></td>${S.map(s=>{const {v,ov}=val(b,s),o=out.get(s.name.toLowerCase());
     if(ed)return `<td><input type="text" data-as="${bi}:${s.id}" value="${esc(v)}" list="ttAsL" aria-label="${esc(s.name)} during ${esc(b.what)}"></td>`;
     return `<td>${v?(o?`<span class="tt-warn">⚠️ ${esc(v)}</span><small>${o.cover?"→ "+esc(o.cover):"Needs coverage"}</small>`:esc(v)):`<span class="note">·</span>`}${ov&&v!==((def[b.what]||{})[s.id]||"")?` <span class="tt-ov" title="Changed for this day only">•</span>`:""}</td>`}).join("")}</tr>`}).join("")}
   </tbody></table></div>
   <datalist id="ttAsL">${["Small group","1:1","Lunch duty","Recess duty","Break","Planning","Push-in","Floater","Data","Bus duty",...STU.map(s=>"1:1 with "+s.name),...STU.map(s=>"With "+s.name)].map(x=>`<option value="${esc(x)}">`).join("")}</datalist>
   ${ed?`<div class="row noprint"><label style="margin:0"><span>Save these for</span><select id="asScope" style="width:auto"><option value="day">This day only</option><option value="all">Every day (my usual)</option></select></label><button class="btn" id="asSave">Save</button><button class="btn gh" id="asCancel">Cancel</button><button class="btn gh sm" id="asClear">Back to my usual for this day</button></div>`:`<p class="note noprint">• means changed for this day only. ⚠️ means that person is out.</p>`}`;
  const el=box("assign",inner,S.length&&B.length&&!ed?`<button class="btn gh sm noprint" id="asEdit">✏️ Edit</button>`:"");
  if(!el)return;
  el.querySelector("#asEdit")?.addEventListener("click",()=>{asEdit=true;ttRedraw("assign")});
  el.querySelector("#asCancel")?.addEventListener("click",()=>{asEdit=false;ttRedraw("assign")});
  el.querySelector("#asClear")?.addEventListener("click",()=>{dayEdit(ttDay,d=>d.assign={});asEdit=false;ttRedraw("assign")});
  el.querySelector("#asSave")?.addEventListener("click",()=>{const all=$("#asScope").value==="all";const df=store.get("assign",{});
   dayEdit(ttDay,d=>{el.querySelectorAll("[data-as]").forEach(i=>{const [bi,sid]=i.dataset.as.split(":");const w=B[+bi].what,v=i.value.trim(),usual=(df[w]||{})[sid]||"";
    if(all){df[w]=df[w]||{};if(v)df[w][sid]=v;else delete df[w][sid];if(d.assign[w])delete d.assign[w][sid]}
    else{d.assign[w]=d.assign[w]||{};if(v===usual)delete d.assign[w][sid];else d.assign[w][sid]=v}})});
   store.set("assign",df);asEdit=false;ttRedraw("assign")});
 },
 jot(){
  const D=dayGet(ttDay);
  const el=box("jot",`<div class="sticky" style="background:#fff3b0;border-radius:12px;padding:10px;color:#1d1626"><textarea id="jotX" aria-label="Notes for this day" placeholder="Sub notes, who to call back, what to prep for tomorrow…">${esc(D.jot)}</textarea></div>`);
  el.querySelector("#jotX").oninput=e=>dayEdit(ttDay,d=>d.jot=e.target.value);
 }
};
function outMap(D){const m=new Map();D.staff.filter(c=>c.kind==="absent").forEach(c=>m.set(c.who.trim().toLowerCase(),c));return m}
function coverageNeeds(D){const out=outMap(D),def=store.get("assign",{}),R=[];
 staffList().forEach(s=>{const o=out.get(s.name.toLowerCase());if(!o||o.cover)return;CFG.schedule.forEach(b=>{const ov=D.assign[b.what];const v=ov&&s.id in ov?ov[s.id]:(def[b.what]||{})[s.id];if(v)R.push(b.what)})});return [...new Set(R)]}

/* =====================================================================
   CLASS TODAY
   ===================================================================== */
let ctEdit=false;
function classView(){
 const C=TC(),on=C.ct.filter(k=>!C.ctOff.includes(k));rollJobs();
 V().innerHTML=`<div class="ct" id="ctRoot"><div class="ct-bar noprint"><h2 style="margin:0">📺 Class Today</h2><span style="flex:1"></span>
  <button class="btn alt sm" id="ctPresent">${document.fullscreenElement?"✕ Stop presenting":"⛶ Present"}</button><button class="btn ${ctEdit?"":"gh"} sm" id="ctEdit" aria-pressed="${ctEdit}">✏️ ${ctEdit?"Done editing":"Edit today"}</button><a class="btn gh sm" href="#setup" data-tcust>⚙️ Customize</a></div>
  ${ctEdit?`<p class="note noprint" style="margin:-4px 0 12px">Editing today only. Change the weather, special, lunch, jobs and news, and add student pictures. Your usual specials, lunch and jobs are in Settings.</p>`:""}
  <div class="ct-grid">${on.map(k=>`<section class="${CT[k].wide?"wide":""}" id="ct-${k}"></section>`).join("")||`<div class="card empty wide">Every section is off. Turn them on in Settings.</div>`}</div></div>`;
 $("#ctEdit").onclick=()=>{ctEdit=!ctEdit;classView()};
 $("#ctPresent").onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else{const r=$("#ctRoot");(r.requestFullscreen||r.webkitRequestFullscreen||function(){}).call(r)}};
 on.forEach(k=>CTD[k]());
}
document.addEventListener("fullscreenchange",()=>{const r=$("#ctRoot");if(!r)return;r.classList.toggle("presenting",document.fullscreenElement===r);const b=$("#ctPresent");if(b)b.textContent=document.fullscreenElement?"✕ Stop presenting":"⛶ Present"});
const ctBox=(k,inner)=>{const el=$("#ct-"+k);if(el)el.innerHTML=`<div class="ct-card"><h3>${CT[k].e} ${CT[k].n}</h3>${inner}</div>`;return el};
const ctKey=()=>dkey();

/* ----- weather ----- */
let wxBusy=false;
function wxCode(c){return c===0?"sun":c<=2?"part":c===3?"cloud":c<=48?"fog":c<=67||(c>=80&&c<=82)?"rain":c<=77||c===85||c===86?"snow":c>=95?"storm":"cloud"}
function wearFor(hi,k,u){const f=u==="C"?hi*9/5+32:hi;let w=f<40?"Coat, hat and gloves 🧤":f<55?"Wear a jacket 🧥":f<70?"Long sleeves 👕":"T-shirt weather 😎";if(k==="rain"||k==="storm")w+=" · umbrella ☂️";if(k==="snow")w+=" · boots 🥾";return w}
function wxNow(D,C){
 if(D.ct.wx&&WX[D.ct.wx])return {e:WX[D.ct.wx][0],t:WX[D.ct.wx][1]};
 if(!C.city)return null;
 const key=ctKey()+"|"+C.city+"|"+C.units,c=store.get("wx",null);
 if(c&&c.key===key&&Date.now()-c.at<36e5)return c.v;
 fetchWx(C,key);return c&&c.key===key?c.v:null;
}
async function fetchWx(C,key){
 if(wxBusy)return;wxBusy=true;
 try{const g=await (await fetch("https://geocoding-api.open-meteo.com/v1/search?count=1&name="+encodeURIComponent(C.city.split(",")[0].trim()))).json();const p=(g.results||[])[0];if(!p)throw 0;
  const w=await (await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${p.latitude}&longitude=${p.longitude}&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1&temperature_unit=${C.units==="C"?"celsius":"fahrenheit"}`)).json();
  const k=wxCode(w.current.weather_code),hi=Math.round(w.daily.temperature_2m_max[0]),lo=Math.round(w.daily.temperature_2m_min[0]),now=Math.round(w.current.temperature_2m);
  store.set("wx",{key,at:Date.now(),v:{e:WX[k][0],t:WX[k][1],temp:`${now}° now · high ${hi}°, low ${lo}°`,wear:wearFor(hi,k,C.units)}});
 }catch(e){store.set("wx",{key,at:Date.now()-30e5,v:null})}
 wxBusy=false;if($("#ct-date"))CTD.date();
}

const CTD={
 date(){
  const d=new Date(),C=TC(),D=dayGet(ctKey()),hr=d.getHours();const w=wxNow(D,C);
  const title=C.ctTitle||`Good ${hr<12?"morning":hr<17?"afternoon":"evening"}${CFG.room?", "+CFG.room:""}!`;
  const el=$("#ct-date");if(!el)return;
  el.innerHTML=`<div class="ct-card"><p class="ct-hi">${esc(title)}</p><div class="ct-today">Today is <b>${WDL[d.getDay()]}</b></div><div class="ct-full">${esc(d.toLocaleDateString(undefined,{month:"long",day:"numeric",year:"numeric"}))}</div>
   <div class="ct-wx">${w?`<span class="ct-wxp" aria-hidden="true">${w.e}</span><span><b>${esc(w.t)}</b>${w.temp?`<small>${esc(w.temp)}</small>`:""}${w.wear?`<small>${esc(w.wear)}</small>`:""}</span>`:`<span class="note" style="margin:0">${C.city?"Checking the weather…":"Tap ✏️ Edit today to pick the weather, or add your town in Settings."}</span>`}</div>
   ${ctEdit?`<div class="chips noprint" style="margin-top:10px">${Object.entries(WX).map(([k,[e,n]])=>`<button class="chip" data-wx="${k}" aria-pressed="${D.ct.wx===k}">${e} ${n}</button>`).join("")}<button class="chip" data-wx="" aria-pressed="${!D.ct.wx}">🔄 ${C.city?"Automatic":"None"}</button></div>`:""}</div>`;
  el.onclick=e=>{const b=e.target.closest("[data-wx]");if(!b)return;dayEdit(ctKey(),x=>x.ct.wx=b.dataset.wx);CTD.date()};
 },
 special(){
  const C=TC(),D=dayGet(ctKey()),wd=new Date().getDay();
  const sp=D.ct.special||C.specials[wd]||null,lu=D.ct.lunch||C.lunch[wd]||null;
  const one=(lbl,x,none,k)=>`<div class="ct-big"><small>${lbl}</small>${x&&x.name?`${pic(x.pic||"⭐",x.name)}<b>${esc(x.name)}</b>`:`<span class="tdpic tdpic-emoji" style="opacity:.4">—</span><b style="font-size:20px">${none}</b>`}
   ${ctEdit?`<div class="row noprint" style="justify-content:center"><button class="picbtn ${x&&x.pic?"has":""}" data-ctpic="${k}" aria-label="Picture">${x&&x.pic?pic(x.pic):"+ pic"}</button><input type="text" data-ctname="${k}" value="${esc(x&&x.name||"")}" placeholder="${k==="special"?"Art":"Pizza"}" aria-label="${lbl} today" style="width:140px"></div>${D.ct[k]?`<button class="btn gh sm noprint" data-ctreset="${k}">Back to usual</button>`:""}`:""}</div>`;
  const el=ctBox("special",`<div class="ct-two">${one("Special",sp,"No special today","special")}${one("Lunch",lu,"No lunch set","lunch")}</div>`);if(!el)return;
  const put=(k,f)=>{dayEdit(ctKey(),x=>{const cur=x.ct[k]||Object.assign({},(k==="special"?C.specials:C.lunch)[wd]||{});f(cur);x.ct[k]=cur});CTD.special()};
  el.onchange=e=>{const i=e.target.closest("[data-ctname]");if(i)put(i.dataset.ctname,c=>c.name=i.value.trim())};
  el.onclick=e=>{const b=e.target.closest("[data-ctpic],[data-ctreset]");if(!b)return;
   if(b.dataset.ctreset){dayEdit(ctKey(),x=>x.ct[b.dataset.ctreset]=null);CTD.special();return}
   const k=b.dataset.ctpic,inp=el.querySelector(`[data-ctname="${k}"]`);TDPics.open({query:inp?inp.value:"",title:"Picture for "+(k==="special"?"today's special":"lunch"),onPick:p=>put(k,c=>{c.pic=p;if(inp)c.name=inp.value.trim()})})};
 },
 schedule(){
  const S=CFG.schedule.filter(b=>b.what),n=hm(new Date());const {now,next}=schedNow();
  const el=ctBox("schedule",S.length?`<div class="ct-nn">${now?`<div class="now">${pic(now.pic,now.what)}<span><small>Now</small><b>${esc(now.what)}</b><small>until ${esc(nice(now.end))}</small></span></div>`:`<div>${pic(next?"⏳":"🏠")}<span><small>Now</small><b>${next?"Getting ready":"All done for today"}</b></span></div>`}
   ${next?`<div>${pic(next.pic,next.what)}<span><small>Next</small><b>${esc(next.what)}</b><small>at ${esc(nice(next.start))}</small></span></div>`:`<div>${pic("🎒")}<span><small>Next</small><b>Home</b></span></div>`}</div>
   <div class="ct-strip">${S.map(b=>{const a=toMin(b.start),z=toMin(b.end);const c=a!=null&&z!=null?(n>=a&&n<z?"now":n>=z?"done":""):"";return `<div class="ct-step ${c}">${pic(b.pic,b.what)}<span>${esc(b.what)}</span><small>${esc(nice(b.start))}</small>${c==="done"?`<small>✓ done</small>`:""}</div>`}).join("")}</div>`
   :`<p class="note">Add your schedule on the <a href="#today">Today</a> tab.</p>`);
  const st=el&&el.querySelector(".ct-step.now");if(st){const s=st.parentElement;s.scrollLeft=st.offsetLeft-s.offsetLeft-s.clientWidth/2+st.clientWidth/2}
 },
 here(){
  const C=TC(),D=dayGet(ctKey());const home=new Set(D.kids.filter(c=>c.kind==="absent").map(c=>c.sid||(stuByName(c.who)||{}).id).filter(Boolean));
  const here=STU.filter(s=>!home.has(s.id)&&D.ct.here[s.id]==="here").length;
  const show=C.hereShow;
  const el=ctBox("here",STU.length?`<p class="ct-count"><b>${here}</b> of ${STU.length-home.size} friends are here${home.size?` · ${home.size} home today`:""}. Tap your picture when you come in!</p>
   <div class="ct-kids">${STU.map(s=>{const st=home.has(s.id)?"home":D.ct.here[s.id]==="here"?"here":"";return `<div class="ct-kidw"><button class="ct-kid ${st}" data-here="${s.id}" ${st==="home"?"disabled":""} aria-pressed="${st==="here"}">${show!=="names"?`<span class="face">${s.pic?pic(s.pic,s.name):esc(initials(s.name))}</span>`:""}${show!=="pics"?`<b>${esc(s.name)}</b>`:""}<small>${st==="home"?"🏠 home today":st==="here"?"✅ here":"tap me"}</small></button>${ctEdit?`<button class="btn gh sm noprint" data-kpic="${s.id}">🖼️ Picture</button>`:""}</div>`}).join("")}</div>
   ${ctEdit?`<div class="row noprint"><button class="btn gh sm" data-hereall="here">Mark everyone here</button><button class="btn gh sm" data-hereall="">Clear</button></div>`:""}`
   :`<p class="note">Add students on the <a href="#students">Students</a> tab. Use first names or initials.</p>`);if(!el)return;
  el.onclick=e=>{const b=e.target.closest("[data-here],[data-kpic],[data-hereall]");if(!b)return;
   if(b.dataset.kpic){const s=stuBy(b.dataset.kpic);TDPics.open({query:"",title:"Picture for "+s.name,onPick:p=>{s.pic=p;saveStu();CTD.here();CTD.jobs&&$("#ct-jobs")&&CTD.jobs()}});return}
   if(b.dataset.hereall!==undefined){dayEdit(ctKey(),x=>STU.forEach(s=>{if(b.dataset.hereall)x.ct.here[s.id]="here";else delete x.ct.here[s.id]}))}
   else dayEdit(ctKey(),x=>{if(x.ct.here[b.dataset.here]==="here")delete x.ct.here[b.dataset.here];else x.ct.here[b.dataset.here]="here"});
   CTD.here();if($("#ct-jobs"))CTD.jobs()};
 },
 jobs(){
  const C=TC(),D=dayGet(ctKey());const J=D.ct.jobs||{};const home=new Set(D.kids.filter(c=>c.kind==="absent").map(c=>c.sid||(stuByName(c.who)||{}).id).filter(Boolean));
  const el=ctBox("jobs",C.jobs.length?`<div class="ct-jobs">${C.jobs.map((j,i)=>{const s=stuBy(J[j.name]);const away=s&&home.has(s.id);return `<div class="ct-job">${pic(j.pic||"⭐",j.name)}<b>${esc(j.name)}</b>
   ${ctEdit?`<select data-job="${i}" aria-label="Who is ${esc(j.name)}" class="noprint"><option value="">—</option>${STU.map(x=>`<option value="${x.id}" ${s&&s.id===x.id?"selected":""}>${esc(x.name)}${home.has(x.id)?" (home)":""}</option>`).join("")}</select>`:`<span class="jw ${away?"away":""}">${s?`${s.pic?pic(s.pic,s.name):""}${esc(s.name)}`:"—"}</span>${away?`<small>🏠 home today: pick a helper</small>`:""}`}</div>`}).join("")}</div>
   ${ctEdit?`<div class="row noprint"><button class="btn gh sm" data-jr="rot">🔄 Rotate</button><button class="btn gh sm" data-jr="shuf">🎲 Shuffle</button><button class="btn gh sm" data-jr="fill">✨ Fill empty jobs</button><button class="btn gh sm" data-jr="clear">Clear</button></div>`:""}`
   :`<p class="note">Add class jobs in Settings → Teacher Today and Class Today.</p>`);if(!el)return;
  const save=M=>{dayEdit(ctKey(),x=>x.ct.jobs=M);store.set("ctJobs",M);CTD.jobs()};
  el.onchange=e=>{const s=e.target.closest("[data-job]");if(!s)return;const M={...(dayGet(ctKey()).ct.jobs||{})};M[C.jobs[+s.dataset.job].name]=s.value;save(M)};
  el.onclick=e=>{const b=e.target.closest("[data-jr]");if(!b)return;const M={...(dayGet(ctKey()).ct.jobs||{})};const pres=STU.filter(s=>!home.has(s.id)).map(s=>s.id);
   if(b.dataset.jr==="rot")save(rotate(M,C));
   else if(b.dataset.jr==="clear")save({});
   else if(b.dataset.jr==="shuf"){const p=[...pres].sort(()=>Math.random()-.5);const N={};C.jobs.forEach((j,i)=>{if(p[i])N[j.name]=p[i]});save(N)}
   else{const used=new Set(Object.values(M));const free=pres.filter(id=>!used.has(id));C.jobs.forEach(j=>{if(!M[j.name]||home.has(M[j.name])){const id=free.shift();if(id)M[j.name]=id}});save(M)}};
 },
 news(){
  const D=dayGet(ctKey()),L=D.ct.news;
  const el=ctBox("news",`${L.length?`<div class="ct-news">${L.map(x=>`<div class="ct-new">${ctEdit?`<button class="picbtn has noprint" data-npic="${x.id}" aria-label="Change picture">${pic(x.pic)}</button><input type="text" data-ntx="${x.id}" value="${esc(x.text)}" aria-label="News" style="flex:1"><button class="x noprint" data-ndel="${x.id}" aria-label="Remove">✕</button>`:`${pic(x.pic||"📣")}<span>${esc(x.text)}</span>`}</div>`).join("")}</div>`:`<div class="ct-new same">${pic("🙂")}<span>Nothing new today. Our day is the same as always.</span></div>`}
   ${ctEdit?`<div class="noprint"><p class="note">Tap to add:</p><div class="chips">${NEWS_QUICK.map(([e,t],i)=>`<button class="chip" data-nq="${i}">${e} ${esc(t)}</button>`).join("")}</div>
    <form class="row" id="nwF"><button type="button" class="picbtn" id="nwP" aria-label="Picture">+ pic</button><input type="text" id="nwX" placeholder="Our visitor is Officer Dan" aria-label="Something new" style="flex:1"><button class="btn alt">Add</button></form></div>`:""}`);if(!el)return;
  let np="";
  const add=(p,t)=>{dayEdit(ctKey(),x=>x.ct.news.push({id:uid(),pic:p||"📣",text:t}));CTD.news()};
  el.querySelector("#nwF")&&(el.querySelector("#nwF").onsubmit=e=>{e.preventDefault();const t=$("#nwX").value.trim();if(t)add(np,t)});
  el.onchange=e=>{const i=e.target.closest("[data-ntx]");if(i)dayEdit(ctKey(),x=>{const n=x.ct.news.find(v=>v.id===i.dataset.ntx);if(n)n.text=i.value})};
  el.onclick=e=>{const b=e.target.closest("[data-nq],[data-ndel],[data-npic],#nwP");if(!b)return;
   if(b.dataset.nq){const [p,t]=NEWS_QUICK[+b.dataset.nq];add(p,t)}
   else if(b.dataset.ndel){dayEdit(ctKey(),x=>x.ct.news=x.ct.news.filter(v=>v.id!==b.dataset.ndel));CTD.news()}
   else if(b.dataset.npic)TDPics.open({title:"Picture",onPick:p=>{dayEdit(ctKey(),x=>{const n=x.ct.news.find(v=>v.id===b.dataset.npic);if(n)n.pic=p});CTD.news()}});
   else TDPics.open({query:$("#nwX").value,title:"Picture for the news",onPick:p=>{np=p;b.innerHTML=p?pic(p):"+ pic";b.classList.toggle("has",!!p)}})};
 }
};
/* Each student moves to the next job holder's spot, in Students order. */
function rotate(M,C){const ids=STU.map(s=>s.id);if(!ids.length)return M;const N={};C.jobs.forEach(j=>{const i=ids.indexOf(M[j.name]);if(i>=0)N[j.name]=ids[(i+1)%ids.length]});return N}
/* A new day starts with the last jobs (rotated once if Settings says rotate each school day). */
function rollJobs(){const k=ctKey(),D=dayGet(k);if(D.ct.jobs)return;const C=TC();let M=store.get("ctJobs",{});
 if(C.rotate==="daily"&&store.get("ctJobsDay","")&&store.get("ctJobsDay","")!==k&&Object.keys(M).length)M=rotate(M,C);
 dayEdit(k,x=>x.ct.jobs=M);store.set("ctJobs",M);store.set("ctJobsDay",k)}

/* Keep Class Today fresh on the board. */
let lastDay=dkey();
setInterval(()=>{const h=(location.hash||"").slice(1);if(h!=="class")return;if(dkey()!==lastDay){lastDay=dkey();classView();return}["schedule","date"].forEach(k=>{if($("#ct-"+k)&&!document.activeElement?.closest("#ct-"+k))CTD[k]()})},30000);

/* =====================================================================
   SETTINGS CARD (Settings tab)
   ===================================================================== */
let TS=null;
function settingsCard(){
 const host=$("#pubCard");if(!host)return;TS=TC();
 host.insertAdjacentHTML("beforebegin",`<div class="card" id="todayCard" style="margin-top:16px"><h3>🧑‍🏫 Teacher Today and 📺 Class Today</h3>
  <p class="note" style="margin-top:0">Pick what each screen shows and in what order. ✓ shows a section; ▲ ▼ move it.</p>
  <div class="grid g2" style="margin-top:10px">
   <div class="ed-group" style="margin:0"><h3>Teacher Today shows</h3><ol class="clist" id="tsTT"></ol>
    <h3 style="margin-top:14px">Repeating reminders</h3><p class="note" style="margin-top:0">Show up on Teacher Today every week on the days you pick (duties, team meetings, data days).</p><div id="tsRec"></div><div class="row"><button class="btn gh sm" id="tsRecAdd">+ Add a reminder</button></div></div>
   <div class="ed-group" style="margin:0"><h3>Class Today shows</h3><ol class="clist" id="tsCT"></ol>
    <div class="grid" style="grid-template-columns:1fr 1fr;gap:8px;margin-top:10px"><label style="grid-column:1/-1"><span>Greeting (blank = "Good morning${CFG.room?", "+esc(CFG.room):""}!")</span><input type="text" id="tsTitle" value="${esc(TS.ctTitle)}" placeholder="Good morning, friends!"></label>
     <label><span>Who's here shows</span><select id="tsHere"><option value="both">Pictures and names</option><option value="pics">Pictures only</option><option value="names">Names only</option></select></label>
     <label><span>Class jobs change</span><select id="tsRot"><option value="manual">When I change them</option><option value="daily">Rotate each school day</option></select></label></div>
    <h3 style="margin-top:14px">Class jobs</h3><div id="tsJobs"></div><div class="row"><button class="btn gh sm" id="tsJobAdd">+ Add a job</button></div>
    <h3 style="margin-top:14px">Weather</h3><div class="row" style="margin-top:0"><input type="text" id="tsCity" value="${esc(TS.city)}" placeholder="Akron, Ohio" aria-label="Your town" style="flex:1;min-width:150px"><select id="tsUnits" style="width:auto" aria-label="Units"><option value="F">°F</option><option value="C">°C</option></select></div><p class="note">Leave blank to pick the weather by hand each day.</p></div>
  </div>
  <div class="ed-group"><h3>Usual specials and lunch</h3><p class="note" style="margin-top:0">Class Today shows these each week. Change one day on Class Today with ✏️ Edit today.</p><div id="tsWeek"></div></div>
  <div class="row"><button class="btn" id="tsSave">Save</button></div><p class="note toast" id="tsMsg"></p>
  <p class="note">These choices publish with your settings. Your team's names, who's-where, students and everything you type on Teacher Today and Class Today stay on this device only (Back up below moves them).</p></div>`);
 $("#tsHere").value=TS.hereShow;$("#tsRot").value=TS.rotate;$("#tsUnits").value=TS.units;
 drawOrder("tsTT",TT,"tt","ttOff");drawOrder("tsCT",CT,"ct","ctOff");drawRec();drawJobs();drawWeek();
 $("#tsRecAdd").onclick=()=>{readTS();TS.recur.push({id:uid(),days:[1,2,3,4,5],time:"",kind:"duty",text:""});drawRec()};
 $("#tsJobAdd").onclick=()=>{readTS();TS.jobs.push({name:"",pic:""});drawJobs()};
 $("#tsSave").onclick=()=>{readTS();TS.recur=TS.recur.filter(r=>r.text);TS.jobs=TS.jobs.filter(j=>j.name);const cityChanged=TS.city!==(TC().city)||TS.units!==TC().units;saveTC(TS);if(cityChanged)store.set("wx",null);TS=TC();drawRec();drawJobs();$("#tsMsg").textContent=GH.on()?"Saved. Publishing to every device…":"Saved on this computer. To keep it on every device, see Make your changes permanent below."};
 if(window.__tsScroll){window.__tsScroll=false;setTimeout(()=>$("#todayCard").scrollIntoView({behavior:"smooth"}),80)}
}
function drawOrder(id,defs,ok,offk){
 const el=$("#"+id);
 el.innerHTML=TS[ok].map((k,i)=>{const on=!TS[offk].includes(k);return `<li><button class="on" style="width:40px;min-height:36px;border:2px solid var(--line);border-radius:10px;background:${on?"var(--yel)":"var(--card)"};color:#1d1626;font-weight:900" data-tog="${k}" aria-pressed="${on}" aria-label="Show ${esc(defs[k].n)}">${on?"✓":""}</button><span class="ce">${defs[k].e}</span><span class="cn"><b style="${on?"":"opacity:.55"}">${esc(defs[k].n)}</b><small class="note" style="display:block;margin:0">${esc(defs[k].d)}</small></span><button class="btn gh sm" data-mv="${i}:-1" ${i?"":"disabled"} aria-label="Move up">▲</button><button class="btn gh sm" data-mv="${i}:1" ${i===TS[ok].length-1?"disabled":""} aria-label="Move down">▼</button></li>`}).join("");
 el.onclick=e=>{const b=e.target.closest("button");if(!b)return;readTS();
  if(b.dataset.tog){const k=b.dataset.tog;TS[offk]=TS[offk].includes(k)?TS[offk].filter(x=>x!==k):[...TS[offk],k]}
  else if(b.dataset.mv){const [i,d]=b.dataset.mv.split(":").map(Number);const A=TS[ok];[A[i],A[i+d]]=[A[i+d],A[i]]}
  drawOrder(id,defs,ok,offk)};
}
const DAYS=[[1,"M"],[2,"T"],[3,"W"],[4,"Th"],[5,"F"]];
function drawRec(){
 $("#tsRec").innerHTML=TS.recur.map((r,i)=>`<div class="ts-rec" data-ri="${i}"><div class="chips">${DAYS.map(([d,l])=>`<button type="button" class="chip" data-rd="${d}" aria-pressed="${(r.days||[]).includes(d)}">${l}</button>`).join("")}</div>
  <div class="row" style="margin-top:4px"><input type="time" class="rT" value="${esc(r.time||"")}" aria-label="Time" style="width:auto"><select class="rK" style="width:auto" aria-label="Kind">${opts(PK,r.kind)}</select><input type="text" class="rX" value="${esc(r.text)}" placeholder="Recess duty" aria-label="Reminder" style="flex:1;min-width:140px"><button class="x" data-rx="${i}" aria-label="Remove">✕</button></div></div>`).join("")||`<p class="note">No repeating reminders.</p>`;
 $("#tsRec").onclick=e=>{const b=e.target.closest("[data-rd],[data-rx]");if(!b)return;if(b.dataset.rx){readTS();TS.recur.splice(+b.dataset.rx,1);drawRec();return}b.setAttribute("aria-pressed",b.getAttribute("aria-pressed")!=="true")};
}
function drawJobs(){
 $("#tsJobs").innerHTML=TS.jobs.map((j,i)=>`<div class="ed-row" data-ji="${i}" style="grid-template-columns:60px 1fr 40px"><button type="button" class="picbtn ed-pic ${j.pic?"has":""}" data-pic="${esc(j.pic||"")}" aria-label="Picture">${j.pic?pic(j.pic):"+ pic"}</button><input type="text" class="jN" value="${esc(j.name)}" placeholder="Line leader" aria-label="Job"><button class="x" data-jx="${i}" aria-label="Remove">✕</button></div>`).join("")||`<p class="note">No jobs yet.</p>`;
 $("#tsJobs").onclick=e=>{const b=e.target.closest("[data-jx],.ed-pic");if(!b)return;if(b.dataset.jx){readTS();TS.jobs.splice(+b.dataset.jx,1);drawJobs();return}
  const n=b.closest(".ed-row").querySelector(".jN").value;TDPics.open({query:n,title:"Picture for "+(n||"this job"),onPick:p=>{b.dataset.pic=p||"";b.innerHTML=p?pic(p):"+ pic";b.classList.toggle("has",!!p)}})};
}
function drawWeek(){
 const cell=(m,d,k,ph)=>{const x=m[d]||{};return `<span class="row" style="margin:0;gap:4px;flex-wrap:nowrap"><button type="button" class="picbtn ${x.pic?"has":""}" data-wk="${k}:${d}" data-pic="${esc(x.pic||"")}" aria-label="Picture" style="width:48px;height:44px">${x.pic?pic(x.pic):"+"}</button><input type="text" class="wk-${k}" data-d="${d}" value="${esc(x.name||"")}" placeholder="${ph}" aria-label="${k} on ${WDL[d]}"></span>`};
 $("#tsWeek").innerHTML=`<div class="ts-week"><b></b><b>Special</b><b>Lunch</b>${DAYS.map(([d])=>`<b>${WDL[d]}</b>${cell(TS.specials,d,"special",["","Art","Music","Gym","Library","STEM"][d])}${cell(TS.lunch,d,"lunch","Pizza")}`).join("")}</div>`;
 $("#tsWeek").onclick=e=>{const b=e.target.closest("[data-wk]");if(!b)return;const inp=b.parentElement.querySelector("input");TDPics.open({query:inp.value,title:"Picture for "+(inp.value||"this day"),onPick:p=>{b.dataset.pic=p||"";b.innerHTML=p?pic(p):"+";b.classList.toggle("has",!!p)}})};
}
function readTS(){
 if(!$("#todayCard"))return;
 TS.ctTitle=$("#tsTitle").value.trim();TS.hereShow=$("#tsHere").value;TS.rotate=$("#tsRot").value;TS.city=$("#tsCity").value.trim();TS.units=$("#tsUnits").value;
 document.querySelectorAll("#tsRec .ts-rec").forEach(r=>{const x=TS.recur[+r.dataset.ri];if(!x)return;x.days=[...r.querySelectorAll("[data-rd][aria-pressed=true]")].map(b=>+b.dataset.rd);x.time=r.querySelector(".rT").value;x.kind=r.querySelector(".rK").value;x.text=r.querySelector(".rX").value.trim()});
 document.querySelectorAll("#tsJobs .ed-row").forEach(r=>{const x=TS.jobs[+r.dataset.ji];if(!x)return;x.name=r.querySelector(".jN").value.trim();x.pic=r.querySelector(".ed-pic").dataset.pic||""});
 ["special","lunch"].forEach(k=>{const M={};document.querySelectorAll("#tsWeek .wk-"+k).forEach(i=>{const d=+i.dataset.d,p=i.parentElement.querySelector("[data-wk]").dataset.pic||"",n=i.value.trim();if(n||p)M[d]={name:n,pic:p}});TS[k==="special"?"specials":"lunch"]=M});
}

/* ---------- Styles ---------- */
document.head.insertAdjacentHTML("beforeend",`<style>
.tt-sum{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 14px}
.tt-t{font-variant-numeric:tabular-nums;color:var(--mute)}
.tt-form{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:6px;margin-top:10px}
.tt-form .span2{grid-column:span 2}
.tt-form input,.tt-form select{min-height:40px}
.tt-h4{margin:12px 0 4px;font:900 13px Nunito,sans-serif;text-transform:uppercase;letter-spacing:.06em;color:var(--mute)}
.tt-h4:first-child{margin-top:0}
.tt-team{margin-top:12px;border-top:2px dashed var(--soft);padding-top:8px}.tt-team summary{cursor:pointer;font-weight:900;color:var(--pt,var(--plum))}
.tt-wrap{overflow-x:auto}
.tt-tbl{width:100%;border-collapse:collapse;font-weight:700}
.tt-tbl th,.tt-tbl td{border-bottom:2px dashed var(--soft);padding:6px 8px;text-align:left;vertical-align:top;min-width:130px}
.tt-tbl th:first-child,.tt-tbl td:first-child{min-width:150px;position:sticky;left:0;background:var(--card);z-index:1}
.tt-tbl tr.now td{background:var(--yel);color:#1d1626}
.tt-tbl th.out{color:var(--coral)}
.tt-tbl small{display:block;color:var(--mute);font-weight:800;font-size:12px}
.tt-tbl tr.now small{color:#1d1626}
.tt-tbl input{min-height:36px;padding:4px 6px;font-size:14px}
.tt-warn{color:var(--coral);font-weight:900}.tt-ov{color:var(--pt,var(--plum));font-weight:900}
.ts-rec{border:2px solid var(--soft);border-radius:12px;padding:8px;margin-top:6px}
.ts-week{display:grid;grid-template-columns:auto 1fr 1fr;gap:6px;align-items:center}
.ts-week input{min-height:40px}
@media(max-width:600px){.ts-week{grid-template-columns:1fr}.ts-week>b:nth-child(-n+3){display:none}}
.ct-bar{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:12px}
.ct-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
.ct-grid>.wide{grid-column:1/-1}
@media(max-width:800px){.ct-grid{grid-template-columns:1fr}}
.ct-card{background:var(--card);border:4px solid var(--line);border-radius:22px;padding:18px;height:100%}
.ct-card h3{font-size:24px;margin-bottom:10px}
.ct-hi{font:600 24px Fredoka,sans-serif;margin:0;color:var(--pt,var(--plum))}
.ct-today{font:700 clamp(34px,5vw,58px)/1.05 Fredoka,sans-serif}.ct-today b{color:var(--coral)}
.ct-full{font:600 24px Fredoka,sans-serif;color:var(--mute)}
.ct-wx{display:flex;gap:14px;align-items:center;margin-top:12px;background:var(--soft);border-radius:16px;padding:10px 14px}
.ct-wxp{font-size:64px;line-height:1}.ct-wx b{font:600 28px Fredoka,sans-serif;display:block}.ct-wx small{display:block;font-weight:800;font-size:17px}
.ct-two{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.ct-big{display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center;background:var(--soft);border-radius:16px;padding:12px}
.ct-big>.tdpic,.ct-big>img.tdpic{width:96px;height:96px;font-size:76px;object-fit:contain}
.ct-big small{font-weight:900;text-transform:uppercase;letter-spacing:.06em;color:var(--mute)}.ct-big b{font:600 28px Fredoka,sans-serif}
.ct-nn{display:grid;grid-template-columns:1.3fr 1fr;gap:12px}
@media(max-width:600px){.ct-nn,.ct-two{grid-template-columns:1fr}}
.ct-nn>div{display:flex;gap:14px;align-items:center;border:4px solid var(--line);border-radius:18px;padding:12px}
.ct-nn .now{background:var(--yel);color:#1d1626;border-color:#1d1626}
.ct-nn .tdpic{width:84px;height:84px;font-size:66px;object-fit:contain;flex:none}
.ct-nn small{display:block;font-weight:900;text-transform:uppercase;font-size:14px;letter-spacing:.05em}.ct-nn b{font:600 34px/1.1 Fredoka,sans-serif;display:block}
.ct-strip{display:flex;gap:10px;overflow-x:auto;padding:14px 4px 6px}
.ct-step{flex:0 0 120px;display:flex;flex-direction:column;align-items:center;text-align:center;border:3px solid var(--line);border-radius:14px;padding:8px;font-weight:900;font-size:15px;line-height:1.15;gap:2px}
.ct-step .tdpic{width:60px;height:60px;font-size:46px;object-fit:contain}.ct-step small{color:var(--mute);font-size:12px}
.ct-step.now{background:var(--yel);color:#1d1626;border-color:#1d1626;transform:scale(1.07)}.ct-step.now small{color:#1d1626}
.ct-step.done{opacity:.4}
.ct-count{margin:0 0 10px;font-weight:800;font-size:18px}.ct-count b{font:700 30px Fredoka,sans-serif;color:var(--pt,var(--plum))}
.ct-kids{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:10px}
.ct-kidw{display:flex;flex-direction:column;gap:4px}
.ct-kid{display:flex;flex-direction:column;align-items:center;gap:4px;border:3px dashed var(--mute);background:var(--card);border-radius:16px;padding:8px;font-weight:900;color:var(--ink);width:100%}
.ct-kid .face{width:64px;height:64px;border-radius:50%;display:grid;place-items:center;background:var(--soft);font:700 26px Fredoka,sans-serif;overflow:hidden}
.ct-kid .face .tdpic{width:64px;height:64px;font-size:46px;object-fit:cover}
.ct-kid.here{border-style:solid;border-color:#1d1626;background:#d4f5dd;color:#1d1626}
.ct-kid.home{opacity:.55;border-style:solid;cursor:default}.ct-kid small{font-size:12px}
.ct-jobs{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.ct-job{display:flex;flex-direction:column;align-items:center;text-align:center;gap:4px;border:3px solid var(--line);border-radius:16px;padding:10px}
.ct-job>.tdpic{width:56px;height:56px;font-size:44px;object-fit:contain}.ct-job>b{font:600 18px Fredoka,sans-serif}
.ct-job .jw{display:inline-flex;align-items:center;gap:6px;background:var(--yel);color:#1d1626;border:2px solid #1d1626;border-radius:99px;padding:2px 12px;font-weight:900}
.ct-job .jw .tdpic{width:26px;height:26px;font-size:20px;border-radius:50%;object-fit:cover}
.ct-job .jw.away{background:var(--soft);color:var(--ink);opacity:.7}.ct-job small{font-weight:800;color:var(--coral)}
.ct-news{display:grid;gap:10px}
.ct-new{display:flex;gap:14px;align-items:center;background:#fff3b0;color:#1d1626;border:3px solid #1d1626;border-radius:16px;padding:10px 14px;font:600 24px Fredoka,sans-serif}
.ct-new.same{background:#d4f5dd}
.ct-new .tdpic{width:60px;height:60px;font-size:46px;object-fit:contain;flex:none}
.ct-new input{font:600 18px Nunito,sans-serif;color:#1d1626;background:#fff}
.ct.presenting{background:var(--bg);padding:22px;overflow:auto;height:100vh}
.ct.presenting .ct-bar h2,.ct.presenting #ctEdit,.ct.presenting [data-tcust]{display:none}
.ct.presenting .ct-bar{position:fixed;right:14px;top:10px;z-index:5;margin:0;opacity:.35}.ct.presenting .ct-bar:hover{opacity:1}
@media print{.tt .noprint,.tt details,.tt .x{display:none!important}.tt .home{display:block}.tt .home>div{margin-bottom:12px;break-inside:avoid}}
</style>`);

/* ---------- Hook into Teacher Dash ---------- */
routes.teacher=teacherView;routes.class=classView;
document.addEventListener("click",e=>{if(e.target.closest("[data-tcust]"))window.__tsScroll=true});
window.TodayScreens={settings:settingsCard};
if(/^#(teacher|class)/.test(location.hash))go();
})();
