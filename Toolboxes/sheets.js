/* Toolboxes: handouts and worksheets, built from pieces right on the page.
   They are saved with the toolboxes (data/site.js, bank.sheets) and are the bank's section 14.
   One is {id, t name, d words, k "Handout"|"Worksheet", tags[], ic picture, look{}, bl:[pieces]}, or has u (a link) when it lives somewhere else.
   To add a kind of piece: a line in PIECES, and what it looks like in draw(). Loads before app.js, which calls TBS.init. */
(function(){
"use strict";
const X=window.TBX,I=window.TBI,N=14,HOME="https://cap136.pages.dev/Toolboxes/";let A;
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,5),clone=o=>JSON.parse(JSON.stringify(o));
/* ---------- the pieces: [name, group, picture, what a new one starts with, asks for an answer] ---------- */
const P=(n)=>Array.from({length:n},()=>({ic:"",t:""})),E=n=>Array(n).fill("");
const PIECES={
 head:["Heading","Words","flag",()=>({t:""})],
 text:["Words","Words","say",()=>({t:""})],
 list:["List","Words","check",()=>({m:"dot",L:E(3)})],
 box:["Remember box","Words","bulb",()=>({ic:"bulb",t:"",d:""})],
 cols:["Two columns","Words","scale",()=>({h:["Try this","Instead of"],L:[["",""],["",""],["",""]]})],
 steps:["Steps with pictures","Pictures","stairs",()=>({L:P(4)})],
 pics:["Picture row","Pictures","eye",()=>({L:P(4)})],
 cut:["Cards to cut out","Pictures","cards",()=>({L:P(6)})],
 lines:["Question with lines","To fill in","pencil",()=>({t:"",n:3})],
 form:["Blanks to fill in","To fill in","journal",()=>({L:E(3)})],
 draw:["Box to draw or write in","To fill in","paint",()=>({t:"",n:3})],
 rate:["Rate it 1 to 5","To fill in","thermo",()=>({t:"",a:"Not at all",b:"A lot"})],
 pick:["Pick the answer","With answers","target",()=>({t:"",o:["","",""],a:0}),1],
 fill:["Missing word","With answers","puzzle",()=>({w:1,L:E(3)}),1],
 match:["Match","With answers","bolt",()=>({L:[["",""],["",""],["",""],["",""]]}),1],
 sort:["Sort","With answers","branch",()=>({c:["",""],L:[["",0],["",1],["",0],["",1]]}),1],
 page:["New page","Words","story",()=>({})],
 tbox:["Text box","Put anywhere","pencil",()=>({t:"",x:55,py:1,pw:40,st:{t:{bg:"#ffffff",bd:"#13201f"}}})],
 fpic:["Picture","Put anywhere","star",()=>({ic:"star",x:65,py:1,pw:20})]};
/* Put anywhere pieces sit on top of the page. at: the piece they stay beside (none: under everything). x and pw (how wide) are % of the page, py is in letters down from that piece. */
const FREE=b=>b.y==="tbox"||b.y==="fpic";
const mk=(y,o)=>Object.assign({id:uid(),y},PIECES[y][3](),o||{});
/* ---------- templates: headings only, the rest is hers to write ---------- */
const TPL=[
 ["tips","Handout","Tip sheet","The main idea, tips, and what to remember",()=>[mk("text"),mk("head",{t:"What it is"}),mk("text"),mk("head",{t:"Try this"}),mk("list",{m:"check"}),mk("box",{t:"Remember"})]],
 ["how","Handout","How to, with pictures","Steps in order",()=>[mk("text"),mk("steps"),mk("box",{t:"If it doesn't work"})]],
 ["swap","Handout","Try this, instead of","Two columns, side by side",()=>[mk("text"),mk("cols"),mk("box",{t:"Why it helps"})]],
 ["home","Handout","For families","What we're learning and what to try at home",()=>[mk("head",{t:"What we're learning"}),mk("text"),mk("head",{t:"Words we use"}),mk("list"),mk("head",{t:"Try it at home"}),mk("list",{m:"check"})]],
 ["think","Worksheet","Think about it","Rate it, write, draw",()=>[mk("rate"),mk("lines"),mk("lines"),mk("draw")]],
 ["plan","Worksheet","My plan","Blanks and pictures to fill in",()=>[mk("form"),mk("head",{t:"What I can try"}),mk("pics"),mk("lines",{t:"Who can help me?",n:1})]],
 ["quiz","Worksheet","Practice","Pick, match and missing words, with an answer key",()=>[mk("pick"),mk("pick"),mk("match"),mk("fill")]],
 ["sort","Worksheet","Sort it","A word bank and boxes, with an answer key",()=>[mk("text"),mk("sort")]],
 ["cards","Worksheet","Cards to cut out","Pictures and words, ready to laminate",()=>[mk("cut")]],
 ["blank","Handout","Blank","Add your own pieces",()=>[mk("text")]]];
const TAGS=["For students","For staff","For families","Calming","Feelings","Communication","Friendship","Asking for help","Self-control","Transitions","Resilience","Hard conversations"];
const all=()=>(A.site().bank||{}).sheets||[],get=id=>all().find(s=>s.id===id);
const upd=(id,f,msg)=>A.save(s=>{const x=(s.sheets=s.sheets||[]).find(y=>y.id===id);if(!x)return;const was=x.t,wd=x.d;f(x);
 /* a new name or picture shows in every toolbox that has it, unless it was renamed there */
 s.boxes.forEach(b=>b.items.concat(...b.items.map(t=>t.in||[])).forEach(y=>{if(y.id==="sheet:"+id){if(y.t===was)y.t=x.t;if((y.d||"")===(wd||""))y.d=x.d;y.ic=x.ic}}))},msg);
const toolOf=s=>({s:"Toolboxes",id:"sheet:"+s.id,b:N,t:s.t,d:s.d||"",u:s.u||HOME+"#s-"+s.id,k:s.k,g:s.k+"s",tags:(s.tags||[]).slice(),ic:s.ic||"pencil",note:s.u?"":"Made here"});
/* ---------- the bank section, always up to date ---------- */
X.BOXES.push({n:N,t:"Handouts and worksheets",d:"The ones you make here, plus your own files",c:"#0f7f8a",b:"#d3eff1",i:"pencil",sites:[]});
const load0=X.load;X.load=n=>n===N?Promise.resolve(X.DATA[N]=all().map(toolOf)):load0(n);
const PRINTS=x=>/^(handout|printable|worksheet)/i.test(x.k)||x.g==="Handouts",FROM=[2,4,5,6,11];

/* ---------- drawing one ---------- */
const esc=s=>A.esc(s),br=s=>esc(s).replace(/\n/g,"<br>");
function mix(L,seed){let h=7;for(const c of seed)h=(h*31+c.charCodeAt(0))>>>0;const a=L.slice();for(let i=a.length-1;i>0;i--){h=(h*1103515245+12345)>>>0;const j=(h>>>8)%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
const pic=ic=>ic?I.svg(ic).replace(' loading="lazy"',""):"";
const grip=l=>`<span class="shop-grip" data-sgrip role="button" tabindex="0" aria-label="Drag to move this ${l}. Arrow keys work too.">${A.GRIP}</span>`;
const LET="ABCDEFGHIJKLMNOPQRSTUVWXYZ";
/* ed: building. key: with answers. num: the question number */
function draw(b,ed,key,num){
 const F=(p,ph,tag,v)=>{tag=tag||"span";const x=v!==undefined?v:p.split(".").reduce((o,k)=>o==null?o:o[k],b);return ed?`<${tag} class="shop-ed" contenteditable="true" spellcheck="true" data-p="${p}" data-ph="${esc(ph)}"${sty(b,p,tag)}>${br(x||"")}</${tag}>`:x?`<${tag}${sty(b,p,tag)}>${br(x)}</${tag}>`:""};
 const S=(p,tag)=>sty(b,p,tag);
 const ic=(p,v)=>ed?`<button type="button" class="sh-pic" data-spic="${p}" aria-label="Choose a picture">${v?pic(v):"<i>Add a picture</i>"}</button>`:v?`<span class="sh-pic">${pic(v)}</span>`:"";
 const rowEd=(i,h,arr)=>ed?`<div class="sh-row" data-mv="${i}">${grip("line")}<div>${h}</div><button type="button" class="sh-x" data-sdel="${arr||"L"}.${i}" aria-label="Remove this line">Remove</button></div>`:h;
 const more=(t,arr)=>ed?`<button type="button" class="tr-a noprint" data-sadd="${arr||"L"}">${t}</button>`:"";
 const opt=(k,L,def)=>{const now=b[k]===undefined?def:b[k];return ed?`<div class="sh-opt noprint">${L.map(([v,t])=>`<button type="button" class="chipb${now===v?" on":""}" data-sset="${k}" data-v="${v}" aria-pressed="${now===v}">${t}</button>`).join("")}</div>`:""};
 const pz=()=>opt("pz",[[.7,"Small pictures"],[1,"Medium"],[1.5,"Big"]],1),stretch=k=>ed?`<button type="button" class="sh-rz noprint" data-srz="${k}" aria-label="Drag to make this taller or shorter. Arrow keys work too." title="Drag to make it taller or shorter"></button>`:"";
 const cw=Math.min(80,Math.max(20,b.cw||50)),two=`style="grid-template-columns:minmax(0,${cw}fr) minmax(0,${100-cw}fr)"`;
 const q=(ph)=>{const h=F("t",ph,"div");return h?`<div class="sh-q">${num?`<b>${num}.</b>`:""}${h}</div>`:""};
 const size=opt("n",[[1,"Small"],[3,"Medium"],[6,"Big"]]),L=b.L||[],full=L.map((x,i)=>[x,i]).filter(([x])=>ed||b.y==="cols"||(Array.isArray(x)?x[0]||x[1]:x&&typeof x==="object"?x.t||x.ic:x));
 switch(b.y){
 case "head":return F("t","Heading","h3");
 case "text":return F("t","Type your words here","p");
 case "list":{if(ed)return opt("m",[["dot","Dots"],["num","Numbers"],["check","Check boxes"]])+`<div data-arr="L">${L.map((x,i)=>rowEd(i,F("L."+i,"Type here","div"))).join("")}</div>`+more("Add a line");const t=b.m==="num"?"ol":"ul";return full.length?`<${t} class="sh-l ${b.m}">${full.map(([x,i])=>`<li><div${S("L."+i)}>${br(x)}</div></li>`).join("")}</${t}>`:""}
 case "box":return ed||b.t||b.d?`<div class="sh-box">${ic("ic",b.ic)}<div>${F("t","Title","h4")}${F("d","What to remember","p")}</div></div>${pz()}`:"";
 case "cols":return ed?`<div class="sh-c2 h" ${two}>${F("h.0","First column","div")}${F("h.1","Second column","div")}</div><div data-arr="L">${L.map((x,i)=>rowEd(i,`<div class="sh-c2" ${two}>${F(`L.${i}.0`,"Type here","div")}${F(`L.${i}.1`,"Type here","div")}</div>`)).join("")}</div>`+more("Add a row"):full.length?`<table class="sh-tb"><colgroup><col style="width:${cw}%"><col></colgroup><thead><tr><th${S("h.0","th")}>${br(b.h[0])}</th><th${S("h.1","th")}>${br(b.h[1])}</th></tr></thead><tbody>${full.map(([x,i])=>`<tr${x[0]||x[1]?"":' class="sh-wr"'}><td${S(`L.${i}.0`,"td")}>${br(x[0])}</td><td${S(`L.${i}.1`,"td")}>${br(x[1])}</td></tr>`).join("")}</tbody></table>`:"";
 case "steps":case "pics":case "cut":{const w={steps:"step",pics:"picture",cut:"card"}[b.y];return ed||full.length?`<div class="sh-ps ${b.y}" data-arr="L" style="--n:${b.ac||(b.y==="cut"?3:4)}">${full.map(([x,i],j)=>`<div class="sh-p"${ed?` data-mv="${i}"`:""}>${ed?`<div class="sh-pt noprint">${grip(w)}<button type="button" class="sh-x" data-sdel="L.${i}">Remove</button></div>`:""}${b.y==="steps"?`<b class="sh-no">${j+1}</b>`:""}${ic(`L.${i}.ic`,x.ic)}${F(`L.${i}.t`,"Words","div",x.t)}</div>`).join("")}</div>${more("Add a "+w)}${pz()}${opt("ac",[[2,"2 across"],[3,"3"],[4,"4"],[5,"5"]],b.y==="cut"?3:4)}`:""}
 case "lines":return q("Type your question")+size+(ed||b.t?`<div class="sh-ln">${"<i></i>".repeat(b.n)}</div>`+stretch("lines"):"");
 case "form":return ed?`<div data-arr="L">${L.map((x,i)=>rowEd(i,`<div class="sh-f">${F("L."+i,"What goes on this line?","span")}<i></i></div>`)).join("")}</div>`+more("Add a line"):full.map(([x,i])=>`<div class="sh-f"><span${S("L."+i)}>${br(x)}</span><i></i></div>`).join("");
 case "draw":return q("What should they draw or write?")+size+`<div class="sh-dr" style="height:${Math.round(b.n*58+30)}px"></div>`+stretch("draw");
 case "rate":return ed||b.t?q("What are they rating?")+`<div class="sh-rt">${F("a","Low end","span")}${[0,1,2,3,4].map(i=>{const v=(b.r||[])[i]||String(i+1);return ed?`<b class="shop-ed" contenteditable="true" data-p="r.${i}" data-d="${i+1}"${S("r."+i)}>${br(v)}</b>`:`<b${S("r."+i)}>${br(v)}</b>`}).join("")}${F("b","High end","span")}</div>`:"";
 case "pick":{const o=b.o||[];if(ed)return q("Type your question")+`<div class="sh-os">${o.map((x,i)=>`<div class="sh-o"><button type="button" class="sh-ok${b.a===i?" on":""}" data-sset="a" data-v="${i}" aria-pressed="${b.a===i}" aria-label="This is the right answer" title="This is the right answer"></button>${F("o."+i,"Choice","div")}<button type="button" class="sh-x" data-sdel="o.${i}">Remove</button></div>`).join("")}</div><small class="noprint">Tap a circle to mark the right answer.</small> `+more("Add a choice","o");
  return b.t||o.some(Boolean)?q()+`<div class="sh-os">${o.map((x,i)=>x?`<div class="sh-o"><span class="sh-ok${key&&b.a===i?" on":""}"></span><div${S("o."+i)}>${br(x)}</div></div>`:"").join("")}</div>`:""}
 case "fill":{if(ed)return `<small class="noprint">Put [brackets] around the missing word, like: I can take a [breath].</small><div data-arr="L">${L.map((x,i)=>rowEd(i,F("L."+i,"I can take a [breath].","div"))).join("")}</div>`+more("Add a sentence")+opt("w",[[1,"Show a word bank"],[0,"No word bank"]]);
  const W=[...new Set(full.flatMap(([x])=>[...x.matchAll(/\[([^\]]+)\]/g)].map(m=>m[1])))];return full.length?`${b.w&&W.length?`<div class="sh-wb">${mix(W,b.id).map(w=>`<span>${esc(w)}</span>`).join("")}</div>`:""}<ol class="sh-l num">${full.map(([x,i])=>`<li${S("L."+i)}>${br(x).replace(/\[([^\]]+)\]/g,(m,w)=>`<u class="sh-bl">${key?`<b>${w}</b>`:"&nbsp;"}</u>`)}</li>`).join("")}</ol>`:""}
 case "match":{if(ed)return `<small class="noprint">Type the pairs side by side. They get mixed up when it prints.</small><div data-arr="L">${L.map((x,i)=>rowEd(i,`<div class="sh-c2">${F(`L.${i}.0`,"This","div")}${F(`L.${i}.1`,"goes with this","div")}</div>`)).join("")}</div>`+more("Add a pair");
  const M=full.filter(([x])=>x[0]&&x[1]),R=mix(M.map((x,i)=>i),b.id);return M.length?`<div class="sh-m">${M.map((x,i)=>`<div><u>${key?LET[R.indexOf(i)]:"&nbsp;"}</u><span${S(`L.${x[1]}.0`)}>${br(x[0][0])}</span></div><div><b>${LET[i]}</b><span${S(`L.${M[R[i]][1]}.1`)}>${br(M[R[i]][0][1])}</span></div>`).join("")}</div>`:""}
 case "sort":{const c=b.c||[];if(ed)return `<div class="sh-cs">${c.map((x,i)=>`<div class="sh-o">${F("c."+i,"Group name","div")}${c.length>2?`<button type="button" class="sh-x" data-sdel="c.${i}">Remove</button>`:""}</div>`).join("")}</div>${c.length<4?more("Add a group","c"):""}<div data-arr="L">${L.map((x,i)=>rowEd(i,`<div class="sh-c2">${F(`L.${i}.0`,"Something to sort","div")}<select data-ssel="L.${i}.1" aria-label="Goes in">${c.map((g,j)=>`<option value="${j}"${+x[1]===j?" selected":""}>${esc(g||"Group "+(j+1))}</option>`).join("")}</select></div>`)).join("")}</div>`+more("Add something to sort");
  const T=L.map((x,i)=>[...x,i]).filter(x=>x[0]);return T.length?`<div class="sh-wb">${mix(T,b.id).map(x=>`<span${S(`L.${x[2]}.0`)}>${br(x[0])}</span>`).join("")}</div><div class="sh-bx" style="--n:${c.length}">${c.map((g,j)=>`<div><h4${S("c."+j,"h4")}>${br(g||"")}</h4>${key?T.filter(x=>+x[1]===j).map(x=>`<b>${br(x[0])}</b>`).join(""):""}</div>`).join("")}</div>`:""}
 case "tbox":return F("t","Type here","div");
 case "fpic":return ic("ic",b.ic);
 case "page":return ed?`<div class="sh-br">New page starts here</div>`:"";}
 return ""}
/* ---------- how one text box looks. Kept on its piece (or the page, for the name and labels) as st[path] = {z size, b, i, u, al, c words, bg fill, bd outline, h height, f font} ---------- */
const FT=[["","Same as the page"],["Nunito","Regular"],["Lilita One","Big and bold"],["Atkinson Hyperlegible","Easy to read"],["Caitlin Handwriting","My handwriting"],["Georgia","Classic"]];
const BASE={h2:1.9,h3:1.35,h4:1.1},HEX=v=>/^#[0-9a-f]{6}$/i.test(v||"")?v:"";
function css(f,tag){if(!f)return "";const z=(f.z||1)*(BASE[tag]||1),o=[];if(f.z)o.push(`font-size:${z}em`);if(f.b!==undefined)o.push(`font-weight:${f.b?900:400}`);if(f.i)o.push("font-style:italic");if(f.u)o.push("text-decoration:underline");if(f.al)o.push(`text-align:${f.al}`);if(HEX(f.c))o.push(`color:${f.c}`);if(HEX(f.bg))o.push(`background:${f.bg}`);if(HEX(f.bd))o.push(`border:2.5px solid ${f.bd}`);if(HEX(f.bg)||HEX(f.bd))o.push("padding:.3em .55em;border-radius:8px");if(f.h)o.push(`min-height:${(f.h/((f.z||1)*(BASE[tag]||1))).toFixed(2)}em;box-sizing:border-box`+(tag==="td"||tag==="th"?`;height:${(f.h/(f.z||1)).toFixed(2)}em`:""));const n=FT.find(x=>x[0]&&x[0]===f.f);if(n)o.push(`font-family:'${n[0]}',Nunito,sans-serif`);return o.join(";")}
const sty=(o,p,tag)=>{const c=css((o.st||{})[p],tag);return c?` style="${c}"`:""};
/* lines moved, added or taken out: their looks go with them */
function remap(b,arr,f){if(!b.st)return;const n={};for(const k in b.st){const m=k.split(".");if(m[0]===arr&&m[1]!==undefined){const j=f(+m[1]);if(j<0)continue;m[1]=j}n[m.join(".")]=b.st[k]}b.st=n}
const ASKS={lines:1,draw:1,rate:1,pick:1};
const wd=b=>Math.min(100,Math.max(FREE(b)?10:25,b.pw||100)),wcss=w=>w<100?`width:calc(${w}% - ${(14*(1-w/100)).toFixed(2)}px)`:"";
function paper(s,ed,key){const lk=s.look||{},B=s.bl||[],asks=b=>ASKS[b.y]&&(ed||b.t||(b.o||[]).some(Boolean)),nq=B.filter(asks).length;let n=0;
 const T=(p,tag,def,ph)=>{const v=s[p]||def;return ed?`<${tag} class="shop-ed${p==="sub"?" sh-sub":""}" contenteditable="true" spellcheck="true" data-p="${p}" data-ph="${ph||""}"${p==="t"||!def?"":` data-d="${def}"`}${sty(s,p,tag)}>${br(v)}</${tag}>`:v?`<${tag}${p==="sub"?' class="sh-sub"':""}${sty(s,p,tag)}>${br(v)}</${tag}>`:""};
 const open=`<article class="sh-paper ${lk.f||"round"} ${lk.z||"reg"}${lk.bw?" bw":""}${ed?" ed":""}" style="--sc:${HEX(lk.c)||"#0f7f8a"}" data-arr=""><header class="sh-top">${s.ic&&!lk.nopic?`<span class="sh-ti">${pic(s.ic)}</span>`:""}<div>${T("t","h2",s.t,"Name")}${T("sub","p","","Add a line under the name")}${key?`<p class="sh-key">Answer key</p>`:""}</div></header>${lk.nm?`<div class="sh-nm">${["n1","n2"].map((p,i)=>`<div>${T(p,"span",["Name","Date"][i])}</div>`).join("")}</div>`:""}`;
 if(ed)return open+B.map((b,i)=>{const fr=FREE(b);return `<section class="sh-b y-${b.y}${fr?" free":""}" data-b="${b.id}" data-mv="${i}" style="--pz:${b.pz||1};${fr?`left:${b.x}%;width:${wd(b)}%`:wcss(wd(b))}"><div class="sh-tl noprint">${grip("piece")}<span>${PIECES[b.y][0]}</span><button type="button" class="tr-a" data-act="sdup">Copy</button><button type="button" class="tr-a" data-act="sdelb">Remove</button></div>${draw(b,ed,key,asks(b)&&nq>1?++n:0)}${b.y==="page"?"":`<button type="button" class="sh-wd noprint" data-swd aria-label="Drag to make this piece wider or narrower. Arrow keys work too." title="Drag to make it wider or narrower"></button>`}</section>`}).join("")+`</article>`;
 /* finished: narrow pieces that fit side by side share a row; put anywhere pieces go inside the piece they stay beside */
 const has=new Set(B.filter(b=>!FREE(b)).map(b=>b.id)),fl=(id,flow)=>B.filter(b=>FREE(b)&&(has.has(b.at)?b.at:"")===id).map(b=>{const h=draw(b,false,key,0);return h?`<div class="sh-fl y-${b.y}" style="${flow?`margin-left:${b.x}%;margin-top:${b.py}em`:`position:absolute;left:${b.x}%;top:${b.py}em`};width:${wd(b)}%">${h}</div>`:""}).join("");
 let H=open,G=[],sum=0,GF="";const shut=()=>{if(G.length)H+=`<div class="sh-side2">${GF}${G.join("")}</div>`;G=[];sum=0;GF=""};
 B.forEach(b=>{if(FREE(b))return;const f=fl(b.id),w=wd(b);if(b.y==="page"){shut();H+=`<div class="sh-new">${f}</div>`;return}const h=draw(b,ed,key,asks(b)&&nq>1?++n:0);if(!h.trim()&&!f)return;const sec=(x,c)=>`<section class="sh-b y-${b.y}" style="--pz:${b.pz||1};${c}">${x}${h}</section>`;
  if(w>=100){shut();H+=sec(f,"")}else{if(sum+w>100.5)shut();sum+=w;GF+=f;G.push(sec("",wcss(w)))}});
 shut();const end=fl("",1);return H+(end?`<div class="sh-end">${end}</div>`:"")+`</article>`}

/* ---------- the pages ---------- */
let CUR="",PREV=false,KEY=false,EVERY=false;
const hasKey=s=>(s.bl||[]).some(b=>PIECES[b.y]&&PIECES[b.y][4]);
const SC=["#0f7f8a","#2f6fe0","#1fa86a","#8b238f","#c2410c","#b3261e","#8a6100","#13201f"];
function sheetPage(id){const s=get(id),V=A.V();A.setCat(N);
 if(!s||s.u){V.innerHTML=`<p class="tb-none">${s?`This one lives somewhere else. <a href="${esc(s.u)}" target="_blank" rel="noopener">Open it</a>`:"That one isn't here anymore."} <button type="button" class="tr-a" data-go="sheets">See all handouts and worksheets</button></p>`;return}
 const adm=A.ADMIN(),ed=adm&&!PREV,lk=s.look||{},k=hasKey(s),chip=(key,v,t)=>`<button type="button" class="chipb${(lk[key]||"")===v?" on":""}" data-slook="${key}" data-v="${v}" aria-pressed="${(lk[key]||"")===v}">${t}</button>`;
 V.innerHTML=`<div class="pe-free"><div class="umenu noprint"><button type="button" class="on" data-act="sprint">Print</button>${k?`<button type="button" data-act="sprintkey">Print the answer key</button><button type="button" data-act="skey" aria-pressed="${KEY}">${KEY?"Hide answers":"Show answers"}</button>`:""}${adm?`<button type="button" data-act="sprev">${PREV?"Keep building":"See it finished"}</button><button type="button" data-act="sabout">Name, tags and picture</button><button type="button" data-act="sput">Put in a toolbox</button><button type="button" data-act="scopy">Make a copy</button>${adapt(s).length?`<button type="button" data-act="sadapt">Make adapted versions</button>`:""}<button type="button" data-act="sdel">Remove</button>`:A.HERS()?`<button type="button" data-act="build">Change it</button>`:""}<button type="button" data-act="slink">Copy the link</button></div>
 <div class="sh-desk${ed?"":" solo"}"><div class="sh-work noprint">${paper(s,ed,KEY&&!ed)}</div>${ed?`<aside class="sh-side noprint"><p class="note sh-tip">Tap any words to change them. A bar opens for size, color, outline and font. Drag the corner to make the box bigger, or the side of a piece to put two side by side.</p><h3>Add a piece</h3><p class="note" id="sh-where">Goes at the end. Tap a piece on the page first to add under it.</p>${["Words","Pictures","Put anywhere","To fill in","With answers"].map(g=>`<h4>${g}</h4><div class="sh-pal">${Object.keys(PIECES).filter(y=>PIECES[y][1]===g).map(y=>`<button type="button" data-spiece="${y}">${I.svg(PIECES[y][2])}<span>${PIECES[y][0]}</span></button>`).join("")}</div>`).join("")}
 <h3>How it looks</h3><div class="sh-sw">${SC.map((c,i)=>`<button type="button" style="background:${c}" data-slook="c" data-v="${c}" aria-label="Color ${i+1}" aria-pressed="${(lk.c||SC[0])===c}"></button>`).join("")}<label class="sh-any">Any color<input type="color" data-sany value="${HEX(lk.c)||SC[0]}"></label></div><div class="sh-opt">${chip("bw","","Color")}${chip("bw","1","Saves ink")}</div><div class="sh-opt">${chip("z","","Regular")}${chip("z","big","Large print")}</div><div class="sh-opt">${chip("f","","Rounded")}${chip("f","easy","Easy to read")}${chip("f","hand","My handwriting")}</div><div class="sh-opt">${chip("nm","","No name line")}${chip("nm","1","Name and date")}</div></aside>`:""}</div><div class="sh-out">${paper(s,false,false)}</div></div>`;
 mark();seat();const im=V.querySelectorAll(".sh-paper.ed img");im.forEach(i=>i.addEventListener("load",seat));fmtAgain()}
const mark=()=>{const V=A.V();V.querySelectorAll("[data-b]").forEach(e=>e.classList.toggle("cur",e.dataset.b===CUR));const w=document.getElementById("sh-where"),b=V.querySelector(".sh-b.cur");if(w)w.textContent=b?"Goes under the piece with the yellow edge.":"Goes at the end. Tap a piece on the page first to add under it."};
async function bankPage(ok){const V=A.V();A.setCat(N);const mine=all().map(toolOf);let L=mine;
 V.innerHTML=`<section class="ucover tb-cover" style="background:${A.BG(N)};--c:${A.box(N).c}"><div class="unum long" data-bind="tn:${N}:name">${esc(A.tname(N))}</div><p>Build a page from pieces, print it, and put it in any toolbox.</p><span class="art" aria-hidden="true">${I.svg("pencil")}</span></section><div class="umenu noprint">${A.HERS()?`<button type="button" class="on" data-act="snew">Make a new one</button><button type="button" data-act="sown">Add one I already have</button>`:""}<button type="button" data-act="severy" aria-pressed="${EVERY}">${EVERY?"Only the ones made here":"Show the ones on my other sites too"}</button></div><div class="upanel pe-free"><div id="sh-list"></div></div>`;
 const box=document.getElementById("sh-list"),show=(note)=>{if(!L.length){box.innerHTML=`<p class="tb-none">No handouts or worksheets yet.${A.HERS()?' <button type="button" class="tr-a" data-act="snew">Make the first one</button>':""}</p>`;return}box.innerHTML=(note||"")+A.tools("Search handouts and worksheets",L)+`<div id="mm-list"></div>`;A.list(()=>{document.getElementById("mm-list").innerHTML=A.results(L,{})})};
 if(!EVERY)return show();box.innerHTML=`<p class="tb-none" role="status">Opening the ones on your other sites...</p>`;let bad=0;const R=await Promise.all(FROM.map(n=>X.load(n).catch(()=>{bad++;return []})));if(!ok())return;L=mine.concat(A.shown(R.flat().filter(PRINTS)));show(bad?`<p class="msafe">Some of your other sites didn't open, so this isn't everything.</p>`:"")}

/* ---------- sending to made4u, which prints one activity in different versions for different students ---------- */
function adapt(s){const B=s.bl||[],o=[],pk=B.filter(b=>b.y==="pick"&&b.t&&b.o[b.a]&&b.o.filter(Boolean).length>1);const add=(t,d)=>o.push([t,Object.assign({title:s.t+(o.length?" "+(o.length+1):""),dom:[],std:""},d)]);
 if(pk.length)add("Pick the answer",{type:"choose",dir:"Pick the answer.",items:pk.map(b=>[b.t,"",b.o[b.a],b.o.filter((x,i)=>x&&i!==b.a)])});
 B.filter(b=>b.y==="match").forEach(b=>{const L=b.L.filter(x=>x[0]&&x[1]);if(L.length>1)add("Match",{type:"match",dir:"Match.",items:L})});
 B.filter(b=>b.y==="sort").forEach(b=>{const L=b.L.filter(x=>x[0]);if(L.length>1&&b.c.every(Boolean))add("Sort",{type:"sort",dir:"Sort.",cats:b.c,items:L.map(x=>[x[0],+x[1]])})});return o}
const pack=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const adaptUrl=o=>X.url("made4u","#act="+pack(o));

/* ---------- boxes to fill in ---------- */
const tagBox=on=>{const T=[...new Set(TAGS.concat(...all().map(s=>s.tags||[]),on))];return `<fieldset class="sh-tags"><legend>Tags</legend><div class="sh-tl2">${T.map(t=>`<label><input type="checkbox" name="g" value="${esc(t)}"${on.includes(t)?" checked":""}> ${esc(t)}</label>`).join("")}</div><div class="tb-iq"><input data-nt placeholder="A tag that isn't in the list" aria-label="New tag" autocomplete="off"><button type="button" class="btn ghost" data-ntb>Add tag</button></div></fieldset>`};
const wireTags=(d,then)=>{const add=()=>{const i=d.querySelector("[data-nt]"),v=i.value.trim();if(!v)return;const L=[...d.querySelectorAll("[name=g]")],had=L.find(x=>x.value.toLowerCase()===v.toLowerCase());if(had)had.checked=true;else d.querySelector(".sh-tl2").insertAdjacentHTML("beforeend",`<label><input type="checkbox" name="g" value="${esc(v)}" checked> ${esc(v)}</label>`);i.value="";if(then)then()};d.querySelector("[data-ntb]").onclick=add;d.querySelector("[data-nt]").onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();add()}}};
const kinds=k=>`<fieldset class="sh-opt sh-kd"><legend>Kind</legend>${["Handout","Worksheet"].map(t=>`<label><input type="radio" name="k" value="${t}"${t===k?" checked":""}> ${t}</label>`).join("")}</fieldset>`;
/* at: where in which toolbox to put it, if it was started from one */
function make(at){const d=A.dlg("Make a handout or worksheet",`<label><span>Name</span><input name="t" required maxlength="90" autocomplete="off"></label><fieldset class="tb-tm"><legend>Start from</legend>${TPL.map((t,i)=>`<label><input type="radio" name="m" value="${t[0]}"${i?"":" checked"}><b>${t[2]}</b><small>${t[1]}. ${t[3]}</small></label>`).join("")}</fieldset>${A.icons("")}<div class="tb-adds tb-stick"><button class="btn">Make it</button></div>`),t=d.querySelector("[name=t]");A.wireIcons(d,{text:()=>t.value,from:t});t.focus();
 d.querySelector("form").onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),n=String(f.get("t")||"").trim();if(!n)return;const T=TPL.find(x=>x[0]===f.get("m")),s={id:uid(),t:n,d:"",k:T[1],tags:[],ic:f.get("i")||"pencil",look:T[1]==="Worksheet"?{nm:"1"}:{},bl:T[4]()};put(s,at);PREV=false;CUR="";d.close();location.hash="s-"+s.id}}
