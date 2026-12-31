/* Toolboxes: the Reference bank, plus the templates for new toolboxes (at the bottom).
   Here a "box" is one section of the bank.
   Nothing is copied here. Each toolbox reads the bank straight from the site it belongs to, so a change there shows up here by itself.
   A tool is {id, t name, d words, u link, k kind, g drawer, tags[], img, x extra words to search, s the site it came from}.
   To add a toolbox: copy one in BOXES, give it the next n, and write a load() that returns a list of tools. */
(function(){
"use strict";
/* Every site this one uses, each with its whole address. The school copy (SchoolSites) swaps these one by one,
   and only for sites it has, so keep them written out in full. A new site needs a line here. */
const AT={
 "VisualsStudio":"https://cap136.pages.dev/VisualsStudio/",
 "aac4me":"https://cap136.pages.dev/aac4me/",
 "SocialStoryBuilder":"https://cap136.pages.dev/SocialStoryBuilder/",
 "SocialStoryBooks":"https://cap136.pages.dev/SocialStoryBooks/",
 "staff-training":"https://cap136.pages.dev/staff-training/",
 "meaningmakingmedia":"https://cap136.pages.dev/meaningmakingmedia/",
 "thrive":"https://cap136.pages.dev/thrive/",
 "brain-games":"https://cap136.pages.dev/brain-games/",
 "behavior-lessons":"https://cap136.pages.dev/behavior-lessons/",
 "behavior-sim":"https://cap136.pages.dev/behavior-sim/",
 "paths-extended":"https://cap136.pages.dev/paths-extended/",
 "IEPGoalBank":"https://cap136.pages.dev/IEPGoalBank/",
 "ETRBuilder":"https://cap136.pages.dev/ETRBuilder/",
 "Reinforcers":"https://cap136.pages.dev/Reinforcers/",
 "LessonPlanner":"https://cap136.pages.dev/LessonPlanner/",
 "resources":"https://cap136.pages.dev/resources/",
 "ActivityPlanner":"https://cap136.pages.dev/ActivityPlanner/",
 "ActivityRecipes":"https://cap136.pages.dev/ActivityRecipes/",
 "made4u":"https://cap136.pages.dev/made4u/",
 "adapt_studio":"https://cap136.pages.dev/adapt_studio/",
 "TimelineBuilder":"https://cap136.pages.dev/TimelineBuilder/",
 "ClassroomSetup":"https://cap136.github.io/ClassroomSetup/",
 "GetToKnowMe":"https://cap136.github.io/GetToKnowMe/"
};
const url=(repo,p)=>{if(!AT[repo])throw new Error("Add "+repo+" to AT");return AT[repo]+(p||"")};
/* ---------- reading the other sites ---------- */
const MEMO={},GH=["https://cap136","github.io"].join(".")+"/";
function text(repo,p){const k=repo+"/"+p;return MEMO[k]=MEMO[k]||(async()=>{let r=null;
  const tries=[...new Set([/^(localhost|127\.)/.test(location.hostname)?"/"+k:url(repo,p),GH+k])];
  for(const u of tries){try{r=await fetch(u)}catch(e){r=null}if(r&&r.ok)break}
  if(!r||!r.ok)throw new Error(k+" "+(r?r.status:"didn't load"));return r.text()})().catch(e=>{delete MEMO[k];throw e})}
const json=async(repo,p)=>JSON.parse(await text(repo,p));
/* files that set window.SOMETHING */
async function win(repo,p){const w={};new Function("window",await text(repo,p))(w);return w}
/* one list out of a bigger file: finds "const NAME = [" and reads to the matching bracket */
function lift(src,name,args){const m=new RegExp("(?:const|let|var) "+name+"\\s*=\\s*(?=[\\[{])").exec(src);if(!m)throw new Error("No "+name);
 let i=m.index+m[0].length,a=i,n=0,q="";
 for(;i<src.length;i++){const c=src[i];
  if(q){if(c==="\\")i++;else if(c===q)q="";continue}
  if(c==='"'||c==="'"||c==="`"){q=c;continue}
  if(c==="/"&&src[i+1]==="/"){i=src.indexOf("\n",i);if(i<0)break;continue}
  if(c==="/"&&src[i+1]==="*"){i=src.indexOf("*/",i)+1;continue}
  if(c==="["||c==="{")n++;else if((c==="]"||c==="}")&&!--n){i++;break}}
 const A=args||{};return new Function(...Object.keys(A),"return ("+src.slice(a,i)+")")(...Object.values(A))}
/* edits made on Staff Training and Thrive Bank live in their Google Sheets. This is the same public read those sites do. */
const SHEETS={staff:"https://script.google.com/macros/s/AKfycbwV3zygeFlEQ8-wmbO-m1EWiYX3uxbj5nOVFd6Sperlqf635dt68m2AvJhkKLx1ERMK/exec",thrive:"https://script.google.com/macros/s/AKfycbxyPhB_03O-c5QmJh09ymXzawX3fbd3o-fgxCbQD1WE6jBC1SmWrG-97l1zp_CXSjtlMg/exec"};
async function sheet(k){const c=new AbortController(),t=setTimeout(()=>c.abort(),9000);try{const j=await(await fetch(SHEETS[k]+"?action=all&t="+Date.now(),{signal:c.signal})).json();if(j&&j.ok){try{localStorage.setItem("tbx-sheet-"+k,JSON.stringify({pages:pick(j.pages),lib:j.lib||[]}))}catch(e){}return j}}catch(e){}finally{clearTimeout(t)}
 try{const j=JSON.parse(localStorage.getItem("tbx-sheet-"+k));if(j)return j}catch(e){}return {pages:{},lib:[],miss:1}}
const pick=p=>{const o={};for(const k in p||{})if(/^_b:/.test(k))o[k]=p[k];else if(k==="_site"&&p[k]&&p[k].bank)o[k]={bank:p[k].bank};return o};

/* ---------- small pieces ---------- */
const slug=s=>String(s).toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,60);
const plain=s=>String(s==null?"":s).replace(/\p{Extended_Pictographic}|\uFE0F|\u200D/gu,"").replace(/\s+/g," ").trim();
const web=u=>/^https?:\/\//i.test(String(u||""))?String(u):"";
const list=s=>Array.isArray(s)?s.filter(Boolean):String(s||"").split(/[,;]/).map(x=>x.trim()).filter(Boolean);
const yt=u=>{const m=/(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})(?![\w-])/.exec(u||"");return m?m[1]:""};
const cover=u=>yt(u)?`https://i.ytimg.com/vi/${yt(u)}/mqdefault.jpg`:"";
const T=(s,id,t,d,u,k,g,more)=>Object.assign({s,id:s+":"+id,t:plain(t),d:plain(d),u:web(u),k,g,tags:[]},more||{});
/* a site's lesson files. Its helpers (a sort, a quiz...) are stood in for, since only names and links are needed. */
async function lessons(repo,kind){const h=await text(repo,"index.html"),F=[...new Set(h.match(/data\/unit\d+\.js/g)||[])],PE=[];
 const ENV=new Proxy({},{has:(t,k)=>k!=="PE",get:(t,k)=>k===Symbol.unscopables?undefined:k in window&&/^(Math|String|Array|Object|Number|JSON|undefined)$/.test(k)?window[k]:(id,t2,d)=>({id,t:t2,d})});
 for(const f of F){const src=await text(repo,f);new Function("PE","ENV","with(ENV){"+src+"\n}")(PE,ENV)}
 const out=[];PE.sort((a,b)=>a.n-b.n).forEach(u=>{const g=`Unit ${u.n}: ${u.t}`;(u.lessons||[]).forEach(l=>{const a=`#l${l.n}`,L=`Lesson ${l.n}: ${l.t}`;
  out.push(T(repo,"l"+l.n,l.t,l.q,url(repo,a),kind||"Lesson",g,{note:"Lesson "+l.n,x:u.t}));
  (l.g||[]).forEach(x=>x&&x.id&&typeof x.t==="string"&&out.push(T(repo,`l${l.n}-${x.id}`,x.t,typeof x.d==="string"?x.d:"",url(repo,`${a}-${x.id}`),"Game",g,{note:L,x:l.t})));
  out.push(T(repo,`l${l.n}-sheet`,"Worksheet: "+l.t,"Printable, with an answer key.",url(repo,a+"-sheet"),"Printable",g,{note:L}),
   T(repo,`l${l.n}-cards`,"Cue and response cards: "+l.t,"Ready to print and laminate.",url(repo,a+"-cards"),"Printable",g,{note:L}))})});
 return out}
