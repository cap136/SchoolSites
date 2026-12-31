/* Story and Game Maker: party rounds (party.js)
   fool = Fool the room   best = Best answer   odd = Odd one out   room = Read the room   draw = Draw it   feel = Find the feeling   rate = Place the feeling   gw = Guess the word
   A party round has several steps (write, vote, reveal). The host screen in play.js runs the clock and the phones;
   this file says what each step shows, who sits out, and who gets points.
   Also here: the drawing pad for phones, and the try-it room (pretend players, nothing sent anywhere). */
window.PARTY=(function(){
"use strict";
const {$,$$,esc,LET,COL,norm,shuffle,IC}=ST;
const KINDS=["fool","best","odd","room","draw","feel","rate","gw"];
const fill=ST.fill||(q=>ST.esc(q||"").replace(/\n/g,"<br>")); /* in case the browser still has an older data.js */
const tidy=t=>{t=String(t==null?"":t).replace(/\s+/g," ").trim().replace(/\.+$/,"");return t.charAt(0).toUpperCase()+t.slice(1)};
const plural=(n,w,p)=>`${n} ${n===1?w:p||w+"s"}`;

/* ---------- drawings: "~d1" then strokes; each is . color size and 3 letters a point (0 to 511 both ways) ---------- */
const A64="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_",INKS=["#13201f","#d23b2a","#1f6fd1","#1f8a3f","#f0a202","#8a4fd0"],SIZES=[7,20],DMAX=6000;
const enc=S=>"~d1"+S.map(s=>"."+s.c+s.w+s.p.map(([x,y])=>{const v=x*512+y;return A64[v>>12]+A64[(v>>6)&63]+A64[v&63]}).join("")).join("");
function dec(t){if(typeof t!=="string"||!t.startsWith("~d1"))return [];return t.slice(4).split(".").map(s=>{const p=[];for(let i=2;i+2<s.length;i+=3){const v=A64.indexOf(s[i])*4096+A64.indexOf(s[i+1])*64+A64.indexOf(s[i+2]);p.push([(v>>9)&511,v&511])}return {c:+s[0]||0,w:+s[1]||0,p}}).filter(s=>s.p.length)}
const path=p=>p.length===1?`M${p[0]}l.1 0`:"M"+p.map(x=>x.join(" ")).join("L");
const pic=(t,cls)=>`<svg class="dw ${cls||""}" viewBox="0 0 512 512" role="img" aria-label="A drawing">${dec(t).map(s=>`<path d="${path(s.p)}" fill="none" stroke="${INKS[s.c]||INKS[0]}" stroke-width="${SIZES[s.w]||7}" stroke-linecap="round" stroke-linejoin="round"/>`).join("")}</svg>`;
function pad(el,done){let S=[],c=0,w=0,cur=null,len=3;
 el.innerHTML=`<canvas class="pad" width="1024" height="1024" aria-label="Draw here"></canvas><div class="inks" role="group" aria-label="Color">${INKS.map((k,i)=>`<button type="button" data-c="${i}" style="--c:${k}" aria-pressed="${!i}" aria-label="${["Black","Red","Blue","Green","Yellow","Purple"][i]}"></button>`).join("")}</div><div class="row pt"><button type="button" class="b" data-t="w">Thick line</button><button type="button" class="b" data-t="u">Undo</button><button type="button" class="b" data-t="x">Clear</button></div><button type="button" class="b yel send">Send my drawing</button>`;
 const cv=$("canvas",el),g=cv.getContext("2d");
 const draw=()=>{g.fillStyle="#fff";g.fillRect(0,0,1024,1024);g.lineCap=g.lineJoin="round";S.forEach(s=>{g.strokeStyle=INKS[s.c];g.lineWidth=SIZES[s.w]*2;g.beginPath();s.p.forEach(([x,y],i)=>i?g.lineTo(x*2,y*2):g.moveTo(x*2,y*2));if(s.p.length===1)g.lineTo(s.p[0][0]*2+.2,s.p[0][1]*2);g.stroke()})};draw();
 const at=e=>{const r=cv.getBoundingClientRect(),k=(v,a,n)=>Math.max(0,Math.min(511,Math.round((v-a)/n*511)));return [k(e.clientX,r.left,r.width),k(e.clientY,r.top,r.height)]};
 const full=()=>ST.toast("That's all the ink. Undo or clear to keep drawing.");
 cv.onpointerdown=e=>{e.preventDefault();if(cv.off)return;if(len+6>DMAX)return full();try{cv.setPointerCapture(e.pointerId)}catch(x){}cur={c,w,p:[at(e)]};S.push(cur);len+=6;draw()};
 cv.onpointermove=e=>{if(!cur)return;const L=e.getCoalescedEvents?e.getCoalescedEvents():[];(L.length?L:[e]).forEach(v=>{const p=at(v),q=cur&&cur.p[cur.p.length-1];if(!q||Math.hypot(p[0]-q[0],p[1]-q[1])<6)return;if(len+3>DMAX){cur=null;return full()}cur.p.push(p);len+=3});draw()};
 cv.onpointerup=cv.onpointercancel=()=>{cur=null};
 $$("[data-c]",el).forEach(b=>b.onclick=()=>{c=+b.dataset.c;$$("[data-c]",el).forEach(x=>x.setAttribute("aria-pressed",x===b))});
 $("[data-t=w]",el).onclick=e=>{w=w?0:1;e.currentTarget.textContent=w?"Thin line":"Thick line"};
 $("[data-t=u]",el).onclick=()=>{S.pop();len=enc(S).length;draw()};$("[data-t=x]",el).onclick=()=>{S=[];len=3;draw()};
 $(".send",el).onclick=()=>{if(!S.length)return ST.toast("Draw something first.");cv.off=1;$$("button",el).forEach(x=>x.disabled=true);done(enc(S))}}

/* ---------- the feelings map: 4 color zones, a square for every feeling ----------
   Left to right is unpleasant to pleasant. Bottom to top is low energy to high energy.
   Change the words on a round in the maker (b.fw for the big map, b.fs for the small one). */
const FB=[{c:12,r:8,w:`Furious,Panicked,Terrified,Outraged,Alarmed,Shocked,Amazed,Hyper,Energized,Thrilled,Exhilarated,Ecstatic
Livid,Frantic,Scared,Angry,Stressed,Startled,Surprised,Eager,Silly,Excited,Delighted,Overjoyed
Disgusted,Jealous,Overwhelmed,Frustrated,Nervous,Restless,Alert,Curious,Playful,Cheerful,Inspired,Proud
Bitter,Worried,Embarrassed,Annoyed,Impatient,Uneasy,Interested,Focused,Hopeful,Confident,Happy,Joyful
Ashamed,Guilty,Disappointed,Discouraged,Let down,Bored,Okay,Comfortable,Pleased,Satisfied,Grateful,Loved
Heartbroken,Hurt,Sad,Left out,Gloomy,Tired,Steady,Easygoing,Content,Safe,Included,Fulfilled
Miserable,Lonely,Down,Homesick,Drained,Blah,Quiet,Mellow,Calm,Balanced,Relaxed,Cozy
Hopeless,Empty,Defeated,Numb,Exhausted,Sleepy,Drowsy,Still,Rested,Soothed,Peaceful,Serene`.split(/[,\n]/)},
{c:6,r:4,w:`Furious,Scared,Stressed,Silly,Excited,Thrilled
Mad,Worried,Annoyed,Curious,Happy,Proud
Embarrassed,Disappointed,Bored,Okay,Grateful,Loved
Sad,Lonely,Tired,Quiet,Calm,Peaceful`.split(/[,\n]/)}];
const ZN=["Red","Yellow","Blue","Green"],ZT=["high energy, unpleasant","high energy, pleasant","low energy, unpleasant","low energy, pleasant"];
const fB=b=>FB[b.sm?1:0],zone=(B,i)=>(Math.floor(i/B.c)<B.r/2?0:2)+(i%B.c<B.c/2?0:1);
const fword=(b,i)=>String((b[b.sm?"fs":"fw"]||{})[i]||"").trim()||fB(b).w[i];
/* paler near the middle, stronger toward each corner, so every square is its own shade */
function fcol(B,i){const x=Math.abs((i%B.c+.5)/B.c*2-1),y=Math.abs((Math.floor(i/B.c)+.5)/B.r*2-1),d=(x+y)/2,z=zone(B,i),H=[8,46,214,138],S=[88,96,82,52],L=[68,52,68,52];return `hsl(${Math.round(H[z]+(x-y)*[-12,9,16,-24][z])} ${S[z]}% ${Math.round(L[z]+(90-L[z])*(1-d)*.95)}%)`}
const ini=n=>String(n).trim().split(/\s+/).map(x=>x[0]).join("").slice(0,2).toUpperCase();
/* o: act (squares are buttons), hide (no words), pins {square:[{t,c,f}]}, at (the answer), edit */
function fmap(b,o){o=o||{};const B=fB(b);return `<div class="fm ${b.sm?"sm":""} ${o.cls||""}"><span class="fe">High energy</span><div class="fg" style="grid-template-columns:repeat(${B.c},minmax(0,1fr));grid-template-rows:repeat(${B.r},minmax(0,1fr))">${B.w.map((_,i)=>{const w=fword(b,i),P=(o.pins||{})[i]||[],n=Math.max(4,...w.split(/\s+/).map(x=>x.length)),see=!o.hide||o.at===i,tag=o.act?"button":"div";return `<${tag} ${o.act?`type="button" ${o.act(i)}`:""} class="fcell ${o.at===i?"at":""}" style="--c:${fcol(B,i)};--n:${n}" ${o.act||o.hide?`aria-label="${esc(see?w:ZN[zone(B,i)]+", row "+(Math.floor(i/B.c)+1)+", square "+(i%B.c+1))}"`:""}>${o.edit?`<b contenteditable="plaintext-only" data-fw="${i}" role="textbox" aria-label="Feeling word">${esc(w)}</b>`:`<b>${see?esc(w):""}</b>`}${P.length?`<span class="fps">${P.slice(0,P.length>5?4:5).map(p=>`<u class="${p.f?"f1":""}" style="--p:${p.c}" title="${esc(p.t)}">${p.t?esc(ini(p.t)):""}</u>`).join("")}${P.length>5?`<u class="mo2">+${P.length-4}</u>`:""}</span>`:""}</${tag}>`}).join("")}</div><span class="fe">Low energy</span><div class="fmx"><span>Unpleasant</span><span>Pleasant</span></div></div>`}
/* phones: pick a square, then send it */
function spot(el,b,done){const m=b.me||{};let at=null;el.innerHTML=fmap(b,{cls:"fph",hide:1,act:i=>`data-i="${i}"`,pins:Number.isInteger(m.f)?{[m.f]:[{t:"1",c:"#13201f"}]}:{}})+`<div class="fpk" role="status"><b>Tap a square</b></div>${b.nm?'<input class="in fnm" maxlength="30" placeholder="What would you call it? (optional)" aria-label="What would you call it?" autocomplete="off">':""}<button type="button" class="b yel send" disabled>Put my marker here</button>`;
 const S=$$(".fcell",el),snd=$(".send",el),pk=$(".fpk",el);S.forEach(x=>x.onclick=()=>{at=+x.dataset.i;S.forEach(y=>y.classList.toggle("on",y===x));const z=zone(fB(b),at);pk.style.setProperty("--c",fcol(fB(b),at));pk.innerHTML=`<b>${b.wd===0?ZN[z]:esc(fword(b,at))}</b><span>${ZT[z]}</span>`;snd.disabled=false});
 snd.onclick=()=>{if(at==null)return;const n=$(".fnm",el),w=n?n.value.replace(/\s+/g," ").trim():"";$$("button,input",el).forEach(x=>x.disabled=true);done(w?at+"|"+w:at)}}
/* phones: the clue giver. Answers go back as "0|the clue" */
function clue(el,b,done){const m=b.me||{},F=m.f;if(!Array.isArray(F)||!F.length){el.innerHTML='<p class="tip">Watch the big screen.</p>';return}const B=fB(b),one=F.length===1;let at=one?0:null;
 const mini=()=>at==null?"":fmap(b,{cls:"fph mini",hide:1,at:F[at]});
 el.innerHTML=`<div class="fcs">${F.map((i,k)=>`<button type="button" class="fcd" data-k="${k}" aria-pressed="${one}" ${one?"disabled":""} style="--c:${fcol(B,i)}"><b>${esc(fword(b,i))}</b><span>${ZT[zone(B,i)]}</span></button>`).join("")}</div><input class="in big" maxlength="${one?90:40}" placeholder="${one?"When might someone feel this way?":"One or two words"}" aria-label="Your clue" autocomplete="off"><button type="button" class="b yel send">Send my clue</button><div class="fmini">${mini()}</div>`;
 const inp=$("input",el);$$(".fcd",el).forEach(x=>x.onclick=()=>{at=+x.dataset.k;$$(".fcd",el).forEach(y=>y.setAttribute("aria-pressed",y===x));$(".fmini",el).innerHTML=mini();inp.focus()});
 const go=()=>{const t=inp.value.replace(/\s+/g," ").trim();if(at==null)return ST.toast("Pick a feeling first.");if(!t)return inp.focus();if((" "+norm(t)+" ").includes(" "+norm(fword(b,F[at]))+" "))return ST.toast("Don't use the feeling word in your clue.");$$("button,input",el).forEach(x=>x.disabled=true);done(at+"|"+t)};
 $(".send",el).onclick=go;inp.onkeydown=e=>{if(e.key==="Enter")go()}}

/* ---------- the host's side ----------
   H: {G,cur,frame,send,clock,tally,beep,saveG,qtop,br,later,nextB,sayB,step,lastRound} from play.js */
function host(H){
 const G=H.G,P=n=>G.P.find(p=>p.n===n)||{n,name:"Someone",s:0},nm=n=>esc(P(n).name),A=()=>G.P.filter(p=>p.a),t=()=>G.pt,b=()=>H.cur();
 const give=(n,g)=>{const p=G.P.find(x=>x.n===n);if(!p)return;g=Math.round(g)*(b().pts===2?2:1);p.g=(p.g||0)+g;p.s+=g};
 const say=(n,m)=>{t().msg[n]=m};
 const reset=()=>{G.P.forEach(p=>{p.g=0;p.ok=null});t().msg={}};
 /* start one step that phones answer */
 function step(o){G.pt=Object.assign(G.pt,{k:"words",sub:"",o:null,x:[],per:{},sit:{},dr:"",mx:80,bigq:"",im:0,big:"",btn:"Time's up"},o);G.sq=(G.sq||0)+1;G.ph="q";G.secs=o.secs;G.end=Date.now()+o.secs*1000+1500;G.P.forEach(p=>p.a=null);H.saveG();show();H.clock();H.tally();H.send()}
 function show(){const p=t(),ops=p.o&&p.big!=="none"?`<div class="ops n${p.o.length} ${p.names?"nms":""}">${p.o.map((o,k)=>`<button type="button" class="op ${p.x.includes(k)?"gone":""}" data-h="drop" data-v="${k}" title="Tap to take it down" style="--c:${COL[k%8]}">${p.names?"":`<i>${LET[k]}</i>`}<span>${p.x.includes(k)?"Taken down":(o.who?`<small>${esc(o.who)}</small>`:"")+esc(o.t)}</span></button>`).join("")}</div>${p.names?"":'<p class="tip sm">Tap an answer to take it down.</p>'}`:"";
  H.frame(`<div class="qs pty">${p.dr?`<div class="two">${pic(p.dr)}<div>`:""}<h1 class="qq">${fill(p.bigq||p.q)}</h1>${p.note?`<p class="tip">${esc(p.note)}</p>`:""}${p.map?R[b().k].big():""}${p.im&&ST.src(b().img)?`<figure class="wf qi" style="width:${b().w||60}%"><img src="${esc(ST.src(b().img))}" alt="" referrerpolicy="no-referrer"></figure>`:""}${ops}${p.dr?"</div></div>":""}</div>`,`<div class="tl2"><i id="clf"></i></div><b class="clk" id="clk"></b><span id="tal"></span>${H.step()}<span class="gr"></span>${H.sayB}<button type="button" class="b" data-h="more">+15 sec</button>${H.nextB(p.btn,"show")}`,"isq")}
 /* the end of a step: show what happened. more = another step is waiting */
 function tell(h,more,label){G.ph="reveal";const p=t();p.o=p.o||null;p.done=!more;H.beep("end");
  H.frame(`<div class="qs pty">${h}${!more&&PLAY.said?PLAY.said(b()):""}</div>`,H.step()+'<span class="gr"></span>'+(more?H.nextB(label||"Keep going","pnext"):H.doneB()));
  if(!more){G.hist=G.hist.filter(x=>x.i!==G.i).concat({i:G.i,q:b().q,k:b().k,sc:false,party:G.pt.un?0:1,n:p.wrote||0,r:0})}H.saveG();H.send()}
 const picks=()=>A().filter(p=>Number.isInteger(p.a.a)&&t().o[p.a.a]&&!t().x.includes(p.a.a)&&!t().sit[p.n]&&(t().per[p.n]||{}).mine!==p.a.a);
 const need=(n,go)=>{if(G.P.length>=n)return go();G.pt.done=1;G.ph="slide";H.saveG();H.frame(`<div class="qs pty"><h1 class="qq">This round needs ${n} people</h1><p class="tip">Skip it for now.</p></div>`,H.step()+'<span class="gr"></span>'+H.nextB("Next"));H.send()};

 /* fakes mixed in with the truth: used by Fool the room and Draw it */
 function mix(truth,extra){const T=norm(truth),by={},knew=[];A().forEach(p=>{const x=tidy(p.a.a).slice(0,80),k=norm(x);if(!k)return;if(k===T){knew.push(p.n);return}(by[k]=by[k]||{t:x,by:[]}).by.push(p.n)});
  const all=Object.values(by),n=all.length;let L=shuffle(n).map(i=>all[i]).slice(0,7);
  (extra||[]).map(tidy).filter(x=>norm(x)&&norm(x)!==T).forEach(x=>{if(L.length<3&&!L.some(l=>norm(l.t)===norm(x)))L.push({t:x,by:[]})});
  L.push({t:tidy(truth),by:[],real:1});return {o:shuffle(L.length).map(i=>L[i]),knew,left:Math.max(0,n-7)}}
 function voteReal(m,q,o){const per={},sit={};m.o.forEach((x,i)=>x.by.forEach(n=>per[n]={mine:i}));m.knew.forEach(n=>sit[n]="You typed the real answer! You get the points. Keep it quiet.");Object.assign(sit,o.sit||{});
  t().knew=m.knew;step(Object.assign({stage:"vote",k:"pick",q,sub:"Which one is real?",note:"Which one is real?"+(m.left?` ${plural(m.left,"fake")} didn't make the cut.`:""),o:m.o,per,secs:20+m.o.length*3},o,{sit}))}
 function real(artist){reset();const p=t(),V=picks(),O=p.o.map((o,i)=>Object.assign({i},o,{v:V.filter(x=>x.a.a===i).map(x=>x.n)}));
  O.forEach(o=>{if(o.real)o.v.forEach(n=>{give(n,1000);say(n,"You found the real one")});else{o.v.forEach(n=>say(n,o.by.length?`You fell for ${P(o.by[0]).name}'s fake`:"That one was a fake"));if(o.v.length)o.by.forEach(n=>give(n,Math.min(1500,500*o.v.length)))}});
  O.forEach(o=>{if(!o.real&&o.v.length)o.by.forEach(n=>p.msg[n]=(p.msg[n]?p.msg[n]+". ":"")+`You fooled ${plural(o.v.length,"person","people")}`)});
  p.knew.forEach(n=>{give(n,1000);say(n,"You knew the real answer")});
  const got=O.find(o=>o.real).v.length;if(artist){const f=V.length?got/V.length:0;give(artist,1000*f);say(artist,got?`${plural(got,"person","people")} knew what you drew`:"Nobody guessed your drawing")}
  const S=O.filter(o=>!o.real).sort((x,y)=>x.v.length-y.v.length).concat(O.filter(o=>o.real));
  return `<div class="rvs">${S.map((o,k)=>`<div class="rc ${o.real?"real":""}" style="--d:${k*.45}s;--c:${COL[o.i%8]}"><b>${esc(o.t)}</b><span>${o.real?"The real answer":o.by.length?"Made up by "+o.by.map(nm).join(" and "):"A fake from the game"}</span>${o.v.length?`<em>${o.real?"Found by ":"Fooled "}${o.v.map(nm).join(", ")}</em>`:`<em class="no1">${o.real?"Nobody found it":"Fooled nobody"}</em>`}</div>`).join("")}</div>`}

 const R={
 fool:{start(){const q=b().q;step({stage:"write",q,sub:"Type a fake answer that sounds real.",note:"Make up a fake answer on your phone. Fool as many people as you can.",im:1,secs:b().secs||60})},
  close(){const p=t(),q=b().q;if(p.stage==="write"){p.wrote=A().length;const m=mix(b().a[0],b().o);if(m.o.length<2){p.knew=m.knew;p.o=m.o;p.x=[];p.sit={};p.per={};G.P.forEach(x=>x.a=null);return tell(`<h1 class="qq">${fill(q,b().a[0])}</h1>${real()}`)}return voteReal(m,q,{bigq:q})}
   tell(`<h1 class="qq">${fill(q,b().a[0])}</h1>${real()}`)}},

 best:{start(){need(3,()=>step({stage:"write",q:b().q,sub:"Be funny, be clever, or be honest.",note:"Type your best answer on your phone.",im:1,mx:100,secs:b().secs||60}))},
  close(){const p=t();if(p.stage==="write"){p.wrote=A().length;let E=A().map(x=>({t:String(x.a.a).replace(/\s+/g," ").trim().slice(0,100),n:x.n})).filter(e=>e.t);E=shuffle(E.length).map(i=>E[i]);const two=b().vs&&E.length>3,max=two?12:24,out=Math.max(0,E.length-max);E=E.slice(0,max);
    const c=two?Math.floor(E.length/2):Math.ceil(E.length/8);p.sets=[];if(E.length)for(let i=0;i<c;i++)p.sets.push([]);E.forEach((e,i)=>p.sets[i%c].push(e));p.si=0;p.out=out;if(E.length<2)return tell(`<h1 class="qq">${fill(b().q)}</h1>${E.length?`<p class="big ans">${esc(E[0].t)}</p><p class="tip">Only one answer came in, from ${nm(E[0].n)}.</p>`:'<p class="tip">No answers this time.</p>'}`);return this.vote()}
   reset();const V=picks(),O=p.o.map((o,i)=>({t:o.t,n:o.n,i,gone:p.x.includes(i),v:V.filter(x=>x.a.a===i).length})),mx=Math.max(1,...O.map(o=>o.v)),tot=V.length||1;
   O.forEach(o=>{if(!o.gone&&o.v){give(o.n,1000*o.v/tot);say(o.n,o.v===mx?"The room loved your answer":`You got ${plural(o.v,"vote")}`)}});V.forEach(x=>{if(!p.msg[x.n])say(x.n,"Votes are in")});
   const S=O.filter(o=>!o.gone).sort((x,y)=>y.v-x.v);p.si++;
   tell(`<h1 class="qq">${fill(b().q)}</h1><div class="rvs one">${S.map((o,k)=>`<div class="rc ${o.v&&o.v===mx?"real":""}" style="--d:${(S.length-1-k)*.3}s;--c:${COL[o.i%8]}"><b>${esc(o.t)}</b><span>${nm(o.n)}</span><u><s style="width:${o.v/mx*100}%"></s></u><em>${plural(o.v,"vote")}</em></div>`).join("")}</div>`,p.si<p.sets.length,"Next answers")},
  vote(){const p=t(),S=p.sets[p.si],two=S.length<=3&&b().vs&&p.sets.length>1,per={},sit={};S.forEach((e,i)=>{if(two)sit[e.n]="Your answer is up there. Watch the votes come in.";else per[e.n]={mine:i}});
   step({stage:"vote",k:"pick",q:b().q,sub:"Vote for your favorite.",note:"Vote for your favorite."+(p.sets.length>1?` Set ${p.si+1} of ${p.sets.length}.`:"")+(p.out&&!p.si?` ${p.out} drawn out of the hat didn't fit.`:""),o:S.map(e=>({t:e.t,n:e.n})),per,sit,secs:15+S.length*3})},
  more(){this.vote()}},

 odd:{start(){need(3,()=>{const all=shuffle(G.P.length).map(i=>G.P[i].n),pan=all.slice(0,8),odd=pan[Math.floor(Math.random()*pan.length)],per={},sit={};pan.forEach(n=>per[n]={q:n===odd?b().q2:b().q});all.slice(8).forEach(n=>sit[n]="You're a detective this round. Watch the big screen.");
   G.pt.odd=odd;G.pt.pan=pan;step({stage:"write",q:"Look at your phone",bigq:"Everyone got the same question. Except one person.",note:"Answer on your phone. Don't say it out loud."+(all.length>8?` ${pan.length} people are answering. Everyone else is a detective.`:""),per,sit,sub:"Don't say your question out loud.",secs:b().secs||45})})},
  close(){const p=t();if(p.stage==="write"){p.wrote=A().length;const o=p.pan.filter(n=>G.P.some(x=>x.n===n)).map(n=>({n,who:P(n).name,t:P(n).a?String(P(n).a.a).trim().slice(0,80):"(no answer)"})),per={};o.forEach((x,i)=>per[x.n]={mine:i});
    return step({stage:"vote",k:"pick",q:"Who got a different question?",bigq:b().q,note:"That was the real question. Talk it over: who got a different one?",sub:"Talk it over, then pick.",o,per,secs:75})}
   reset();const V=picks(),k=p.o.findIndex(o=>o.n===p.odd),got=V.filter(x=>x.a.a===k),oth=V.filter(x=>x.n!==p.odd);V.forEach(x=>{if(x.n!==p.odd){if(x.a.a===k){give(x.n,1000);say(x.n,"You caught them")}else say(x.n,`It was ${P(p.odd).name}`)}});
   if(oth.length)give(p.odd,1000*(1-got.length/oth.length));say(p.odd,!oth.length?"You were the odd one out":got.length?`${plural(got.length,"person","people")} caught you`:"You got away with it");
   tell(`<h1 class="qq">Odd one out: ${nm(p.odd)}</h1><div class="rvs"><div class="rc" style="--d:0s"><span>Everyone else got</span><b>${H.br(b().q)}</b></div><div class="rc real" style="--d:.5s"><span>${nm(p.odd)} got</span><b>${H.br(b().q2)}</b></div></div><p class="tip">${got.length?"Caught by "+got.map(x=>nm(x.n)).join(", "):"Nobody caught them"}</p>`)}},

 room:{start(){step({stage:"ask",k:"pick",q:b().q,sub:"Your answer stays private.",note:"Answer on your phone. Names never show, only the total.",o:b().o.slice(0,2).map((x,i)=>({t:x.trim()||["Yes","No"][i]})),big:"none",im:1,secs:b().secs||20})},
  close(){const p=t(),lab=(b().o[0]||"").trim()||"Yes";if(p.stage==="ask"){const v=A().filter(x=>x.a.a===0||x.a.a===1);p.wrote=v.length;if(!v.length)return tell(`<h1 class="qq">${fill(b().q)}</h1><p class="tip">Nobody answered this one.</p>`);p.yes=Math.round(v.filter(x=>x.a.a===0).length/v.length*100);
    return step({stage:"guess",k:"scale",q:`What percent of this room picked “${lab}”?`,min:0,max:100,note:`Now guess: what percent of this room picked “${lab}”?`,bigq:b().q,secs:30})}
   reset();const g=A().filter(x=>isFinite(x.a.a)).map(x=>({n:x.n,v:Math.max(0,Math.min(100,Math.round(+x.a.a)))})).sort((x,y)=>Math.abs(x.v-p.yes)-Math.abs(y.v-p.yes));g.forEach(x=>{const d=Math.abs(x.v-p.yes);give(x.n,Math.max(0,1000-20*d));say(x.n,d?`You were ${d} away`:"Exactly right")});
   const near=g.filter(x=>Math.abs(x.v-p.yes)===Math.abs(g[0].v-p.yes));
   tell(`<h1 class="qq">${fill(b().q)}</h1><p class="ans pc">${p.yes}%</p><p class="tip">picked “${esc(lab)}”</p><div class="ln"><i style="left:${p.yes}%"></i>${g.map(x=>`<u style="left:${x.v}%"></u>`).join("")}</div><div class="rl"><span>0</span><span>100</span></div>${g.length?`<p class="tip">Closest: <b>${near.map(x=>nm(x.n)).join(", ")}</b> with ${g[0].v}%</p>`:""}`)}},

 draw:{start(){const L=b().o.map(x=>x.trim()).filter(Boolean),o=shuffle(L.length),per={},who=shuffle(G.P.length).map(i=>G.P[i].n);G.pt.want={};who.forEach((n,i)=>{const w=L[o[i%o.length]];G.pt.want[n]=w;per[n]={q:"Draw: "+w}});
   step({stage:"draw",k:"draw",q:"Draw what's on your phone",bigq:"Draw what's on your phone",note:"Everyone has something to draw. No words, no letters.",sub:"No words or letters.",per,secs:b().secs||90})},
  close(){const p=t();if(p.stage==="draw"){const D=A().filter(x=>dec(x.a.a).length).map(x=>({n:x.n,d:x.a.a,w:p.want[x.n]}));p.wrote=D.length;const pk=[],rest=[];shuffle(D.length).forEach(i=>{const x=D[i];pk.some(y=>y.w===x.w)?rest.push(x):pk.push(x)});p.all=pk.concat(rest);p.sets=pk.slice(0,b().n||3);p.si=0;if(!D.length)return tell('<h1 class="qq">No drawings came in</h1><p class="tip">On to the next one.</p>');return this.fake()}
   const x=p.sets[p.si];if(p.stage==="write"){const m=mix(x.w,shuffle(b().o.length).map(i=>b().o[i]));return voteReal(m,"What is this a drawing of?",{dr:x.d,sit:{[x.n]:"This drawing is yours. Keep a straight face."}})}
   const h=real(x.n);p.si++;tell(`<div class="two">${pic(x.d)}<div><h1 class="qq">Drawn by ${nm(x.n)}</h1>${h}</div></div>`,p.si<p.sets.length||p.all.length>1,p.si<p.sets.length?"Next drawing":"See every drawing")},
  fake(){const p=t(),x=p.sets[p.si];step({stage:"write",q:"What is this a drawing of?",bigq:"What is this a drawing of?",note:"Type a fake title that could fool people.",sub:"Type a fake title that could fool people.",dr:x.d,sit:{[x.n]:"This drawing is yours. Keep a straight face."},secs:45})},
  more(){const p=t();if(p.si<p.sets.length)return this.fake();reset();G.P.forEach(x=>say(x.n,"Look at the big screen"));tell(`<h1 class="qq">Every drawing</h1><div class="gal">${p.all.slice(0,24).map(x=>`<figure>${pic(x.d)}<figcaption><b>${esc(tidy(x.w))}</b>${nm(x.n)}</figcaption></figure>`).join("")}</div>`)}},

 /* one person gives a clue for a secret feeling, everyone else puts a marker on the map */
 feel:{
  one:()=>G.mode==="teams",
  start(){const go=()=>{const p=t();p.of=b().n===0?G.P.length:b().n||3;p.ti=0;p.used=[];this.turn()};this.one()?go():need(2,go)},
  more(){this.turn()},
  turn(){const p=t(),B=fB(b());p.ti++;G.fd=G.fd||{};const lo=Math.min(...G.P.map(x=>G.fd[x.n]||0)),L=G.P.filter(x=>(G.fd[x.n]||0)===lo);
   const g=this.one()?L[0]:G.try?L.slice().sort((x,y)=>y.n-x.n)[0]:L[Math.floor(Math.random()*L.length)];G.fd[g.n]=lo+1;p.giver=g.n;
   p.opts=[0,1,2,3].map(z=>{const A=B.w.map((_,i)=>i).filter(i=>zone(B,i)===z),F=A.filter(i=>!p.used.includes(i)),U=F.length?F:A;return U[Math.floor(Math.random()*U.length)]});p.sec=null;p.ct=[];p.m=[{},{}];p.map=0;
   if(this.one()){p.tst="pass";return this.team()}
   step({stage:"c1",k:"clue",q:"Give a clue",bigq:`Clue giver: ${g.name}`,note:`Feeling ${p.ti} of ${p.of}. They're picking one now. Get ready to find it on the map.`,sub:"Pick one of these feelings. Your clue goes on the big screen.",per:{[g.n]:{f:p.opts}},sit:this.but(`${g.name} is thinking of a clue.`),map:1,secs:b().secs||45})},
  but:m=>Object.fromEntries(G.P.filter(x=>x.n!==t().giver).map(x=>[x.n,m])),
  col:n=>COL[G.P.findIndex(x=>x.n===n)%8],
  pins(all){const p=t(),o={};p.m.forEach((M,r)=>{for(const n in M)(o[M[n]]=o[M[n]]||[]).push({t:P(+n).name,c:this.col(+n),f:r===0&&(all||b().cl!==1)})});return o},
  big(){return fmap(b(),{hide:b().wd===0,pins:this.pins()})},
  place(r){const p=t(),g=P(p.giver).name;step({stage:"p"+r,k:"spot",q:p.ct[r-1],bigq:"“"+p.ct[r-1]+"”",note:r===1?`${g}'s clue. Tap the square you think it is.`:`${g}'s second clue. The first one was “${p.ct[0]}”. Stay close or move.`,sub:r===1?"Which feeling is it?":"Place your second marker.",per:Object.fromEntries(Object.entries(p.m[0]).map(([n,i])=>[n,{f:i}])),sit:{[p.giver]:"Your clue is up. Keep a straight face."},map:1,secs:b().secs||45})},
  close(){const p=t(),g=G.P.find(x=>x.n===p.giver),B=fB(b()),said=()=>g&&g.a?String(g.a.a):"";
   if(p.stage==="c1"){const m=/^([0-3])\|(.+)$/.exec(said());if(!m){p.map=0;reset();return tell(`<h1 class="qq">No clue came in</h1><p class="tip">On to the next one.</p>`,p.ti<p.of,"Next feeling")}p.sec=p.opts[+m[1]];p.used.push(p.sec);p.ct=[m[2].trim().slice(0,40)];return this.place(1)}
   if(p.stage==="c2"){const m=/^\d\|(.+)$/.exec(said());if(!m)return this.show();p.ct[1]=m[1].trim().slice(0,90);return this.place(2)}
   const r=p.stage==="p1"?0:1;A().forEach(x=>{if(x.n!==p.giver&&Number.isInteger(x.a.a)&&x.a.a>=0&&x.a.a<B.w.length)p.m[r][x.n]=x.a.a});
   if(r===0&&b().cl!==1&&G.P.some(x=>x.n===p.giver))return step({stage:"c2",k:"clue",q:"Give a second clue",bigq:`One more clue from ${P(p.giver).name}`,note:`The first clue was “${p.ct[0]}”. Here's where everyone landed.`,sub:"Say when someone might feel this way.",per:{[p.giver]:{f:[p.sec]}},sit:this.but(`${P(p.giver).name} is writing a second clue. You get to place another marker.`),map:1,secs:b().secs||45});
   this.show()},
  /* the answer, and points for how close each marker is */
  show(){const p=t(),B=fB(b()),sz=zone(B,p.sec),two=b().cl!==1,pt=(b().sm?[1000,500]:[1000,600,300]).map(x=>two?x/2:x),zp=two?100:200,far=i=>Math.max(Math.abs(i%B.c-p.sec%B.c),Math.abs(Math.floor(i/B.c)-Math.floor(p.sec/B.c))),val=i=>i==null?0:pt[far(i)]||(zone(B,i)===sz?zp:0);reset();
   const who=G.P.filter(x=>p.m[0][x.n]!=null||p.m[1][x.n]!=null),solo=G.P.length===1,R=[[],[],[],[]],names=["Right on it","One square away",`In the ${ZN[sz].toLowerCase()} zone`,"Somewhere else"];let sum=0;
   who.forEach(x=>{const C=[p.m[0][x.n],p.m[1][x.n]].filter(i=>i!=null),v=C.reduce((a,i)=>a+val(i),0),near=Math.min(...C.map(far)),k=near===0?0:near===1?1:C.some(i=>zone(B,i)===sz)?2:3;sum+=v;R[k].push(x.n);give(x.n,v);say(x.n,["You found it","So close, one square away","Right color, different square","Not this time"][k])});
   if(!solo&&G.P.some(x=>x.n===p.giver)){give(p.giver,who.length?sum/who.length:0);say(p.giver,R[0].length?`${plural(R[0].length,this.one()?"team":"person",this.one()?"teams":"people")} found your feeling`:R[1].length?"Your clue got them close":"That was a tricky one")}
   p.wrote=who.length;p.map=0;const w=fword(b(),p.sec);
   tell(`<div class="fan2"><h1 class="qq">${esc(w)}</h1><p>${ZN[sz]} zone: ${ZT[sz]}${p.ct.length?`. ${nm(p.giver)} said ${p.ct.map(c=>`“${esc(c)}”`).join(" and ")}`:""}</p></div>${fmap(b(),{pins:this.pins(1),at:p.sec,cls:"rv2"})}<div class="fres">${R.map((L,k)=>L.length?`<p><b>${names[k]}</b> ${L.map(nm).join(", ")}</p>`:"").join("")||"<p>No markers this time.</p>"}</div>`,p.ti<p.of,"Next feeling")},

  /* one screen, no phones: clues are said out loud and teams take turns tapping the map */
  team(){const p=t(),g=P(p.giver),go=(h,f)=>{G.ph="q";H.saveG();H.frame(`<div class="qs pty">${h}</div>`,H.step()+'<span class="gr"></span>'+f,"isq")},nx=(l,v)=>`<button type="button" class="b yel lg" data-h="pt" data-v="${v}">${l}</button>`,say2=(q,n)=>{p.q=p.bigq=q;p.note=n;return `<h1 class="qq">${esc(q)}</h1><p class="tip">${esc(n)}</p>`};
   if(p.tst==="pass")return go(say2(`${g.name}, send up a clue giver`,`Feeling ${p.ti} of ${p.of}. Everyone else, close your eyes or turn around.`),nx("Show the feelings","see"));
   if(p.tst==="see")return go(say2("Pick a feeling. Keep it secret.","Tap one. It hides again right away.")+`<div class="fcs big">${p.opts.map(i=>`<button type="button" class="fcd" data-h="pt" data-v="pick:${i}" style="--c:${fcol(fB(b()),i)}"><b>${esc(fword(b(),i))}</b><span>${ZT[zone(fB(b()),i)]}</span></button>`).join("")}</div>`,"");
   const r=p.tst==="p1"?0:1,T=G.P.filter(x=>G.P.length===1||x.n!==p.giver);if(!T.some(x=>x.n===p.who))p.who=T[0].n;const last=r===1||b().cl===1;
   go(say2(r?"Second clue: when might someone feel this way?":`${g.name}, say a clue out loud`,r?"Then each team places a second marker.":"One or two words, and not the feeling word. Open your eyes, everyone.")+`<div class="fts" role="group" aria-label="Whose marker">${T.map(x=>`<button type="button" data-h="pt" data-v="who:${x.n}" aria-pressed="${x.n===p.who}" style="--c:${this.col(x.n)}">${esc(x.name)}${p.m[r][x.n]!=null?IC.check:""}</button>`).join("")}</div>`+fmap(b(),{hide:b().wd===0,pins:this.pins(),cls:"act",act:i=>`data-h="pt" data-v="at:${i}"`}),nx(last?"Show the feeling":"Second clue",last?"end":"p2"))},
  tap(v){const p=t(),[k,x]=String(v).split(":");if(G.ph!=="q")return;
   if(k==="see")p.tst="see";else if(k==="pick"){p.sec=+x;p.used.push(p.sec);p.tst="p1";p.who=0}else if(k==="who")p.who=+x;
   else if(k==="at"){const r=p.tst==="p1"?0:1;p.m[r][p.who]=+x;const T=G.P.filter(y=>G.P.length===1||y.n!==p.giver),n=T.find(y=>p.m[r][y.n]==null);if(n)p.who=n.n}
   else{const r=p.tst==="p1"?0:1;if(!Object.keys(p.m[r]).length)return ST.toast("Place at least one marker first.");if(k==="end")return this.show();p.tst="p2";p.who=0}
   const y=$(".hm");const s=y?y.scrollTop:0;this.team();if($(".hm"))$(".hm").scrollTop=k==="at"||k==="who"?s:0}},

 /* a clip, picture or scenario, then one or more questions everyone answers by placing it on the map */
 rate:{
  Q:()=>{const L=(b().o||[]).map((x,i)=>({t:x.trim(),i})).filter(x=>x.t);return L.length?L:[{t:"Where would you put this feeling?",i:0}]},
  one:()=>G.mode!=="phones",
  crew:()=>G.mode==="show"?[{n:0,name:"Our answer"}]:G.P,
  want(){const v=b()["at"+t().qs[t().qi].i],B=fB(b());return Number.isInteger(v)&&v>=0&&v<B.w.length?v:null},
  scored:()=>(b().o||[]).some((x,i)=>x.trim()&&b()["at"+i]>=0),
  start(){const p=t();p.qs=this.Q();p.qi=0;p.un=!this.scored();if(b().url||ST.src(b().img)||String(b().q||"").trim())return this.watch();this.ask()},
  scene(big){const m=b().url?ST.media({k:"video",url:b().url,cap:b().t||"Clip"}):"",im=ST.src(b().img),w=String(b().q||"").trim();return `${big&&b().t?`<p class="tip">${esc(b().t)}</p>`:""}${m&&big?`<div class="rcl">${m}</div>`:im?`<figure class="rcp"><img src="${esc(im)}" alt="" referrerpolicy="no-referrer"></figure>`:""}${w?`<p class="rsc">${H.br(w)}</p>`:""}`},
  /* no clock while the clip plays */
  watch(){const p=t();G.ph="slide";p.q=p.bigq=String(b().q||b().t||"Watch this");p.note="";H.saveG();H.frame(`<div class="qs pty rwt">${this.scene(1)}</div>`,H.step()+'<span class="gr"></span>'+H.sayB+'<button type="button" class="b yel lg" data-h="pt" data-v="go">Ask the question</button>',"isq");H.send()},
  ask(){const p=t(),q=p.qs[p.qi].t;p.m=[{},{}];p.words=[];
   if(this.one()){p.who=(this.crew()[0]||{}).n;return this.board()}
   step({stage:"rate",k:"spot",q,bigq:q,note:"Tap the square on your phone.",sub:b().nn?"Your marker shows with your name.":"Names don't show, only the markers.",map:1,secs:b().secs||60})},
  col:n=>COL[Math.max(0,G.P.findIndex(x=>x.n===n))%8],
  big(){const s=this.scene();return `<div class="${ST.src(b().img)?"rtw":""}">${s?`<div>${s}</div>`:""}${fmap(b(),{hide:b().wd===0,cls:"rtm"})}</div>`},
  pins(){const o={},M=t().m[0];for(const n in M)(o[M[n]]=o[M[n]]||[]).push(!this.one()&&!b().nn?{t:"",c:"#ffffff"}:{t:n==="0"?"Us":P(+n).name,c:this.col(+n)});return o},
  board(){const p=t(),q=p.qs[p.qi].t,C=this.crew(),s=this.scene(),has=C.length>1;G.ph="q";p.q=p.bigq=q;p.note="";H.saveG();
   H.frame(`<div class="qs pty"><h1 class="qq">${H.br(q)}</h1>${has?`<div class="fts" role="group" aria-label="Whose marker">${C.map(x=>`<button type="button" data-h="pt" data-v="who:${x.n}" aria-pressed="${x.n===p.who}" style="--c:${this.col(x.n)}">${esc(x.name)}${p.m[0][x.n]!=null?IC.check:""}</button>`).join("")}</div>`:""}<div class="${ST.src(b().img)?"rtw":""}">${s?`<div>${s}</div>`:""}${fmap(b(),{hide:b().wd===0,pins:this.pins(),cls:"act rtm",act:i=>`data-h="pt" data-v="at:${i}"`})}</div></div>`,H.step()+'<span class="gr"></span>'+H.sayB+'<button type="button" class="b yel lg" data-h="pt" data-v="end">Talk about it</button>',"isq")},
  tap(v){const p=t(),[k,x]=String(v).split(":");if(k==="go"){if(G.ph==="slide")this.ask();return}if(G.ph!=="q"||!this.one())return;
   if(k==="who")p.who=+x;else if(k==="at"){p.m[0][p.who]=+x;const n=this.crew().find(y=>p.m[0][y.n]==null);if(n)p.who=n.n}else if(k==="end"){if(!Object.keys(p.m[0]).length)return ST.toast("Tap a square on the map first.");return this.show()}
   const s=$(".hm").scrollTop;this.board();$(".hm").scrollTop=s},
  close(){const p=t(),B=fB(b());if(this.one())return this.show();A().forEach(x=>{const m=/^(\d+)(?:\|(.*))?$/.exec(String(x.a.a));if(m&&+m[1]<B.w.length){p.m[0][x.n]=+m[1];const w=tidy(m[2]).slice(0,30);if(w)p.words.push(w)}});this.show()},
  show(){const p=t(),B=fB(b()),at=this.want(),E=Object.entries(p.m[0]),far=i=>Math.max(Math.abs(i%B.c-at%B.c),Math.abs(Math.floor(i/B.c)-Math.floor(at/B.c)));reset();p.wrote=E.length;p.map=0;
   const Z=[0,1,2,3].map(z=>E.filter(([,i])=>zone(B,i)===z).length),by={};E.forEach(([,i])=>by[i]=(by[i]||0)+1);const mx=Math.max(0,...Object.values(by)),top=Object.keys(by).filter(i=>by[i]===mx);
   if(!(G.mode==="show"))E.forEach(([n,i])=>{n=+n;if(at==null)return say(n,`You put it on ${fword(b(),i)}`);const d=far(i),v=d===0?1000:d===1?600:zone(B,i)===zone(B,at)?250:0;give(n,v);say(n,d===0?"Right on it":d===1?"So close, one square away":v?"Right color, different square":"You saw it another way")});
   const W={};p.words.forEach(w=>{const k=norm(w);(W[k]=W[k]||{t:w,n:0}).n++});const WL=Object.values(W).sort((x,y)=>y.n-x.n).slice(0,30);
   tell(`<h1 class="qq">${H.br(p.qs[p.qi].t)}</h1>${at!=null?`<p class="tip">The answer: <b>${esc(fword(b(),at))}</b>, ${ZT[zone(B,at)]}</p>`:""}${fmap(b(),{pins:this.pins(),at,cls:"rv2 "+(WL.length?"rtw2":"rtm")})}<div class="fres">${E.length>1?`<p>${Z.map((n,z)=>n?`<b>${ZN[z]} ${n}</b>`:"").join("")}</p>${mx>1?`<p>Most picked: <b>${top.slice(0,3).map(i=>esc(fword(b(),i))).join(", ")}</b></p>`:"<p>Everyone picked a different square.</p>"}`:E.length?`<p><b>${esc(fword(b(),E[0][1]))}</b></p>`:"<p>No markers this time.</p>"}</div>${WL.length?`<p class="fcl">They called it</p><div class="wc">${WL.map(w=>`<span class="wd">${esc(w.t)}${w.n>1?` <small>${w.n}</small>`:""}</span>`).join("")}</div>`:""}`,p.qi<p.qs.length-1,"Next question")},
  more(){t().qi++;this.ask()}},

 /* a clip that loops, or a picture, while everyone guesses one word as many times as they like.
    Phones: the sheet keeps one answer per person per step, so each time guesses arrive the step number moves up by one
    and the phones send what they've typed since. per[n].gi tells a phone which step's guesses made it here. */
 gw:{live:1,
  scene(){const im=ST.src(b().img),m=b().url?ST.media({k:"video",url:b().url,cap:b().t||"Clip",lp:b().lp,ls:b().ls,le:b().le,sd:b().sd}):"";return m||im?`<div class="rvm gws" data-b="${esc(b().id)}-w">${m?`<div class="rvc">${m}</div>`:""}${im?`<img src="${esc(im)}" alt="" referrerpolicy="no-referrer">`:""}</div>`:""},
  start(){TRW.w=this.want()[0]||"";Object.assign(t(),{L:[],ok:[],last:{},n:0,k:"gw",stage:"guess",q:b().q,bigq:b().q,sub:b().t||"",im:1,note:"Guess as many times as you like.",who:(G.P[0]||{}).n});G.P.forEach(p=>p.a=null);G.sq=(G.sq||0)+1;t().rid=1000+G.sq;this.open()},
  open(){const s=b().secs||0;G.ph="q";G.secs=s;G.end=Date.now()+(s||36e3)*1000+1500;H.saveG();const ph=G.mode==="phones",T=G.mode==="teams"&&G.P.length>1;
   H.frame(this.page(ph?"":`${T?`<div class="fts" role="group" aria-label="Whose guess">${G.P.map(x=>`<button type="button" data-h="pt" data-v="who:${x.n}" aria-pressed="${x.n===t().who}" style="--c:${COL[(x.n-1)%8]}">${esc(x.name)}</button>`).join("")}</div>`:""}<div class="gwi"><input class="in" id="gwi" maxlength="30" placeholder="Type a guess" aria-label="Type a guess" autocomplete="off"><button type="button" class="b" data-h="pt" data-v="add">Add it</button></div>`),
    `${s?'<div class="tl2"><i id="clf"></i></div><b class="clk" id="clk"></b>':""}<span id="gwn"></span>${H.step()}<span class="gr"></span>${H.sayB}${s?'<button type="button" class="b" data-h="more">+15 sec</button>':""}${H.nextB("Show the answer","show")}`,"isq");
   const i=$("#gwi");if(i){i.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();this.tap("add")}};i.focus()}this.board();if(s)H.clock();H.send()},
  page(x){const s=this.scene();return `<div class="qs pty gwp ${s?"has":""}"><h1 class="qq">${fill(b().q)}</h1>${b().t?`<p class="tip">${H.br(b().t)}</p>`:""}${s}<div class="gwb">${x||""}<div id="gwb" aria-live="polite"></div></div></div>`},
  want:()=>(b().a||[]).flatMap(x=>x.split("/")).map(x=>x.trim()).filter(Boolean),
  hit(g){return this.want().some(w=>norm(w)===norm(g.t))},
  board(){const p=t(),el=$("#gwb");if(!el)return;const now=Date.now(),V=p.L.filter(g=>!g.x),ok=V.filter(g=>p.ok.includes(g.id)),no=V.filter(g=>!p.ok.includes(g.id)),ph=G.ph==="reveal",m=b().mb||0;
   const chip=(g,c,n)=>`<span class="gc ${c} ${now-g.at<1200&&c!=="ok"?"new":""}"><button type="button" data-h="pt" data-v="ok:${g.id}" title="${c==="ok"?"Tap if this isn't it":"Tap if this is the word"}">${esc(g.t)}${n&&n>1?` <small>${n}</small>`:""}</button><button type="button" class="gx" data-h="pt" data-v="rm:${g.id}" aria-label="Take down ${esc(g.t)}" title="Take it down">${IC.x}</button></span>`;
   let h=ok.length?`<div class="gwo">${ok.map(g=>`<div>${chip(g,"ok",0)}${g.by.filter(n=>n).length?`<p>${g.by.length===1?"":"First: "}<b>${nm(g.by[0])}</b>${g.by.length>1?`, then ${g.by.slice(1,7).map(nm).join(", ")}${g.by.length>7?` and ${g.by.length-7} more`:""}`:""}</p>`:""}</div>`).join("")}</div>`:ph?`<div class="gwo"><p class="ans">${this.want().length?esc(tidy(this.want()[0])):"Nobody got it"}</p>${this.want().length?"<p>Nobody got it this time.</p>":""}</div>`:"";
   if(m===2&&G.mode!=="show"){const P2=G.P.map(x=>({x,g:no.filter(g=>g.by.includes(x.n))})).filter(y=>y.g.length);h+=P2.length?`<div class="gwn">${P2.map(y=>`<div><b>${esc(y.x.name)}</b><p>${y.g.map(g=>chip(g,"no",0)).join("")}</p></div>`).join("")}</div>`:""}
   else if(no.length||m===1)h+=`<div class="gwm ${m===1?"bars":""} ${no.length>14?"many":""}">${no.map(g=>chip(g,"no",g.by.length)).join("")}</div>`;
   if(!V.length&&!ph)h+='<p class="tip">Guesses show up here.</p>';
   /* the right word goes in the blank, spelled the way it was set up when it's one of those */
   const hq=$(".gwp .qq");if(hq&&$(".gap",hq)){const g=ok[0],a=!ph?"":g?this.want().find(x=>norm(x)===norm(g.t))||g.t:this.want()[0]||"",x=fill(b().q,a);if(hq.dataset.a!==a){hq.dataset.a=a;hq.innerHTML=x}}el.innerHTML=h;const c=$("#gwn");if(c)c.textContent=plural(p.L.reduce((a,g)=>a+(g.x?0:Math.max(1,g.by.length)),0),"guess","guesses")},
  put(n,w){const p=t();w=String(w).replace(/\s+/g," ").trim().slice(0,30);const k=norm(w);if(!k)return 0;let g=p.L.find(x=>x.k===k);if(g){if(g.by.includes(n))return 0;g.by.push(n);return 1}if(p.L.length>=300)return 0;g={id:++p.n,k,t:w,by:[n],at:Date.now()};p.L.push(g);if(b().au&&this.hit(g))p.ok.push(g.id);return 1},
  take(n,a){const p=t();if(!(a.i>=p.rid)||p.last[n]===a.i)return 0;p.last[n]=a.i;p.per[n]={gi:a.i};String(a.a).split("|").forEach(w=>this.put(n,w));return 1},
  took(){if(G.ph==="q"){if(t().ok.length)return this.show();G.sq++;H.saveG();H.beep("join");this.board();H.send()}},
  tap(v){const p=t(),[k,x]=String(v).split(":"),g=p.L.find(y=>y.id===+x);
   if(k==="who"){p.who=+x;$$(".fts button").forEach(y=>y.setAttribute("aria-pressed",y.dataset.v===v));const i=$("#gwi");if(i)i.focus()}
   else if(k==="add"){const i=$("#gwi");if(!i||G.ph!=="q")return;const w=i.value;i.value="";i.focus();if(!this.put(G.mode==="teams"?p.who||G.P[0].n:0,w)){if(w.trim())ST.toast("That one's already up.");return}H.saveG();if(p.ok.length)return this.show();H.beep("join");this.board()}
   else if(k==="rm"&&g){g.x=1;p.ok=p.ok.filter(i=>i!==g.id);G.ph==="reveal"?this.score():this.board();H.saveG()}
   else if(k==="ok"&&g){const had=p.ok.includes(g.id);p.ok=had?p.ok.filter(i=>i!==g.id):p.ok.concat(g.id);if(G.ph==="q")return this.show();if(G.ph==="reveal"){this.score();H.send()}}
   else if(k==="back"&&G.ph==="reveal"){p.ok=[];p.done=0;this.score();G.hist=G.hist.filter(y=>y.i!==G.i);G.sq++;this.open()}},
  /* the first person to say it gets the most. Worked out from the start each time, so changing your mind is fine */
  score(){const p=t();G.P.forEach(x=>{x.s=p.s0[x.n]||0});reset();const W=p.ok.map(i=>p.L.find(g=>g.id===i)).filter(Boolean),w=W[0]?W[0].t:this.want()[0],seen=new Set();W.forEach(g=>g.by.forEach((n,i)=>{if(!n||seen.has(n))return;seen.add(n);give(n,i===0&&g===W[0]?1000:600);say(n,i===0&&g===W[0]?"You got it first":"You got it")}));G.P.forEach(x=>{if(!seen.has(x.n))say(x.n,w?`The word was ${w}`:"Nobody got it")});p.wrote=new Set(p.L.flatMap(g=>g.by)).size;this.board();H.saveG()},
  close(){const p=t();if(!p.ok.length)p.L.forEach(g=>{if(!g.x&&this.hit(g))p.ok.push(g.id)});this.show()},
  show(){const p=t();G.ph="reveal";p.done=true;H.beep("end");const y=PLAY.said(b());H.frame(this.page()+"",H.step()+'<span class="gr"></span><button type="button" class="b" data-h="pt" data-v="back">Keep guessing</button>'+H.doneB());if(y)$("#gwb").insertAdjacentHTML("afterend",`<div class="gwy">${y}</div>`);
   this.score();G.hist=G.hist.filter(x=>x.i!==G.i).concat({i:G.i,q:b().q,k:"gw",sc:false,party:1,n:p.wrote||0,r:0});H.saveG();H.send()}}
 };
 return {
  start(again){const s=again&&G.pt&&G.pt.s0;if(s)G.P.forEach(p=>{if(s[p.n]!=null)p.s=s[p.n]});G.pt={s0:Object.fromEntries(G.P.map(p=>[p.n,p.s])),msg:{},x:[],per:{},sit:{},q:b().q,stage:""};R[b().k].start()},
  close(){R[b().k].close()},more(){R[b().k].more()},tap(v){const r=R[b().k];if(r.tap)r.tap(v)},live:()=>!!(R[b().k]||{}).live,take:(n,a)=>R[b().k].take(n,a),took(){R[b().k].took()},
  drop(i){const p=t();if(G.ph!=="q"||p.names)return;p.x=p.x.includes(i)?p.x.filter(x=>x!==i):p.x.concat(i);H.saveG();show();H.clock();H.tally();H.send()},
  speak(){const p=t();return (p.bigq||p.q)+". "+(p.note||"")+" "+(p.o&&p.big!=="none"?p.o.map((o,k)=>p.x.includes(k)?"":LET[k]+", "+(o.who?o.who+" said ":"")+o.t).join(". "):"")},
  sid:()=>1000+(G.sq||0),sits:n=>!!(t().sit||{})[n],
  /* what phones get for this step */
  pack(s){const p=t();s.i=1000+(G.sq||0);if(p.un)s.un=1;if(s.ph==="q"||s.ph==="wait"){Object.assign(s,{k:p.k,q:p.q,sub:p.sub||"",left:Math.max(0,G.end-Date.now()),secs:G.secs,mx:p.mx});if(p.k==="gw"){s.r=p.rid;if(!G.secs)s.left=0}if(p.o){s.o=p.o.map(o=>o.who||o.t);s.x=p.x}if(p.k==="scale"){s.min=p.min;s.max=p.max;s.st=1}if(p.dr)s.dr=p.dr;if(p.k==="spot"||p.k==="clue"){const f=b(),w=f[f.sm?"fs":"fw"];s.sm=f.sm?1:0;s.wd=f.wd===0?0:1;s.nm=f.nm&&f.k==="rate"?1:0;if(w&&Object.keys(w).length)s[f.sm?"fs":"fw"]=w}const im=p.im&&ST.src(b().img);if(im&&/^https:/.test(im))s.img=im;
    if(s.ph==="q"){s.s={};G.P.forEach(x=>{const m=Object.assign({},p.per[x.n],p.sit[x.n]?{sit:p.sit[x.n]}:{});if(Object.keys(m).length)s.s[x.n]=m})}}
   if(s.ph==="reveal")s.why=p.done?ST.rv(b()).why:""},
  msg:n=>(t()&&t().msg||{})[n]||""}}

