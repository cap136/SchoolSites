(function(){
"use strict";
const TW = c => "https://cdn.jsdelivr.net/gh/jdecked/twemoji@15.0.3/assets/72x72/" + c + ".png";
const pic = v => !v ? "" : (/^https?:|^data:/.test(v) ? fixDrive(v) : TW(v));
function fixDrive(u){ // turn a Google Drive share link into a direct picture link
  const m = u.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?.*id=)([\w-]+)/);
  return m ? "https://drive.google.com/thumbnail?id=" + m[1] + "&sz=w400" : u;
}
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const split = s => String(s || "").split(",").map(x => x.trim()).filter(Boolean);

/* ---------- data ---------- */
const D = window.RDATA;
const REINF = D.reinforcers.map((r,i) => ({id:"r"+i,name:r[0],cat:r[1],interests:split(r[2]),sensory:split(r[3]),grades:split(r[4]),time:r[5],sat:r[6],cost:r[7],how:r[8],caution:r[9],img:r[10],status:r[11]}));
const BASE_TOKENS = D.tokens.map((t,i) => ({id:"t"+i,set:t[0],interest:t[1],name:t[2],img:t[3]}));
const INTERESTS = D.interests.map(r => ({interest:r[0],ideas:r[1],set:r[2],themes:r[3],example:r[4]}));
const GRADE_ORDER = ["Birth–PreK","K–2","3–5","6–8","9–12"];
const TIME_ORDER = ["Instant (seconds)","Quick (1–2 min)","Short (3–5 min)","Long (10+ min)","Delayed (end of day/week)"];

/* ---------- saved state (this device) ---------- */
const KEY = "reinforcers.v1";
const DEFAULT = {
  tab:"reinforcers", title:"Reinforcers", pin:"1234", showStatus:true, showCautions:true,
  rf:{q:"",interest:"",cat:"",sensory:"",grade:"",time:"",cost:""},
  tk:{q:"",interest:""},
  myTokens:[], hiddenTokens:[],
  board:newBoard(), boards:{}, current:"",
  saveMode:"device", sheetUrl:"", updatedAt:0
};
// What goes to the sheet (search filters and the open tab stay on each device).
const SYNC_KEYS = ["title","pin","showStatus","showCautions","myTokens","board","boards","current"];
const pick = o => { const r = {}; SYNC_KEYS.forEach(k => r[k] = o[k]); return r; };
function newBoard(){ return {type:"token",title:"",tokenSet:"Stars (generic)",mix:[],count:5,copies:"auto",first:"",firstImg:"",items:[]}; }
let S;
try { S = Object.assign(structuredClone(DEFAULT), JSON.parse(localStorage.getItem(KEY) || "{}")); }
catch(e){ S = structuredClone(DEFAULT); }
S.board = Object.assign(newBoard(), S.board);
let saveT;
function save(){
  clearTimeout(saveT);
  saveT = setTimeout(() => {
    if (S.current && S.boards[S.current]) S.boards[S.current] = structuredClone(S.board);
    const snap = JSON.stringify(pick(S));
    const changed = snap !== lastSynced;
    if (changed) S.updatedAt = Date.now();
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e){}
    if (changed && S.saveMode === "sheet" && S.sheetUrl) schedulePush();
  }, 250);
}

