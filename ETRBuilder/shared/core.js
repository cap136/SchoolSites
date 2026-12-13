/* ETR Builder core: saving, sections and the report. Used by both the A (guided) and B (team workspace) versions.
   Everything is saved in this browser only (localStorage). Nothing about a student is sent anywhere.
   Student names: use initials or a code. Every copy uses a placeholder like [Student] that you can find-and-replace. */
window.ETR = (function(){
"use strict";
const D = window.ETR_DATA;
const $ = (s,r)=>(r||document).querySelector(s);
const $$ = (s,r)=>[...(r||document).querySelectorAll(s)];
const esc = s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const jget = (k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}};
const jset = (k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
const uid = ()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const GOALBANK = "https://cap136.pages.dev/IEPGoalBank/";

/* ---------- records ---------- */
function blank(){
  return {id:uid(), created:Date.now(), updated:Date.now(),
    info:{student:"", grade:"", age:"", type:"initial", consent:"", planDate:"", chair:"", team:[], reason:"", cats:[]},
    plan:{}, assess:{}, parent:{answers:{}, by:"", date:""},
    summary:{interventions:[], reason:"", parent:"", obs:"", medical:"", results:"", needs:"", impl:""},
    elig:{checks:{}, every:{}, decision:{}, sld:{areas:[], method:"", exclude:{}, checks:{}}, basis:""}};
}
let REC = jget("etr:records", {});
let cur = jget("etr:cur", "");
if(!REC[cur]){ const ids = Object.keys(REC); cur = ids.length ? ids.sort((a,b)=>REC[b].updated-REC[a].updated)[0] : ""; }
if(!cur){ const r = blank(); REC[r.id] = r; cur = r.id; }
function S(){ return REC[cur]; }
const listeners = [];
let saveT;
function save(quiet){
  S().updated = Date.now();
  clearTimeout(saveT);
  saveT = setTimeout(()=>{ const ok = jset("etr:records", REC); jset("etr:cur", cur); flashSaved(ok); }, 250);
  if(!quiet) listeners.forEach(f=>f());
}
function onChange(f){ listeners.push(f); }
function records(){ return Object.values(REC).sort((a,b)=>b.updated-a.updated); }
function open(id){ if(REC[id]){ cur = id; jset("etr:cur", cur); listeners.forEach(f=>f("open")); } }
function newRecord(){ const r = blank(); REC[r.id] = r; cur = r.id; jset("etr:records", REC); jset("etr:cur", cur); listeners.forEach(f=>f("open")); }
function remove(id){ delete REC[id]; if(cur===id){ const ids = Object.keys(REC); if(ids.length) cur = ids[0]; else { const r = blank(); REC[r.id] = r; cur = r.id; } } jset("etr:records", REC); jset("etr:cur", cur); listeners.forEach(f=>f("open")); }
function flashSaved(ok){ $$(".saved-tag").forEach(t=>{ t.textContent = ok ? "Saved on this device" : "Not saved: this browser is full"; t.classList.add("show"); clearTimeout(t._h); t._h = setTimeout(()=>t.classList.remove("show"), 1600); }); }

/* ---------- names and placeholders ---------- */
let NM = Object.assign({ph:"[Student]"}, jget("etr:nameMode", {}));
function ph(){ return NM.ph || "[Student]"; }
function nameOut(text, once){
  let out = String(text||"");
  const want = once || ph();
  const n = (S().info.student||"").trim();
  if(n.length > 1 && n !== want) out = out.replace(new RegExp("(^|[^\\w])"+n.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"(?=$|[^\\w])","g"), (m,pre)=>pre+want);
  return out.split("[Student]").join(want);
}

/* ---------- scores ---------- */
function phi(z){ const t = 1/(1+0.2316419*Math.abs(z)), d = 0.3989423*Math.exp(-z*z/2); let p = d*t*(0.3193815+t*(-0.3565638+t*(1.781478+t*(-1.821256+t*1.330274)))); return z>0 ? 1-p : p; }
function pctOf(ss){ ss = +ss; if(!ss) return null; let p = Math.round(phi((ss-100)/15)*100); return Math.max(1, Math.min(99, p)); }
function ord(n){ const s = ["th","st","nd","rd"], v = n%100; return n+(s[(v-20)%10]||s[v]||s[0]); }
function rangeOf(ss){ ss = +ss; if(!ss) return ""; const R = jget("etr:ranges", D.RANGES); return (R.find(r=>ss>=r.min)||R[R.length-1]).label; }

/* ---------- helpers ---------- */
const areaLabel = k=>(D.AREAS[k]||{}).label || k;
const areaShort = k=>(D.AREAS[k]||{}).short || areaLabel(k);
const roleLabel = k=>(D.ROLES[k]||{}).label || k;
function planned(){ const p = S().plan; return Object.keys(D.AREAS).filter(k=>p[k] && p[k].on); }
function suggestedAreas(){ const s = new Set(); (S().info.cats||[]).forEach(c=>(D.CATS[c]||{areas:[]}).areas.forEach(a=>s.add(a))); return [...s]; }
function dueDate(){ const c = S().info.consent; if(!c) return ""; const d = new Date(c+"T12:00:00"); d.setDate(d.getDate()+60); return d.toLocaleDateString(undefined,{month:"short", day:"numeric", year:"numeric"}); }
function A(k){ const a = S().assess; return a[k] = a[k] || {role:(D.AREAS[k]||{roles:[""]}).roles[0], methods:[], scores:[], summary:"", needs:"", impl:""}; }
function lines(t){ return String(t||"").split(/\n+/).map(s=>s.replace(/^\s*[-•*\d.)]+\s*/,"").trim()).filter(Boolean); }
function bindInputs(root, obj, after){
  $$("[data-f]", root).forEach(el=>{
    const k = el.dataset.f;
    if(el.type==="checkbox") el.checked = !!obj[k]; else el.value = obj[k] ?? "";
    el.addEventListener(el.type==="checkbox"||el.tagName==="SELECT" ? "change" : "input", ()=>{ obj[k] = el.type==="checkbox" ? el.checked : el.value; save(true); if(after) after(k); listeners.forEach(f=>f("field")); });
  });
}
function autoGrow(root){ $$("textarea", root).forEach(t=>{ const g = ()=>{ t.style.height = "auto"; t.style.height = Math.max(t.scrollHeight+2, 72)+"px"; }; t.addEventListener("input", g); requestAnimationFrame(g); }); }
function copy(text, btn){
  const done = ()=>{ if(btn){ const t = btn.textContent; btn.textContent = "Copied"; setTimeout(()=>btn.textContent = t, 1400); } };
  if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, ()=>fallback()); else fallback();
  function fallback(){ const ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta); ta.select(); try{ document.execCommand("copy"); done(); }catch(e){} ta.remove(); }
}

