/* =====================================================================
   Adapt Studio add-on: 📤 SEND an adapted worksheet to your libraries.
   Makes a PDF of the work, then (your choice of any of these):
   • saves it in a Google Drive folder,
   • adds it to your Lesson Plan Library (and to one lesson),
   • adds it to your Resource Library sheet,
   • keeps it on this device (Adapt library + Resource Library shelf).
   Google steps go through your own "Adapt Send" script
   (send-to-libraries.gs). Set it up in ⚙️ Settings → 📤 Send to libraries.
   ===================================================================== */
(function(){
if(typeof renderWork!=='function'||typeof S==='undefined')return;
const BLANK_LPL='https://docs.google.com/spreadsheets/d/1xzFPO21pYV1eEcFO6sl3zgQHjpXc7vcfW8WhGG1lmDw/copy';
const GS_URL='send-to-libraries.gs';
const sheetUrl=u=>{const m=/\/spreadsheets\/d\/([\w-]+)/.exec(u||'');return m?'https://docs.google.com/spreadsheets/d/'+m[1]+'/edit':''};
function cfg(){S.send=S.send||{};const c=S.send;
 if(c.res===undefined){const T=window.TEACHER_DASH||{};const r=Array.isArray(T.resourceSheetCsv)?T.resourceSheetCsv[0]:T.resourceSheetCsv;c.res=sheetUrl(r)}
 if(c.lpl===undefined)c.lpl='';if(!c.dest)c.dest={drive:true,lpl:!!c.lpl,res:!!c.res,device:true};return c}
const ready=()=>{const c=cfg();return /^https:\/\/script\.google(usercontent)?\.com\//.test(c.url||'')&&c.key};

/* ---------- PDF ---------- */
function loadJs(src){return new Promise((ok,no)=>{if([...document.scripts].some(s=>s.src===src))return ok();const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(new Error('Could not load the PDF tools. Check your internet.'));document.head.appendChild(s)})}
async function makePdf(doc,status){
 await loadJs('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js');
 await loadJs('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
 const box=document.createElement('div');box.style.cssText='position:fixed;left:-12000px;top:0;width:8.5in;background:#fff;z-index:-1';
 box.innerHTML=renderWork(doc,doc.opts);document.body.appendChild(box);
 await Promise.all([...box.querySelectorAll('img')].map(i=>i.complete?0:new Promise(r=>{i.onload=i.onerror=r;setTimeout(r,4000)})));
 const pages=[...box.querySelectorAll('.page')];const {jsPDF}=window.jspdf;const pdf=new jsPDF({unit:'in',format:'letter'});
 for(let i=0;i<pages.length;i++){status&&status(`Making page ${i+1} of ${pages.length}…`);const p=pages[i];p.style.boxShadow='none';p.style.borderRadius='0';p.style.width='8.5in';p.style.maxWidth='8.5in';
  const c=await html2canvas(p,{scale:2,useCORS:true,backgroundColor:'#ffffff',logging:false});
  let w=8.5,h=w*c.height/c.width;if(h>11){h=11;w=h*c.width/c.height}
  if(i)pdf.addPage('letter');pdf.addImage(c.toDataURL('image/jpeg',.9),'JPEG',(8.5-w)/2,0,w,h)}
 box.remove();return pdf}

/* ---------- talk to the Adapt Send script ---------- */
async function call(params,body){const c=cfg();const u=new URL(c.url);u.searchParams.set('key',c.key);Object.entries(params||{}).forEach(([k,v])=>u.searchParams.set(k,v));
 const r=body?await fetch(c.url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({...body,key:c.key})}):await fetch(u);
 const j=await r.json().catch(()=>({ok:false,error:'The script answered with something unexpected. Check that it is deployed as a Web app for Anyone.'}));if(!j.ok)throw new Error(j.error||'Send failed');return j}

/* ---------- the Send window ---------- */
function sendModal(){
 const c=cfg(),d=S.curA,p=S.profiles.find(x=>x.id===d.profileId);const th=d.theme&&d.theme.id;
 const desc=c.lastDesc&&c.lastFor===d.id?c.lastDesc:[d.directions&&d.directions.split('\n')[0],p?`Adapted for ${p.label||p.name}`:'',d.domain&&(p&&(p.levels||{})[d.domain])?`ABLLS-R ${d.domain} level ${p.levels[d.domain]}`:''].filter(Boolean).join(' · ');
 const g=ready();
 const b=modal(`<h2>📤 Send “${esc(d.title||'Untitled')}”</h2>
  ${g?'':`<div class="card" style="background:#fff8e1;padding:.6em .8em;margin-bottom:.6em"><b>Google isn't connected yet.</b> You can still keep it on this device. To send to Drive and your libraries, set up <b>📤 Send to libraries</b> in ⚙️ Settings once. <button class="sm" id="sdSetup">Set it up now</button></div>`}
  <div class="row"><div class="fld" style="flex:2"><label>Title</label><input type="text" id="sdT" value="${esc(d.title||'')}" placeholder="e.g. Adding to 10 – Level 1"></div>
   <div class="fld" style="flex:1"><label>Subject</label><input type="text" id="sdSub" list="sdSubL" value="${esc(c.lastSub||'')}" placeholder="Math"><datalist id="sdSubL">${['Math','English Language Arts','Reading','Writing','Science','Social Studies','Life Skills','Social Emotional','Fine Motor','Communication'].map(x=>`<option value="${x}">`).join('')}</datalist></div></div>
  <div class="fld"><label>Description</label><input type="text" id="sdD" value="${esc(desc)}"></div>
  <div class="row"><div class="fld" style="flex:1"><label>Grade</label><input type="text" id="sdG" value="${esc(c.lastGrade||'')}" placeholder="K–2"></div><div class="fld" style="flex:2"><label>Ohio standards <small>optional</small></label><input type="text" id="sdStd" placeholder="1.OA.6; L.1.4"></div></div>
  <h4 style="margin:.6em 0 .2em">Send it to</h4>
  <label class="chk"><input type="checkbox" id="sdDrive" ${c.dest.drive?'checked':''} ${g?'':'disabled'}> 📁 Google Drive folder <small class="hint">“${esc(c.folder||'Adapted Resources')}”</small></label>
  <label class="chk"><input type="checkbox" id="sdLpl" ${c.dest.lpl&&c.lpl?'checked':''} ${g&&c.lpl?'':'disabled'}> 📚 Lesson Plan Library ${c.lpl?'':'<small class="hint">(add its link in Settings)</small>'}</label>
  <div id="sdPlanRow" style="margin:0 0 .4em 1.8em;${c.dest.lpl&&c.lpl&&g?'':'display:none'}"><div class="row"><select id="sdPlan" style="flex:2"><option value="">Just add it to All Resources</option></select><select id="sdPart" style="flex:1">${['Opening','Teach','Guided Practice','Independent Practice','Supports','Data / Check','Closing'].map(x=>`<option ${x===(c.lastPart||'Independent Practice')?'selected':''}>${x}</option>`).join('')}</select></div><div class="hint" id="sdPlanMsg"></div></div>
  <label class="chk"><input type="checkbox" id="sdRes" ${c.dest.res&&c.res?'checked':''} ${g&&c.res?'':'disabled'}> 🗂️ Resource Library sheet ${c.res?'':'<small class="hint">(add its link in Settings)</small>'}</label>
  <label class="chk"><input type="checkbox" id="sdDev" ${c.dest.device!==false?'checked':''}> 💾 This device <small class="hint">your Adapt library and the Resource Library's “My adapted work” shelf</small></label>
  <label class="chk" style="margin-top:.4em"><input type="checkbox" id="sdShare" ${c.share?'checked':''} ${g?'':'disabled'}> 🔗 Anyone with the link can view the PDF <small class="hint">leave off if it has student names</small></label>
  <div class="row" style="margin-top:.8em"><button class="pri" id="sdGo">📤 Send</button><span class="hint" id="sdMsg"></span></div>`);
 const st=t=>$('#sdMsg',b).textContent=t;
 if($('#sdSetup',b))$('#sdSetup',b).onclick=()=>{closeModal();openSetup()};
 const loadPlans=async()=>{const sel=$('#sdPlan',b);if(sel.dataset.loaded)return;sel.dataset.loaded=1;$('#sdPlanMsg',b).textContent='Loading your lessons…';
  try{const j=await call({lpl:c.lpl});sel.insertAdjacentHTML('beforeend',j.plans.map(x=>`<option value="${esc(x.id)}">${esc(x.title||x.id)}${x.date?' · '+esc(x.date):''}</option>`).join(''));$('#sdPlanMsg',b).textContent=j.plans.length?'Pick a lesson to attach it to, or leave it as a resource.':'No lessons yet. It will go in All Resources.'}catch(e){$('#sdPlanMsg',b).textContent='⚠️ '+e.message}};
 $('#sdLpl',b).onchange=e=>{$('#sdPlanRow',b).style.display=e.target.checked?'':'none';if(e.target.checked)loadPlans()};
 if($('#sdLpl',b).checked)loadPlans();
 $('#sdGo',b).onclick=async()=>{const go=$('#sdGo',b);
  const on=id=>{const x=$(id,b);return x.checked&&!x.disabled};const want={drive:on('#sdDrive'),lpl:on('#sdLpl'),res:on('#sdRes'),device:on('#sdDev')};
  if(!Object.values(want).some(Boolean)){st('Pick at least one place.');return}
  const title=$('#sdT',b).value.trim()||'Untitled';d.title=title;$('#aTitle')&&($('#aTitle').value=title);
  Object.assign(c,{dest:ready()?want:{...c.dest,device:want.device},share:$('#sdShare',b).checked,lastSub:$('#sdSub',b).value.trim(),lastGrade:$('#sdG',b).value.trim(),lastPart:$('#sdPart',b).value,lastDesc:$('#sdD',b).value.trim(),lastFor:d.id});save();
  go.disabled=true;const rec={title,at:Date.now(),done:[]};
  try{
   if(want.device){saveToLib(d);rec.done.push('This device')}
   if(want.drive||want.lpl||want.res){
    st('Making the PDF…');const pdf=await makePdf(d,st);
    st('Sending to Google…');
    const j=await call(null,{title,fileName:title,pdf:want.drive||want.lpl||want.res?pdf.output('datauristring'):'',description:$('#sdD',b).value.trim(),subject:c.lastSub,grade:c.lastGrade,standards:$('#sdStd',b).value.trim(),
     theme:th?(th):'',folder:c.folder||'',shareAnyone:c.share,lpl:want.lpl?c.lpl:'',res:want.res?c.res:'',planId:want.lpl?$('#sdPlan',b).value:'',lessonPart:c.lastPart});
    rec.pdf=j.pdf;rec.done.push(...j.done)}
   S.sent=[rec,...(S.sent||[])].slice(0,200);save();
   b.innerHTML=`<h2>✅ Sent</h2><p>“${esc(title)}” went to: <b>${rec.done.map(esc).join(', ')}</b>.</p>${rec.pdf?`<p><a href="${esc(rec.pdf)}" target="_blank" rel="noopener">📄 Open the PDF in Drive ↗</a></p>`:''}${want.lpl&&c.lpl?`<p><a href="${esc(c.lpl)}" target="_blank" rel="noopener">📚 Open the Lesson Plan Library sheet ↗</a></p>`:''}<div class="row"><button class="pri" onclick="closeModal()">Done</button></div>`;
  }catch(e){go.disabled=false;st('⚠️ '+e.message)}};
}

/* ---------- Settings: 📤 Send to libraries ---------- */
function setupHTML(){const c=cfg();return `<h2>📤 Send to libraries</h2>
 <p class="hint" style="margin-top:0">One-tap sending from Adapt to Google Drive, your Lesson Plan Library and your Resource Library sheet. It uses a small script in your own Google account. Set it up once.</p>
 <details ${ready()?'':'open'}><summary><b>How to set it up (5 minutes)</b></summary><ol class="hint" style="line-height:1.6">
  <li><a href="${GS_URL}" target="_blank" rel="noopener">Open the script code</a> and copy all of it. <button class="sm" id="snCopy">📋 Copy the code</button></li>
  <li>Go to <a href="https://script.google.com/home/projects/create" target="_blank" rel="noopener">script.google.com → New project</a>. Name it “Adapt Send”, delete what's there, paste, and Save.</li>
  <li>Choose <b>setup</b> at the top and click <b>▶ Run</b>. Allow the permissions. Copy the <b>SEND KEY</b> from the log.</li>
  <li><b>Deploy → New deployment → Web app</b>. Execute as <b>Me</b>, access <b>Anyone</b>. Deploy and copy the <b>Web app URL</b>.</li>
  <li>Paste both below, then tap <b>Test</b>.</li></ol></details>
 <div class="fld"><label>Web app URL</label><input type="url" id="snUrl" value="${esc(c.url||'')}" placeholder="https://script.google.com/macros/s/…/exec"></div>
 <div class="row"><div class="fld" style="flex:1"><label>Send key</label><input type="text" id="snKey" value="${esc(c.key||'')}"></div><button id="snTest" style="align-self:flex-end">🔌 Test</button></div><div class="hint" id="snMsg"></div>
 <div class="fld"><label>📚 Lesson Plan Library sheet link <small>swap it for your own copy any time</small></label><input type="url" id="snLpl" value="${esc(c.lpl||'')}" placeholder="https://docs.google.com/spreadsheets/d/…"><div class="hint">No copy yet? <a href="${BLANK_LPL}" target="_blank" rel="noopener">Make a copy of the blank Lesson Plan Library ↗</a>, then paste your copy's link here.</div></div>
 <div class="fld"><label>🗂️ Resource Library sheet link</label><input type="url" id="snRes" value="${esc(c.res||'')}" placeholder="https://docs.google.com/spreadsheets/d/…"><div class="hint">The sheet behind Teacher Dash's Resource Library. Rows go in its “All Resources” tab.</div></div>
 <div class="fld"><label>📁 Drive folder name</label><input type="text" id="snFolder" value="${esc(c.folder||'')}" placeholder="Adapted Resources"></div>`}
function wireSetup(el){const c=cfg();const set=(k,v)=>{c[k]=v;save()};
 $('#snUrl',el).onchange=e=>set('url',e.target.value.trim());$('#snKey',el).onchange=e=>set('key',e.target.value.trim());
 $('#snLpl',el).onchange=e=>{const u=sheetUrl(e.target.value)||e.target.value.trim();e.target.value=u;set('lpl',u);c.dest.lpl=!!u;save()};
 $('#snRes',el).onchange=e=>{const u=sheetUrl(e.target.value)||e.target.value.trim();e.target.value=u;set('res',u);c.dest.res=!!u;save()};
 $('#snFolder',el).onchange=e=>set('folder',e.target.value.trim());
 $('#snCopy',el).onclick=async()=>{try{const t=await(await fetch(GS_URL)).text();await navigator.clipboard.writeText(t);$('#snCopy',el).textContent='✓ Copied'}catch(e){window.open(GS_URL,'_blank')}};
 $('#snTest',el).onclick=async()=>{['snUrl','snKey'].forEach(id=>$('#'+id,el).dispatchEvent(new Event('change')));const m=$('#snMsg',el);if(!ready()){m.textContent='Paste the Web app URL (it starts with https://script.google.com/) and the Send key.';return}
  m.textContent='Testing…';try{const j=await call({});m.innerHTML=`✅ Connected. PDFs go to <a href="${esc(j.folder)}" target="_blank" rel="noopener">your “${esc(j.name)}” folder ↗</a>.`}catch(e){m.textContent='⚠️ '+e.message}}}
function openSetup(){const b=modal(setupHTML()+'<div class="row" style="margin-top:.8em"><button class="pri" onclick="closeModal()">Done</button></div>');wireSetup(b)}

/* ---------- put the buttons in ---------- */
const sh=$('#aShare');if(sh&&!$('#aSend'))sh.insertAdjacentHTML('afterend','<button id="aSend" title="Save it to Drive, your Lesson Plan Library or your Resource Library">📤 Send</button>');
if($('#aSend'))$('#aSend').onclick=sendModal;
const sg=$('#tab-settings .sgrid');if(sg&&!$('#snCard')){sg.insertAdjacentHTML('afterbegin','<div class="card" id="snCard"></div>');$('#snCard').innerHTML=setupHTML();wireSetup($('#snCard'))}
window.adaptSend=sendModal;
/* open a library item from a link like index.html#open=<id> (the Resource Library shelf uses this) */
const m=/^#open=(.+)$/.exec(location.hash);if(m){const d=S.library.find(x=>x.id===decodeURIComponent(m[1]));if(d){S.curA=clone(d);S.curA.opts={...ADAPT_OPTS,...S.curA.opts};showTab('adapt');if(typeof fillAdapt==='function')fillAdapt()}history.replaceState(null,'',location.pathname)}
})();
