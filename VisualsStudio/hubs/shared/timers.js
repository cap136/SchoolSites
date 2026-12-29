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
/* "main" (cap136.pages.dev/VisualsStudio) is the original: its published timers are what "Start fresh" goes back to in every copy, and what a new classroom-pack copy starts with */
const MAIN_BASE="https://cap136.pages.dev/VisualsStudio/";
if(NAME&&document.readyState==="loading"){const v="?v="+Math.floor(Date.now()/60000),pk=(window.VS&&VS.pack&&VS.pack())||"classroom";
 if(BASE.toLowerCase()!==MAIN_BASE.toLowerCase()&&pk==="classroom")document.write('<script src="'+MAIN_BASE+FILE+v+'" onerror="this.remove()"><\/script><script>window.VS_MAIN_TIMERS=Array.isArray(window.TD_TIMERS)?window.TD_TIMERS:null<\/script>');
 document.write('<script src="'+BASE+FILE+v+'" onerror="this.remove()"><\/script>')}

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
 stopwatch:{n:"Stopwatch",e:"⏱️",fam:"Numbers and clocks",d:"Counts up from 0:00 to show how long something takes. No end time: press Pause to stop."},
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
 mow:{n:"Mowing the lawn",e:"🌱",fam:"Farm and work",d:"A mower cuts the lawn row by row. It can mow a word or a shape into the grass, which shows when time is up."},
 power:{n:"Power to the light",e:"💡",fam:"Farm and work",d:"Electricity travels down the wire from the outlet. The light bulb turns on when time is up."},
 charge:{n:"Charging",e:"🔌",fam:"Farm and work",d:"A plugged-in phone charges up to 100% as time goes by."},
 bucket:{n:"Fill the bucket",e:"🪣",fam:"Farm and work",d:"The pump fills a water bucket. It's full when time is up."},
 hay:{n:"Stack the hay",e:"🌾",fam:"Farm and work",d:"Hay bales drop in and stack up one at a time."},
 crops:{n:"Grow a…",e:"🌱",fam:"Farm and work",d:"Pick what grows: corn, sunflowers, tomatoes, carrots, a pumpkin, an apple tree, tulips or a magic beanstalk. It's ready when time is up."},
 pet:{n:"Pet care",e:"🐶",fam:"Farm and work",d:"Pick a pet and what it's doing: the food bowl fills, a walk on a map to the park, a nap until morning, or a bath that gets it clean."},
 washer:{n:"Washing machine",e:"🫧",fam:"Farm and work",d:"Clothes spin in the washer while the ring around the door fills up."},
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
const OPT_DEF={growWhat:"corn",pet:"🐶",petDo:"feed",mowArt:"none",mowWord:"HI",color:"#e2453c",warn:1,warnColor:"#f2c200",label:true,digits:true,next:true,chime:true,speak:false,dir:"empty",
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
 digital:["color"],stopwatch:["color"],words:[],bar:["dir","color"],timeline:["count","pics","names","fade"],jar:["dir","color"],battery:["cells","color"],
 firstthen:["color","ftTimer"],tokens:["tokens","token","perStep","tokMode","tokDir","tokKind"],steps:["count","pics","names"],
 hourglass:["color"],traffic:[],race:["racer","goal","color"],candle:["color"],flower:["color"],sunset:[],
 pizza:["slices"],mow:["color","mowArt"],power:["color"],charge:["color"],bucket:["color"],hay:[],crops:["growWhat"],pet:["pet","petDo","color"],washer:["color"],dots:["dots","dot"],reveal:["revealPic","tiles"]
};

/* ---------- starter presets (what a fresh copy of the template starts with) ---------- */
const STARTERS_F=[
 {id:"s-left",name:"Time left in this activity",emoji:"⏳",source:"day",style:"wedge",opts:{face:"fit"}},
 {id:"s-day",name:"Our day wheel",emoji:"🎡",source:"day",style:"pie",opts:{pics:true,digits:false}},
 {id:"s-next3",name:"Next 3 activities",emoji:"📏",source:"day",style:"timeline",opts:{count:"3",names:true}},
 {id:"s-ftday",name:"First, then (by the clock)",emoji:"1️⃣",source:"day",style:"firstthen",opts:{}},
 {id:"s-5",name:"Timer",emoji:"🔴",source:"manual",min:5,label:"Timer",pic:"⏱️",style:"wedge",opts:{face:"60",warn:1}},
 {id:"s-work",name:"Farm job, then break",emoji:"🧑‍🌾",source:"manual",min:15,label:"Farm job",pic:"🧑‍🌾",then:{what:"Break",pic:"☕"},style:"firstthen",opts:{}},
 {id:"s-clean",name:"Put tools away",emoji:"🧰",source:"manual",min:5,label:"Clean up and put tools away",pic:"🧰",style:"jar",opts:{color:"#1e88e5"}},
 {id:"s-stars",name:"Collect 5 eggs",emoji:"🥚",source:"manual",min:15,label:"Work shift",pic:"🧑‍🌾",style:"tokens",opts:{tokens:5,token:"🥚"}},
 {id:"s-big",name:"Head out to the field",emoji:"🚜",source:"manual",min:2,label:"Get ready to head out",pic:"🚜",style:"digital",opts:{color:"#1d1626"}},
 {id:"s-body",name:"Body scan break",emoji:"🧘",source:"manual",min:5,label:"Body scan",pic:"🧘",style:"ring",video:"",opts:{color:"#9b6fd1"}},
 {id:"s-hands",name:"Wash hands",emoji:"🧼",source:"routine",style:"steps",steps:[{what:"Wet hands",pic:"💧",min:0.25},{what:"Soap",pic:"🧼",min:0.25},{what:"Scrub for 20 seconds",pic:"🙌",min:0.5},{what:"Rinse",pic:"🚰",min:0.25},{what:"Dry",pic:"🧻",min:0.25}],opts:{autoNext:true,speak:true,names:true}},
 {id:"s-arrive",name:"Morning check-in",emoji:"🕘",source:"routine",style:"steps",steps:[{what:"Sign in",pic:"📋",min:2},{what:"Hang up coat and bag",pic:"🧥",min:2},{what:"Wash hands",pic:"🧼",min:2},{what:"Work boots and gloves on",pic:"🥾",min:4},{what:"Check today's jobs",pic:"🗒️",min:5}],opts:{autoNext:false,names:true}}
];
const STARTERS_C=[
 {id:"s-left",name:"Time left in this activity",emoji:"⏳",source:"day",style:"wedge",opts:{face:"fit"}},
 {id:"s-day",name:"Our day wheel",emoji:"🎡",source:"day",style:"pie",opts:{pics:true,digits:false}},
 {id:"s-next3",name:"Next 3 activities",emoji:"📏",source:"day",style:"timeline",opts:{count:"3",names:true}},
 {id:"s-ftday",name:"First, then (by the clock)",emoji:"1️⃣",source:"day",style:"firstthen",opts:{}},
 {id:"s-5",name:"Timer",emoji:"🔴",source:"manual",min:5,label:"Timer",pic:"⏱️",style:"wedge",opts:{face:"60",warn:1}},
 {id:"s-work",name:"Work, then break",emoji:"✏️",source:"manual",min:10,label:"Work",pic:"✏️",then:{what:"Break",pic:"🧸"},style:"firstthen",opts:{}},
 {id:"s-clean",name:"Clean up",emoji:"🧹",source:"manual",min:3,label:"Clean up",pic:"🧹",style:"jar",opts:{color:"#1e88e5"}},
 {id:"s-stars",name:"Earn 5 stars",emoji:"⭐",source:"manual",min:10,label:"Work time",pic:"✏️",style:"tokens",opts:{tokens:5,token:"⭐"}},
 {id:"s-big",name:"Stopwatch",emoji:"⏱️",source:"manual",min:5,label:"How long?",pic:"⏱️",style:"stopwatch",opts:{color:"#1d1626"}},
 {id:"s-body",name:"Body scan break",emoji:"🧘",source:"manual",min:5,label:"Body scan",pic:"🧘",style:"ring",video:"",opts:{color:"#9b6fd1"}},
 {id:"s-hands",name:"Wash hands",emoji:"🧼",source:"routine",style:"steps",steps:[{what:"Wet hands",pic:"💧",min:0.5},{what:"Soap",pic:"🧼",min:0.5},{what:"Scrub",pic:"🙌",min:0.5},{what:"Rinse",pic:"🚰",min:0.5},{what:"Dry",pic:"🧻",min:0.5}],opts:{autoNext:true,speak:true,names:true}},
 {id:"s-arrive",name:"Morning arrival",emoji:"🎒",source:"routine",style:"steps",steps:[{what:"Hang up backpack",pic:"🎒",min:2},{what:"Wash hands",pic:"🧼",min:2},{what:"Breakfast",pic:"🥣",min:10},{what:"Morning work",pic:"✏️",min:10}],opts:{autoNext:false,names:true}}
];