/* ---------- the try-it room: the same calls the sheet's script answers, kept on this page ---------- */
const BOTS=["Pretend Pat","Pretend Quinn","Pretend Drew","Pretend Robin","Pretend Sky"];
const FAKE=["A marching band","Tiny hats","Extra soup","A very small kazoo","Bubble wrap","Seventeen clipboards","The copier","A nervous goose","Glitter","A strongly worded memo"],LINE=["Per my last email","Free donuts in the lounge","It's fine. Everything is fine.","Ask the copier","Nobody told the sub","We'll circle back in June","That's a Tuesday problem","Hide in the supply closet"];
const BCL=[["Stuck in traffic","Fire drill","Lost my keys"],["Snow day","Roller coaster","Birthday cake"],["Rainy recess","Melted ice cream","Sunday night"],["Warm blanket","Sunset","Deep breath"]]; /* what pretend players say, by zone */
let TR=null;const TRW={w:""},GUESS=["dropping","hiding","kicking","losing","flinging","breaking","dancing","opening","waving","hugging","cleaning","sitting on","chasing","packing","spinning"];
function tryRoom(){const me=TR={P:{},n:0,st:{ph:"lobby",i:-1},T:[],dead:0};BOTS.forEach(x=>{me.P[++me.n]={n:me.n,name:x,r:"bot",bot:1}});return me}
function tryStop(){if(TR){TR.T.forEach(clearTimeout);TR=null}}
let ln=0;const line=L=>L[(ln+=1)%L.length];
function botGo(s){if(!TR||s.ph!=="q")return;const R=TR;R.T.forEach(clearTimeout);R.T=[];if(R.li!==s.i){R.li=s.i;ln+=2}Object.values(R.P).filter(p=>p.bot&&!(p.a&&p.a.i===s.i)).forEach(p=>{const m=(s.s||{})[p.n]||{};if(m.sit)return;R.T.push(setTimeout(()=>{if(TR!==R||R.st.i!==s.i||R.st.ph!=="q")return;const q=m.q||s.q||"",n=(s.o||[]).length,ch=[...Array(n).keys()].filter(i=>i!==m.mine&&!(R.st.x||[]).includes(i));let a;
  if(["pick","tf","poll"].includes(s.k))a=ch[Math.floor(Math.random()*ch.length)];else if(s.k==="scale")a=Math.round(s.min+Math.random()*(s.max-s.min));else if(s.k==="order")a=shuffle(n);else if(s.k==="list")a=ST.packL([...Array(1+Math.floor(Math.random()*(s.n||3))).keys()].map(()=>line(LINE)));else if(s.k==="draw")a=scribble();else if(s.k==="gw"){R.gn=R.gr===s.r?R.gn+1:1;R.gr=s.r;a=TRW.w&&R.gn>9&&Math.random()<.2?TRW.w:line(GUESS)}else if(s.k==="clue"){if(!Array.isArray(m.f))return;const k=Math.floor(Math.random()*m.f.length);a=k+"|"+line(BCL[zone(fB(s),m.f[k])])}else if(s.k==="spot"){const B=fB(s),z=BCL.findIndex(L=>L.includes(s.q)),A=B.w.map((_,i)=>i).filter(i=>z<0||zone(B,i)===z);a=A[Math.floor(Math.random()*A.length)]}else a=/how many|what time|number/i.test(q)?String(1+Math.floor(Math.random()*20)):line(/fake/i.test(s.sub||"")?FAKE:LINE);
  if(a!=null)p.a={i:s.i,a,ms:3000}},1800+Math.random()*4200))})}
