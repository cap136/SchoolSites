/* Morning to Night: room noise (sound.js). Every sound is made here, so there are no files to load and nobody was recorded.
   A place has its own noise, and a scene can use a different one (snd). Off until somebody turns it on. */
window.ROOMS=(function(){
"use strict";
const KINDS={none:"No noise",class:"Noisy classroom",crowd:"Loud hallway or lunchroom",hum:"Quiet building",lounge:"Staff lounge",bus:"School bus",yard:"Playground",kitchen:"Kitchen",home:"Living room with the TV on",morning:"Birds outside",night:"Crickets at night"};
const DEF={bedroom:"morning",bedroomn:"night",kidroom:"morning",kidroomn:"night",kitchen:"kitchen",kitchenn:"kitchen",bus:"bus",hall:"crowd",class:"class",lounge:"lounge",yard:"yard",living:"home"};
const r=(a,b)=>a+Math.random()*(b-a);
/* bed = [loudness, highest pitch] of the steady background. talk = [voices, loudness, lowest and highest pitch]. now and then = [average seconds between, sound] */
const MIX={class:{bed:[.03,500],talk:[7,.05,210,380],n:[[1.6,"tap"],[5,"squeak"],[7,"thud"]]},crowd:{bed:[.06,700],talk:[11,.06,200,400],n:[[2.2,"thud"],[4,"squeak"]]},hum:{bed:[.035,170],n:[[1,"tick"]]},lounge:{bed:[.05,220],talk:[2,.035,110,210],n:[[5,"clink"]]},bus:{bed:[.2,130],talk:[5,.05,210,380],n:[[4,"thud"]]},yard:{bed:[.02,900],talk:[6,.035,260,480],n:[[2.5,"chirp"],[3,"thud"]]},kitchen:{bed:[.045,190],n:[[2.2,"clink"]]},home:{bed:[.02,300],talk:[2,.03,110,230],n:[[1,"tick"]]},morning:{bed:[.012,600],n:[[1.5,"chirp"]]},night:{bed:[.012,400],n:[[.7,"cricket"]]}};
/* how much louder each one is made, so loud rooms feel loud */
const AMP={class:4.5,crowd:4,hum:1.3,lounge:2,bus:1.5,yard:3.5,kitchen:1.6,home:2.5,morning:2.5,night:2.5};
/* one room, playing into "out". fill(t) plans the sounds up to time t */
function room(ac,out,kind){const M=MIX[kind],bus=ac.createGain();bus.gain.value=0;const amp=ac.createGain();amp.gain.value=AMP[kind]||1;bus.connect(amp).connect(out);if(!M)return {bus,fill(){},end(){}};
 const len=ac.sampleRate*2,buf=ac.createBuffer(1,len,ac.sampleRate),d=buf.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;
 const bed=ac.createBufferSource(),lp=ac.createBiquadFilter(),bg=ac.createGain();bed.buffer=buf;bed.loop=true;lp.type="lowpass";lp.frequency.value=M.bed[1];bg.gain.value=M.bed[0]*Math.min(6,Math.sqrt(8000/M.bed[1]));bed.connect(lp).connect(bg).connect(bus);bed.start();
 const env=(t,v,a,l)=>{const g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+l);g.connect(bus);return g};
 const tone=(t,type,f,f2,v,a,l)=>{const o=ac.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+l);o.connect(env(t,v,a,l));o.start(t);o.stop(t+l+.02)};
 const puff=(t,f,q,v,l)=>{const s=ac.createBufferSource(),b=ac.createBiquadFilter();s.buffer=buf;b.type="bandpass";b.frequency.value=f;b.Q.value=q;s.connect(b).connect(env(t,v,.003,l));s.start(t,r(0,1.5));s.stop(t+l+.02)};
 const S={tap:t=>{for(let i=0,n=2+Math.random()*4|0;i<n;i++)puff(t+i*.13,2300,4,.09,.04)},squeak:t=>tone(t,"triangle",r(700,900),r(1000,1300),.022,.03,.22),thud:t=>{puff(t,150,1,.4,.16);puff(t,700,2,.07,.06)},tick:t=>puff(t,3200,9,.07,.03),clink:t=>{const f=r(2200,3400);tone(t,"sine",f,f*.995,.03,.002,.35);tone(t,"sine",f*1.5,f*1.49,.015,.002,.2)},chirp:t=>{for(let i=0,n=2+Math.random()*3|0,f=r(2400,3600);i<n;i++)tone(t+i*.13,"sine",f,f*r(1.1,1.4),.022,.02,.1)},cricket:t=>{for(let i=0;i<4;i++)tone(t+i*.055,"sine",4100,4150,.016,.01,.045)}};
 /* talking you can hear but can't make out: each voice says a few soft syllables, then stops */
 const say=(t,f,v)=>{const l=r(.09,.22),o=ac.createOscillator(),g=env(t,v,.03,l);o.type="sawtooth";o.frequency.setValueAtTime(f*r(.94,1.1),t);o.frequency.linearRampToValueAtTime(f*r(.88,1.06),t+l);[[r(380,850),1],[r(1100,2000),.45]].forEach(([c,k])=>{const b=ac.createBiquadFilter(),m=ac.createGain();b.type="bandpass";b.frequency.value=c;b.Q.value=5;m.gain.value=k;o.connect(b).connect(m).connect(g)});o.start(t);o.stop(t+l+.02);return l};
 const t0=ac.currentTime+.05,V=M.talk?Array.from({length:M.talk[0]},()=>({t:t0+r(0,1.5),n:3+Math.random()*7|0,f:r(M.talk[2],M.talk[3]),v:M.talk[1]*r(.5,1.6)})):[],N=M.n.map(([gap,s])=>({gap,s,t:t0+r(0,gap)}));
 return {bus,end:()=>{try{bed.stop()}catch(e){}},fill(to){V.forEach(v=>{while(v.t<to){v.t+=say(v.t,v.f,v.v)+r(0,.05);if(--v.n<1){v.n=3+Math.random()*9|0;v.t+=r(.3,2)}}});N.forEach(n=>{while(n.t<to){S[n.s](n.t);n.t+=n.s==="tick"?1:n.gap*r(.4,1.7)}})}}}
