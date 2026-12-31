/* Join a live game (join.js): the page staff open on their own phone.
   Type the code and a name, then answer each question as the host shows it. Nothing here needs the Editor PIN. */
(function(){
"use strict";
const {$,$$,esc,T,IC}=ST,app=$("#app"),TRY=/[?&]try=/.test(location.search)&&parent!==window&&parent.PARTY,K=ST.SK+"-studio-me"+(TRY?"-try":"");
let me=TRY?null:ST.get(K,null),last="",t0=0,sent=-1,draft={},fails=0,timer,lateT=0;
const code0=(new URLSearchParams(location.search).get("c")||"").replace(/\D/g,"").slice(0,5);
const fill=ST.fill||(q=>esc(q||"").replace(/\n/g,"<br>"));
const page=(h,cls,bar)=>{app.className="join "+(cls||"");app.innerHTML=(bar||"")+`<main>${h}</main>`};
const post=async b=>TRY?TRY.call(b):(await fetch(ST.API,{method:"POST",body:JSON.stringify(b)})).json();
function start(msg,code){clearTimeout(timer);last="";page(`<h1>Join a game</h1><label>Game code<input class="in code" id="c" inputmode="numeric" maxlength="5" autocomplete="off" placeholder="00000" value="${esc(code||code0)}"></label><label>Your name<input class="in" id="n" maxlength="20" autocomplete="given-name" placeholder="First name is fine" value="${esc((me&&me.name)||ST.get(K+"-name",""))}"></label>${TRY||!window.SHARE?"":`<div class="shj"><label class="ck"><input type="checkbox" id="ok"> <span>Yes, save my answers and score for training data</span></label><div id="okx" hidden><div class="shw"><p>What's saved: your game name and score, plus your username, this game, the date and your answers.</p>${SHARE.list(null,1)}</div>${SHARE.field()}</div><p class="hint" id="okn">Leave it empty to play without saving your name or score.</p></div>`}<p class="bad" id="m" role="alert">${esc(msg||"")}</p><button type="button" class="b yel lg" id="j">Join</button><p class="tip">The code is on the host's screen. Your name and score show there too.</p>`,"in0");
 const ok=$("#ok"),ox=$("#okx");if(ok){SHARE.wire(ox);ok.onchange=()=>{ox.hidden=!ok.checked;$("#okn").hidden=ok.checked}}
 const j=async()=>{const u=ok&&ok.checked?SHARE.name(ox):"";if(ok&&ok.checked&&!u)return;const c=$("#c").value.replace(/\D/g,""),name=$("#n").value.trim(),m=$("#m");if(c.length!==5){m.textContent="The code has 5 numbers.";return $("#c").focus()}if(!name){m.textContent="Type your name.";return $("#n").focus()}$("#j").disabled=true;m.textContent="Joining…";
  try{const r=await post({action:"gJoin",c,name,ok:!!u});if(r.ok){me={c,p:r.p,name,u,log:[],set:u?SHARE.id(12):""};ST.put(K,me);ST.put(K+"-name",name);sent=-1;fails=0;return tick()}m.textContent={gone:"No game has that code right now. Check the big screen.",full:"That game is full.",name:"Type your name."}[r.error]||"This game isn't open for phones yet."}catch(e){m.textContent="Couldn't connect. Check your internet and try again."}$("#j").disabled=false};
 $("#j").onclick=j;app.onkeydown=e=>{if(e.key==="Enter"&&e.target.id==="c")$("#n").focus();else if(e.key==="Enter"&&e.target.id==="n")j()};($("#c").value?$("#n"):$("#c")).focus()}
async function tick(){clearTimeout(timer);if(!me)return start();let wait=TRY?500:1500+Math.random()*400;try{const j=TRY?await TRY.call({action:"g",p:me.p}):await (await fetch(`${ST.API}?action=g&room=${me.c}&p=${encodeURIComponent(me.p)}&t=${Date.now()}`)).json();fails=0;net(false);
  if(!j.ok){const c=me.c;me=null;localStorage.removeItem(K);return start(j.error==="out"?"You're not in that game any more. Join again if you'd like.":"",j.error==="out"?c:"")}show(j.s)}catch(e){fails++;if(fails>1)net(true);wait=Math.min(8000,1500*fails)}
 if(me)timer=setTimeout(tick,wait)}
function net(bad){let n=$("#net");if(bad&&!n){n=document.createElement("p");n.id="net";n.textContent="Connection dropped. Trying again…";document.body.appendChild(n)}else if(!bad&&n)n.remove()}
const place=n=>{const a=n%100,b=n%10;return n+(a>10&&a<14?"th":b===1?"st":b===2?"nd":b===3?"rd":"th")};
const bar=s=>`<header class="jb"><b>${esc(s.name||"")}</b>${s.me&&!s.un&&s.ph!=="q"?`<span>${s.me[0].toLocaleString()} points</span>`:`<span>${esc(s.t||"")}</span>`}</header>`;
/* Guess the word: the same screen stays up and every guess goes in as it's typed.
   One batch travels at a time; the host's screen says which batch made it (me.gi), and anything that didn't goes again. */
let gw=null;
function guess(s){const mine=s.me&&!Array.isArray(s.me)?s.me:{};if(!gw||gw.r!==s.r)gw={r:s.r,q:[],b:null,all:[]};gw.s=s;
 if(gw.b&&gw.b.i!==s.i){if(!(mine.gi>=gw.b.i))gw.q=gw.b.w.concat(gw.q);gw.b=null}
 if(last!=="gw"){last="gw";clearTimeout(lateT);page(`<h2 class="qq">${fill(s.q)}</h2>${s.sub?`<p class="sub">${esc(s.sub)}</p>`:""}${s.img?`<img class="ji" src="${esc(s.img)}" alt="" referrerpolicy="no-referrer">`:""}<div class="gwi"><input class="in big" maxlength="30" placeholder="Type a guess" aria-label="Type a guess" autocomplete="off" enterkeyhint="send"><button type="button" class="b yel">Guess</button></div><p class="tip">Guess as many times as you like.</p><div class="gwl" aria-live="polite"></div>`,"q",bar(s)+(s.secs&&s.left?`<div class="tl2"><i style="animation-duration:${s.left}ms"></i></div>`:""));
  const i=$(".gwi input"),g=()=>{const w=i.value.replace(/[|\s]+/g," ").trim(),k=ST.norm(w);i.value="";i.focus();if(!k)return;if(gw.all.some(x=>ST.norm(x)===k))return ST.toast("You already tried that one.");gw.all.unshift(w);gw.q.push(w);tried();flush()};$(".gwi .b").onclick=g;i.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();g()}};i.focus();tried()}
 flush()}
const tried=()=>{const l=$(".gwl");if(l)l.innerHTML=gw.all.map(w=>`<span>${esc(w)}</span>`).join("")};
async function flush(){const g=gw;if(!g||g.b||!g.q.length)return;const w=[];while(g.q.length&&w.concat(g.q[0]).join("|").length<=116)w.push(g.q.shift());const B=g.b={i:g.s.i,w};let r;for(let n=0;n<4;n++){try{r=await post({action:"gAns",c:me.c,p:me.p,i:B.i,a:w.join("|"),ms:0});break}catch(e){await new Promise(r=>setTimeout(r,600))}}
 if(g.b===B&&!(r&&r.ok)){g.q=w.concat(g.q);g.b=null}}
function show(s){if(s.ph==="q"&&s.k==="gw")return guess(s);const k=s.ph+":"+s.i+(s.ph==="reveal"&&s.me?(s.me[4]||"")+"|"+s.me[2]+"|"+s.me[1]:"")+(s.ph==="q"?sent===s.i?":sent":":"+(s.x||[]).join(","):"");if(k===last)return;last=k;clearTimeout(lateT);
 if(s.ph==="lobby")return page(`<div class="big2">${IC.check}</div><h1>You're in${TRY?"":", "+esc(s.name)}.</h1><p>Watch the big screen. It starts soon.</p>`,"wait",bar(s));
 if(s.ph==="slide")return page("<h1>Look at the big screen</h1><p>The next one will show up here.</p>","wait",bar(s));
 if(s.ph==="over"){me=null;localStorage.removeItem(K);return page('<h1>The game has ended</h1><p>Thanks for playing.</p><a class="b lg" href="./">Join another game</a>',"wait")}
 if(s.ph==="q"){const mine=s.me&&!Array.isArray(s.me)?s.me:{};if(mine.sit)return page(`<h1>${esc(mine.sit)}</h1>`,"wait",bar(s));if(s.did||sent===s.i)return waitScreen(s);t0=performance.now();if(me.u&&["pick","tf","type","list","order","scale","poll","words"].includes(s.k))note(s.i,[mine.q||s.q,"",""]);const O=(s.o||[]).map((t,i)=>({t,i,l:i})).filter(o=>o.i!==mine.mine&&!(s.x||[]).includes(o.i));page(`<h2 class="qq">${fill(mine.q||s.q)}</h2>${s.sub?`<p class="sub">${esc(s.sub)}</p>`:""}${s.img?`<img class="ji" src="${esc(s.img)}" alt="" referrerpolicy="no-referrer">`:""}${s.dr?PARTY.pic(s.dr,"jd"):""}<div class="an"></div>`,"q"+(s.k==="draw"?" dq":""),bar(s)+`<div class="tl2"><i style="animation-duration:${s.left}ms"></i></div>`);
  PLAY.ask($(".an"),{k:s.k,mx:s.mx,min:s.min,max:s.max,v:s.st===.1?.5:0,sm:s.sm,wd:s.wd,fw:s.fw,fs:s.fs,nm:s.nm,me:mine,n:s.n,pre:draft.i===s.i?draft.a:null},O,a=>send(s,a));
  /* blanks take a while to fill in, so whatever is typed goes in just before the host's clock runs out */
  if(s.k==="list")lateT=setTimeout(()=>{if(sent!==s.i&&$$(".nlist input").some(x=>x.value.trim()))$(".an .send").click()},Math.max(1500,s.left-2000));
  return}
 if(s.ph==="wait")return page("<h1>Time's up</h1><p>Counting the answers…</p>","wait",bar(s));
 if(s.ph==="reveal"){const m=s.me,ok=m?m[3]:-1;if(me.u&&ok!==-1)note(s.i,null,2,ok);return page(`<h1>${m&&m[4]?esc(m[4]):ok===-1?"Answers are in":ok===1?"That's right":ok>0?"Part of it was right":s.did?"Not this one":"No answer this time"}</h1>${m&&m[2]?`<p class="plus">+${m[2].toLocaleString()} points</p>`:""}${s.a&&ok!==1?`<p>${s.k==="list"?"Answers that count":"The answer"}: <b>${esc(s.a)}</b></p>`:""}${s.why?`<p class="whyb">${esc(s.why)}</p>`:""}${m&&!s.un&&(ok!==-1||m[4])?`<p>You're in ${place(m[1])} place.</p>`:""}`,"wait "+(ok===1||(m&&m[4]&&m[2]>0)?"ok":ok===-1?"":"no"),bar(s))}
 if(s.ph==="board"){const m=s.me;return page(m?`<h1>${place(m[1])} place</h1><p>${m[0].toLocaleString()} points</p>`:"<h1>Look at the scores</h1>","wait",bar(s))}
 if(s.ph==="end"){const m=s.me;if(me.u)share(s,m);page(`<h1>${m?`You came in ${place(m[1])}`:"All done"}</h1>${m?`<p class="plus">${m[0].toLocaleString()} points</p>`:""}<p>Thanks for playing.</p><button type="button" class="b lg" id="lv">Leave the game</button>`,"wait"+(m&&m[1]<4?" ok":""),bar(s));$("#lv").onclick=()=>{me=null;localStorage.removeItem(K);clearTimeout(timer);start()}}}
/* what this person agreed to share: [question, answer, score] for each question, kept on this phone until the game ends */
function note(i,row,at,v){const L=me.log||(me.log=[]);let r=L.find(x=>x[0]===i);if(!r){if(!row)return;L.push(r=[i,row])}else if(row)return;if(at)r[1][at]=v;ST.put(K,me)}
async function share(s,m){const L=(me.log||[]).map(x=>x[1]),u=me.u,set=me.set,sc=L.filter(r=>r[2]!=="");me.u="";ST.put(K,me);if(!L.length)return;
 for(let n=0;n<3;n++){try{await SHARE.send(ST.API,{u,set,site:ST.C.site,tid:"",t:s.t||"Live game",w:"Live game",right:m&&m[6]!=null?m[5]:sc.reduce((a,r)=>a+ +r[2],0),of:m&&m[6]!=null?m[6]:sc.length,ans:L});return ST.toast("Your answers are saved under "+u+".")}catch(e){await new Promise(r=>setTimeout(r,1500))}}
 ST.toast("Your answers couldn't be saved this time.")}
const waitScreen=s=>page("<h1>Got it</h1><p>Waiting for everyone else…</p>","wait",bar(s));
async function send(s,a){const ms=Math.round(performance.now()-t0);sent=s.i;const w=s.k==="list"?ST.packL(a):a;if(s.k==="list")draft={i:s.i,a};if(me.u)note(s.i,null,1,SHARE.say(s.k,s.o||[],a));let r;for(let n=0;n<4;n++){try{r=await post({action:"gAns",c:me.c,p:me.p,i:s.i,a:w,ms});break}catch(e){await new Promise(r=>setTimeout(r,600))}}
 if(!last.startsWith("q:"+s.i+":")||last.endsWith(":sent"))return;if(r&&r.ok){last="q:"+s.i+":sent";waitScreen(s)}else if(r&&r.error==="late"){page("<h1>Just missed it</h1><p>The answer came in after time was up.</p>","wait",bar(s))}else{sent=-1;last="";ST.toast("That didn't go through. Tap your answer again.")}}
if(TRY)post({action:"gJoin",name:"You"}).then(r=>{me={c:"12345",p:r.p,name:"You"};tick()});else if(!ST.API)page("<h1>Phones aren't set up yet</h1><p>This site isn't connected to its sheet.</p>","wait");else if(me&&(!code0||code0===me.c))tick();else start();
})();
