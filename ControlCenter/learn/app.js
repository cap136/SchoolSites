/* How My Sites Work: pages, steppers, try-it boxes. Content is in cases.js, guides.js and demos.js. */
(function(){
const C=LEARN_CASES,G=LEARN_GUIDES,GR=LEARN_GROUPS,V=document.getElementById("view");
const $=(s,r)=>(r||V).querySelector(s),$$=(s,r)=>[...(r||V).querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const mk=s=>esc(s).replace(/«/g,"<mark>").replace(/»/g,"</mark>");
const link=(r,s)=>`https://github.com/cap136/${r}/commit/${s}`;
/* progress: saved under this page's own name, because all of the sites share one storage drawer */
const KEY="learn-sites:done";let mem={};
const done=()=>{try{return JSON.parse(localStorage.getItem(KEY))||mem}catch(e){return mem}};
const put=d=>{mem=d;try{localStorage.setItem(KEY,JSON.stringify(d))}catch(e){}};
const finish=id=>{const d=done();if(d[id])return;d[id]=1;put(d);prog();sync()};
/* finished marks also go to the Google Sheet once this device has the PIN */
const SHEET=(window.LEARN_SHEET||"").trim(),pin=()=>window.PageEditor&&PageEditor.pin?PageEditor.pin():"";
const total=()=>C.length+G.length,count=()=>C.filter(c=>done()["f:"+c.id]).length+G.filter(g=>done()["g:"+g.id]).length;
let synced="";
async function sync(){if(!SHEET||!pin())return;const d=done(),send={};
 C.forEach(c=>{if(d["f:"+c.id])send["f:"+c.id]=c.t});G.forEach(g=>{if(d["g:"+g.id])send["g:"+g.id]=g.t});
 try{const r=await fetch(SHEET,{method:"POST",keepalive:true,body:JSON.stringify({action:"progress",key:pin(),done:send})});const j=await r.json();if(!j.ok)throw 0;
  const now=Object.assign({},j.done,done()),more=Object.keys(now).some(k=>!done()[k]);put(now);synced="sheet";prog();
  if(more&&["home","guides","fixes"].includes(learnKey())&&!document.documentElement.classList.contains("pe-on"))route(true)}
 catch(e){synced="off";prog()}}
function prog(){const p=document.getElementById("prog"),n=count();if(!p)return;
 p.innerHTML=`${n} of ${total()} done`+(!SHEET?" on this device":pin()?(synced==="sheet"?", saved to your sheet":synced==="off"?". Can't reach the sheet, so it's saved on this device for now":""):n?` on this device <button type="button" id="psave">Save to my sheet</button>`:" on this device");
 const b=document.getElementById("psave");if(b)b.onclick=()=>PageEditor.askPin(()=>{})}
document.addEventListener("learn-pin",()=>{prog();sync()});document.addEventListener("pe-ready",()=>{prog();sync()});
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")sync()});
/* names you can change in Edit page: change one and it changes everywhere it shows */
const named=()=>{try{const E=window.PageEditor?PageEditor.data():JSON.parse(localStorage.getItem("learn-pe"));return E.pages._names.names||{}}catch(e){return {}}};
const nm=(k,t)=>{const n=named()[k];return n!=null?esc(n):t};
const B=(k,t)=>`<span data-bind="${k}">${nm(k,t)}</span>`,at=(k,t)=>`data-bind="${k}">${nm(k,t)}`;
window.LEARN_EDIT={bindText(k,t){const P=PageEditor.data().pages,n=P._names=P._names||{};n.names=n.names||{};if(t)n.names[k]=t;else delete n.names[k];PageEditor.save();route(true)}};
window.learnKey=()=>{const h=(location.hash||"#home").slice(1);return /^(fix|guide)\//.test(h)?h+"."+step:h};
const tag=(id,x)=>done()[id]?'<em class="done">Done</em>':`<em>${x}</em>`;
const LV=["","Good first one","Next step","Trickier"];
const FIRST=["old-copy","wont-edit","service-limit","same-name","load-order"];
const row=c=>`<a href="#fix/${c.id}"><b ${at("c:"+c.id,c.t)}</b><span ${at("cs:"+c.id,c.see)}</span>${tag("f:"+c.id,LV[c.lvl])}</a>`;
let stepKey="",step=0;

function home(){
 const n=C.filter(c=>done()["f:"+c.id]).length;
 V.innerHTML=`<div class="stack"><h1>Learn your sites by fixing them</h1><p class="lede">These ${C.length} lessons are real problems from your own sites: what went wrong, why, and the exact change that fixed it. Most of them let you fix the code yourself right here.</p></div>
 <div class="path">
  <a href="#guide/map"><span class="art"><svg width="150" height="60" viewBox="0 0 150 60" fill="none" stroke="var(--accent)" stroke-width="2.5"><rect x="3" y="12" width="40" height="36" rx="5"/><path d="M12 24h22M12 32h14"/><path d="M52 30h20m-6-6l6 6-6 6"/><rect x="84" y="6" width="62" height="48" rx="6"/><path d="M84 18h62"/></svg></span><h2>1. See how it fits together</h2><p class="muted">A short look at the files behind your sites.</p></a>
  <a href="#guide/practice"><span class="art"><svg width="150" height="60" viewBox="0 0 150 60" fill="none" stroke="var(--accent)" stroke-width="2.5"><rect x="35" y="5" width="80" height="50" rx="7"/><path d="M35 18h80M50 32h36"/><circle cx="96" cy="42" r="11" fill="#d6006c" stroke="none"/><path d="M96 37v10M91 42h10" stroke="#fff"/></svg></span><h2>2. Make a practice site</h2><p class="muted">Every tap is numbered on a picture of the screen.</p></a>
  <a href="#fix/${FIRST[0]}"><span class="art"><svg width="150" height="60" viewBox="0 0 150 60" fill="none" stroke-width="2.5"><rect x="8" y="10" width="56" height="40" rx="6" stroke="var(--bad)"/><path d="M28 22l16 16m0-16L28 38" stroke="var(--bad)"/><rect x="86" y="10" width="56" height="40" rx="6" stroke="var(--ok)"/><path d="M102 31l9 8 16-18" stroke="var(--ok)"/></svg></span><h2>3. Fix a real problem</h2><p class="muted">Start with the five below.</p></a>
 </div>
 <section class="stack"><h2>Start with these five</h2><div class="list">${FIRST.map(id=>row(C.find(c=>c.id===id))).join("")}</div><div class="row"><a class="btn" href="#fixes">See all ${C.length} lessons</a>${n?`<span class="muted">${n} done on this device</span>`:""}</div></section>
 <section class="stack"><h2>Something broken right now?</h2><p>Search by what you see on the screen.</p><div class="row"><input type="search" class="pe-free" id="hq" placeholder="blank, drag, old version, saved..." aria-label="What are you seeing?"></div><div id="hr" class="pe-free"></div></section>
 <p class="muted small">Lessons come from the change history of your repos through Dec 16, 2026. The small examples are simplified, and each lesson links to the real change.</p>`;
 const q=$("#hq");q.oninput=()=>{$("#hr").innerHTML=q.value.trim()?results(q.value):""};
}
const text=c=>[nm("c:"+c.id,c.t),c.t,c.see,c.repo,c.why,c.spot.join(" "),GR[c.g]].join(" ").replace(/<[^>]+>/g,"").toLowerCase();
function results(q){const w=q.toLowerCase().split(/\s+/).filter(Boolean),L=C.filter(c=>w.every(x=>text(c).includes(x)));return L.length?`<div class="list">${L.map(row).join("")}</div>`:`<p>No lesson matches that. Try one plain word, or use the <a href="#guide/detective">Find out what's wrong</a> guide.</p>`}
function guides(){V.innerHTML=`<div class="stack"><h1>Picture guides</h1><p class="lede">One step at a time, with a drawing of your screen. The pink numbers show where to tap.</p></div><div class="list">${G.map(g=>`<a href="#guide/${g.id}"><b ${at("g:"+g.id,g.t)}</b><span ${at("gd:"+g.id,g.d)}</span>${tag("g:"+g.id,g.steps.length+" steps")}</a>`).join("")}</div>`}
function fixes(){V.innerHTML=`<div class="stack"><h1>Real fixes</h1><p class="lede">Find the problem that looks like yours, or work down the list.</p><input type="search" class="pe-free" id="fq" placeholder="Search by what you see" aria-label="Search lessons"></div><div id="fl" class="stack" style="gap:26px"></div>`;
 const draw=()=>{const q=$("#fq").value.trim();$("#fl").classList.toggle("pe-free",!!q);$("#fl").innerHTML=q?results(q):Object.keys(GR).map(k=>`<section class="stack"><h2>${GR[k]}</h2><div class="list">${C.filter(c=>c.g===k).map(row).join("")}</div></section>`).join("")};$("#fq").oninput=()=>{draw();if(window.PageEditor)PageEditor.apply()};draw()}
function repos(){V.innerHTML=`<div class="stack"><h1>My repos</h1><p class="lede">All ${LEARN_REPOS.reduce((n,g)=>n+g[1].length,0)} repos on your GitHub, with the lessons that came from each one.</p></div>`+LEARN_REPOS.map(([h,L])=>`<section class="stack"><h2>${h}</h2><div class="repos">${L.map(([r,d,ls,c])=>`<div><b>${r}</b><div>${d}${ls.length?`<br>${ls.map(i=>`<a href="#fix/${i}" ${at("c:"+i,C.find(x=>x.id===i).t)}</a>`).join("<br>")}`:""}${c?`<br><a href="${link(r,c[0])}" target="_blank" rel="noopener">${c[1]}</a>`:""}</div><a class="small" href="https://github.com/cap136/${r}${r==="YMCA"?"":"/commits/main"}" target="_blank" rel="noopener">${r==="YMCA"?"Open":"History"}</a></div>`).join("")}</div></section>`).join("")}
function words(){V.innerHTML=`<div class="stack"><h1>Words you'll see</h1></div><dl>${LEARN_WORDS.map(w=>`<div><dt>${w[0]}</dt><dd>${esc(w[1])}</dd></div>`).join("")}</dl>`}

function guide(id){const g=G.find(x=>x.id===id);if(!g)return guides();
 const i=step,s=g.steps[i],last=i===g.steps.length-1,next=G[G.indexOf(g)+1];
 V.innerHTML=`<div class="stack"><a href="#guides">All picture guides</a><h1 ${at("g:"+g.id,g.t)}</h1><div class="bar"><i style="width:${(i+1)/g.steps.length*100}%"></i></div><span class="muted">Step ${i+1} of ${g.steps.length}</span></div>
 <section class="panel"><h2>${s.t}</h2>${s.d?`<ol class="do">${s.d.map(x=>`<li><span>${x}</span></li>`).join("")}</ol>`:""}${s.p?`<p>${s.p}</p>`:""}${s.s}${s.copy?`<div class="copy"><pre>${esc(s.copy)}</pre><div class="row pe-free"><button class="btn" id="cp" type="button">Copy</button><span id="cpm" role="status"></span></div></div>`:""}</section>
 <div class="foot"><button class="btn" id="bk" type="button"${i?"":" disabled"}>Back</button>${last?(next?`<a class="btn main" href="#guide/${next.id}" id="nx">Next guide: ${B("g:"+next.id,next.t)}</a>`:`<a class="btn main" href="#fixes" id="nx">Go to the real fixes</a>`):`<button class="btn main" id="nx" type="button">Next</button>`}</div>`;
 $("#bk").onclick=()=>go(-1);if(last)finish("g:"+id);else $("#nx").onclick=()=>go(1);
 if(s.copy)$("#cp").onclick=()=>copy(s.copy,$("#cpm"),$(".copy pre"))}
function copy(t,m,pre){const pick=()=>{const r=document.createRange();r.selectNodeContents(pre);const s=getSelection();s.removeAllRanges();s.addRange(r);m.textContent="Selected. Press Ctrl+C or Cmd+C to copy."};
 try{navigator.clipboard.writeText(t).then(()=>m.textContent="Copied",pick)}catch(e){pick()}}
function go(n){step+=n;route(true)}

const ST=["See it","Why it happened","The fix","Find it yourself","Your turn"];
function fix(id){const c=C.find(x=>x.id===id);if(!c)return fixes();const i=step;
 const body=[()=>{const d=LEARN_DEMOS[c.demo];return `<p ${at("cs:"+c.id,c.see)}</p><div class="row"><div class="sw pe-free" role="group" aria-label="Show"><button type="button" data-on="0" aria-pressed="true">Broken</button><button type="button" data-on="1" aria-pressed="false">Fixed</button></div>${d.say?`<b>${d.say}</b>`:""}</div><div class="demo pe-free"><div id="dm"></div></div>`},
  ()=>`<div class="flow">${c.flow.map(f=>`<div class="${f[1]||""}">${esc(f[0])}</div>`).join("")}</div><p>${c.why}</p>`,
  ()=>`<div class="code b"><h3>Before</h3><pre>${mk(c.before)}</pre></div><div class="code a"><h3>After</h3><pre>${mk(c.after)}</pre></div><p>${c.fix}</p><p><a href="${link(c.repo,c.sha)}" target="_blank" rel="noopener">See the real change on GitHub</a>${c.also?`. It also came up on ${c.also.map(a=>`<a href="${link(a[0],a[1])}" target="_blank" rel="noopener">${a[0]}</a>`).join(", ")}.`:""}</p>`,
  ()=>`<p>${esc(c.found)}</p><h3>Next time</h3><ul class="spot">${c.spot.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`,
  ()=>c.play?playHTML(c):`<div class="quiz"><h3>${esc(c.quiz.q)}</h3>${c.quiz.a.map((a,k)=>`<button type="button" class="pe-free" data-k="${k}">${esc(a)}</button>`).join("")}<div id="pm" role="status" style="margin-top:14px"></div></div>`][i]();
 const nx=C[(C.indexOf(c)+1)%C.length];
 V.innerHTML=`<div class="stack"><a href="#fixes">All real fixes</a><h1 ${at("c:"+c.id,c.t)}</h1><span class="muted">${c.repo}, ${c.date}</span></div><div class="steps" role="group" aria-label="Parts of this lesson">${ST.map((s,k)=>`<button type="button" data-s="${k}"${k===i?' aria-current="step"':""} ${at("s:"+k,s)}</button>`).join("")}</div><section class="panel"><h2 ${at("s:"+i,ST[i])}</h2>${body}</section>
 <div class="foot"><button class="btn" id="bk" type="button"${i?"":" disabled"}>Back</button>${i<4?`<button class="btn main" id="nx" type="button">Next: ${B("s:"+(i+1),ST[i+1])}</button>`:`<a class="btn main" href="#fix/${nx.id}">Next lesson: ${B("c:"+nx.id,nx.t)}</a>`}</div>`;
 $$("[data-s]").forEach(b=>b.onclick=()=>{step=+b.dataset.s;route(true)});$("#bk").onclick=()=>go(-1);if(i<4)$("#nx").onclick=()=>go(1);
 if(i===0){const show=on=>{const d=LEARN_DEMOS[c.demo],r=$("#dm");r.innerHTML=d.d(on);if(d.init)d.init(r,on);$$("[data-on]").forEach(b=>b.setAttribute("aria-pressed",String(+b.dataset.on===+on)))};$$("[data-on]").forEach(b=>b.onclick=()=>show(b.dataset.on==="1"));show(false)}
 if(i===4){if(c.play)playInit(c);else $$(".quiz button").forEach(b=>b.onclick=()=>{const ok=+b.dataset.k===c.quiz.ok;$$(".quiz button").forEach(x=>x.className="pe-free");b.className="pe-free "+(ok?"r":"w");$("#pm").innerHTML=`<div class="msg ${ok?"ok":"no"}">${ok?"Yes. "+esc(c.quiz.why):"Not that one. Try again."}</div>`;if(ok)finish("f:"+c.id)})}}
function playHTML(c){return `<p>${esc(c.play.task)}</p><div class="play pe-free"><div><label for="ed">The code (change it here)</label><textarea id="ed" spellcheck="false" autocapitalize="off" autocorrect="off"></textarea></div><div class="stack" style="align-content:start"><div><label>What it makes</label><iframe id="fr" title="Preview of your code" sandbox="allow-scripts"></iframe></div><div><label>Console</label><div class="con" id="con" role="log"></div></div></div></div><div class="row pe-free"><button class="btn main" id="ck" type="button">Check my fix</button><button class="btn" id="ht" type="button">Hint</button><button class="btn" id="an" type="button">Show me</button><button class="btn" id="so" type="button">Start over</button></div><div id="pm" role="status"></div>`}
let run=0,onMsg=null;
addEventListener("message",e=>{if(onMsg&&e.data&&e.data.learn===run)onMsg(e.data)});
function playInit(c){const p=c.play,ed=$("#ed"),fr=$("#fr"),con=$("#con"),pm=$("#pm");let t;
 const answer=()=>{let s=p.code.replace(p.from,()=>p.to);if(p.from2)s=s.replace(p.from2,()=>p.to2);return s};
 const build=check=>{run++;con.textContent="";let got=0;
  onMsg=m=>{if(m.err){got=1;con.innerHTML+=`<div class="err">${esc(m.err)}</div>`}else if(m.ready&&!got)con.textContent="No errors";else if("ok" in m)verdict(m.ok)};
  const code=p.src?`<p style="font:16px sans-serif">The page loads whichever visuals.js the address asks for.</p>`:ed.value;
  fr.srcdoc=`<!DOCTYPE html><meta charset="utf-8"><body style="font:16px sans-serif;margin:14px"><script>var __s=function(o){o.learn=${run};parent.postMessage(o,"*")};window.onerror=function(m){__s({err:m})};<\/script>${code}<script>addEventListener("load",function(){__s({ready:1});${check&&!p.src?`setTimeout(function(){var ok=false;try{ok=!!(function(){${p.check}})()}catch(e){}__s({ok:ok})},120)`:""}});<\/script></body>`;
  if(check&&p.src)verdict(!!new Function("code",p.check)(ed.value))};
 const verdict=ok=>{pm.innerHTML=ok?`<div class="msg ok">You fixed it. ${esc(c.repo)} needed the same kind of change.</div>`:`<div class="msg no">Not yet. Change something and check again, or tap Hint.</div>`;if(ok)finish("f:"+c.id)};
 ed.value=p.code;build();ed.oninput=()=>{pm.innerHTML="";clearTimeout(t);t=setTimeout(build,500)};
 $("#ck").onclick=()=>{clearTimeout(t);build(true)};$("#ht").onclick=()=>pm.innerHTML=`<div class="msg hint">${esc(p.hint)}</div>`;
 $("#an").onclick=()=>{clearTimeout(t);ed.value=answer();build();pm.innerHTML=`<div class="msg hint">That's the fixed code. Tap Start over to try it yourself.</div>`};$("#so").onclick=()=>{clearTimeout(t);ed.value=p.code;pm.innerHTML="";build()}}

function route(keep){const h=(location.hash||"#home").slice(1),[a,b]=h.split("/");onMsg=null;if(h!==stepKey){stepKey=h;step=0}
 ({home,guides,fixes,repos,words,guide:()=>guide(b),fix:()=>fix(b)}[a]||home)();
 const sec=a==="guide"?"guides":a==="fix"?"fixes":a;document.querySelectorAll("#nav a").forEach(x=>x.getAttribute("href")==="#"+sec?x.setAttribute("aria-current","page"):x.removeAttribute("aria-current"));
 const t=$("h1");document.title=(t&&sec!=="home"?t.textContent+" | ":"")+"How My Sites Work";
 if(keep===true){const p=$(".steps")||$(".bar");if(p&&p.getBoundingClientRect().top<0)p.scrollIntoView()}else{scrollTo(0,0);if(document.body.dataset.r)V.focus({preventScroll:true})}document.body.dataset.r=1}
window.route=()=>route(true);
addEventListener("hashchange",()=>route());route();prog();
})();