/* ---------- the bank: ready-made timers and routines to add in one tap ---------- */
const B=(g,name,emoji,src,o)=>Object.assign({g,name,emoji,source:src},o);
const BANK_F=[
 B("Transitions","2-minute warning","⏳","manual",{min:2,label:"2 more minutes",pic:"⏳",style:"traffic",opts:{warn:1}}),
 B("Transitions","Head to the barn","🛖","manual",{min:2,label:"Walk to the barn",pic:"🚶",style:"race",opts:{racer:"🚶",goal:"🛖"}}),
 B("Transitions","Tractor to the field","🚜","manual",{min:3,label:"Get ready to head out",pic:"🚜",style:"race",opts:{racer:"🚜",goal:"🌾",color:"#58a55c"}}),
 B("Transitions","Put tools away race","🧰","manual",{min:5,label:"Put tools away",pic:"🧰",style:"race",opts:{racer:"🧑‍🌾",goal:"🧰",color:"#1e88e5"}}),
 B("Transitions","Wrap up for lunch","🥪","manual",{min:5,label:"Finish up and wash hands",pic:"🧼",style:"race",opts:{racer:"🚜",goal:"🥪",color:"#f4a340"},then:{what:"Lunch",pic:"🥪"}}),
 B("Transitions","Pack up for the day","🎒","manual",{min:5,label:"Pack up",pic:"🎒",style:"hourglass",opts:{color:"#f2b33d"}}),
 B("Transitions","Time left in this activity","🕒","day",{style:"traffic",opts:{warn:2}}),
 B("Work and breaks","Work 20, break 5","🧑‍🌾","routine",{style:"firstthen",steps:[{what:"Farm job",pic:"🧑‍🌾",min:20},{what:"Break",pic:"☕",min:5}],opts:{autoNext:true,chime:true}}),
 B("Work and breaks","Work 10, break 5","🧑‍🌾","routine",{style:"firstthen",steps:[{what:"Farm job",pic:"🧑‍🌾",min:10},{what:"Break",pic:"☕",min:5}],opts:{autoNext:true,chime:true}}),
 B("Work and breaks","Work shift with breaks","🕘","routine",{style:"timeline",steps:[{what:"Work",pic:"🧑‍🌾",min:30},{what:"Water break",pic:"💧",min:5},{what:"Work",pic:"🧑‍🌾",min:30},{what:"Break",pic:"☕",min:10},{what:"Work",pic:"🧑‍🌾",min:30},{what:"Clean up",pic:"🧹",min:10}],opts:{autoNext:true,chime:true,names:true}}),
 B("Work and breaks","Collect 3 eggs","🥚","manual",{min:10,label:"Work time",pic:"🧑‍🌾",style:"tokens",opts:{tokens:3,token:"🥚"}}),
 B("Work and breaks","Work for a snack","🍩","manual",{min:15,label:"Work time",pic:"🧑‍🌾",style:"pizza",opts:{slices:6},then:{what:"Snack",pic:"🍩"}}),
 B("Work and breaks","Picture reveal reward","🐄","manual",{min:15,label:"Work time",pic:"🧑‍🌾",style:"reveal",opts:{revealPic:"🐄",tiles:12}}),
 B("Work and breaks","Stretch break","🤸","manual",{min:3,label:"Stretch break",pic:"🤸",style:"battery",opts:{cells:5,color:"#2bb673"}}),
 B("Work and breaks","Work on my own","📝","manual",{min:20,label:"Work on my own",pic:"📝",style:"wedge",opts:{face:"60"}}),
 B("Farm jobs","Feed the chickens","🐔","routine",{style:"steps",steps:[{what:"Get the feed bucket",pic:"🪣",min:2},{what:"Scoop the feed",pic:"🌾",min:2},{what:"Fill the feeder",pic:"🐔",min:3},{what:"Fill the water",pic:"💧",min:3},{what:"Close and latch the gate",pic:"🚪",min:1}],opts:{autoNext:false,names:true}}),
 B("Farm jobs","Collect eggs","🥚","routine",{style:"steps",steps:[{what:"Get the egg basket",pic:"🧺",min:1},{what:"Check each nest box",pic:"🪺",min:5},{what:"Pick up eggs gently",pic:"🥚",min:5},{what:"Count the eggs",pic:"🔢",min:2},{what:"Take eggs to the wash station",pic:"🚰",min:3}],opts:{autoNext:false,names:true}}),
 B("Farm jobs","Feed the goats","🐐","routine",{style:"steps",steps:[{what:"Check the feed chart",pic:"📋",min:2},{what:"Measure the hay",pic:"🌾",min:3},{what:"Fill the troughs",pic:"🐐",min:5},{what:"Fresh water",pic:"💧",min:3},{what:"Lock the gate",pic:"🔒",min:1}],opts:{autoNext:false,names:true}}),
 B("Farm jobs","Clean a stall","🪏","routine",{style:"steps",steps:[{what:"Boots and gloves on",pic:"🧤",min:2},{what:"Get the pitchfork and wheelbarrow",pic:"🪏",min:2},{what:"Scoop out old bedding",pic:"🪏",min:10},{what:"Dump at the compost pile",pic:"♻️",min:5},{what:"Spread fresh straw",pic:"🌾",min:5},{what:"Put tools away",pic:"🧰",min:2}],opts:{autoNext:false,names:true}}),
 B("Farm jobs","Water the garden","💧","routine",{style:"steps",steps:[{what:"Get the hose or watering can",pic:"🚿",min:2},{what:"Water each row",pic:"🌱",min:10},{what:"Check the soil is wet",pic:"👆",min:2},{what:"Roll up the hose",pic:"🌀",min:3}],opts:{autoNext:false,names:true}}),
 B("Farm jobs","Plant seeds","🌱","routine",{style:"steps",steps:[{what:"Dig a small hole",pic:"🕳️",min:2},{what:"Drop in the seeds",pic:"🌱",min:1},{what:"Cover with soil",pic:"🟫",min:1},{what:"Water gently",pic:"💧",min:1},{what:"Label the row",pic:"🏷️",min:2}],opts:{autoNext:false,names:true,speak:true}}),
 B("Farm jobs","Pull 10 weeds","🌿","manual",{min:10,label:"Pull weeds",pic:"🌿",style:"tokens",opts:{tokens:10,token:"🌿",tokDir:"remove",tokEmpty:"outline"}}),
 B("Farm jobs","Harvest vegetables","🥕","routine",{style:"steps",steps:[{what:"Get a harvest bin",pic:"🧺",min:2},{what:"Pick the ripe ones",pic:"🥕",min:15},{what:"Shake off the dirt",pic:"🫳",min:3},{what:"Rinse the vegetables",pic:"🚰",min:5},{what:"Weigh and write it down",pic:"⚖️",min:5}],opts:{autoNext:false,names:true}}),
 B("Farm jobs","Wash and pack produce","🥬","routine",{style:"steps",steps:[{what:"Wash hands and put on gloves",pic:"🧤",min:2},{what:"Rinse the produce",pic:"🚰",min:5},{what:"Sort good and bad",pic:"👀",min:5},{what:"Pack into bags or boxes",pic:"📦",min:5},{what:"Label and put in the cooler",pic:"🏷️",min:3}],opts:{autoNext:false,names:true}}),
 B("Farm jobs","Farm stand","🏪","routine",{style:"steps",steps:[{what:"Set out the produce",pic:"🥕",min:10},{what:"Put out price signs",pic:"🏷️",min:5},{what:"Greet customers",pic:"👋",min:20},{what:"Take payment and give change",pic:"💵",min:20},{what:"Bag the items",pic:"🛍️",min:5}],opts:{autoNext:false,names:true}}),
 B("Daily living","Wash hands","🧼","routine",{style:"steps",steps:[{what:"Wet hands",pic:"💧",min:0.25},{what:"Soap",pic:"🧼",min:0.25},{what:"Scrub for 20 seconds",pic:"🙌",min:0.5},{what:"Rinse",pic:"🚰",min:0.25},{what:"Dry",pic:"🧻",min:0.25}],opts:{autoNext:true,names:true,speak:true}}),
 B("Daily living","Restroom","🚻","routine",{style:"steps",steps:[{what:"Use the toilet",pic:"🚽",min:2},{what:"Wipe",pic:"🧻",min:0.5},{what:"Flush",pic:"💦",min:0.25},{what:"Fix clothes",pic:"👖",min:0.5},{what:"Wash hands",pic:"🧼",min:1}],opts:{autoNext:false,names:true}}),
 B("Daily living","Brush teeth","🪥","routine",{style:"steps",steps:[{what:"Toothpaste on brush",pic:"🪥",min:0.25},{what:"Top teeth",pic:"😁",min:1},{what:"Bottom teeth",pic:"😬",min:1},{what:"Spit and rinse",pic:"🚰",min:0.25},{what:"Rinse the brush",pic:"💧",min:0.25}],opts:{autoNext:true,names:true,speak:true}}),
 B("Daily living","Morning routine","🌅","routine",{style:"steps",steps:[{what:"Wake up",pic:"⏰",min:2},{what:"Restroom",pic:"🚽",min:3},{what:"Shower",pic:"🚿",min:10},{what:"Get dressed",pic:"👕",min:5},{what:"Brush teeth",pic:"🪥",min:3},{what:"Breakfast",pic:"🥣",min:15}],opts:{autoNext:false,names:true}}),
 B("Daily living","Shower","🚿","routine",{style:"steps",steps:[{what:"Get a towel",pic:"🛁",min:1},{what:"Warm water on",pic:"🚿",min:1},{what:"Wash hair",pic:"🧴",min:3},{what:"Wash body",pic:"🧼",min:3},{what:"Rinse off",pic:"🚿",min:2},{what:"Dry off",pic:"🛁",min:2}],opts:{autoNext:false,names:true,speak:true}}),
 B("Daily living","Dress for farm work","🥾","routine",{style:"steps",steps:[{what:"Work pants",pic:"👖",min:2},{what:"Long sleeves",pic:"👕",min:2},{what:"Jacket",pic:"🧥",min:1},{what:"Socks and work boots",pic:"🥾",min:3},{what:"Hat",pic:"🧢",min:0.5},{what:"Gloves",pic:"🧤",min:1}],opts:{autoNext:false,names:true}}),
 B("Daily living","Clean up after work","🧽","routine",{style:"steps",steps:[{what:"Boots off at the door",pic:"🥾",min:2},{what:"Brush off the boots",pic:"🧽",min:2},{what:"Hang up work clothes",pic:"🧥",min:2},{what:"Wash hands and face",pic:"🧼",min:3}],opts:{autoNext:false,names:true}}),
 B("Life skills","Make a sandwich","🥪","routine",{style:"steps",steps:[{what:"Wash hands",pic:"🧼",min:1},{what:"Get the bread",pic:"🍞",min:1},{what:"Add the fillings",pic:"🧀",min:3},{what:"Cut it",pic:"🔪",min:1},{what:"Clean up the counter",pic:"🧽",min:3}],opts:{autoNext:false,names:true}}),
 B("Life skills","Pack a lunch","🍱","routine",{style:"steps",steps:[{what:"Sandwich",pic:"🥪",min:3},{what:"Fruit",pic:"🍎",min:1},{what:"Water bottle",pic:"💧",min:1},{what:"Ice pack",pic:"🧊",min:0.5},{what:"Into the lunch bag",pic:"🎒",min:0.5}],opts:{autoNext:false,names:true}}),
 B("Life skills","Wash dishes","🍽️","routine",{style:"steps",steps:[{what:"Scrape plates into the trash",pic:"🗑️",min:2},{what:"Fill sink with soapy water",pic:"🫧",min:2},{what:"Scrub",pic:"🧽",min:8},{what:"Rinse",pic:"🚰",min:3},{what:"Dry and put away",pic:"🗄️",min:5}],opts:{autoNext:false,names:true}}),
 B("Life skills","Set the table","🍴","routine",{style:"steps",steps:[{what:"Plate",pic:"🍽️",min:1},{what:"Fork, knife, spoon",pic:"🍴",min:1},{what:"Cup",pic:"🥛",min:0.5},{what:"Napkin",pic:"🧻",min:0.5}],opts:{autoNext:false,names:true}}),
 B("Life skills","Wipe the tables","🧴","routine",{style:"steps",steps:[{what:"Clear the table",pic:"🍽️",min:2},{what:"Spray",pic:"🧴",min:1},{what:"Wipe",pic:"🧽",min:2},{what:"Throw away the trash",pic:"🗑️",min:1}],opts:{autoNext:false,names:true}}),
 B("Life skills","Do laundry","🧺","routine",{style:"steps",steps:[{what:"Sort lights and darks",pic:"🧺",min:3},{what:"Load the washer",pic:"🫧",min:2},{what:"Add soap and start",pic:"🧴",min:1},{what:"Move to the dryer",pic:"🌀",min:3},{what:"Fold and put away",pic:"👕",min:10}],opts:{autoNext:false,names:true}}),
 B("Life skills","Make the bed","🛏️","routine",{style:"steps",steps:[{what:"Pull up the sheet",pic:"🛏️",min:1},{what:"Pull up the blanket",pic:"🛏️",min:1},{what:"Pillow on top",pic:"🛌",min:0.5}],opts:{autoNext:false,names:true,speak:true}}),
 B("Life skills","Grocery shopping","🛒","routine",{style:"steps",steps:[{what:"Check the list",pic:"📝",min:2},{what:"Get a cart",pic:"🛒",min:1},{what:"Find each item",pic:"🥫",min:20},{what:"Pay",pic:"💳",min:5},{what:"Bag the groceries",pic:"🛍️",min:3}],opts:{autoNext:false,names:true}}),
 B("Calm down","Quiet space","🧘","manual",{min:5,label:"Quiet space",pic:"🧘",style:"sunset",opts:{chime:true}}),
 B("Calm down","Breathe in, breathe out","🌬️","manual",{min:2,label:"Breathe in, breathe out",pic:"🌬️",style:"candle",opts:{color:"#b9a6e0"}}),
 B("Calm down","Grow calm","🌻","manual",{min:3,label:"Calm body",pic:"🌻",style:"flower",opts:{color:"#e6c229"}}),
 B("Calm down","Calm-down steps","🌈","routine",{style:"steps",steps:[{what:"Stop",pic:"✋",min:0.25},{what:"Slow breaths",pic:"🌬️",min:1},{what:"Squeeze and let go",pic:"✊",min:1},{what:"Pick a calm tool",pic:"🎧",min:2},{what:"Ready to work",pic:"👍",min:0.5}],opts:{autoNext:true,names:true,speak:true}}),
 B("Calm down","Walk it off","🚶","manual",{min:5,label:"Take a walk",pic:"🚶",style:"race",opts:{racer:"🚶",goal:"🌳",color:"#58a55c"}}),
 B("Calm down","Quiet time","🤫","manual",{min:10,label:"Quiet time",pic:"🤫",style:"tokens",opts:{tokens:10,token:"🌙",tokDir:"remove",tokEmpty:"outline"}}),
 B("Crews and stations","3 farm stations","🧩","routine",{style:"timeline",steps:[{what:"Garden",pic:"🌱",min:20},{what:"Barn",pic:"🛖",min:20},{what:"Kitchen",pic:"🍳",min:20}],opts:{autoNext:true,chime:true,names:true}}),
 B("Crews and stations","Job rotation with clean-up","🔄","routine",{style:"timeline",steps:[{what:"Chickens",pic:"🐔",min:20},{what:"Clean up",pic:"🧹",min:5},{what:"Garden",pic:"🌱",min:20},{what:"Clean up",pic:"🧹",min:5},{what:"Goats",pic:"🐐",min:20},{what:"Clean up",pic:"🧹",min:5}],opts:{autoNext:true,chime:true,names:true}}),
 B("Crews and stations","Crew meeting","👥","manual",{min:10,label:"Crew meeting",pic:"👥",style:"ring"}),
 B("Crews and stations","Take turns (2 minutes each)","🔁","routine",{style:"firstthen",steps:[{what:"My turn",pic:"🙋",min:2},{what:"Your turn",pic:"👉",min:2},{what:"My turn",pic:"🙋",min:2},{what:"Your turn",pic:"👉",min:2}],opts:{autoNext:true,chime:true}}),
 B("Fun","Music break","🎵","manual",{min:3,label:"Music break",pic:"🎵",style:"tokens",opts:{tokens:12,token:"🎵",tokDir:"remove",tokEmpty:"outline"}}),
 B("Fun","Lunch and chat","🥪","manual",{min:30,label:"Lunch",pic:"🥪",style:"sunset"}),
 B("Fun","Mystery farm animal","🎁","manual",{min:5,label:"Mystery picture",pic:"🎁",style:"reveal",opts:{revealPic:"🐖",tiles:16}}),
 B("Farm and work looks","Mow the lawn","🌱","manual",{min:20,label:"Mow the lawn",pic:"🌱",style:"mow",opts:{color:"#e2453c"}}),
 B("Farm and work looks","Mow a heart","💚","manual",{min:15,label:"Mow the lawn",pic:"🌱",style:"mow",opts:{color:"#e2453c",mowArt:"heart"}}),
 B("Farm and work looks","Mow a word","🔤","manual",{min:15,label:"Mow the lawn",pic:"🌱",style:"mow",opts:{color:"#e2453c",mowArt:"word",mowWord:"FARM"}}),
 B("Farm and work looks","Power up","💡","manual",{min:5,label:"Work time",pic:"🧑‍🌾",style:"power",opts:{color:"#ffcf3f"}}),
 B("Farm and work looks","Charge up","🔌","manual",{min:10,label:"Break",pic:"☕",style:"charge",opts:{color:"#2bb673"}}),
 B("Farm and work looks","Fill the water bucket","🪣","manual",{min:5,label:"Water the animals",pic:"💧",style:"bucket",opts:{color:"#3b9ae0"}}),
 B("Farm and work looks","Stack the hay","🌾","manual",{min:15,label:"Barn chores",pic:"🌾",style:"hay"}),
 B("Farm and work looks","Grow sunflowers","🌻","manual",{min:20,label:"Garden work",pic:"🌱",style:"crops",opts:{growWhat:"sunflower"}}),
 B("Farm and work looks","Grow a pumpkin","🎃","manual",{min:20,label:"Work time",pic:"🧑‍🌾",style:"crops",opts:{growWhat:"pumpkin"}}),
 B("Farm and work looks","Magic beanstalk","🫛","manual",{min:15,label:"Work time",pic:"🧑‍🌾",style:"crops",opts:{growWhat:"beanstalk"}}),
 B("Pets","Feed the dog","🐶","manual",{min:10,label:"Work time",pic:"🧑‍🌾",style:"pet",opts:{pet:"🐶",petDo:"feed",color:"#e2453c"}}),
 B("Pets","Dog walk","🦮","manual",{min:10,label:"Walk time",pic:"🚶",style:"pet",opts:{pet:"🐶",petDo:"walk",color:"#2bb673"}}),
 B("Pets","Kitty nap","🐱","manual",{min:10,label:"Rest time",pic:"😴",style:"pet",opts:{pet:"🐱",petDo:"nap"}}),
 B("Pets","Bunny bath","🐰","manual",{min:5,label:"Clean up",pic:"🧽",style:"pet",opts:{pet:"🐰",petDo:"bath"}}),
 B("Pets","Walk the dog","🐕","manual",{min:5,label:"Take a walk",pic:"🚶",style:"race",opts:{racer:"🐕",goal:"🏠",color:"#58a55c"}}),
 B("Farm and work looks","Grow the corn","🌽","manual",{min:20,label:"Garden work",pic:"🌱",style:"crops"}),
 B("Farm and work looks","Laundry time","🫧","manual",{min:30,label:"Washing clothes",pic:"🧺",style:"washer",opts:{color:"#5b8def"}}),
 B("Fun","Stopwatch","⏱️","manual",{min:5,label:"How long?",pic:"⏱️",style:"stopwatch",opts:{color:"#1d1626"}}),
 B("Fun","Body scan break","🧘","manual",{min:5,label:"Body scan",pic:"🧘",style:"ring",video:"",opts:{color:"#9b6fd1"}})
];
const BANK_C=[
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
 B("Class games and fun","Stopwatch","⏱️","manual",{min:5,label:"How long?",pic:"⏱️",style:"stopwatch",opts:{color:"#1d1626"}}),
 B("Class games and fun","Body scan break","🧘","manual",{min:5,label:"Body scan",pic:"🧘",style:"ring",video:"",opts:{color:"#9b6fd1"}}),
 B("More looks","Mow a word","🔤","manual",{min:10,label:"Work time",pic:"✏️",style:"mow",opts:{color:"#e2453c",mowArt:"word",mowWord:"BREAK"}}),
 B("More looks","Mow a heart","💚","manual",{min:10,label:"Work time",pic:"✏️",style:"mow",opts:{color:"#e2453c",mowArt:"heart"}}),
 B("More looks","Grow sunflowers","🌻","manual",{min:15,label:"Work time",pic:"✏️",style:"crops",opts:{growWhat:"sunflower"}}),
 B("More looks","Magic beanstalk","🫛","manual",{min:15,label:"Work time",pic:"✏️",style:"crops",opts:{growWhat:"beanstalk"}}),
 B("More looks","Grow a pumpkin","🎃","manual",{min:15,label:"Work time",pic:"✏️",style:"crops",opts:{growWhat:"pumpkin"}}),
 B("More looks","Power up","💡","manual",{min:5,label:"Work time",pic:"✏️",style:"power",opts:{color:"#ffcf3f"}}),
 B("More looks","Charge up","🔌","manual",{min:5,label:"Break",pic:"🧸",style:"charge",opts:{color:"#2bb673"}}),
 B("More looks","Stack the hay","🌾","manual",{min:10,label:"Clean up",pic:"🧹",style:"hay"}),
 B("More looks","Fill the bucket","🪣","manual",{min:5,label:"Work time",pic:"✏️",style:"bucket",opts:{color:"#3b9ae0"}}),
 B("Pets","Feed the dog","🐶","manual",{min:10,label:"Work time",pic:"✏️",style:"pet",opts:{pet:"🐶",petDo:"feed",color:"#e2453c"}}),
 B("Pets","Dog walk","🦮","manual",{min:10,label:"Walk time",pic:"🚶",style:"pet",opts:{pet:"🐶",petDo:"walk",color:"#2bb673"}}),
 B("Pets","Kitty nap","🐱","manual",{min:10,label:"Rest time",pic:"😴",style:"pet",opts:{pet:"🐱",petDo:"nap"}}),
 B("Pets","Bunny bath","🐰","manual",{min:5,label:"Clean up",pic:"🧹",style:"pet",opts:{pet:"🐰",petDo:"bath"}}),
 B("Pets","Walk the dog","🐕","manual",{min:3,label:"Line up",pic:"🚶",style:"race",opts:{racer:"🐕",goal:"🏠",color:"#58a55c"}})
];
/* which content this copy uses (⚙️ Settings → Content): classroom or adult & farm */
const PACK=(window.VS&&VS.pack&&VS.pack())||"classroom";
const STARTERS=PACK==="farm"?STARTERS_F:STARTERS_C;
const BANK_H=[
 B("🎄 Holiday","Santa's sleigh","🛷","manual",{min:5,label:"Clean up",pic:"🧹",style:"race",opts:{racer:"🛷",goal:"🏠",color:"#e2453c"}}),
 B("🎄 Holiday","Reindeer race","🦌","manual",{min:3,label:"Line up",pic:"🚶",style:"race",opts:{racer:"🦌",goal:"🎄",color:"#58c96b"}}),
 B("🎄 Holiday","Earn 5 presents","🎁","manual",{min:10,label:"Work time",pic:"✏️",style:"tokens",opts:{tokens:5,token:"🎁"}}),
 B("🎄 Holiday","Gingerbread countdown","🍪","manual",{min:5,label:"Snack time",pic:"🍪",style:"tokens",opts:{tokens:8,token:"🍪",tokDir:"remove",tokEmpty:"outline"}}),
 B("🎄 Holiday","Light up the tree","🎄","manual",{min:10,label:"Work time",pic:"✏️",style:"reveal",opts:{revealPic:"🎄",tiles:12,fx:"lights"}}),
 B("🎄 Holiday","Candy cane timer","🍬","manual",{min:5,label:"Break",pic:"☕",style:"wedge",opts:{face:"60",color:"#e2453c",fill:"candycane"}}),
 B("🎄 Holiday","Snowy calm down","❄️","manual",{min:3,label:"Calm body",pic:"⛄",style:"sunset",opts:{fx:"snow",chime:true}}),
 B("🎄 Holiday","Hot cocoa break","☕","routine",{style:"firstthen",steps:[{what:"Work",pic:"✏️",min:15},{what:"Hot cocoa",pic:"☕",min:5}],opts:{autoNext:true,chime:true}}),
 B("🎄 Holiday","Light the menorah","🕎","manual",{min:8,label:"Quiet time",pic:"🕎",style:"tokens",opts:{tokens:8,token:"🕯️"}}),
 B("🎄 Holiday","Decorate the tree","🎄","routine",{style:"steps",steps:[{what:"Lights",pic:"💡",min:3},{what:"Ornaments",pic:"🔴",min:5},{what:"Tinsel",pic:"✨",min:2},{what:"Star on top",pic:"⭐",min:1}],opts:{autoNext:false,names:true}}),
 B("🎄 Holiday","Wrap a present","🎁","routine",{style:"steps",steps:[{what:"Box in the middle",pic:"📦",min:1},{what:"Fold the paper",pic:"📜",min:2},{what:"Tape it",pic:"🩹",min:2},{what:"Add a bow",pic:"🎀",min:1},{what:"Write the tag",pic:"🏷️",min:1}],opts:{autoNext:false,names:true}}),
 B("🎄 Holiday","Bake cookies","🍪","routine",{style:"steps",steps:[{what:"Wash hands",pic:"🧼",min:1},{what:"Mix the dough",pic:"🥣",min:5},{what:"Roll it out",pic:"🫓",min:3},{what:"Cut shapes",pic:"⭐",min:5},{what:"Bake",pic:"🔥",min:10},{what:"Let them cool",pic:"❄️",min:10},{what:"Decorate",pic:"🍬",min:10}],opts:{autoNext:false,names:true}}),
 B("🎄 Holiday","Bundle up for snow","🧤","routine",{style:"steps",steps:[{what:"Snow pants",pic:"👖",min:2},{what:"Boots",pic:"🥾",min:2},{what:"Coat",pic:"🧥",min:2},{what:"Hat",pic:"🧢",min:1},{what:"Scarf",pic:"🧣",min:1},{what:"Mittens",pic:"🧤",min:1}],opts:{autoNext:false,names:true,speak:true}}),
 B("🎄 Holiday","Write a holiday card","💌","routine",{style:"steps",steps:[{what:"Write who it's to",pic:"✏️",min:2},{what:"Write a kind message",pic:"💬",min:4},{what:"Sign your name",pic:"🖊️",min:1},{what:"Put it in the envelope",pic:"✉️",min:1}],opts:{autoNext:false,names:true}})
];
const BANK=(PACK==="farm"?BANK_F:BANK_C).concat(window.VS&&VS.holiday&&VS.holiday()?BANK_H:[]);
/* makes a timer from a bank item */
function fromBank(b){const p=JSON.parse(JSON.stringify(b));delete p.g;p.id=uid();p.bk=b.name;p.opts=p.opts||{};return p}
function presets(){const l=jget("td:timerPresets",null);if(Array.isArray(l)){l.forEach(t=>{if(t&&/^\d+(\.\d+)?-minute timer$/i.test(t.name||""))t.name="Timer"});return l}if(Array.isArray(window.TD_TIMERS))return JSON.parse(JSON.stringify(window.TD_TIMERS));return JSON.parse(JSON.stringify(STARTERS))}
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
 return[{what:P.label||P.name||"Timer",pic:P.pic||"⏱️",sec:P.style==="stopwatch"?86400:Math.round((+P.min||5)*60)}]}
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