/* ---------- Google Sheet sync (optional) ---------- */
let lastSynced = JSON.stringify(pick(S)), pushT, syncing = false;
function syncMsg(text, cls){
  const el = $("#syncStatus"); if (el){ el.textContent = text; el.className = "small-text " + (cls || ""); }
  const dot = $("#syncDot"); if (dot) dot.textContent = S.saveMode === "sheet" && S.sheetUrl ? text : "";
}
function schedulePush(){ clearTimeout(pushT); syncMsg("Saving to sheet..."); pushT = setTimeout(push, 1200); }
async function push(){
  if (S.saveMode !== "sheet" || !S.sheetUrl) return;
  const body = JSON.stringify({updatedAt:S.updatedAt, data:pick(S)});
  try {
    const res = await fetch(S.sheetUrl, {method:"POST", body}); // plain text body keeps Google happy
    const j = await res.json();
    if (!j.ok) throw new Error(j.error || "Sheet said no");
    lastSynced = JSON.stringify(pick(S));
    if (j.kept === "sheet" && j.data){ apply(j.data, j.updatedAt); syncMsg("Got newer changes from the sheet", "ok"); }
    else syncMsg("Saved to sheet", "ok");
  } catch(e){ syncMsg("Couldn't reach the sheet. Changes are kept on this device and will save when it's back.", "err"); }
}
async function pull(quiet){
  if (S.saveMode !== "sheet" || !S.sheetUrl || syncing) return false;
  syncing = true;
  try {
    const res = await fetch(S.sheetUrl + (S.sheetUrl.includes("?") ? "&" : "?") + "t=" + Date.now());
    const j = await res.json();
    if (!j.ok) throw new Error(j.error || "Sheet said no");
    if (j.data && j.updatedAt > S.updatedAt){ apply(j.data, j.updatedAt); syncMsg("Up to date with sheet", "ok"); }
    else if (!j.data || j.updatedAt < S.updatedAt){ await push(); }
    else syncMsg("Up to date with sheet", "ok");
    return true;
  } catch(e){
    if (!quiet) syncMsg("Couldn't reach that link. Check that it ends in /exec and was deployed with access set to Anyone.", "err");
    return false;
  } finally { syncing = false; }
}
function apply(data, updatedAt){
  SYNC_KEYS.forEach(k => { if (data[k] !== undefined) S[k] = data[k]; });
  S.board = Object.assign(newBoard(), S.board);
  S.updatedAt = updatedAt;
  lastSynced = JSON.stringify(pick(S));
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e){}
  if ($("#screen") && $("#screen").hidden) boot();
}
// When you come back to the site (or switch from phone to computer), grab the latest.
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") pull(true); });
function toast(msg){ const t=$("#toast"); t.textContent=msg; t.hidden=false; clearTimeout(t._h); t._h=setTimeout(()=>t.hidden=true,1800); }

function allTokens(){ return BASE_TOKENS.concat(S.myTokens.map(t => Object.assign({set:"My tokens",interest:"Any"},t))); }
function tokenById(id){ return allTokens().find(t => t.id === id); }

/* ---------- tabs ---------- */
function showTab(t){
  S.tab = t; save();
  document.querySelectorAll(".tab").forEach(b => b.classList.toggle("on", b.dataset.tab === t));
  document.querySelectorAll(".panel").forEach(p => p.classList.toggle("on", p.id === "tab-" + t));
  if (t === "board") renderBoard();
  window.scrollTo(0,0);
}
document.querySelectorAll(".tab").forEach(b => b.onclick = () => showTab(b.dataset.tab));

const titleEl = $("#siteTitle");
titleEl.textContent = S.title; document.title = S.title;
titleEl.addEventListener("keydown", e => { if (e.key === "Enter"){ e.preventDefault(); titleEl.blur(); }});
titleEl.addEventListener("blur", () => { S.title = titleEl.textContent.trim() || "Reinforcers"; titleEl.textContent = S.title; document.title = S.title; save(); });

/* ---------- Reinforcers ---------- */
function fillSelect(el, label, values, cur){
  el.innerHTML = `<option value="">${label}: all</option>` + values.map(v => `<option${v===cur?" selected":""}>${esc(v)}</option>`).join("");
}
function uniq(arr){ return [...new Set(arr)]; }
const allInterests = uniq(REINF.flatMap(r => r.interests).concat(INTERESTS.map(i=>i.interest))).filter(x => x !== "Any").sort();
function setupRf(){
  fillSelect($("#rfInterest"),"Interest",allInterests,S.rf.interest);
  fillSelect($("#rfCategory"),"Category",uniq(REINF.map(r=>r.cat)),S.rf.cat);
  fillSelect($("#rfSensory"),"Sensory",uniq(REINF.flatMap(r=>r.sensory)).sort(),S.rf.sensory);
  fillSelect($("#rfGrade"),"Grade",GRADE_ORDER,S.rf.grade);
  fillSelect($("#rfTime"),"Time",TIME_ORDER,S.rf.time);
  fillSelect($("#rfCost"),"Cost",["Free","$","$$"],S.rf.cost);
  $("#rfSearch").value = S.rf.q;
}
const rfMap = {rfSearch:"q",rfInterest:"interest",rfCategory:"cat",rfSensory:"sensory",rfGrade:"grade",rfTime:"time",rfCost:"cost"};
Object.keys(rfMap).forEach(id => $("#"+id).addEventListener("input", e => { S.rf[rfMap[id]] = e.target.value; save(); renderRf(); }));
$("#rfClear").onclick = () => { S.rf = structuredClone(DEFAULT.rf); setupRf(); save(); renderRf(); };