/* one part of a toolbox can fail (a site is down) without losing the rest */
async function all(...jobs){const r=await Promise.allSettled(jobs.map(j=>j())),out=[];r.forEach(x=>x.status==="fulfilled"?out.push(...x.value):(out.miss=1,console.warn("Toolboxes:",x.reason)));if(!out.length&&out.miss)throw new Error("empty");return out}

/* ---------- the toolboxes ---------- */
const VS="VisualsStudio",ST="staff-training";
const BOXES=[
{n:1,t:"Visuals",d:"Timers, routines, talking boards, sensory breaks and pictures",c:"#ff5a5f",b:"#ffe1e1",i:"timer",sites:[[VS,"Visuals Studio","hubs/timers/?share=1"],["aac4me","aac4me",""]],
 load:()=>all(async()=>[["timers/?share=1","Visuals Studio","Make visual timers, routines, First/Then and choice boards.","Tool"],["aac/","Talk (AAC)","A talking board for the screen, with pictures and voices.","Tool"],["breathe/","Breathe","A breathing guide for the big screen or one student.","Sensory break"],["bottle/","Sensory Bottle","Shake it and watch it settle.","Sensory break"],["bin/","Sensory Bin","Dig and find on the screen.","Sensory break"],["slime/","Slime","Stretch and squish on the screen.","Sensory break"],["tray/","Sensory Tray","Draw and smooth it over again.","Sensory break"],["sensory/","Visual Sensory Break","All the sensory breaks on one page.","Sensory break"],["pdf/","PDF Combiner","Put pages together, in order, for printing.","Tool"],["themes/","My themes","Make a look and use it on your timers.","Tool"]].map(x=>T(VS,x[0],x[1],x[2],url(VS,"hubs/"+x[0]),x[3],x[3]==="Tool"?"Make a visual":"Sensory breaks")).concat(T("aac4me","home","aac4me","The talking board by itself.",url("aac4me"),"Tool","Make a visual")),
  async()=>{const B=(g,name,emoji,src,o)=>Object.assign({g,name},o),L=lift(await text(VS,"hubs/shared/timers.js"),"BANK_C",{B}),W={race:"Race",traffic:"Traffic light",hourglass:"Sand timer",tokens:"Token board",wedge:"Red wedge",ring:"Ring",reveal:"Picture reveal",battery:"Battery",jar:"Jar",steps:"Picture steps"};
   return L.map(x=>T(VS,"r-"+slug(x.name),x.name,[x.min?x.min+" min":"",W[x.style]||"",x.label&&x.label!==x.name?x.label:""].filter(Boolean).join(" · "),url(VS,"hubs/timers/?share=1"),x.steps?"Routine":"Timer","Ready-made timers and routines",{tags:[plain(x.g)],note:"In the Ready-made folders"}))},
  async()=>(await json("SocialStoryBuilder","library/library.json")).items.map(x=>T("SocialStoryBuilder","pic-"+x.id,x.name,"",x.src,"Picture","Pictures",{img:web(x.src),pic:1,tags:[x.cat],note:x.credit})))},
{n:2,t:"Staff trainings",d:"Slideshows, lessons, videos, books, handouts and forms for adults",c:"#2f6fe0",b:"#dce7ff",i:"present",sites:[[ST,"Staff Training",""],[ST,"All the banks","#banks"]],
 load:async()=>{const [idx,seed,sh]=await Promise.all([win(ST,"slides/index.js"),win(ST,"data/banks.js"),sheet("staff")]),S=seed.BK_SEED,names=Object.fromEntries(S.banks.map(b=>[b[0],b[1]])),tn=Object.fromEntries(S.tags),K={trainings:"Training",decks:"Slideshow",videos:"Video",books:"Book",activities:"Game",handouts:"Handout",questions:"Question"};
  const P=sh.pages||{},B={};(idx.BK_INDEX||[]).forEach(d=>B["d:"+d.id]={bank:"decks",t:d.t,d:d.d,tags:d.tags,hid:d.hid});S.seed.forEach(x=>B[x.id]=x);
  const extra=P["_b:_tags"]||{};if(Array.isArray(extra.list))extra.list.forEach(t=>tn[t[0]]=t[1]);
  for(const k in P){const id=k.slice(3);if(!/^_b:/.test(k)||/^(_|s:|a-l|h-l|u:)/.test(id)||!P[k])continue;if(B[id]||P[k].bank)B[id]=Object.assign({},B[id],P[k])}
  const out=[];for(const id in B){const x=B[id];if(!K[x.bank]||x.del||x.gone||x.priv||x.hid||/\(private\)/.test(x.t||""))continue;
   const own=x.url&&!web(x.url)?url(ST,x.url):web(x.url),links=(x.urls||[]).filter(l=>web(l[1])),page=url(ST,"#"+(id.startsWith("d:")?"d-"+id.slice(2):"i-"+id));
   out.push(T(ST,id,x.t,x.d,own||page,K[x.bank],names[x.bank],{tags:(x.tags||[]).map(t=>tn[t]).filter(t=>t&&t!=="Needs a new link"),img:cover(own),more:links}))}
  return out.concat(await all(()=>lessons(ST)).then(L=>L.map(x=>Object.assign(x,{tags:[x.g.replace(/^Unit \d+: /,"")],g:x.k==="Printable"?"Handouts":x.k==="Game"?"Activities and games":"Lessons"}))).catch(()=>[]),
   [["cps/","CPS and Plan B forms","Problem Solving Plan, ASUP and meeting checklists. Fill in, print or copy."],["fba/","Behavior and classroom forms","FBA, FAST, FACTS, MSWOR, observations, behavior plans and CHAMPS."],["board.html","Page Board","Cut, combine and write on PDF pages."],["studio/","Story and Game Maker","Build a story or a live game for a training."],["day/","Morning to Night","A pixel game about one day, with a teacher version and a student version."]].map(x=>T(ST,x[0],x[1],x[2],url(ST,x[0]),"Tool","Forms and tools")))}},
{n:3,t:"Meaning making media",d:"Scenes from shows, movies and books that start real conversations",c:"#8b238f",b:"#f0dcf2",i:"film",sites:[["meaningmakingmedia","Meaning Making Media",""],["meaningmakingmedia","Media bank","#bank"]],
 load:async()=>{const R="meaningmakingmedia",[bw,sw,kw]=await Promise.all([win(R,"data/bank.js"),win(R,"data/site.js").catch(()=>({})),win(R,"data/books.js").catch(()=>({}))]),B=bw.MMM_BANK,S=sw.YCH_SITE||{},s=S.bank||{},ov=s.over||{},th=S.themes||{};
  const TI=new Map(B.titles.map(t=>[t.t,Object.assign({},t,(s.titles||{})[t.t])]));for(const t in s.titles||{})if(!TI.has(t))TI.set(t,s.titles[t]);
  const tn=n=>(th[n]||{}).name||(B.topics.find(t=>t.n===n)||{}).t||"Other",gone=new Set(Object.keys(s.groups||{}).filter(g=>s.groups[g].del));
  return B.items.concat(s.add||[]).map(x=>Object.assign({},x,ov[x.id])).filter(x=>!x.del&&!gone.has(x.g)).map(x=>{const m=TI.get(x.t)||{},c=(x.l||[]).find(l=>yt(l[1]));
   return T(R,x.id,x.t+(x.s?": "+x.s:""),x.w,url(R,"#x-"+encodeURIComponent(x.id)),m.k||"Other",tn(x.n),{img:c?cover(c[1]):"",q:plain(x.q),tags:(m.a||[]).map(a=>"For "+a.toLowerCase()).concat((x.also||[]).map(tn)),note:[m.y,m.n].filter(Boolean).join(" · "),more:c?[["Watch the clip",c[1]]]:[]})})
   .concat(((kw.MMM_BOOKS||{}).books||[]).map(b=>T(R,"book-"+slug(b.t),b.t,b.d,web(((b.l||[])[0]||[])[1])||url(R,"#books"),"Book","Books and sources",{note:b.a,tags:(b.n||[]).map(tn)})))}},
{n:4,t:"Feelings and calm",d:"Calm tools, SEL slides, strategies, standards and brain games",c:"#1fa86a",b:"#d3f3e2",i:"heart",sites:[["thrive","Thrive Bank",""],["brain-games","Brain Games",""]],
 load:async()=>{const R="thrive",[src,calm,sh]=await Promise.all([text(R,"data.js"),text(R,"calm.js"),sheet("thrive")]),L=n=>lift(src,n),C=L("COMPETENCIES"),ST_=L("STANDARDS"),SG=L("STRATEGIES"),sn=Object.fromEntries(SG.map(x=>[x.id,x.name])),cn=Object.fromEntries(C.map(x=>[x.id,x.name]));
  const it=(((sh.pages||{})._site||{}).bank||{}).items||{},put=(l,A,f)=>A.map(x=>Object.assign({},x,{id:l+"-"+f(x)})).map(x=>Object.assign(x,it[x.id])).concat(Object.keys(it).filter(id=>it[id].isNew&&it[id].list===l).map(id=>Object.assign({id},it[id]))).filter(x=>!x.gone&&(x.title||x.name||x.text));
  const sl=x=>slug(x.title),tg=x=>list(x.strat).map(s=>sn[s]).concat([...new Set(list(x.std).map(c=>cn[c[0]]))]).filter(Boolean),pv=u=>/dropbox\.com\/(preview|home)\//i.test(u||"")?"":web(u);
  const out=[...put("calm",lift(calm,"CALM"),sl).map(x=>T(R,x.id,x.title,x.note,pv(x.url)||url(R,"#calm"),x.fmt||"Website","Calm tools",{tags:tg(x),x:x.tags,note:[x.ages&&"Ages "+x.ages,x.time,x.cost].filter(Boolean).join(" · "),img:cover(x.url)})),
   ...put("res",L("RESOURCES"),sl).map(x=>T(R,x.id,x.title,x.note,pv(x.url)||url(R,"#library"),x.type||"Resource","Slides, trainings and printables",{tags:tg(x)})),
   ...put("book",L("BOOKS"),sl).map(x=>T(R,x.id,x.title,x.idea,pv(x.training)||pv(x.web)||url(R,"#books"),"Book","Books",{note:x.author,tags:tg(x),more:[["Website",x.web],["Podcast",x.pod]].filter(l=>web(l[1]))})),
   ...put("media",L("MEDIA"),sl).map(x=>T(R,x.id,x.title,x.moment,url(R,"#media"),x.kind||"Show","Movies and shows",{q:plain(x.ask),tags:tg(x),note:x.age})),
   ...put("strat",SG,x=>x.id).map(x=>T(R,x.id,x.name,x.desc,url(R,"#"+x.id.replace("strat-","strategy-")),"Strategy","Calming strategies",{note:x.when})),
   ...put("std",ST_,x=>x.id).map(x=>T(R,x.id,x.text,(x.talk||[])[0],url(R,"#standard-"+x.id.replace("std-","")),"Standard","Ohio K-2 SEL standards",{note:x.id.replace("std-",""),tags:tg({strat:x.strat,std:[x.id.replace("std-","")]})})),
   ...(sh.lib||[]).filter(r=>r.on!==false&&r.title).map(r=>T(R,"lib-"+r.id,r.title,r.note,pv(r.url)||url(R,"#library"),r.type||"Resource",{calm:"Calm tools",book:"Books",media:"Movies and shows"}[r.kind]||"Slides, trainings and printables",{tags:tg(r)}))];
  return out.concat([["kids/","Brain Buddies","Quizzes, matching and more for kids."],["grownups/","Brain Team Games","The Regulated Brain games for adults."],["helper-by-age/","Which Helper Helps?","By age group, Pre-K to grown-ups."]].map(x=>T("brain-games",x[0],x[1],x[2],url("brain-games",x[0]),"Game","Brain games")))}},
{n:5,t:"Behavior lessons",d:"Lessons, games, scenario practice and ways to respond",c:"#f37321",b:"#ffe2cc",i:"stand",sites:[["behavior-lessons","Behavior Lessons",""],["behavior-sim","Behavior Sim",""]],
 load:()=>all(()=>lessons("behavior-lessons"),
  async()=>{const src=await text(ST,"studio/otr.js"),W=src.slice(src.indexOf("const WAYS={")),out=[];for(const m of W.slice(0,W.indexOf("\n};")).matchAll(/^\s*(\w+):\{n:"([^"]+)",g:"([^"]+)"/gm))out.push(T("behavior-lessons","way-"+m[1],m[2],"A way for everyone to answer.",url("behavior-lessons","studio/"),"Way to respond","Ways to respond",{tags:[m[3]]}));return out},
  async()=>[T("behavior-sim","home","Behavior Sim","Watch a scene, choose what to do, get feedback and a certificate.",url("behavior-sim"),"Practice","Practice scenarios"),T("behavior-lessons","studio","Story and Game Maker","Build a story, a live game or response cards.",url("behavior-lessons","studio/"),"Tool","Practice scenarios")])},
{n:6,t:"PATHS",d:"Games, worksheets and cards for Units 1 to 10",c:"#0f9aa8",b:"#cff0f3",i:"path",sites:[["paths-extended","PATHS Extended",""],["paths-extended","Staff version","studio/"]],load:()=>all(()=>lessons("paths-extended"))},
{n:7,t:"IEP goals",d:"Goals with objectives, by area and ABLLS-R level",c:"#4b5fd6",b:"#e0e4ff",i:"target",sites:[["IEPGoalBank","IEP Goal Bank",""],["ETRBuilder","ETR Builder",""]],
 load:async()=>{const R="IEPGoalBank",h=await text(R,"index.html"),D=lift(h,"DOMAINS"),AB=lift(h,"ABLLS"),LV=lift(h,"LEVELS"),fill=s=>String(s||"").replace(/\{student\}/g,"the student").replace(/\{(\w+)\}/g,"___"),go=t=>url(R,"?q="+encodeURIComponent(t));
  return lift(h,"BUILTIN").map(x=>T(R,x.id,x.title,fill(x.t),go(x.title),"Goal",(D[x.d]||{}).label||"Other",{x:x.tags+" "+(x.obj||[]).map(fill).join(" "),tags:x.ab&&AB[x.ab]?["ABLLS-R "+x.ab+": "+AB[x.ab]]:[]}))
   .concat(lift(h,"LEVEL_GOALS").map(([L,lv,t,b,obj],i)=>T(R,"lv"+L+lv+i,t,fill(b),go(t),"ABLLS-R goal","ABLLS-R "+L+": "+AB[L],{note:LV[lv],x:(obj||[]).join(" "),tags:[String(LV[lv]).replace(/ \(.*/,"")]})))}},
{n:8,t:"Reinforcers",d:"Things to earn, tokens and ideas by interest",c:"#d9a400",b:"#fff0bf",i:"star",sites:[["Reinforcers","Reinforcers",""]],
 load:async()=>{const R="Reinforcers",D=(await win(R,"data.js")).RDATA,im=c=>c?`https://cdn.jsdelivr.net/gh/jdecked/twemoji@latest/assets/svg/${c}.svg`:"",out=D.reinforcers.map(r=>T(R,"r-"+slug(r[0]),r[0],r[8],url(R),"Reinforcer",r[1],{tags:list(r[2]).filter(x=>x!=="Any").concat(list(r[4]).map(x=>x==="All"?"All grades":x)),note:[r[5],r[7]].filter(Boolean).join(" · "),x:r[3],warn:plain(r[9])}));
  const S={};D.tokens.forEach(t=>(S[t[0]]=S[t[0]]||{i:t[1],n:[]}).n.push(t[2]));for(const k in S)out.push(T(R,"t-"+slug(k),k,S[k].n.join(", "),url(R),"Token set","Tokens",{tags:S[k].i==="Any"?[]:[S[k].i]}));
  return out.concat((D.interests||[]).map(x=>T(R,"i-"+slug(x[0]),x[0]+" ideas",x[1],url(R),"Interest","Ideas by interest",{tags:[x[0]],note:x[4],x:x[2]+" "+x[3]})))}},
{n:9,t:"Lesson resources",d:"Worksheets, units and sites, matched to Ohio standards",c:"#2f7d4f",b:"#d9f0df",i:"books",big:1,sites:[["LessonPlanner","Lesson Planner",""],["resources","Resource Directory",""]],
 count:async()=>(await json("LessonPlanner","banks/index.json")).filter(b=>LPB[b.id]).reduce((a,b)=>a+(b.count||0),0),
 load:()=>all(...Object.keys(LPB).map(f=>async()=>{const d=await json("LessonPlanner",`banks/${f}.json`),ix=Object.fromEntries(d.head.map((h,i)=>[h,i])),v=(r,h)=>r[ix[h]]||"";
   return d.rows.filter(r=>String(v(r,"Show on Site")).toUpperCase()!=="FALSE").map(r=>T("LessonPlanner",v(r,"ID"),v(r,"Resource Name"),v(r,"Description"),v(r,"Link")||url("LessonPlanner"),f==="curriculum-units"?"Curriculum unit":"Lesson resource",v(r,"Category")||"Other",{note:[v(r,"Grade Level")||v(r,"Grade Bands"),v(r,"Cost")].filter(Boolean).join(" · "),tags:list(v(r,"Grade Bands")).map(b=>"Grades "+b).concat(/free/i.test(v(r,"Cost"))?["Free"]:[],v(r,"Subject")&&v(r,"Subject")!==v(r,"Category")?[v(r,"Subject")]:[],v(r,"Source")||[]),x:[v(r,"Subcategory"),v(r,"Skill"),v(r,"Ohio Standards"),v(r,"Extended Standards"),v(r,"SEL Standards"),v(r,"Season/Theme")].join(" ")}))}),
  async()=>{const u=/CSV_URL\s*=\s*"([^"]+)"/.exec(await text("resources","index.html"));if(!u)return [];const r=await fetch(u[1]);if(!r.ok)throw new Error("Resource sheet "+r.status);return csv(await r.text()).filter(x=>x.Name).map((x,i)=>T("resources",slug(x.Name)+i,x.Name,x.Description,web(x.Link)||url("resources"),x.Type||"Resource","Resource Directory",{tags:list(x.Topic)}))})},
{n:10,t:"Activities and crafts",d:"Crafts, science, sensory, cooking and group games with supplies",c:"#e23d48",b:"#ffdcde",i:"paint",sites:[["ActivityPlanner","Activity Planner",""],["ActivityRecipes","Activity Recipes",""]],
 load:async()=>(await json("ActivityRecipes","data/activities.json")).map(x=>T("ActivityRecipes",x.id,x.name,x.instructions,url("ActivityPlanner"),"Activity",x.section||"Other",{note:[x.ages&&"Ages "+x.ages,x.time,x.cost].filter(Boolean).join(" · "),x:[(x.supplies||[]).join(" "),x.adapt,x.challenge].join(" "),tags:[x.ability].filter(Boolean),need:(x.supplies||[]).join(", "),warn:plain(x.safety),more:[["Make a visual recipe",url("ActivityRecipes")]]}))},
{n:11,t:"Worksheets and adapting",d:"Adapted worksheets and tools to change any work for a student",c:"#c93a9c",b:"#f8dbef",i:"pencil",sites:[["made4u","made4u",""],["adapt_studio","Adapt Studio",""]],
 load:()=>all(async()=>{const w={M4U:{bank:[]}};new Function("window","M4U",await text("made4u","data/bank.js"))(w,w.M4U);const site=(await win("made4u","data/site.js").catch(()=>({}))).M4U_SITE||{},hid=new Set(site.hidden||[]),K={choose:"Pick the answer",count:"Count",match:"Match",sort:"Sort",write:"Write"};
   return w.M4U.bank.concat(site.extraActs||[]).filter(x=>x&&x.title&&!hid.has(x.id)).map(x=>T("made4u",x.id,x.title,x.dir||"",url("made4u","#activities"),"Worksheet",K[x.type]||"Other",{note:x.std,tags:list(x.dom).map(d=>"ABLLS-R "+d)}))},
  async()=>[["","Adapt Studio","Change the size, spacing, choices and pictures on any work.","adapt_studio"],["#directions","Visual directions","Steps with pictures, to print or show.","made4u"],["","made4u","One activity printed in different versions for different students.","made4u"]].map(x=>T(x[3],"tool-"+slug(x[1]),x[1],x[2],url(x[3],x[0]),"Tool","Make your own")))},
{n:12,t:"Social stories",d:"Starter stories to change, plus two ways to build your own",c:"#7a48d6",b:"#e7dcfa",i:"story",sites:[["SocialStoryBuilder","Social Story Builder",""],["SocialStoryBooks","Story Books",""]],
 load:async()=>lift(await text("SocialStoryBuilder","index.html"),"TEMPLATES").map(x=>T("SocialStoryBuilder",slug(x.title),x.title,x.desc,url("SocialStoryBuilder"),"Starter story","Starter stories",{note:(x.pages||[]).length+" pages",x:(x.pages||[]).map(p=>p.text).join(" ")})).concat([T("SocialStoryBuilder","home","Social Story Builder","Write a story and search for pictures as you go.",url("SocialStoryBuilder"),"Tool","Make your own"),T("SocialStoryBooks","home","Story Books","The same stories as a picture book you can lay out.",url("SocialStoryBooks"),"Tool","Make your own")])},
{n:13,t:"Planners and room setup",d:"Plan the year, the week, the room and get-to-know-you surveys",c:"#5b6b7d",b:"#e3e8ef",i:"plan",sites:[],
 load:async()=>[["LessonPlanner","Lesson Planner","Plan lessons and pull in resources by standard.","Plan"],["TimelineBuilder","Timeline Builder","Answer a few questions and get a timeline for the school year.","Plan"],["ActivityPlanner","Activity Planner","A year of activities, with supplies and safety notes.","Plan"],["ClassroomSetup","Classroom Setup","Draw your room to scale and move furniture around.","Room"],["GetToKnowMe","Get to Know Me","This-or-that surveys that branch as people answer.","Surveys"],["ETRBuilder","ETR Builder","Write ETR sections with your team.","Plan"]].map(x=>T(x[0],"home",x[1],x[2],url(x[0]),"Tool",x[3]))}
];
const LPB={"ohio-library":1,"free-fillins":1,"free-library":1,"curriculum-units":1};
function csv(s){const R=[[]];let c="",q=false;for(let i=0;i<s.length;i++){const x=s[i];if(q){if(x==='"'&&s[i+1]==='"'){c+=x;i++}else if(x==='"')q=false;else c+=x}else if(x==='"')q=true;else if(x===","){R[R.length-1].push(c);c=""}else if(x==="\n"){R[R.length-1].push(c.replace(/\r$/,""));c="";R.push([])}else c+=x}R[R.length-1].push(c);const h=R.shift().map(x=>x.trim());return R.map(r=>Object.fromEntries(h.map((k,i)=>[k,(r[i]||"").trim()])))}

/* ---------- loading: each toolbox once, kept until the page closes ---------- */
const DATA={},JOB={};
function load(n){const b=BOXES.find(x=>x.n===n);if(!b)return Promise.resolve([]);
 return JOB[n]=JOB[n]||b.load().then(L=>{const seen={},hold=window.CC_STATUS||{},out=[];L.forEach(x=>{if(!x.t)return;if((hold[x.s.toLowerCase()]||{}).hold)return;while(seen[x.id])x.id+="_";seen[x.id]=1;x.tags=[...new Set(x.tags.filter(Boolean))];x.b=n;out.push(x)});out.miss=L.miss;return DATA[n]=out}).catch(e=>{console.warn("Toolbox "+n,e);delete JOB[n];throw e})}
/* ---------- templates: the empty drawers a new toolbox starts with, if any. [name, what goes in it] ---------- */
const TEMPLATES=[
{id:"blank",t:"Just tools",d:"No drawers. Add one for each sub skill if you want them",dr:[]},
{id:"skill",t:"Build a skill",d:"Learn it, teach it, practice it",dr:[["Learn about it","Background for the adults"],["Teach it","Lessons, stories and slides"],["Practice it","Games and activities"],["Visuals and reminders","What stays up on the wall or the desk"],["When it's hard","What to try on a rough day"]]},
{id:"talk",t:"A hard conversation",d:"Before, during and after",dr:[["Get ready","What to know and bring"],["Words to use","Openers, scripts and questions"],["If it gets heated","Ways to slow it down"],["Things to show or hand over","Visuals, handouts and forms"],["Follow up","What happens next"]]},
{id:"time",t:"Before, during, after",d:"For anything that happens in a moment",dr:[["Before","Set it up"],["In the moment","What to do right then"],["After","Repair, reflect and plan"]]},
{id:"who",t:"By who it's for",d:"Students, staff and families",dr:[["For students",""],["For staff",""],["For families",""]]},
{id:"kind",t:"By kind of tool",d:"Watch, read, do, print",dr:[["Watch","Videos and clips"],["Read","Books and articles"],["Do","Games and activities"],["Print","Visuals and handouts"]]}];
const drawers=id=>TEMPLATES.find(t=>t.id===id).dr.map((d,i)=>({id:"d"+(i+1),t:d[0],p:d[1]}));
/* what is on the home page before anything is saved: empty, ready to build */
const START=[
{n:101,t:"Tools to build resilience",d:"",c:"#1fa86a",bg:"#d3f3e2",i:"grow",dr:[],items:[]},
{n:102,t:"Tools for hard conversations",d:"",c:"#2f6fe0",bg:"#dce7ff",i:"talk",dr:[],items:[]}];
window.TBX={url,TEMPLATES,START,drawers,BOXES,DATA,load,slug,web,cover,yt};
})();
