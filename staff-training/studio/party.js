/* Story and Game Maker: party rounds (party.js)
   fool = Fool the room   best = Best answer   odd = Odd one out   room = Read the room   draw = Draw it
   A party round has several steps (write, vote, reveal). The host screen in play.js runs the clock and the phones;
   this file says what each step shows, who sits out, and who gets points.
   Also here: the drawing pad for phones, and the try-it room (pretend players, nothing sent anywhere). */
window.PARTY=(function(){
"use strict";
const {$,$$,esc,LET,COL,norm,shuffle,IC}=ST;
const KINDS=["fool","best","odd","room","draw"];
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
  H.frame(`<div class="qs pty">${p.dr?`<div class="two">${pic(p.dr)}<div>`:""}<h1 class="qq">${H.br(p.bigq||p.q)}</h1>${p.note?`<p class="tip">${esc(p.note)}</p>`:""}${p.im&&ST.src(b().img)?`<figure class="wf qi" style="width:${b().w||60}%"><img src="${esc(ST.src(b().img))}" alt="" referrerpolicy="no-referrer"></figure>`:""}${ops}${p.dr?"</div></div>":""}</div>`,`<div class="tl2"><i id="clf"></i></div><b class="clk" id="clk"></b><span id="tal"></span>${H.step()}<span class="gr"></span>${H.sayB}<button type="button" class="b" data-h="more">+15 sec</button>${H.nextB(p.btn,"show")}`,"isq")}
 /* the end of a step: show what happened. more = another step is waiting */
 function tell(h,more,label){G.ph="reveal";const p=t();p.o=p.o||null;p.done=!more;H.beep("end");
  H.frame(`<div class="qs pty">${h}${!more&&b().why?`<p class="whyb">${H.br(b().why)}</p>`:""}</div>`,H.step()+'<span class="gr"></span>'+(more?H.nextB(label||"Keep going","pnext"):H.doneB()));
  if(!more){G.hist=G.hist.filter(x=>x.i!==G.i).concat({i:G.i,q:b().q,k:b().k,sc:false,party:1,n:p.wrote||0,r:0})}H.saveG();H.send()}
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
  close(){const p=t(),q=b().q;if(p.stage==="write"){p.wrote=A().length;const m=mix(b().a[0],b().o);if(m.o.length<2){p.knew=m.knew;p.o=m.o;p.x=[];p.sit={};p.per={};G.P.forEach(x=>x.a=null);return tell(`<h1 class="qq">${H.br(q)}</h1>${real()}`)}return voteReal(m,q,{bigq:q})}
   tell(`<h1 class="qq">${H.br(q)}</h1>${real()}`)}},

 best:{start(){need(3,()=>step({stage:"write",q:b().q,sub:"Be funny, be clever, or be honest.",note:"Type your best answer on your phone.",im:1,mx:100,secs:b().secs||60}))},
  close(){const p=t();if(p.stage==="write"){p.wrote=A().length;let E=A().map(x=>({t:String(x.a.a).replace(/\s+/g," ").trim().slice(0,100),n:x.n})).filter(e=>e.t);E=shuffle(E.length).map(i=>E[i]);const two=b().vs&&E.length>3,max=two?12:24,out=Math.max(0,E.length-max);E=E.slice(0,max);
    const c=two?Math.floor(E.length/2):Math.ceil(E.length/8);p.sets=[];if(E.length)for(let i=0;i<c;i++)p.sets.push([]);E.forEach((e,i)=>p.sets[i%c].push(e));p.si=0;p.out=out;if(E.length<2)return tell(`<h1 class="qq">${H.br(b().q)}</h1>${E.length?`<p class="big ans">${esc(E[0].t)}</p><p class="tip">Only one answer came in, from ${nm(E[0].n)}.</p>`:'<p class="tip">No answers this time.</p>'}`);return this.vote()}
   reset();const V=picks(),O=p.o.map((o,i)=>({t:o.t,n:o.n,i,gone:p.x.includes(i),v:V.filter(x=>x.a.a===i).length})),mx=Math.max(1,...O.map(o=>o.v)),tot=V.length||1;
   O.forEach(o=>{if(!o.gone&&o.v){give(o.n,1000*o.v/tot);say(o.n,o.v===mx?"The room loved your answer":`You got ${plural(o.v,"vote")}`)}});V.forEach(x=>{if(!p.msg[x.n])say(x.n,"Votes are in")});
   const S=O.filter(o=>!o.gone).sort((x,y)=>y.v-x.v);p.si++;
   tell(`<h1 class="qq">${H.br(b().q)}</h1><div class="rvs one">${S.map((o,k)=>`<div class="rc ${o.v&&o.v===mx?"real":""}" style="--d:${(S.length-1-k)*.3}s;--c:${COL[o.i%8]}"><b>${esc(o.t)}</b><span>${nm(o.n)}</span><u><s style="width:${o.v/mx*100}%"></s></u><em>${plural(o.v,"vote")}</em></div>`).join("")}</div>`,p.si<p.sets.length,"Next answers")},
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
  close(){const p=t(),lab=(b().o[0]||"").trim()||"Yes";if(p.stage==="ask"){const v=A().filter(x=>x.a.a===0||x.a.a===1);p.wrote=v.length;if(!v.length)return tell(`<h1 class="qq">${H.br(b().q)}</h1><p class="tip">Nobody answered this one.</p>`);p.yes=Math.round(v.filter(x=>x.a.a===0).length/v.length*100);
    return step({stage:"guess",k:"scale",q:`What percent of this room picked “${lab}”?`,min:0,max:100,note:`Now guess: what percent of this room picked “${lab}”?`,bigq:b().q,secs:30})}
   reset();const g=A().filter(x=>isFinite(x.a.a)).map(x=>({n:x.n,v:Math.max(0,Math.min(100,Math.round(+x.a.a)))})).sort((x,y)=>Math.abs(x.v-p.yes)-Math.abs(y.v-p.yes));g.forEach(x=>{const d=Math.abs(x.v-p.yes);give(x.n,Math.max(0,1000-20*d));say(x.n,d?`You were ${d} away`:"Exactly right")});
   const near=g.filter(x=>Math.abs(x.v-p.yes)===Math.abs(g[0].v-p.yes));
   tell(`<h1 class="qq">${H.br(b().q)}</h1><p class="ans pc">${p.yes}%</p><p class="tip">picked “${esc(lab)}”</p><div class="ln"><i style="left:${p.yes}%"></i>${g.map(x=>`<u style="left:${x.v}%"></u>`).join("")}</div><div class="rl"><span>0</span><span>100</span></div>${g.length?`<p class="tip">Closest: <b>${near.map(x=>nm(x.n)).join(", ")}</b> with ${g[0].v}%</p>`:""}`)}},

 draw:{start(){const L=b().o.map(x=>x.trim()).filter(Boolean),o=shuffle(L.length),per={},who=shuffle(G.P.length).map(i=>G.P[i].n);G.pt.want={};who.forEach((n,i)=>{const w=L[o[i%o.length]];G.pt.want[n]=w;per[n]={q:"Draw: "+w}});
   step({stage:"draw",k:"draw",q:"Draw what's on your phone",bigq:"Draw what's on your phone",note:"Everyone has something to draw. No words, no letters.",sub:"No words or letters.",per,secs:b().secs||90})},
  close(){const p=t();if(p.stage==="draw"){const D=A().filter(x=>dec(x.a.a).length).map(x=>({n:x.n,d:x.a.a,w:p.want[x.n]}));p.wrote=D.length;const pk=[],rest=[];shuffle(D.length).forEach(i=>{const x=D[i];pk.some(y=>y.w===x.w)?rest.push(x):pk.push(x)});p.all=pk.concat(rest);p.sets=pk.slice(0,b().n||3);p.si=0;if(!D.length)return tell('<h1 class="qq">No drawings came in</h1><p class="tip">On to the next one.</p>');return this.fake()}
   const x=p.sets[p.si];if(p.stage==="write"){const m=mix(x.w,shuffle(b().o.length).map(i=>b().o[i]));return voteReal(m,"What is this a drawing of?",{dr:x.d,sit:{[x.n]:"This drawing is yours. Keep a straight face."}})}
   const h=real(x.n);p.si++;tell(`<div class="two">${pic(x.d)}<div><h1 class="qq">Drawn by ${nm(x.n)}</h1>${h}</div></div>`,p.si<p.sets.length||p.all.length>1,p.si<p.sets.length?"Next drawing":"See every drawing")},
  fake(){const p=t(),x=p.sets[p.si];step({stage:"write",q:"What is this a drawing of?",bigq:"What is this a drawing of?",note:"Type a fake title that could fool people.",sub:"Type a fake title that could fool people.",dr:x.d,sit:{[x.n]:"This drawing is yours. Keep a straight face."},secs:45})},
  more(){const p=t();if(p.si<p.sets.length)return this.fake();reset();G.P.forEach(x=>say(x.n,"Look at the big screen"));tell(`<h1 class="qq">Every drawing</h1><div class="gal">${p.all.slice(0,24).map(x=>`<figure>${pic(x.d)}<figcaption><b>${esc(tidy(x.w))}</b>${nm(x.n)}</figcaption></figure>`).join("")}</div>`)}}
 };
 return {
  start(again){const s=again&&G.pt&&G.pt.s0;if(s)G.P.forEach(p=>{if(s[p.n]!=null)p.s=s[p.n]});G.pt={s0:Object.fromEntries(G.P.map(p=>[p.n,p.s])),msg:{},x:[],per:{},sit:{},q:b().q,stage:""};R[b().k].start()},
  close(){R[b().k].close()},more(){R[b().k].more()},
  drop(i){const p=t();if(G.ph!=="q"||p.names)return;p.x=p.x.includes(i)?p.x.filter(x=>x!==i):p.x.concat(i);H.saveG();show();H.clock();H.tally();H.send()},
  speak(){const p=t();return (p.bigq||p.q)+". "+(p.note||"")+" "+(p.o&&p.big!=="none"?p.o.map((o,k)=>p.x.includes(k)?"":LET[k]+", "+(o.who?o.who+" said ":"")+o.t).join(". "):"")},
  sid:()=>1000+(G.sq||0),sits:n=>!!(t().sit||{})[n],
  /* what phones get for this step */
  pack(s){const p=t();s.i=1000+(G.sq||0);if(s.ph==="q"||s.ph==="wait"){Object.assign(s,{k:p.k,q:p.q,sub:p.sub||"",left:Math.max(0,G.end-Date.now()),secs:G.secs,mx:p.mx});if(p.o){s.o=p.o.map(o=>o.who||o.t);s.x=p.x}if(p.k==="scale"){s.min=p.min;s.max=p.max;s.st=1}if(p.dr)s.dr=p.dr;const im=p.im&&ST.src(b().img);if(im&&/^https:/.test(im))s.img=im;
    if(s.ph==="q"){s.s={};G.P.forEach(x=>{const m=Object.assign({},p.per[x.n],p.sit[x.n]?{sit:p.sit[x.n]}:{});if(Object.keys(m).length)s.s[x.n]=m})}}
   if(s.ph==="reveal")s.why=p.done?b().why||"":""},
  msg:n=>(t()&&t().msg||{})[n]||""}}