function renderRf(){
  const f = S.rf, q = f.q.toLowerCase();
  const list = REINF.filter(r =>
    (!q || [r.name,r.cat,r.how,r.interests.join(" "),r.sensory.join(" ")].join(" ").toLowerCase().includes(q)) &&
    (!f.interest || r.interests.includes(f.interest)) &&
    (!f.cat || r.cat === f.cat) &&
    (!f.sensory || r.sensory.includes(f.sensory)) &&
    (!f.grade || r.grades.includes("All") || r.grades.includes(f.grade)) &&
    (!f.time || r.time === f.time) &&
    (!f.cost || r.cost === f.cost));
  $("#rfCount").textContent = list.length + (list.length === 1 ? " result" : " results");
  const onBoard = new Set(S.board.items.map(i => i.rid).filter(Boolean));
  $("#rfGrid").innerHTML = list.map(r => `
    <div class="card rf">
      <div class="rf-top"><img src="${pic(r.img)}" alt="" loading="lazy">
        <div><h4>${esc(r.name)}</h4>
          <div class="chips"><span class="chip">${esc(r.cat)}</span><span class="chip">${esc(r.time)}</span>
          <span class="chip">Cost ${esc(r.cost)}</span><span class="chip">Satiation: ${esc(r.sat)}</span>
          ${S.showStatus && r.status && r.status !== "Ready to Use" ? `<span class="chip buy">${esc(r.status)}</span>` : ""}</div>
        </div></div>
      <div class="meta"><b>Interests:</b> ${esc(r.interests.join(", "))}</div>
      ${r.sensory.length ? `<div class="meta"><b>Sensory:</b> ${esc(r.sensory.join(", "))}</div>` : ""}
      <div class="meta"><b>Grades:</b> ${esc(r.grades.join(", "))}</div>
      <details><summary>How to deliver</summary><p>${esc(r.how)}</p></details>
      ${S.showCautions && r.caution ? `<div class="caution">${esc(r.caution)}</div>` : ""}
      <button class="btn small ${onBoard.has(r.id)?"on":""}" data-add="${r.id}">${onBoard.has(r.id) ? "On board (tap to remove)" : "+ Add to board"}</button>
    </div>`).join("") || `<p class="muted">Nothing matches. Try clearing a filter.</p>`;
}
$("#rfGrid").addEventListener("click", e => {
  const b = e.target.closest("[data-add]"); if (!b) return;
  const r = REINF.find(x => x.id === b.dataset.add);
  const i = S.board.items.findIndex(it => it.rid === r.id);
  if (i >= 0){ S.board.items.splice(i,1); toast("Removed from board"); }
  else { S.board.items.push({rid:r.id,name:r.name,img:r.img,price:3}); toast("Added to board"); }
  save(); renderRf();
});