function put(s,at,msg){return A.save(o=>{(o.sheets=o.sheets||[]).unshift(s);if(at){const b=o.boxes.find(y=>y.n===at.n);if(b)A.putAt(b,A.toolOf(toolOf(s)),at.at)}},msg||"Made. It saves as you type.")}
function haveOne(){const d=A.dlg("Add one I already have",`<p style="margin:0;font-weight:700">Paste a link to a file or page, like Google Drive, Canva or a PDF.</p><label><span>Link</span><input name="u" inputmode="url" required autocomplete="off"></label><label><span>Name</span><input name="t" required maxlength="90" autocomplete="off"></label><label><span>A few words about it</span><input name="d" autocomplete="off"></label>${kinds("Handout")}${tagBox([])}${A.icons("")}<div class="tb-adds tb-stick"><button class="btn">Add it</button></div>`),t=d.querySelector("[name=t]");A.wireIcons(d,{text:()=>t.value,from:t});wireTags(d);d.querySelector("[name=u]").focus();
 d.querySelector("form").onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),v=k=>String(f.get(k)||"").trim(),u=A.link(v("u"));if(!u)return A.bad(d,"That link doesn't look right. Paste the whole address.");if(!v("t"))return A.bad(d,"Give it a name.");if(put({id:uid(),t:v("t"),d:v("d"),k:v("k"),tags:f.getAll("g"),ic:v("i")||"folder",u},null,"Added.")){d.close();A.go()}}}