/* ---------- mowing words and shapes: single-stroke letters on a 4 x 6 grid ---------- */
const MOWO=[[1,0],[3,0],[4,1],[4,5],[3,6],[1,6],[0,5],[0,1],[1,0]],MOWP=[[0,6],[0,0],[3,0],[4,1],[4,2],[3,3],[0,3]];
const MOWF={A:[[[0,6],[0,2],[2,0],[4,2],[4,6]],[[0,3.5],[4,3.5]]],B:[[[0,6],[0,0],[3,0],[4,1],[4,2],[3,3],[0,3]],[[3,3],[4,4],[4,5],[3,6],[0,6]]],
 C:[[[4,1],[3,0],[1,0],[0,1],[0,5],[1,6],[3,6],[4,5]]],D:[[[0,0],[0,6],[3,6],[4,5],[4,1],[3,0],[0,0]]],E:[[[4,0],[0,0],[0,6],[4,6]],[[0,3],[3,3]]],
 F:[[[4,0],[0,0],[0,6]],[[0,3],[3,3]]],G:[[[4,1],[3,0],[1,0],[0,1],[0,5],[1,6],[3,6],[4,5],[4,3],[2,3]]],H:[[[0,0],[0,6]],[[0,3],[4,3]],[[4,0],[4,6]]],
 I:[[[1,0],[3,0]],[[2,0],[2,6]],[[1,6],[3,6]]],J:[[[4,0],[4,5],[3,6],[1,6],[0,5]]],K:[[[0,0],[0,6]],[[4,0],[0,3.5]],[[1.2,2.8],[4,6]]],L:[[[0,0],[0,6],[4,6]]],
 M:[[[0,6],[0,0],[2,3],[4,0],[4,6]]],N:[[[0,6],[0,0],[4,6],[4,0]]],O:[MOWO],P:[MOWP],Q:[MOWO,[[2.5,4.5],[4,6]]],R:[MOWP,[[2,3],[4,6]]],
 S:[[[4,1],[3,0],[1,0],[0,1],[0,2],[1,3],[3,3],[4,4],[4,5],[3,6],[1,6],[0,5]]],T:[[[0,0],[4,0]],[[2,0],[2,6]]],U:[[[0,0],[0,5],[1,6],[3,6],[4,5],[4,0]]],
 V:[[[0,0],[2,6],[4,0]]],W:[[[0,0],[1,6],[2,3],[3,6],[4,0]]],X:[[[0,0],[4,6]],[[4,0],[0,6]]],Y:[[[0,0],[2,3],[4,0]],[[2,3],[2,6]]],Z:[[[0,0],[4,0],[0,6],[4,6]]],
 0:[MOWO],1:[[[1,1],[2,0],[2,6]],[[1,6],[3,6]]],2:[[[0,1],[1,0],[3,0],[4,1],[4,2],[0,6],[4,6]]],3:[[[0,1],[1,0],[3,0],[4,1],[4,2],[3,3],[1.5,3]],[[3,3],[4,4],[4,5],[3,6],[1,6],[0,5]]],
 4:[[[3,6],[3,0],[0,4],[4,4]]],5:[[[4,0],[0,0],[0,3],[3,3],[4,4],[4,5],[3,6],[0,6]]],6:[[[3,0],[1,0],[0,1],[0,5],[1,6],[3,6],[4,5],[4,4],[3,3],[0,3]]],
 7:[[[0,0],[4,0],[1.5,6]]],8:[[[1,3],[0,2],[0,1],[1,0],[3,0],[4,1],[4,2],[3,3],[1,3],[0,4],[0,5],[1,6],[3,6],[4,5],[4,4],[3,3]]],
 9:[[[4,3],[1,3],[0,2],[0,1],[1,0],[3,0],[4,1],[4,5],[3,6],[1,6]]],"!":[[[2,0],[2,4]],[[2,5.6],[2,6]]],"?":[[[0,1],[1,0],[3,0],[4,1],[4,2],[2,3.5],[2,4.3]],[[2,5.6],[2,6]]],
 "-":[[[0.5,3],[3.5,3]]],"+":[[[2,1.5],[2,4.5]],[[0.5,3],[3.5,3]]]};
const MOWSHAPES={
 heart:()=>[Array.from({length:49},(_,i)=>{const t=i/48*Math.PI*2;return[16*Math.sin(t)**3,-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))]})],
 star:()=>[Array.from({length:11},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,r=i%2?4:10;return[Math.cos(a)*r,Math.sin(a)*r]})],
 smile:()=>[Array.from({length:41},(_,i)=>{const a=-Math.PI/2+i/40*Math.PI*2;return[Math.cos(a)*10,Math.sin(a)*10]}),[[-3.5,-4],[-3.5,-1.5]],[[3.5,-4],[3.5,-1.5]],Array.from({length:13},(_,i)=>{const a=Math.PI*(.15+.7*i/12);return[Math.cos(a)*6,Math.sin(a)*6]})],
 check:()=>[[[0,5],[3,8],[9,1]]],
 spiral:()=>[Array.from({length:121},(_,i)=>{const a=i/120*Math.PI*6,r=.6+i*.08;return[Math.cos(a)*r,Math.sin(a)*r]})],
 house:()=>[[[0,10],[0,4],[5,0],[10,4],[10,10],[0,10]],[[4,10],[4,6.5],[6,6.5],[6,10]]],
 sun:()=>[Array.from({length:25},(_,i)=>{const a=i/24*Math.PI*2;return[Math.cos(a)*5,Math.sin(a)*5]}),...[0,1,2,3,4,5,6,7].map(k=>{const a=k/8*Math.PI*2;return[[Math.cos(a)*7.5,Math.sin(a)*7.5],[Math.cos(a)*10.5,Math.sin(a)*10.5]]})]};
/* strokes (in lawn pixels) for a word or shape, fitted inside the box */
function mowStrokes(O,box){let S=[];const what=O.mowArt||"none";
 if(what==="word"){const word=String(O.mowWord||"HI").toUpperCase().slice(0,10).trim()||"HI";
  let lines=[word];if(word.length>5){const sp=word.indexOf(" ");if(sp>0)lines=[word.slice(0,sp),word.slice(sp+1).trim()];else{const h=Math.ceil(word.length/2);lines=[word.slice(0,h),word.slice(h)]}}
  const adv=5.4;lines.forEach((ln,li)=>{let x=0;for(const ch of ln){const g=MOWF[ch];if(g)g.forEach(st=>S.push(st.map(([a,b])=>[x+a,li*8+b])));x+=ch===" "?3:adv}});}
 else S=(MOWSHAPES[what]||MOWSHAPES.heart)();
 let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;S.forEach(st=>st.forEach(([a,b])=>{x0=Math.min(x0,a);y0=Math.min(y0,b);x1=Math.max(x1,a);y1=Math.max(y1,b)}));
 const w=Math.max(1,x1-x0),h=Math.max(1,y1-y0),s=Math.min(box.w*.86/w,box.h*.8/h),ox=box.x+(box.w-w*s)/2-x0*s,oy=box.y+(box.h-h*s)/2-y0*s;
 return{s,strokes:S.map(st=>st.map(([a,b])=>[ox+a*s,oy+b*s])),unit:what==="word"?s:s*1.6}}