/* ---------- Tokens ---------- */
function setupTk(){
  fillSelect($("#tkInterest"),"Interest",uniq(allTokens().map(t=>t.interest)).sort(),S.tk.interest);
  $("#tkSearch").value = S.tk.q;
}
$("#tkSearch").addEventListener("input", e => { S.tk.q = e.target.value; save(); renderTk(); });
$("#tkInterest").addEventListener("input", e => { S.tk.interest = e.target.value; save(); renderTk(); });
function groupSets(tokens){ const m = new Map(); tokens.forEach(t => { if(!m.has(t.set)) m.set(t.set,[]); m.get(t.set).push(t); }); return m; }
function renderTk(){
  const q = S.tk.q.toLowerCase();
  const toks = allTokens().filter(t => (!q || (t.set+" "+t.name+" "+t.interest).toLowerCase().includes(q)) && (!S.tk.interest || t.interest === S.tk.interest));
  const mix = new Set(S.board.mix);
  $("#tkHint").textContent = toks.length + " tokens. Tap pictures to add them to a custom mix for your board (" + mix.size + " picked), or tap \"Use this set\".";
  let html = "";
  groupSets(toks).forEach((arr,set) => {
    const interest = arr[0].interest;
    html += `<div class="tset"><h3>${esc(set)} <span class="chip">${esc(interest)}</span>
      <button class="btn small use ${S.board.tokenSet===set?"on":""}" data-useset="${esc(set)}">${S.board.tokenSet===set?"Using this set":"Use this set"}</button></h3>
      <div class="tiles">${arr.map(t => `<div class="tile ${mix.has(t.id)?"picked":""}" data-tok="${t.id}"><img src="${pic(t.img)}" alt="" loading="lazy">${esc(t.name)}${set==="My tokens"?`<button class="x" data-deltok="${t.id}" aria-label="Remove">×</button>`:""}</div>`).join("")}</div></div>`;
  });
  $("#tkSets").innerHTML = html || `<p class="muted">Nothing matches.</p>`;
}
$("#tkSets").addEventListener("click", e => {
  const del = e.target.closest("[data-deltok]");
  if (del){ e.stopPropagation(); S.myTokens = S.myTokens.filter(t => t.id !== del.dataset.deltok); S.board.mix = S.board.mix.filter(id => id !== del.dataset.deltok); save(); setupTk(); renderTk(); return; }
  const use = e.target.closest("[data-useset]");
  if (use){ S.board.tokenSet = use.dataset.useset; save(); renderTk(); toast("Board will use " + use.dataset.useset); return; }
  const tile = e.target.closest("[data-tok]"); if (!tile) return;
  const id = tile.dataset.tok, i = S.board.mix.indexOf(id);
  if (i >= 0) S.board.mix.splice(i,1); else S.board.mix.push(id);
  S.board.tokenSet = S.board.mix.length ? "__mix" : S.board.tokenSet === "__mix" ? "Stars (generic)" : S.board.tokenSet;
  save(); renderTk();
});
$("#tkAdd").onclick = () => {
  const name = $("#tkNewName").value.trim(), img = $("#tkNewImg").value.trim();
  if (!name || !img){ toast("Add a name and a picture link"); return; }
  S.myTokens.push({id:"m"+Date.now(), name, img});
  $("#tkNewName").value = $("#tkNewImg").value = "";
  save(); setupTk(); renderTk(); toast("Added to My tokens");
};

/* ---------- By Interest ---------- */
$("#inSearch").addEventListener("input", renderIn);
function renderIn(){
  const q = $("#inSearch").value.toLowerCase();
  const list = INTERESTS.filter(i => !q || Object.values(i).join(" ").toLowerCase().includes(q));
  $("#inCount").textContent = list.length + " results";
  $("#inGrid").innerHTML = list.map(i => {
    const toks = BASE_TOKENS.filter(t => t.set === i.set);
    return `<div class="card in"><h4>${esc(i.interest)}</h4>
      <div class="pics">${toks.map(t => `<img src="${pic(t.img)}" alt="${esc(t.name)}" loading="lazy">`).join("")}</div>
      <p><b>Reinforcers:</b> ${esc(i.ideas)}</p>
      <p><b>Visual themes:</b> ${esc(i.themes)}</p>
      <p><b>Example:</b> ${esc(i.example)}</p>
      <div class="row"><button class="btn small primary" data-seeint="${esc(i.interest)}">See matching reinforcers</button>
      <button class="btn small" data-useset="${esc(i.set)}">Use ${esc(i.set)} tokens</button></div></div>`;
  }).join("");
}
$("#inGrid").addEventListener("click", e => {
  const see = e.target.closest("[data-seeint]");
  if (see){ S.rf = Object.assign(structuredClone(DEFAULT.rf), {interest:see.dataset.seeint}); setupRf(); renderRf(); showTab("reinforcers"); return; }
  const use = e.target.closest("[data-useset]");
  if (use){ S.board.tokenSet = use.dataset.useset; S.board.mix = []; save(); toast("Board will use " + use.dataset.useset); showTab("board"); }
});

/* ---------- Build a Board ---------- */
const B = () => S.board;
function boardTokens(){
  const b = B();
  if (b.tokenSet === "__mix" && b.mix.length) return b.mix.map(tokenById).filter(Boolean);
  const set = allTokens().filter(t => t.set === b.tokenSet);
  return set.length ? set : BASE_TOKENS.filter(t => t.set === "Stars (generic)");
}
function defaultTitle(){ return {token:"My Token Board",firstthen:"First / Then",choice:"I can choose",menu:"Token Store"}[B().type]; }

