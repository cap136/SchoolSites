/* Where Thrive Bank edits are kept.
   On claude.ai: the page's own database (edits), uploads (pictures) and downloads.
   On GitHub: the "Thrive Bank - Page Edits" Google Sheet, through its Apps Script web app
   (apps-script/Code.gs; link in SHEET below). Saving needs the Editor PIN from the sheet's
   Settings tab, typed once on each device. Anyone can view. SHEET empty = viewing only. */
(function(){
"use strict";
const SHEET="https://script.google.com/macros/s/AKfycbxyPhB_03O-c5QmJh09ymXzawX3fbd3o-fgxCbQD1WE6jBC1SmWrG-97l1zp_CXSjtlMg/exec";
const PINK="thrive-pe-pin";
let PIN="";try{PIN=localStorage.getItem(PINK)||""}catch(e){}
const setPin=v=>{PIN=v;try{localStorage.setItem(PINK,v)}catch(e){}};
const S=window.TB_STORE={canEdit:false,fresh:false,hosted:false,ready:null,all,post,download,needPin:()=>!S.hosted&&!PIN,askPin};
let db=null,assets=null,dl=null;
const use=async n=>{try{return await window.claude.use(n)}catch(e){return null}};
S.ready=(async()=>{
  if(!window.claude||!window.claude.use){S.canEdit=!!SHEET;return}
  S.hosted=true;
  use("downloads").then(d=>{dl=d});
  const [d,u]=await Promise.all([use("db"),use("user")]);
  db=d;
  let own=false;try{own=!!(u&&await u.isOwner())}catch(e){}
  if(db&&own){S.canEdit=true;use("assets").then(a=>{assets=a})}
})();
const CH=200000;                                  /* a document holds 256 KB, so long ones are split */
const pageId=k=>String(k).replace(/[^A-Za-z0-9_-]/g,"-").slice(0,120);
const msg=e=>e&&e.code==="quota_exceeded"?"Storage is full.":e&&e.code==="invalid_argument"?"This page has too much on it to save. Remove a drawing or two.":"Can't reach storage.";

async function all(){
  await S.ready;
  if(!S.hosted){
    if(!SHEET)return {ok:false};
    try{const j=await (await fetch(SHEET+"?action=all&t="+Date.now())).json();if(j.ok)S.fresh=true;return j}catch(e){return {ok:false}}
  }
  if(!db)return {ok:false};
  const [pg,pc]=await Promise.all([db.collection("pages").get(),db.collection("pics").get()]);
  const pages={},pics={};
  pg.docs.forEach(d=>{const v=d.data();try{pages[v.key]=JSON.parse(v.json)}catch(e){}});
  pc.docs.forEach(d=>{const a=d.data().asset;if(/^[\w.-]+$/.test(a||""))pics[d.id]="/_blob/"+a});
  if(pg.metadata.fromCache){if(S.fresh)return {ok:false};return {ok:!pg.empty,pages,pics}}
  S.fresh=true;
  return {ok:true,pages,pics};
}
function toBlob(u){const m=/^data:([^;,]+);base64,(.*)$/.exec(u);if(!m)return null;const b=atob(m[2]),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new Blob([a],{type:m[1]})}

async function post(b){
  await S.ready;
  if(!S.hosted){
    if(!SHEET)return {ok:false,error:"Editing is off here."};
    const j=await send(Object.assign({key:PIN},b));          /* no internet: the editor tries again by itself */
    if(j.error==="PIN"){setPin("");return {ok:false,error:"The Editor PIN changed. Tap Done, then Edit page, and type the new one."}}
    return j;
  }
  if(!db||!S.canEdit)return {ok:false,error:"Editing is off here."};
  try{
    if(b.action==="savePage"){
      const ref=db.doc("pages/"+pageId(b.page));
      if(b.data)await ref.set({key:b.page,json:b.data,at:new Date().toISOString()});else await ref.delete();
      return {ok:true};
    }
    if(b.action==="savePic"){
      if(!assets)assets=await use("assets");
      if(!assets)return {ok:false,error:"Pictures can't be uploaded right now."};
      const r=await assets.upload(toBlob(b.data));
      await db.doc("pics/"+b.id).set({asset:r.id});
      return {ok:true,url:r.url};
    }
    if(b.action==="points"){
      const q=await db.collection("points").orderBy("at","desc").get();
      return {ok:true,points:q.docs.map(d=>({tab:d.id,name:d.data().name,pages:d.data().pages}))};
    }
    if(b.action==="makePoint"){
      const now=new Date(),id="p"+now.getTime(),a=await all();
      if(!a.ok||!S.fresh)return {ok:false,error:"Can't reach storage."};
      const s=JSON.stringify(a.pages);let n=0;
      for(let i=0;i<s.length;i+=CH/2)await db.doc("points/"+id+"/parts/"+(n++)).set({s:s.slice(i,i+CH/2)});
      const when=now.toLocaleString([],{month:"short",day:"numeric",year:"numeric",hour:"numeric",minute:"2-digit"});
      await db.doc("points/"+id).set({name:(String(b.name||"").trim()||"Save point")+" ("+when+")",at:now.toISOString(),pages:Object.keys(a.pages).length,parts:n});
      return {ok:true};
    }
    if(b.action==="restorePoint"){
      const h=await db.doc("points/"+b.tab).get();if(!h.exists)return {ok:false,error:"That save point is gone."};
      let s="";for(let i=0;i<h.data().parts;i++){const p=await db.doc("points/"+b.tab+"/parts/"+i).get();if(!p.exists)return {ok:false,error:"That save point is incomplete."};s+=p.data().s}
      const want=JSON.parse(s);
      const m=await post({action:"makePoint",name:"Before going back"});if(!m.ok)return m;
      const cur=await db.collection("pages").get();
      for(const d of cur.docs)if(!(d.data().key in want))await db.doc("pages/"+d.id).delete();
      for(const k in want)await db.doc("pages/"+pageId(k)).set({key:k,json:JSON.stringify(want[k]),at:new Date().toISOString()});
      return {ok:true};
    }
    return {ok:false,error:"Unknown action"};
  }catch(e){console.warn("store",e);return {ok:false,error:msg(e)}}
}
const send=async b=>(await fetch(SHEET,{method:"POST",body:JSON.stringify(b)})).json();
/* asks for the Editor PIN once on each device */
function askPin(){return new Promise(done=>{
  const d=document.createElement("dialog");d.className="tb-pin";d.setAttribute("aria-label","Editor PIN");
  d.innerHTML='<form><h3>Editor PIN</h3><p>Type the PIN from the Settings tab of your Thrive Bank Page Edits sheet. You only do this once on each phone or computer.</p><input type="text" inputmode="numeric" autocomplete="off" aria-label="Editor PIN"><p role="status"></p><div><button type="submit">Start editing</button> <button type="button">Cancel</button></div></form>';
  const i=d.querySelector("input"),m=d.querySelector("[role=status]");let ok=false;
  d.querySelector("button[type=button]").onclick=()=>d.close();
  d.onclose=()=>{d.remove();done(ok)};
  d.querySelector("form").onsubmit=async e=>{e.preventDefault();const v=i.value.trim();if(!v)return;m.textContent="Checking...";
    try{const j=await send({action:"check",key:v});if(j.ok){setPin(v);ok=true;d.close()}else m.textContent="That PIN doesn't match. Check the Settings tab of the sheet."}catch(x){m.textContent="Can't reach the sheet right now. Try again in a minute."}};
  document.body.appendChild(d);d.showModal();i.focus();
})}
async function download(filename,blob){
  if(S.hosted){if(!dl)dl=await use("downloads");if(!dl)return false;try{await dl.save({filename,data:blob});return true}catch(e){return false}}
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=filename;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);return true;
}
})();