function mowDraw(M,O,X0,Y0,W,H){const g=1-frac(M),run=M.cur&&M.run&&g<1,now=Date.now();
 const{strokes,unit}=mowStrokes(O,{x:X0,y:Y0,w:W,h:H}),bw=Math.max(5,Math.min(16,unit*1.05));
 /* one route: cutting strokes plus driving between them (counts half) */
 const legs=[];let prev=null;strokes.forEach(st=>{if(prev)legs.push({p:[prev,st[0]],cut:false});legs.push({p:st,cut:true});prev=st[st.length-1]});
 const len=p=>{let d=0;for(let i=1;i<p.length;i++)d+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return d};
 const wt=legs.map(l=>len(l.p)*(l.cut?1:.5)),tot=wt.reduce((a,b)=>a+b,0)||1;let rem=g*tot;
 let cutPaths=[],mx=strokes[0][0][0],my=strokes[0][0][1],ang=0;
 for(let li=0;li<legs.length;li++){const L=legs[li],full=wt[li];const f=full?Math.min(1,rem/full):1;
  const p=L.p;let d=len(p)*f,out=[p[0]];mx=p[0][0];my=p[0][1];
  for(let i=1;i<p.length;i++){const sd=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(sd>0)ang=Math.atan2(p[i][1]-p[i-1][1],p[i][0]-p[i-1][0]);
   if(d>=sd){out.push(p[i]);d-=sd;mx=p[i][0];my=p[i][1]}else{const q=[p[i-1][0]+(p[i][0]-p[i-1][0])*(sd?d/sd:0),p[i-1][1]+(p[i][1]-p[i-1][1])*(sd?d/sd:0)];out.push(q);mx=q[0];my=q[1];d=0;break}}
  if(L.cut&&out.length>1)cutPaths.push(out);rem-=full;if(rem<=0)break}
 const pth=p=>"M"+p.map(q=>q[0].toFixed(1)+" "+q[1].toFixed(1)).join(" L");
 let tufts="";for(let y=Y0+10;y<Y0+H;y+=10)for(let x=X0+4+(y/10%2)*4;x<X0+W-3;x+=9)tufts+=`<path d="M${x} ${y} l2 -9 l2 9" stroke="#2b6e36" stroke-width="1.4" fill="none"/>`;
 const guide=strokes.map(st=>`<path d="${pth(st)}" stroke="#9bd87a" stroke-opacity=".28" stroke-width="${(bw*.5).toFixed(1)}" stroke-dasharray="2 5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`).join("");
 const cut=cutPaths.map(p=>`<path d="${pth(p)}" stroke="#9bd87a" stroke-width="${bw.toFixed(1)}" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="${pth(p)}" stroke="#b5e69a" stroke-width="${(bw*.35).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity=".6"/>`).join("");
 const deg=ang*180/Math.PI,left=Math.cos(ang)<-1e-6,k=Math.max(.62,Math.min(1.1,bw/11));
 const tf=left?`translate(${mx.toFixed(1)} ${my.toFixed(1)}) rotate(${(deg-180).toFixed(1)}) scale(${-k} ${k})`:`translate(${mx.toFixed(1)} ${my.toFixed(1)}) rotate(${deg.toFixed(1)}) scale(${k} ${k})`;
 const bounce=run?(Math.floor(now/250)%2?.8:-.8):0;
 const clip=run?[0,1,2].map(j=>{const s=(now/120+j*5)%14;return `<circle cx="${(-18-s).toFixed(1)}" cy="${(-5-((s*7)%9)+bounce).toFixed(1)}" r="1.8" fill="#6fbf4d"/>`}).join(""):"";
 const mower=`<g transform="${tf}">${clip}<g transform="translate(0 ${bounce})"><path d="M-26 -22 L-12 -6" stroke="#333" stroke-width="3" stroke-linecap="round"/><path d="M-30 -24 h8" stroke="#333" stroke-width="4" stroke-linecap="round"/><rect x="-14" y="-10" width="28" height="14" rx="5" fill="${O.color}"/><rect x="-8" y="-15" width="12" height="7" rx="2" fill="#444"/><circle cx="-9" cy="6" r="5" fill="#222"/><circle cx="10" cy="6" r="5" fill="#222"/><circle cx="-9" cy="6" r="2" fill="#bbb"/><circle cx="10" cy="6" r="2" fill="#bbb"/></g></g>`;
 return `<rect x="${X0}" y="${Y0}" width="${W}" height="${H}" fill="#3f8f4a"/>${tufts}${guide}${cut}${mower}`}