function setupBoardControls(){
  const b = B();
  $("#bdType").value = b.type;
  const sets = uniq(allTokens().map(t => t.set));
  $("#bdTokenSet").innerHTML = `<option value="__mix">Custom mix (pick tokens from any set)</option>` + sets.map(s => `<option${s===b.tokenSet?" selected":""}>${esc(s)}</option>`).join("");
  if (b.tokenSet === "__mix") $("#bdTokenSet").value = "__mix";
  $("#bdCount").innerHTML = [3,4,5,6,7,8,10].map(n => `<option${n==b.count?" selected":""}>${n}</option>`).join("");
  $("#bdCopies").innerHTML = `<option value="auto">Auto</option>` + [1,2,3,4,5,6,8,10].map(n => `<option${String(n)===String(b.copies)?" selected":""}>${n}</option>`).join("");
  $("#bdFirst").value = b.first; $("#bdFirstImg").value = b.firstImg;
  document.querySelectorAll(".only-token").forEach(el => el.hidden = !(b.type === "token" || b.type === "menu"));
  document.querySelectorAll(".only-firstthen").forEach(el => el.hidden = b.type !== "firstthen");
  $("#bdCount").closest("label").hidden = b.type === "menu";
  $("#bdCopies").closest("label").hidden = b.type === "menu";
  $("#bdMixBox").hidden = b.tokenSet !== "__mix";
  $("#bdItemsHint").textContent = {token:"The first one is what the student is working for.",firstthen:"The first one is the \"Then\".",choice:"All of these show as choices.",menu:"Set how many tokens each one costs."}[b.type];
  // saved boards
  const names = Object.keys(S.boards).sort();
  $("#bdSaved").innerHTML = `<option value="">Unsaved board</option>` + names.map(n => `<option${n===S.current?" selected":""}>${esc(n)}</option>`).join("") + `<option value="__new">+ New blank board</option>`;
  $("#bdDelete").hidden = !S.current;
}
function renderMix(){
  const mix = new Set(B().mix);
  $("#bdMixCount").textContent = mix.size + " picked ·";
  let html = "";
  groupSets(allTokens()).forEach((arr,set) => {
    html += `<div class="grp">${esc(set)}</div>` + arr.map(t => `<label><input type="checkbox" data-mix="${t.id}" ${mix.has(t.id)?"checked":""}><img src="${pic(t.img)}" alt="">${esc(t.name)}</label>`).join("");
  });
  $("#bdMixList").innerHTML = html;
}
function renderItems(){
  const b = B();
  $("#bdItemsEmpty").hidden = b.items.length > 0;
  $("#bdItems").innerHTML = b.items.map((it,i) => `<li data-i="${i}">
    <span class="grip" aria-label="Drag to reorder">&#8942;&#8942;</span>
    ${it.img ? `<img src="${pic(it.img)}" alt="">` : ""}
    <span class="nm" contenteditable="true" spellcheck="false" data-nm="${i}">${esc(it.name)}</span>
    ${b.type === "menu" ? `<input class="price" type="number" min="1" max="50" value="${it.price||3}" data-price="${i}" aria-label="Tokens">` : ""}
    <button class="rm" data-rm="${i}" aria-label="Remove">×</button></li>`).join("");
}
function tokenCircle(t){ return `<div class="tok"><img src="${pic(t.img)}" alt=""></div>`; }
function renderPreview(target, screen){
  const b = B(), title = b.title || defaultTitle(), student = $("#bdStudent").value.trim();
  const first = b.items[0];
  const box = it => `<div class="bd-box">${it ? `${it.img?`<img src="${pic(it.img)}" alt="">`:""}<div>${esc(it.name)}</div>` : "(reward)"}</div>`;
  let h = `<div class="bd-title" ${screen?"":'contenteditable="true" spellcheck="false" id="bdTitleEdit"'}>${esc(title)}</div>`;
  if (student) h += `<div class="bd-name">${esc(student)}</div>`;
  if (b.type === "token"){
    const toks = boardTokens();
    h += `<div class="bd-row"><div class="bd-label">I am working for:</div>${box(first)}</div>`;
    h += `<div class="circles" ${screen?'id="scCircles"':""}>${Array.from({length:b.count},(_,i)=>`<div class="circle" data-c="${i}"></div>`).join("")}</div>`;
    if (!screen){
      const copies = b.copies === "auto" ? Math.max(1, Math.ceil(b.count / toks.length)) : +b.copies;
      h += `<div class="cutline">Cut out these tokens${toks.length>1?" (student picks which one to stick on each time)":""}</div>`;
      h += `<div class="cutouts">${toks.flatMap(t => Array(copies).fill(tokenCircle(t))).join("")}</div>`;
    } else h += `<div id="scEarned"></div><div class="reset-row"><button class="link" id="scReset">Start over</button></div>`;
  } else if (b.type === "firstthen"){
    h += `<div class="ft"><div class="col" data-ft="0"><h2>First</h2>${b.firstImg?`<img src="${pic(b.firstImg)}" alt="">`:""}<div class="lbl">${esc(b.first || "(task)")}</div></div>
      <div class="col" data-ft="1"><h2>Then</h2>${first?`${first.img?`<img src="${pic(first.img)}" alt="">`:""}<div class="lbl">${esc(first.name)}</div>`:'<div class="lbl">(reward)</div>'}</div></div>`;
  } else if (b.type === "choice"){
    h += `<div class="choices">${b.items.map((it,i) => `<div class="choice" data-ch="${i}">${it.img?`<img src="${pic(it.img)}" alt="">`:""}${esc(it.name)}</div>`).join("") || '<p class="muted center">Add reinforcers to show choices.</p>'}</div>`;
  } else {
    const tk = boardTokens()[0];
    h += `<table class="menu-tbl">${b.items.map(it => `<tr><td style="width:70px">${it.img?`<img src="${pic(it.img)}" alt="">`:""}</td><td>${esc(it.name)}</td><td class="cost">${it.price||3} ${tk?`<img src="${pic(tk.img)}" alt="">`:"tokens"}</td></tr>`).join("") || '<tr><td class="muted">Add reinforcers to build the menu.</td></tr>'}</table>`;
  }
  h += `<div class="credit">Pictures: Twemoji, CC-BY 4.0</div>`;
  target.innerHTML = h;
}
function renderBoard(){ setupBoardControls(); renderMix(); renderItems(); renderPreview($("#bdPreview"), false); }