/* =====================================================================
   SECTIONS: each has render(el) and a done() check
   ===================================================================== */
const SEC = {};

/* ---- 1. Student and evaluation ---- */
SEC.info = {title:"Student and evaluation", roles:["psych","is"], short:"Student",
 done(){ const i = S().info; return !!(i.student && i.cats.length); },
 render(el){
  const i = S().info;
  el.innerHTML = `
  <p class="help">Use initials or a student code. Every copy leaves the name out and puts <b>${esc(ph())}</b> in its place.</p>
  <div class="fields">
    <label class="field">Student initials or code<input data-f="student" placeholder="e.g. L.M. or Student A"></label>
    <label class="field">Grade<input data-f="grade" placeholder="e.g. 3"></label>
    <label class="field">Age at evaluation<input data-f="age" placeholder="e.g. 8 yrs 4 mo"></label>
    <label class="field">Type<select data-f="type"><option value="initial">Initial evaluation</option><option value="re">Reevaluation</option></select></label>
    <label class="field">Date of consent<input type="date" data-f="consent"></label>
    <label class="field">Date of planning<input type="date" data-f="planDate"></label>
    <label class="field">Team chairperson (role or name)<input data-f="chair" placeholder="e.g. School psychologist"></label>
    <div class="field due"><span class="lab">Due</span><b id="dueOut">${esc(dueDate()||"Add the date of consent")}</b><small>60 calendar days from consent. Check your district's timeline.</small></div>
    <label class="field wide">Reason for evaluation<textarea data-f="reason" placeholder="Why the team is evaluating, in plain language"></textarea></label>
  </div>
  <h3>Suspected disability (pick all the team is considering)</h3>
  <div class="chips" id="catChips">${Object.entries(D.CATS).map(([k,c])=>`<button type="button" class="chip" data-cat="${k}" aria-pressed="${i.cats.includes(k)}">${esc(c.label)}</button>`).join("")}</div>
  <h3>Team members</h3>
  <div id="teamList" class="rows"></div>
  <button type="button" class="btn ghost sm" id="addTeam">Add a team member</button>`;
  bindInputs(el, i, k=>{ if(k==="consent") $("#dueOut", el).textContent = dueDate()||"Add the date of consent"; });
  $("#catChips", el).onclick = e=>{ const b = e.target.closest("[data-cat]"); if(!b) return; const k = b.dataset.cat; i.cats = i.cats.includes(k) ? i.cats.filter(x=>x!==k) : [...i.cats, k]; b.setAttribute("aria-pressed", i.cats.includes(k)); save(); };
  const drawTeam = ()=>{ $("#teamList", el).innerHTML = i.team.map((t,n)=>`<div class="row"><select data-tr="${n}">${Object.entries(D.ROLES).map(([k,r])=>`<option value="${k}" ${t.role===k?"selected":""}>${esc(r.label)}</option>`).join("")}</select><input data-tn="${n}" value="${esc(t.name)}" placeholder="Name (optional)"><button type="button" class="x" data-tx="${n}" aria-label="Remove">×</button></div>`).join("") || `<p class="muted">No team members yet.</p>`; };
  drawTeam();
  $("#addTeam", el).onclick = ()=>{ i.team.push({role:"psych", name:""}); save(true); drawTeam(); };
  $("#teamList", el).addEventListener("input", e=>{ const n = e.target.dataset.tn; if(n!=null){ i.team[n].name = e.target.value; save(true); } });
  $("#teamList", el).addEventListener("change", e=>{ const n = e.target.dataset.tr; if(n!=null){ i.team[n].role = e.target.value; save(true); } });
  $("#teamList", el).addEventListener("click", e=>{ const n = e.target.dataset.tx; if(n!=null){ i.team.splice(+n,1); save(true); drawTeam(); } });
  autoGrow(el);
 }};