/* ---------- 🎨 fills: patterns and moving colors for the timer's colored part ---------- */
const FILLS={solid:["Solid","🟥"],shine:["Shiny","💎"],rainbow:["Rainbow","🌈"],glitter:["Glitter","✨"],stripes:["Candy stripes","🍬"],dots:["Polka dots","⚪"],galaxy:["Galaxy","🌌"],waves:["Water","🌊"],plaid:["Plaid","🧣"],candycane:["Candy cane","🍬"]};
function shade(h,t){const m=/^#?([0-9a-f]{6})$/i.exec(h||"");if(!m)return h;const n=parseInt(m[1],16),C=[n>>16,n>>8&255,n&255].map(v=>Math.round(t>0?v+(255-v)*t:v*(1+t)));return "#"+C.map(v=>v.toString(16).padStart(2,"0")).join("")}
function fillFx(html,O){const f=O.fill||"solid",c=O.color;if(f==="solid"||!FILLS[f]||!/^#[0-9a-f]{6}$/i.test(c||""))return html;
 const t=Date.now()/1000,id="ttf-"+f+"-"+c.slice(1),L=shade(c,.45),D=shade(c,-.3),ang=(t*24)%360,sh=((t*10)%20).toFixed(1);
 let defs="",css="";
 if(f==="shine"){defs=`<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${L}"/><stop offset="${(.3+.25*Math.sin(t*1.5)).toFixed(2)}" stop-color="#fff"/><stop offset=".6" stop-color="${c}"/><stop offset="1" stop-color="${D}"/></linearGradient>`;css=`linear-gradient(135deg,${L},#fff ${Math.round(30+25*Math.sin(t*1.5))}%,${c} 60%,${D})`}
 else if(f==="rainbow"){const R=["#ff5e5e","#ffb43d","#ffe14d","#58c96b","#4d96ff","#9b6fd1","#ff5e9b"];defs=`<linearGradient id="${id}" gradientTransform="rotate(${ang.toFixed(0)} .5 .5)">${R.map((x,i)=>`<stop offset="${(i/(R.length-1)).toFixed(2)}" stop-color="${x}"/>`).join("")}</linearGradient>`;css=`linear-gradient(${ang.toFixed(0)}deg,${R.join(",")})`}
 else if(f==="glitter"){let s="";let seed=Math.floor(t*2);const rnd=()=>{seed=(seed*9301+49297)%233280;return seed/233280};for(let i=0;i<9;i++)s+=`<circle cx="${(rnd()*16).toFixed(1)}" cy="${(rnd()*16).toFixed(1)}" r="${(.5+rnd()*1.3).toFixed(1)}" fill="${i%3?"#fff":"#ffe680"}" opacity="${(.5+rnd()*.5).toFixed(2)}"/>`;
  defs=`<pattern id="${id}" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="${c}"/><rect width="16" height="16" fill="${L}" opacity=".25"/>${s}</pattern>`;css=`radial-gradient(circle,#fff 0 1.2px,transparent 2px) ${sh}px 3px/11px 13px,radial-gradient(circle,#ffe680 0 1px,transparent 1.8px) 5px ${sh}px/17px 9px,${c}`}
 else if(f==="stripes"){defs=`<pattern id="${id}" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45) translate(${sh} 0)"><rect width="14" height="14" fill="${c}"/><rect width="7" height="14" fill="${L}"/></pattern>`;css=`repeating-linear-gradient(45deg,${c} 0 8px,${L} 8px 16px) ${sh}px 0/auto`}
 else if(f==="dots"){defs=`<pattern id="${id}" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="translate(${(sh/2).toFixed(1)} ${(sh/2).toFixed(1)})"><rect width="14" height="14" fill="${c}"/><circle cx="7" cy="7" r="3" fill="#fff" opacity=".85"/></pattern>`;css=`radial-gradient(circle,rgba(255,255,255,.85) 0 4px,transparent 4.5px) ${sh}px ${sh}px/16px 16px,${c}`}
 else if(f==="galaxy"){let s="";let seed=Math.floor(t*1.5);const rnd=()=>{seed=(seed*9301+49297)%233280;return seed/233280};for(let i=0;i<10;i++)s+=`<circle cx="${(rnd()*40).toFixed(1)}" cy="${(rnd()*40).toFixed(1)}" r="${(.3+rnd()*.9).toFixed(1)}" fill="#fff" opacity="${(.4+rnd()*.6).toFixed(2)}"/>`;
  defs=`<pattern id="${id}" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#1b1442"/><circle cx="10" cy="12" r="14" fill="${c}" opacity=".45"/><circle cx="32" cy="30" r="12" fill="#4d96ff" opacity=".35"/>${s}</pattern>`;css=`radial-gradient(circle at 25% 30%,${c}99,transparent 45%),radial-gradient(circle at 75% 70%,#4d96ff88,transparent 45%),radial-gradient(circle,#fff 0 1px,transparent 1.6px) ${sh}px 0/13px 11px,#1b1442`}
 else if(f==="waves"){const y=(4+2*Math.sin(t*2)).toFixed(1);defs=`<pattern id="${id}" width="24" height="12" patternUnits="userSpaceOnUse" patternTransform="translate(${sh} 0)"><rect width="24" height="12" fill="${c}"/><path d="M0 ${y} q6 -4 12 0 t12 0" stroke="${L}" stroke-width="2.5" fill="none"/></pattern>`;css=`radial-gradient(ellipse 10px 4px at 50% 100%,transparent 70%,${L} 72% 85%,transparent 87%) ${sh}px 0/20px 10px,${c}`}
 else if(f==="candycane"){defs=`<pattern id="${id}" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45) translate(${sh} 0)"><rect width="16" height="16" fill="#fff"/><rect width="8" height="16" fill="${c}"/><rect x="8" width="1.5" height="16" fill="#58c96b" opacity=".7"/></pattern>`;css=`repeating-linear-gradient(45deg,${c} 0 9px,#fff 9px 18px) ${sh}px 0/auto`}
 else if(f==="plaid"){defs=`<pattern id="${id}" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="${c}"/><rect y="7" width="20" height="6" fill="${D}" opacity=".55"/><rect x="7" width="6" height="20" fill="${D}" opacity=".55"/><path d="M0 10 h20 M10 0 v20" stroke="${L}" stroke-width="1"/></pattern>`;css=`linear-gradient(90deg,transparent 7px,${D}88 7px 13px,transparent 13px) 0 0/20px 20px,linear-gradient(transparent 7px,${D}88 7px 13px,transparent 13px) 0 0/20px 20px,${c}`}
 const re=new RegExp("(fill|stroke)=\"("+c+")\"","gi");
 let out=html.replace(re,(m,a)=>`${a}="url(#${id})"`).replace(new RegExp("background:\\s*"+c,"gi"),"background:"+css);
 if(out!==html&&defs)out=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${defs}</defs></svg>`+out;
 return out}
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
 stopwatch(M,O){const up=M.cur?M.total-M.left:0;return `<div class="tt-digital" style="color:${O.color}">${mmss(up)}</div>`},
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
   :`<div class="tt-ftt ${under?"big":""} tt-s-${k}">${fillFx((DRAW[k]||DRAW.wedge)(M,Object.assign({},O,{label:false})),O)}</div>`;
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
 /* ---------- farm, work and life-skills looks ---------- */
 mow(M,O){if(O.mowArt&&O.mowArt!=="none")return svgBox(`<rect x="0" y="0" width="200" height="200" rx="22" fill="#cdeefe"/><circle cx="168" cy="26" r="14" fill="#ffcf3f"/><path d="M0 54 h200" stroke="#a4532c" stroke-width="3"/>${[12,40,68,96,124,152,180].map(x=>`<rect x="${x}" y="36" width="6" height="20" fill="#fff" stroke="#c9b79c"/>`).join("")}<path d="M0 42 h200" stroke="#fff" stroke-width="3"/><rect x="12" y="56" width="176" height="128" rx="6" fill="#2b6e36"/>${mowDraw(M,O,14,58,172,124)}`,2);const g=1-frac(M),L=4,X0=14,W=172,Y0=58,LH=31,pos=Math.min(L,g*L),k=Math.min(L-1,Math.floor(pos)),t=pos>=L?1:pos-k,run=M.cur&&M.run&&g<1,now=Date.now();
  let lanes="",tufts="";
  for(let i=0;i<L;i++){const y=Y0+i*LH,rtl=i%2===1;
   const cut=i<k||pos>=L?W:i===k?t*W:0;const cx=rtl?X0+W-cut:X0;
   lanes+=`<rect x="${X0}" y="${y}" width="${W}" height="${LH}" fill="#3f8f4a"/>`;
   if(cut>0)lanes+=`<rect x="${cx.toFixed(1)}" y="${y}" width="${cut.toFixed(1)}" height="${LH}" fill="${i%2?"#9bd87a":"#8acb68"}"/>`;
   for(let x=X0+5;x<X0+W-2;x+=9){const mown=rtl?x>X0+W-cut:x<X0+cut;if(!mown)tufts+=`<path d="M${x} ${y+LH-3} l2 -12 l2 12 M${x+3} ${y+LH-3} l3 -9" stroke="#2b6e36" stroke-width="1.6" fill="none"/>`}}
  const art=mowArt(O,X0,Y0,W,L*LH);let artG="";
  if(art){const id="mw"+(++MOWN);let cl="";for(let i=0;i<L;i++){const y=Y0+i*LH,rtl=i%2===1,cut=i<k||pos>=L?W:i===k?t*W:0;if(cut>0)cl+=`<rect x="${(rtl?X0+W-cut:X0).toFixed(1)}" y="${y}" width="${cut.toFixed(1)}" height="${LH}"/>`}
   artG=`<defs><clipPath id="${id}">${cl||'<rect width="0" height="0"/>'}</clipPath></defs><g clip-path="url(#${id})">${art}</g>`}
  const lane=pos>=L?L-1:k,rtl=lane%2===1,mx=pos>=L?(rtl?X0:X0+W):(rtl?X0+W-t*W:X0+t*W),my=Y0+lane*LH+LH/2,dir=rtl?-1:1;
  const mxs=Math.max(X0+18,Math.min(X0+W-18,mx));const bounce=run?(Math.floor(now/250)%2?1:-1):0;
  const clip=run?[0,1,2].map(j=>{const s=(now/120+j*5)%14;return `<circle cx="${(mxs-dir*(20+s)).toFixed(1)}" cy="${(my-6-((s*7)%9)).toFixed(1)}" r="1.8" fill="#6fbf4d"/>`}).join(""):"";
  const mower=`<g transform="translate(${mxs.toFixed(1)} ${(my+bounce*.6).toFixed(1)}) scale(${dir*1.35} 1.35)"><path d="M-26 -22 L-12 -6" stroke="#333" stroke-width="3" stroke-linecap="round"/><path d="M-30 -24 h8" stroke="#333" stroke-width="4" stroke-linecap="round"/><rect x="-14" y="-10" width="28" height="14" rx="5" fill="${O.color}"/><rect x="-8" y="-15" width="12" height="7" rx="2" fill="#444"/><circle cx="-9" cy="6" r="5" fill="#222"/><circle cx="10" cy="6" r="5" fill="#222"/><circle cx="-9" cy="6" r="2" fill="#bbb"/><circle cx="10" cy="6" r="2" fill="#bbb"/></g>`;
  return svgBox(`<rect x="0" y="0" width="200" height="200" rx="22" fill="#cdeefe"/><circle cx="168" cy="26" r="14" fill="#ffcf3f"/><path d="M0 54 h200" stroke="#a4532c" stroke-width="3"/>${[12,40,68,96,124,152,180].map(x=>`<rect x="${x}" y="36" width="6" height="20" fill="#fff" stroke="#c9b79c"/>`).join("")}<path d="M0 42 h200" stroke="#fff" stroke-width="3"/>
   <rect x="${X0-2}" y="${Y0-2}" width="${W+4}" height="${L*LH+4}" rx="6" fill="#2b6e36"/>${lanes}${artG}${tufts}${clip}${mower}`,2)},
 power(M,O){const g=1-frac(M),done=M.after||g>=.999,pts=[[30,150],[30,110],[80,110],[80,160],[130,160],[130,120],[100,120],[100,84]];
  const seg=[];let tot=0;for(let i=1;i<pts.length;i++){const d=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);seg.push(d);tot+=d}
  let rem=g*tot,sx=pts[0][0],sy=pts[0][1];for(let i=0;i<seg.length;i++){if(rem<=seg[i]){const f=seg[i]?rem/seg[i]:0;sx=pts[i][0]+(pts[i+1][0]-pts[i][0])*f;sy=pts[i][1]+(pts[i+1][1]-pts[i][1])*f;break}rem-=seg[i];sx=pts[i+1][0];sy=pts[i+1][1]}
  const P=pts.map(p=>p.join(" ")).join(" L"),lit=done?1:g*.35,fl=M.cur&&M.run?(Date.now()/150|0)%2:0;
  return svgBox(`<rect x="0" y="0" width="200" height="200" rx="22" fill="${done?"#3a3256":"#2a2440"}"/>
   ${done?`<circle cx="100" cy="52" r="58" fill="#ffe680" opacity=".25"/>${[0,1,2,3,4,5,6,7].map(k=>{const a=k/8*Math.PI*2;return `<path d="M${(100+Math.cos(a)*40).toFixed(1)} ${(52+Math.sin(a)*40).toFixed(1)} L${(100+Math.cos(a)*54).toFixed(1)} ${(52+Math.sin(a)*54).toFixed(1)}" stroke="#ffe680" stroke-width="4" stroke-linecap="round"/>`}).join("")}`:""}
   <rect x="14" y="146" width="32" height="42" rx="6" fill="#f4f1ea"/><rect x="22" y="156" width="4" height="10" rx="1" fill="#555"/><rect x="34" y="156" width="4" height="10" rx="1" fill="#555"/><circle cx="30" cy="176" r="3" fill="#555"/>
   <path d="M${P}" fill="none" stroke="#5b5470" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
   <path d="M${P}" fill="none" stroke="${O.color}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" pathLength="100" stroke-dasharray="${(g*100).toFixed(2)} 200"/>
   ${!done&&g>0?`<path d="M${sx-9} ${sy-9} l6 7 l-4 2 l8 9 l-3 -8 l4 -2z" fill="#fff8b0" transform="rotate(${fl?15:-10} ${sx} ${sy})"/><circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="${fl?7:5}" fill="#fff8b0" opacity=".9"/>`:""}
   <rect x="90" y="78" width="20" height="10" rx="2" fill="#9a9a9a"/><rect x="88" y="70" width="24" height="10" rx="3" fill="#b5b5b5"/>
   <path d="M100 18 a26 26 0 0 1 16 46 v6 h-32 v-6 a26 26 0 0 1 16 -46z" fill="#ffe680" fill-opacity="${lit.toFixed(2)}" stroke="#ddd" stroke-width="3"/><path d="M93 62 v-16 l7 6 l7 -6 v16" fill="none" stroke="${done?"#e6a700":"#aaa"}" stroke-width="2"/>`,2)},
 charge(M,O){const g=1-frac(M),done=M.after||g>=.999,pct=Math.round(g*100),H=118,h=H*g,fl=M.cur&&M.run?(Date.now()/400|0)%2:1;
  return svgBox(`<rect x="58" y="10" width="84" height="160" rx="16" fill="#1d1626"/><rect x="66" y="24" width="68" height="132" rx="6" fill="#f4f4f8"/><rect x="88" y="15" width="24" height="4" rx="2" fill="#555"/>
   <rect x="80" y="36" width="40" height="${H}" rx="6" fill="none" stroke="#999" stroke-width="3"/><rect x="92" y="31" width="16" height="6" rx="2" fill="#999"/>
   <rect x="83" y="${(36+3+(H-6)*(1-g)).toFixed(1)}" width="34" height="${((H-6)*g).toFixed(1)}" rx="4" fill="${g<.2?"#e2453c":g<.5?"#f2b33d":O.color}"/>
   ${done?`<path d="M88 96 l9 10 l17 -22" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`:`<path d="M104 64 l-14 30 h10 l-6 24 l16 -32 h-10 l6 -22z" fill="#fff" stroke="#1d1626" stroke-width="2" opacity="${fl?1:.55}"/>`}
   <text x="100" y="166" text-anchor="middle" font-size="9" font-family="sans-serif" fill="#1d1626" font-weight="700">${done?"Full!":pct+"%"}</text>
   <path d="M100 170 V182 q0 14 -30 14 H10" fill="none" stroke="#333" stroke-width="5"/><rect x="94" y="170" width="12" height="10" rx="2" fill="#555"/>`,2)},
 bucket(M,O){const g=1-frac(M),done=M.after||g>=.999,run=M.cur&&M.run&&!done,lv=g,top=86,bot=180,lvY=bot-(bot-top-8)*lv,off=(Date.now()/60)%16;
  return svgBox(`<rect x="20" y="20" width="16" height="170" rx="4" fill="#8a6d4b"/><path d="M36 34 h54 a10 10 0 0 1 10 10 v12" fill="none" stroke="#7d8b99" stroke-width="12" stroke-linecap="round"/><rect x="62" y="20" width="8" height="10" rx="2" fill="#e2453c"/><rect x="52" y="16" width="28" height="6" rx="3" fill="#e2453c"/>
   ${run?`<line x1="100" y1="64" x2="100" y2="${lvY.toFixed(1)}" stroke="#5cc4f0" stroke-width="8" stroke-dasharray="10 6" stroke-dashoffset="${(-off).toFixed(1)}" stroke-linecap="round"/><circle cx="88" cy="${(lvY-4).toFixed(1)}" r="3" fill="#5cc4f0"/><circle cx="113" cy="${(lvY-6).toFixed(1)}" r="2.5" fill="#5cc4f0"/>`:""}
   <defs><clipPath id="bkC"><path d="M58 ${top} L68 ${bot} H132 L142 ${top}Z"/></clipPath></defs>
   <g clip-path="url(#bkC)"><rect x="50" y="${lvY.toFixed(1)}" width="100" height="${(bot-lvY+2).toFixed(1)}" fill="${O.color}"/><path d="M50 ${lvY.toFixed(1)} q12 -4 25 0 t25 0 t25 0 t25 0" fill="#fff" opacity=".35"/></g>
   <path d="M58 ${top} L68 ${bot} H132 L142 ${top}" fill="none" stroke="#5a6675" stroke-width="6" stroke-linejoin="round"/><path d="M58 ${top} q42 -50 84 0" fill="none" stroke="#5a6675" stroke-width="3"/>
   <path d="M62 120 h76 M65 150 h70" stroke="#5a6675" stroke-width="2" opacity=".5"/>${done?`<text x="100" y="140" text-anchor="middle" font-size="22" font-family="sans-serif" fill="#fff" font-weight="700">Full!</text>`:""}`,2)},
 hay(M,O){const g=1-frac(M),n=6,pos=[[30,150],[86,150],[142,150],[58,112],[114,112],[86,74]],f=g*n,have=Math.floor(f+1e-9),part=f-have;
  const bale=(x,y,o)=>`<g transform="translate(${x} ${y.toFixed(1)})" opacity="${o}"><rect width="56" height="38" rx="6" fill="#e9c46a" stroke="#c99a2e" stroke-width="3"/><path d="M4 12 h48 M4 26 h48" stroke="#c99a2e" stroke-width="1.5" opacity=".7"/><path d="M14 0 v38 M42 0 v38" stroke="#8a5a1e" stroke-width="3"/>${[6,20,34,48].map(x=>`<path d="M${x} 6 l3 4 M${x+4} 30 l-2 4" stroke="#c99a2e" stroke-width="1.5"/>`).join("")}</g>`;
  let s="";for(let i=0;i<Math.min(n,have);i++)s+=bale(pos[i][0],pos[i][1],1);
  if(have<n&&M.cur){const [x,y]=pos[have];s+=bale(x,6+(y-6)*part,.35+.65*part)}
  return svgBox(`<rect x="0" y="0" width="200" height="200" rx="22" fill="#cdeefe"/><rect x="0" y="188" width="200" height="12" fill="#7cc576"/><rect x="0" y="186" width="200" height="4" fill="#5c9f55"/>${have<n?pos.slice(have).map(([x,y])=>`<rect x="${x}" y="${y}" width="56" height="38" rx="6" fill="none" stroke="#9aa" stroke-width="2" stroke-dasharray="5 4"/>`).join(""):""}${s}`,2)},
 /* ---------- grow a ___ (corn, sunflower, tomato, carrot, pumpkin, apple tree, tulips, beanstalk) ---------- */
 crops(M,O){const g=1-frac(M),done=M.after||g>=.999,w=O.growWhat||"corn",sky=`<rect x="0" y="0" width="200" height="200" rx="22" fill="#cdeefe"/><circle cx="30" cy="28" r="14" fill="#ffcf3f"/>`;
  const soil=`<path d="M0 168 h200 v20 a12 12 0 0 1 -12 12 h-176 a12 12 0 0 1 -12 -12z" fill="#8a5a3c"/>`,G=(i,n)=>Math.max(0,Math.min(1,g*1.12-i*.12/n));
  const leaf=(x,y,s,c)=>`<path d="M${x} ${y.toFixed(1)} q${s*20} -4 ${s*26} -20 q${-s*16} 4 ${-s*26} 14z" fill="${c||"#3f9a4f"}"/>`;
  const stem=(x,top,c,wd)=>`<path d="M${x} 168 V${top.toFixed(1)}" stroke="${c||"#2f7d3f"}" stroke-width="${wd||5}" stroke-linecap="round"/>`;
  let art="";
  if(w==="sunflower"){[50,100,150].forEach((x,i)=>{const gi=G(i,3),h=10+120*gi,top=168-h;art+=stem(x,top,"#3f8f4a",6)+(gi>.3?leaf(x,168-h*.4,-1):"")+(gi>.55?leaf(x,168-h*.65,1):"");
   art+=done?Array.from({length:12},(_,k)=>{const a=k/12*Math.PI*2;return `<ellipse cx="${(x+Math.cos(a)*15).toFixed(1)}" cy="${(top+Math.sin(a)*15).toFixed(1)}" rx="9" ry="5" transform="rotate(${(a*180/Math.PI).toFixed(0)} ${(x+Math.cos(a)*15).toFixed(1)} ${(top+Math.sin(a)*15).toFixed(1)})" fill="#ffcf3f"/>`}).join("")+`<circle cx="${x}" cy="${top.toFixed(1)}" r="11" fill="#7a4a1e"/>`
    :`<ellipse cx="${x}" cy="${(top-4).toFixed(1)}" rx="${(4+5*gi).toFixed(1)}" ry="${(5+6*gi).toFixed(1)}" fill="#6fbf4d"/>`})}
  else if(w==="tomato"){[60,140].forEach((x,i)=>{const gi=G(i,2),h=10+110*gi,top=168-h;art+=`<path d="M${x-14} 168 V${top}" stroke="#a4532c" stroke-width="3"/>`+stem(x,top,"#3f8f4a",5);
   [.3,.5,.7,.88].forEach((p,j)=>{if(gi>p-.1)art+=leaf(x,168-h*p,j%2?1:-1,"#4caf50")});
   [[.45,-14],[.62,13],[.8,-10],[.35,12]].forEach(([p,dx],j)=>{if(gi>p+.05){const r=3+5*Math.min(1,(gi-p)/.4);art+=`<circle cx="${x+dx}" cy="${(168-h*p+8).toFixed(1)}" r="${r.toFixed(1)}" fill="${done?"#e2453c":gi>.85?"#f4a340":"#8acb68"}"/>`}})})}
  else if(w==="carrot"){art=`<rect x="0" y="120" width="200" height="80" rx="0" fill="#8a5a3c"/><path d="M0 120 h200" stroke="#6e452c" stroke-width="3"/>`;[45,100,155].forEach((x,i)=>{const gi=G(i,3),L=8+50*gi;
   art+=`<path d="M${x-7*gi-2} 122 L${x} ${(122+L).toFixed(1)} L${x+7*gi+2} 122Z" fill="#f4823c"/>`+[ -1,0,1].map(s=>`<path d="M${x} 120 q${s*12} ${(-20*gi-6).toFixed(1)} ${s*6} ${(-36*gi-8).toFixed(1)}" stroke="#3f9a4f" stroke-width="4" fill="none" stroke-linecap="round"/>`).join("")+(done?`<path d="M${x-5} 135 h6 M${x-3} 148 h5" stroke="#c8622a" stroke-width="2"/>`:"")});return svgBox(sky+art,2)}
  else if(w==="pumpkin"){const gi=G(0,1),r=6+30*gi;art=`<path d="M10 166 q40 -20 80 -6 t90 -10" stroke="#3f8f4a" stroke-width="4" fill="none"/>`+leaf(40,160,1,"#4caf50")+leaf(150,156,-1,"#4caf50")+
   `<g transform="translate(100 ${(168-r*.8).toFixed(1)})"><ellipse rx="${(r*1.25).toFixed(1)}" ry="${(r*.85).toFixed(1)}" fill="${done?"#f4823c":gi>.7?"#f4a340":"#8acb68"}"/><ellipse rx="${(r*.5).toFixed(1)}" ry="${(r*.85).toFixed(1)}" fill="none" stroke="${done?"#d9651f":"#6fae50"}" stroke-width="2"/><path d="M0 ${(-r*.8).toFixed(1)} q2 -8 7 -11" stroke="#6e452c" stroke-width="4" fill="none"/></g>`}
  else if(w==="apple"){const gi=G(0,1),th=20+50*gi,cr=12+48*gi,cy=168-th-cr*.6;art=`<path d="M96 168 V${(168-th).toFixed(1)} h8 V168z" fill="#8a5a3c"/><circle cx="100" cy="${cy.toFixed(1)}" r="${cr.toFixed(1)}" fill="#4caf50"/><circle cx="${(100-cr*.55).toFixed(1)}" cy="${(cy+cr*.2).toFixed(1)}" r="${(cr*.6).toFixed(1)}" fill="#43a047"/><circle cx="${(100+cr*.55).toFixed(1)}" cy="${(cy+cr*.15).toFixed(1)}" r="${(cr*.62).toFixed(1)}" fill="#43a047"/>`;
   if(gi>.6)[[-30,-10],[20,-25],[-5,15],[32,8],[-18,-34],[8,-2]].forEach(([dx,dy])=>{art+=`<circle cx="${100+dx*cr/60}" cy="${(cy+dy*cr/60).toFixed(1)}" r="5" fill="${done?"#e2453c":"#b8d96a"}"/>`})}
  else if(w==="tulips"){const C=["#e2453c","#f2b33d","#d81b60","#9b6fd1","#ff8a5c"];[30,65,100,135,170].forEach((x,i)=>{const gi=G(i,5),h=10+90*gi,top=168-h;art+=stem(x,top,"#3f8f4a",4)+(gi>.4?leaf(x,168-h*.35,i%2?1:-1):"");
   art+=done?`<path d="M${x-11} ${top} q0 -18 11 -20 q11 2 11 20 l-5 -7 l-6 7 l-6 -7z" fill="${C[i]}"/>`:`<ellipse cx="${x}" cy="${(top-4).toFixed(1)}" rx="${(3+4*gi).toFixed(1)}" ry="${(4+6*gi).toFixed(1)}" fill="${gi>.8?C[i]:"#6fbf4d"}"/>`})}
  else if(w==="beanstalk"){const gi=G(0,1),top=168-138*gi;let d="M100 168";for(let y=168,k=0;y>top;y-=12,k++)d+=` Q${k%2?118:82} ${y-6} 100 ${Math.max(top,y-12)}`;
   art=`<ellipse cx="60" cy="24" rx="30" ry="10" fill="#fff"/><ellipse cx="150" cy="20" rx="34" ry="11" fill="#fff"/>`+(done?`<g transform="translate(100 20)"><ellipse cx="0" cy="22" rx="46" ry="12" fill="#fff"/><rect x="-22" y="-2" width="44" height="22" fill="#b9a6e0"/><rect x="-30" y="-12" width="12" height="32" fill="#9b6fd1"/><rect x="18" y="-12" width="12" height="32" fill="#9b6fd1"/><path d="M-30 -12 l6 -10 l6 10 M18 -12 l6 -10 l6 10" fill="#5b3c88"/><rect x="-5" y="8" width="10" height="12" rx="5" fill="#5b3c88"/></g>`:"")+
    `<path d="${d}" stroke="#2f7d3f" stroke-width="8" fill="none" stroke-linecap="round"/>`;for(let y=150;y>top+10;y-=24)art+=leaf(100,y,(y/24|0)%2?1:-1,"#4caf50")}
  else{const xs=[30,65,100,135,170];art=xs.map((x,i)=>{const gi=G(i,5),h=8+112*gi,top=168-h;
   const lv=[.35,.6,.82].filter(p=>gi>p-.15).map((p,j)=>leaf(x,168-h*p,j%2?1:-1)).join("");
   const cob=done?`<g transform="translate(${x+6} ${(168-h*.55).toFixed(1)}) rotate(20)"><ellipse rx="7" ry="16" fill="#ffcf3f" stroke="#d9a400" stroke-width="1.5"/><path d="M-6 6 q-6 -12 0 -22 M6 6 q6 -12 0 -22" stroke="#6fbf4d" stroke-width="3" fill="none"/></g>`:"";
   const tassel=gi>.85?`<path d="M${x} ${top.toFixed(1)} l-6 -10 M${x} ${top.toFixed(1)} l0 -12 M${x} ${top.toFixed(1)} l6 -10" stroke="#d9a400" stroke-width="2"/>`:"";
   return stem(x,top)+lv+tassel+cob}).join("")}
  return svgBox(sky+soil+[30,65,100,135,170].map(x=>`<ellipse cx="${x}" cy="170" rx="13" ry="4" fill="#6e452c"/>`).join("")+art,2)},
 /* ---------- pets: feed, nap or bath time ---------- */
 pet(M,O){const g=1-frac(M),done=M.after||g>=.999,run=M.cur&&M.run&&!done,now=Date.now(),pe=O.pet||"🐶",doing=O.petDo||"feed";
  const P=(x,y,s,extra)=>/^(https?:|data:image)/.test(pe)?`<image href="${esc(pe)}" x="${x-s/2}" y="${y-s/2}" width="${s}" height="${s}" ${extra||""}/>`:`<text x="${x}" y="${y}" font-size="${s}" text-anchor="middle" dominant-baseline="central" ${extra||""}>${esc(pe)}</text>`;
  const hearts=done?[[-34,-38],[0,-52],[34,-38]].map(([dx,dy],k)=>`<text x="${120+dx}" y="${100+dy}" font-size="18" text-anchor="middle">❤️</text>`).join(""):"";
  const hop=run?((now/300|0)%2?-3:0):0;
  if(doing==="nap"){const night=1-g;const sx=40+120*g,sy=70-40*Math.sin(g*Math.PI);
   return svgBox(`<rect x="0" y="0" width="200" height="200" rx="22" fill="${done?"#fff3d6":"#3a3256"}"/><rect x="24" y="16" width="70" height="56" rx="6" fill="${done?"#8fd3ff":"#1d1d3a"}" stroke="#c9b79c" stroke-width="5"/><path d="M59 16 v56 M24 44 h70" stroke="#c9b79c" stroke-width="3"/>
    ${done?`<circle cx="59" cy="40" r="11" fill="#ffcf3f"/>`:`<circle cx="${(30+58*g).toFixed(1)}" cy="${(40-10*Math.sin(g*Math.PI)).toFixed(1)}" r="9" fill="#fff4b0"/><circle cx="${(34+58*g).toFixed(1)}" cy="${(37-10*Math.sin(g*Math.PI)).toFixed(1)}" r="8" fill="#1d1d3a"/>`}
    <rect x="0" y="150" width="200" height="50" fill="${done?"#e9c79c":"#5a4a6e"}"/><ellipse cx="110" cy="160" rx="70" ry="22" fill="${done?"#e2607a":"#7d5a8a"}"/><ellipse cx="110" cy="152" rx="56" ry="14" fill="${done?"#f4a3b3":"#9b7aa8"}"/>
    ${P(110,done?118:136,done?60:52,done?"":`transform="rotate(${-15} 110 136)" opacity=".95"`)}
    ${done?`<text x="110" y="70" font-size="16" text-anchor="middle" font-family="sans-serif" font-weight="700" fill="#5b3c88">Awake!</text>`:[0,1,2].map(k=>{const s=((now/900+k/3)%1);return `<text x="${140+s*30+k*4}" y="${120-s*50}" font-size="${12+s*10}" fill="#fff" opacity="${(1-s).toFixed(2)}" font-family="sans-serif" font-weight="700">z</text>`}).join("")}`,2)}
  if(doing==="bath"){const dirt=[[-16,-8],[14,6],[-6,14],[18,-14],[0,-2]].map(([dx,dy],k)=>{const o=Math.max(0,Math.min(1,(1-g)*1.2-k*.05));return o>0?`<circle cx="${100+dx}" cy="${84+dy}" r="6" fill="#8a5a3c" opacity="${(o*.85).toFixed(2)}"/>`:""}).join("");
   const bub=[0,1,2,3,4,5].map(k=>{const s=run?((now/1400+k/6)%1):k/6;return `<circle cx="${50+k*20+Math.sin(s*6+k)*6}" cy="${(130-s*90).toFixed(1)}" r="${4+(k%3)*2}" fill="#fff" stroke="#9fd8ff" opacity="${(1-s*.8).toFixed(2)}"/>`}).join("");
   return svgBox(`<rect x="0" y="0" width="200" height="200" rx="22" fill="#e8f6f3"/><path d="M0 0 h200 v150 h-200z" fill="#dff3ff"/>${P(100,84,84)}${dirt}<path d="M18 120 h164 v20 q0 40 -40 40 h-84 q-40 0 -40 -40z" fill="#fff" stroke="#9fb3c8" stroke-width="4"/><path d="M22 124 h156" stroke="#5cc4f0" stroke-width="8"/>${[40,70,100,130,160].map(x=>`<circle cx="${x}" cy="120" r="12" fill="#fff" stroke="#cfe9f7"/>`).join("")}${bub}<path d="M50 180 v14 M150 180 v14" stroke="#9fb3c8" stroke-width="6" stroke-linecap="round"/>${done?`<text x="40" y="44" font-size="22">✨</text><text x="150" y="60" font-size="18">✨</text>`:""}`,2)}
  if(doing==="walk"){/* a little map: the pet walks the path from home to the park */
   const pts=[[30,176],[30,128],[84,128],[84,158],[150,158],[150,104],[64,104],[64,56],[168,56],[168,30]];
   const seg=[];let L=0;for(let k=1;k<pts.length;k++){const d=Math.hypot(pts[k][0]-pts[k-1][0],pts[k][1]-pts[k-1][1]);seg.push(d);L+=d}
   let need=Math.min(1,g)*L,k=0;while(k<seg.length-1&&need>seg[k]){need-=seg[k];k++}const t=seg[k]?Math.min(1,need/seg[k]):0;
   const cx=pts[k][0]+(pts[k+1][0]-pts[k][0])*t,cy=pts[k][1]+(pts[k+1][1]-pts[k][1])*t;
   const walked=pts.slice(0,k+1).concat([[cx,cy]]).map(p=>p.map(v=>v.toFixed(1)).join(",")).join(" "),all=pts.map(p=>p.join(",")).join(" ");
   let paws="",acc=0;for(let j=1;j<=k+1;j++){const a=pts[j-1],b=j<=k?pts[j]:[cx,cy],d=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let u=(14-acc%14);u<d-8;u+=14){const x=a[0]+(b[0]-a[0])*u/d,y=a[1]+(b[1]-a[1])*u/d,side=((acc+u)/14|0)%2?3:-3,vx=b[1]-a[1],vy=a[0]-b[0],n=Math.hypot(vx,vy)||1;paws+=`<circle cx="${(x+vx/n*side).toFixed(1)}" cy="${(y+vy/n*side).toFixed(1)}" r="1.8" fill="#7d5a3c" opacity=".55"/>`}acc+=d}
   const bob=run?((now/260|0)%2?-3:0):0;
   const deco=`<ellipse cx="122" cy="132" rx="16" ry="9" fill="#8fd3ff" stroke="#5cc4f0" stroke-width="2"/><text x="122" y="133" font-size="9" text-anchor="middle" dominant-baseline="central">🦆</text>`+[[112,82,"🌲"],[128,82,"🌲"],[22,90,"🌳"],[44,152,"🌼"],[114,182,"🌷"],[186,92,"🌲"],[100,30,"🌳"],[40,30,"🏡"]].map(([x,y,e])=>`<text x="${x}" y="${y}" font-size="14" text-anchor="middle" dominant-baseline="central">${e}</text>`).join("");
   return svgBox(`<rect x="0" y="0" width="200" height="200" rx="22" fill="#cdeeb4"/><path d="M0 0h200v200h-200z" fill="url(#wkG)" opacity=".35"/><defs><pattern id="wkG" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="1.3" fill="#8fc46a"/><circle cx="12" cy="11" r="1" fill="#8fc46a"/></pattern></defs>
    ${deco}<polyline points="${all}" fill="none" stroke="#e9d3a8" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/><polyline points="${all}" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="4 6" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/>
    <polyline points="${walked}" fill="none" stroke="${O.color}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>${paws}
    <text x="30" y="186" font-size="16" text-anchor="middle" dominant-baseline="central">🏠</text><text x="182" y="22" font-size="${done?24:18}" text-anchor="middle" dominant-baseline="central">🏞️</text>
    ${P(done?168:cx,(done?44:cy-12)+bob,done?40:30)}${done?[[-22,-24],[0,-34],[22,-24]].map(([dx,dy])=>`<text x="${168+dx}" y="${44+dy+16}" font-size="12" text-anchor="middle">❤️</text>`).join("")+`<rect x="62" y="84" width="96" height="22" rx="11" fill="#fff" stroke="#2f6b2a" stroke-width="2"/><text x="110" y="96" font-size="12" text-anchor="middle" dominant-baseline="central" font-family="sans-serif" font-weight="800" fill="#2f6b2a">At the park!</text>`:""}`,2)}
  const fill=g,fy=168-24*fill;
  return svgBox(`<rect x="0" y="0" width="200" height="200" rx="22" fill="#fff3d6"/><rect x="0" y="150" width="200" height="50" fill="#e9c79c"/><path d="M0 150 h200" stroke="#c9a27a" stroke-width="3"/>
   ${P(done?96:60,done?112+hop:110+hop,done?64:70,done?`transform="rotate(12 96 112)"`:"")}
   <defs><clipPath id="pbC"><path d="M100 140 h80 l-8 34 h-64z"/></clipPath></defs><g clip-path="url(#pbC)"><rect x="96" y="${fy.toFixed(1)}" width="90" height="40" fill="#f2c27a"/>${fill>.12?[0,1,2,3,4,5,6,7].map(k=>{const c=["#e8973a","#d9622b","#f2c200","#e8973a"][k%4],x=106+k*9.5,y=fy+3+(k%2)*4;return k%3===1?`<path d="M${x-4} ${(y+3).toFixed(1)} l4 -7 l4 7z" fill="${c}" stroke="#b86a22" stroke-width=".8" stroke-linejoin="round"/>`:`<circle cx="${x}" cy="${y.toFixed(1)}" r="3.6" fill="${c}" stroke="#b86a22" stroke-width=".8"/><circle cx="${x}" cy="${y.toFixed(1)}" r="1.1" fill="#fff3d6"/>`}).join(""):""}${fill>.55?`<text x="140" y="${(fy+2).toFixed(1)}" font-size="16" text-anchor="middle" dominant-baseline="central">🦴</text>`:""}</g>
   <path d="M100 140 h80 l-8 34 h-64z" fill="none" stroke="${O.color}" stroke-width="6" stroke-linejoin="round"/><text x="140" y="164" text-anchor="middle" font-size="9" font-family="sans-serif" font-weight="700" fill="${O.color}">FOOD</text>
   ${run&&!done?`${[0,1,2,3].map(k=>{const t=((now/700)+k/4)%1,y=44+t*(fy-50);return `<circle cx="${(136+(k%2)*8).toFixed(1)}" cy="${y.toFixed(1)}" r="3.2" fill="${["#e8973a","#d9622b","#f2c200","#e8973a"][k]}" stroke="#b86a22" stroke-width=".8"/>`}).join("")}<rect x="122" y="18" width="36" height="24" rx="4" fill="#5b8def"/><text x="140" y="34" text-anchor="middle" font-size="8" fill="#fff" font-family="sans-serif" font-weight="700">FOOD</text>`:""}${hearts}`,2)},
 washer(M,O){const g=1-frac(M),done=M.after||g>=.999,run=M.cur&&M.run&&!done,ang=run?(Date.now()/4)%360:0,r=42,C=2*Math.PI*(r+9);
  const clothes=[["#e2453c",0],["#5b8def",120],["#f2b33d",240]].map(([c,a])=>{const t=(a+ang)*Math.PI/180;return `<circle cx="${(100+Math.cos(t)*18).toFixed(1)}" cy="${(112+Math.sin(t)*18).toFixed(1)}" r="13" fill="${c}"/>`}).join("");
  const bub=run?[0,1,2,3].map(j=>{const s=((Date.now()/40+j*25)%100)/100;return `<circle cx="${80+j*13}" cy="${(140-s*55).toFixed(1)}" r="${3+j%2*2}" fill="#fff" opacity="${(1-s).toFixed(2)}"/>`}).join(""):"";
  return svgBox(`<rect x="28" y="10" width="144" height="182" rx="14" fill="#f4f4f8" stroke="#c7c7d1" stroke-width="3"/><rect x="28" y="10" width="144" height="34" rx="14" fill="#e3e3ea"/><rect x="40" y="20" width="44" height="12" rx="4" fill="#1d1626"/><circle cx="148" cy="27" r="9" fill="#c7c7d1"/><circle cx="126" cy="27" r="5" fill="${run?"#2bb673":done?O.color:"#999"}"/>
   <circle cx="100" cy="112" r="${r+9}" fill="none" stroke="#e3e3ea" stroke-width="8"/><circle cx="100" cy="112" r="${r+9}" fill="none" stroke="${O.color}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${(C*g).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 100 112)"/>
   <circle cx="100" cy="112" r="${r}" fill="#9fd8ff" stroke="#7d8b99" stroke-width="5"/><defs><clipPath id="wsC"><circle cx="100" cy="112" r="${r-3}"/></clipPath></defs><g clip-path="url(#wsC)">${clothes}<rect x="50" y="${done?160:130}" width="100" height="40" fill="#5cc4f0" opacity=".55"/>${bub}</g>
   ${done?`<path d="M82 112 l12 12 l24 -26" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`:""}<path d="M74 92 a32 32 0 0 1 20 -12" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>`,2)},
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
/* lawn art for the mower: a word or a shape mown into the grass */
let MOWN=0;
function mowArt(O,x,y,w,h){const a=O.mowArt||"none";if(a==="none")return "";const cx=x+w/2,cy=y+h/2,C="#e9fbc4",S=`fill="none" stroke="${C}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"`;
 if(a==="word"){const s=String(O.mowWord||"HI").toUpperCase().slice(0,10),fs=Math.min(78,(w-14)/(Math.max(1,s.length)*.68));return `<text x="${cx}" y="${cy}" text-anchor="middle" dominant-baseline="central" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="${fs.toFixed(1)}" fill="${C}" stroke="#d2f09a" stroke-width="1.5">${esc(s)}</text>`}
 if(a==="heart")return `<path d="M${cx} ${cy+44} C${cx-70} ${cy-6} ${cx-40} ${cy-62} ${cx} ${cy-26} C${cx+40} ${cy-62} ${cx+70} ${cy-6} ${cx} ${cy+44}Z" fill="${C}"/>`;
 if(a==="star"){let d="";for(let i=0;i<10;i++){const r=i%2?22:54,an=i*Math.PI/5;d+=(i?"L":"M")+(cx+r*Math.sin(an)).toFixed(1)+" "+(cy+6-r*Math.cos(an)).toFixed(1)}return `<path d="${d}Z" fill="${C}"/>`}
 if(a==="smile")return `<circle cx="${cx}" cy="${cy}" r="48" ${S}/><circle cx="${cx-17}" cy="${cy-14}" r="7" fill="${C}"/><circle cx="${cx+17}" cy="${cy-14}" r="7" fill="${C}"/><path d="M${cx-26} ${cy+10} Q${cx} ${cy+38} ${cx+26} ${cy+10}" ${S}/>`;
 if(a==="sun")return `<circle cx="${cx}" cy="${cy}" r="24" fill="${C}"/>${[0,1,2,3,4,5,6,7].map(k=>{const an=k*Math.PI/4;return `<path d="M${(cx+Math.cos(an)*34).toFixed(1)} ${(cy+Math.sin(an)*34).toFixed(1)} L${(cx+Math.cos(an)*52).toFixed(1)} ${(cy+Math.sin(an)*52).toFixed(1)}" ${S}/>`}).join("")}`;
 if(a==="check")return `<path d="M${cx-46} ${cy+2} L${cx-14} ${cy+34} L${cx+48} ${cy-34}" fill="none" stroke="${C}" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>`;
 if(a==="spiral"){let d="";for(let i=0;i<=120;i++){const an=i/120*Math.PI*6,r=4+i*.4;d+=(i?"L":"M")+(cx+r*Math.cos(an)).toFixed(1)+" "+(cy+r*Math.sin(an)).toFixed(1)}return `<path d="${d}" ${S}/>`}
 return ""}