function about(id){const s=get(id),d=A.dlg("Name, tags and picture",`<label><span>Name</span><input name="t" maxlength="90" value="${esc(s.t)}" autocomplete="off"></label><label><span>A few words about it, for the list</span><input name="d" value="${esc(s.d||"")}" autocomplete="off"></label>${s.u?`<label><span>Link</span><input name="u" value="${esc(s.u)}" autocomplete="off"></label>`:""}${kinds(s.k)}${tagBox(s.tags||[])}${A.icons(s.ic||"pencil")}`),F=d.querySelector("form");
 const keep=()=>{const f=new FormData(F),v=k=>String(f.get(k)||"").trim(),u=s.u?A.link(v("u")):"";if(s.u&&!u)return A.bad(d,"That link doesn't look right, so it wasn't changed.");upd(id,x=>{x.t=v("t")||x.t;x.d=v("d");x.k=v("k");x.tags=f.getAll("g");if(u)x.u=u});A.go()};
 F.onsubmit=e=>e.preventDefault();F.onchange=e=>{if(e.target.name)keep()};wireTags(d,keep);A.wireIcons(d,{text:()=>s.t,pick:i=>{upd(id,x=>{x.ic=i});A.go()}})}
function choosePic(id,bid,p){const s=get(id),b=s.bl.find(x=>x.id===bid),near=p==="ic"?b:b.L[+p.split(".")[1]],d=A.dlg("Choose a picture",`${near.ic?`<button type="button" class="btn ghost" data-nopic>No picture</button>`:""}${A.icons(near.ic||"")}`);d.querySelector("form").onsubmit=e=>e.preventDefault();
 const set=v=>{upd(id,x=>setAt(x.bl.find(y=>y.id===bid),p,v));d.close();A.go()};const n=d.querySelector("[data-nopic]");if(n)n.onclick=()=>set("");A.wireIcons(d,{text:()=>near.t||s.t,pick:set})}