/* ---- 2. Evaluation planning ---- */
SEC.plan = {title:"Evaluation planning", roles:["psych","is","slp","ot","pt","nurse","bcba"], short:"Plan",
 done(){ return planned().length > 0; },
 render(el){
  const p = S().plan, sug = suggestedAreas();
  const order = [...sug, ...Object.keys(D.AREAS).filter(k=>!sug.includes(k))];
  el.innerHTML = `
  <p class="help">Check every area related to the suspected disability, who will assess it, and how. ${sug.length ? `Areas suggested for <b>${esc(S().info.cats.map(c=>D.CATS[c].label).join(", "))}</b> are marked.` : "Pick the suspected disability in the first step to see suggested areas."}</p>
  <div class="planlist">${order.map(k=>{ const a = D.AREAS[k], x = p[k] || {}; return `
    <div class="planrow${x.on?" on":""}" data-area="${k}">
      <label class="pon"><input type="checkbox" data-pon ${x.on?"checked":""}><span>${esc(a.label)}${sug.includes(k)?' <em class="sug">suggested</em>':""}</span></label>
      <select data-prole aria-label="Who assesses">${Object.entries(D.ROLES).filter(([r])=>r!=="parent").map(([r,R])=>`<option value="${r}" ${(x.role||a.roles[0])===r?"selected":""}>${esc(R.short)}</option>`).join("")}</select>
      <div class="pmeth">${D.METHODS.map((m,i)=>`<label class="mini"><input type="checkbox" data-pm="${i}" ${(x.methods||[]).includes(m)?"checked":""}>${esc(m)}</label>`).join("")}</div>
    </div>`; }).join("")}</div>`;
  el.onchange = e=>{
    const row = e.target.closest("[data-area]"); if(!row) return;
    const k = row.dataset.area, x = p[k] = p[k] || {on:false, role:D.AREAS[k].roles[0], methods:[]};
    if(e.target.matches("[data-pon]")){ x.on = e.target.checked; row.classList.toggle("on", x.on); }
    if(e.target.matches("[data-prole]")){ x.role = e.target.value; A(k).role = x.role; }
    if(e.target.matches("[data-pm]")){ const m = D.METHODS[+e.target.dataset.pm]; x.methods = e.target.checked ? [...new Set([...(x.methods||[]), m])] : (x.methods||[]).filter(y=>y!==m); A(k).methods = x.methods.slice(); }
    save();
 };
 }};