function svgBox(inner,pad){return `<svg class="tt-svg" viewBox="${-pad} ${-pad} ${200+pad*2} ${200+pad*2}" aria-hidden="true">${inner}</svg>`}
function empty(t){return `<div class="tt-empty">${esc(t)}</div>`}

function view(P,M,O){
 if(M.empty)return empty(P.source==="day"?"No school day yet. Add it with ✏️ Edit day on the Day wheel.":"No steps yet.");
 const top=O.label&&!["firstthen","steps"].includes(P.style)?(M.cur?`<div class="tt-lbl" data-ed="${M.idx}">${pic(M.cur.pic)}<b>${esc(M.cur.what)}</b></div>`:M.after?`<div class="tt-lbl">${pic("🎉")}<b>All done!</b></div>`:M.kind==="day"&&M.before&&M.next?`<div class="tt-lbl">${pic(M.next.pic)}<b>School starts at ${nice(M.next.a)}</b></div>`:""):"";
 const dig=O.digits&&!["digital","stopwatch","ring","words"].includes(P.style)&&M.cur?`<div class="tt-dig">${mmss(M.left)} <small>left</small></div>`:"";
 const nx=O.next&&!["firstthen","steps","timeline"].includes(P.style)&&M.next&&M.cur?`<div class="tt-next">Next: ${pic(M.next.pic)} ${esc(M.next.what)}${M.kind==="day"?" at "+nice(M.next.a):""}</div>`:"";
 const held=M.held?`<div class="tt-held">✅ Done? Tap <b>Next step</b>.</div>`:"";
 return `${top}<div class="tt-main tt-s-${P.style}">${fillFx((DRAW[P.style]||DRAW.wedge)(M,O),O)}</div>${dig}${held}${nx}${choices(P)}`}