const setAt=(o,p,v)=>{const k=p.split("."),l=k.pop();k.forEach(x=>o=o[x]);o[l]=v};

/* the put anywhere pieces, placed where they'll print. The building page has extra buttons, so it's worked out from the piece itself. */
const EDP=()=>A.V().querySelector(".sh-paper.ed"),bodyTop=e=>(e.querySelector(":scope>.sh-tl")||{nextElementSibling:null}).nextElementSibling||e;
const num=v=>parseFloat(v)||0;
function origin(P,at){const pr=P.getBoundingClientRect(),e=at&&P.querySelector(`[data-b="${at}"]:not(.free)`);if(e)return bodyTop(e).getBoundingClientRect().top-pr.top-P.clientTop;const L=[...P.children].filter(x=>!x.classList.contains("free"));return L[L.length-1].getBoundingClientRect().bottom-pr.top-P.clientTop+18}
const inner=P=>{const c=getComputedStyle(P);return {l:num(c.paddingLeft),w:P.clientWidth-num(c.paddingLeft)-num(c.paddingRight),fs:num(c.fontSize)}};
function seat(){const P=A.V()&&EDP(),s=get(here());if(!P||!s)return;const I2=inner(P);let low=0;P.style.minHeight="";P.querySelectorAll(":scope>.free").forEach(e=>{const b=s.bl.find(x=>x.id===e.dataset.b);if(!b)return;const w=I2.w*wd(b)/100;e.style.width=w+"px";e.style.left=I2.l+I2.w*b.x/100+"px";const t=origin(P,b.at)+b.py*I2.fs;e.style.top=t+"px";low=Math.max(low,t+e.offsetHeight)});if(low)P.style.minHeight=low+50+"px";placeFmt()}
addEventListener("resize",()=>{if(A&&A.V())seat()});

