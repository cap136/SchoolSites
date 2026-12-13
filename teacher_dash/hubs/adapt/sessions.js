/* =====================================================================
   Adapt add-on: SESSIONS and SCORING on screen (the same as made4u).
   - 📊 Score on screen: the student taps answers; first tries are scored.
     The teacher marks the prompt level (independent, gestural, verbal,
     model, physical), or turns on student mode to hide the teacher bar.
   - 📊 Sessions tab: one session per student per day, paper scores,
     a printable packet with a data sheet, a report, CSV and progress.
   Everything saves in S.sessions, so it goes into backups too.
   ===================================================================== */
(function(){
if(typeof renderWork!=='function'||typeof S==='undefined')return;
S.sessions=S.sessions||[];
const PL=[['I','Independent'],['G','Gestural'],['V','Verbal'],['M','Model'],['P','Physical']];
const PLN=k=>(PL.find(x=>x[0]===k)||['','—'])[1];
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const nice=d=>{const [y,m,dd]=String(d).split('-').map(Number);return y?new Date(y,m-1,dd).toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric',year:'numeric'}):d};
const qText=it=>String(it.q||'').replace(/img:\S+/g,'').replace(/\{(trace|boxes)(?::([^}]*))?\}/g,(m,k,v)=>v||'').replace(/\{name\}/g,'').replace(/\s+/g,' ').trim()||'(picture)';
const ansText=it=>it.sort?'(sorting)':((it.choices||[]).find(c=>c.ok)||(it.choices.length===1?it.choices[0]:null)||{t:'—'}).t;
const profBy=id=>S.profiles.find(p=>p.id===id);
const sesBy=id=>S.sessions.find(s=>s.id===id);
function tally(items){const n=items.length,I=items.filter(x=>x.r==='+'&&x.pl==='I').length,P=items.filter(x=>x.r==='+'&&x.pl!=='I').length,X=n-I-P;const pc=v=>n?Math.round(v/n*100):0;const used={};items.filter(x=>x.r==='+'&&x.pl!=='I').forEach(x=>used[x.pl]=(used[x.pl]||0)+1);const top=Object.entries(used).sort((a,b)=>b[1]-a[1])[0];return{n,I,P,X,pI:pc(I),pP:pc(P),pX:pc(X),top:top?PLN(top[0]):'—'}}
const workKey=d=>d.id||('t:'+(d.title||'Untitled'));
const snap=d=>({id:d.id||null,title:d.title||'Untitled',directions:d.directions||'',items:d.items||'',wordBank:d.wordBank||'',domain:d.domain||'',opts:clone(d.opts||{}),theme:d.theme?clone(d.theme):undefined,mixSeed:d.mixSeed});
function todaySession(pid){const p=profBy(pid),d=today();let s=S.sessions.find(x=>x.pid===pid&&x.date===d);if(!s){s={id:uid(),pid,name:p?p.name:'Student',date:d,works:[],notes:''};S.sessions.push(s)}return s}
const target=sc=>(sc.sid&&sesBy(sc.sid))||todaySession(sc.pid);
function putWork(s,doc,res){const k=workKey(doc);let w=s.works.find(x=>x.key===k);if(!w){w={key:k,doc:snap(doc),items:[]};s.works.push(w)}if(res){w.items=res;w.when=new Date().toISOString()}return w}

/* ---------- scoring on screen ---------- */
function scoreModal(doc){
  if(!S.profiles.length){toast('Make a student profile first (👤 Profiles)');showTab('profiles');return}
  const b=modal(`<h2>📊 Score on screen</h2><p class="hint" style="margin-top:0">The student taps the answers. First tries are scored. You mark the prompt level you gave.</p>
   <div class="fld"><label>Student</label><select id="scP">${S.profiles.map(p=>`<option value="${p.id}" ${p.id===(doc.profileId||S.lastPid)?'selected':''}>${esc(p.name)}${p.label?` (${esc(p.label)})`:''}</option>`).join('')}</select></div>
   <label class="chk"><input type="checkbox" id="scAd" checked> Use this student’s adaptations</label>
   <label class="chk"><input type="checkbox" id="scStu"> Student mode: hide the teacher bar and let them try again until they get it (first tries are scored)</label>
   <div class="row" style="margin-top:1em"><button class="pri" id="scGo">▶ Start</button></div>`);
  $('#scGo',b).onclick=()=>{const p=profBy($('#scP',b).value);S.lastPid=p.id;save();const d=clone(doc);if($('#scAd',b).checked)d.opts=optsFor(d,p);closeModal();openScreen(d);SC.score={pid:p.id,stu:$('#scStu',b).checked,res:{},pl:'I',src:doc,sid:null,wrong:{}}};
}
window.adaptScoreModal=scoreModal;
const items=()=>parseItems(SC.doc.items);
function record(i,r,ch){const sc=SC.score;if(sc.res[i]&&!sc.override)return;sc.override=false;const it=items()[i];sc.res[i]={n:i+1,q:qText(it),ans:ansText(it),r,pl:sc.pl,ch:ch||''}}
function next(){setTimeout(()=>{if(!SC||!SC.score)return;SC.i++;SC.score.pl='I';drawScreen()},650)}
const _draw=drawScreen;
drawScreen=function(){_draw.apply(this,arguments);if(!SC||!SC.score||SC.doc.type==='dir')return;const sc=SC.score,body=$('#scBody'),L=items();
  if(SC.i>=L.length){const res=L.map((_,k)=>sc.res[k]).filter(Boolean),t=tally(res),p=profBy(sc.pid);
    body.insertAdjacentHTML('beforeend',`<div class="sc-sum"><p><b>${res.length}</b> of ${L.length} scored · ${t.pI}% independent · ${t.pP}% with prompts · ${t.pX}% not yet</p><div class="row" style="justify-content:center"><button class="pri" id="scSave" ${sc.saved?'disabled':''}>${sc.saved?'✓ Saved':`💾 Save to ${esc(p?p.name:'student')}’s session${sc.sid?'':' for today'}`}</button><button id="scAgain">↺ Again</button></div><p id="scMsg" class="hint"></p></div>`);
    $('#scSave').onclick=()=>{const s=target(sc);putWork(s,sc.src,res);sc.saved=true;save();$('#scSave').disabled=true;$('#scSave').textContent='✓ Saved';$('#scMsg').innerHTML='Saved. Open 📊 Sessions to see it.'};
    $('#scAgain').onclick=()=>{sc.res={};sc.saved=false;sc.pl='I';SC.i=0;SC.ans={};SC.sorts={};drawScreen()};return}
  const it=L[SC.i],got=sc.res[SC.i];
  const fb=got?`<div class="sc-fb ${got.r==='+'?'ok':'no'}">${got.r==='+'?'✓ Scored correct':got.r==='NR'?'No response recorded':'✗ Scored not yet'}${got.r==='+'&&got.pl!=='I'?` · ${PLN(got.pl)} prompt`:''}</div>`:'';
  const bar=sc.stu?'':`<div class="sc-tbar"><b>Prompt used:</b>${PL.map(([k,n])=>`<button data-spl="${k}" class="${sc.pl===k?'on':''}">${n}</button>`).join('')}<span class="sp"></span>${!it.sort&&!(it.choices||[]).length||got?`<button data-sr="+">✓ Correct</button><button data-sr="-">✗ Incorrect</button>`:''}<button data-sr="NR">No response</button><button data-snx>Skip ▶</button></div>`;
  body.insertAdjacentHTML('beforeend',fb+bar);
};
/* catch answers before the normal screen handler */
$('#scBody').addEventListener('click',e=>{if(!SC||!SC.score||SC.doc.type==='dir')return;const sc=SC.score,i=SC.i,L=items(),it=L[i];if(!it)return;
  const pl=e.target.closest('[data-spl]');if(pl){sc.pl=pl.dataset.spl;e.stopPropagation();if(sc.res[i]&&sc.res[i].r==='+'){sc.res[i].pl=sc.pl}drawScreen();return}
  const sr=e.target.closest('[data-sr]');if(sr){sc.override=true;record(i,sr.dataset.sr,'teacher');e.stopPropagation();drawScreen();if(sr.dataset.sr!=='-')next();return}
  if(e.target.closest('[data-snx]')){e.stopPropagation();SC.i++;sc.pl='I';drawScreen();return}
  const c=e.target.closest('.sc-ch');if(c){const o={...ADAPT_OPTS,...SC.doc.opts};const ch=reduceChoices(it.choices,+o.maxChoices);const pick=ch[+c.dataset.k];if(!pick)return;
    const first=!sc.res[i];record(i,pick.ok?'+':'-',pick.t);
    if(pick.ok){setTimeout(()=>{drawScreen();next()},0)}
    else if(sc.stu||!first){setTimeout(()=>{toast('Try again 🙂');SC.ans[i]=undefined;drawScreen()},0)}
    else setTimeout(drawScreen,0);return}
  const cat=e.target.closest('.scat[data-cat]');if(cat&&SC.sorts[i]&&SC.sorts[i].sel!=null){const w=sortWords(it)[SC.sorts[i].sel];if(w.gi!==+cat.dataset.cat)sc.wrong[i]=true;
    setTimeout(()=>{const st=SC.sorts[i];if(st&&Object.keys(st.placed).length===sortWords(it).length&&!sc.res[i]){record(i,sc.wrong[i]?'-':'+','sorted');drawScreen();next()}},0)}
},true);
const _close=closeScreen;closeScreen=function(){if(SC&&SC.score&&!SC.score.saved){const L=items(),res=L.map((_,k)=>SC.score.res[k]).filter(Boolean);if(res.length&&confirm('Save these scores to the session before you close?')){putWork(target(SC.score),SC.score.src,res);save();toast('Saved to 📊 Sessions ✓')}}const r=_close.apply(this,arguments);if(S.tab==='sessions')drawSessions();return r};
if($('#aScore'))$('#aScore').onclick=()=>scoreModal(S.curA);

/* ---------- sessions tab ---------- */
let VIEW={k:'list'};
const _show=showTab;showTab=function(t){_show.apply(this,arguments);if(t==='sessions')drawSessions()};
function libWorks(){return S.library.filter(d=>d.type==='adapt')}
function drawSessions(){const el=$('#sesBody');if(!el)return;
  if(VIEW.k==='one'&&sesBy(VIEW.id))return sessionView(sesBy(VIEW.id));
  if(VIEW.k==='prog')return progressView(VIEW.pid);
  const f=S.sesFilter||'';const L=S.sessions.filter(s=>!f||s.pid===f).sort((a,b)=>b.date.localeCompare(a.date));
  el.innerHTML=`<div class="card"><div class="row" style="justify-content:space-between"><h2 style="margin:0">📊 Sessions</h2><div class="row"><select id="sesF"><option value="">All students</option>${S.profiles.map(p=>`<option value="${p.id}" ${p.id===f?'selected':''}>${esc(p.name)}</option>`).join('')}</select>${f?'<button id="sesProg">📈 Progress</button>':''}<button id="sesCsv">📋 Copy CSV</button><button class="pri" id="sesNew">＋ New session</button></div></div>
   <p class="hint">A session is one student on one day. Score work on screen (📊 Score on screen on the Adapt Work tab), or print a packet with a data sheet and enter the paper scores after.</p>
   <div id="sesNewBox"></div>
   ${L.length?`<div class="ses-list">${L.map(s=>{const all=s.works.flatMap(w=>w.items),t=tally(all);return `<button class="ses-row" data-ses="${s.id}"><b>${esc(s.name)}</b><span>${esc(nice(s.date))}</span><span>${s.works.length} work${s.works.length===1?'':'s'} · ${all.length} scored</span>${all.length?`<span class="pbar"><i style="width:${t.pI}%"></i><em style="width:${t.pP}%"></em></span><span>${t.pI}% independent</span>`:'<span class="hint">no scores yet</span>'}</button>`}).join('')}</div>`:'<p class="hint">No sessions yet.</p>'}</div>`;
  $('#sesF').onchange=e=>{S.sesFilter=e.target.value;save();drawSessions()};
  if($('#sesProg'))$('#sesProg').onclick=()=>{VIEW={k:'prog',pid:f};drawSessions()};
  $('#sesCsv').onclick=()=>copyText(csv(L));
  $('#sesNew').onclick=()=>{if(!S.profiles.length){toast('Make a student profile first');return}const W=libWorks();
    $('#sesNewBox').innerHTML=`<div class="card" style="background:var(--soft)"><div class="row"><div class="fld"><label>Student</label><select id="nsP">${S.profiles.map(p=>`<option value="${p.id}" ${p.id===(f||S.lastPid)?'selected':''}>${esc(p.name)}</option>`).join('')}</select></div><div class="fld"><label>Date</label><input type="date" id="nsD" value="${today()}"></div></div>
     <div class="fld"><label>Work for this session</label>${[S.curA,...W.filter(d=>d.id!==S.curA.id)].map((d,i)=>`<label class="chk"><input type="checkbox" data-nsw="${i}"> ${esc(d.title||'Untitled')}${i===0?' <span class="badge">open now</span>':''}${d.domain?` <span class="badge">${esc(d.domain)}</span>`:''}</label>`).join('')}${W.length?'':'<p class="hint">Save work to 📚 Library to pick it here.</p>'}</div>
     <div class="row"><button class="pri" id="nsGo">Create session</button></div></div>`;
    const pool=[S.curA,...W.filter(d=>d.id!==S.curA.id)];
    $('#nsGo').onclick=()=>{const pid=$('#nsP').value,p=profBy(pid),date=$('#nsD').value||today();let s=S.sessions.find(x=>x.pid===pid&&x.date===date);if(!s){s={id:uid(),pid,name:p.name,date,works:[],notes:''};S.sessions.push(s)}
      $$('[data-nsw]:checked').forEach(c=>putWork(s,pool[+c.dataset.nsw],null));save();VIEW={k:'one',id:s.id};drawSessions()}};
  $$('[data-ses]',el).forEach(b=>b.onclick=()=>{VIEW={k:'one',id:b.dataset.ses};drawSessions()});
}
function sessionView(s){const el=$('#sesBody'),p=profBy(s.pid);
  const all=s.works.flatMap(w=>w.items),t=tally(all);
  el.innerHTML=`<div class="card"><div class="row" style="justify-content:space-between"><div><button id="sBack">◀ All sessions</button><h2 style="margin:.4em 0 0">${esc(s.name)}: ${esc(nice(s.date))}</h2></div>
   <div class="row"><button id="sPack">🖨️ Print packet + data sheet</button><button id="sRep">📄 Report</button><button id="sCsv">📋 Copy CSV</button><button id="sDl">⬇️ Download CSV</button><button id="sDel">🗑️ Delete</button></div></div>
   ${all.length?`<p><b>${t.pI}%</b> independent · <b>${t.pP}%</b> with prompts (most used: ${esc(t.top)}) · <b>${t.pX}%</b> not yet or no response · ${t.n} items</p>`:''}
   <div class="fld"><label>Notes</label><textarea id="sNotes" rows="2">${esc(s.notes||'')}</textarea></div>
   ${s.works.map((w,wi)=>{const tt=tally(w.items);return `<div class="card ses-w"><div class="row" style="justify-content:space-between"><h3 style="margin:0">${esc(w.doc.title)} ${w.doc.domain?`<span class="badge">${esc(w.doc.domain)}</span>`:''}</h3>
     <div class="row"><button class="pri" data-wrun="${wi}">📊 Score on screen</button><button data-wpap="${wi}">✏️ Enter paper scores</button><button data-wrm="${wi}">✕ Remove</button></div></div>
     ${w.items.length?`<p class="hint">${tt.pI}% independent · ${tt.pP}% with prompts · ${tt.pX}% not yet</p><table class="ses-t"><tr><th>#</th><th>Item</th><th>Answer</th><th>Score</th><th>Prompt</th><th>Chose</th></tr>${w.items.map(x=>`<tr><td>${x.n}</td><td>${esc(x.q)}</td><td>${esc(x.ans)}</td><td>${x.r==='+'?'✓':x.r==='NR'?'NR':'✗'}</td><td>${x.r==='+'?esc(PLN(x.pl)):'—'}</td><td>${esc(x.ch||'')}</td></tr>`).join('')}</table>`:'<p class="hint">Not scored yet.</p>'}</div>`}).join('')}
   <div class="row"><select id="sAdd"><option value="">＋ Add work…</option>${[S.curA,...libWorks().filter(d=>d.id!==S.curA.id)].map((d,i)=>`<option value="${i}">${esc(d.title||'Untitled')}</option>`).join('')}</select></div>
   <p class="hint">${p?`Score on screen uses ${esc(p.name)}’s adaptations.`:'This student’s profile was deleted, so work shows with its own settings.'}</p></div>`;
  $('#sBack').onclick=()=>{VIEW={k:'list'};drawSessions()};
  $('#sNotes').oninput=e=>{s.notes=e.target.value;save()};
  const pool=[S.curA,...libWorks().filter(d=>d.id!==S.curA.id)];
  $('#sAdd').onchange=e=>{if(e.target.value==='')return;putWork(s,pool[+e.target.value],null);save();sessionView(s)};
  $$('[data-wrm]').forEach(b=>b.onclick=()=>{if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Tap again';return}s.works.splice(+b.dataset.wrm,1);save();sessionView(s)});
  $$('[data-wrun]').forEach(b=>b.onclick=()=>{const w=s.works[+b.dataset.wrun];const d=clone(w.doc);if(p)d.opts=optsFor(d,p);openScreen(d);SC.score={pid:s.pid,stu:false,res:{},pl:'I',src:w.doc,wrong:{}};
    SC.score.sid=s.id});
  $$('[data-wpap]').forEach(b=>b.onclick=()=>paperModal(s,+b.dataset.wpap));
  $('#sPack').onclick=()=>doPrint(s.works.map(w=>{const d=clone(w.doc);const o=p?optsFor(d,p):d.opts;return renderWork(d,o,p?(p.label||p.name):'')}).join('')+dataSheet(s));
  $('#sRep').onclick=()=>doPrint(reportHTML(s));
  $('#sCsv').onclick=()=>copyText(csv([s]));
  $('#sDl').onclick=()=>download(`Adapt ${s.name} ${s.date}.csv`,csv([s]));
  $('#sDel').onclick=()=>{if(!confirm('Delete this session and its scores?'))return;S.sessions=S.sessions.filter(x=>x!==s);save();VIEW={k:'list'};drawSessions()};
}
function paperModal(s,wi){const w=s.works[wi],L=parseItems(w.doc.items);const old=k=>w.items.find(x=>x.n===k+1)||{};
  const b=modal(`<h2>✏️ Paper scores: ${esc(w.doc.title)}</h2><p class="hint" style="margin-top:0">Leave an item blank if it wasn't done.</p>
   <table class="ses-t"><tr><th>#</th><th>Item</th><th>Score</th><th>Prompt</th></tr>${L.map((it,k)=>`<tr><td>${k+1}</td><td>${esc(qText(it))}</td><td><select data-pr="${k}"><option value=""></option>${[['+','✓ Correct'],['-','✗ Not yet'],['NR','No response']].map(([v,n])=>`<option value="${v}" ${old(k).r===v?'selected':''}>${n}</option>`).join('')}</select></td><td><select data-pp="${k}">${PL.map(([v,n])=>`<option value="${v}" ${(old(k).pl||'I')===v?'selected':''}>${n}</option>`).join('')}</select></td></tr>`).join('')}</table>
   <div class="row" style="margin-top:1em"><button class="pri" id="ppGo">💾 Save scores</button></div>`);
  $('#ppGo',b).onclick=()=>{w.items=L.map((it,k)=>({n:k+1,q:qText(it),ans:ansText(it),r:$(`[data-pr="${k}"]`,b).value,pl:$(`[data-pp="${k}"]`,b).value,ch:'paper'})).filter(x=>x.r);w.when=new Date().toISOString();save();closeModal();sessionView(s)}}
function dataSheet(s){return `<div class="page"><div class="w-head"><h1>Data sheet: ${esc(s.name)}</h1><span class="w-label">${esc(nice(s.date))}</span></div><p style="font-size:.6em">Score: ✓ correct · ✗ not yet · NR no response. Prompt: I independent · G gestural · V verbal · M model · P physical.</p>${s.works.map(w=>`<h3 style="font-size:.8em;margin:.6em 0 .2em">${esc(w.doc.title)}</h3><table class="ds-t"><tr><th>#</th><th>Item</th><th>Score</th><th>Prompt</th></tr>${parseItems(w.doc.items).map((it,k)=>`<tr><td>${k+1}</td><td>${esc(qText(it))}</td><td>✓ ✗ NR</td><td>I G V M P</td></tr>`).join('')}</table>`).join('')}<p style="font-size:.6em;margin-top:1em">Notes:</p><div style="border-bottom:1px solid #999;height:1.6em"></div><div style="border-bottom:1px solid #999;height:1.6em"></div></div>`}
function reportHTML(s){const all=s.works.flatMap(w=>w.items),t=tally(all);return `<div class="page"><div class="w-head"><h1>Session report: ${esc(s.name)}</h1><span class="w-label">${esc(nice(s.date))}</span></div>
  <p style="font-size:.7em">${t.n} items · <b>${t.pI}%</b> independent · <b>${t.pP}%</b> with prompts (most used: ${esc(t.top)}) · <b>${t.pX}%</b> not yet or no response</p>
  ${s.works.map(w=>{const tt=tally(w.items);return `<h3 style="font-size:.8em;margin:.6em 0 .2em">${esc(w.doc.title)}${w.doc.domain?` (${esc(w.doc.domain)})`:''}: ${tt.pI}% independent</h3><table class="ds-t"><tr><th>#</th><th>Item</th><th>Answer</th><th>Score</th><th>Prompt</th></tr>${w.items.map(x=>`<tr><td>${x.n}</td><td>${esc(x.q)}</td><td>${esc(x.ans)}</td><td>${x.r==='+'?'✓':x.r==='NR'?'NR':'✗'}</td><td>${x.r==='+'?esc(PLN(x.pl)):'—'}</td></tr>`).join('')}</table>`}).join('')}
  ${s.notes?`<p style="font-size:.7em"><b>Notes:</b> ${esc(s.notes)}</p>`:''}</div>`}
function progressView(pid){const el=$('#sesBody'),p=profBy(pid);const L=S.sessions.filter(s=>s.pid===pid).sort((a,b)=>a.date.localeCompare(b.date));
  const byWork={};L.forEach(s=>s.works.forEach(w=>{if(!w.items.length)return;(byWork[w.doc.title]=byWork[w.doc.title]||[]).push({date:s.date,t:tally(w.items)})}));
  const byDom={};L.forEach(s=>s.works.forEach(w=>{if(!w.items.length||!w.doc.domain)return;(byDom[w.doc.domain]=byDom[w.doc.domain]||[]).push(...w.items)}));
  el.innerHTML=`<div class="card"><button id="pBack">◀ All sessions</button><h2>📈 Progress: ${esc(p?p.name:'')}</h2>
   ${Object.keys(byDom).length?`<h3>By skill area (ABLLS-R)</h3><div class="ses-list">${Object.entries(byDom).map(([d,it])=>{const t=tally(it);return `<div class="ses-row"><b>${esc(d)} · ${esc((ABLLS_MENU[d]||[d])[0])}</b><span>${t.n} items</span><span class="pbar"><i style="width:${t.pI}%"></i><em style="width:${t.pP}%"></em></span><span>${t.pI}% independent</span>${p&&(p.levels||{})[d]?`<span class="badge">Level ${p.levels[d]}</span>`:''}</div>`}).join('')}</div>`:''}
   <h3>By work, over time</h3>${Object.keys(byWork).length?Object.entries(byWork).map(([title,R])=>`<div class="card" style="background:var(--soft)"><b>${esc(title)}</b>${R.map(r=>`<div class="ses-row"><span>${esc(nice(r.date))}</span><span class="pbar"><i style="width:${r.t.pI}%"></i><em style="width:${r.t.pP}%"></em></span><span>${r.t.pI}% independent · ${r.t.pP}% prompted</span></div>`).join('')}</div>`).join(''):'<p class="hint">No scores yet.</p>'}
   <p class="hint">Green is independent, yellow is with prompts. A student who is mostly independent at a level may be ready for the next level in 👤 Profiles.</p></div>`;
  $('#pBack').onclick=()=>{VIEW={k:'list'};drawSessions()}}
function csv(L){const q=v=>`"${String(v??'').replace(/"/g,'""')}"`;const rows=[['Student','Date','Work','Skill area','Item','Question','Answer','Score','Prompt','Chose']];L.forEach(s=>s.works.forEach(w=>w.items.forEach(x=>rows.push([s.name,s.date,w.doc.title,w.doc.domain||'',x.n,x.q,x.ans,x.r,x.r==='+'?PLN(x.pl):'',x.ch||'']))));return rows.map(r=>r.map(q).join(',')).join('\n')}
function copyText(t){(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast('Copied ✓ Paste it into a sheet'),()=>{const m=modal(`<h2>Copy the scores</h2><textarea rows="10" style="width:100%">${esc(t)}</textarea>`);$('textarea',m).select()})}
function download(name,text){try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/csv'}));a.download=name;document.body.appendChild(a);a.click();a.remove()}catch(e){copyText(text)}}
const css=document.createElement('style');css.textContent=`
.sc-tbar{display:flex;flex-wrap:wrap;gap:.4em;align-items:center;margin-top:1.4em;padding-top:.8em;border-top:2px dashed #ccc;font-size:.95em}.sc-tbar .sp{flex:1}.sc-tbar button.on{background:var(--accent);color:#fff;border-color:var(--accent)}
.sc-fb{text-align:center;font-weight:700;margin-top:.8em;font-size:1.1em}.sc-fb.ok{color:#2a9d4b}.sc-fb.no{color:#c0392b}
.sc-sum{text-align:center;margin-top:1em;font-size:1.1em}
.ses-list{display:flex;flex-direction:column;gap:.4em;margin-top:.6em}
.ses-row{display:grid;grid-template-columns:minmax(120px,1.2fr) 1fr 1fr minmax(100px,1fr) auto auto;gap:.6em;align-items:center;text-align:left;width:100%;white-space:normal}
.pbar{display:flex;height:12px;border-radius:6px;overflow:hidden;background:#eee;min-width:80px}.pbar i{background:#2f9e44}.pbar em{background:#f2c94c}
.ses-t{width:100%;border-collapse:collapse;font-size:.92em;margin-top:.4em}.ses-t th,.ses-t td{border-bottom:1px solid var(--line);padding:.3em .4em;text-align:left;vertical-align:top}
.ds-t{width:100%;border-collapse:collapse;font-size:.6em}.ds-t th,.ds-t td{border:1px solid #999;padding:.25em .4em;text-align:left}
.ses-w{margin-top:.8em}
@media (max-width:700px){.ses-row{grid-template-columns:1fr 1fr}}`;document.head.appendChild(css);
if(S.tab==='sessions')drawSessions();
})();
