/* =====================================================================
   Teacher Dash timers: one timer engine for every page.

   A timer "preset" is a source + a style + options:
     source  "day"      follows the clock and your school day (Day wheel plan)
             "manual"   a quick timer you start, pause and add time to
             "routine"  a short list of steps, each with its own minutes
     style   wedge, ring, pie, bar, timeline, jar, battery, digital,
             words, clock, firstthen, tokens, steps, hourglass, traffic,
             race, candle, reveal, dots, pizza, flower, sunset

   Presets are made in Visuals Studio (hubs/timers/). They are saved on this
   device (td:timerPresets) and published to every device in
   settings/YOUR-GITHUB-NAME-timers.js when GitHub is connected.
   Copies of the template have no timers file, so they start with the
   starter presets.

   TDTimer.mount(el, presetOrId, {controls:true|false}) -> {set(preset), destroy()}
   ===================================================================== */
(function(){
if(window.TDTimer)return;
const me=(document.currentScript&&document.currentScript.src)||"";
const BASE=me.replace(/hubs\/shared\/timers\.js(\?.*)?$/,"");
const HOST=/^([^.]+)\.github\.io$/i.exec(location.hostname);
const NAME=HOST?HOST[1].toLowerCase():"";
const FILE="settings/"+(NAME||"my")+"-timers.js";
if(NAME&&document.readyState==="loading")document.write('<script src="'+BASE+FILE+"?v="+Math.floor(Date.now()/60000)+'" onerror="this.remove()"><\/script>');

const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const jget=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}};
const jset=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
const uid=()=>Math.random().toString(36).slice(2,9);
const pic=(p,cls)=>window.TDPics?TDPics.html(p||"⭐",cls||"tdpic"):`<span class="${cls||"tdpic"}">${esc(p||"⭐")}</span>`;
const isImg=p=>/^(https?:|data:image|\.\.?\/|\/)/i.test(p||"");
const toMin=t=>{const m=/^(\d{1,2}):(\d{2})/.exec(t||"");return m?+m[1]*60+ +m[2]:null};
const nice=sec=>{const m=Math.floor(sec/60);let h=Math.floor(m/60)%24;const ap=h>=12?"PM":"AM";h=h%12||12;return h+":"+String(m%60).padStart(2,"0")+" "+ap};
const mmss=s=>{s=Math.max(0,Math.ceil(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),r=s%60;return (h?h+":"+String(m).padStart(2,"0"):m)+":"+String(r).padStart(2,"0")};
const wordsLeft=s=>{s=Math.ceil(s);if(s<=0)return "Time's up!";if(s<60)return s+" second"+(s===1?"":"s")+" left";const m=Math.ceil(s/60);if(m<60)return m+" minute"+(m===1?"":"s")+" left";const h=Math.floor(m/60),r=m%60;return h+" hour"+(h>1?"s":"")+(r?" "+r+" min":"")+" left"};

/* ---------- styles and their options ---------- */
const STYLES={
 wedge:{n:"Red wedge",e:"🔴",fam:"Clock-style",d:"Like a Time Timer: the colored wedge shrinks as time runs out."},
 ring:{n:"Ring",e:"⭕",fam:"Clock-style",d:"A ring that empties, with the time in the middle."},
 pie:{n:"Activity wheel",e:"🎡",fam:"Clock-style",d:"Every activity or step as a slice, with a hand pointing to now."},
 clock:{n:"Real clock",e:"🕒",fam:"Numbers and clocks",d:"An analog clock with the time left shaded on its face."},
 digital:{n:"Big numbers",e:"🔢",fam:"Numbers and clocks",d:"A giant countdown, like 4:59."},
 words:{n:"Words",e:"💬",fam:"Numbers and clocks",d:"\"5 minutes left\" in big, friendly words."},
 bar:{n:"Shrinking bar",e:"▬",fam:"Bars and strips",d:"A bar that empties (or fills) as time goes by."},
 timeline:{n:"Timeline strip",e:"📏",fam:"Bars and strips",d:"Activities in a row, sized by time, with a Now line."},
 jar:{n:"Jar",e:"🫙",fam:"Bars and strips",d:"A jar that drains (or fills) as time goes by."},
 battery:{n:"Battery",e:"🔋",fam:"Bars and strips",d:"Battery bars go out one by one."},
 firstthen:{n:"First, then",e:"1️⃣",fam:"Picture steps",d:"First card with its timer, then the next card."},
 tokens:{n:"Token board",e:"⭐",fam:"Picture steps",d:"Tokens fill in (or disappear) as time passes: stars, any picture, or letters that spell a word."},
 steps:{n:"Picture steps",e:"🪜",fam:"Picture steps",d:"Each step in a row; done steps get a check."},
 hourglass:{n:"Sand timer",e:"⏳",fam:"Fun to watch",d:"Sand falls from the top to the bottom."},
 traffic:{n:"Traffic light",e:"🚦",fam:"Fun to watch",d:"Green while there's time, yellow when it's almost done, red when time's up."},
 race:{n:"Race to the finish",e:"🏁",fam:"Fun to watch",d:"A picture (car, rocket, bus) travels to the finish as time goes by."},
 candle:{n:"Candle",e:"🕯️",fam:"Fun to watch",d:"The candle melts down as time goes by."},
 flower:{n:"Growing flower",e:"🌷",fam:"Fun to watch",d:"A flower grows taller and blooms when time is up."},
 sunset:{n:"Sunset",e:"🌅",fam:"Fun to watch",d:"The sun sinks and the sky gets darker as time goes by."},
 pizza:{n:"Pizza slices",e:"🍕",fam:"Count-down pictures",d:"A slice gets eaten as each part of the time passes."},
 dots:{n:"Disappearing dots",e:"🔵",fam:"Count-down pictures",d:"Now part of Token board (Disappear).",hidden:true},
 reveal:{n:"Picture reveal",e:"🧩",fam:"Count-down pictures",d:"Squares come off a picture as time passes. The whole picture shows when time is up."}
};
/* wallpapers for behind the timer (CSS only, nothing to download). [name, emoji, css, dark?] */
const WALLS={space:["Space","🌌","radial-gradient(circle at 20% 30%,#fff 1px,transparent 2px) 0 0/60px 60px,radial-gradient(circle at 70% 80%,#ffe9a8 1.5px,transparent 2.5px) 0 0/90px 90px,linear-gradient(160deg,#0b1030,#2a1a5e)",1],
 ocean:["Ocean","🌊","linear-gradient(180deg,#bfe9ff 0%,#5cc4f0 55%,#1f7fbf 100%)",0],
 beach:["Beach","🏖️","linear-gradient(180deg,#8fd3ff 0 45%,#4fb3e6 45% 60%,#f3dca2 60%)",0],
 forest:["Forest","🌲","linear-gradient(180deg,#d9f5d0,#7cc576 70%,#3f8f4a)",0],
 clouds:["Clouds","☁️","radial-gradient(ellipse at 20% 30%,#fff 0 12%,transparent 13%),radial-gradient(ellipse at 70% 20%,#fff 0 10%,transparent 11%),radial-gradient(ellipse at 50% 78%,#fff 0 14%,transparent 15%),linear-gradient(#9fd8ff,#dff3ff)",0],
 sunset:["Sunset","🌅","linear-gradient(180deg,#ffd38a,#ff9a76 50%,#a46bb8)",0],
 rainbow:["Rainbow","🌈","linear-gradient(135deg,#ffd6d6,#ffeec2,#e0f7c8,#cdeefe,#e6d9ff)",0],
 dots:["Polka dots","🔵","radial-gradient(#ffcf3f 18%,transparent 20%) 0 0/48px 48px,radial-gradient(#ff9fb2 18%,transparent 20%) 24px 24px/48px 48px,#fff8ec",0],
 stripes:["Candy stripes","🍬","repeating-linear-gradient(45deg,#ffe3ec 0 22px,#fff 22px 44px)",0],
 grid:["Graph paper","📐","linear-gradient(#cfe3f5 1px,transparent 1px) 0 0/28px 28px,linear-gradient(90deg,#cfe3f5 1px,transparent 1px) 0 0/28px 28px,#fff",0],
 calm:["Calm","🫧","linear-gradient(160deg,#e8f6f3,#efe6f8)",0],
 chalk:["Chalkboard","🟩","radial-gradient(rgba(255,255,255,.06) 1px,transparent 1px) 0 0/6px 6px,#24453a",1],
 night:["Night","🌙","linear-gradient(160deg,#14182b,#2b2f55)",1]};
function wall(O){if(O.bg==="pic"&&O.bgPic&&/^(https?:|data:image)/.test(O.bgPic))return{css:`linear-gradient(rgba(255,255,255,.2),rgba(255,255,255,.2)),url("${String(O.bgPic).replace(/["\\\n]/g,encodeURIComponent)}") center/cover no-repeat`,dark:false};const w=WALLS[O.bg];return w?{css:w[2],dark:!!w[3]}:null}
function applyBg(el,O){const w=wall(O);el.classList.toggle("tt-dk",!!(w&&w.dark));if(w){el.dataset.bg="wall";el.style.background=w.css;el.style.color=w.dark?"#f1f4ff":"#1d1626"}else{el.dataset.bg=O.bg||"none";el.style.background="";el.style.color=""}}
const COLORS=["#e2453c","#ff8a00","#f2c200","#2bb673","#1e88e5","#5b3c88","#d81b60","#1d1626"];
const OPT_DEF={color:"#e2453c",warn:1,warnColor:"#f2c200",label:true,digits:true,next:true,chime:true,speak:false,dir:"empty",
 face:"fit",ticks:"auto",nums:true,count:"all",pics:true,names:false,hand:true,fade:true,tokens:5,token:"⭐",perStep:false,cells:5,size:1,bg:"none",controls:true,autoNext:true,
 racer:"🚗",goal:"🏁",revealPic:"🎉",tiles:12,dots:10,dot:"🔵",slices:8,
 textFont:"round",textSize:1,picSize:1,textColor:"",textCase:"none",w1:"First",w2:"Then",
 tokMode:"spread",tokMin:2,tokEmpty:"faded",reward:"",rewardText:"",tokChime:true,tokCap:true,
 tokDir:"earn",tokKind:"pic",tokWord:"BREAK",
 ftTimer:"bar",ftWhere:"card",
 textSizeTop:1,textSizeTime:1,
 ringMid:"time"};
/* which options each style uses (the Studio shows only these) */
const USES={
 wedge:["face","ticks","nums","color"],ring:["color","dir","ringMid"],pie:["count","pics","names","hand","fade"],clock:["color","nums"],
 digital:["color"],words:[],bar:["dir","color"],timeline:["count","pics","names","fade"],jar:["dir","color"],battery:["cells","color"],
 firstthen:["color","ftTimer"],tokens:["tokens","token","perStep","tokMode","tokDir","tokKind"],steps:["count","pics","names"],
 hourglass:["color"],traffic:[],race:["racer","goal","color"],candle:["color"],flower:["color"],sunset:[],
 pizza:["slices"],dots:["dots","dot"],reveal:["revealPic","tiles"]
};

/* ---------- starter presets (what a fresh copy of the template starts with) ---------- */
const STARTERS=[
 {id:"s-left",name:"Time left in this activity",emoji:"⏳",source:"day",style:"wedge",opts:{face:"fit"}},
 {id:"s-day",name:"Our day wheel",emoji:"🎡",source:"day",style:"pie",opts:{pics:true,digits:false}},
 {id:"s-next3",name:"Next 3 activities",emoji:"📏",source:"day",style:"timeline",opts:{count:"3",names:true}},
 {id:"s-ftday",name:"First, then (by the clock)",emoji:"1️⃣",source:"day",style:"firstthen",opts:{}},
 {id:"s-5",name:"5-minute timer",emoji:"🔴",source:"manual",min:5,label:"Timer",pic:"⏱️",style:"wedge",opts:{face:"60",warn:1}},
 {id:"s-work",name:"Work, then break",emoji:"✏️",source:"manual",min:10,label:"Work",pic:"✏️",then:{what:"Break",pic:"🧸"},style:"firstthen",opts:{}},
 {id:"s-clean",name:"Clean up",emoji:"🧹",source:"manual",min:3,label:"Clean up",pic:"🧹",style:"jar",opts:{color:"#1e88e5"}},
 {id:"s-stars",name:"Earn 5 stars",emoji:"⭐",source:"manual",min:10,label:"Work time",pic:"✏️",style:"tokens",opts:{tokens:5,token:"⭐"}},
 {id:"s-big",name:"Big countdown",emoji:"🔢",source:"manual",min:2,label:"Line up",pic:"🚶",style:"digital",opts:{color:"#1d1626"}},
 {id:"s-batt",name:"Battery break",emoji:"🔋",source:"manual",min:5,label:"Break",pic:"🧸",style:"battery",opts:{cells:5,color:"#2bb673"}},
 {id:"s-hands",name:"Wash hands",emoji:"🧼",source:"routine",style:"steps",steps:[{what:"Wet hands",pic:"💧",min:0.5},{what:"Soap",pic:"🧼",min:0.5},{what:"Scrub",pic:"🙌",min:0.5},{what:"Rinse",pic:"🚰",min:0.5},{what:"Dry",pic:"🧻",min:0.5}],opts:{autoNext:true,speak:true,names:true}},
 {id:"s-arrive",name:"Morning arrival",emoji:"🎒",source:"routine",style:"steps",steps:[{what:"Hang up backpack",pic:"🎒",min:2},{what:"Wash hands",pic:"🧼",min:2},{what:"Breakfast",pic:"🥣",min:10},{what:"Morning work",pic:"✏️",min:10}],opts:{autoNext:false,names:true}}
];

/* ---------- the bank: ready-made timers and routines to add in one tap ---------- */
const B=(g,name,emoji,src,o)=>Object.assign({g,name,emoji,source:src},o);
const BANK=[
 B("Transitions","2-minute warning","⏳","manual",{min:2,label:"2 more minutes",pic:"⏳",style:"traffic",opts:{warn:1}}),
 B("Transitions","Line up","🚶","manual",{min:1,label:"Line up",pic:"🚶",style:"race",opts:{racer:"🚶",goal:"🚪"}}),
 B("Transitions","Clean up race","🧹","manual",{min:3,label:"Clean up",pic:"🧹",style:"race",opts:{racer:"🏎️",goal:"🏁",color:"#1e88e5"}}),
 B("Transitions","Pack up","🎒","manual",{min:5,label:"Pack up",pic:"🎒",style:"hourglass",opts:{color:"#f2b33d"}}),
 B("Transitions","Rocket to recess","🚀","manual",{min:5,label:"Get ready for recess",pic:"🚀",style:"race",opts:{racer:"🚀",goal:"🌙",color:"#5b3c88"},then:{what:"Recess",pic:"🛝"}}),
 B("Transitions","Time left in this activity","🕒","day",{style:"traffic",opts:{warn:2}}),
 B("Work and breaks","Work 10, break 5","✏️","routine",{style:"firstthen",steps:[{what:"Work",pic:"✏️",min:10},{what:"Break",pic:"🧸",min:5}],opts:{autoNext:true,chime:true}}),
 B("Work and breaks","Work 5, break 2","✏️","routine",{style:"firstthen",steps:[{what:"Work",pic:"✏️",min:5},{what:"Break",pic:"🧸",min:2}],opts:{autoNext:true}}),
 B("Work and breaks","Work for a treat","🍕","manual",{min:10,label:"Work time",pic:"✏️",style:"pizza",opts:{slices:8},then:{what:"Treat",pic:"🍪"}}),
 B("Work and breaks","Picture reveal reward","🧩","manual",{min:10,label:"Work time",pic:"✏️",style:"reveal",opts:{revealPic:"🎉",tiles:12}}),
 B("Work and breaks","Earn 3 stars","⭐","manual",{min:6,label:"Work time",pic:"✏️",style:"tokens",opts:{tokens:3,token:"⭐"}}),
 B("Work and breaks","Brain break","🧠","manual",{min:3,label:"Brain break",pic:"🤸",style:"battery",opts:{cells:5,color:"#2bb673"}}),
 B("Work and breaks","Independent work","📝","manual",{min:15,label:"Independent work",pic:"📝",style:"wedge",opts:{face:"60"}}),
 B("Calm down","Calm corner","🧘","manual",{min:5,label:"Calm corner",pic:"🧘",style:"sunset",opts:{chime:true}}),
 B("Calm down","Candle breathing","🕯️","manual",{min:2,label:"Smell the flower, blow the candle",pic:"🕯️",style:"candle",opts:{color:"#b9a6e0"}}),
 B("Calm down","Grow calm","🌷","manual",{min:3,label:"Calm body",pic:"🌷",style:"flower",opts:{color:"#d81b60"}}),
 B("Calm down","Calm-down steps","🌈","routine",{style:"steps",steps:[{what:"Stop",pic:"✋",min:.25},{what:"Belly breaths",pic:"🌬️",min:1},{what:"Squeeze and let go",pic:"✊",min:1},{what:"Pick a calm tool",pic:"🧸",min:2},{what:"Ready to learn",pic:"😊",min:.5}],opts:{autoNext:true,speak:true,names:true}}),
 B("Calm down","Quiet time","🤫","manual",{min:10,label:"Quiet time",pic:"🤫",style:"tokens",opts:{tokens:10,token:"🌙",tokDir:"remove",tokEmpty:"outline"}}),
 B("Routines","Bathroom","🚽","routine",{style:"steps",steps:[{what:"Pants down",pic:"👖",min:.5},{what:"Potty",pic:"🚽",min:2},{what:"Wipe",pic:"🧻",min:.5},{what:"Flush",pic:"💦",min:.25},{what:"Pants up",pic:"👖",min:.5},{what:"Wash hands",pic:"🧼",min:1}],opts:{autoNext:false,names:true}}),
 B("Routines","Lunch","🍽️","routine",{style:"steps",steps:[{what:"Wash hands",pic:"🧼",min:2},{what:"Get lunch",pic:"🥪",min:3},{what:"Eat",pic:"🍽️",min:15},{what:"Throw away trash",pic:"🗑️",min:2},{what:"Line up",pic:"🚶",min:2}],opts:{autoNext:false,names:true}}),
 B("Routines","Pack up and go home","🏠","routine",{style:"steps",steps:[{what:"Clean desk",pic:"🧹",min:2},{what:"Folder in backpack",pic:"📁",min:1},{what:"Coat on",pic:"🧥",min:2},{what:"Backpack on",pic:"🎒",min:1},{what:"Line up",pic:"🚶",min:1}],opts:{autoNext:false,names:true}}),
 B("Routines","Snack","🍎","routine",{style:"steps",steps:[{what:"Wash hands",pic:"🧼",min:1},{what:"Eat snack",pic:"🍎",min:8},{what:"Clean up",pic:"🧹",min:1}],opts:{autoNext:true,names:true}}),
 B("Routines","Brush teeth","🪥","routine",{style:"steps",steps:[{what:"Toothpaste",pic:"🪥",min:.25},{what:"Top teeth",pic:"😁",min:.75},{what:"Bottom teeth",pic:"😬",min:.75},{what:"Spit and rinse",pic:"🚰",min:.25}],opts:{autoNext:true,speak:true,names:true}}),
 B("Routines","Get dressed for outside","🧥","routine",{style:"steps",steps:[{what:"Coat",pic:"🧥",min:1},{what:"Zip",pic:"🤐",min:.5},{what:"Hat",pic:"🧢",min:.5},{what:"Gloves",pic:"🧤",min:1},{what:"Boots",pic:"🥾",min:2}],opts:{autoNext:false,names:true}}),
 B("Routines","Morning arrival","🎒","routine",{style:"steps",steps:[{what:"Hang up backpack",pic:"🎒",min:2},{what:"Wash hands",pic:"🧼",min:2},{what:"Breakfast",pic:"🥣",min:10},{what:"Morning work",pic:"✏️",min:10}],opts:{autoNext:false,names:true}}),
 B("Centers and groups","3 centers","🧩","routine",{style:"timeline",steps:[{what:"Center 1",pic:"1️⃣",min:12},{what:"Center 2",pic:"2️⃣",min:12},{what:"Center 3",pic:"3️⃣",min:12}],opts:{autoNext:true,chime:true,names:true}}),
 B("Centers and groups","4 centers with clean-up","🔄","routine",{style:"timeline",steps:[{what:"Reading",pic:"📖",min:10},{what:"Clean up",pic:"🧹",min:1},{what:"Math",pic:"🔢",min:10},{what:"Clean up",pic:"🧹",min:1},{what:"Writing",pic:"✏️",min:10},{what:"Clean up",pic:"🧹",min:1},{what:"Play",pic:"🧸",min:10}],opts:{autoNext:true,chime:true,names:true}}),
 B("Centers and groups","Small group","👥","manual",{min:15,label:"Small group",pic:"👥",style:"ring"}),
 B("Centers and groups","Turn taking (1 minute each)","🔁","routine",{style:"firstthen",steps:[{what:"My turn",pic:"🙋",min:1},{what:"Your turn",pic:"👉",min:1},{what:"My turn",pic:"🙋",min:1},{what:"Your turn",pic:"👉",min:1}],opts:{autoNext:true,chime:true}}),
 B("Class games and fun","Freeze dance","💃","manual",{min:3,label:"Freeze dance",pic:"💃",style:"tokens",opts:{tokens:12,token:"🎵",tokDir:"remove",tokEmpty:"outline"}}),
 B("Class games and fun","Read aloud","📖","manual",{min:15,label:"Read aloud",pic:"📖",style:"sunset"}),
 B("Class games and fun","Mystery picture","🎁","manual",{min:5,label:"Mystery picture",pic:"🎁",style:"reveal",opts:{revealPic:"🦄",tiles:16}}),
 B("Class games and fun","Big countdown","🔢","manual",{min:1,label:"Countdown",pic:"🔢",style:"digital",opts:{color:"#1d1626"}})
];
/* makes a timer from a bank item */
function fromBank(b){const p=JSON.parse(JSON.stringify(b));delete p.g;p.id=uid();p.opts=p.opts||{};return p}
function presets(){const l=jget("td:timerPresets",null);if(Array.isArray(l))return l;if(Array.isArray(window.TD_TIMERS))return JSON.parse(JSON.stringify(window.TD_TIMERS));return JSON.parse(JSON.stringify(STARTERS))}
function savePresets(l){const ok=jset("td:timerPresets",l);publishSoon();return ok}
function find(id){return presets().find(p=>p.id===id)||null}
const opts=P=>Object.assign({},OPT_DEF,(P&&P.opts)||{});

/* ---------- the day plan, in seconds since midnight ---------- */
function dayPlan(){
 if(window.TDDay&&TDDay.laid){const d=TDDay.laid();return{S:d.S*60,E:d.E*60,segs:d.L.map(x=>({what:x.what,pic:x.pic,a:x.a*60,b:x.b*60}))}}
 const c=Object.assign({},window.TEACHER_DASH||{},jget("td:cfg",{}));const S=(c.schedule||[]).map(x=>({what:x.what,pic:x.pic,a:toMin(x.start)*60,b:toMin(x.end)*60})).filter(x=>x.a>=0&&x.b>x.a).sort((x,y)=>x.a-y.a);
 return{S:S.length?S[0].a:28800,E:S.length?S[S.length-1].b:52200,segs:S}}
const nowSec=()=>{const d=new Date();return d.getHours()*3600+d.getMinutes()*60+d.getSeconds()+d.getMilliseconds()/1000};

/* ---------- a running timer: works the same for manual and routine ---------- */
function steps(P){if(P.source==="routine")return (P.steps||[]).filter(s=>+s.min>0).map(s=>({what:s.what||"",pic:s.pic||"",sec:Math.round(+s.min*60)}));
 return[{what:P.label||P.name||"Timer",pic:P.pic||"⏱️",sec:Math.round((+P.min||5)*60)}]}
function newRun(){return{idx:0,acc:0,at:0}}
const running=r=>!!r.at;
function stepElapsed(r){return r.acc+(r.at?(Date.now()-r.at)/1000:0)}
/* move on through finished steps (when Auto next is on) */
function settle(P,r,O,onEnd){const S=steps(P);let moved=false;
 while(r.idx<S.length){const e=stepElapsed(r);if(e<S[r.idx].sec)break;
  if(!O.autoNext&&P.source==="routine"&&r.idx<S.length-1){if(!r.held){r.held=true;onEnd&&onEnd(S[r.idx],S[r.idx+1])}break}
  const over=e-S[r.idx].sec;const was=S[r.idx];r.idx++;r.acc=over;if(r.at)r.at=Date.now();r.held=false;moved=true;onEnd&&onEnd(was,S[r.idx]);
  if(r.idx>=S.length){r.at=0;r.acc=0;break}}
 return moved}

/* ---------- the model every style draws from ---------- */
function model(P,r){
 if(P.source==="day"){const D=dayPlan(),t=nowSec();const segs=D.segs;let i=segs.findIndex(x=>t>=x.a&&t<x.b);const nx=segs.find(x=>x.a>t)||null;
  const before=t<D.S,after=segs.length?t>=segs[segs.length-1].b:true;
  const cur=i>=0?segs[i]:null;
  return{kind:"day",segs,S:D.S,E:D.E,t,idx:i>=0?i:(nx?segs.indexOf(nx):segs.length),cur,next:i>=0?segs[i+1]||null:nx,left:cur?cur.b-t:0,total:cur?cur.b-cur.a:1,before,after,run:true,empty:!segs.length}}
 const S=steps(P);let a=0;const segs=S.map(s=>{const o={what:s.what,pic:s.pic,a,b:a+s.sec};a=o.b;return o});
 const i=Math.min(r.idx,segs.length);const cur=segs[i]||null;const e=cur?Math.min(stepElapsed(r),cur.b-cur.a):0;const t=cur?cur.a+e:a;
 const then=P.source==="manual"&&P.then&&(P.then.what||P.then.pic)?{what:P.then.what,pic:P.then.pic,a:a,b:a}:null;
 return{kind:P.source,segs,S:0,E:a,t,idx:i,cur,next:cur?(segs[i+1]||then):null,left:cur?(cur.b-cur.a)-e:0,total:cur?cur.b-cur.a:1,before:!running(r)&&i===0&&r.acc===0,after:i>=segs.length,run:running(r),held:!!r.held,empty:!segs.length}}

/* ---------- drawing ---------- */
function colorNow(M,O){return M.cur&&O.warn>0&&M.left<=O.warn*60&&M.left>0?O.warnColor:O.color}
const frac=M=>M.cur?Math.max(0,Math.min(1,M.left/M.total)):0;
function polar(cx,cy,r,a){return[cx+r*Math.sin(a),cy-r*Math.cos(a)]}
function arcPath(cx,cy,r,a0,a1){if(a1-a0>=Math.PI*2-1e-4)return `M${cx} ${cy-r} A${r} ${r} 0 1 1 ${cx-0.01} ${cy-r} Z`;const[x0,y0]=polar(cx,cy,r,a0),[x1,y1]=polar(cx,cy,r,a1);return `M${cx} ${cy} L${x0.toFixed(2)} ${y0.toFixed(2)} A${r} ${r} 0 ${a1-a0>Math.PI?1:0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)} Z`}
/* the window of activities a style shows ("all", or N starting with now) */
function windowSegs(M,O){if(O.count==="all"||!M.segs.length)return M.segs.map((x,i)=>({...x,i}));const n=Math.max(1,+O.count||3);let i=M.cur?M.idx:(M.next?M.segs.indexOf(M.next):M.after?M.segs.length-n:0);i=Math.max(0,Math.min(i,M.segs.length-n));return M.segs.slice(i,i+n).map((x,k)=>({...x,i:i+k}))}
const PAL=["#5b8def","#f4a340","#46b07a","#e2607a","#9b6fd1","#3bb8c4","#e6c229","#7d8b99","#ef7d4f","#58a55c"];

const DRAW={
 wedge(M,O){const R=90,sixty=O.face==="60";const span=sixty?3600:M.total;const f=M.cur?Math.max(0,Math.min(1,M.left/span)):0;const c=colorNow(M,O);
  let ticks="",nums="";const tk=O.ticks==="none"?0:(sixty?60:Math.min(60,Math.max(4,Math.round(M.total/60))));
  for(let k=0;k<tk;k++){const a=k/tk*Math.PI*2,big=sixty?k%5===0:true;const[x1,y1]=polar(100,100,R,a),[x2,y2]=polar(100,100,R-(big?9:4),a);ticks+=`<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}" stroke="#333" stroke-width="${big?2:1}"/>`}
  if(O.nums&&sixty)for(let k=0;k<12;k++){const[x,y]=polar(100,100,R+11,-k/12*Math.PI*2);nums+=`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="11" font-weight="800" text-anchor="middle" dominant-baseline="central" fill="currentColor">${k*5}</text>`}
  /* the wedge runs counterclockwise from 12, like a Time Timer */
  const wedge=f<=0?"":f>=0.999?`<circle cx="100" cy="100" r="${R}" fill="${c}"/>`:(()=>{const a=-f*Math.PI*2;const[x,y]=polar(100,100,R,a);return `<path d="M100 100 L100 ${100-R} A${R} ${R} 0 ${f>.5?1:0} 0 ${x.toFixed(2)} ${y.toFixed(2)} Z" fill="${c}"/>`})();
  return svgBox(`<circle cx="100" cy="100" r="${R+3}" fill="#fff" stroke="#333" stroke-width="2"/>${wedge}${ticks}${nums}<circle cx="100" cy="100" r="8" fill="#333"/>`,O.nums&&sixty?22:6)},
 ring(M,O){const mid=O.ringMid||"time";
  if(mid!=="time")return ringAround(M,O,M.cur?pic(M.cur.pic):M.after?pic("🎉"):"",mid==="both"?(M.cur?mmss(M.left):""):"","big");
  const R=80,f=frac(M),c=colorNow(M,O),C=2*Math.PI*R,shown=O.dir==="fill"?1-f:f;
  return `<div class="tt-ringwrap">${svgBox(`<circle cx="100" cy="100" r="${R}" fill="none" stroke="rgba(127,127,127,.22)" stroke-width="20"/><circle cx="100" cy="100" r="${R}" fill="none" stroke="${c}" stroke-width="20" stroke-linecap="round" stroke-dasharray="${C.toFixed(2)}" stroke-dashoffset="${(C*(1-shown)).toFixed(2)}" transform="rotate(-90 100 100)"/>`,6)}<div class="tt-ringmid">${M.cur?`<b>${mmss(M.left)}</b>`:""}</div></div>`},
 pie(M,O){const W=windowSegs(M,O);if(!W.length)return empty("No activities yet.");const S=W[0].a,E=W[W.length-1].b,span=E-S||1,R=94;const ang=s=>(s-S)/span*Math.PI*2;
  let svg=W.map(x=>`<path d="${arcPath(100,100,R,ang(x.a),ang(x.b))}" fill="${PAL[x.i%PAL.length]}" stroke="#fff" stroke-width="1.5" opacity="${O.fade&&M.t>=x.b?.35:1}"/>`).join("");
  if(O.hand&&M.t>=S&&M.t<=E){const[x,y]=polar(100,100,R+4,ang(M.t));svg+=`<line x1="100" y1="100" x2="${x.toFixed(2)}" y2="${y.toFixed(2)}" stroke="#222" stroke-width="3" stroke-linecap="round"/><circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="4" fill="#222"/>`}
  const lbl=(O.pics||O.names)?W.map(x=>{const fr=(x.b-x.a)/span,[px,py]=polar(100,100,R*.66,ang((x.a+x.b)/2));const s=Math.max(7,Math.min(W.length<=4?24:16,fr*120));return `<span class="tt-pl" style="left:${((px+6)/212*100).toFixed(2)}%;top:${((py+6)/212*100).toFixed(2)}%;--s:${s.toFixed(1)};opacity:${O.fade&&M.t>=x.b?.45:1}">${O.pics?pic(x.pic):""}${O.names?`<em>${esc(x.what)}</em>`:""}</span>`}).join(""):"";
  return `<div class="tt-piewrap">${svgBox(`<circle cx="100" cy="100" r="${R+2}" fill="#fff"/>${svg}`,6)}<div class="tt-pielbl">${lbl}</div></div>`},
 clock(M,O){const R=90,d=new Date(),c=colorNow(M,O);const mA=(d.getMinutes()+d.getSeconds()/60)/60*Math.PI*2,hA=((d.getHours()%12)+d.getMinutes()/60)/12*Math.PI*2;
  let shade="";if(M.cur&&M.left>0){const l=Math.min(M.left,3600);shade=`<path d="${arcPath(100,100,R-4,mA,mA+l/3600*Math.PI*2)}" fill="${c}" opacity=".55"/>`}
  let t="";for(let k=0;k<60;k++){const a=k/60*Math.PI*2,big=k%5===0;const[x1,y1]=polar(100,100,R,a),[x2,y2]=polar(100,100,R-(big?8:3),a);t+=`<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}" stroke="#333" stroke-width="${big?2:.8}"/>`}
  if(O.nums)for(let k=1;k<=12;k++){const[x,y]=polar(100,100,R-18,k/12*Math.PI*2);t+=`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="14" font-weight="800" text-anchor="middle" dominant-baseline="central" fill="#1d1626">${k}</text>`}
  const[hx,hy]=polar(100,100,R*.5,hA),[mx,my]=polar(100,100,R*.78,mA);
  return svgBox(`<circle cx="100" cy="100" r="${R+3}" fill="#fff" stroke="#333" stroke-width="3"/>${shade}${t}<line x1="100" y1="100" x2="${hx.toFixed(2)}" y2="${hy.toFixed(2)}" stroke="#1d1626" stroke-width="6" stroke-linecap="round"/><line x1="100" y1="100" x2="${mx.toFixed(2)}" y2="${my.toFixed(2)}" stroke="#1d1626" stroke-width="4" stroke-linecap="round"/><circle cx="100" cy="100" r="6" fill="#1d1626"/>`,6)},
 digital(M,O){return `<div class="tt-digital" style="color:${colorNow(M,O)}">${M.cur?mmss(M.left):"0:00"}</div>`},
 words(M,O){const l=M.cur?M.left:0;return `<div class="tt-words" style="color:${colorNow(M,O)}">${l>0&&l<=30?"Almost done!":esc(wordsLeft(l))}</div>`},
 bar(M,O){const f=frac(M),w=O.dir==="fill"?1-f:f;return `<div class="tt-bar"><i style="width:${(w*100).toFixed(2)}%;background:${colorNow(M,O)}"></i></div>`},
 timeline(M,O){const W=windowSegs(M,O);if(!W.length)return empty("No activities yet.");const S=W[0].a,E=W[W.length-1].b,span=E-S||1;
  const pos=M.t>=S&&M.t<=E?(M.t-S)/span*100:null;
  return `<div class="tt-tl">${W.map(x=>`<div class="tt-tlb ${M.cur===M.segs[x.i]?"on":""}" data-ed="${x.i}" style="flex:${x.b-x.a} 0 0;--c:${PAL[x.i%PAL.length]};opacity:${O.fade&&M.t>=x.b?.45:1}">${O.pics?pic(x.pic):""}${O.names?`<span>${esc(x.what)}</span>`:""}</div>`).join("")}${pos!=null?`<i class="tt-now" style="left:${pos.toFixed(2)}%"></i>`:""}</div>`},
 jar(M,O){const f=frac(M),lvl=O.dir==="fill"?1-f:f,c=colorNow(M,O);const top=30,bot=190,h=(bot-top)*lvl;
  return svgBox(`<defs><clipPath id="jarc"><path d="M55 30 h90 v12 q12 6 12 22 v112 q0 14 -14 14 h-86 q-14 0 -14 -14 v-112 q0 -16 12 -22z"/></clipPath></defs><g clip-path="url(#jarc)"><rect x="30" y="0" width="140" height="200" fill="#fff"/><rect x="30" y="${(bot-h).toFixed(1)}" width="140" height="${h.toFixed(1)}" fill="${c}" opacity=".85"/><path d="M30 ${(bot-h).toFixed(1)} q20 -6 35 0 t35 0 t35 0 t35 0" fill="none" stroke="#fff" stroke-width="2" opacity=".6"/></g><path d="M55 30 h90 v12 q12 6 12 22 v112 q0 14 -14 14 h-86 q-14 0 -14 -14 v-112 q0 -16 12 -22z" fill="none" stroke="#333" stroke-width="4"/><rect x="50" y="18" width="100" height="14" rx="4" fill="#8a6d4b"/>`,4)},
 battery(M,O){const n=Math.max(2,Math.min(10,+O.cells||5)),on=M.cur?Math.ceil(frac(M)*n):0,c=on<=1&&M.cur?O.warnColor:O.color;
  return `<div class="tt-batt"><div class="tt-bcase">${Array.from({length:n},(_,k)=>`<i style="background:${n-k<=on?c:"transparent"}"></i>`).join("")}</div><span class="tt-bcap"></span></div>`},
 firstthen(M,O){if(!M.cur&&!M.next)return empty(M.after?"All done!":"Nothing yet.");const f=frac(M);
  /* the timer that goes with the First card: a bar, or a small version of another look */
  const k=O.ftTimer||"bar",under=O.ftWhere==="below";
  const tm=!M.cur||k==="none"||k==="ringpic"?"":k==="bar"?`<span class="tt-mini"><i style="width:${(f*100).toFixed(1)}%;background:${colorNow(M,O)}"></i></span>`
   :`<div class="tt-ftt ${under?"big":""} tt-s-${k}">${(DRAW[k]||DRAW.wedge)(M,Object.assign({},O,{label:false}))}</div>`;
  const body=`<div class="tt-ft ${under?"under":""}"><div class="tt-c on" data-ed="${M.idx}"><small>${esc(O.w1||"First")}</small>${M.cur?(k==="ringpic"&&M.cur?ringAround(M,O,pic(M.cur.pic),"","card"):pic(M.cur.pic))+`<b>${esc(M.cur.what)}</b>${under&&k!=="bar"?"":tm}`:`<b>Not yet</b>`}</div><div class="tt-arr">➜</div><div class="tt-c" data-ed="${M.next?M.idx+1:""}"><small>${esc(O.w2||"Then")}</small>${M.next?pic(M.next.pic)+`<b>${esc(M.next.what)}</b>`:`${pic("🎉")}<b>All done!</b>`}</div></div>`;
  return under&&k!=="bar"&&tm?`<div class="tt-ftwrap">${body}${tm}</div>`:body},
 tokens(M,O){let n,lit,per=false;const word=O.tokKind==="word"?String(O.tokWord||"").replace(/\s+/g,"").slice(0,30):"";
  if(O.perStep&&M.segs.length>1){n=M.segs.length;lit=Math.min(n,M.idx);per=true}else{n=word?Math.max(1,word.length):Math.max(1,Math.min(30,+O.tokens||5));lit=M.after?n:(M.cur?Math.floor((1-frac(M))*n+1e-6):0)}
  const rm=O.tokDir==="remove",full=lit>=n,rw=O.reward||O.rewardText,tot=n+(rw?1:0),rows=Math.ceil(tot/8),cols=Math.ceil(tot/rows);
  const every=per?"":(()=>{const sec=M.total/n;return sec>=60?`${Math.round(sec/6)/10} min`:`${Math.round(sec)} sec`})();
  const face=k=>word?`<i class="tk-l">${esc(word[k]||"")}</i>`:pic(O.token||"⭐");
  /* earn: fill in from the left. remove: all there at the start, go away from the right */
  const box=k=>{const on=rm?k<n-lit:k<lit;return `<span class="${on?"on":""} tk-${O.tokEmpty||"faded"}">${on||O.tokEmpty==="faded"?face(k):O.tokEmpty==="number"?`<em>${k+1}</em>`:""}</span>`};
  const cap=full?(rw?`🎉 ${rm?"Time for":"You earned"} ${esc(O.rewardText||"it")}!`:rm?"⏰ All gone. Time's up!":"🎉 All tokens earned!"):rm?`${n-lit} left${every?` · 1 goes every ${every}`:""}`:`${lit} of ${n} earned${every?` · 1 every ${every}`:""}`;
  return `<div class="tt-tokw" data-lit="${lit}"><div class="tt-tok" style="--n:${cols};--r:${rows}">${Array.from({length:n},(_,k)=>box(k)).join("")}${rw?`<span class="tt-rw ${full?"on":""}">${O.reward?pic(O.reward):""}${O.rewardText&&(cols<=6||!O.reward)?`<b>${esc(O.rewardText)}</b>`:""}</span>`:""}</div>
   ${O.tokCap!==false?`<div class="tt-tokcap">${cap}</div>`:""}</div>`},
 dots(M,O){return DRAW.tokens(M,Object.assign({},O,{tokDir:"remove",tokens:O.dots,token:O.dot,tokKind:"pic",tokEmpty:"outline"}))},
 steps(M,O){const W=windowSegs(M,O);if(!W.length)return empty("No steps yet.");
  return `<div class="tt-steps">${W.map(x=>{const done=M.t>=x.b||M.idx>x.i,on=M.idx===x.i;return `<div class="tt-st ${on?"on":""} ${done?"done":""}" data-ed="${x.i}">${O.pics?pic(x.pic):""}${O.names?`<b>${esc(x.what)}</b>`:""}${on?`<span class="tt-mini"><i style="width:${(frac(M)*100).toFixed(1)}%;background:${colorNow(M,O)}"></i></span>`:""}${done?`<span class="tt-ck">✓</span>`:""}</div>`}).join("")}</div>`},

 hourglass(M,O){const f=frac(M),c=O.color,run=M.cur&&M.run!==false&&f>0&&f<1;
  const top=f,bot=1-f;const tH=70*top,bH=70*bot;
  return svgBox(`<defs><clipPath id="hgT"><path d="M52 22 H148 Q148 70 104 98 H96 Q52 70 52 22Z"/></clipPath><clipPath id="hgB"><path d="M96 102 H104 Q148 130 148 178 H52 Q52 130 96 102Z"/></clipPath></defs>
   <rect x="40" y="8" width="120" height="14" rx="5" fill="#8a6d4b"/><rect x="40" y="178" width="120" height="14" rx="5" fill="#8a6d4b"/>
   <g clip-path="url(#hgT)"><rect x="40" y="${(98-tH).toFixed(1)}" width="120" height="${tH.toFixed(1)}" fill="${c}"/></g>
   <g clip-path="url(#hgB)"><path d="M40 178 L40 ${(178-bH).toFixed(1)} Q100 ${(178-bH-14*Math.min(1,bot*3)).toFixed(1)} 160 ${(178-bH).toFixed(1)} L160 178Z" fill="${c}"/></g>
   ${run?`<line x1="100" y1="96" x2="100" y2="${(176-bH).toFixed(1)}" stroke="${c}" stroke-width="3" stroke-dasharray="4 4"><animate attributeName="stroke-dashoffset" from="0" to="-16" dur=".6s" repeatCount="indefinite"/></line>`:""}
   <path d="M52 22 H148 Q148 70 104 98 H96 Q52 70 52 22Z M96 102 H104 Q148 130 148 178 H52 Q52 130 96 102Z" fill="none" stroke="#333" stroke-width="4"/>`,4)},
 traffic(M,O){const l=M.cur?M.left:0,warn=O.warn>0?O.warn*60:M.total*.2;const k=!M.cur||l<=0?"r":l<=warn?"y":"g";
  const L=(id,col,y)=>`<circle cx="100" cy="${y}" r="26" fill="${k===id?col:"#3a3a3a"}" ${k===id?`style="filter:drop-shadow(0 0 10px ${col})"`:""}/>`;
  return `<div class="tt-traffic">${svgBox(`<rect x="62" y="6" width="76" height="188" rx="22" fill="#1d1626"/>${L("r","#e2453c",42)}${L("y","#f2c200",100)}${L("g","#2bb673",158)}`,4)}<b class="tt-tw">${k==="g"?"Keep going":k==="y"?"Almost done":"Stop. Time's up!"}</b></div>`},
 race(M,O){const p=1-frac(M);return `<div class="tt-race"><div class="tt-track"><i style="width:${(p*100).toFixed(2)}%;background:${O.color}"></i><span class="tt-racer" style="left:${(p*100).toFixed(2)}%">${pic(O.racer||"🚗")}</span></div><span class="tt-goal">${pic(O.goal||"🏁")}</span></div>`},
 candle(M,O){const f=frac(M),h=20+130*f,y=180-h,lit=M.cur&&f>0;
  return svgBox(`<ellipse cx="100" cy="184" rx="62" ry="10" fill="#c9b79c"/>
   <rect x="72" y="${y.toFixed(1)}" width="56" height="${h.toFixed(1)}" rx="8" fill="${O.color}"/><rect x="80" y="${(y+6).toFixed(1)}" width="10" height="${Math.max(0,h-14).toFixed(1)}" rx="5" fill="#fff" opacity=".35"/>
   <path d="M100 ${(y-2).toFixed(1)} v-10" stroke="#333" stroke-width="3"/>
   ${lit?`<path d="M100 ${(y-46).toFixed(1)} Q116 ${(y-24).toFixed(1)} 100 ${(y-10).toFixed(1)} Q84 ${(y-24).toFixed(1)} 100 ${(y-46).toFixed(1)}Z" fill="#ffb300"><animateTransform attributeName="transform" type="scale" values="1 1;1.04 .94;1 1" dur=".8s" repeatCount="indefinite" additive="sum"/></path><path d="M100 ${(y-34).toFixed(1)} Q107 ${(y-22).toFixed(1)} 100 ${(y-13).toFixed(1)} Q93 ${(y-22).toFixed(1)} 100 ${(y-34).toFixed(1)}Z" fill="#fff3b0"/>`:`<path d="M100 ${(y-14).toFixed(1)} q6 -10 0 -18 q-6 -8 0 -16" fill="none" stroke="#999" stroke-width="2"/>`}`,4)},
 flower(M,O){const g=1-frac(M),h=20+120*g,top=182-h,bloom=M.after||(M.cur&&g>=.999),bud=8+10*g;
  const petals=bloom?[0,1,2,3,4,5].map(k=>{const[x,y]=polar(100,top,20,k/6*Math.PI*2);return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="14" fill="${O.color}"/>`}).join("")+`<circle cx="100" cy="${top.toFixed(1)}" r="12" fill="#ffcf3f"/>`:`<ellipse cx="100" cy="${(top-bud/2).toFixed(1)}" rx="${(bud*.6).toFixed(1)}" ry="${bud.toFixed(1)}" fill="${O.color}"/>`;
  const lv=h>50?`<path d="M100 ${(182-h*.45).toFixed(1)} q-26 -6 -32 -24 q24 0 32 20" fill="#2bb673"/>`:"";const lv2=h>90?`<path d="M100 ${(182-h*.7).toFixed(1)} q26 -6 32 -24 q-24 0 -32 20" fill="#2bb673"/>`:"";
  return svgBox(`<path d="M58 182 h84 l-10 16 h-64z" fill="#c8693c"/><rect x="54" y="172" width="92" height="12" rx="4" fill="#a4532c"/><path d="M100 182 V${top.toFixed(1)}" stroke="#2b8a4f" stroke-width="6" stroke-linecap="round"/>${lv}${lv2}${petals}`,4)},
 sunset(M,O){const g=1-frac(M),sy=40+130*g;const sky=["#8fd3ff","#ffd08a","#ff8a5c","#5b3c88","#1d1d3a"];const i=Math.min(3,Math.floor(g*4)),t=g*4-i;
  const mix=(a,b,t)=>{const p=h=>[1,3,5].map(k=>parseInt(h.slice(k,k+2),16));const A=p(a),B=p(b);return "#"+A.map((v,k)=>Math.round(v+(B[k]-v)*t).toString(16).padStart(2,"0")).join("")};
  const col=mix(sky[i],sky[i+1],t);
  return svgBox(`<defs><clipPath id="ssC"><rect x="0" y="0" width="200" height="200" rx="24"/></clipPath></defs><g clip-path="url(#ssC)"><rect width="200" height="200" fill="${col}"/>
   <circle cx="100" cy="${sy.toFixed(1)}" r="30" fill="${g<.6?"#ffcf3f":"#ff7a3d"}"/>
   ${g>.7?[[30,30],[160,40],[120,22],[60,58]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2" fill="#fff" opacity="${((g-.7)/.3).toFixed(2)}"/>`).join(""):""}
   <path d="M0 150 Q50 136 100 150 T200 148 V200 H0Z" fill="#2b8a4f"/><path d="M0 170 Q60 156 120 172 T200 166 V200 H0Z" fill="#1f6e3d"/></g>`,4)},
 pizza(M,O){const n=Math.max(2,Math.min(16,+O.slices||8)),left=M.after?0:M.cur?Math.ceil(frac(M)*n-1e-9):n,R=86;
  let sl="";for(let k=0;k<n;k++){const a0=k/n*Math.PI*2,a1=(k+1)/n*Math.PI*2;if(k<left){sl+=`<path d="${arcPath(100,100,R,a0,a1)}" fill="#f2b33d" stroke="#c97b20" stroke-width="2"/>`;
    const[px,py]=polar(100,100,R*.6,(a0+a1)/2);sl+=`<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${Math.max(4,30/n+3).toFixed(1)}" fill="#c0392b"/>`}
   else sl+=`<path d="${arcPath(100,100,R,a0,a1)}" fill="none" stroke="#d8cfe6" stroke-width="1.5" stroke-dasharray="3 3"/>`}
  return svgBox(`<circle cx="100" cy="100" r="${R+8}" fill="#fff" stroke="#d8cfe6" stroke-width="3"/>${sl}`,4)},
 reveal(M,O){const n=Math.max(4,Math.min(36,+O.tiles||12)),off=M.after?n:M.cur?Math.floor((1-frac(M))*n+1e-9):0,cols=n<=6?3:n<=12?4:n<=20?5:6,rows=Math.ceil(n/cols);
  /* a fixed shuffled order so squares come off in a scattered way */
  const ord=Array.from({length:cols*rows},(_,k)=>k).sort((a,b)=>((a*37+11)%97)-((b*37+11)%97));const gone=new Set(ord.slice(0,off));
  return `<div class="tt-reveal"><div class="tt-rpic">${pic(O.revealPic||"🎉")}</div><div class="tt-rgrid" style="grid-template-columns:repeat(${cols},1fr);grid-template-rows:repeat(${rows},1fr)">${Array.from({length:cols*rows},(_,k)=>`<i class="${gone.has(k)?"off":""}" style="--h:${(k*47)%360}"></i>`).join("")}</div></div>`}
};
/* a ring timer drawn around a picture */
function ringAround(M,O,picHtml,time,size){const R=88,f=frac(M),c=colorNow(M,O),C=2*Math.PI*R,shown=O.dir==="fill"?1-f:f;
 return `<div class="tt-rp ${size||""}">${svgBox(`<circle cx="100" cy="100" r="${R}" fill="#fff" stroke="rgba(127,127,127,.22)" stroke-width="14"/><circle cx="100" cy="100" r="${R}" fill="none" stroke="${c}" stroke-width="14" stroke-linecap="round" stroke-dasharray="${C.toFixed(2)}" stroke-dashoffset="${(C*(1-shown)).toFixed(2)}" transform="rotate(-90 100 100)"/>`,4)}<div class="tt-rpin">${picHtml}${time?`<b class="tt-rpt">${time}</b>`:""}</div></div>`}
function svgBox(inner,pad){return `<svg class="tt-svg" viewBox="${-pad} ${-pad} ${200+pad*2} ${200+pad*2}" aria-hidden="true">${inner}</svg>`}
function empty(t){return `<div class="tt-empty">${esc(t)}</div>`}

function view(P,M,O){
 if(M.empty)return empty(P.source==="day"?"No school day yet. Add it with ✏️ Edit day on the Day wheel.":"No steps yet.");
 const top=O.label&&!["firstthen","steps"].includes(P.style)?(M.cur?`<div class="tt-lbl" data-ed="${M.idx}">${pic(M.cur.pic)}<b>${esc(M.cur.what)}</b></div>`:M.after?`<div class="tt-lbl">${pic("🎉")}<b>All done!</b></div>`:M.kind==="day"&&M.before&&M.next?`<div class="tt-lbl">${pic(M.next.pic)}<b>School starts at ${nice(M.next.a)}</b></div>`:""):"";
 const dig=O.digits&&!["digital","ring","words"].includes(P.style)&&M.cur?`<div class="tt-dig">${mmss(M.left)} <small>left</small></div>`:"";
 const nx=O.next&&!["firstthen","steps","timeline"].includes(P.style)&&M.next&&M.cur?`<div class="tt-next">Next: ${pic(M.next.pic)} ${esc(M.next.what)}${M.kind==="day"?" at "+nice(M.next.a):""}</div>`:"";
 const held=M.held?`<div class="tt-held">✅ Done? Tap <b>Next step</b>.</div>`:"";
 return `${top}<div class="tt-main tt-s-${P.style}">${(DRAW[P.style]||DRAW.wedge)(M,O)}</div>${dig}${held}${nx}`}

/* ---------- words: font, size, color, capitals ---------- */
const FONTS={round:["Rounded","Fredoka,Nunito,sans-serif",""],easy:["Easy to read","Lexend,Nunito,sans-serif","Lexend:wght@500;700"],
 print:["School print","Andika,'Comic Neue','Comic Sans MS',sans-serif","Andika:wght@400;700"],comic:["Comic","'Comic Neue','Comic Sans MS','Chalkboard SE',cursive","Comic+Neue:wght@700"],
 plain:["Plain","Nunito,Arial,Helvetica,sans-serif",""],block:["Big block","'Arial Black','Archivo Black',Impact,sans-serif","Archivo+Black"],
 hand:["Handwriting","'Patrick Hand','Chalkboard SE','Comic Sans MS',cursive","Patrick+Hand"],caitlin:["Caitlin Handwriting","'Caitlin Handwriting','Patrick Hand',cursive",""],dyslexia:["Extra spaced","'Atkinson Hyperlegible',Verdana,sans-serif","Atkinson+Hyperlegible:wght@400;700"]};
const loadedF={};function loadFont(k){const f=FONTS[k];if(!f||!f[2]||loadedF[k])return;loadedF[k]=1;const l=document.createElement("link");l.rel="stylesheet";l.href="https://fonts.googleapis.com/css2?family="+f[2]+"&display=swap";document.head.appendChild(l)}
function wordStyle(el,O){const f=FONTS[O.textFont]||FONTS.round;loadFont(O.textFont);el.style.setProperty("--tt-font",f[1]);el.style.setProperty("--tt-ts",+O.textSize||1);el.style.setProperty("--tt-ts-top",+O.textSizeTop||1);el.style.setProperty("--tt-ts-time",+O.textSizeTime||1);el.style.setProperty("--tt-ps",+O.picSize||1);
 if(O.textColor)el.style.setProperty("--tt-tc",O.textColor);else el.style.removeProperty("--tt-tc");
 el.style.setProperty("--tt-case",O.textCase==="upper"?"uppercase":O.textCase==="lower"?"lowercase":"none");
 el.style.setProperty("--tt-ls",O.textFont==="dyslexia"?".06em":"normal")}

/* ---------- sounds ---------- */
let AC=null;function chime(){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const c=AC;[0,.3,.6].forEach((t,i)=>{const o=c.createOscillator(),g=c.createGain();o.frequency.value=[660,880,990][i];o.connect(g);g.connect(c.destination);g.gain.setValueAtTime(.22,c.currentTime+t);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+t+.5);o.start(c.currentTime+t);o.stop(c.currentTime+t+.55)})}catch(e){}}
function ding(){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const c=AC,o=c.createOscillator(),g=c.createGain();o.type="triangle";o.frequency.setValueAtTime(1046,c.currentTime);o.frequency.setValueAtTime(1568,c.currentTime+.08);o.connect(g);g.connect(c.destination);g.gain.setValueAtTime(.2,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+.45);o.start();o.stop(c.currentTime+.5)}catch(e){}}
function say(t){try{if(t&&window.speechSynthesis){const u=new SpeechSynthesisUtterance(t);u.rate=.95;speechSynthesis.cancel();speechSynthesis.speak(u)}}catch(e){}}

/* ---------- mount a timer into a box ---------- */
function mount(el,P0,mo){mo=mo||{};let P=typeof P0==="string"?find(P0):P0;let r=newRun();let lastIdx=null,lastDayCur=null;
 el.classList.add("tt");
 const draw=()=>{if(!P){el.innerHTML=empty("This timer was deleted. Pick another one.");return}
  const O=opts(P);el.style.setProperty("--tt-size",O.size||1);applyBg(el,O);wordStyle(el,O);
  const ctl=P.source!=="day"&&mo.controls!==false&&O.controls!==false;
  el.innerHTML=`<div class="tt-view"></div>${ctl?`<div class="tt-ctl"><button type="button" data-t="go"></button><button type="button" data-t="plus">+1 min</button>${P.source==="routine"?`<button type="button" data-t="next">Next step ▶</button>`:""}<button type="button" data-t="reset">↺ Reset</button></div>`:""}`;
  el.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>act(b.dataset.t));
  el.querySelector(".tt-view").onclick=()=>{if(ctl)act("go")};
  tick(true)};
 const onEnd=(was,nx)=>{const O=opts(P);if(O.chime)chime();if(O.speak)say(nx?"Next, "+nx.what:"All done!")};
 const act=a=>{const S=steps(P);
  if(a==="go"){if(r.idx>=S.length){r=newRun()}if(r.at){r.acc=stepElapsed(r);r.at=0}else{r.at=Date.now();if(opts(P).speak&&r.acc===0&&S[r.idx])say(S[r.idx].what)}}
  if(a==="plus"&&r.idx<S.length){r.acc-=60}
  if(a==="next"&&r.idx<S.length){const was=S[r.idx];r.idx++;r.acc=0;r.held=false;if(r.at)r.at=Date.now();if(r.idx>=S.length)r.at=0;onEnd(was,S[r.idx])}
  if(a==="reset"){r=newRun()}
  tick(true)};
 const tick=force=>{if(!el.isConnected){clearInterval(iv);return}if(!P)return;const O=opts(P);
  if(P.source!=="day")settle(P,r,O,onEnd);
  const M=model(P,r);
  if(P.source==="day"){if(lastDayCur!==null&&M.cur!==lastDayCur&&M.cur&&(!lastDayCur||M.cur.a!==lastDayCur.a))onEnd(lastDayCur,M.cur);lastDayCur=M.cur}
  const v=el.querySelector(".tt-view");if(v){v.innerHTML=view(P,M,O);const tw=v.querySelector(".tt-tokw");if(tw){const l=+tw.dataset.lit;if(O.tokChime!==false&&el._lit!=null&&l>el._lit&&r.at)ding();el._lit=l}else el._lit=null}
  const g=el.querySelector('[data-t="go"]');if(g){const S=steps(P);g.textContent=r.at?"⏸ Pause":r.idx>=S.length?"↺ Again":(r.acc>0||r.idx>0)?"▶ Keep going":"▶ Start";g.classList.toggle("on",!r.at)}
  const nb=el.querySelector('[data-t="next"]');if(nb)nb.classList.toggle("hot",!!r.held)};
 /* click and drag on the timer to set the time (quick timers and routine steps, not "by the clock") */
 const DIAL=["wedge","ring","pie","pizza"],FTDIAL=["wedge","ring","pie","ringpic"];
 let dg=null;
 const curMin=()=>{if(P.source==="manual")return +P.min||5;const L=(P.steps||[]).filter(s=>+s.min>0),s=L[Math.min(r.idx,L.length-1)];return s?+s.min:0};
 const setMin=m=>{m=m<5?Math.round(m*2)/2:Math.round(m);m=Math.max(.5,Math.min(P.source==="manual"?180:120,m));
  if(P.source==="manual")P.min=m;else{const L=(P.steps||[]).filter(s=>+s.min>0),s=L[Math.min(r.idx,L.length-1)];if(!s)return;s.min=m}
  r.at=0;r.acc=0;r.held=false;if(r.idx>=steps(P).length)r=newRun();tick(true)};
 el.addEventListener("pointerdown",e=>{if(mo.drag===false||!P||P.source==="day"||e.button>0)return;const v=e.target.closest(".tt-view");if(!v||e.target.closest("button,input,select,a"))return;
  const O=opts(P),dial=DIAL.includes(P.style)||(P.style==="firstthen"&&FTDIAL.includes(O.ftTimer||"bar"));const svg=dial?(e.target.closest("svg")||v.querySelector("svg")):null;
  dg={x:e.clientX,y:e.clientY,m0:curMin(),on:false,svg,ccw:P.style==="wedge"||(P.style==="firstthen"&&O.ftTimer==="wedge"),id:e.pointerId,v}});
 el.addEventListener("pointermove",e=>{if(!dg||e.pointerId!==dg.id)return;const dx=e.clientX-dg.x,dy=e.clientY-dg.y;
  if(!dg.on){if(Math.hypot(dx,dy)<8)return;dg.on=true;try{dg.v.setPointerCapture(e.pointerId)}catch(x){}el.classList.add("tt-drag")}
  e.preventDefault();
  if(dg.svg&&dg.svg.isConnected){const R=dg.svg.getBoundingClientRect(),cx=R.left+R.width/2,cy=R.top+R.height/2;let a=Math.atan2(e.clientX-cx,-(e.clientY-cy));if(dg.ccw)a=-a;if(a<0)a+=Math.PI*2;setMin(a/(Math.PI*2)*60||.5)}
  else if(dg.svg){const s2=el.querySelector(".tt-view svg");if(s2)dg.svg=s2}
  else setMin(dg.m0+(dx-dy)/14)});
 const endDrag=e=>{if(!dg)return;const was=dg.on;dg=null;el.classList.remove("tt-drag");
  if(was){window.__ttDragAt=Date.now();const stop=ev=>{ev.stopPropagation();ev.preventDefault()};el.addEventListener("click",stop,{capture:true,once:true});setTimeout(()=>el.removeEventListener("click",stop,{capture:true}),50);
   el.dispatchEvent(new CustomEvent("tdtimer:set",{bubbles:true,detail:{min:curMin()}}));mo.onSet&&mo.onSet(P)}};
 el.addEventListener("pointerup",endDrag);el.addEventListener("pointercancel",endDrag);
 const iv=setInterval(()=>tick(),500);
 draw();
 return{set(p){P=typeof p==="string"?find(p):p;r=newRun();draw()},redraw:draw,destroy(){clearInterval(iv)},run:()=>r}}