let ac,cur=null,kind="none",level=0,timer;
let soft=0;/* headphones on */
const vol=()=>document.hidden?0:[0,.35,1][level]*(soft?.25:1)*(window.speechSynthesis&&speechSynthesis.speaking?.25:1);
function tick(){if(!cur)return;const now=ac.currentTime;if(!document.hidden)cur.fill(now+.6);cur.bus.gain.setTargetAtTime(vol(),now,.25)}
function drop(){if(!cur)return;const c=cur;cur=null;c.bus.gain.setTargetAtTime(0,ac.currentTime,.12);setTimeout(()=>{c.end();c.bus.disconnect()},900)}
/* level: 0 off, 1 quiet, 2 loud */
function play(k,l,s){soft=s?1:0;k=KINDS[k]?k:"none";if(!l||k==="none"){level=l;kind=k;drop();clearInterval(timer);return}try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state!=="running")ac.resume();if(!cur||k!==kind){drop();cur=room(ac,ac.destination,k)}kind=k;level=l;clearInterval(timer);timer=setInterval(tick,200);tick()}catch(e){}}
document.addEventListener("visibilitychange",()=>{if(!ac)return;if(document.hidden)ac.suspend();else{ac.resume();if(cur){const k=kind;drop();kind="";play(k,level,soft)}}});
const ofPlace=(D,p)=>{const c=(D&&D.places||{})[p]||{};return c.snd||DEF[c.b||p]||"none"};
return {KINDS,play,stop:()=>play("none",0),ofPlace,of:(D,s)=>s.snd||ofPlace(D,s.at),room,get now(){return cur?kind:"none"}};
})();