/* ---------- 🧘 calm choices under a timer: video links (like body scans), breathing tools,
   and a 🌈 More sensory tools button. Each shows as a card to pick. ---------- */
const BREATHE={bubbles:["Bubble wand","🫧",{act:"bubbles",col:"#9b6fd1",goal:5}],candles:["Birthday candles","🎂",{act:"candles",candles:5,col:"#ff5e7e",goal:5}],
 flower:["Smell the flower, blow the candle","🌷",{act:"candles",candles:1,gentle:true,inS:4,outS:6,col:"#58c96b",goal:3}],dance:["Make the flames dance","🕯️",{act:"candles",candles:3,gentle:true,col:"#9b6fd1",goal:5}],
 pinwheel:["Pinwheel","🌀",{act:"pinwheel",col:"#ff9f43",goal:5}],dandelion:["Dandelion wish","🌼",{act:"dandelion",col:"#ffe14d",goal:5}],
 boat:["Sail to the island","⛵",{act:"boat",col:"#e2453c",goal:5}],cocoa:["Cool the cocoa","☕",{act:"cocoa",col:"#8a5a3c",goal:5}],feather:["Floating feather","🪶",{act:"feather",col:"#2bb3a3",goal:5}]};
const HUB=(()=>{try{return new URL("../",document.currentScript.src).href}catch(e){return "../"}})();
function vids(P){const a=(Array.isArray(P.videos)?P.videos:[]).filter(v=>v&&String(v.url||"").trim());
 if(P.video&&String(P.video).trim()&&!a.some(v=>v.url===P.video))a.unshift({name:"",url:P.video});return a}
/* 📚 video library: saved in this browser, picked from in the timer editor */
const VLK="vs:videoLib";
function vlibOwn(){try{const a=JSON.parse(localStorage.getItem(VLK)||"[]");return Array.isArray(a)?a.filter(v=>v&&v.url):[]}catch(e){return []}}
/* the library also lists every video kept with a theme (🖼️ My themes); those are marked th and are edited in My themes */
function vlib(){const a=vlibOwn();if(window.VSThemes&&VSThemes.videos){const ids=a.map(v=>ytId(v.url));VSThemes.videos().forEach(v=>{if(!ids.includes(ytId(v.url))){ids.push(ytId(v.url));a.push({name:v.name||v.theme,url:v.url,th:v.theme})}})}return a}
function vlibSave(a){try{localStorage.setItem(VLK,JSON.stringify(a.filter(v=>!v.th)))}catch(e){}}
function vlibAdd(v){const a=vlibOwn();if(v&&v.url&&!a.some(x=>x.url===v.url)){a.push({name:v.name||"",url:v.url});vlibSave(a)}return a}
function vthumb(u){const id=ytId(u);return id?`https://i.ytimg.com/vi/${id}/mqdefault.jpg`:""}
function choices(P){const v=vids(P),b=(Array.isArray(P.breathe)?P.breathe:[]).filter(k=>BREATHE[k]),n=v.length+b.length+(P.moreSens?1:0);if(!n)return "";
 const vc=v.map((x,i)=>{const id=ytId(x.url),nm=x.name||(v.length>1?"Video "+(i+1):"Watch the video");
  return `<button type="button" class="tt-chc tt-chv" data-vid="${i}">${id?`<img src="https://i.ytimg.com/vi/${id}/mqdefault.jpg" alt="" loading="lazy"><i>▶</i>`:`<span class="tt-che">🎬</span>`}<b>${esc(nm)}</b></button>`}).join("");
 const bc=b.map(k=>`<button type="button" class="tt-chc" data-br="${k}"><span class="tt-che">${BREATHE[k][1]}</span><b>${esc(BREATHE[k][0])}</b></button>`).join("");
 const mc=P.moreSens?`<button type="button" class="tt-chc tt-chm" data-more="1"><span class="tt-che">🌈</span><b>More sensory tools</b></button>`:"";
 return `<div class="tt-ch">${n>1?`<div class="tt-chh">Pick one:</div>`:""}<div class="tt-chr">${vc}${bc}${mc}</div></div>`}
function popFrame(src,tall){const d=document.createElement("div");d.className="tt-vpop";d.innerHTML=`<div class="tt-vbox ${tall?"tall":""}"><button type="button" class="tt-vx" aria-label="Close">✕ Close</button><iframe src="${src}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen; microphone; accelerometer; gyroscope" allowfullscreen title="Calm tool"></iframe></div>`;
 d.onclick=e=>{if(e.target===d||e.target.closest(".tt-vx"))d.remove()};document.body.appendChild(d)}