/* ---------- publishing presets to every device ---------- */
function gh(){let tok=jget("td:ghToken",""),repo=jget("td:ghRepo","");if(!repo&&NAME){const p=location.pathname.split("/").filter(Boolean)[0];if(p)repo=NAME+"/"+p}return{tok,repo,auto:jget("td:ghAuto",true),on:!!(tok&&repo)}}
function fileText(){return "/* MY TIMER PRESETS ("+(NAME||"my")+")\n   Made with Teacher Dash Visuals Studio on "+new Date().toLocaleDateString()+".\n   Change them in Visuals Studio (hubs/timers/). */\n\nwindow.TD_TIMERS = "+JSON.stringify(presets(),null,1)+";\n"}
let pt;function publishSoon(){const g=gh();if(g.on&&g.auto!==false){clearTimeout(pt);pt=setTimeout(publish,1500)}}
function publish(){const g=gh();if(!g.on)return Promise.resolve(false);const url="https://api.github.com/repos/"+g.repo+"/contents/"+FILE,H={"Accept":"application/vnd.github+json","Authorization":"Bearer "+g.tok};
 note("busy");return fetch(url,{headers:H}).then(r=>r.status===404?{}:r.json()).then(j=>fetch(url,{method:"PUT",headers:H,body:JSON.stringify({message:"Update timer presets from Visuals Studio",content:btoa(unescape(encodeURIComponent(fileText()))),sha:j.sha})})).then(r=>{note(r.ok?"ok":"err");return r.ok}).catch(()=>{note("err");return false})}