/* ---- 3. Assessments (Part 1: Individual Evaluator's Assessment) ---- */
function areaCard(k, opts){
  const a = A(k), area = D.AREAS[k];
  const div = document.createElement("div"); div.className = "acard"; div.dataset.area = k;
  if(opts && opts.collapsible) div.classList.add("collapsed");
  div.innerHTML = `
   <div class="ahead"><h3>${esc(area.label)}</h3><span class="who">${esc(roleLabel(a.role))}</span>${opts&&opts.collapsible?`<button type="button" class="btn ghost sm" data-tog>Open</button>`:""}</div>
   <div class="abody">
    <div class="sub">Evaluation methods</div>
    <div class="pmeth">${D.METHODS.map((m,i)=>`<label class="mini"><input type="checkbox" data-am="${i}" ${a.methods.includes(m)?"checked":""}>${esc(m)}</label>`).join("")}</div>
    <div class="sub">Scores <small class="muted">(standard scores: percentile and range fill in by themselves)</small></div>
    <div class="scores"></div>
    <button type="button" class="btn ghost sm" data-addscore>Add a score</button>
    <div class="sub">Summary of assessment results <small class="muted">(in language the parent will understand)</small></div>
    <div class="bank"><select data-stmt aria-label="Pick a sentence to add"><option value="">Add a sentence from the statement bank</option>${(D.STATEMENTS[k]||[]).map((s,i)=>`<option value="${i}">${esc(s.replace(/\{student\}/g, ph()).replace(/\{(\w+)\}/g,"___").slice(0,110))}</option>`).join("")}</select></div>
    <div class="fillbox" hidden></div>
    <textarea data-af="summary" placeholder="What the results show"></textarea>
    <div class="sub">Description of educational needs <small class="muted">(one per line; these become IEP goal ideas)</small></div>
    <textarea data-af="needs" placeholder="e.g. Decoding multisyllable words&#10;Starting work without adult prompts"></textarea>
    <div class="sub">Implications for instruction and progress monitoring</div>
    <div class="chips sm">${(D.IMPLICATIONS[k]||[]).map((s,i)=>`<button type="button" class="chip" data-impl="${i}">${esc(s)}</button>`).join("")}</div>
    <textarea data-af="impl" placeholder="How to teach it and how to measure progress"></textarea>
    <div class="row end"><select data-arole aria-label="Evaluator">${Object.entries(D.ROLES).filter(([r])=>r!=="parent").map(([r,R])=>`<option value="${r}" ${a.role===r?"selected":""}>${esc(R.label)}</option>`).join("")}</select><button type="button" class="btn ghost sm" data-copyarea>Copy this section</button></div>
   </div>`;
  const sc = $(".scores", div);
  const drawScores = ()=>{
    sc.innerHTML = a.scores.length ? `<div class="srow shead"><span>Test</span><span>Score name</span><span>Standard score</span><span>Percentile</span><span>Range</span><span></span></div>` + a.scores.map((s,n)=>{ const p = pctOf(s.score); return `<div class="srow" data-sn="${n}"><input list="tests-${k}" data-s="test" value="${esc(s.test)}" placeholder="Test"><input data-s="composite" value="${esc(s.composite)}" placeholder="e.g. Full Scale IQ"><input inputmode="numeric" data-s="score" value="${esc(s.score)}" placeholder="e.g. 85"><span class="calc">${p?ord(p):"–"}</span><span class="calc">${esc(rangeOf(s.score)||"–")}</span><button type="button" class="x" data-sx="${n}" aria-label="Remove">×</button></div>`; }).join("") + `<datalist id="tests-${k}">${(D.TESTS[k]||[]).map(t=>`<option value="${esc(t)}">`).join("")}</datalist>` : `<p class="muted">No scores yet. Add one, or skip if this area uses observation and interviews.</p>`;
  };
  drawScores();
  sc.addEventListener("input", e=>{ const r = e.target.closest("[data-sn]"); if(!r) return; const s = a.scores[+r.dataset.sn]; s[e.target.dataset.s] = e.target.value; if(e.target.dataset.s==="score"){ const p = pctOf(s.score), c = r.querySelectorAll(".calc"); c[0].textContent = p?ord(p):"–"; c[1].textContent = rangeOf(s.score)||"–"; } save(true); });
  sc.addEventListener("click", e=>{ const n = e.target.dataset.sx; if(n!=null){ a.scores.splice(+n,1); save(true); drawScores(); } });
  $("[data-addscore]", div).onclick = ()=>{ a.scores.push({test:"", composite:"", score:""}); save(true); drawScores(); const ins = sc.querySelectorAll("[data-s='test']"); if(ins.length) ins[ins.length-1].focus(); };
  $$("[data-af]", div).forEach(t=>{ t.value = a[t.dataset.af]||""; t.addEventListener("input", ()=>{ a[t.dataset.af] = t.value; save(true); listeners.forEach(f=>f("field")); }); });
  div.addEventListener("change", e=>{
    if(e.target.matches("[data-am]")){ const m = D.METHODS[+e.target.dataset.am]; a.methods = e.target.checked ? [...new Set([...a.methods, m])] : a.methods.filter(x=>x!==m); save(true); }
    if(e.target.matches("[data-arole]")){ a.role = e.target.value; $(".who", div).textContent = roleLabel(a.role); save(); }
  });
  /* statement bank: pick a sentence, fill its blanks, add it */
  const fb = $(".fillbox", div);
  $("[data-stmt]", div).onchange = e=>{
    const i = e.target.value; if(i===""){ fb.hidden = true; return; }
    const tpl = D.STATEMENTS[k][+i];
    const keys = [...new Set((tpl.match(/\{(\w+)\}/g)||[]).map(x=>x.slice(1,-1)).filter(x=>x!=="student"))];
    const s0 = a.scores.find(s=>s.score) || {};
    const pre = {test:s0.test||"", composite:s0.composite||"", score:s0.score||"", range:rangeOf(s0.score), pct:pctOf(s0.score)?ord(pctOf(s0.score)):"", pctn:pctOf(s0.score)||""};
    const LAB = {test:"Test", composite:"Score name", score:"Score", range:"Range", pct:"Percentile", pctn:"Out of 100", pct2:"Percent", strength:"Strength", weakness:"Weakness", wcpm:"Words correct per minute", benchmark:"Benchmark", can:"Can do", cannot:"Has difficulty with", months:"Months", rate:"Rate (e.g. slow, steady)", count:"Number", mode:"Way of communicating", rater:"Who rated (e.g. teacher and parent)", level:"Level (e.g. at-risk, clinically significant)", behavior:"Behavior", freq:"How often", freq2:"How often with support", period:"Per (day, hour, class)", setting:"When or where", feeling:"Feeling", supports:"What helps", func:"Function (e.g. escape, attention)", support:"Support", grasp:"Grasp", sensory:"Sensory input", date:"Date", diagnosis:"Diagnosis", source:"Reported by", impact:"Effect at school", med:"Medication", goal:"Goal", minutes:"Minutes", peer:"Peer percent", grades:"Grades"};
    fb.hidden = false;
    fb.innerHTML = `<p class="preview">${esc(tpl).replace(/\{student\}/g, esc(ph())).replace(/\{(\w+)\}/g,(m,x)=>`<mark data-k="${x}">${esc(pre[x]||LAB[x]||x)}</mark>`)}</p>
      <div class="fields tight">${keys.map(x=>`<label class="field">${esc(LAB[x]||x)}<input data-blank="${x}" value="${esc(pre[x]||"")}"></label>`).join("")}</div>
      <div class="row"><button type="button" class="btn primary sm" data-addstmt>Add to summary</button><button type="button" class="btn ghost sm" data-cancelstmt>Cancel</button></div>`;
    fb.oninput = ev=>{ const x = ev.target.dataset.blank; if(!x) return; if(x==="score"){ const p = pctOf(ev.target.value); const set=(kk,v)=>{ const inp = fb.querySelector(`[data-blank="${kk}"]`); if(inp) inp.value = v; fb.querySelectorAll(`mark[data-k="${kk}"]`).forEach(m=>m.textContent = v||LAB[kk]); }; set("range", rangeOf(ev.target.value)); set("pct", p?ord(p):""); set("pctn", p||""); } fb.querySelectorAll(`mark[data-k="${x}"]`).forEach(m=>m.textContent = ev.target.value || LAB[x] || x); };
    $("[data-cancelstmt]", fb).onclick = ()=>{ fb.hidden = true; e.target.value = ""; };
    $("[data-addstmt]", fb).onclick = ()=>{
      const vals = {}; $$("[data-blank]", fb).forEach(inp=>vals[inp.dataset.blank] = inp.value.trim());
      const sent = tpl.replace(/\{student\}/g, "[Student]").replace(/\{(\w+)\}/g,(m,x)=>vals[x] || "___");
      const ta = $("[data-af='summary']", div); ta.value = (ta.value.trim() ? ta.value.trim()+" " : "") + sent; a.summary = ta.value; ta.dispatchEvent(new Event("input"));
      fb.hidden = true; e.target.value = "";
    };
  };
  div.addEventListener("click", e=>{
    const im = e.target.closest("[data-impl]");
    if(im){ const ta = $("[data-af='impl']", div), s = D.IMPLICATIONS[k][+im.dataset.impl]; if(!ta.value.includes(s)){ ta.value = (ta.value.trim() ? ta.value.trim()+"\n" : "") + s; a.impl = ta.value; ta.dispatchEvent(new Event("input")); } }
    if(e.target.closest("[data-copyarea]")) copy(nameOut(areaText(k)), e.target.closest("[data-copyarea]"));
    if(e.target.closest("[data-tog]")){ div.classList.toggle("open"); e.target.closest("[data-tog]").textContent = div.classList.contains("open") ? "Close" : "Open"; }
  });
  autoGrow(div);
  return div;
}
SEC.assess = {title:"Assessments (Part 1)", roles:["psych","is","slp","ot","pt","nurse","bcba","gened"], short:"Assess",
 done(){ const pl = planned(); return pl.length>0 && pl.every(k=>(S().assess[k]||{}).summary); },
 render(el, opts){
  const role = opts && opts.role, pl = planned().filter(k=>!role || role==="all" || A(k).role===role);
  el.innerHTML = pl.length ? "" : `<p class="empty">${planned().length ? "No areas are assigned to this team member." : "No areas planned yet. Check the areas in Evaluation planning first."}</p>`;
  pl.forEach(k=>el.appendChild(areaCard(k, opts)));
 }};