/* ---------- building right on the page ---------- */
const here=()=>(/^s-(.+)$/.exec(A.H())||[])[1],bOf=e=>(e.closest("[data-b]")||{dataset:{}}).dataset.b;
const change=(bid,f,msg)=>{upd(here(),s=>f(s.bl.find(b=>b.id===bid),s),msg);A.go()};
const focusAt=(bid,p)=>{const e=A.V().querySelector(bid?`[data-b="${bid}"] [data-p="${p}"]`:`[data-b] [data-p]`);if(e){e.focus();getSelection().selectAllChildren(e);getSelection().collapseToEnd()}};
const FRESH={list:"",form:"",fill:"",cols:["",""],match:["",""],sort:["",0],steps:{ic:"",t:""},pics:{ic:"",t:""},cut:{ic:"",t:""}};
function addLine(bid,arr,after){let i;change(bid,b=>{const L=b[arr];i=after===undefined?L.length:after+1;remap(b,arr,k=>k>=i?k+1:k);if(b.st&&i)for(const k in Object.assign({},b.st)){const m=k.split(".");if(m[0]===arr&&+m[1]===i-1){m[1]=i;b.st[m.join(".")]=clone(b.st[k])}}L.splice(i,0,arr==="L"?clone(FRESH[b.y]):"")});const t=(get(here()).bl.find(b=>b.id===bid)||{}).y;focusAt(bid,`${arr}.${i}`+(arr!=="L"||typeof FRESH[t]==="string"?"":Array.isArray(FRESH[t])?".0":".t"))}
const flush=()=>{const a=document.activeElement;if(a&&a.matches&&a.matches(".sh-paper [data-p]"))keepText(a)};
function keepText(t){const id=here();if(!id||!A.ADMIN()||!t.isConnected||!t.closest(".sh-paper"))return;const s=get(id),v=t.innerText.replace(/\u00a0/g," ").trim(),p=t.dataset.p,bid=bOf(t);if(!s)return;if(!v)t.textContent=t.dataset.d||"";
 if(!bid){if(p!=="t"){const nv=v===t.dataset.d?"":v;if((s[p]||"")!==nv)upd(id,x=>{if(nv)x[p]=nv;else delete x[p]})}else if(v&&v!==s.t)upd(id,x=>{x.t=v.replace(/\n/g," ")});else if(!v)t.textContent=s.t}
 else if(/^r\./.test(p)){const b=s.bl.find(x=>x.id===bid),i=+p.split(".")[1],nv=v===t.dataset.d?"":v;if(b&&((b.r||[])[i]||"")!==nv)upd(id,x=>{const y=x.bl.find(z=>z.id===bid);y.r=y.r||E(5);y.r[i]=nv})}
 else{const b=s.bl.find(x=>x.id===bid);if(!b)return;const was=p.split(".").reduce((o,k)=>o==null?o:o[k],b)||"";if(was!==v)upd(id,x=>setAt(x.bl.find(y=>y.id===bid),p,v))}
 redo();seat()}