function note(s){document.dispatchEvent(new CustomEvent("tdtimer:publish",{detail:s}))}
function download(){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([fileText()],{type:"text/javascript"}));a.download=(NAME||"my")+"-timers.js";document.body.appendChild(a);a.click();setTimeout(()=>a.remove(),500)}

/* ---------- styles ---------- */
const css=document.createElement("style");css.textContent=`
.tt{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.5em;min-height:0;height:100%;container-type:size;font-size:calc(16px * var(--tt-size,1));color:inherit;text-align:center}
.tt[data-bg=wall]{border-radius:18px;padding:10px}.tt.tt-dk .tt-view{text-shadow:0 1px 3px rgba(0,0,0,.55)}.tt[data-bg=wall]:not(.tt-dk) .tt-view{text-shadow:0 1px 2px rgba(255,255,255,.85)}
.tt[data-bg=white]{background:#fff;color:#1d1626;border-radius:18px;padding:10px}.tt[data-bg=dark]{background:#14182b;color:#f1f4ff;border-radius:18px;padding:10px}.tt[data-bg=soft]{background:#f6f1fb;color:#1d1626;border-radius:18px;padding:10px}
.tt-view{flex:1;min-height:0;width:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.4em;cursor:default}
.tt-view{touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none}.tt.tt-drag .tt-view{cursor:grabbing}.tt.tt-drag *{user-select:none}
.tt-main{flex:1;min-height:0;width:100%;display:flex;align-items:center;justify-content:center}
.tt-svg{height:100%;max-height:min(100cqh,100cqw);max-width:100%;aspect-ratio:1;display:block;overflow:visible}
.tt .tdpic,.tt img.tdpic{width:1.4em;height:1.4em;object-fit:contain;vertical-align:middle;display:inline-grid;place-items:center;line-height:1;zoom:var(--tt-ps,1)}
.tt-rpic .tdpic,.tt-rpic img.tdpic{zoom:1}
.tt-st .tdpic{max-width:calc(100% / var(--tt-ps,1))}
.tt-lbl{display:flex;align-items:center;gap:.4em;font:600 clamp(18px,6cqmin,46px) Fredoka,Nunito,sans-serif}.tt-lbl .tdpic{font-size:1.1em}
.tt-dig{font:700 clamp(16px,6cqmin,44px) Fredoka,Nunito,sans-serif}.tt-dig small{font-size:.6em;opacity:.7}
.tt-next{font-weight:800;font-size:clamp(13px,3.6cqmin,26px);opacity:.85}
.tt-held{font-weight:800;font-size:clamp(13px,3.6cqmin,24px);background:#fff4c2;color:#1d1626;border-radius:10px;padding:.2em .6em}
.tt-empty{opacity:.75;font-weight:800;padding:1em}
.tt-ringwrap,.tt-piewrap{position:relative;height:100%;max-height:min(100cqh,100cqw);aspect-ratio:1;max-width:100%}.tt-ringwrap .tt-svg,.tt-piewrap .tt-svg{width:100%;height:100%}
.tt-ringmid{position:absolute;inset:0;display:grid;place-items:center;font:700 clamp(18px,13cqmin,110px) Fredoka,Nunito,sans-serif}
.tt-pielbl{position:absolute;inset:0;pointer-events:none}.tt-pl{position:absolute;transform:translate(-50%,-50%);font-size:calc(var(--s) * .45cqmin);line-height:1;display:flex;flex-direction:column;align-items:center}
.tt-pl em{font-style:normal;font-weight:900;font-size:.42em;background:rgba(255,255,255,.85);color:#1d1626;border-radius:4px;padding:0 .2em;white-space:nowrap;max-width:9em;overflow:hidden;text-overflow:ellipsis}
.tt-digital{font:700 clamp(40px,min(34cqw,60cqh),420px)/1 Fredoka,Nunito,sans-serif;font-variant-numeric:tabular-nums;letter-spacing:-.02em}
.tt-words{font:700 clamp(28px,min(13cqw,26cqh),160px)/1.05 Fredoka,Nunito,sans-serif;max-width:95%}
.tt-bar{width:92%;height:clamp(40px,22cqh,160px);border:4px solid currentColor;border-radius:999px;overflow:hidden;background:rgba(127,127,127,.15)}.tt-bar i{display:block;height:100%;border-radius:999px;transition:width .5s linear}
.tt-tl{position:relative;display:flex;width:96%;height:clamp(70px,40cqh,260px);border:3px solid currentColor;border-radius:14px;overflow:visible;background:#fff}
.tt-tlb{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.2em;background:color-mix(in srgb,var(--c) 35%,#fff);border-top:.5em solid var(--c);border-right:2px solid #fff;color:#1d1626;font-weight:800;font-size:clamp(11px,3cqmin,22px);overflow:hidden;min-width:1.5em}.tt-tlb .tdpic{font-size:1.8em}.tt-tlb.on{outline:4px solid #1d1626;outline-offset:-4px}
.tt-tlb:first-child{border-radius:11px 0 0 11px}.tt-tlb:last-of-type{border-radius:0 11px 11px 0;border-right:none}
.tt-now{position:absolute;top:-10px;bottom:-10px;width:5px;margin-left:-2px;background:#e2453c;border-radius:3px}
.tt-batt{display:flex;align-items:center;width:min(90cqw,105cqh);aspect-ratio:2.3;max-height:100%}.tt-bcase{flex:1;height:100%;border:6px solid currentColor;border-radius:16px;display:flex;gap:5px;padding:6px}.tt-bcase i{flex:1;border-radius:6px;transition:background .3s}.tt-bcap{width:12px;height:40%;background:currentColor;border-radius:0 6px 6px 0}
.tt-ft{display:flex;align-items:stretch;gap:3cqw;width:100%;height:100%;justify-content:center}.tt-c{flex:1;max-width:46%;border:4px solid currentColor;border-radius:22px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.3em;padding:.6em;background:rgba(255,255,255,.6);color:#1d1626}.tt-c.on{background:#fff;box-shadow:0 0 0 6px #ffcf3f}
.tt-c small{font-weight:900;text-transform:uppercase;letter-spacing:.06em;font-size:clamp(12px,3cqmin,22px)}.tt-c .tdpic{font-size:clamp(40px,22cqmin,180px)}.tt-c b{font:600 clamp(18px,6cqmin,48px) Fredoka,Nunito,sans-serif}.tt-arr{align-self:center;font-size:clamp(24px,8cqmin,64px)}
.tt-mini{display:block;width:90%;height:.7em;border-radius:99px;background:rgba(127,127,127,.25);overflow:hidden}.tt-mini i{display:block;height:100%}
.tt-tok{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:2cqmin;width:96%;max-width:calc(var(--n) * min(36cqh, 64cqh / var(--r,1)))}.tt-tok>span{aspect-ratio:1;min-width:0;border:3px dashed currentColor;border-radius:18%;display:grid;place-items:center;container-type:inline-size;overflow:hidden;opacity:.35;filter:grayscale(1)}.tt-tok>span .tdpic{font-size:60cqi;width:78cqi;height:78cqi;line-height:1}.tt-tok>span.on{opacity:1;filter:none;border-style:solid;background:#fff8d6}
.tt-steps{display:flex;gap:1.5cqmin;width:98%;justify-content:center}.tt-st{position:relative;flex:1 1 0;min-width:0;max-width:12em;border:3px solid currentColor;border-radius:16px;padding:.4em;display:flex;flex-direction:column;align-items:center;gap:.25em;background:rgba(255,255,255,.55);color:#1d1626}
.tt-st .tdpic{font-size:clamp(28px,12cqmin,110px)}.tt-st b{font-size:clamp(12px,3.4cqmin,26px)}.tt-st.on{background:#fff;box-shadow:0 0 0 5px #ffcf3f;transform:scale(1.05)}.tt-st.done{opacity:.5}.tt-ck{position:absolute;top:-.4em;right:-.3em;background:#2bb673;color:#fff;border-radius:50%;width:1.4em;height:1.4em;display:grid;place-items:center;font-weight:900}
.tt-ctl{display:flex;gap:.5em;flex-wrap:wrap;justify-content:center}.tt-ctl button{font:inherit;font-weight:900;font-size:clamp(14px,3cqmin,20px);border:2px solid currentColor;background:rgba(255,255,255,.85);color:#1d1626;border-radius:12px;padding:.35em .9em;min-height:44px;cursor:pointer}.tt-ctl button.on{background:#ffcf3f}.tt-ctl button.hot{background:#2bb673;color:#fff}
.tt-traffic{display:flex;flex-direction:column;align-items:center;height:100%;max-height:100%;gap:.3em}.tt-traffic .tt-svg{flex:1;min-height:0}.tt-tw{font:600 clamp(16px,6cqmin,40px) Fredoka,Nunito,sans-serif}
.tt-race{display:flex;align-items:center;gap:2cqw;width:96%}.tt-track{position:relative;flex:1;height:clamp(28px,12cqh,70px);border-radius:999px;background:repeating-linear-gradient(90deg,rgba(127,127,127,.25) 0 18px,rgba(127,127,127,.12) 18px 36px);border:3px solid currentColor}.tt-track>i{position:absolute;left:0;top:0;bottom:0;border-radius:999px;opacity:.55}
.tt-racer{position:absolute;top:50%;transform:translate(-50%,-55%);font-size:clamp(40px,22cqmin,150px);transition:left .5s linear}.tt-racer .tdpic,.tt-goal .tdpic{font-size:1em;width:1em;height:1em}.tt-goal{font-size:clamp(40px,22cqmin,150px)}
.tt-dots{display:grid;grid-template-columns:repeat(var(--c),1fr);gap:2cqmin;width:min(96%,calc(var(--c) * 18cqh))}.tt-dots span{aspect-ratio:1;display:grid;place-items:center;font-size:min(calc(70cqw / var(--c)),16cqh);transition:opacity .4s,transform .4s}.tt-dots span .tdpic{font-size:1em;width:1em;height:1em}.tt-dots span.gone{opacity:.08;transform:scale(.5)}
.tt-reveal{position:relative;height:100%;max-height:min(100cqh,100cqw);aspect-ratio:1;max-width:100%;border:4px solid currentColor;border-radius:18px;overflow:hidden;background:#fff}
.tt-rpic{position:absolute;inset:0;display:grid;place-items:center;font-size:min(70cqh,70cqw)}.tt-rpic .tdpic,.tt-rpic img.tdpic{width:100%;height:100%;font-size:1em;object-fit:cover}
.tt-rgrid{position:absolute;inset:0;display:grid}.tt-rgrid i{background:hsl(var(--h) 60% 72%);border:2px solid #fff;transition:opacity .6s,transform .6s}.tt-rgrid i.off{opacity:0;transform:scale(.4) rotate(20deg)}
.tt b,.tt .tt-lbl b,.tt .tt-next,.tt .tt-words,.tt .tt-tw,.tt .tt-tlb span,.tt .tt-dig,.tt .tt-c small,.tt .tt-empty{font-family:var(--tt-font,Fredoka,Nunito,sans-serif);letter-spacing:var(--tt-ls,normal)}
.tt b,.tt .tt-next,.tt .tt-words,.tt .tt-tlb span,.tt .tt-c small{color:var(--tt-tc,inherit)}
.tt b,.tt .tt-next,.tt .tt-words,.tt .tt-tlb span{text-transform:var(--tt-case,none)}
.tt b,.tt .tt-words,.tt .tt-tlb span{zoom:var(--tt-ts,1)}
.tt .tt-c small,.tt .tt-lbl b{zoom:var(--tt-ts-top,1)}
.tt .tt-dig,.tt .tt-next,.tt .tt-digital,.tt .tt-ringmid{zoom:var(--tt-ts-time,1)}
.tt-tokw{display:flex;flex-direction:column;align-items:center;gap:1.2cqmin;width:100%}
.tt-tok>span.tk-outline,.tt-tok>span.tk-number{opacity:1;filter:none}.tt-tok>span.tk-number em{font:700 46cqi Fredoka,Nunito,sans-serif;font-style:normal;opacity:.45}
.tt-tok>span.on{border-style:solid}
.tt-rw{aspect-ratio:1;min-width:0;border:4px solid currentColor;border-radius:18%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2cqi;container-type:inline-size;overflow:hidden;padding:4cqi;background:#fff4c2;color:#1d1626;opacity:.55;filter:grayscale(.6)}
.tt-rw .tdpic{font-size:44cqi;width:56cqi;height:56cqi;line-height:1}.tt-rw b{font-size:max(12px,20cqi);line-height:1.05;text-align:center;overflow-wrap:anywhere}.tt-rw.on{opacity:1;filter:none;box-shadow:0 0 0 6px #ffcf3f;animation:ttpop .6s ease 2}
@keyframes ttpop{50%{transform:scale(1.08)}}
.tt-tokcap{font-weight:900;font-size:clamp(13px,3.6cqmin,26px);zoom:var(--tt-ts-time,1)}
.tt-tok .tk-l{font:700 62cqi/1 Fredoka,Nunito,sans-serif;font-family:var(--tt-font,Fredoka,Nunito,sans-serif);font-style:normal;color:var(--tt-tc,inherit);text-transform:var(--tt-case,none)}
.tt-tok>span.tk-outline:not(.on),.tt-tok>span.tk-number:not(.on){border-style:dashed}
.tt-ftt{width:min(70%,26cqh);aspect-ratio:1;container-type:size;display:grid;place-items:center;flex:none}
.tt-ftt.tt-s-digital,.tt-ftt.tt-s-words,.tt-ftt.tt-s-traffic{aspect-ratio:auto;height:18cqh;width:90%}
.tt-ftt.tt-s-tokens,.tt-ftt.tt-s-dots,.tt-ftt.tt-s-battery{aspect-ratio:auto;height:22cqh;width:96%}
.tt-ftt .tt-svg{width:100%;height:100%}.tt-ftt .tt-tok{max-width:min(100%,calc(var(--n) * 90cqh))}.tt-ftt .tt-tokw{height:100%;justify-content:center}.tt-ftt .tt-tokcap{display:none}
.tt-ftwrap{display:flex;flex-direction:column;align-items:center;gap:2cqh;width:100%;height:100%}.tt-ftwrap .tt-ft{height:auto;flex:1;min-height:0}
.tt-ftt.big{width:min(60%,34cqh)}.tt-ftt.big.tt-s-digital,.tt-ftt.big.tt-s-words,.tt-ftt.big.tt-s-tokens,.tt-ftt.big.tt-s-battery,.tt-ftt.big.tt-s-traffic,.tt-ftt.big.tt-s-race{width:80%;height:22cqh}

.tt-rp{position:relative;aspect-ratio:1;container-type:inline-size;flex:none;color:#1d1626}.tt-rp .tt-svg{position:absolute;inset:0;width:100%;height:100%}
.tt-rp.card{width:min(78%,36cqh)}.tt-rp.big{height:min(100%,78cqh);max-width:100%}
.tt-rpin{position:absolute;inset:14%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2cqi;border-radius:50%;overflow:hidden}
.tt-rpin .tdpic{font-size:44cqi;width:58cqi;height:58cqi;line-height:1;object-fit:contain}
.tt-rp .tt-rpin .tt-rpt{font:700 13cqi Fredoka,Nunito,sans-serif;zoom:var(--tt-ts-time,1)}.tt-rp.big .tt-rpin .tdpic{font-size:36cqi;width:48cqi;height:48cqi}
.tt-c .tt-rp .tdpic{font-size:44cqi}
`;document.head.appendChild(css);

window.TDTimer={WALLS,wall,FONTS,loadFont,mount,presets,savePresets,find,STYLES,USES,OPT_DEF,COLORS,STARTERS,BANK,fromBank,publish,download,gh,uid,model,steps,newRun};
})();

/* Caitlin Handwriting: her own font, in fonts/ */
;(()=>{const s=document.currentScript,st=document.createElement("style");st.textContent='@font-face{font-family:"Caitlin Handwriting";font-display:swap;src:url("'+new URL("../../fonts/caitlin-handwriting.woff2",(s&&s.src)||location.href).href+'") format("woff2")}';document.head.appendChild(st)})();