function scribble(){const S=[],r=n=>Math.floor(Math.random()*n);for(let k=0;k<3+r(3);k++){const cx=130+r(250),cy=130+r(250),q=40+r(90),n=[3,4,5,24][r(4)],p=[];for(let i=0;i<=n;i++)p.push([Math.round(Math.max(0,Math.min(511,cx+q*Math.cos(i/n*6.283)))),Math.round(Math.max(0,Math.min(511,cy+q*Math.sin(i/n*6.283))))]);S.push({c:r(6),w:r(2),p})}return enc(S)}
async function call(b){b=JSON.parse(JSON.stringify(b));const R=TR;if(!R)return {ok:false,error:"gone"};const m=/^(\d+)\.(\w+)$/.exec(b.p||""),me=m&&R.P[m[1]];switch(b.action){
 case "gOpen":return {ok:true,c:"12345",tok:"try",v:6};
 case "gJoin":{const n=++R.n;R.P[n]={n,name:String(b.name).slice(0,20),r:"me"+n};return {ok:true,p:n+".me"+n}}
 case "gAns":if(!me||me.r!==m[2])return {ok:false,error:"out"};if(R.st.ph!=="q"||R.st.i!==b.i)return {ok:false,error:"late"};me.a={i:b.i,a:b.a,ms:b.ms};return {ok:true};
 case "gSet":R.st=JSON.parse(b.state);botGo(R.st);return {ok:true};
 case "gPoll":return {ok:true,p:Object.values(R.P).map(p=>({n:p.n,name:p.name,a:p.a||null}))};
 case "gKick":delete R.P[b.n];return {ok:true};case "gSave":return {ok:true};
 case "g":{if(!me||me.r!==m[2])return {ok:false,error:"out"};const s=JSON.parse(JSON.stringify(R.st)),all=s.s||{};delete s.s;s.name=me.name;s.me=all[me.n]||null;s.did=!!(me.a&&me.a.i===s.i);return {ok:true,s}}}
 return {ok:false,error:"Unknown action"}}