const redo=()=>{const o=document.querySelector(".sh-out"),s=get(here());if(o&&s)o.innerHTML=paper(s,false,false)};
document.addEventListener("focusout",e=>{if(e.target.matches&&e.target.matches(".sh-paper [data-p]"))keepText(e.target)});
document.addEventListener("focusin",e=>{const b=e.target.closest&&e.target.closest(".sh-paper [data-b]");if(b&&b.dataset.b!==CUR){CUR=b.dataset.b;mark()}});
/* Enter makes the next line of a list; everywhere else it's a new line in the same box */
document.addEventListener("keydown",e=>{const t=e.target;if(e.key==="Enter"&&!e.shiftKey&&t.matches&&t.matches(".sh-paper [data-p]")){const m=/^(L|o)\.(\d+)$/.exec(t.dataset.p);if(m){e.preventDefault();e.stopPropagation();const bid=bOf(t);keepText(t);addLine(bid,m[1],+m[2])}}
 const g=t.closest&&t.closest("[data-sgrip]");if(g&&/^Arrow/.test(e.key)){e.preventDefault();const c=g.closest("[data-mv]");if(c.classList.contains("free")){const s=e.shiftKey?4:1,b0=c.dataset.b;upd(here(),x=>{const b=x.bl.find(y=>y.id===b0);if(e.key==="ArrowLeft")b.x=Math.max(0,b.x-s);if(e.key==="ArrowRight")b.x=Math.min(100-wd(b),b.x+s);if(e.key==="ArrowUp")b.py=+(b.py-s*.5).toFixed(2);if(e.key==="ArrowDown")b.py=+(b.py+s*.5).toFixed(2)});seat();redo();return}
  const f=/Left|Up/.test(e.key),sib=f?prev(c):next(c);if(sib){f?sib.before(c):sib.after(c);moved(c);}}},true);
const mvs=c=>[...c.parentNode.children].filter(x=>x.dataset.mv!==undefined&&(x===c||!x.classList.contains("free"))),prev=c=>{const L=mvs(c);return L[L.indexOf(c)-1]},next=c=>{const L=mvs(c);return L[L.indexOf(c)+1]};
function moved(c){const ord=[...c.parentNode.children].filter(x=>x.dataset.mv!==undefined).map(x=>+x.dataset.mv),arr=c.parentNode.dataset.arr,to=ord.indexOf(+c.dataset.mv),bid=arr?bOf(c):"";upd(here(),s=>{const o=arr?s.bl.find(b=>b.id===bid):s,k=arr||"bl";if(arr)remap(o,k,i=>ord.indexOf(i));o[k]=ord.map(i=>o[k][i])});A.go();const P=bid?A.V().querySelector(`[data-b="${bid}"] [data-arr]`):A.V().querySelector(".sh-paper.ed"),r=P&&P.querySelector(`:scope>[data-mv="${to}"] [data-sgrip]`);if(r)r.focus({preventScroll:true})}
document.addEventListener("pointerdown",e=>{const g=e.target.closest&&e.target.closest("#view [data-sgrip]");if(!g)return;flush();e.preventDefault();const c=g.closest("[data-mv]"),G=c.parentNode;if(c.classList.contains("free"))return floatDrag(e,c);c.classList.add("drag");let x=e.clientX,y=e.clientY,did=false,raf;const ps=G.classList.contains("sh-ps"),flatOf=o=>ps||(!G.dataset.arr&&o.offsetWidth<inner(G).w*.9);
 const at=()=>{const o=mvs(c).find(z=>{if(z===c)return false;const r=z.getBoundingClientRect();return y>r.top&&y<r.bottom&&(!flatOf(z)||x>r.left&&x<r.right)});if(!o)return;const flat=flatOf(o),r=o.getBoundingClientRect(),L=mvs(c),down=L.indexOf(o)>L.indexOf(c);if(flat?(down?x>r.left+r.width*.4:x<r.left+r.width*.6):(down?y>r.bottom-Math.min(r.height/2,c.offsetHeight/2+8):y<r.top+Math.min(r.height/2,c.offsetHeight/2+8))){down?o.after(c):o.before(c);did=true}};
 const tick=()=>{const d=y<90?-12:y>innerHeight-90?12:0;if(d){scrollBy(0,d);at()}raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick);
 const mv=v=>{x=v.clientX;y=v.clientY;at()},up=()=>{cancelAnimationFrame(raf);removeEventListener("pointermove",mv);removeEventListener("pointerup",up);removeEventListener("pointercancel",up);c.classList.remove("drag");if(did)moved(c)};addEventListener("pointermove",mv);addEventListener("pointerup",up);addEventListener("pointercancel",up)});
document.addEventListener("change",e=>{const t=e.target;if(t.dataset&&t.dataset.ssel&&A.ADMIN())change(bOf(t),b=>setAt(b,t.dataset.ssel,+t.value))});
/* drag a put anywhere piece: it stays beside whatever it's dropped on */
function follow(e,mv,up){const m=v=>{v.preventDefault();mv(v)},u=()=>{removeEventListener("pointermove",m);removeEventListener("pointerup",u);removeEventListener("pointercancel",u);up()};addEventListener("pointermove",m);addEventListener("pointerup",u);addEventListener("pointercancel",u)}
function floatDrag(e,c){const P=c.parentNode,I2=inner(P),x0=e.clientX+scrollX,y0=e.clientY+scrollY,l0=num(c.style.left),t0=num(c.style.top);let did=false;c.classList.add("drag");
 follow(e,v=>{did=true;c.style.left=Math.min(I2.l+I2.w-c.offsetWidth,Math.max(I2.l,l0+v.clientX+scrollX-x0))+"px";c.style.top=Math.max(0,t0+v.clientY+scrollY-y0)+"px";placeFmt()},()=>{c.classList.remove("drag");if(!did)return;const t=num(c.style.top),pt=P.getBoundingClientRect().top+P.clientTop,L=[...P.children].filter(x=>x.dataset.b&&!x.classList.contains("free")&&!x.classList.contains("y-page"));let at="";const last=L[L.length-1];
  if(last&&t<last.getBoundingClientRect().bottom-pt){at=L[0].dataset.b;L.forEach(z=>{if(bodyTop(z).getBoundingClientRect().top-pt<=t)at=z.dataset.b})}
  const o=origin(P,at),b0=c.dataset.b,py=(t-o)/I2.fs,x=(num(c.style.left)-I2.l)/I2.w*100;upd(here(),s=>{const b=s.bl.find(y=>y.id===b0);b.at=at;b.x=+x.toFixed(2);b.py=+(at?py:Math.max(0,py)).toFixed(2)},"Moved.");seat();redo()})}
/* the side of a piece, and the bottom of writing lines and drawing boxes */
const setW=(e,b,w)=>{if(e.classList.contains("free")){const P=e.parentNode;e.style.width=inner(P).w*w/100+"px"}else e.style.cssText=`--pz:${b.pz||1};${wcss(w)}`};
const snapW=(w,b)=>{const lo=FREE(b)?10:25,hi=FREE(b)?100-b.x:100;w=Math.min(hi,Math.max(lo,w));if(!FREE(b))for(const k of [25,33.33,50,66.66,75,100])if(Math.abs(w-k)<2.5)return k;return +w.toFixed(1)};
const keepW=(bid,w)=>{upd(here(),s=>{const b=s.bl.find(x=>x.id===bid);b.pw=w},"Resized.");seat();redo()};
const TALL={lines:[34,0,1,30],draw:[58,30,.5,16]};
document.addEventListener("pointerdown",e=>{const h=e.target.closest&&e.target.closest("#view [data-swd],#view [data-srz]");if(!h)return;flush();e.preventDefault();e.stopPropagation();const c=h.closest("[data-b]"),bid=c.dataset.b,b=get(here()).bl.find(x=>x.id===bid);
 if(h.dataset.srz){const [u,off,lo,hi]=TALL[b.y],box=c.querySelector(b.y==="lines"?".sh-ln":".sh-dr"),y0=e.clientY+scrollY,h0=box.offsetHeight,ln=b.y==="lines"?h0/b.n:u;let n=b.n;return follow(e,v=>{n=Math.min(hi,Math.max(lo,(h0+v.clientY+scrollY-y0-off)/ln));if(b.y==="lines"){n=Math.round(n);box.innerHTML="<i></i>".repeat(n)}else box.style.height=n*u+off+"px"},()=>{if(n!==b.n)change(bid,x=>{x.n=+n.toFixed(2)},"Resized.")})}
 const I2=inner(c.parentNode),l=c.getBoundingClientRect().left;let w=wd(b);follow(e,v=>{w=snapW((v.clientX-l)/I2.w*100,b);setW(c,b,w)},()=>{if(w!==wd(b))keepW(bid,w)})},true);