/* ---- 4. Parent input ---- */
SEC.parent = {title:"Parent input", roles:["parent","psych","is"], short:"Parent",
 done(){ const a = S().parent.answers; return Object.values(a).some(v=>(v||"").trim()); },
 render(el){
  const p = S().parent;
  el.innerHTML = `
  <p class="help">Fill this in with the parent, or print the questions to send home. Their answers can go straight into the team summary.</p>
  <div class="fields">
    <label class="field">Shared by<input data-f="by" placeholder="e.g. Mother, foster parent"></label>
    <label class="field">Date<input type="date" data-f="date"></label>
  </div>
  ${D.PARENT_Q.map(q=>`<label class="field wide pq">${esc(q.q)}<textarea data-pq="${q.k}"></textarea></label>`).join("")}
  <div class="row"><button type="button" class="btn primary sm" data-touse>Put this in the team summary</button><button type="button" class="btn ghost sm" data-printq>Print the questions for home</button></div>`;
  bindInputs(el, p);
  $$("[data-pq]", el).forEach(t=>{ t.value = p.answers[t.dataset.pq]||""; t.addEventListener("input", ()=>{ p.answers[t.dataset.pq] = t.value; save(true); }); });
  $("[data-touse]", el).onclick = e=>{ S().summary.parent = parentText(); save(); e.target.textContent = "Added to the team summary"; setTimeout(()=>e.target.textContent = "Put this in the team summary", 1600); };
  $("[data-printq]", el).onclick = ()=>printHTML(`<h1>Parent input for the evaluation team</h1><p>Please share anything that will help the team understand your child. Write as much or as little as you like.</p>${D.PARENT_Q.map(q=>`<h3>${esc(q.q)}</h3><div class="lines"></div>`).join("")}`);
  autoGrow(el);
 }};
function parentText(){ const p = S().parent, by = p.by ? p.by : "The parent"; return D.PARENT_Q.filter(q=>(p.answers[q.k]||"").trim()).map(q=>`${q.q.replace(/\?.*$/,"")}: ${p.answers[q.k].trim()}`).join("\n") ? `${by} shared the following${p.date?` on ${p.date}`:""}.\n` + D.PARENT_Q.filter(q=>(p.answers[q.k]||"").trim()).map(q=>`- ${q.q} ${p.answers[q.k].trim()}`).join("\n") : ""; }

/* ---- 5. Team summary ---- */
SEC.summary = {title:"Team summary", roles:["psych","is"], short:"Summary",
 done(){ const s = S().summary; return !!(s.results && s.needs); },
 render(el){
  const s = S().summary;
  el.innerHTML = `
  <h3>Interventions summary</h3>
  <p class="help">For an initial evaluation: the intervention, how many weeks, how often, results compared with baseline, and the decision. For a reevaluation: the same if extra interventions were given, or a note that the IEP supports were enough.</p>
  <div id="ivList" class="ivlist"></div>
  <button type="button" class="btn ghost sm" id="addIv">Add an intervention</button>
  <div class="fields">
    <label class="field wide">Reason(s) for evaluation<textarea data-f="reason" placeholder="Leave blank to use the reason from the first step"></textarea></label>
    <label class="field wide">Summary of information provided by the parents<textarea data-f="parent"></textarea></label>
    <label class="field wide">Summary of observations<textarea data-f="obs"></textarea></label>
    <label class="field wide">Medical information<textarea data-f="medical"></textarea></label>
  </div>
  <div class="row"><h3 style="margin:0">Combined results, needs and implications</h3><button type="button" class="btn ghost sm" id="pullAreas">Fill from the assessments</button></div>
  <div class="fields">
    <label class="field wide">Summary of assessment results<textarea data-f="results"></textarea></label>
    <label class="field wide">Description of educational needs<textarea data-f="needs"></textarea></label>
    <label class="field wide">Implications for instruction and progress monitoring<textarea data-f="impl"></textarea></label>
  </div>`;
  bindInputs(el, s);
  const drawIv = ()=>{ $("#ivList", el).innerHTML = s.interventions.map((v,n)=>`<div class="ivrow" data-iv="${n}"><input data-v="what" value="${esc(v.what)}" placeholder="Intervention"><input data-v="weeks" value="${esc(v.weeks)}" placeholder="Weeks"><input data-v="intensity" value="${esc(v.intensity)}" placeholder="How often / how long"><input data-v="result" value="${esc(v.result)}" placeholder="Results vs. baseline"><input data-v="decision" value="${esc(v.decision)}" placeholder="Decision"><button type="button" class="x" data-ivx="${n}" aria-label="Remove">×</button></div>`).join("") || `<p class="muted">No interventions listed yet.</p>`; };
  drawIv();
  $("#addIv", el).onclick = ()=>{ s.interventions.push({what:"",weeks:"",intensity:"",result:"",decision:""}); save(true); drawIv(); };
  $("#ivList", el).addEventListener("input", e=>{ const r = e.target.closest("[data-iv]"); if(r){ s.interventions[+r.dataset.iv][e.target.dataset.v] = e.target.value; save(true); } });
  $("#ivList", el).addEventListener("click", e=>{ const n = e.target.dataset.ivx; if(n!=null){ s.interventions.splice(+n,1); save(true); drawIv(); } });
  $("#pullAreas", el).onclick = ()=>{
    const pl = planned();
    s.results = pl.filter(k=>A(k).summary).map(k=>`${areaLabel(k)}: ${A(k).summary.trim()}`).join("\n\n");
    s.needs = pl.flatMap(k=>lines(A(k).needs).map(n=>`- ${n} (${areaShort(k)})`)).join("\n");
    s.impl = pl.flatMap(k=>lines(A(k).impl).map(n=>`- ${n}`)).join("\n");
    if(!s.parent) s.parent = parentText();
    SEC.summary.render(el); save();
  };
  autoGrow(el);
 }};

