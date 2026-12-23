/* Morning to Night: the game itself (day.js)
   Controls are kept small on purpose: arrows, A (do it) and B (read it to me). Tapping things works too.
   #teacher and #student open one version by itself. The student page never links to the staff side. */
(function(){
"use strict";
const $=s=>document.querySelector(s),esc=t=>String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const LS="stt-day-",get=(k,d)=>{try{return JSON.parse(localStorage.getItem(LS+k))||d}catch(e){return d}},put=(k,v)=>{try{localStorage.setItem(LS+k,JSON.stringify(v))}catch(e){}};
const cv=$("#cv"),g=cv.getContext("2d"),box=$("#box"),top=$("#top");ART.use(g);
let me=get("me",{skin:2,hair:1,top:1,style:1}),D=null,ver="",S=null,mode="title",sel=0,row=0,px=160,want=null,dir=1,held={},tick=0,sc=null,out=null,snd=get("snd",1);
const calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
/* sounds, made here */
let AC;function beep(...n){if(!snd)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();n.forEach((f,i)=>{const o=AC.createOscillator(),v=AC.createGain(),t=AC.currentTime+i*.08;o.type="square";o.frequency.value=f;v.gain.setValueAtTime(.045,t);v.gain.exponentialRampToValueAtTime(.0001,t+.09);o.connect(v).connect(AC.destination);o.start(t);o.stop(t+.1)})}catch(e){}}
const speak=t=>{try{const on=speechSynthesis.speaking;speechSynthesis.cancel();if(!on)speechSynthesis.speak(Object.assign(new SpeechSynthesisUtterance(t),{rate:.92}))}catch(e){}},hush=()=>{try{speechSynthesis.cancel()}catch(e){}};

/* ---------- the day ---------- */
const h=(s,k)=>(S.did[s]||[]).includes(k),is=w=>(w||[]).some(c=>{const n=c[0]==="!",[a,b]=c.slice(n?1:0).split(".");return h(a,b)!==n}),V=x=>x&&x.if?is(x.if)?x.a:x.b:x;
const alive=c=>c.kind==="then"?is(c.when):(c.ch||[]).length>0;
const fresh=p=>({i:-1,m:[0,1,2].map(i=>3+Math.min(2,(p||[]).filter(x=>x.m===i).length)),did:{},log:[],snap:{},seen:{},hits:[],fixed:{},plans:p||[],wear:-1,note:""});
const copy=o=>JSON.parse(JSON.stringify(o));
function start(){D=DAYSTORE.doc(ver);const p=S&&S.again?S.plans:[];S=fresh(p);if(p.length){mode="plans";sel=0;beep(392,523,659,784);return draw()}next()}
/* is this choice out of reach right now? the meter it's shortest on, or null */
function lock(o){const b=lack(o);if(!b)return null;const L=sc.kind==="pick"?sc.ch.filter(t=>!h(sc.id,t.k)):sc.ch;return L[0]===o&&L.every(lack)?null:b} /* something is always open */
function lack(o){const n=o.need?V(o.need):null;if(!n)return null;let b=null;n.forEach((v,i)=>{const d=v-S.m[i];if(d>0&&(!b||d>b.d))b={i,d,need:v,have:S.m[i]}});return b}
const opts=()=>sc.kind==="pick"?things():sc.ch.map(c=>({lab:V(c.lab),o:c}));
const first=()=>Math.max(0,opts().findIndex(x=>!lock(x.o)));
const home=()=>/room|kitchen|living/.test(sc.at);
/* the "not enough" screen: two quick fixes and two long-term plans */
function stuck(x){const L=lock(x.o),F=D.fix[L.i],w=home()?"home":"work",nots=w==="home"?"work":"home";sel=0;beep(220,185);
 if(S.fixed[sc.id]){out={again:1};mode="fix";return draw()}
 out={x,L,ops:F.now.filter(f=>!f[nots]).slice(0,2).map(f=>["now",f]).concat(F.plan.map(f=>["plan",f]))};mode="why";draw()}
function fix(){const [k,f]=out.ops[sel],L=out.L,was=S.m.slice();S.fixed[sc.id]=k;S.log.push({id:sc.id,t:sc.t,lab:f.t,fix:k,later:[]});
 if(k==="now"){S.m[L.i]=Math.max(L.need,S.m[L.i]);S.wear=L.i;S.wearAt=S.i}else if(!S.plans.some(p=>p.t===f.t))S.plans=S.plans.concat({t:f.t,m:L.i});
 out={k,f,L,was,x:out.x};mode="fix";sel=0;k==="now"?beep(392,523):beep(330,392,494);draw()}
function unfix(){const x=out.x;out=null;mode=sc.kind;const L=opts(),i=x?L.findIndex(y=>y.lab===x.lab):-1;sel=i>=0&&!lock(L[i].o)?i:first();beep(440);draw()}
function next(){hush();out=null;S.note="";if(S.wear>=0){if(S.m[S.wear]>0){S.m[S.wear]--;S.note=`The quick fix is wearing off. ${D.m[S.wear]} −1.`}S.wear=-1}S.i++;while(D.scenes[S.i]&&!alive(D.scenes[S.i]))S.i++;sc=D.scenes[S.i];if(!sc)return finish();
 const s=copy(S);delete s.snap;S.snap[sc.id]=s;sel=0;want=null;px=sc.kind==="pick"?20:110;dir=1;
 if(sc.kind==="then"){apply(sc,null);mode="out"}else{mode=sc.kind;S.left=sc.kind==="pick"?V(sc.n):1;sel=first()}draw()}
function apply(o,lab,key){const e=V(o.e),was=S.m.slice();S.m=S.m.map((v,i)=>Math.max(0,Math.min(6,v+e[i])));
 if(key){(S.did[sc.id]=S.did[sc.id]||[]).push(key);S.log.push({id:sc.id,k:key,t:sc.t,lab,later:[]})}
 else{S.seen[sc.id]=1;const f=S.log.filter(x=>x.id===sc.from&&!x.fix);if(f.length)f[f.length-1].later.push(V(o.r))}
 e.forEach((v,i)=>{if(v<0)S.hits.push([i,key?lab:sc.n])});
 out={r:V(o.r),y:V(o.y),e,was,lab,tip:o.tip,src:o.src};e.reduce((a,b)=>a+b,0)<0?beep(262,196):beep(392,523,659)}
function choose(){const x=opts()[sel];if(!x)return;if(lock(x.o))return stuck(x);if(mode==="pick"){const L=things(),t=L[sel];if(!t)return;apply(t.o,t.lab,t.o.k);S.left--;mode="out"}else{const c=sc.ch[sel];apply(c,V(c.lab),c.k);S.left=0;mode="out"}draw()}
function onward(){hush();beep(440);if(sc.kind==="pick"&&S.left>0&&things().some(x=>!lock(x.o))){mode="pick";out=null;sel=first();want=null;return draw()}next()}
function things(){const n=sc.ch.length;return sc.ch.map((t,i)=>({t:t.t,lab:V(t.lab),o:t,x:ART.spot(t,i,n)})).filter(t=>!h(sc.id,t.o.k))}
function finish(){mode="end";sel=0;const n=S.m[0]+S.m[1]+S.m[2],e=D.ends.find(x=>n>=x[0])||D.ends[D.ends.length-1];S.end=e;const k="ends-"+ver,f=get(k,[]);if(!f.includes(e[1])){f.push(e[1]);put(k,f)}beep(392,494,587,784);draw()}
function rewind(id){const snap=S.snap,s=copy(snap[id]);s.snap={};for(const x of D.scenes){if(x.id===id)break;if(snap[x.id])s.snap[x.id]=snap[x.id]}s.i--;S=s;next()}

/* ---------- words under the picture ---------- */
const bars=(m,w)=>D?D.m.map((n,i)=>`<span class="mt" role="img" aria-label="${n}: ${m[i]} of 6"><b>${n}</b><i class="m${i}">${[0,1,2,3,4,5].map(k=>`<u class="${k<m[i]?"on":""} ${w&&w[i]!==m[i]&&k>=Math.min(w[i],m[i])&&k<Math.max(w[i],m[i])?(m[i]>w[i]?"up":"dn"):""}"></u>`).join("")}</i></span>`).join(""):"";
const list=L=>`<div class="ls" role="group">${L.map((x,i)=>`<button type="button" data-i="${i}" class="${i===sel?"on":""}">${esc(x)}</button>`).join("")}</div>`;
const choices=()=>`<div class="ls" role="group">${opts().map((x,i)=>{const L=lock(x.o);return `<button type="button" data-i="${i}" class="${i===sel?"on":""} ${L?"off":""}">${esc(x.lab)}${L?`<small>Not enough ${esc(D.m[L.i].toLowerCase())}. Pick it to see what could help.</small>`:""}</button>`}).join("")}</div>`;
const read=()=>opts().map(x=>{const L=lock(x.o);return x.lab+(L?`, but there's not enough ${D.m[L.i].toLowerCase()} for that`:"")}).join(". ");
/* a tip to try for real, and things to read */
const web=u=>/^(https?:\/\/|\.\.?\/)/i.test(u||"")?u:"";
const tips=o=>`${o.tip?`<div class="tip"><b>Try this in real life</b><p>${esc(V(o.tip))}</p></div>`:""}${(o.src||[]).some(s=>s.t)?`<details class="src"><summary>Learn more (${o.src.filter(s=>s.t).length})</summary>${o.src.filter(s=>s.t).map(s=>`<p>${web(s.u)?`<a href="${esc(web(s.u))}" target="_blank" rel="noopener">${esc(s.t)}</a>`:`<b>${esc(s.t)}</b>`}${s.n?`<span>${esc(s.n)}</span>`:""}</p>`).join("")}</details>`:""}`;
/* everything worth trying from today, for the bedtime screen */
const ideas=()=>{const L=[];S.log.forEach(x=>{const s=D.scenes.find(y=>y.id===x.id),c=s&&(s.ch||[]).find(c=>c.k===x.k);if(c&&!x.fix)L.push(c)});D.scenes.forEach(s=>{if(s.kind==="then"&&S.seen[s.id])L.push(s)});const t=new Set(),R=new Map();L.forEach(o=>{if(o.tip)t.add(V(o.tip));(o.src||[]).forEach(r=>r.t&&R.set(r.t,r))});return {t:[...t],src:[...R.values()]}};
const note=()=>S.note?`<p class="nt">${esc(S.note)}</p>`:"";
/* what brought that meter down today, newest first */
const usedBy=i=>[...new Set(S.hits.filter(x=>x[0]===i).map(x=>x[1]))].slice(-3);
const who=()=>sc.who&&D.names[sc.who]?`<b class="who">${esc(D.names[sc.who][0])}</b>`:"";
const signed=(n,i)=>n?`<span class="${n>0?"up":"dn"}">${D.m[i]} ${n>0?"+":"−"}${Math.abs(n)}</span>`:"";
let said="";
function draw(){paint();const t=mode==="title"||mode==="look";top.innerHTML=t?"":`<span class="tm">${mode==="end"?"Good night":mode==="plans"?"Tomorrow":esc(sc.t)}</span>${bars(S.m,out&&out.was)}`;top.hidden=t;
 let H="";
 if(mode==="title"){const L=menu();H=`<h1>Morning to Night</h1><p>${D?esc(D.title)+". "+esc(D.sub):"One day, small choices, and what comes after them."}</p>${list(L.map(x=>x[0]))}${D&&get("ends-"+ver,[]).length?`<p class="sm">Endings you've found: ${get("ends-"+ver,[]).length} of 3</p>`:""}`;said="Morning to Night. "+L.map(x=>x[0]).join(". ")}
 if(mode==="look"){const r=rows();H=`<h2>Who are you today?</h2><div class="lk">${r.map((x,i)=>`<div class="${i===row?"on":""}" data-row="${i}"><b>${x[0]}</b>${x[1]?`<button type="button" data-ch="-1" aria-label="${x[0]}, last one">&lsaquo;</button><span>${x[3]?`<i style="background:${x[3][me[x[1]]]}"></i>`:ART.HS[me[x[1]]]}</span><button type="button" data-ch="1" aria-label="${x[0]}, next one">&rsaquo;</button>`:'<button type="button" data-go="1" class="go">Start the day</button>'}</div>`).join("")}</div>`;said="Who are you today? Change your look, then start the day."}
 if(mode==="pick"){const L=things(),k=V(sc.n);H=`<p class="say">${S.left===k?esc(V(sc.say)):"You have time for one more thing."}</p>${choices()}`;H=note()+H;said=(S.left===k?V(sc.say):"One more thing.")+" "+read()}
 if(mode==="ask"){H=`<p class="say">${who()}${esc(V(sc.say))}</p>${choices()}`;H=note()+H;said=V(sc.say)+" You can: "+read()}
 if(mode==="why"){const L=out.L,m=D.m[L.i].toLowerCase(),U=usedBy(L.i);H=`<p class="bk">You want to pick “${esc(out.x.lab.replace(/[“”]/g,""))}”</p><h2>Not enough ${esc(m)}</h2><p class="say">${esc(out.x.o.no)}</p><div class="why"><b>Where it went</b><p>It takes ${L.need} ${esc(m)}, and you have ${L.have}. ${U.length?`Used up by: ${U.map(esc).join(", ")}.`:"You started the day with only 3."}</p></div><div class="ls"><button type="button" data-i="0" class="on">What could help?</button></div>`;said=`Not enough ${m}. ${out.x.o.no} It takes ${L.need}, and you have ${L.have}.`}
 if(mode==="stuck"){H=`<h2>What will you do?</h2>${["now","plan"].map(k=>`<h3>${k==="now"?"Right now":"For next time"}<small>${k==="now"?"Helps this moment, then wears off":"Won't fix this moment, but tomorrow starts better"}</small></h3><div class="ls">${out.ops.map((o,i)=>o[0]===k?`<button type="button" data-i="${i}" class="${k} ${i===sel?"on":""}">${esc(o[1].t)}</button>`:"").join("")}</div>`).join("")}`;said="What will you do? Right now, you could: "+out.ops.filter(o=>o[0]==="now").map(o=>o[1].t).join(". Or: ")+". For next time, you could: "+out.ops.filter(o=>o[0]==="plan").map(o=>o[1].t).join(". Or: ")}
 if(mode==="fix"){const f=out.f;H=out.again?`<p class="say">There's still not enough for that one, and you already picked what to do about it.</p>`:`<p class="bk">${out.k==="now"?"Quick fix":"Long-term plan"}: “${esc(f.t.replace(/[“”]/g,""))}”</p><p class="say">${esc(f.r)}</p><div class="why"><b>Why it helps</b><p>${esc(f.y)}</p></div>${tips(f)}<p class="ch">${out.k==="now"?`<span class="up">${D.m[out.L.i]} +${S.m[out.L.i]-out.was[out.L.i]} for now</span>`:`<span class="up">Tomorrow: ${D.m[out.L.i]} +1</span><span>Today: no change</span>`}</p>`;H+=`<div class="ls"><button type="button" data-i="0" class="on">${out.k==="now"?"Go back and choose":"Go back and choose from what's left"}</button></div>`;said=out.again?"There's still not enough for that one.":f.r+" Why it helps: "+f.y}
 if(mode==="plans"){H=`<h2>A new day</h2><p class="say">Your long-term plans are working. You start with more than you did yesterday.</p><div class="why"><b>What you set up</b>${S.plans.map(p=>`<p>${esc(p.t)}: ${esc(D.m[p.m])} +1</p>`).join("")}</div><div class="ls"><button type="button" data-i="0" class="on">Start the day</button></div>`;said="A new day. Your long-term plans are working. "+S.plans.map(p=>p.t).join(". ")}
 if(mode==="out"){const f=sc.kind==="then"&&S.log.filter(x=>x.id===sc.from&&!x.fix).map(x=>x.lab);H=`${sc.kind==="then"?`<p class="bk">This goes back to earlier${f&&f.length?`, when you picked ${f.map(x=>`“${esc(x.replace(/[“”]/g,""))}”`).join(" and ")}`:""}</p>`:`<p class="bk">You picked “${esc(out.lab.replace(/[“”]/g,""))}”</p>`}${sc.kind==="then"?note():""}<p class="say">${esc(out.r)}</p>${out.y?`<div class="why"><b>Why it happened</b><p>${esc(out.y)}</p></div>`:""}${tips(out)}<p class="ch">${out.e.map(signed).join("")||"<span>No change</span>"}</p><div class="ls"><button type="button" data-i="0" class="on">${sc.kind==="pick"&&S.left>0?"One more thing":S.i>=D.scenes.length-1?"End of the day":"Keep going"}</button></div>`;said=out.r+(out.y?" Why it happened: "+out.y:"")+(out.tip?" Try this in real life: "+V(out.tip):"")}
 if(mode==="end"){const L=S.log;H=`<h2>${esc(S.end[1])}</h2><p class="say">${esc(S.end[2])}</p><div class="ls"><button type="button" data-i="0" class="${sel===0?"on":""}">${L.some(x=>x.fix==="plan")||S.plans.length?"Play tomorrow, with your plans":"Play a new day"}</button></div>${S.plans.length?`<div class="why"><b>Plans for tomorrow</b>${S.plans.map(p=>`<p>${esc(p.t)}: ${esc(D.m[p.m])} +1</p>`).join("")}</div>`:""}${(()=>{const I=ideas();return I.t.length||I.src.length?`<details class="src idea"><summary>Ideas to try from today (${I.t.length})</summary><ul>${I.t.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>${tips({src:I.src}).replace("<details","<details open")}</details>`:""})()}<p class="bk">Or go back to a moment and try something else</p><div class="ls lg">${L.map((x,i)=>`<button type="button" data-i="${i+1}" class="${sel===i+1?"on":""}"><small>${esc(x.t)}${x.fix?x.fix==="now"?", quick fix":", long-term plan":""}</small>${esc(x.lab)}${x.later.map(z=>`<em>Later: ${esc(z)}</em>`).join("")}</button>`).join("")}</div>`;said=S.end[1]+". "+S.end[2]}
 const y=mode===draw.m?box.scrollTop:0;box.innerHTML=H;box.className="box "+(mode==="why"?"short":mode);box.scrollTop=y;draw.m=mode;const on=box.querySelector(".ls .on,.lk .on");if(on&&!["out","why","fix"].includes(mode)&&(sel||mode==="look"))on.scrollIntoView({block:"nearest"});$("#a").textContent="A";$("#ah").textContent=["out","why","fix"].includes(mode)?"Next":"Pick"}
const menu=()=>(D?[["Start the day",()=>{mode="look";row=0;draw()}]]:[["Teacher day",()=>open("teacher")],["Student day",()=>open("student")]]).concat(D&&get("staff",0)&&ver!=="student"?[["Pick a different day",()=>{location.hash=""}]]:[]);
const open=v=>{location.hash=v};
const rows=()=>[["Skin","skin",5,ART.SK],["Hair","style",5],["Hair color","hair",6,ART.HC],["Shirt","top",6,ART.TC],["Start"]];
function change(d){const r=rows()[row];if(!r[1])return;me[r[1]]=(me[r[1]]+d+r[2])%r[2];put("me",me);beep(520);draw()}

/* ---------- the picture ---------- */
function paint(){g.clearRect(0,0,320,180);const kid=ver==="student",bl=!calm&&tick%170<6,F=ART.F+14;
 if(mode==="title"){ART.place("yard");ART.man(130,F,me,{blink:bl});ART.man(182,F,ART.look(D,"milo"),{kid:1,dir:-1,blink:tick%200<6,mood:1});return}
 if(mode==="look"){ART.place(kid?"kidroom":"bedroom");g.save();g.translate(160,F+4);g.scale(2,2);ART.man(0,0,me,{kid,blink:bl,mood:1});g.restore();return}
 if(mode==="end"){ART.place(kid?"kidroomn":"bedroomn");ART.thing("bed",230);ART.man(140,F,me,{kid,blink:tick%120<60,mood:S.end===D.ends[2]?0:1});return}
 ART.place(mode==="plans"?(kid?"kidroom":"bedroom"):sc.at);if(mode==="plans"){ART.man(160,F,me,{kid,blink:bl,mood:1});return}
 if(sc.kind==="pick"){const L=things();L.forEach((t,i)=>{g.globalAlpha=lock(t.o)?.35:1;ART.thing(t.t,t.x);g.globalAlpha=1;if(i===sel&&mode==="pick")ART.arrow(t.x,ART.F-(ART.tall[t.t]||48)-15+(calm?0:Math.floor(tick/18)%2))})}
 if(sc.who){const w=ART.look(D,sc.who);ART.man(sc.wx||206,F,w,{kid:w.kid,dir:-1,blink:tick%190<6,mood:out&&out.e?(out.e[2]>0?1:out.e[2]<0?-1:0):0})}
 const moving=mode==="pick"&&want!=null&&Math.abs(want-px)>2;
 ART.man(Math.round(px),F,me,{kid,dir,blink:bl,step:moving?1+Math.floor(tick/7)%2:0,mood:mode==="stuck"||mode==="why"?-1:mode==="fix"?1:out&&out.e?(out.e[0]+out.e[1]+out.e[2]>=0?1:-1):0})}
function loop(){tick++;if(mode==="pick"){const L=things(),w=L[sel]&&L[sel].x+(L[sel].x>270?-26:24);want=w;if(want!=null&&Math.abs(want-px)>2){dir=want>px?1:-1;px+=dir*(calm?400:2.6);if((want-px)*dir<0)px=want}else if(L[sel])dir=L[sel].x>px?1:-1}if(tick%2===0)paint();requestAnimationFrame(loop)}

/* ---------- controls ---------- */
function count(){return mode==="title"?menu().length:mode==="pick"?things().length:mode==="ask"?sc.ch.length:mode==="stuck"?out.ops.length:mode==="end"?S.log.length+1:1}
function press(k){
 if(mode==="look"){if(k==="up"||k==="down"){row=(row+(k==="up"?4:1))%5;beep(440);return draw()}if(k==="left"||k==="right")return change(k==="left"?-1:1);if(k==="a"){if(row===4){beep(523,659);return start()}row++;return draw()}}
 if(k==="b"){return speak(said)}
 if(["up","left"].includes(k)||["down","right"].includes(k)){const n=count();if(["out","why","fix"].includes(mode)){box.scrollBy({top:k==="up"||k==="left"?-60:60});return}if(n<2)return;sel=(sel+(k==="up"||k==="left"?n-1:1))%n;beep(440);return draw()}
 if(k==="a"){if(mode==="title")return beep(523),menu()[sel][1]();if(mode==="pick"||mode==="ask")return choose();if(["why","fix","out"].includes(mode)&&box.scrollHeight-box.scrollTop-box.clientHeight>24){box.scrollBy({top:box.clientHeight-50});return}if(mode==="why"){mode="stuck";sel=0;beep(440);return draw()}if(mode==="stuck")return fix();if(mode==="plans")return next();if(mode==="fix")return unfix();if(mode==="out")return onward();if(mode==="end"){if(!sel){S.again=1;if(S.plans.length)return start();mode="look";row=4;return draw()}return rewind(S.log[sel-1].id)}}}
const KEY={ArrowUp:"up",ArrowDown:"down",ArrowLeft:"left",ArrowRight:"right",Enter:"a"," ":"a",a:"a",z:"a",b:"b",x:"b"};
document.addEventListener("keydown",e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;const k=KEY[e.key.length===1?e.key.toLowerCase():e.key];if(!k)return;const f=document.activeElement;if((e.key==="Enter"||e.key===" ")&&f&&f.closest("button,a,summary")&&!f.closest("#box .ls"))return;e.preventDefault();if(e.repeat&&(k==="a"||k==="b"))return;press(k)});
document.querySelectorAll("[data-k]").forEach(b=>{b.addEventListener("click",()=>press(b.dataset.k))});
box.addEventListener("click",e=>{const t=e.target.closest("button");if(!t)return;if(t.dataset.ch){row=+t.closest("[data-row]").dataset.row;return change(+t.dataset.ch)}if(t.dataset.go){row=4;return press("a")}sel=+t.dataset.i;if(["out","why","fix"].includes(mode))box.scrollTop=box.scrollHeight;press("a")});
cv.addEventListener("click",e=>{if(mode!=="pick")return;const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*320,L=things();let b=0;L.forEach((t,i)=>{if(Math.abs(t.x-x)<Math.abs(L[b].x-x))b=i});if(Math.abs(L[b].x-x)>40)return;if(b===sel&&Math.abs((want||0)-px)<3)return press("a");sel=b;beep(440);draw()});
$("#snd").onclick=()=>{snd=snd?0:1;put("snd",snd);$("#snd").setAttribute("aria-pressed",!!snd);beep(523)};$("#snd").setAttribute("aria-pressed",!!snd);
$("#quit").onclick=()=>{hush();S=null;sc=null;out=null;sel=0;mode="title";draw()};
function route(){hush();const v=location.hash.slice(1);D=DAYS[v]?DAYSTORE.doc(v):null;ver=D?v:"";$("#edit").hidden=ver==="student"&&!STAFF;if(!D)put("staff",1);S=null;sc=null;out=null;sel=0;mode="title";$("#home").hidden=ver==="student";document.title=(D?D.title+" · ":"")+"Morning to Night";draw()}
const Q=new URLSearchParams(location.search),TRY=Q.get("try"),STAFF=!!TRY;
$("#edit").onclick=()=>{location.href="edit.html#"+(ver||"teacher")+(sc&&S?"/"+sc.id:"")};
addEventListener("hashchange",route);route();loop();
/* Try it, from the edit page: start right at one scene */
if(TRY&&D){D=copy(D);S=fresh();const i=D.scenes.findIndex(x=>x.id===TRY),x=D.scenes[i];if(x&&alive(Object.assign({},x,x.kind==="then"?{when:["!-.-"]}:{}))){
 if(x.kind==="then"){const f=D.scenes.find(y=>y.id===x.from),w=(x.when||[]).find(c=>f&&c.startsWith(f.id+".")),c=w&&(f.ch||[]).find(c=>w.endsWith("."+c.k));if(c){S.did[f.id]=[c.k];S.log.push({id:f.id,t:f.t,lab:V(c.lab),later:[]})}x.when=["!-.-"]}
 S.i=i-1;next()}else S=null}
DAYSTORE.load().then(ok=>{if(ok&&D&&!S){D=DAYSTORE.doc(ver);draw()}});
window.DAY={press,lock:i=>!!lock(opts()[i].o),sel:i=>{sel=i},get mode(){return mode},get S(){return S}};
})();