document.addEventListener("keydown",e=>{const h=e.target.closest&&e.target.closest("#view [data-swd],#view [data-srz]");if(!h||!/^Arrow/.test(e.key))return;e.preventDefault();const c=h.closest("[data-b]"),bid=c.dataset.b,b=get(here()).bl.find(x=>x.id===bid),d=/Right|Down/.test(e.key)?1:-1;
 if(h.dataset.srz){const [,,lo,hi]=TALL[b.y];change(bid,x=>{x.n=Math.min(hi,Math.max(lo,x.n+d))});const k=A.V().querySelector(`[data-b="${bid}"] [data-srz]`);if(k)k.focus()}else{const w=Math.min(FREE(b)?100-b.x:100,Math.max(FREE(b)?10:25,wd(b)+d*5));setW(c,b,w);keepW(bid,w)}});

/* ---------- the bar over a text box, and the corner that resizes it ---------- */
let BAR,COR,SELB=null,WHOLE=false,SWK="";
const ZS=[.6,.7,.8,.9,1,1.15,1.3,1.5,1.75,2,2.5,3,4],COLS=["#13201f","#ffffff","#0f7f8a","#2f6fe0","#1fa86a","#8b238f","#c2410c","#b3261e","#ffd60a","#d3eff1","#dce7ff","#d3f3e2","#f6dcf7","#ffe6d5","#fff3b0","#e8eceb"];
const elOf=()=>{const P=SELB&&A.V()&&EDP();return P?[...P.querySelectorAll("[data-p]")].find(x=>x.dataset.p===SELB.p&&(bOf(x)||"")===SELB.b)||null:null};
const icn=d=>`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true">${d}</svg>`;
function fmtUI(){if(BAR)return;BAR=document.createElement("div");BAR.className="sh-fmt pe-free noprint";BAR.setAttribute("role","toolbar");BAR.setAttribute("aria-label","Change this text box");COR=document.createElement("button");COR.type="button";COR.className="sh-cor pe-free noprint";COR.title="Drag to resize this box";COR.setAttribute("aria-label","Drag to resize this text box. Arrow keys work too.");document.body.append(BAR,COR);
 /* the text box keeps the cursor while the bar is used */
 BAR.addEventListener("pointerdown",e=>{if(!e.target.closest("select,input"))e.preventDefault()});BAR.addEventListener("mousedown",e=>{if(!e.target.closest("select,input"))e.preventDefault()});
 BAR.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const D=b.dataset,f=lookNow();
  if(D.z){const i=ZS.reduce((m,v,j)=>Math.abs(v-(f.z||1))<Math.abs(ZS[m]-(f.z||1))?j:m,0),v=ZS[Math.min(ZS.length-1,Math.max(0,i+ +D.z))];fmt("z",v===1?undefined:v)}
  else if(D.t==="b"){const el=elOf(),on=el&&+getComputedStyle(el).fontWeight>600;fmt("b",on?0:1)}
  else if(D.t)fmt(D.t,f[D.t]?undefined:1);else if(D.al)fmt("al",f.al===D.al?undefined:D.al);
  else if(D.sw){SWK=SWK===D.sw?"":D.sw;drawFmt()}else if(D.c!==undefined)fmt(SWK,D.c||undefined);
  else if(D.whole){WHOLE=!WHOLE;drawFmt()}else if(D.clear)fmt(null)});
 BAR.addEventListener("change",e=>{const t=e.target;if(t.matches("select"))fmt("f",t.value||undefined);else if(t.type==="color")fmt(SWK,t.value)});
 COR.addEventListener("pointerdown",e=>{const el=elOf();if(!el)return;e.preventDefault();keepText(el);const sec=el.closest("[data-b]"),b=sec&&get(here()).bl.find(x=>x.id===SELB.b),P=EDP(),I2=inner(P),x0=e.clientX,y0=e.clientY+scrollY,h0=el.offsetHeight,m=b&&b.y==="cols"?/\.(\d)$/.exec(SELB.p):null,row=m&&el.parentNode,l=sec&&sec.getBoundingClientRect().left,w0=sec&&sec.offsetWidth;let h=null,w=null,cw=null;
  follow(e,v=>{const dy=v.clientY+scrollY-y0,dx=v.clientX-x0;if(h!==null||Math.abs(dy)>5){h=Math.max(20,h0+dy);el.style.minHeight=h+"px";el.style.boxSizing="border-box"}
   if(b&&(w!==null||cw!==null||Math.abs(dx)>5)){if(m){const r=row.getBoundingClientRect(),g=12,x=m[1]==="0"?v.clientX-r.left:r.left+r.width*(100-(b.cw||50))/100;if(m[1]==="0"){cw=Math.round(Math.min(80,Math.max(20,x/(r.width-g)*100)));sec.querySelectorAll(".sh-c2").forEach(z=>z.style.gridTemplateColumns=`minmax(0,${cw}fr) minmax(0,${100-cw}fr)`)}else{w=snapW((w0+dx)/I2.w*100,b);setW(sec,b,w)}}else{w=snapW((w0+dx)/I2.w*100,b);setW(sec,b,w)}}placeFmt()},()=>{
   if(h!==null){const z=((lookOf(SELB)||{}).z||1),v=+(h/I2.fs).toFixed(2);fmt("h",v<=1.5*z?undefined:v,true)}
   if(cw!==null)upd(here(),s=>{s.bl.find(x=>x.id===SELB.b).cw=cw},"Resized.");if(w!==null)upd(here(),s=>{s.bl.find(x=>x.id===SELB.b).pw=w},"Resized.");redo();seat()})});
 COR.addEventListener("keydown",e=>{if(!/^Arrow(Up|Down)$/.test(e.key))return;e.preventDefault();const el=elOf();if(!el)return;const v=el.offsetHeight/inner(EDP()).fs+(e.key==="ArrowDown"?.5:-.5);fmt("h",v<1.5?undefined:+v.toFixed(2),true)});
 addEventListener("scroll",()=>placeFmt(),{passive:true,capture:true})}
const lookOf=q=>{const s=get(here()),o=s&&(q.b?s.bl.find(x=>x.id===q.b):s);return o&&(o.st||{})[q.p]},lookNow=()=>SELB&&lookOf(SELB)||{};
function fmt(k,v,one){const el=elOf();if(!el)return;keepText(el);const L=WHOLE&&!one&&SELB.b?[...el.closest("[data-b]").querySelectorAll("[data-p]")]:[el],bid=SELB.b;
 upd(here(),s=>{const o=bid?s.bl.find(x=>x.id===bid):s;o.st=o.st||{};L.forEach(e=>{const p=e.dataset.p,f=k===null?{}:Object.assign({},o.st[p]);if(k!==null){if(v===undefined)delete f[k];else f[k]=v}if(Object.keys(f).length)o.st[p]=f;else delete o.st[p]});if(!Object.keys(o.st).length)delete o.st},"Changed.");
 L.forEach(e=>{const c=css(lookOf({b:bid,p:e.dataset.p}),e.tagName.toLowerCase());if(c)e.style.cssText=c;else e.removeAttribute("style")});redo();seat();drawFmt()}