$("#bdType").oninput = e => { B().type = e.target.value; save(); renderBoard(); };
$("#bdTokenSet").oninput = e => { B().tokenSet = e.target.value; save(); renderBoard(); };
$("#bdCount").oninput = e => { B().count = +e.target.value; save(); renderPreview($("#bdPreview")); };
$("#bdCopies").oninput = e => { B().copies = e.target.value; save(); renderPreview($("#bdPreview")); };
$("#bdFirst").oninput = e => { B().first = e.target.value; save(); renderPreview($("#bdPreview")); };
$("#bdFirstImg").oninput = e => { B().firstImg = e.target.value.trim(); save(); renderPreview($("#bdPreview")); };
$("#bdStudent").oninput = () => renderPreview($("#bdPreview"));
$("#bdMixList").addEventListener("change", e => {
  const id = e.target.dataset.mix; if (!id) return;
  const m = B().mix, i = m.indexOf(id);
  if (e.target.checked && i < 0) m.push(id); if (!e.target.checked && i >= 0) m.splice(i,1);
  $("#bdMixCount").textContent = m.length + " picked ·"; save(); renderPreview($("#bdPreview"));
});
$("#bdMixClear").onclick = () => { B().mix = []; save(); renderBoard(); };
$("#bdPreview").addEventListener("keydown", e => { if (e.target.id === "bdTitleEdit" && e.key === "Enter"){ e.preventDefault(); e.target.blur(); }});
$("#bdPreview").addEventListener("focusout", e => {
  if (e.target.id !== "bdTitleEdit") return;
  const t = e.target.textContent.trim(); B().title = (t && t !== defaultTitle()) ? t : ""; save();
});
const itemsEl = $("#bdItems");
itemsEl.addEventListener("click", e => { const rm = e.target.closest("[data-rm]"); if (rm){ B().items.splice(+rm.dataset.rm,1); save(); renderBoard(); }});
itemsEl.addEventListener("keydown", e => { if (e.target.dataset.nm != null && e.key === "Enter"){ e.preventDefault(); e.target.blur(); }});
itemsEl.addEventListener("focusout", e => {
  if (e.target.dataset.nm == null) return;
  const it = B().items[+e.target.dataset.nm]; const t = e.target.textContent.trim();
  if (it && t){ it.name = t; save(); renderPreview($("#bdPreview")); } else if (it) e.target.textContent = it.name;
});
itemsEl.addEventListener("input", e => { if (e.target.dataset.price != null){ B().items[+e.target.dataset.price].price = Math.max(1, +e.target.value || 1); save(); renderPreview($("#bdPreview")); }});
if (window.Sortable) Sortable.create(itemsEl, {handle:".grip", animation:150, onEnd: ev => {
  const it = B().items.splice(ev.oldIndex,1)[0]; B().items.splice(ev.newIndex,0,it); save(); renderBoard();
}});
$("#bdAdd").onclick = () => {
  const name = $("#bdNewName").value.trim(); if (!name){ toast("Type a name first"); return; }
  B().items.push({name, img:$("#bdNewImg").value.trim(), price:3});
  $("#bdNewName").value = $("#bdNewImg").value = ""; save(); renderBoard();
};
$("#bdSaved").oninput = e => {
  const v = e.target.value;
  if (v === "__new"){ S.current = ""; S.board = newBoard(); }
  else if (v){ S.current = v; S.board = structuredClone(S.boards[v]); }
  else S.current = "";
  save(); renderBoard();
};
$("#bdSaveAs").onclick = () => {
  const name = (prompt("Name this board (e.g. a student or group):", B().title || "") || "").trim();
  if (!name) return;
  S.boards[name] = structuredClone(B()); S.current = name; save(); renderBoard(); toast("Saved. Changes keep saving automatically.");
};
$("#bdDelete").onclick = () => {
  if (!S.current || !confirm("Delete the saved board \"" + S.current + "\"?")) return;
  delete S.boards[S.current]; S.current = ""; save(); renderBoard();
};
$("#bdPrint").onclick = () => { renderPreview($("#bdPreview")); window.print(); };