/* ---- 6. Eligibility ---- */
SEC.elig = {title:"Eligibility", roles:["psych","is"], short:"Eligibility",
 done(){ const e = S().elig, cats = S().info.cats; return cats.length>0 && cats.every(c=>e.decision[c]) && !!e.basis; },
 render(el){
  const E = S().elig, cats = S().info.cats;
  if(!cats.length){ el.innerHTML = `<p class="empty">Pick the suspected disability in the first step.</p>`; return; }
  el.innerHTML = `
  <p class="help">Go through each suspected category as a team. These are plain-language summaries for discussion; check the full definitions in OAC 3301-51-01 and your district's procedures.</p>
  ${cats.map(c=>{ const C = D.CATS[c], ch = E.checks[c] = E.checks[c]||{}, ev = E.every[c] = E.every[c]||{}; return `
    <div class="ecard" data-cat="${c}">
      <div class="ahead"><h3>${esc(C.label)}</h3>
        <select data-dec aria-label="Team decision"><option value="">Team decision…</option><option value="yes" ${E.decision[c]==="yes"?"selected":""}>Meets the criteria</option><option value="no" ${E.decision[c]==="no"?"selected":""}>Does not meet the criteria</option></select></div>
      <div class="checks">${C.criteria.map((t,i)=>/:$/.test(t) ? `<p class="lead">${esc(t)}</p>` : `<label><input type="checkbox" data-ck="${i}" ${ch[i]?"checked":""}><span>${esc(t)}</span></label>`).join("")}</div>
      <div class="checks every">${D.EVERY.map((t,i)=>`<label><input type="checkbox" data-ev="${i}" ${ev[i]?"checked":""}><span>${esc(t)}</span></label>`).join("")}</div>
    </div>`; }).join("")}
  ${cats.includes("sld") ? sldBlock(E.sld) : ""}
  <div class="row"><h3 style="margin:0">Basis for eligibility determination</h3><button type="button" class="btn ghost sm" id="draftBasis">Write a first draft</button></div>
  <p class="help">Say how the disability affects progress in the general education curriculum.</p>
  <textarea id="basis" placeholder="The team's reasons for its decision"></textarea>`;
  el.onchange = e=>{
    const card = e.target.closest("[data-cat]");
    if(card){ const c = card.dataset.cat;
      if(e.target.matches("[data-dec]")) E.decision[c] = e.target.value;
      if(e.target.matches("[data-ck]")) E.checks[c][e.target.dataset.ck] = e.target.checked;
      if(e.target.matches("[data-ev]")) E.every[c][e.target.dataset.ev] = e.target.checked;
      save(); return; }
    const L = E.sld;
    if(e.target.matches("[data-sa]")){ const v = D.SLD_AREAS[+e.target.dataset.sa]; L.areas = e.target.checked ? [...new Set([...L.areas, v])] : L.areas.filter(x=>x!==v); save(); }
    if(e.target.matches("[data-sx]")){ L.exclude[e.target.dataset.sx] = e.target.checked; save(); }
    if(e.target.matches("[data-sc]")){ L.checks[e.target.dataset.sc] = e.target.checked; save(); }
    if(e.target.matches("[name=sldm]")){ L.method = e.target.value; save(); }
 };
  const b = $("#basis", el); b.value = E.basis||""; b.addEventListener("input", ()=>{ E.basis = b.value; save(true); listeners.forEach(f=>f("field")); });
  $("#draftBasis", el).onclick = ()=>{
    const yes = cats.filter(c=>E.decision[c]==="yes"), no = cats.filter(c=>E.decision[c]==="no");
    let t = "";
    yes.forEach(c=>{ const C = D.CATS[c], met = C.criteria.filter((x,i)=>E.checks[c]&&E.checks[c][i]); t += `The team agrees that [Student] meets the criteria for ${C.label.replace(/ \(.*\)$/,"").toLowerCase()}. ${met.length ? "Evidence shows: "+met.map(x=>x.charAt(0).toLowerCase()+x.slice(1)).join("; ")+". " : ""}This disability affects [Student]'s progress in the general education curriculum by ___. [Student] needs specially designed instruction in ___.\n\n`; });
    no.forEach(c=>{ t += `The team agrees that [Student] does not meet the criteria for ${D.CATS[c].label.replace(/ \(.*\)$/,"").toLowerCase()} because ___.\n\n`; });
    if(!t) t = "Pick the team decision for each category first, then write the reasons here.";
    b.value = (b.value.trim() ? b.value.trim()+"\n\n" : "") + t.trim(); E.basis = b.value; save(); b.dispatchEvent(new Event("input"));
  };
  autoGrow(el);
 }};