/* ---------- the try-it room: the same calls the sheet's script answers, kept on this page ---------- */
const BOTS=["Pretend Pat","Pretend Quinn","Pretend Drew","Pretend Robin","Pretend Sky"];
const FAKE=["A marching band","Tiny hats","Extra soup","A very small kazoo","Bubble wrap","Seventeen clipboards","The copier","A nervous goose","Glitter","A strongly worded memo"],LINE=["Per my last email","Free donuts in the lounge","It's fine. Everything is fine.","Ask the copier","Nobody told the sub","We'll circle back in June","That's a Tuesday problem","Hide in the supply closet"];
let TR=null;
function tryRoom(){const me=TR={P:{},n:0,st:{ph:"lobby",i:-1},T:[],dead:0};BOTS.forEach(x=>{me.P[++me.n]={n:me.n,name:x,r:"bot",bot:1}});return me}
function tryStop(){if(TR){TR.T.forEach(clearTimeout);TR=null}}
let ln=0;const line=L=>L[(ln+=1)%L.length];
function botGo(s){if(!TR||s.ph!=="q")return;const R=TR;R.T.forEach(clearTimeout);R.T=[];if(R.li!==s.i){R.li=s.i;ln+=2}Object.values(R.P).filter(p=>p.bot&&!(p.a&&p.a.i===s.i)).forEach(p=>{const m=(s.s||{})[p.n]||{};if(m.sit)return;R.T.push(setTimeout(()=>{if(TR!==R||R.st.i!==s.i||R.st.ph!=="q")return;const q=m.q||s.q||"",n=(s.o||[]).length,ch=[...Array(n).keys()].filter(i=>i!==m.mine&&!(R.st.x||[]).includes(i));let a;
  if(["pick","tf","poll"].includes(s.k))a=ch[Math.floor(Math.random()*ch.length)];else if(s.k==="scale")a=Math.round(s.min+Math.random()*(s.max-s.min));else if(s.k==="order")a=shuffle(n);else if(s.k==="draw")a=scribble();else a=/how many|what time|number/i.test(q)?String(1+Math.floor(Math.random()*20)):line(/fake/i.test(s.sub||"")?FAKE:LINE);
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
let id=0;const B=(k,o)=>Object.assign({id:"pg"+(++id),k,q:""},o),fool=(q,a,o,why)=>B("fool",{q,a:[a],o,why,secs:60}),best=(q,vs)=>B("best",{q,vs:vs?1:0,secs:60}),odd=(q,q2)=>B("odd",{q,q2,secs:45}),room=(q,o)=>B("room",{q,o:o||["Yes","No"],secs:20}),draw=(q,o,n)=>B("draw",{q,o,n:n||3,secs:90});
const F=[fool("In World War II, B. F. Skinner trained pigeons to steer ____.","Missiles",["Submarines","Parachutes","Weather balloons"],"It was called Project Pigeon. The birds pecked at a picture of the target. It was never used in combat."),fool("Skinner also used reinforcement to teach pigeons to play ____.","Ping-pong",["Checkers","The xylophone","Bowling"],"Shaping: reinforce small steps toward the skill you want."),fool("Ivan Pavlov won a Nobel Prize in 1904. It was for his work on ____.","Digestion",["Sleep","Dog training","Memory"],"He noticed the dogs' conditioned responses while he was studying digestion."),fool("Clever Hans was famous in the early 1900s for doing math. He was a ____.","Horse",["Parrot","Six-year-old","Magician"],"He was reading tiny cues from the people asking. That's why we watch for accidental prompts."),fool("Edward Thorndike built puzzle boxes to see how ____ learned to escape.","Cats",["Raccoons","His students","Chickens"],"His law of effect: behavior followed by something good is more likely to happen again.")],
E=[best("The worst thing to hear over the school intercom"),best("A rejected name for the calm corner"),best("What the copier would say if it could talk"),best("A token board prize that would actually work on adults"),best("The most honest sign you could hang on the staff lounge door")],
O=[odd("How many cups of coffee in one day is too many?","How many meetings in one week is too many?"),odd("Name something you always have in your school bag.","Name something you would never bring to school."),odd("What do you say when a lesson falls apart?","What do you say when you stub your toe?"),odd("Name a sound that means the day is going well.","Name a sound that makes you check the hallway.")],
M=[room("Have you eaten lunch standing up this week?"),room("Would you rather have indoor recess or a fire drill?",["Indoor recess","Fire drill"]),room("Have you ever called a grown-up “friend” by accident in teacher voice?"),room("Do you have a favorite pen that nobody else may touch?"),room("Are you a sticky note person or a phone note person?",["Sticky notes","Phone notes"])],
W=["Token board","First, then","Planned ignoring","Brain break","Calm corner","Visual schedule","Noise-canceling headphones","Transition warning"];
const pack=(i,t,d,th,bl)=>({id:i,kind:"game",party:1,ready:1,t,d,theme:th,blocks:bl});
const READY=[pack("P1","Party Mix","One of every round. Good for a first try, or to open a training.","plum",[E[1],F[0],M[0],O[0],draw("Draw what's on your phone",W,2)]),pack("P2","Behavior Bluff","Strange but true facts from the history of behavior science. Can your fake fool the room?","lake",F),pack("P3","Staff Lounge Showdown","Finish the line. The room votes for the best one.","brick",E),pack("P4","Who Got the Other Question?","One person got a different question. Find them.","night",O),pack("P5","Read the Room","Answer in private, then guess what everyone else said.","pine",M),pack("P6","Draw the Strategy","Draw a classroom support. Everyone else makes up fake titles.","ink",[draw("Draw what's on your phone",W,4)])];
return {KINDS,host,pad,pic,dec,enc,tryRoom,tryStop,call,READY};
})();