/* ---------- On screen ---------- */
let scFilled = [];
$("#bdScreen").onclick = openScreen;
function openScreen(){
  scFilled = [];
  renderPreview($("#screenBody"), true);
  $("#screen").hidden = false; document.body.style.overflow = "hidden";
  try { document.documentElement.requestFullscreen && document.documentElement.requestFullscreen().catch(()=>{}); } catch(e){}
  history.pushState({screen:1}, "");
}
function closeScreen(){
  $("#screen").hidden = true; document.body.style.overflow = "";
  try { document.fullscreenElement && document.exitFullscreen(); } catch(e){}
}
// Keep students on the board: the back button stays on the screen until the PIN is entered.
window.addEventListener("popstate", () => { if (!$("#screen").hidden){ history.pushState({screen:1}, ""); askPin(); }});
$("#screenBody").addEventListener("click", e => {
  const b = B();
  const c = e.target.closest(".circle");
  if (c && b.type === "token"){
    const i = +c.dataset.c, toks = boardTokens();
    if (scFilled[i]){ scFilled[i] = null; c.innerHTML = ""; }
    else { const t = toks[scFilled.filter(Boolean).length % toks.length]; scFilled[i] = t; c.innerHTML = `<img src="${pic(t.img)}" alt="">`; }
    const done = scFilled.filter(Boolean).length >= b.count, it = b.items[0];
    $("#scEarned").innerHTML = done ? `<div class="earned">You earned it!${it?`${it.img?`<img src="${pic(it.img)}" alt="">`:""}${esc(it.name)}`:""}</div>` : "";
    return;
  }
  if (e.target.id === "scReset"){ scFilled = []; document.querySelectorAll("#scCircles .circle").forEach(x => x.innerHTML = ""); $("#scEarned").innerHTML = ""; return; }
  const ft = e.target.closest("[data-ft]");
  if (ft){
    const cols = document.querySelectorAll("#screenBody [data-ft]");
    if (ft.dataset.ft === "0"){ const d = !cols[0].classList.contains("done"); cols[0].classList.toggle("done", d); cols[1].classList.toggle("dim", !d); }
    return;
  }
  const ch = e.target.closest("[data-ch]");
  if (ch){ document.querySelectorAll("#screenBody .choice").forEach(x => x.classList.toggle("sel", x === ch)); }
});
// First/Then starts with "Then" dimmed until "First" is tapped done.
new MutationObserver(() => { const cols = document.querySelectorAll("#screenBody [data-ft]"); if (cols.length === 2 && !cols[0].classList.contains("done")) cols[1].classList.add("dim"); })
  .observe($("#screenBody"), {childList:true});
$("#screenExit").onclick = askPin;

/* ---------- PIN ---------- */
let pinEntry = "";
function askPin(){
  if (!S.pin){ closeScreen(); return; }
  pinEntry = ""; drawPin(); $("#pinModal").hidden = false;
}
function drawPin(){ $("#pinDots").innerHTML = Array.from({length:S.pin.length},(_,i)=>`<span class="${i<pinEntry.length?"f":""}"></span>`).join(""); }
$("#pinPad").innerHTML = [1,2,3,4,5,6,7,8,9,"",0,"del"].map(k => k===""?"<span></span>":`<button data-k="${k}">${k==="del"?"&#9003;":k}</button>`).join("");
$("#pinPad").addEventListener("click", e => {
  const k = e.target.closest("[data-k]"); if (!k) return;
  if (k.dataset.k === "del") pinEntry = pinEntry.slice(0,-1); else pinEntry += k.dataset.k;
  drawPin();
  if (pinEntry.length >= S.pin.length){
    if (pinEntry === S.pin){ $("#pinModal").hidden = true; closeScreen(); }
    else { const box = $("#pinModal .pin-box"); box.classList.remove("shake"); void box.offsetWidth; box.classList.add("shake"); pinEntry = ""; setTimeout(drawPin,300); }
  }
});
$("#pinCancel").onclick = () => $("#pinModal").hidden = true;