function sldBlock(L){
  return `<div class="ecard sld"><div class="ahead"><h3>Specific learning disability documentation</h3></div>
    <p class="lead">Areas where the child does not achieve adequately:</p>
    <div class="checks cols">${D.SLD_AREAS.map((t,i)=>`<label><input type="checkbox" data-sa="${i}" ${L.areas.includes(t)?"checked":""}><span>${esc(t)}</span></label>`).join("")}</div>
    <p class="lead">Method the district uses:</p>
    <div class="checks"><label><input type="radio" name="sldm" value="rti" ${L.method==="rti"?"checked":""}><span>Response to scientific, research-based intervention</span></label><label><input type="radio" name="sldm" value="psw" ${L.method==="psw"?"checked":""}><span>Pattern of strengths and weaknesses</span></label></div>
    <p class="lead">The findings are not primarily the result of:</p>
    <div class="checks cols">${D.SLD_EXCLUDE.map((t,i)=>`<label><input type="checkbox" data-sx="${i}" ${L.exclude[i]?"checked":""}><span>${esc(t)}</span></label>`).join("")}</div>
    <p class="lead">Also documented:</p>
    <div class="checks">${D.SLD_CHECKS.map((t,i)=>`<label><input type="checkbox" data-sc="${i}" ${L.checks[i]?"checked":""}><span>${esc(t)}</span></label>`).join("")}</div></div>`;
}

/* ---- 7. Needs to IEP goals ---- */
function needsList(){
  const out = [];
  planned().forEach(k=>lines(A(k).needs).forEach(n=>out.push({need:n, area:k})));
  if(!out.length) lines(S().summary.needs).forEach(n=>out.push({need:n.replace(/\s*\([^)]*\)\s*$/,""), area:""}));
  return out;
}
function goalLink(n){ const words = n.need.toLowerCase().replace(/[^a-z0-9 ]/g," ").split(/\s+/).filter(w=>w.length>3 && !/^(with|without|when|that|their|from|into|during|given|adult|prompts?|using)$/.test(w)).slice(0,3).join(" "); const ga = (D.AREAS[n.area]||{}).goal || ""; return GOALBANK+"?q="+encodeURIComponent(words)+(ga?"&area="+ga:""); }
SEC.needs = {title:"Needs to IEP goals", roles:["is","psych","slp","ot","pt"], short:"Goals",
 done(){ return needsList().length > 0; },
 render(el){
  const L = needsList();
  el.innerHTML = `
  <p class="help">Every educational need from the assessments, ready for the IEP team. "Find goals" opens the IEP Goal Bank already searching for that need.</p>
  ${L.length ? `<div class="needs">${L.map((n,i)=>`<div class="need"><span class="nn">${esc(nameOut(n.need))}</span><span class="na">${esc(n.area?areaShort(n.area):"Team summary")}</span><a class="btn ghost sm" href="${esc(goalLink(n))}" target="_blank" rel="noopener">Find goals</a></div>`).join("")}</div>
  <div class="row"><button type="button" class="btn primary sm" data-copyneeds>Copy the needs list</button><a class="btn ghost sm" href="${GOALBANK}" target="_blank" rel="noopener">Open the IEP Goal Bank</a></div>` : `<p class="empty">No needs yet. Add them under "Description of educational needs" in each assessment, one per line.</p>`}`;
  const c = $("[data-copyneeds]", el); if(c) c.onclick = ()=>copy(L.map(n=>`- ${nameOut(n.need)}${n.area?` (${areaShort(n.area)})`:""}`).join("\n"), c);
 }};

