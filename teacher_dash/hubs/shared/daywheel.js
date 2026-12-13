/* =====================================================================
   Day wheel and visual timeline, shared by Teacher Dash, Screens and
   the My Day student page.

   The day plan: how long the school day is (start and end time) and the
   activities in order, each with minutes. It is saved with your Teacher
   Dash settings (td:cfg -> dayPlan), so when Teacher Dash publishes your
   settings, every device (and every student device) gets the same day.
   With no plan yet, it starts from your Today schedule.

   TDDay.mount(el, {view:"day"|"left"|"timeline", edit:true|false, onSave})
   TDDay.edit(onSave)
   ===================================================================== */
(function(){
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const get=(k,d)=>{try{const v=localStorage.getItem("td:"+k);return v?JSON.parse(v):d}catch(e){return d}};
const set=(k,v)=>{try{localStorage.setItem("td:"+k,JSON.stringify(v));return true}catch(e){return false}};
const toMin=t=>{const m=/^(\d{1,2}):(\d{2})/.exec(t||"");return m?+m[1]*60+ +m[2]:null};
const toHM=m=>String(Math.floor(m/60)%24).padStart(2,"0")+":"+String(m%60).padStart(2,"0");
const nice=m=>{let h=Math.floor(m/60)%24;const ap=h>=12?"PM":"AM";h=h%12||12;return h+":"+String(m%60).padStart(2,"0")+" "+ap};
const dur=m=>{m=Math.round(m);const h=Math.floor(m/60),r=m%60;return h?(h+" hr"+(r?" "+r+" min":"")):r+" min"};
const pic=(p,cls)=>window.TDPics?TDPics.html(p||"⭐",cls||"tdpic"):(/^(https?:|data:)/.test(p||"")?`<img class="${cls||""}" src="${esc(p)}" alt="">`:`<span class="${cls||""}">${esc(p||"⭐")}</span>`);
const PALS={
 bright:["#5b8def","#f4a340","#46b07a","#e2607a","#9b6fd1","#3bb8c4","#e6c229","#7d8b99","#ef7d4f","#58a55c"],
 soft:["#a9c4f5","#f9cf9a","#a6dcbf","#f2b0bf","#cdb6ea","#a3dde3","#f2e19a","#c3cad1","#f7bda5","#b2d8b4"],
 rainbow:["#e53935","#fb8c00","#fdd835","#43a047","#1e88e5","#5e35b1","#d81b60"],
 calm:["#6c8ebf","#7fb3a7","#a8b5c7","#8fa6c9","#9cc5b8","#b9c4d2"],
 contrast:["#000000","#ffd400","#0050ef","#ffffff","#d50000","#00a651"]};
let PAL=PALS.bright;
/* How the Day wheel looks. Saved with your settings (td:cfg -> dayLook), so Screens and student devices match. */
const LOOK_DEF={count:"all",ticks:"hour",nums:false,pics:true,names:false,hand:true,fade:true,center:"now",next:true,times:true,colors:"bright",ring:false};
function look(){return Object.assign({},LOOK_DEF,cfg().dayLook||{})}
const nowMin=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()+d.getSeconds()/60};

function cfg(){return Object.assign({},window.TEACHER_DASH||{},get("cfg",{}))}
function fromSchedule(){const S=(cfg().schedule||[]).map(x=>({...x,a:toMin(x.start),b:toMin(x.end)})).filter(x=>x.a!=null&&x.b!=null&&x.b>x.a).sort((x,y)=>x.a-y.a);
 if(!S.length)return{start:"08:00",end:"14:30",acts:[]};
 const acts=[];let t=S[0].a;S.forEach(x=>{if(x.a>t)acts.push({what:"Free time",pic:"🙂",min:x.a-t});acts.push({what:x.what,pic:x.pic||"",min:x.b-x.a});t=x.b});
 return{start:toHM(S[0].a),end:toHM(t),acts}}
function plan(){const p=cfg().dayPlan;return p&&p.start&&Array.isArray(p.acts)?JSON.parse(JSON.stringify(p)):fromSchedule()}
/* the day with each activity's start (a) and end (b) in minutes since midnight */
function laid(p){p=p||plan();const S=toMin(p.start)??480,E=Math.max(S+1,toMin(p.end)??S+390);let t=S;
 const L=p.acts.filter(x=>+x.min>0).map((x,i)=>{const o={...x,i,a:t,b:t+ +x.min};t=o.b;return o});
 return{S,E,L,used:t-S,left:E-t}}
function where(d,n){n=n??nowMin();const now=d.L.find(x=>n>=x.a&&n<x.b)||null;const next=d.L.find(x=>x.a>n)||null;return{n,now,next,before:n<d.S,after:n>=Math.min(d.E,d.L.length?d.L[d.L.length-1].b:d.E)}}

/* ---------- day wheel: the whole day, or a few activities at a time ---------- */
function wheelDay(d0,K){K=K||look();PAL=PALS[K.colors]||PALS.bright;const W=where(d0);
 /* which activities to show: all of them, or N starting with the one happening now */
 let d=d0,shown=d0.L,winA=d0.S,winB=d0.E;
 if(K.count!=="all"&&d0.L.length){const n=Math.max(1,+K.count||3);let i=d0.L.indexOf(W.now);if(i<0)i=W.next?d0.L.indexOf(W.next):(W.before?0:Math.max(0,d0.L.length-n));
  i=Math.min(i,Math.max(0,d0.L.length-n));shown=d0.L.slice(i,i+n);winA=shown[0].a;winB=shown[shown.length-1].b;d={...d0,S:winA,E:winB,L:shown,left:0}}
 const span=d.E-d.S,R=94,ang=m=>((m-d.S)/span)*Math.PI*2-Math.PI/2;
 const pt=(m,r)=>[100+r*Math.cos(ang(m)),100+r*Math.sin(ang(m))];
 const inner=K.ring?R*.5:0;
 const slice=(a,b,r)=>{if(b-a>=span-0.01)return K.ring?`<path d="M${100-r} 100 a${r} ${r} 0 1 0 ${2*r} 0 a${r} ${r} 0 1 0 ${-2*r} 0 M${100-inner} 100 a${inner} ${inner} 0 1 1 ${2*inner} 0 a${inner} ${inner} 0 1 1 ${-2*inner} 0" fill-rule="evenodd"`:`<circle cx="100" cy="100" r="${r}"`;
  const[x1,y1]=pt(a,r),[x2,y2]=pt(b,r),big=(b-a)/span>.5?1:0;
  if(!K.ring)return `<path d="M100 100 L${x1.toFixed(2)} ${y1.toFixed(2)} A${r} ${r} 0 ${big} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z"`;
  const[x3,y3]=pt(b,inner),[x4,y4]=pt(a,inner);return `<path d="M${x1.toFixed(2)} ${y1.toFixed(2)} A${r} ${r} 0 ${big} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} L${x3.toFixed(2)} ${y3.toFixed(2)} A${inner} ${inner} 0 ${big} 0 ${x4.toFixed(2)} ${y4.toFixed(2)} Z"`};
 const cls=x=>W.now===x?"on":(K.fade&&W.n>=x.b?"past":"");
 let svg=d.L.map(x=>`${slice(x.a,x.b,R)} fill="${PAL[x.i%PAL.length]}" class="${cls(x)}" stroke="#fff" stroke-width="1.5"/>`).join("");
 if(d.left>0)svg+=`${slice(d.E-d.left,d.E,R)} fill="#e8e8ee" stroke="#fff" stroke-width="1.5"/>`;
 /* clock ticks */
 const step={none:0,hour:60,half:30,quarter:15,five:5}[K.ticks]||0;let nums="";
 if(step){for(let m=Math.ceil(d.S/step)*step;m<=d.E;m+=step){if(m===d.E&&span>=1440)break;const hr=m%60===0,q=m%15===0;const len=hr?7:q?4.5:2.5;const[x1,y1]=pt(m,R),[x2,y2]=pt(m,R+len);svg+=`<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}" stroke="#444" stroke-width="${hr?1.8:1}"/>`}}
 if(K.nums){const st=span<=90?15:span<=240?30:60;for(let m=Math.ceil(d.S/st)*st;m<=d.E;m+=st){const[x,y]=pt(m,R+15);let h=Math.floor(m/60)%12||12;const lbl=m%60?h+":"+String(m%60).padStart(2,"0"):String(h);svg+=`<text x="${x.toFixed(2)}" y="${y.toFixed(2)}" font-size="8.5" font-weight="800" text-anchor="middle" dominant-baseline="central" fill="currentColor">${lbl}</text>`}}
 if(K.hand&&W.n>=d.S&&W.n<=d.E){const[x,y]=pt(W.n,R+4);svg+=`<line x1="100" y1="100" x2="${x}" y2="${y}" stroke="#222" stroke-width="3" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="4" fill="#222"/>`}
 const pics=(K.pics||K.names)?d.L.map(x=>{const m=(x.a+x.b)/2,frac=(x.b-x.a)/span,r=K.ring?R*.75:(frac<.05?R*.82:R*.66);const[px,py]=pt(m,r);const sz=Math.max(7,Math.min(K.count==="all"?17:24,frac*120));return `<span class="dw-p ${cls(x)}" style="left:${((px+6)/212*100).toFixed(2)}%;top:${((py+6)/212*100).toFixed(2)}%;--s:${sz.toFixed(1)}">${K.pics?pic(x.pic,"tdpic"):""}${K.names?`<em>${esc(x.what)}</em>`:""}</span>`}).join(""):"";
 const left=W.now?Math.max(0,Math.ceil(W.now.b-W.n)):0;
 const clock=()=>{const t=new Date();let h=t.getHours()%12||12;return `<b class="dw-clock">${h}:${String(t.getMinutes()).padStart(2,"0")}</b>`};
 const mid=K.center==="none"?"":K.center==="clock"?clock()+(W.now?`<small>${esc(W.now.what)}</small>`:""):
  K.center==="left"&&W.now?`${pic(W.now.pic,"tdpic")}<b>${left<=1?"< 1 min":dur(left)}</b><small>left</small>`:
  W.now?`${pic(W.now.pic,"tdpic")}<b>${esc(W.now.what)}</b><small>until ${nice(W.now.b)}</small>`:W.before?`<b>Good morning!</b><small>School starts at ${nice(d0.S)}</small>`:W.after?`<b>All done!</b><small>See you tomorrow</small>`:`<b>Free time</b>`;
 const hole=K.center==="none"?(K.ring?`<circle cx="100" cy="100" r="${inner}" fill="#fff"/>`:""):`<circle cx="100" cy="100" r="${K.ring?inner:R*.38}" fill="#fff" stroke="#ddd"/>`;
 const key=[K.times?`<span>${nice(d.S)}</span>`:"",K.next&&W.next&&!W.after?`<span>Next: ${pic(W.next.pic,"tdpic")} ${esc(W.next.what)} at ${nice(W.next.a)}</span>`:"",K.times?`<span>${nice(d.E)}</span>`:""].join("");
 return `<div class="dw-wrap"><div class="dw${K.ring?" ring":""}"><svg viewBox="-${K.nums?18:6} -${K.nums?18:6} ${K.nums?236:212} ${K.nums?236:212}" aria-hidden="true"><circle cx="100" cy="100" r="${R+2}" fill="#fff"/>${svg}${hole}</svg><div class="dw-pics" style="${K.nums?"inset:5.08%":""}">${pics}</div>${mid?`<div class="dw-mid">${mid}</div>`:""}</div>
 ${key?`<div class="dw-key">${key}</div>`:""}</div>`}

/* ---------- wheel look: choose how the Day wheel looks ---------- */
function lookEdit(onSave){
 const K=look();const box=document.createElement("div");box.className="dd-modal";box.setAttribute("role","dialog");box.setAttribute("aria-modal","true");box.setAttribute("aria-label","Day wheel look");document.body.appendChild(box);
 const close=()=>box.remove();
 const sel=(k,label,opts)=>`<label>${label}<select data-k="${k}">${opts.map(([v,t])=>`<option value="${v}" ${String(K[k])===String(v)?"selected":""}>${t}</option>`).join("")}</select></label>`;
 const chk=(k,label)=>`<label class="dd-chk"><input type="checkbox" data-k="${k}" ${K[k]?"checked":""}> ${label}</label>`;
 box.innerHTML=`<div class="dd-box dd-look"><h2>🎡 Day wheel look</h2><p class="dd-hint">Changes show in the preview. Save to use them on Teacher Dash, Screens and student devices.</p>
 <div class="dd-lk"><div class="dd-prev" id="ddPrev"></div><div class="dd-opts">
 <div class="dd-row">${sel("count","Activities on the wheel",[["all","The whole day"],["1","1 at a time (now)"],["2","2 at a time"],["3","3 at a time"],["4","4 at a time"],["5","5 at a time"],["6","6 at a time"],["8","8 at a time"]])}
 ${sel("ticks","Clock ticks",[["none","No ticks"],["hour","Every hour"],["half","Every 30 minutes"],["quarter","Every 15 minutes"],["five","Every 5 minutes (like a clock)"]])}</div>
 <div class="dd-row">${sel("center","Middle of the wheel",[["now","What's happening now"],["left","Time left in this activity"],["clock","The time (clock)"],["none","Nothing"]])}
 ${sel("colors","Colors",[["bright","Bright"],["soft","Soft"],["calm","Calm (low color)"],["rainbow","Rainbow"],["contrast","High contrast"]])}</div>
 ${chk("pics","Pictures on the wheel")}${chk("names","Activity names on the wheel")}${chk("nums","Time numbers around the edge")}${chk("hand","Now hand (the line pointing to the time)")}${chk("fade","Fade activities that are done")}${chk("ring","Ring shape (hole in the middle)")}${chk("next","Show “Next: …” under the wheel")}${chk("times","Show start and end times")}
 <div class="dd-row"><button type="button" class="dd-pri" id="ddLS">💾 Save</button><button type="button" id="ddLR">Put back the original look</button><button type="button" id="ddLX">Cancel</button></div></div></div></div>`;
 const prev=()=>{const d=laid();box.querySelector("#ddPrev").innerHTML=d.L.length?wheelDay(d,K):`<div class="dl-empty"><b>No activities yet.</b></div>`};
 box.querySelectorAll("[data-k]").forEach(i=>i.onchange=()=>{K[i.dataset.k]=i.type==="checkbox"?i.checked:i.value;prev()});
 box.querySelector("#ddLR").onclick=()=>{Object.assign(K,LOOK_DEF);box.querySelectorAll("[data-k]").forEach(i=>{if(i.type==="checkbox")i.checked=!!K[i.dataset.k];else i.value=K[i.dataset.k]});prev()};
 box.querySelector("#ddLX").onclick=close;
 box.querySelector("#ddLS").onclick=()=>{const c=get("cfg",{});c.dayLook={...K};if(!set("cfg",c)){alert("This device is out of space.");return}close();if(onSave)onSave(c.dayLook)};
 box.onclick=e=>{if(e.target===box)close()};box.onkeydown=e=>{if(e.key==="Escape")close()};
 prev();
}

/* ---------- time-left wheel: how much time is left in this activity ---------- */
function wheelLeft(d){const W=where(d);
 if(!W.now){const nx=W.next;return `<div class="dw-wrap"><div class="dl-empty">${nx?`${pic(nx.pic,"tdpic")}<b>${W.before?"School starts":"Next"}: ${esc(nx.what)}</b><small>at ${nice(nx.a)} · in ${dur(nx.a-W.n)}</small>`:`<span class="big">🎉</span><b>All done for today!</b>`}</div></div>`}
 const x=W.now,tot=x.b-x.a,left=Math.max(0,x.b-W.n),f=left/tot,R=92;const a=f*Math.PI*2;
 const ex=100+R*Math.sin(a),ey=100-R*Math.cos(a);
 const wedge=f>=.999?`<circle cx="100" cy="100" r="${R}" fill="var(--dl,#e2453c)"/>`:f<=0?"":`<path d="M100 100 L100 ${100-R} A${R} ${R} 0 ${f>.5?1:0} 1 ${ex.toFixed(2)} ${ey.toFixed(2)} Z" fill="var(--dl,#e2453c)"/>`;
 const K=look();let ticks="";if(K.ticks!=="none")for(let k=0;k<12;k++){const t=k/12*Math.PI*2;ticks+=`<line x1="${100+R*Math.sin(t)}" y1="${100-R*Math.cos(t)}" x2="${100+(R-7)*Math.sin(t)}" y2="${100-(R-7)*Math.cos(t)}" stroke="#444" stroke-width="${k%3?1:2.2}"/>`}
 const mins=Math.ceil(left);
 return `<div class="dw-wrap"><div class="dl-now">${pic(x.pic,"tdpic")}<b>${esc(x.what)}</b></div><div class="dw dl"><svg viewBox="-4 -4 208 208" aria-hidden="true"><circle cx="100" cy="100" r="${R+3}" fill="#fff" stroke="#333" stroke-width="2"/>${wedge}${ticks}<circle cx="100" cy="100" r="7" fill="#333"/></svg></div>
 <div class="dl-left"><b>${mins<=1?"Less than 1 minute":dur(mins)}</b> left · ends at ${nice(x.b)}</div>${W.next?`<div class="dw-key"><span>Next: ${pic(W.next.pic,"tdpic")} ${esc(W.next.what)}</span></div>`:""}</div>`}

/* ---------- visual timeline: the day as a strip, sized by time ---------- */
function timeline(d){const W=where(d),span=d.E-d.S;
 const blocks=d.L.map((x,k)=>`<div class="tl-b ${W.now===x?"on":W.n>=x.b?"past":""}" style="flex:${x.b-x.a} 0 0;--c:${PAL[k%PAL.length]}"><span class="tl-t">${nice(x.a)}</span>${pic(x.pic,"tdpic")}<span class="tl-w">${esc(x.what)}</span><span class="tl-d">${dur(x.b-x.a)}</span></div>`).join("")+(d.left>0?`<div class="tl-b free" style="flex:${d.left} 0 0"><span class="tl-t">${nice(d.E-d.left)}</span><span class="tl-w">Open time</span><span class="tl-d">${dur(d.left)}</span></div>`:"");
 const pos=W.n>=d.S&&W.n<=d.E?((W.n-d.S)/span*100):null;
 return `<div class="tl-wrap"><div class="tl">${blocks}${pos!=null?`<i class="tl-now" style="left:${pos}%"><em>Now</em></i>`:""}</div><div class="dw-key"><span>${nice(d.S)}</span><span>${W.now?`Now: ${esc(W.now.what)} · ${dur(Math.ceil(W.now.b-W.n))} left`:W.before?"School starts at "+nice(d.S):"All done for today"}</span><span>${nice(d.E)}</span></div></div>`}

const VIEWS={day:["🎡","Day wheel"],left:["⏳","Time left"],timeline:["📏","Timeline"]};
function render(el,o){const d=laid();PAL=PALS[look().colors]||PALS.bright;const v=VIEWS[o.view]?o.view:"day";
 const body=!d.L.length?`<div class="dl-empty"><b>No activities yet.</b><small>${o.edit!==false?"Tap ✏️ Edit day to add your school day.":"Your teacher hasn't set up the day yet."}</small></div>`:v==="left"?wheelLeft(d):v==="timeline"?timeline(d):wheelDay(d);
 el.innerHTML=`<div class="tdday v-${v}">${o.bar!==false?`<div class="dd-bar ${o.barClass||""}">${(o.views||Object.keys(VIEWS)).map(k=>`<button type="button" data-ddv="${k}" aria-pressed="${k===v}">${VIEWS[k][0]} ${VIEWS[k][1]}</button>`).join("")}${o.edit!==false?`${v==="day"?`<button type="button" data-ddlook class="dd-ed">🎨 Wheel look</button>`:""}<button type="button" data-dded class="${v==="day"?"":"dd-ed"}">✏️ Edit day</button>`:""}</div>`:""}${body}</div>`;
 el.querySelectorAll("[data-ddv]").forEach(b=>b.onclick=()=>{o.view=b.dataset.ddv;if(o.onView)o.onView(o.view);render(el,o)});
 const lk=el.querySelector("[data-ddlook]");if(lk)lk.onclick=()=>lookEdit(()=>{render(el,o);if(o.onSave)o.onSave()});
 const ed=el.querySelector("[data-dded]");if(ed)ed.onclick=()=>edit(()=>{render(el,o);if(o.onSave)o.onSave()});
}
function mount(el,o){o=o||{};render(el,o);clearInterval(el._ddT);el._ddT=setInterval(()=>{if(!el.isConnected){clearInterval(el._ddT);return}if(!document.querySelector(".dd-modal"))render(el,o)},15000);return{redraw:()=>render(el,o)}}

/* ---------- edit the day: start, end, and activities with minutes ---------- */
function edit(onSave){
 let p=plan();const box=document.createElement("div");box.className="dd-modal";box.setAttribute("role","dialog");box.setAttribute("aria-modal","true");box.setAttribute("aria-label","Edit the school day");document.body.appendChild(box);
 const close=()=>box.remove();
 const draw=()=>{const d=laid(p),total=d.E-d.S;
  box.innerHTML=`<div class="dd-box"><h2>✏️ The school day</h2>
  <div class="dd-row"><label>School starts<input type="time" id="ddS" value="${esc(p.start)}"></label><label>School ends<input type="time" id="ddE" value="${esc(p.end)}"></label><span class="dd-tot">${dur(total)} in the day</span></div>
  <h3>Activities, in order</h3><p class="dd-hint">Add each activity and how many minutes it takes. Times fill in by themselves.</p>
  <div class="dd-list">${p.acts.map((x,i)=>{const L=d.L.find(y=>y.i===i);return `<div class="dd-act" data-i="${i}"><button type="button" class="dd-pic" data-ac="pic" title="Change picture">${pic(x.pic,"tdpic")}</button><input type="text" data-f="what" value="${esc(x.what)}" placeholder="Activity" aria-label="Activity"><label class="dd-min"><input type="number" min="1" max="600" data-f="min" value="${esc(x.min)}" aria-label="Minutes"> min</label><span class="dd-at">${L?nice(L.a)+"–"+nice(L.b):""}</span><button type="button" data-ac="up" title="Move up">↑</button><button type="button" data-ac="dn" title="Move down">↓</button><button type="button" data-ac="del" title="Remove">✕</button></div>`}).join("")||'<p class="dd-hint">No activities yet.</p>'}</div>
  <div class="dd-row"><button type="button" id="ddAdd">＋ Add activity</button><button type="button" id="ddSch">↺ Start from my Today schedule</button></div>
  <p class="dd-sum ${d.left<0?"over":""}">Planned: <b>${dur(d.used)}</b> · ${d.left>=0?`<b>${dur(d.left)}</b> left in the day`:`<b>${dur(-d.left)}</b> over the end of the day`}</p>
  <div class="dd-bar2"><div>${d.L.map((x,k)=>`<i style="flex:${x.b-x.a};background:${PAL[k%PAL.length]}" title="${esc(x.what)}"></i>`).join("")}${d.left>0?`<i style="flex:${d.left};background:#e8e8ee"></i>`:""}</div></div>
  <label class="dd-chk"><input type="checkbox" id="ddToSch" ${p.toSchedule?"checked":""}> Also make this my Today schedule (the schedule card, Now and next and Screens)</label>
  <div class="dd-row"><button type="button" class="dd-pri" id="ddSave">💾 Save</button><button type="button" id="ddX">Cancel</button></div></div>`;
  box.querySelector("#ddS").onchange=e=>{p.start=e.target.value||p.start;draw()};
  box.querySelector("#ddE").onchange=e=>{p.end=e.target.value||p.end;draw()};
  box.querySelector(".dd-list").oninput=e=>{const r=e.target.closest("[data-i]");if(!r)return;const x=p.acts[+r.dataset.i];if(e.target.dataset.f==="what")x.what=e.target.value;else{x.min=Math.max(0,+e.target.value||0)}};
  box.querySelector(".dd-list").onchange=e=>{if(e.target.dataset.f==="min"){const k=document.activeElement&&document.activeElement.dataset.f;draw()}};
  box.querySelector(".dd-list").onclick=e=>{const b=e.target.closest("[data-ac]");if(!b)return;const i=+b.closest("[data-i]").dataset.i,A=p.acts,a=b.dataset.ac;
   if(a==="pic"){const cur=A[i].pic;const done=v=>{A[i].pic=v;draw()};if(window.TDPics&&TDPics.open)TDPics.open({query:A[i].what,title:"Picture for "+(A[i].what||"this activity"),onPick:done});else{const v=prompt("Type or paste an emoji or a picture link:",cur||"");if(v!==null)done(v.trim())}return}
   if(a==="del")A.splice(i,1);if(a==="up"&&i>0)[A[i-1],A[i]]=[A[i],A[i-1]];if(a==="dn"&&i<A.length-1)[A[i+1],A[i]]=[A[i],A[i+1]];draw()};
  box.querySelector("#ddAdd").onclick=()=>{p.acts.push({what:"",pic:"",min:30});draw();const L=box.querySelectorAll('[data-f="what"]');L[L.length-1].focus()};
  box.querySelector("#ddSch").onclick=()=>{const s=fromSchedule();p.start=s.start;p.end=s.end;p.acts=s.acts;draw()};
  box.querySelector("#ddToSch").onchange=e=>{p.toSchedule=e.target.checked};
  box.querySelector("#ddX").onclick=close;
  box.querySelector("#ddSave").onclick=()=>{p.acts=p.acts.filter(x=>(x.what||"").trim()||x.pic).map(x=>({what:(x.what||"").trim(),pic:x.pic||"",min:Math.max(1,Math.round(+x.min||1))}));
   const c=get("cfg",{});c.dayPlan=p;if(p.toSchedule){const d2=laid(p);c.schedule=d2.L.map(x=>({start:toHM(x.a),end:toHM(x.b),what:x.what,pic:x.pic}))}
   if(!set("cfg",c)){alert("This device is out of space. Use smaller pictures.");return}close();if(onSave)onSave(p)};
 };
 box.onclick=e=>{if(e.target===box)close()};box.onkeydown=e=>{if(e.key==="Escape")close()};
 draw();
}

const css=document.createElement("style");css.textContent=`
.tdday{display:flex;flex-direction:column;gap:.6em;height:100%;min-height:0;color:inherit}
.dd-bar{display:flex;flex-wrap:wrap;gap:.35em;align-items:center}.dd-bar button{font:inherit;font-size:.85em;font-weight:700;border:2px solid currentColor;background:transparent;color:inherit;border-radius:10px;padding:.25em .6em;cursor:pointer;opacity:.75}.dd-bar button[aria-pressed=true]{opacity:1;background:rgba(255,255,255,.85);color:#1d1626;border-color:#1d1626}.dd-bar .dd-ed{margin-left:auto}
.dw-wrap{display:flex;flex-direction:column;align-items:center;gap:.5em;flex:1;min-height:0;justify-content:center}
.dw{position:relative;width:min(100%,62vh,520px);aspect-ratio:1}.dw svg{width:100%;height:100%;display:block;overflow:visible}
.dw path.past,.dw circle.past{opacity:.35}.dw path.on{filter:drop-shadow(0 0 4px rgba(0,0,0,.45))}
.dw-pics{position:absolute;inset:0;pointer-events:none}
.dw-p{position:absolute;transform:translate(-50%,-50%);line-height:1}.dw{container-type:inline-size}
.dw-p{font-size:calc(var(--s) * .55cqw)}.dw-p .tdpic,.dw-p img{width:1.3em;height:1.3em;object-fit:contain;display:block;font-size:inherit}.dw-p.past{opacity:.45}.dw-p.on{transform:translate(-50%,-50%) scale(1.25)}
.dw-mid{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:34%;display:flex;flex-direction:column;align-items:center;text-align:center;color:#1d1626;line-height:1.1}
.dw-mid .tdpic,.dw-mid img,.dw-mid>span:first-child{font-size:9cqw;width:1.2em;height:1.2em;object-fit:contain}.dw-mid b{font-size:4.2cqw}.dw-mid small{font-size:3.2cqw;opacity:.75}
.dw-key{display:flex;gap:1em;flex-wrap:wrap;justify-content:center;align-items:center;font-weight:700;font-size:.95em}.dw-key .tdpic,.dw-key img{width:1.4em;height:1.4em;object-fit:contain;vertical-align:middle}
.dl svg{filter:drop-shadow(0 3px 8px rgba(0,0,0,.25))}
.dl-now{display:flex;align-items:center;gap:.4em;font-size:1.4em}.dl-now .tdpic,.dl-now img{width:1.6em;height:1.6em;object-fit:contain}
.dl-left{font-size:1.3em;text-align:center}
.dl-empty{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.3em;text-align:center;flex:1;font-size:1.2em}.dl-empty .tdpic,.dl-empty img{font-size:3em;width:1.2em;height:1.2em;object-fit:contain}.dl-empty .big{font-size:3em}
.tl-wrap{display:flex;flex-direction:column;gap:.5em;justify-content:center;flex:1;min-height:0;overflow-x:auto;padding:1.6em 4px .4em}
.tl{position:relative;display:flex;min-width:min(100%,640px);border-radius:14px;overflow:visible;background:#fff;color:#1d1626;border:3px solid #1d1626}
.tl-b{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:.15em;padding:.35em .15em .5em;border-right:2px solid #fff;background:color-mix(in srgb,var(--c) 30%,#fff);border-top:.5em solid var(--c);text-align:center;min-width:2.6em;overflow:hidden}
.tl-b:first-child{border-radius:10px 0 0 10px}.tl-b:last-child{border-right:none;border-radius:0 10px 10px 0}
.tl-b.past{opacity:.45}.tl-b.on{outline:4px solid #1d1626;outline-offset:-4px;z-index:1}.tl-b.free{background:#f1f1f5;border-top-color:#c9c9d3}
.tl-b .tdpic,.tl-b img,.tl-b>span:nth-child(2){font-size:1.9em;width:1.2em;height:1.2em;object-fit:contain}
.tl-t{font-size:.7em;font-weight:800;opacity:.8}.tl-w{font-size:.8em;font-weight:800;line-height:1.1;word-break:break-word}.tl-d{font-size:.65em;opacity:.75}
.tl-now{position:absolute;top:-.8em;bottom:-.8em;width:4px;margin-left:-2px;background:#e2453c;border-radius:2px;z-index:3;font-style:normal}.tl-now em{position:absolute;top:-1.4em;left:50%;transform:translateX(-50%);background:#e2453c;color:#fff;font-size:.7em;font-weight:900;font-style:normal;padding:.05em .4em;border-radius:6px}
.dd-modal{position:fixed;inset:0;background:rgba(20,12,30,.55);display:grid;place-items:center;padding:12px;z-index:10050;color:#1d1626;font-family:Nunito,system-ui,sans-serif}
.dd-box{background:#fff;border:4px solid #1d1626;border-radius:18px;padding:18px;width:min(720px,100%);max-height:92vh;overflow:auto}.dd-box h2{margin:0 0 8px;font-size:22px}.dd-box h3{margin:12px 0 2px;font-size:17px}
.dd-box button{font:inherit;font-weight:800;border:2px solid #1d1626;background:#fff;border-radius:10px;padding:5px 10px;cursor:pointer;min-height:38px}.dd-box .dd-pri{background:#5b3c88;color:#fff}
.dd-box input{font:inherit;border:2px solid #1d1626;border-radius:8px;padding:5px 8px;min-height:38px;color:#1d1626;background:#fff}
.dd-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:8px}.dd-row label{display:flex;flex-direction:column;font-weight:800;font-size:14px}.dd-tot{font-weight:800;margin-left:auto}
.dd-hint{margin:0;font-size:13px;color:#5d5269}
.dd-act{display:flex;gap:6px;align-items:center;margin:6px 0;flex-wrap:wrap}.dd-act>input{flex:1;min-width:140px}.dd-min{display:flex!important;flex-direction:row!important;align-items:center;gap:4px;font-weight:700}.dd-min input{width:76px!important;flex:none}
.dd-at{font-size:12px;color:#5d5269;min-width:120px}
.dd-pic{width:46px;height:42px;display:grid;place-items:center;font-size:24px!important;padding:0!important}.dd-pic .tdpic,.dd-pic img{width:32px;height:32px;object-fit:contain}
.dd-sum{font-size:15px;margin:10px 0 4px}.dd-sum.over{color:#c0392b}
.dd-bar2>div{display:flex;height:16px;border-radius:8px;overflow:hidden;border:2px solid #1d1626}
.dd-chk{display:flex;gap:8px;align-items:center;margin-top:10px;font-weight:700;font-size:14px}
.dw-p em{display:block;font-style:normal;font-weight:900;font-size:.42em;color:#1d1626;background:rgba(255,255,255,.82);border-radius:4px;padding:0 .2em;margin-top:.1em;white-space:nowrap;max-width:9em;overflow:hidden;text-overflow:ellipsis;text-align:center}
.dw-clock{font-size:9cqw!important}
.dd-look{width:min(900px,100%)}.dd-lk{display:grid;grid-template-columns:minmax(220px,1fr) 1.2fr;gap:16px;align-items:start}
.dd-prev{border:2px dashed #c9c0d6;border-radius:14px;padding:8px;min-height:260px;display:flex;color:#1d1626}.dd-prev .dw{width:100%}
.dd-box select{font:inherit;border:2px solid #1d1626;border-radius:8px;padding:5px 8px;min-height:38px;color:#1d1626;background:#fff}
@media (max-width:640px){.dd-lk{grid-template-columns:1fr}}
`;document.head.appendChild(css);

window.TDDay={mount,edit,lookEdit,look,plan,laid,VIEWS};
})();