function drawFmt(){const el=elOf();fmtUI();if(!el){BAR.classList.remove("on");COR.classList.remove("on");SELB=null;return}const f=lookNow(),cs=getComputedStyle(el),on=x=>` aria-pressed="${!!x}"`,al=f.al||{start:"left"}[cs.textAlign]||cs.textAlign;
 BAR.innerHTML=`<div class="r"><button type="button" data-z="-1" aria-label="Smaller words" title="Smaller words">A-</button><button type="button" data-z="1" aria-label="Bigger words" title="Bigger words" style="font-size:20px">A+</button><button type="button" data-t="b"${on(+cs.fontWeight>600)} aria-label="Bold" title="Bold"><b>B</b></button><button type="button" data-t="i"${on(f.i)} aria-label="Italic" title="Italic"><i>I</i></button><button type="button" data-t="u"${on(f.u)} aria-label="Underline" title="Underline"><u>U</u></button>${[["left","M4 6h16M4 12h10M4 18h14"],["center","M4 6h16M7 12h10M5 18h14"],["right","M4 6h16M10 12h10M6 18h14"]].map(([a,d])=>`<button type="button" data-al="${a}"${on(al===a)} aria-label="Line up ${a}" title="Line up ${a}">${icn(`<path d="${d}"/>`)}</button>`).join("")}<select aria-label="Font">${FT.map(([v,t])=>`<option value="${v}"${(f.f||"")===v?" selected":""}>${t}</option>`).join("")}</select></div>
 <div class="r">${[["c","Words"],["bg","Fill"],["bd","Outline"]].map(([k,t])=>`<button type="button" class="w" data-sw="${k}" aria-expanded="${SWK===k}"><span class="d" style="background:${f[k]||(k==="c"?cs.color:"#fff")}"></span>${t}</button>`).join("")}${SELB.b?`<button type="button" class="w" data-whole="1"${on(WHOLE)}>Whole piece</button>`:""}<button type="button" class="w" data-clear="1">Reset</button></div>
 ${SWK?`<div class="r sw">${COLS.map(c=>`<button type="button" data-c="${c}" style="background:${c}" aria-label="Color ${c}"${on(f[SWK]===c)}></button>`).join("")}<button type="button" class="w" data-c="">None</button><label class="w">Any<input type="color" value="${f[SWK]||"#0f7f8a"}" aria-label="Any color"></label></div>`:""}`;
 BAR.classList.add("on");COR.classList.add("on");placeFmt()}
function placeFmt(){if(!BAR||!SELB)return;const el=elOf();if(!el){drawFmt();return}BAR.style.left="0";const r=el.getBoundingClientRect(),h=BAR.offsetHeight,w=BAR.offsetWidth,W=document.documentElement.clientWidth;const fr=el.closest(".free");let t=fr?r.bottom+18:r.top-h-14;if(t<6)t=r.bottom+18;if(fr&&t+h>innerHeight-6)t=r.top-h-56;if(t+h>innerHeight-6)t=Math.max(6,innerHeight-h-6);const off=r.bottom<0||r.top>innerHeight;BAR.style.visibility=COR.style.visibility=off?"hidden":"";BAR.style.top=t+"px";BAR.style.left=Math.max(6,Math.min(W-w-6,r.left))+"px";COR.style.top=r.bottom-9+"px";COR.style.left=Math.min(W-26,r.right-9)+"px"}
const fmtOff=()=>{SELB=null;SWK="";if(BAR){BAR.classList.remove("on");COR.classList.remove("on")}},fmtAgain=()=>{if(SELB){if(elOf())drawFmt();else fmtOff()}};
document.addEventListener("focusin",e=>{const t=e.target;if(!t.matches||!A||!A.ADMIN())return;if(t.matches(".sh-paper.ed [data-p]")){const q={b:bOf(t)||"",p:t.dataset.p};if(!SELB||SELB.b!==q.b||SELB.p!==q.p){SELB=q;SWK=""}if(!SELB.b)WHOLE=false;drawFmt()}else if(SELB&&!t.closest(".sh-fmt,.sh-cor"))fmtOff()});
document.addEventListener("pointerdown",e=>{if(SELB&&!e.target.closest(".sh-fmt,.sh-cor,.sh-paper [data-p],.lan-toast"))fmtOff()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&SELB)fmtOff()});
document.addEventListener("input",e=>{if(e.target.matches&&e.target.matches(".sh-paper.ed [data-p]"))seat()});
document.addEventListener("change",e=>{if(e.target.matches&&e.target.matches("[data-sany]")&&A.ADMIN()){const v=e.target.value;upd(here(),x=>{x.look=x.look||{};x.look.c=v});A.go()}});
addEventListener("hashchange",fmtOff);
/* printing always uses the finished page, never the building one */
const out=k=>{const s=get(here()),o=document.querySelector(".sh-out");if(s&&o)o.innerHTML=paper(s,false,k)};
const go2print=k=>{out(k);const o=document.querySelector(".sh-out"),W=[...o.querySelectorAll("img")].map(i=>i.complete?0:new Promise(r=>{i.onload=i.onerror=r}));Promise.race([Promise.all(W),new Promise(r=>setTimeout(r,4000))]).then(()=>{window.print();out(false)})};
document.addEventListener("click",e=>{const p=e.target.closest&&e.target.closest(".sh-paper.ed [data-b]");if(p&&p.dataset.b!==CUR){CUR=p.dataset.b;mark()}
 const b=e.target.closest&&e.target.closest("button");if(!b)return;const D=b.dataset,a=D.act,id=here(),s=id&&get(id);
 if(a==="snew")return A.asAdmin(()=>make());if(a==="sown")return A.asAdmin(()=>haveOne());
 if(a==="severy"){EVERY=!EVERY;A.go();return}
 if(!s)return;
 if(a==="sprint")return go2print(false);if(a==="sprintkey")return go2print(true);
 if(a==="skey"){KEY=!KEY;if(KEY&&A.ADMIN())PREV=true;A.go();return}
 if(a==="slink"){const u=location.origin+location.pathname+"#s-"+id;navigator.clipboard.writeText(u).then(()=>A.toast("Link copied."),()=>prompt("Copy this link:",u));return}
 if(!A.ADMIN())return;
 if(a==="sprev"){PREV=!PREV;if(!PREV)KEY=false;A.go()}
 else if(a==="sabout")about(id);else if(a==="sput")A.putIn(toolOf(s));
 else if(a==="scopy"){const c=clone(s);c.id=uid();c.t=s.t+" copy";const ids={};c.bl.forEach(x=>x.id=ids[x.id]=uid());c.bl.forEach(x=>{if(x.at)x.at=ids[x.at]||""});put(c,null,"Copied. This is the new one.");location.hash="s-"+c.id}
 else if(a==="sadapt"){const L=adapt(s);if(L.length===1){window.open(adaptUrl(L[0][1]),"_blank","noopener");return}A.dlg("Make adapted versions",`<p style="margin:0;font-weight:700">Each part opens in made4u as its own activity.</p><div class="tb-adds">${L.map(([t,o])=>`<a class="btn ghost" href="${esc(adaptUrl(o))}" target="_blank" rel="noopener">${t}</a>`).join("")}</div>`)}
 else if(a==="sdel"){const before=location.hash;A.save(o=>{o.sheets=o.sheets.filter(x=>x.id!==id);o.boxes.forEach(y=>A.takeOut(y,"sheet:"+id))},"Removed, and taken out of your toolboxes.");if(location.hash===before)location.hash="sheets"}
 else if(a==="sdup"){const i=bOf(b),n=uid();upd(id,x=>{const k=x.bl.findIndex(y=>y.id===i);x.bl.splice(k+1,0,Object.assign(clone(x.bl[k]),{id:n},FREE(x.bl[k])?{py:x.bl[k].py+1.5,x:Math.max(0,Math.min(100-wd(x.bl[k]),x.bl[k].x+3))}:{}))});CUR=n;A.go()}
 else if(a==="sdelb"){const i=bOf(b);upd(id,x=>{const k=x.bl.findIndex(y=>y.id===i),nx=x.bl.slice(k+1).concat(x.bl.slice(0,k).reverse()).find(y=>!FREE(y)&&y.y!=="page");x.bl.forEach(y=>{if(y.at===i)y.at=nx?nx.id:""});x.bl=x.bl.filter(y=>y.id!==i)},"Piece removed.");CUR="";A.go()}
 else if(D.spiece){const n=mk(D.spiece);if(FREE(n)){const c=s.bl.find(y=>y.id===CUR);n.at=c?(FREE(c)?c.at||"":c.y==="page"?"":c.id):""}upd(id,x=>{const k=x.bl.findIndex(y=>y.id===CUR);x.bl.splice(k<0?x.bl.length:k+1,0,n)});CUR=n.id;A.go();const el=A.V().querySelector(`[data-b="${n.id}"]`);if(el){el.scrollIntoView({block:"center"});const f=el.querySelector("[data-p]");if(f)f.focus({preventScroll:true})}}
 else if(D.slook){upd(id,x=>{x.look=x.look||{};if(D.v)x.look[D.slook]=D.v;else delete x.look[D.slook]});A.go()}
 else if(D.spic)choosePic(id,bOf(b),D.spic);
 else if(D.sset)change(bOf(b),y=>{y[D.sset]=isNaN(+D.v)?D.v:+D.v});
 else if(D.sadd)addLine(bOf(b),D.sadd);
 else if(D.sdel){const [k,i]=D.sdel.split(".");change(bOf(b),y=>{remap(y,k,j=>j===+i?-1:j>+i?j-1:j);y[k].splice(+i,1);if(k==="o")y.a=y.a===+i?0:y.a>+i?y.a-1:y.a;if(k==="c")y.L.forEach(z=>{z[1]=+z[1]===+i?0:+z[1]>+i?z[1]-1:+z[1]})},"Removed.")}});
window.TBS={N,init(kit){A=kit},bankPage,sheetPage,make,get,name:id=>(get(id)||{}).t||"",reset(){fmtOff();CUR="";PREV=false;KEY=false}};
})();