/* ---------- finished party games anyone can host ---------- */
let id=0;const B=(k,o)=>Object.assign({id:"pg"+(++id),k,q:""},o),fool=(q,a,o,why)=>B("fool",{q,a:[a],o,why,secs:60}),best=(q,vs)=>B("best",{q,vs:vs?1:0,secs:60}),odd=(q,q2)=>B("odd",{q,q2,secs:45}),room=(q,o)=>B("room",{q,o:o||["Yes","No"],secs:20}),draw=(q,o,n)=>B("draw",{q,o,n:n||3,secs:90}),rate=(q,o,why)=>B("rate",{q,o,sm:0,wd:1,nm:1,nn:0,secs:60,why:why||""}),feel=(n,sm,cl,why)=>B("feel",{q:"Find the feeling",sm:sm?1:0,cl:cl||2,wd:1,n,secs:45,why:why||""});
const F=[fool("In World War II, B. F. Skinner trained pigeons to steer ____.","Missiles",["Submarines","Parachutes","Weather balloons"],"It was called Project Pigeon. The birds pecked at a picture of the target. It was never used in combat."),fool("Skinner also used reinforcement to teach pigeons to play ____.","Ping-pong",["Checkers","The xylophone","Bowling"],"Shaping: reinforce small steps toward the skill you want."),fool("Ivan Pavlov won a Nobel Prize in 1904. It was for his work on ____.","Digestion",["Sleep","Dog training","Memory"],"He noticed the dogs' conditioned responses while he was studying digestion."),fool("Clever Hans was famous in the early 1900s for doing math. He was a ____.","Horse",["Parrot","Six-year-old","Magician"],"He was reading tiny cues from the people asking. That's why we watch for accidental prompts."),fool("Edward Thorndike built puzzle boxes to see how ____ learned to escape.","Cats",["Raccoons","His students","Chickens"],"His law of effect: behavior followed by something good is more likely to happen again.")],
E=[best("The worst thing to hear over the school intercom"),best("A rejected name for the calm corner"),best("What the copier would say if it could talk"),best("A token board prize that would actually work on adults"),best("The most honest sign you could hang on the staff lounge door")],
O=[odd("How many cups of coffee in one day is too many?","How many meetings in one week is too many?"),odd("Name something you always have in your school bag.","Name something you would never bring to school."),odd("What do you say when a lesson falls apart?","What do you say when you stub your toe?"),odd("Name a sound that means the day is going well.","Name a sound that makes you check the hallway.")],
M=[room("Have you eaten lunch standing up this week?"),room("Would you rather have indoor recess or a fire drill?",["Indoor recess","Fire drill"]),room("Have you ever called a grown-up “friend” by accident in teacher voice?"),room("Do you have a favorite pen that nobody else may touch?"),room("Are you a sticky note person or a phone note person?",["Sticky notes","Phone notes"])],
W=["Token board","First, then","Planned ignoring","Brain break","Calm corner","Visual schedule","Noise-canceling headphones","Transition warning"];
const TWO=["How do they feel?","How would you feel?"],RATE=[rate("Jordan raises a hand six times. The teacher never calls on him. He puts his head down on the desk.",TWO,"Same behavior, more than one possible feeling. What would you want to know before you decide?"),rate("There's a surprise assembly. Everyone cheers. Maya covers her ears and moves toward the door.",TWO,"The same event can land in different zones for different people."),rate("A student finishes a page that took him three weeks to learn. Nobody says anything.",TWO,"What could you say that names what he did?"),rate("Your schedule changes at 7:50 in the morning. You find out from another teacher.",["How would you feel?","Where would you want to be before the students walk in?"],"What helps you get from the first square to the second one?"),rate("Two friends pick each other for partners. A third friend is standing right next to them.",["How does the third friend feel?","How would you feel?"],"What might the third friend do next, and what would that behavior be telling you?")];
const pack=(i,t,d,th,bl)=>({id:i,kind:"game",party:1,ready:1,t,d,theme:th,blocks:bl});
const READY=[pack("P1","Party Mix","One of every round. Good for a first try, or to open a training.","plum",[E[1],F[0],M[0],O[0],draw("Draw what's on your phone",W,2),feel(1)]),pack("P2","Behavior Bluff","Strange but true facts from the history of behavior science. Can your fake fool the room?","lake",F),pack("P3","Staff Lounge Showdown","Finish the line. The room votes for the best one.","brick",E),pack("P4","Who Got the Other Question?","One person got a different question. Find them.","night",O),pack("P5","Read the Room","Answer in private, then guess what everyone else said.","pine",M),pack("P6","Draw the Strategy","Draw a classroom support. Everyone else makes up fake titles.","ink",[draw("Draw what's on your phone",W,4)]),pack("P7","Moods and Clues","Give a clue for a secret feeling. Everyone else finds it on a map of 96 feelings.","night",[feel(4,0,2,"Which feelings were hardest to tell apart? Which clue would have felt different to someone else?")]),pack("P8","Moods and Clues: Little Map","The same game with 24 feelings and one clue. Good for students, or a quick round.","lake",[feel(4,1,1,"Did anyone feel something different about the same clue? Both can be true.")]),pack("P9","How Would You Feel?","Five short school moments. Place how they feel, then how you would feel, and compare.","plum",RATE)];
return {KINDS,host,pad,spot,clue,fmap,fword,FB,pic,dec,enc,tryRoom,tryStop,call,READY};
})();