function playBreathe(k){const b=BREATHE[k];if(!b)return;let h="";try{h="#c="+btoa(unescape(encodeURIComponent(JSON.stringify(Object.assign({name:b[0]},b[2]))))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}catch(e){}
 popFrame(HUB+"breathe/?embed=1&view=1"+h,true)}
function playMore(){popFrame(HUB+"sensory/?embed=1",true)}

/* ---------- video link: YouTube plays in a pop-up, other links open in a new tab ---------- */
function ytId(u){u=String(u||"").trim();const m=/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/i.exec(u);return m?m[1]:(/^[\w-]{11}$/.test(u)?u:"")}
/* a video that plays while the timer runs: P.runVid={url,name,loop} — starts with the timer, pauses with it, stops when it ends or resets */
function runVid(P){const v=P&&P.runVid;return v&&ytId(v.url)?v:null}
function playVideo(u){const id=ytId(u);if(!id){try{window.open(u,"_blank","noopener")}catch(e){}return}
 const d=document.createElement("div");d.className="tt-vpop";d.innerHTML=`<div class="tt-vbox"><button type="button" class="tt-vx" aria-label="Close video">✕ Close</button><iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen title="Video"></iframe></div>`;
 const close=()=>d.remove();d.onclick=e=>{if(e.target===d||e.target.closest(".tt-vx"))close()};document.body.appendChild(d)}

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
/* ---------- ✨ sensory effects: a moving layer behind any timer (it lives outside the
   part that redraws every half second, so the motion stays smooth) ---------- */
const FX={none:["None","🚫"],breathe:["Breathing glow","🫁"],bubbles:["Bubbles","🫧"],ripples:["Water ripples","💧"],lava:["Lava lamp","🌋"],rainbow:["Rainbow shimmer","🌈"],
 stars:["Twinkling stars","✨"],fireflies:["Fireflies","🪲"],snow:["Snow","❄️"],petals:["Falling petals","🌸"],leaves:["Falling leaves","🍂"],butterflies:["Butterflies","🦋"],hearts:["Floating hearts","💗"],lights:["Holiday lights","💡"],flakes:["Snowflakes","❄️"]};
function fxHTML(O){const k=O.fx||"none";if(!FX[k]||k==="none")return "";
 const spd={calm:1.6,normal:1,lively:.55}[O.fxSpeed||"normal"]||1,amt={few:.5,some:1,lots:1.7}[O.fxAmt||"some"]||1;
 let seed=7;const R=()=>{seed=(seed*9301+49297)%233280;return seed/233280};
 const N=n=>Math.max(3,Math.round(n*amt)),sp=(cls,st,inner)=>`<span class="${cls}" style="${st}">${inner||""}</span>`;
 const hue=()=>Math.round(R()*360);let h="";
 if(k==="bubbles")for(let i=0;i<N(16);i++){const s=12+R()*38;h+=sp("fxb",`left:${(R()*96).toFixed(1)}%;width:${s.toFixed(0)}px;height:${s.toFixed(0)}px;--h:${hue()};animation-duration:${((7+R()*7)*spd).toFixed(1)}s,${((2+R()*2)*spd).toFixed(1)}s;animation-delay:-${(R()*14).toFixed(1)}s,-${(R()*3).toFixed(1)}s`)}
 else if(k==="stars")for(let i=0;i<N(30);i++)h+=sp("fxs",`left:${(R()*98).toFixed(1)}%;top:${(R()*96).toFixed(1)}%;font-size:${(8+R()*16).toFixed(0)}px;animation-duration:${((1.5+R()*3)*spd).toFixed(1)}s;animation-delay:-${(R()*4).toFixed(1)}s`,"✦");
 else if(k==="fireflies")for(let i=0;i<N(18);i++)h+=sp("fxf",`left:${(R()*96).toFixed(1)}%;top:${(R()*92).toFixed(1)}%;--dx:${((R()-.5)*160).toFixed(0)}px;--dy:${((R()-.5)*120).toFixed(0)}px;animation-duration:${((5+R()*6)*spd).toFixed(1)}s,${((1.2+R()*2)*spd).toFixed(1)}s;animation-delay:-${(R()*10).toFixed(1)}s,-${(R()*3).toFixed(1)}s`);
 else if(["snow","petals","leaves","hearts","butterflies"].includes(k)){const E={snow:"",petals:"🌸",leaves:"🍂",hearts:"💗",butterflies:"🦋"}[k],up=k==="hearts"||k==="butterflies";
  for(let i=0;i<N(k==="snow"?36:14);i++){const s=k==="snow"?4+R()*8:16+R()*16;h+=sp(`fxd ${k==="snow"?"fxsn":""} ${up?"up":""} ${k==="butterflies"?"bf":""}`,`left:${(R()*96).toFixed(1)}%;font-size:${s.toFixed(0)}px;width:${k==="snow"?s.toFixed(0)+"px":"auto"};height:${k==="snow"?s.toFixed(0)+"px":"auto"};--sw:${((R()-.5)*120).toFixed(0)}px;--rot:${(R()*720-360).toFixed(0)}deg;animation-duration:${((k==="snow"?6:9)+R()*7)*spd}s;animation-delay:-${(R()*16).toFixed(1)}s`,E)}}
 else if(k==="lava")for(let i=0;i<N(6);i++){const s=30+R()*30;h+=sp("fxl",`left:${(R()*70).toFixed(0)}%;width:${s.toFixed(0)}%;padding-top:${s.toFixed(0)}%;--h:${hue()};--dx:${((R()-.5)*60).toFixed(0)}%;animation-duration:${((10+R()*10)*spd).toFixed(1)}s;animation-delay:-${(R()*20).toFixed(1)}s`)}
 else if(k==="lights"){const C=["#ff5e5e","#ffe14d","#58c96b","#4d96ff","#ff9f43","#9b6fd1"],n=N(14);h+=sp("fxw","");for(let i=0;i<n;i++)h+=sp("fxlb",`left:${(4+i*92/n).toFixed(1)}%;top:${(6+Math.sin(i*.9)*3+(i%2)*3).toFixed(1)}%;--c:${C[i%C.length]};animation-duration:${(1.2*spd+R()).toFixed(1)}s;animation-delay:-${(R()*2).toFixed(1)}s`);
  for(let i=0;i<n;i++)h+=sp("fxlb",`left:${(4+i*92/n).toFixed(1)}%;bottom:${(6+Math.cos(i*.9)*3+(i%2)*3).toFixed(1)}%;--c:${C[(i+3)%C.length]};animation-duration:${(1.4*spd+R()).toFixed(1)}s;animation-delay:-${(R()*2).toFixed(1)}s`)}
 else if(k==="flakes"){for(let i=0;i<N(16);i++)h+=sp("fxd",`left:${(R()*96).toFixed(1)}%;font-size:${(12+R()*18).toFixed(0)}px;color:#fff;text-shadow:0 0 4px #9fd8ff;--sw:${((R()-.5)*120).toFixed(0)}px;--rot:${(R()*360).toFixed(0)}deg;animation-duration:${(9+R()*7)*spd}s;animation-delay:-${(R()*16).toFixed(1)}s`,"❄")}
 else if(k==="ripples")for(let i=0;i<4;i++)h+=sp("fxr",`animation-duration:${(8*spd).toFixed(1)}s;animation-delay:-${(i*2*spd).toFixed(1)}s`);
 else if(k==="rainbow")h=sp("fxrb",`animation-duration:${(12*spd).toFixed(1)}s`);
 else if(k==="breathe")h=sp("fxbr","");
 return `<div class="tt-fx fx-${k}" aria-hidden="true">${h}</div>`}
const fxCss=document.createElement("style");fxCss.textContent=`
.tt{position:relative}.tt>.tt-view,.tt>.tt-ctl{position:relative;z-index:1}
.tt-fx{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:0;border-radius:inherit}
.tt-fx span{position:absolute;display:block;will-change:transform,opacity}
.fxb{bottom:-60px;border-radius:50%;background:radial-gradient(circle at 30% 30%,rgba(255,255,255,.95) 0 8%,hsla(var(--h),90%,75%,.35) 40%,hsla(var(--h),90%,65%,.15) 70%);border:2px solid hsla(var(--h),80%,80%,.6);animation-name:fxRise,fxWob;animation-timing-function:linear,ease-in-out;animation-iteration-count:infinite;animation-direction:normal,alternate}
@keyframes fxRise{to{transform:translateY(calc(-100cqh - 120px))}}@keyframes fxWob{from{margin-left:-10px}to{margin-left:10px}}
.fxs{color:#ffe680;text-shadow:0 0 8px #fff3b0;animation:fxTw ease-in-out infinite alternate}@keyframes fxTw{from{opacity:.1;transform:scale(.5)}to{opacity:1;transform:scale(1.2)}}
.fxf{width:8px;height:8px;border-radius:50%;background:#fff6a0;box-shadow:0 0 10px 4px rgba(255,240,120,.7);animation-name:fxDrift,fxBlink;animation-timing-function:ease-in-out;animation-iteration-count:infinite;animation-direction:alternate}
@keyframes fxDrift{to{transform:translate(var(--dx),var(--dy))}}@keyframes fxBlink{0%,40%{opacity:.15}100%{opacity:1}}
.fxd{top:-40px;line-height:1;animation:fxFall linear infinite}.fxd.up{top:auto;bottom:-40px;animation-name:fxUp}
.fxsn{border-radius:50%;background:#fff;box-shadow:0 0 3px rgba(120,160,200,.8)}
@keyframes fxFall{to{transform:translate(var(--sw),calc(100cqh + 80px)) rotate(var(--rot))}}@keyframes fxUp{to{transform:translate(var(--sw),calc(-100cqh - 80px)) rotate(calc(var(--rot) / 8))}}
.fxd.bf{animation-timing-function:ease-in-out}
.fxl{top:auto;bottom:-30%;border-radius:50%;background:hsla(var(--h),85%,62%,.55);filter:blur(18px);animation:fxLava ease-in-out infinite alternate}@keyframes fxLava{to{transform:translate(var(--dx),-120%) scale(1.25)}}
.fxr{left:50%;top:50%;width:20px;height:20px;margin:-10px 0 0 -10px;border-radius:50%;border:3px solid rgba(92,196,240,.7);animation:fxRip linear infinite}@keyframes fxRip{from{width:10px;height:10px;margin:-5px 0 0 -5px;opacity:.9}to{width:150cqmax;height:150cqmax;margin:-75cqmax 0 0 -75cqmax;opacity:0}}
.fxw{left:0;right:0;top:7%;height:2px;background:#2f5d3a;opacity:.6}.fxlb{width:12px;height:18px;border-radius:50% 50% 45% 45%;background:var(--c);box-shadow:0 0 10px 3px var(--c);animation:fxBulb ease-in-out infinite alternate}@keyframes fxBulb{from{opacity:.35;box-shadow:0 0 2px 0 var(--c)}to{opacity:1}}
.fxrb{inset:-50%;background:conic-gradient(from 0deg,#ff6b6b,#ffd93d,#6bcb77,#4d96ff,#9b6fd1,#ff6b6b);opacity:.28;filter:blur(30px);animation:fxSpin linear infinite}@keyframes fxSpin{to{transform:rotate(360deg)}}
.fxbr{left:50%;top:50%;width:70cqmin;height:70cqmin;margin:-35cqmin 0 0 -35cqmin;border-radius:50%;background:radial-gradient(circle,rgba(155,111,209,.55),rgba(91,141,239,.25) 55%,transparent 70%);animation:fxBreath 8s ease-in-out infinite}
@keyframes fxBreath{0%,100%{transform:scale(.6);opacity:.5}50%{transform:scale(1.3);opacity:1}}
.tt.fx-breathe-on>.tt-view{animation:fxBreathV 8s ease-in-out infinite}@keyframes fxBreathV{0%,100%{transform:scale(.97)}50%{transform:scale(1.03)}}
@media (prefers-reduced-motion:reduce){.tt-fx span{animation-duration:30s!important}}`;document.head.appendChild(fxCss);
function mount(el,P0,mo){mo=mo||{};let P=typeof P0==="string"?find(P0):P0;let r=newRun();let lastIdx=null,lastDayCur=null;
 el.classList.add("tt");
 const draw=()=>{if(!P){el.innerHTML=empty("This timer was deleted. Pick another one.");return}
  const O=opts(P);el.style.setProperty("--tt-size",O.size||1);applyBg(el,O);wordStyle(el,O);
  const ctl=P.source!=="day"&&mo.controls!==false&&O.controls!==false;
  el.innerHTML=`<div class="tt-view"></div>${ctl?`<div class="tt-ctl"><button type="button" data-t="go"></button>${P.style==="stopwatch"?"":`<button type="button" data-t="plus">+1 min</button>`}${P.source==="routine"?`<button type="button" data-t="next">Next step ▶</button>`:""}<button type="button" data-t="reset">↺ Reset</button></div>`:""}`;
  el.insertAdjacentHTML("afterbegin",fxHTML(O));el.classList.toggle("fx-breathe-on",O.fx==="breathe");
  el.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>act(b.dataset.t));
  el.querySelector(".tt-view").onclick=e=>{const vb=e.target.closest("[data-vid]");if(vb){e.stopPropagation();const v=vids(P)[+vb.dataset.vid||0];if(v)playVideo(v.url);return}
   const bb=e.target.closest("[data-br]");if(bb){e.stopPropagation();playBreathe(bb.dataset.br);return}
   if(e.target.closest("[data-more]")){e.stopPropagation();playMore();return}if(ctl)act("go")};
  tick(true)};
 const onEnd=(was,nx)=>{const O=opts(P);if(O.chime){const id=nx?(O.stepSnd||O.endSnd):O.endSnd;if(window.VSSounds&&id)VSSounds.play(id);else chime()}if(O.speak)say(nx?"Next, "+nx.what:"All done!")};
 const act=a=>{const S=steps(P);
  if(a==="go"){if(r.idx>=S.length){r=newRun()}if(r.at){r.acc=stepElapsed(r);r.at=0}else{r.at=Date.now();if(opts(P).speak&&r.acc===0&&S[r.idx])say(S[r.idx].what)}}
  if(a==="plus"&&r.idx<S.length){r.acc-=60}
  if(a==="next"&&r.idx<S.length){const was=S[r.idx];r.idx++;r.acc=0;r.held=false;if(r.at)r.at=Date.now();if(r.idx>=S.length)r.at=0;onEnd(was,S[r.idx])}
  if(a==="reset"){r=newRun()}
  tick(true)};
 const tick=force=>{if(!el.isConnected){clearInterval(iv);if(rvH){rvH.close();rvH=null}return}if(!P)return;const O=opts(P);
  if(P.source!=="day")settle(P,r,O,onEnd);
  const M=model(P,r);
  if(P.source==="day"){if(lastDayCur!==null&&M.cur!==lastDayCur&&M.cur&&(!lastDayCur||M.cur.a!==lastDayCur.a))onEnd(lastDayCur,M.cur);lastDayCur=M.cur}
  const v=el.querySelector(".tt-view");if(v){v.innerHTML=view(P,M,O);const tw=v.querySelector(".tt-tokw");if(tw){const l=+tw.dataset.lit;if(O.tokChime!==false&&el._lit!=null&&l>el._lit&&r.at)ding();el._lit=l}else el._lit=null}
  const g=el.querySelector('[data-t="go"]');if(g){const S=steps(P);g.textContent=r.at?"⏸ Pause":r.idx>=S.length?"↺ Again":(r.acc>0||r.idx>0)?"▶ Keep going":"▶ Start";g.classList.toggle("on",!r.at)}
  const nb=el.querySelector('[data-t="next"]');if(nb)nb.classList.toggle("hot",!!r.held);
  runSync()};
 /* the run-along video follows the timer: play → plays, pause → pauses, done or reset → closes */
 let rvH=null,rvOn=false;
 const runSync=()=>{const v=runVid(P);if(!v||!window.VSThemes||!VSThemes.play||!el.isConnected){if(rvH&&!v){rvH.close();rvH=null}return}
  const on=!!r.at,done=r.idx>=steps(P).length,fresh=!on&&r.acc===0&&r.idx===0;
  if(on&&!rvOn){if(rvH&&VSThemes.playing()===v.url)rvH.resume();else rvH=VSThemes.play(v.url,{name:v.name||"While the timer runs",loop:v.loop!==false,onClose:()=>{rvH=null}})}
  else if(!on&&rvOn&&rvH){if(done||fresh){rvH.close();rvH=null}else rvH.pause()}
  rvOn=on};
 /* click and drag on the timer to set the time (quick timers and routine steps, not "by the clock") */
 const DIAL=["wedge","ring","pie","pizza"],FTDIAL=["wedge","ring","pie","ringpic"];
 let dg=null;
 const curMin=()=>{if(P.source==="manual")return +P.min||5;const L=(P.steps||[]).filter(s=>+s.min>0),s=L[Math.min(r.idx,L.length-1)];return s?+s.min:0};
 const setMin=m=>{m=m<5?Math.round(m*2)/2:Math.round(m);m=Math.max(.5,Math.min(P.source==="manual"?180:120,m));
  if(P.source==="manual")P.min=m;else{const L=(P.steps||[]).filter(s=>+s.min>0),s=L[Math.min(r.idx,L.length-1)];if(!s)return;s.min=m}
  r.at=0;r.acc=0;r.held=false;if(r.idx>=steps(P).length)r=newRun();tick(true)};
 el.addEventListener("pointerdown",e=>{if(mo.drag===false||!P||P.source==="day"||P.style==="stopwatch"||e.button>0)return;const v=e.target.closest(".tt-view");if(!v||e.target.closest("button,input,select,a"))return;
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
 return{set(p){P=typeof p==="string"?find(p):p;r=newRun();if(rvH){rvH.close();rvH=null}rvOn=false;draw()},redraw:draw,destroy(){clearInterval(iv);if(rvH){rvH.close();rvH=null}},run:()=>r}}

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
.tt-vid{margin-top:.3em;border:none;border-radius:999px;padding:.5em 1.1em;font:800 1em Nunito,sans-serif;background:#ff4b4b;color:#fff;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,.2)}
.tt-ch{margin-top:.4em;display:flex;flex-direction:column;align-items:center;gap:.3em;max-width:100%}.tt-chh{font-weight:900;font-size:clamp(13px,3.4cqmin,22px)}
.tt-chr{display:flex;flex-wrap:wrap;justify-content:center;gap:.5em;max-width:100%}
.tt-chc{position:relative;display:flex;flex-direction:column;align-items:center;gap:.25em;width:clamp(96px,22cqmin,170px);border:3px solid #1d1626;border-radius:16px;background:#fff;color:#1d1626;padding:.4em;font:800 clamp(11px,2.6cqmin,16px) Nunito,sans-serif;line-height:1.15;cursor:pointer;box-shadow:0 3px 0 #1d1626}
.tt-chc:active{transform:translateY(3px);box-shadow:none}.tt-chc img{width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:10px;background:#eee}
.tt-chc i{position:absolute;top:calc(.4em + 4%);left:50%;transform:translateX(-50%);margin-top:clamp(12px,4cqmin,30px);width:2em;height:2em;border-radius:50%;background:rgba(255,75,75,.92);color:#fff;font-style:normal;display:grid;place-items:center;font-size:clamp(12px,2.8cqmin,18px)}
.tt-che{font-size:clamp(28px,8cqmin,56px);line-height:1.1}.tt-chm{background:linear-gradient(135deg,#e3f6ff,#f3e6ff)}
.tt-vbox.tall iframe{aspect-ratio:auto;height:min(82vh,760px);background:#fff8ec}
.tt-vpop{position:fixed;inset:0;z-index:99999;background:rgba(10,10,20,.82);display:flex;align-items:center;justify-content:center;padding:16px}
.tt-vbox{width:min(960px,100%);display:flex;flex-direction:column;gap:8px}.tt-vbox iframe{width:100%;aspect-ratio:16/9;border:0;border-radius:14px;background:#000}
.tt-vx{align-self:flex-end;border:none;border-radius:999px;padding:8px 16px;font:800 16px Nunito,sans-serif;background:#fff;color:#1d1626;cursor:pointer}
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

window.TDTimer={playVideo,ytId,BREATHE,vids,vlib,vlibOwn,vlibSave,vlibAdd,runVid,vthumb,FILLS,FX,WALLS,wall,FONTS,loadFont,mount,presets,savePresets,find,STYLES,USES,OPT_DEF,COLORS,STARTERS,BANK,fromBank,publish,download,gh,uid,model,steps,newRun};
})();

/* Caitlin Handwriting: her own font, in fonts/ */
;(()=>{const s=document.currentScript,st=document.createElement("style");st.textContent='@font-face{font-family:"Caitlin Handwriting";font-display:swap;src:url("'+new URL("../../fonts/caitlin-handwriting.woff2",(s&&s.src)||location.href).href+'") format("woff2")}';document.head.appendChild(st)})();