/* ---------- Settings ---------- */
$("#settingsBtn").onclick = () => {
  $("#setPin").value = S.pin; $("#setStatus").checked = S.showStatus; $("#setCautions").checked = S.showCautions;
  $("#setModeDevice").checked = S.saveMode !== "sheet"; $("#setModeSheet").checked = S.saveMode === "sheet";
  $("#setSheetUrl").value = S.sheetUrl; $("#sheetBox").hidden = S.saveMode !== "sheet";
  if (S.saveMode !== "sheet") syncMsg("Saving on this device as you go.");
  $("#settingsModal").hidden = false;
};
document.querySelectorAll('input[name="saveMode"]').forEach(r => r.onchange = () => {
  const sheet = $("#setModeSheet").checked;
  $("#sheetBox").hidden = !sheet;
  if (!sheet){ S.saveMode = "device"; save(); syncMsg("Saving on this device as you go."); }
  else if (S.sheetUrl){ S.saveMode = "sheet"; save(); pull(); }
  else syncMsg("Paste your sheet's link, then tap Connect.");
});
$("#setConnect").onclick = async () => {
  const url = $("#setSheetUrl").value.trim();
  if (!/^https:\/\/script\.google(usercontent)?\.com\/.+\/exec/.test(url)){ syncMsg("That link should start with https://script.google.com/ and end in /exec", "err"); return; }
  const prevMode = S.saveMode, prevUrl = S.sheetUrl;
  S.saveMode = "sheet"; S.sheetUrl = url; syncMsg("Connecting...");
  const ok = await pull(false);
  if (!ok){ S.saveMode = prevMode; S.sheetUrl = prevUrl; }
  save();
};
$("#setPin").oninput = e => { S.pin = e.target.value.replace(/\D/g,""); e.target.value = S.pin; save(); };
$("#setStatus").onchange = e => { S.showStatus = e.target.checked; save(); renderRf(); };
$("#setCautions").onchange = e => { S.showCautions = e.target.checked; save(); renderRf(); };
$("#setClose").onclick = () => $("#settingsModal").hidden = true;
$("#settingsModal").addEventListener("click", e => { if (e.target.id === "settingsModal") e.target.hidden = true; });
$("#setExport").onclick = () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(S,null,2)],{type:"application/json"}));
  a.download = "reinforcers-data.json"; a.click();
};
$("#setImport").onchange = e => {
  const f = e.target.files[0]; if (!f) return;
  f.text().then(t => { S = Object.assign(structuredClone(DEFAULT), JSON.parse(t)); save(); boot(); toast("Loaded"); }).catch(() => toast("That file didn't load"));
};
$("#setReset").onclick = () => {
  if (!confirm("Start fresh? This clears saved boards, your tokens and settings" + (S.saveMode === "sheet" ? " here and in your connected sheet." : " on this device."))) return;
  const keep = {saveMode:S.saveMode, sheetUrl:S.sheetUrl};
  S = Object.assign(structuredClone(DEFAULT), keep); try { localStorage.removeItem(KEY); } catch(e){} boot(); save(); $("#settingsModal").hidden = true;
};

/* ---------- start ---------- */
function boot(){
  titleEl.textContent = S.title; document.title = S.title;
  setupRf(); renderRf(); setupTk(); renderTk(); renderIn(); showTab(S.tab || "reinforcers");
}
// re-render tab content that depends on the board when switching
document.querySelectorAll(".tab").forEach(b => b.addEventListener("click", () => { if (b.dataset.tab === "reinforcers") renderRf(); if (b.dataset.tab === "tokens") renderTk(); }));
boot();
if (S.saveMode === "sheet" && S.sheetUrl){ syncMsg("Checking sheet..."); pull(true).then(ok => { if (!ok) syncMsg("Offline: using this device's copy", "err"); }); }
})();