/* ---- 8. Report (copy or print) ---- */
function areaText(k){
  const a = A(k);
  let t = `${areaLabel(k).toUpperCase()}\nEvaluator: ${roleLabel(a.role)}\n`;
  if(a.methods.length) t += `Evaluation methods: ${a.methods.join(", ")}\n`;
  const sc = a.scores.filter(s=>s.test||s.score);
  if(sc.length) t += `Scores:\n${sc.map(s=>{ const p = pctOf(s.score); return `  ${[s.test, s.composite].filter(Boolean).join(", ")}: ${s.score||"–"}${p?` (${ord(p)} percentile, ${rangeOf(s.score)})`:""}`; }).join("\n")}\n`;
  if(a.summary) t += `Summary of assessment results: ${a.summary.trim()}\n`;
  if(a.needs) t += `Description of educational needs:\n${lines(a.needs).map(n=>"  - "+n).join("\n")}\n`;
  if(a.impl) t += `Implications for instruction and progress monitoring:\n${lines(a.impl).map(n=>"  - "+n).join("\n")}\n`;
  return t;
}
function reportText(){
  const r = S(), i = r.info, s = r.summary, E = r.elig;
  let t = `EVALUATION TEAM REPORT (DRAFT)\nStudent: [Student]   Grade: ${i.grade||""}   Age: ${i.age||""}\n${i.type==="re"?"Reevaluation":"Initial evaluation"}${i.consent?`   Consent: ${i.consent}   Due: ${dueDate()}`:""}\n`;
  if(i.cats.length) t += `Suspected disability: ${i.cats.map(c=>D.CATS[c].label).join(", ")}\n`;
  if(i.team.length) t += `Team: ${i.team.map(m=>roleLabel(m.role)+(m.name?` (${m.name})`:"")).join("; ")}\n`;
  t += `\nPART 1: INDIVIDUAL EVALUATOR'S ASSESSMENTS\n\n` + (planned().map(areaText).join("\n") || "(No areas planned yet)\n");
  t += `\nPART 2: TEAM SUMMARY\n`;
  if(s.interventions.length) t += `\nInterventions summary:\n${s.interventions.map(v=>`  - ${v.what||"Intervention"}: ${v.weeks?v.weeks+" weeks, ":""}${v.intensity||""}${v.result?". Results: "+v.result:""}${v.decision?". Decision: "+v.decision:""}`).join("\n")}\n`;
  const reason = s.reason || i.reason; if(reason) t += `\nReason(s) for evaluation: ${reason.trim()}\n`;
  if(s.parent) t += `\nSummary of information provided by the parents:\n${s.parent.trim()}\n`;
  if(s.obs) t += `\nSummary of observations: ${s.obs.trim()}\n`;
  if(s.medical) t += `\nMedical information: ${s.medical.trim()}\n`;
  if(s.results) t += `\nSummary of assessment results:\n${s.results.trim()}\n`;
  if(s.needs) t += `\nDescription of educational needs:\n${s.needs.trim()}\n`;
  if(s.impl) t += `\nImplications for instruction and progress monitoring:\n${s.impl.trim()}\n`;
  if(i.cats.includes("sld")){ const L = E.sld; t += `\nSPECIFIC LEARNING DISABILITY DOCUMENTATION\n${L.areas.length?`Areas: ${L.areas.join(", ")}\n`:""}${L.method?`Method: ${L.method==="rti"?"Response to scientific, research-based intervention":"Pattern of strengths and weaknesses"}\n`:""}${Object.keys(L.exclude).filter(k=>L.exclude[k]).length?`Not primarily the result of: ${Object.keys(L.exclude).filter(k=>L.exclude[k]).map(k=>D.SLD_EXCLUDE[k].toLowerCase()).join(", ")}\n`:""}`; }
  t += `\nELIGIBILITY\n${i.cats.map(c=>`${D.CATS[c].label}: ${E.decision[c]==="yes"?"Meets the criteria":E.decision[c]==="no"?"Does not meet the criteria":"Not decided"}`).join("\n")}\n`;
  if(E.basis) t += `\nBasis for eligibility determination:\n${E.basis.trim()}\n`;
  return t;
}
SEC.report = {title:"Report", roles:["psych","is","slp","ot","pt","nurse","bcba","gened"], short:"Report",
 done(){ return false; },
 render(el){
  el.innerHTML = `
  <div class="namebox">
    <label class="field">Put this where the name goes<input id="nmPh" value="${esc(ph())}"></label>
    <p class="help">After you paste into your district's system or a document, use Find and replace: find <code>${esc(ph())}</code> and replace it with the student's name.</p>
    <div class="row"><input id="nmOnce" placeholder="Or type a name for one copy only (not saved)"><button type="button" class="btn ghost sm" id="copyOnce">Copy with this name</button></div>
  </div>
  <details class="rangebox"><summary>Score range labels (change them to match your test manual)</summary>
    <div class="rows" id="rangeRows"></div><div class="row"><button type="button" class="btn ghost sm" id="rangeReset">Back to the starting labels</button></div></details>
  <div class="row"><button type="button" class="btn primary" id="copyAll">Copy the whole report</button><button type="button" class="btn ghost" id="printAll">Print</button></div>
  <pre class="report" id="repOut"></pre>`;
  const draw = ()=>{ $("#repOut", el).textContent = nameOut(reportText()); };
  draw();
  const drawRanges = ()=>{ const R = jget("etr:ranges", D.RANGES); $("#rangeRows", el).innerHTML = R.map((r,n)=>`<div class="row"><span style="flex:0 0 110px">${n===0?r.min+" and up":r.min+" to "+(R[n-1].min-1)}</span><input data-rl="${n}" value="${esc(r.label)}"></div>`).join(""); };
  drawRanges();
  $("#rangeRows", el).oninput = e=>{ const n = e.target.dataset.rl; if(n==null) return; const R = jget("etr:ranges", D.RANGES).map(x=>({...x})); R[+n].label = e.target.value; jset("etr:ranges", R); draw(); };
  $("#rangeReset", el).onclick = ()=>{ try{ localStorage.removeItem("etr:ranges"); }catch(e){} drawRanges(); draw(); };
  $("#nmPh", el).oninput = e=>{ NM.ph = e.target.value; jset("etr:nameMode", NM); draw(); };
  $("#copyAll", el).onclick = e=>copy(nameOut(reportText()), e.target);
  $("#copyOnce", el).onclick = e=>{ const n = $("#nmOnce", el).value.trim(); if(!n) return; copy(nameOut(reportText(), n), e.target); $("#nmOnce", el).value = ""; };
  $("#printAll", el).onclick = ()=>printHTML(`<pre style="white-space:pre-wrap;font:12pt/1.5 Georgia,serif">${esc(nameOut(reportText()))}</pre>`);
 }};

function printHTML(html){
  const w = window.open("", "_blank"); if(!w) return;
  w.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>ETR</title><style>body{font:12pt/1.5 Georgia,serif;margin:.8in}h1{font-size:18pt}h3{font-size:12pt;margin:18pt 0 4pt}.lines{height:1.1in;border-bottom:1px solid #999;background:repeating-linear-gradient(transparent 0 .32in,#ccc .32in calc(.32in + 1px))}</style></head><body>${html}<script>setTimeout(()=>print(),300)<\/script></body></html>`);
  w.document.close();
}

const ORDER = ["info","plan","assess","parent","summary","elig","needs","report"];
return {areaShort, S, save, onChange, records, open, newRecord, remove, SEC, ORDER, nameOut, reportText, ph, planned, dueDate, esc, $, $$, roleLabel, areaLabel, copy, GOALBANK};
})();
