/* ===== Teacher Hub v1.0 (2026-12-11), built from Girls Hub v2.6: adds Plans + a drag-and-drop plan Calendar — shared code for index.html (the hub) and admin.html (the admin page).
   Settings like the web app link live in config.js. */
const CFG=window.GH_CONFIG||{};
const MODE=window.GH_MODE==='admin'?'admin':'hub';
const API_URL=CFG.api||'';
{
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={get:k=>{try{return localStorage.getItem(k)||''}catch{return''}},set:(k,v)=>{try{v?localStorage.setItem(k,v):localStorage.removeItem(k)}catch{}}};
const clone=o=>JSON.parse(JSON.stringify(o));

/* ---------- building blocks ---------- */
const STICKERS=['heart','star','flower','sparkle','cloud','rainbow','moon','butterfly','camera','book','sun','music','crown','gift'];
const PAPERS=[['lined','Lined'],['dots','Dotted'],['grid','Grid'],['plain','Plain'],['tinted','My colour']];
const PATTERNS=['dots','hearts','stars','flowers','stripes','checks','waves','plain'];
const COLORS=['#ff4f8b','#ff7a59','#f4b400','#5fcfb6','#4aa3df','#8b6cf0','#5b3c88','#c2185b','#3a1029'];
const VERSIONS={
  friends:{e:'',name:'Teacher network',d:'Teachers from anywhere. Posts go up right away, and a post can be addressed to one teacher.',approval:false,letters:true},
  kids:{e:'',name:'Checked posts',d:'For a new or large group. A lead teacher approves every post before others see it, and posts go to the whole group.',approval:true,letters:false},
  family:{e:'',name:'School team',d:'One building or team, like a grade level or SPED department. Posts go up right away, and a post can be addressed to one teacher.',approval:false,letters:true}
};
const THEMES={
  classroom:{name:'Classroom',acc:'#2f6f8f',bg1:'#e6eff3',bg2:'#f7f4ec',ink:'#15303c',mute:'#55707c',line:'#cddce3',soft:'#eff5f7',mint:'#e39b32'},
  chalk:{name:'Chalkboard',acc:'#3d7a5c',bg1:'#e3eee6',bg2:'#f5f2e8',ink:'#1b3326',mute:'#587262',line:'#c8dccd',soft:'#eef5f0',mint:'#e0a23a'},
  bubblegum:{name:'Bubblegum',acc:'#ff4f8b',bg1:'#ffe1ec',bg2:'#fff6e3',ink:'#3a1029',mute:'#8a5470',line:'#f2c9d8',soft:'#fff0f5',mint:'#5fcfb6'},
  studio:{name:'Studio',acc:'#5b3c88',bg1:'#efe6f8',bg2:'#fdf6e3',ink:'#1d1626',mute:'#5d5269',line:'#d8cfe6',soft:'#f6f1fb',mint:'#2bb673'},
  lavender:{name:'Lavender',acc:'#8b6cf0',bg1:'#ece6ff',bg2:'#fff0f7',ink:'#2c1f57',mute:'#6d5fa0',line:'#d9cffb',soft:'#f5f2ff',mint:'#ff8fb8'},
  garden:{name:'Garden',acc:'#3fa66b',bg1:'#e3f5e8',bg2:'#fffbe6',ink:'#173b26',mute:'#4e735f',line:'#c4e5cf',soft:'#f1faf3',mint:'#ff8fa3'},
  ocean:{name:'Ocean',acc:'#2f8fd6',bg1:'#dff0fb',bg2:'#f2fbf7',ink:'#0e2f47',mute:'#4f7189',line:'#c3e0f2',soft:'#eef7fd',mint:'#ffb44d'},
  sunshine:{name:'Sunshine',acc:'#e8900a',bg1:'#fff1c9',bg2:'#ffe8ec',ink:'#4a3000',mute:'#7d5f22',line:'#f3dc9c',soft:'#fff9e8',mint:'#4fc3c9'},
  sleepover:{name:'Sleepover',acc:'#b06cff',bg1:'#1b1430',bg2:'#2b1838',card:'#2a2046',ink:'#f3ecff',mute:'#b9a8dd',line:'#4a3d70',soft:'#32285a',mint:'#ffd166',dark:true}
};
const NIGHT={bg1:'#1d1924',bg2:'#2a2233',card:'#25212c',ink:'#f4f0f7',mute:'#b8afc4',line:'#4a4256',soft:'#2f2a37'};
const FONTS={playful:{n:'Playful',h:'Fredoka',b:'Nunito'},handwritten:{n:'Handwritten',h:'Patrick Hand',b:'Patrick Hand'},caitlin:{n:'Caitlin Handwriting',h:'Caitlin Handwriting',b:'Caitlin Handwriting'},bubbly:{n:'Bubbly',h:'Baloo 2',b:'Baloo 2'},clean:{n:'Clean',h:'Inter',b:'Inter'},storybook:{n:'Storybook',h:'Lora',b:'Nunito'}};
const HOMECARDS={welcome:['','Welcome'],week:['','My week'],links:['','Links'],share:['','Share something'],announce:['','Announcement'],quote:['','Quote of the day'],prompt:['','Journal prompt'],countdown:['','Countdown'],feed:['','Newest posts'],who:['',"Who's here"],about:['','About this hub']};
const TAB_DEF=[{k:'home',emoji:'',label:'Home'},{k:'plans',emoji:'',label:'Plans'},{k:'cal',emoji:'',label:'Calendar'},{k:'letters',emoji:'',label:'Posts'},{k:'photos',emoji:'',label:'Photos'},{k:'pages',emoji:'',label:'Teachers'},{k:'books',emoji:'',label:'Cookbooks'},{k:'mine',emoji:'',label:'My page'}];
const PROMPTS={
  teachers:['What worked well in a lesson this week?','Share one thing you are trying next week.','What is a quick win for a tough afternoon?','Which visual or support saved your day lately?','What are you planning for the next unit?','Ask the group: what would you do differently with this lesson?','Share a free resource you keep coming back to.'],
  sped:['What support helped a student be more independent this week?','Share a visual or schedule that is working.','What data are you collecting right now, and how?','Share an adaptation that made a lesson click.','What is one thing you want help planning?','Which reinforcer is a hit in your room right now?'],
  team:['What is coming up for our grade level?','Who has a plan they want feedback on?','Share what you are teaching next week.','What materials can we share or swap?','What should we plan together next?','What went well in our shared lesson?']
};
const PACKS={
  classroom:{e:'🍎',n:'Teacher network',d:'Calm blue, clean type. Posts go up right away.',version:'friends',look:{theme:'classroom',font:'clean',header:'plain',wall:'plain',word:'post',reacts:['heart','star','sparkle','book'],tabs:{home:['🏠','Home'],plans:['📒','Plans'],cal:['📅','Calendar'],letters:['💬','Posts'],photos:['📸','Photos'],pages:['👩‍🏫','Teachers'],mine:['🙂','My page']},prompts:PROMPTS.teachers}},
  sped:{e:'🧩',n:'SPED team',d:'Garden colours. Prompts about supports, visuals and data.',version:'family',look:{theme:'garden',font:'clean',header:'dots',wall:'plain',word:'post',reacts:['heart','star','sun','sparkle'],tabs:{home:['🏠','Home'],plans:['📒','Plans'],cal:['📅','Calendar'],letters:['💬','Posts'],photos:['📸','Photos'],pages:['🧩','Team'],mine:['🙂','My page']},prompts:PROMPTS.sped}},
  team:{e:'🏫',n:'Grade-level team',d:'Chalkboard green. Prompts for planning together.',version:'family',look:{theme:'chalk',font:'clean',header:'checks',wall:'plain',word:'post',reacts:['heart','star','book','sparkle'],tabs:{home:['🏠','Home'],plans:['📒','Plans'],cal:['📅','Calendar'],letters:['💬','Posts'],photos:['📸','Photos'],pages:['🏫','Team'],mine:['🙂','My page']},prompts:PROMPTS.team}},
  studio:{e:'🎨',n:'Visuals Studio',d:'The Visuals Studio purple and yellow. Keeps your version and words.',version:null,look:{theme:'studio',font:'playful',header:'dots',wall:'plain',reacts:['heart','star','sparkle','rainbow']}}
};
/* starter quotes: all from books old enough to be free to share */
const QUOTES=["Isn't it nice to think that tomorrow is a new day with no mistakes in it yet? — Anne of Green Gables",
  "I'm not afraid of storms, for I'm learning how to sail my ship. — Louisa May Alcott, Little Women",
  "There is no charm equal to tenderness of heart. — Jane Austen, Emma",
  "Hope is the thing with feathers that perches in the soul. — Emily Dickinson",
  "Kind hearts are the gardens, kind thoughts are the roots. — Henry Wadsworth Longfellow",
  "Wherever you go, go with all your heart. — Confucius",
  "We're all mad here. — Alice's Adventures in Wonderland"];
const PICKS=[['daily','A new one each day'],['visit','A surprise every visit'],['pin','Keep the first one']];
const LOOK_DEF={emoji:false,theme:'classroom',acc:'',bg:'',ink:'',hink:'',font:'clean',header:'plain',headerPhoto:'',wall:'plain',wallPhoto:'',logo:'',logoPhoto:'',pack:'',
  reacts:['heart','star','sparkle','book'],word:'post',stickers:[],tabs:clone(TAB_DEF),
  home:[{k:'welcome',show:true,side:false},{k:'week',show:true,side:false},{k:'share',show:true,side:false},{k:'announce',show:true,side:false},{k:'quote',show:true,side:false},{k:'prompt',show:true,side:false},{k:'feed',show:true,side:false},{k:'countdown',show:true,side:true},{k:'who',show:true,side:true},{k:'about',show:true,side:true}],
  announce:'',countdown:{name:'',date:''},prompts:[...PROMPTS.teachers],promptMode:'daily',quotes:[...QUOTES],quoteMode:'daily',
  welcome:'',links:[],gateMsg:'',shape:'round',lines:'chunky',size:'normal',headAlign:'left',headSize:'normal',saved:[]};
const SHAPES={shape:[['round','Round',14],['soft','Soft',6],['square','Square',1]],lines:[['chunky','Chunky','3px solid'],['thin','Thin','1.5px solid'],['none','No lines','0 solid']],size:[['small','Small',.9],['normal','Normal',1],['big','Big',1.15]],headAlign:[['left','Left'],['center','Centred']],headSize:[['short','Short'],['normal','Normal'],['tall','Tall']]};
const DEF={title:'Teacher Hub',tagline:'Share plans, ideas and support with other teachers',version:'family',approval:false,look:{},f:{plans:true,cal:true,letters:true,photos:true,video:true,voice:true,pages:true,books:false,comments:true,reactions:true,toOne:true,postReacts:true,code:true,codeImgs:false}};

let API=API_URL||store.get('th_api'),TOKEN=store.get('th_token');
const S={demo:!API,me:{id:'demo-me',name:'You',role:'owner'},set:clone(DEF),members:[],posts:[],comments:[],reacts:[],tab:MODE==='admin'?'overview':'home',filter:'all',open:null,edit:false,ptab:'look'};
const admin=()=>S.me.role==='owner'||S.me.role==='grownup';
let draftLook=null,draftRules=null,draftPrefs=null;
/* each person's own home feed settings (My page → My home feed), saved to their account */
const PREF_DEF={start:'home',letters:true,photos:true,videos:true,voices:true,mine:true,from:[],toMe:false,order:'new',count:20,view:'full',comments:'open',newBadge:true,hide:[]};
const prefs=()=>({...PREF_DEF,...(S.me.prefs||{}),...(draftPrefs||{})});
const savedPrefs=()=>({...PREF_DEF,...(S.me.prefs||{})});
const prevSeen=+store.get('th_seen')||0;let landed=false;
function myFeed(P=prefs()){const me=S.me.id,ppl=P.from||[];
  let l=S.posts.filter(p=>{
    if(p.kind==='letter'&&!P.letters)return false;
    if(p.kind==='photo'&&!P.photos)return false;
    if(p.kind==='video'&&!P.videos)return false;
    if(p.kind==='voice'&&!P.voices)return false;
    if(p.uid===me)return P.mine;
    if(ppl.length&&!ppl.includes(p.uid))return false;
    if(P.toMe&&p.kind!=='photo'&&p.to&&p.to!=='all'&&p.to!==me)return false;
    return true});
  l=l.sort((a,b)=>P.order==='old'?a.ts-b.ts:b.ts-a.ts);return l}
const isNew=p=>prefs().newBadge&&prevSeen&&p.ts>prevSeen&&p.uid!==S.me.id;

/* ---------- sample data (demo only) ---------- */
const now=Date.now(),h=36e5;
const demoPhoto='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260"><rect width="400" height="260" fill="#ffd1df"/><circle cx="320" cy="60" r="34" fill="#ffc94d"/><path d="M0 200q100-70 200-10t200-30v100H0z" fill="#5fcfb6"/><path d="M0 230q120-40 240 0t160-10v40H0z" fill="#3fae96"/></svg>');
function loadDemo(){
  S.members=[{id:'demo-me',name:'You',role:'owner',color:'#2f6f8f',pattern:'plain',stickers:['book','star'],bio:'Tap My page to set up your page.',mood:'planning',faves:[{label:'Teaching',value:'K-2 intervention'}]},
    {id:'m1',name:'Ms. Rivera',role:'grownup',color:'#3d7a5c',pattern:'dots',stickers:['book'],bio:'2nd grade. Always looking for a good read-aloud.',mood:'busy'},
    {id:'m2',name:'Mr. Okafor',role:'member',color:'#e39b32',pattern:'plain',stickers:['star'],bio:'Intervention specialist, K-5.',mood:'focused'},
    {id:'m3',name:'Ms. Chen',role:'member',color:'#4aa3df',pattern:'stripes',stickers:['sun'],bio:'SLP. Ask me about visuals.',mood:'happy'},
    {id:'m4',name:'Ms. Patel',role:'member',color:'#8b6cf0',pattern:'plain',stickers:[],status:'pending',note:'New 3rd grade teacher'}];
  S.posts=[{id:'p1',uid:'m1',kind:'letter',to:'demo-me',title:'Your fractions plan',text:'I used your fractions plan with my small group today. The pizza visuals were a hit! Added a note to the plan.',ts:now-2*h,status:'live',paper:'lined',stickers:['star']},
    {id:'p2',uid:'m2',kind:'photo',to:'all',title:'Calm corner refresh',text:'New layout for the calm corner. Visual steps are on the wall now.',img:demoPhoto,ts:now-5*h,status:'live'},
    {id:'p3',uid:'m3',kind:'letter',to:'all',title:'Core words this month',text:'This month we are focusing on "help", "more" and "stop". I put the boards in the shared plans if anyone wants them.',ts:now-26*h,status:'live',paper:'plain',stickers:['book']}];
  S.comments=[{id:'c1',postId:'p2',uid:'m1',text:'Love this. Stealing the step cards!',ts:now-4*h}];
  S.reacts=[{id:'p2__m1',postId:'p2',uid:'m1',r:'heart'},{id:'p3__m2',postId:'p3',uid:'m2',r:'star'}];
  S.set.look={announce:'Team planning Thursday after school.',countdown:{name:'Winter break',date:''}};
  S.me.prefs={};
}

/* ---------- looks ---------- */
function fillLook(l){const L={...clone(LOOK_DEF),...clone(l||{})};
  if(!Array.isArray(L.tabs))L.tabs=clone(TAB_DEF);
  for(const t of TAB_DEF)if(!L.tabs.some(x=>x.k===t.k))L.tabs.push({...t});
  L.tabs=L.tabs.filter(t=>TAB_DEF.some(x=>x.k===t.k)).map(t=>({...TAB_DEF.find(x=>x.k===t.k),...t}));
  if(!Array.isArray(L.home))L.home=clone(LOOK_DEF.home);
  for(const c of LOOK_DEF.home)if(!L.home.some(x=>x.k===c.k)){if(c.k==='quote'){const i=L.home.findIndex(x=>x.k==='announce');L.home.splice(i<0?0:i+1,0,{...c})}else L.home.push({...c,show:false})}
  L.home=L.home.filter(c=>HOMECARDS[c.k]);
  if(!Array.isArray(L.stickers))L.stickers=[];
  L.stickers=L.stickers.filter(x=>x&&x.key&&x.src);
  if(!Array.isArray(L.reacts)||!L.reacts.length)L.reacts=[...LOOK_DEF.reacts];
  L.reacts=L.reacts.filter(r=>allStickers(L).includes(r)).slice(0,6);if(!L.reacts.length)L.reacts=['heart'];
  if(!Array.isArray(L.prompts))L.prompts=[];
  if(!Array.isArray(L.quotes))L.quotes=[...QUOTES];
  if(!Array.isArray(L.links))L.links=[];L.links=L.links.filter(x=>x&&typeof x==='object').slice(0,12);
  if(!Array.isArray(L.saved))L.saved=[];
  for(const k of Object.keys(SHAPES))if(!SHAPES[k].some(x=>x[0]===L[k]))L[k]=LOOK_DEF[k];
  if(!PICKS.some(x=>x[0]===L.quoteMode))L.quoteMode='daily';if(!PICKS.some(x=>x[0]===L.promptMode))L.promptMode='daily';
  L.countdown={name:'',date:'',...(L.countdown||{})};
  if(!THEMES[L.theme])L.theme='classroom';if(!FONTS[L.font])L.font='clean';
  return L}
const look=()=>draftLook||fillLook(S.set.look);
const rules=()=>draftRules||{title:S.set.title,tagline:S.set.tagline,version:S.set.version};
const drive=id=>'https://lh3.googleusercontent.com/d/'+encodeURIComponent(id)+'=w1600';
const pic=v=>!v?'':/^(data:|blob:)/.test(String(v))?v:drive(v);
const hexOk=c=>/^#[0-9a-f]{6}$/i.test(c||'');
const safeColor=c=>/^#[0-9a-f]{3,8}$/i.test(c||'')?c:'#ff4f8b';
const fontCss=k=>{const f=FONTS[k];return f?`--fh:'${f.h}';font-family:'${f.b}',system-ui,sans-serif;`:''};
const allStickers=(L=look())=>[...STICKERS,...(L.stickers||[]).map(x=>x.key)];
function stk(key,px=22,L){if(STICKERS.includes(key))return `<svg class="ico" style="width:${px}px;height:${px}px" aria-hidden="true"><use href="#${key}"/></svg>`;
  const c=((L||look()).stickers||[]).find(x=>x.key===key);return c?`<img class="sticker-img" src="${esc(pic(c.src))}" alt="${esc(c.name||'sticker')}" style="width:${px}px;height:${px}px" referrerpolicy="no-referrer">`:''}
const stName=k=>STICKERS.includes(k)?k:((look().stickers||[]).find(x=>x.key===k)?.name||'sticker');
function pattern(p,col='#ffffff',op=.35){const c=encodeURIComponent(col),a=Math.round(op*255).toString(16).padStart(2,'0'),cc=col+a;
  const svgs={hearts:`<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40'><path d='M20 30s-9-5.5-9-11.5a5 5 0 0 1 9-3 5 5 0 0 1 9 3C29 24.5 20 30 20 30z' fill='${c}' opacity='${op}'/></svg>`,stars:`<svg xmlns='http://www.w3.org/2000/svg' width='44' height='44'><path d='M22 8l3.6 7.4 8 1-5.9 5.6 1.5 8L22 26l-7.2 4 1.5-8-5.9-5.6 8-1z' fill='${c}' opacity='${op}'/></svg>`,
    flowers:`<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48'><g fill='${c}' opacity='${op}'><circle cx='24' cy='17' r='5'/><circle cx='31' cy='24' r='5'/><circle cx='24' cy='31' r='5'/><circle cx='17' cy='24' r='5'/></g></svg>`,
    waves:`<svg xmlns='http://www.w3.org/2000/svg' width='60' height='24'><path d='M0 12q15-12 30 0t30 0' fill='none' stroke='${c}' stroke-width='3' opacity='${op}'/></svg>`};
  if(p==='dots')return`background-image:radial-gradient(circle at 10px 10px,${cc} 4px,transparent 5px);background-size:24px 24px`;
  if(p==='stripes')return`background-image:repeating-linear-gradient(45deg,${cc} 0 10px,transparent 10px 22px)`;
  if(p==='checks')return`background-image:linear-gradient(45deg,${cc} 25%,transparent 25% 75%,${cc} 75%),linear-gradient(45deg,${cc} 25%,transparent 25% 75%,${cc} 75%);background-size:32px 32px;background-position:0 0,16px 16px`;
  if(svgs[p])return`background-image:url('data:image/svg+xml,${encodeURIComponent(svgs[p].replace(/%23/g,'#')).replace(/'/g,'%27')}')`;return''}
const darkMQ=matchMedia('(prefers-color-scheme: dark)');
function applyLook(){const L=look(),T=THEMES[L.theme],r=document.documentElement.style;
  const mode=store.get('th_mode'),night=!T.dark&&(mode==='dark'||(mode===''&&darkMQ.matches));
  const v={...T,card:T.card||'#ffffff',yel:'#ffcf3f',...(night?NIGHT:{})};
  if(hexOk(L.acc))v.acc=L.acc;if(hexOk(L.bg)&&!night){v.bg1=L.bg;v.bg2=L.bg}if(hexOk(L.ink)&&!night)v.ink=L.ink;
  for(const k of ['acc','bg1','bg2','card','ink','mute','line','soft','mint','yel'])r.setProperty('--'+k,v[k]);
  r.setProperty('--hink',hexOk(L.hink)?L.hink:'#ffffff');
  const f=FONTS[L.font];r.setProperty('--fh',`'${f.h}'`);r.setProperty('--fb',`'${f.b}'`);
  document.documentElement.style.colorScheme=(T.dark||night)?'dark':'light';
  $('#cover').style.cssText=L.headerPhoto?`background-image:linear-gradient(#0003,#0006),url('${pic(L.headerPhoto)}');background-size:cover;background-position:center`:pattern(L.header);
  let ws=$('#wallCss');if(!ws){ws=document.createElement('style');ws.id='wallCss';document.head.appendChild(ws)}
  ws.textContent=L.wallPhoto?`body::before{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;background:url('${pic(L.wallPhoto)}') center/cover;opacity:.2}`:L.wall==='plain'?'':`body::before{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;${pattern(L.wall,v.acc,.14)}}`;
  const B=document.body.dataset;B.shape=L.shape;B.lines=L.lines;B.size=L.size;B.head=L.headAlign;B.headsize=L.headSize;
  $('#hubLogo').innerHTML=L.logoPhoto?`<span class="av" style="background-image:url('${esc(pic(L.logoPhoto))}')"></span>`:esc(L.logo||'');
}
darkMQ.addEventListener?.('change',()=>applyLook());

/* ---------- people ---------- */
const mem=id=>S.members.find(m=>m.id===id);
const people=()=>S.members.filter(m=>m.status!=='pending');
const name=id=>mem(id)?.name||'Someone';
const prof=id=>Object.assign({color:'#ff4f8b',pattern:'plain',stickers:[],bio:'',mood:'',faves:[],font:''},mem(id)||{});
const imgSrc=p=>p.img||(p.photoId?drive(p.photoId):'');
function av(id){const p=prof(id);const src=p.img||(p.photoId?drive(p.photoId):'');return `<span class="av" style="--c:${safeColor(p.color)};${src?`background-image:url('${esc(src)}')`:''}">${src?'':esc(name(id).slice(0,1).toUpperCase())}</span>`}
function ago(t){const m=Math.round((Date.now()-t)/6e4);if(m<1)return'just now';if(m<60)return m+' min ago';const hh=Math.round(m/60);if(hh<24)return hh+' hr ago';const d=Math.round(hh/24);return d<7?d+' day'+(d>1?'s':'')+' ago':new Date(t).toLocaleDateString()}
const note=(msg,keep)=>{const n=$('#notice');n.textContent=msg;n.classList.toggle('hide',!msg);if(msg&&!keep)setTimeout(()=>n.textContent===msg&&n.classList.add('hide'),5000)};
const cap=w=>String(w||'').charAt(0).toUpperCase()+String(w||'').slice(1);
const W=()=>look().word||'letter';
/* emoji are an option (Customize → Layout), off unless the owner turns them on */
const EM=(e,L=look())=>L.emoji&&e?esc(e)+' ':'';
const tabOn=k=>k==='home'||k==='mine'||!!S.set.f[k];

/* ---------- API ---------- */
async function api(action,data={}){
  const r=await fetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action,token:TOKEN,...data})});
  const j=await r.json();
  if(!j.ok){if(j.signin){TOKEN='';store.set('th_token','');gate('login')}throw new Error(j.error||'Something went wrong')}
  return j}
function take(j){if(!j.settings)return;S.set={...clone(DEF),...j.settings,look:j.settings.look||{},f:{...DEF.f,...(j.settings.f||{})}};S.me=j.me;S.members=j.members||[];S.posts=j.posts||[];S.comments=j.comments||[];S.reacts=j.reacts||[];if(j.pinFor)S.pinFor=j.pinFor;
  if(!landed&&MODE==='admin'){landed=true}
  if(!landed){landed=true;const st=savedPrefs().start;if(st&&!cbWant&&(st==='home'||st==='mine'||S.set.f[st]))S.tab=st;store.set('th_seen',String(Date.now()))}
  render();if(S.me?.mustChange)gate('newpin')}
async function act(action,data,demoFn){if(S.demo){demoFn&&demoFn();render();return}take(await api(action,data))}
async function refresh(){if(S.demo||!TOKEN||document.hidden||$('#dlg').open||draft||draftPrefs||draftCode||S.edit||S.rxEdit||(S.tab==='pages'&&S.open)||(typeof CB!=='undefined'&&CB.edit)||(typeof TP!=='undefined'&&tpReady&&TP.busyUI()))return;try{take(await api('load'))}catch{}}

/* ---------- gate (setup, sign in, ask to join, new PIN) ---------- */
function hello(j){S.set.title=j.title||S.set.title;S.needsCode=!!j.needsCode;if(j.look&&typeof j.look==='object'&&!S.me.prefs){S.set.look=j.look;applyLook()}}
function gate(mode){const g=$('#gate'),f=$('#gateForm');g.classList.remove('hide');
  if(mode==='setup')f.innerHTML=`<h2>Connect your hub</h2><p class="note" style="margin:0">Paste the web app URL from your Teacher Hub Apps Script (Deploy → Web app).</p>
    <label class="f">Web app URL <input id="gUrl" type="url" required placeholder="https://script.google.com/macros/s/…/exec"></label>
    <div class="row"><button class="btn pri" data-g="saveUrl">Connect</button><button class="btn" type="button" data-g="demo">Look around first</button></div><span class="note" id="gMsg"></span>`;
  else if(mode==='join')f.innerHTML=`<h2>Ask to join ${esc(S.set.title)}</h2><p class="note" style="margin:0">The hub owner will get your request and send you a PIN. The first time you sign in, you will pick your own PIN.</p>
    <label class="f">Your name <input id="jName" maxlength="30" required placeholder="The name you'll sign in with"></label>
    ${S.needsCode?'<label class="f">Join code <input id="jCode" maxlength="20" required placeholder="From the hub owner"></label>':''}
    <label class="f">Note for the owner <span class="note">(optional)</span><input id="jNote" maxlength="140" placeholder="How you know them"></label>
    <div class="row"><button class="btn pri">Send request</button><button class="btn" type="button" data-g="toLogin">Back to sign in</button></div><span class="note" id="gMsg"></span>`;
  else if(mode==='left')f.innerHTML=`<h2>You've left ${esc(S.set.title)}</h2><p style="margin:0">Your page and everything you posted have been deleted. If you ever want to come back, you can ask to join again.</p>
    <div class="row"><button class="btn" type="button" data-g="toLogin">Back to the start</button></div>`;
  else if(mode==='sent')f.innerHTML=`<h2>Request sent!</h2><p style="margin:0">The hub owner will send you a PIN. Then come back here, sign in with your name and that PIN, and pick your own.</p>
    <div class="row"><button class="btn pri" type="button" data-g="toLogin">Go to sign in</button></div>`;
  else if(mode==='newpin')f.innerHTML=`<h2>Pick your own PIN</h2><p class="note" style="margin:0">Choose 4 to 8 numbers you'll remember. You'll use it with your name to sign in.</p>
    <label class="f">New PIN <input id="nPin1" type="password" inputmode="numeric" autocomplete="new-password" required></label>
    <label class="f">Type it again <input id="nPin2" type="password" inputmode="numeric" autocomplete="new-password" required></label>
    <div class="row"><button class="btn pri">Save my PIN</button></div><span class="note" id="gMsg"></span>`;
  else f.innerHTML=`<h2 id="gTitle">${esc(look().logo||'')} ${esc(S.set.title)}</h2>${look().gateMsg?`<p style="margin:0;white-space:pre-wrap">${esc(look().gateMsg)}</p>`:''}<p class="note" style="margin:0">Sign in with your name and PIN.</p>
    <label class="f">Name <input id="gName" autocomplete="username" required></label>
    <label class="f">PIN <input id="gPin" type="password" inputmode="numeric" autocomplete="current-password" required></label>
    <div class="row"><button class="btn pri" data-g="login">Sign in</button><button class="btn" type="button" data-g="join">New here? Ask to join</button>${API_URL?'':'<button class="btn sm gh" type="button" data-g="reset">Change hub</button>'}</div><span class="note" id="gMsg"></span>`;
  f.dataset.mode=mode}
$('#gateForm').addEventListener('submit',async e=>{e.preventDefault();const mode=e.target.dataset.mode,msg=$('#gMsg');
  try{if(mode==='setup'){const u=$('#gUrl').value.trim();if(!/^https:\/\/script\.google(usercontent)?\.com\//.test(u))throw new Error('That does not look like an Apps Script web app URL.');
      API=u;msg.textContent='Checking…';hello(await api('hello'));store.set('th_api',u);S.demo=false;gate('login');return}
    if(mode==='join'){msg.textContent='Sending…';await api('join',{name:$('#jName').value,code:$('#jCode')?.value||'',note:$('#jNote').value});gate('sent');return}
    if(mode==='newpin'){const a=$('#nPin1').value.trim();if(!/^\d{4,8}$/.test(a))throw new Error('Use 4 to 8 numbers.');if(a!==$('#nPin2').value.trim())throw new Error('Those two PINs do not match.');
      msg.textContent='Saving…';S.me.mustChange=false;take(await api('changePin',{pin:a}));$('#gate').classList.add('hide');note('Your new PIN is saved.');return}
    msg.textContent='Signing in…';const j=await api('login',{name:$('#gName').value,pin:$('#gPin').value});TOKEN=j.token;store.set('th_token',TOKEN);
    $('#gate').classList.add('hide');take(await api('load'));if(!S.me.mustChange)note('')}
  catch(err){msg.textContent=err.message}});
$('#gateForm').addEventListener('click',e=>{const g=e.target.closest('[data-g]')?.dataset.g;
  if(g==='demo'){$('#gate').classList.add('hide');render()}
  if(g==='join')gate('join');
  if(g==='toLogin')gate('login');
  if(g==='reset'){store.set('th_api','');store.set('th_token','');API='';TOKEN='';S.demo=true;gate('setup')}});

/* ---------- tabs ---------- */
function tabs(){const L=look();
  const reqs=S.members.filter(m=>m.status==='pending').length,pend=S.posts.filter(p=>p.status==='pending').length;
  if(MODE==='admin'){const cc=S.comments.length;
    const t=[['overview','Overview'],['people','People',reqs],['posts','Posts'],['approvals','Approvals',pend],['comments','Replies'],['home','Design'],['rules','Settings'],['share','Share links']];
    if(!t.some(x=>x[0]===S.tab))S.tab='overview';
    $('#anav').innerHTML=t.map(([k,l,n])=>`<button data-tab="${k}" aria-current="${S.tab===k?'page':'false'}"><span>${l}</span>${n?`<span class="a-pill">${n}</span>`:''}</button>`).join('');return}
  const t=[...L.tabs.filter(x=>tabOn(x.k)).map(x=>[x.k,L.emoji?x.emoji:'',x.label||x.k]),['about','','About']];
  if(!t.some(x=>x[0]===S.tab))S.tab='home';
  $('#tabs').innerHTML=t.map(([k,e,l])=>`<button role="tab" data-tab="${k}" aria-selected="${S.tab===k}">${e?`<span aria-hidden="true">${esc(e)}</span>`:''}${esc(l)}</button>`).join('')}

/* ---------- posts ---------- */
/* each post can carry its own reaction set (picked by the person posting); otherwise it uses the hub's set */
const postReacts=p=>{const all=allStickers(),own=Array.isArray(p.reacts)?p.reacts.filter(r=>all.includes(r)):[];return S.set.f.postReacts&&own.length?own:look().reacts};
function postCard(p){
  const mine=p.uid===S.me.id,f=S.set.f,pr=prof(p.uid),L=look();
  const rs=S.reacts.filter(r=>r.postId===p.id),myR=rs.find(r=>r.uid===S.me.id);
  const cs=S.comments.filter(c=>c.postId===p.id).sort((a,b)=>a.ts-b.ts);
  const to=p.kind!=='photo'?(p.to&&p.to!=='all'?` to <b>${esc(name(p.to))}</b>`:' to everyone'):'';
  const src=imgSrc(p),st=(p.stickers||[]).filter(x=>allStickers().includes(x));
  const paper=PAPERS.some(x=>x[0]===p.paper)?p.paper:'lined';
  const P=prefs(),compact=P.view==='compact';
  return `<article class="card post${compact?' compact':''}" data-id="${esc(p.id)}">${st.length?`<div class="post-stk">${st.map(x=>stk(x,40)).join('')}</div>`:''}
   <div class="post-h">${av(p.uid)}<div><b>${esc(name(p.uid))}</b><span class="note">${to} · ${ago(p.ts)}</span></div>
    <span style="margin-left:auto" class="row">${isNew(p)?'<span class="chip newchip">New</span>':''}${p.status==='pending'?'<span class="chip pend">Waiting for approval</span>':''}<span class="chip">${{photo:'Photo',video:'Video',voice:'Voice'}[p.kind]||''+esc(cap(W()))}</span></span></div>
   ${src?`<img class="photo" src="${esc(src)}" alt="${esc(p.title||'Shared photo')}" loading="lazy" referrerpolicy="no-referrer">`:''}
   ${p.kind==='video'||p.kind==='voice'?mediaBox(p):''}
   <div class="${p.kind==='letter'?'letter paper-'+paper:''}" style="--c:${safeColor(pr.color)};${p.kind==='letter'?fontCss(pr.font):''}">${p.title?`<h3>${esc(p.title)}</h3>`:''}<div class="txt">${esc(p.text)}</div></div>
   ${f.reactions?`<div class="reacts">${postReacts(p).map(r=>{const n=rs.filter(x=>x.r===r).length;return`<button data-react="${esc(r)}" aria-pressed="${myR?.r===r}" aria-label="${esc(stName(r))} reaction, ${n}">${stk(r,22)}${n||''}</button>`}).join('')}</div>`:''}
   ${S.rxEdit===p.id?`<div class="rxedit"><b>Reactions on this post</b> <span class="note">Pick up to 6</span><div class="pick" style="margin-top:6px">${allStickers().map(x=>`<button type="button" data-rxpick="${esc(x)}" aria-pressed="${S.rxDraft.includes(x)}" aria-label="${esc(stName(x))}">${stk(x,28)}</button>`).join('')}</div><div class="row" style="margin-top:8px"><button class="btn sm pri" data-rxsave>Save</button><button class="btn sm" data-rxcancel>Cancel</button><button class="btn sm gh" data-rxdef>Use the hub's set</button></div></div>`:''}
   ${f.comments?(()=>{const inner=`${cs.map(c=>`<div class="cmt"><b>${esc(name(c.uid))}</b>${esc(c.text)}</div>`).join('')}
     <form class="cform" data-cmt><input name="t" maxlength="300" placeholder="Write a nice reply…" aria-label="Reply"><button class="btn sm pri">Send</button></form>`;
     return P.comments==='closed'?`<details class="cmts"><summary>${cs.length?cs.length+' repl'+(cs.length>1?'ies':'y'):'Reply'}</summary><div class="stack-v" style="gap:6px;margin-top:8px">${inner}</div></details>`:`<div class="cmts">${inner}</div>`})():''}
   <div class="row acts">${admin()&&p.status==='pending'?'<button class="btn sm mint" data-approve>Approve</button>':''}${mine&&f.reactions&&f.postReacts&&S.rxEdit!==p.id?'<button class="btn sm gh" data-rxedit>Reactions</button>':''}${p.kind==='letter'?'<button class="btn sm gh" data-print>Print</button>':''}${(mine||admin())?'<button class="btn sm gh" data-del>Remove</button>':''}</div>
  </article>`}
/* videos and voice messages load only when someone taps play */
const mediaCache={};
const clock=s=>{s=Math.round(s||0);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function mediaEl(p,url){return p.kind==='video'?`<video controls playsinline src="${esc(url)}"></video>`:`<audio controls src="${esc(url)}"></audio>`}
function mediaBox(p){const url=p.mediaUrl||mediaCache[p.id];
  if(url)return `<div class="media">${mediaEl(p,url)}</div>`;
  const len=p.seconds?` (${clock(p.seconds)})`:'';
  return `<div class="media">${p.kind==='video'?`<button class="vplay" data-play aria-label="Play video${len}"><span>▶</span>Play video${len}</button>`:`<button class="btn yel play" data-play>▶ Play voice message${len}</button>`}</div>`}
const empty=(icon,msg)=>`<div class="card empty">${stk(icon,48)}<p>${msg}</p></div>`;
const feed=list=>list.length?list.map(postCard).join(''):empty('sparkle','Nothing here yet. Be the first to share something!');

/* ---------- home ---------- */
const visitSeed=Math.random();
function pickOne(list,mode,salt){const ps=(list||[]).filter(x=>String(x).trim());if(!ps.length)return'';
  if(mode==='pin')return ps[0];
  if(mode==='visit')return ps[Math.floor(((visitSeed*9973+salt)%1)*ps.length)];
  const d=new Date();return ps[(d.getFullYear()*372+d.getMonth()*31+d.getDate()+salt)%ps.length]}
function todaysPrompt(){const L=look();return pickOne(L.prompts,L.promptMode,0)}
function todaysQuote(){const L=look(),q=pickOne(L.quotes,L.quoteMode,3);const i=q.lastIndexOf(' — ');return i>0?{text:q.slice(0,i).trim(),who:q.slice(i+3).trim()}:{text:q.trim(),who:''}}
function daysUntil(ds){if(!/^\d{4}-\d{2}-\d{2}$/.test(ds||''))return null;const [y,m,d]=ds.split('-').map(Number);const t=new Date(y,m-1,d),n=new Date();n.setHours(0,0,0,0);return Math.round((t-n)/864e5)}
const ghost=(k,msg)=>`<div class="ghost"><b>${HOMECARDS[k][1]}</b><br><span class="note">${msg}</span></div>`;
function homeCard(k){const L=look(),f=S.set.f,ed=S.edit;
  if(k==='welcome'){const first=(S.me.name||'').split(' ')[0];
    if(ed)return `<div class="card"><h2>Welcome, ${esc(first||'friend')}!</h2><div contenteditable="plaintext-only" data-inline="welcome" style="white-space:pre-wrap;min-height:1.5em" aria-label="Welcome message">${esc(L.welcome)}</div><p class="note" style="margin:6px 0 0">Tap to write a welcome message. Everyone sees their own name in the title.</p></div>`;
    return `<div class="card"><h2>Welcome, ${esc(first||'friend')}!</h2>${L.welcome.trim()?`<p style="margin:0;white-space:pre-wrap">${esc(L.welcome)}</p>`:''}</div>`}
  if(k==='links'){const ls=L.links.filter(x=>/^https:\/\//.test(x.url||''));
    if(!ls.length)return ed?ghost(k,'Add buttons to other places (a group chat, a calendar, a playlist) in Layout.'):'';
    return `<div class="card"><h2>Links</h2><div class="links">${ls.map(x=>`<a class="btn" href="${esc(x.url)}" target="_blank" rel="noopener">${EM(x.emoji)}${esc(x.label||'Link')}</a>`).join('')}</div></div>`}
  if(k==='share')return (f.letters||f.photos||f.video||f.voice)?`<div class="card"><h2>Share something</h2><div class="row">
      ${f.letters?`<button class="btn pri" data-new="letter">Write a ${esc(W())}</button>`:''}
      ${f.photos?`<button class="btn mint" data-new="photo">Post a photo</button>`:''}
      ${f.video?`<button class="btn" data-new="video">Record a video</button>`:''}
      ${f.voice?`<button class="btn" data-new="voice">Voice message</button>`:''}</div></div>`:(ed?ghost(k,'Turn something on in Hub rules.'):'');
  if(k==='announce'){if(ed)return `<div class="card hl"><h2>News</h2><div contenteditable="plaintext-only" data-inline="announce" style="white-space:pre-wrap;min-height:1.5em" aria-label="Announcement">${esc(L.announce)}</div><p class="note" style="margin:6px 0 0">Tap the words to change them. Leave it empty to hide the card.</p></div>`;
    return L.announce.trim()?`<div class="card hl"><h2>News</h2><p style="margin:0;white-space:pre-wrap">${esc(L.announce)}</p></div>`:''}
  if(k==='prompt'){const q=todaysPrompt();if(!f.letters)return ed?ghost(k,'Turn Letters on in Hub rules.'):'';
    return q?`<div class="card"><h2>${L.promptMode==='pin'?'Our prompt':L.promptMode==='visit'?'A prompt for you':"Today's prompt"}</h2><p style="margin:0 0 12px;font-size:19px">${esc(q)}</p><button class="btn sm yel" data-new="letter" data-prompt="1">Answer it</button>${ed?'<p class="note" style="margin:8px 0 0">A new one shows each day. Change the list in Layout.</p>':''}</div>`:(ed?ghost(k,'Add prompts in Layout.'):'')}
  if(k==='quote'){const q=todaysQuote();
    if(!q.text)return ed?ghost(k,'Add quotes in Layout.'):'';
    return `<div class="card" style="text-align:center;padding:24px 22px"><h2 style="font-size:18px;margin-bottom:8px">${L.quoteMode==='pin'?'Our quote':L.quoteMode==='visit'?'A quote for you':'Quote of the day'}</h2><p style="margin:0;font:600 clamp(20px,2.4vw,26px)/1.3 var(--fh),sans-serif;text-wrap:balance">“${esc(q.text)}”</p>${q.who?`<p class="note" style="margin:10px 0 0">— ${esc(q.who)}</p>`:''}${ed?'<p class="note" style="margin:10px 0 0">Change the quotes and how they pick in Layout.</p>':''}</div>`}
  if(k==='countdown'){const n=daysUntil(L.countdown.date);
    if(ed)return `<div class="card"><h2>Countdown</h2><div class="row"><input class="inp" style="flex:2" data-inline="cdName" maxlength="40" value="${esc(L.countdown.name)}" placeholder="Summer break" aria-label="Counting down to"><input class="inp" style="flex:1" type="date" data-inline="cdDate" value="${esc(L.countdown.date)}" aria-label="Date"></div>${n!==null&&n>=0&&L.countdown.name.trim()?`<p style="margin:10px 0 0;text-align:center"><span class="big-num">${n===0?'Today!':n}</span></p>`:'<p class="note" style="margin:8px 0 0">Add a name and a date to show it.</p>'}</div>`;
    if(n===null||n<0||!L.countdown.name.trim())return'';
    return `<div class="card" style="text-align:center"><div class="big-num">${n===0?'Today!':n}</div><p style="margin:6px 0 0">${n===0?'':n===1?'day until ':'days until '}<b>${esc(L.countdown.name)}</b></p></div>`}
  if(k==='feed'){if(ed)return feed(S.posts.slice(0,2));const P=prefs(),all=myFeed(P),n=P.count==='all'?all.length:(+P.count||20)*(S.more||1),nw=all.filter(isNew).length,filtered=all.length!==S.posts.length;
    const head=`<div class="row" style="justify-content:space-between"><span class="note">${nw?`<span class="chip newchip">${nw} new since your last visit</span> `:''}${filtered?'Showing your feed choices.':''}</span><button class="btn sm gh" data-myfeed>My feed settings</button></div>`;
    return head+(all.length?all.slice(0,n).map(postCard).join('')+(all.length>n?`<button class="btn" data-more style="justify-self:center">Show ${Math.min(P.count==='all'?0:+P.count||20,all.length-n)} more</button>`:''):empty('sparkle',filtered?'Nothing matches your feed choices yet. Change them on My page.':'Nothing here yet. Be the first to share something!'))}
  if(k==='who')return `<div class="card"><h2>Who's here</h2><div class="stack-v" style="gap:10px">${people().map(m=>`<button class="row" data-person="${esc(m.id)}" style="border:0;background:none;padding:0;text-align:left;color:inherit">${av(m.id)}<span><b>${esc(m.name)}</b><br><span class="note">${esc(m.mood||'')}</span></span></button>`).join('')}</div></div>`;
  if(k==='week')return typeof weekCard==='function'?weekCard():'';
  if(k==='about'){const v=VERSIONS[rules().version]||VERSIONS.friends;return `<div class="card"><h2>${esc(v.name)} hub</h2><p class="note" style="margin:0">${esc(v.d)}</p></div>`}
  return ''}
function wrapCard(c,i,arr){const k=c.k,ed=S.edit;
  if(!ed&&(!c.show||(prefs().hide||[]).includes(k)))return '';
  const html=homeCard(k);
  if(!ed)return html;
  const bar=`<div class="hc-bar"><b>${HOMECARDS[k][1]}</b><button data-hcmv="${k}" data-d="-1" aria-label="Move up">↑</button><button data-hcmv="${k}" data-d="1" aria-label="Move down">↓</button><button data-hcside="${k}" aria-label="Move to the ${c.side?'main':'side'} column">${c.side?'Main':'Side'}</button><button data-hcshow="${k}" aria-label="${c.show?'Hide':'Show'} this card">${c.show?'Hide':'Show'}</button></div>`;
  return `<div class="hc ${c.show?'':'off'}">${bar}${html||ghost(k,'Nothing to show yet.')}</div>`}
function vHome(){
  const pend=S.posts.filter(p=>p.status==='pending').length,L=look();
  const main=L.home.filter(c=>!c.side).map(wrapCard).join(''),sideCards=L.home.filter(c=>c.side).map(wrapCard).join('');
  const side=(admin()&&pend&&!S.edit?`<div class="card hl"><h2>${pend} waiting</h2><p class="note">Posts in the approval queue.</p>${MODE==='admin'?'<button class="btn sm pri" data-go="approvals">Review</button>':`<a class="btn sm pri" href="${esc(adminLink())}">Review</a>`}</div>`:'')+sideCards;
  const gap=S.edit?'gap:30px;padding-top:12px':'';
  return side.trim()?`<div class="grid"><div class="stack-v" style="${gap}">${main}</div><aside class="stack-v" style="${gap}">${side}</aside></div>`:`<div class="stack-v" style="max-width:820px;margin:auto;${gap}">${main}</div>`}

/* ---------- other tabs ---------- */
function vLetters(){
  const segs=[['all','All'],['to','To me'],['from','From me']];
  const l=S.posts.filter(p=>p.kind==='letter'||p.kind==='voice').filter(p=>S.filter==='to'?(p.to===S.me.id||p.to==='all'):S.filter==='from'?p.uid===S.me.id:true);
  return `<div class="row" style="justify-content:space-between;align-items:flex-start"><div class="seg" style="flex:1;max-width:460px">${segs.map(([k,t])=>`<button data-filter="${k}" aria-pressed="${S.filter===k}">${t}</button>`).join('')}</div><span class="row">${S.set.f.voice?'<button class="btn" data-new="voice">Voice message</button>':''}<button class="btn pri" data-new="letter">Write a ${esc(W())}</button></span></div>
   <div class="stack-v" style="max-width:780px;gap:22px">${feed(l)}</div>`}
function vPhotos(){const l=S.posts.filter(p=>p.kind==='photo'||p.kind==='video');
  return `<div class="row" style="justify-content:flex-end;margin-bottom:16px">${S.set.f.video?'<button class="btn" data-new="video">Record a video</button>':''}<button class="btn mint" data-new="photo">Post a photo</button></div>${l.length?`<div class="photos">${l.map(postCard).join('')}</div>`:empty('camera','No photos yet.')}`}
function pageCard(id,big,p=prof(id)){
  const ban=p.bannerImg||(p.bannerId?drive(p.bannerId):'');
  const faves=(p.faves||[]).filter(x=>x&&(x.label||x.value));
  return `<${big?'div':'button'} class="page ${big?'big':''}" ${big?'':`data-person="${esc(id)}"`} style="--c:${safeColor(p.color)};${fontCss(p.font)}">
   <div class="banner" style="${ban?`background-image:url('${esc(ban)}');background-size:cover;background-position:center`:pattern(p.pattern)}"><div class="stick">${(p.stickers||[]).filter(x=>allStickers().includes(x)).slice(0,6).map(x=>stk(x,big?46:32)).join('')}</div>${av(id)}</div>
   <div class="page-b"><h3 style="font-size:${big?34:21}px">${esc(name(id))}</h3>${p.mood?`<span class="chip">Feeling ${esc(p.mood)}</span>`:''}<p style="margin:0;font-weight:600">${esc(p.bio)}</p>${faves.length?`<ul class="faves">${faves.map(x=>`<li><b>${esc(x.label)}</b>${esc(x.value)}</li>`).join('')}</ul>`:''}</div></${big?'div':'button'}>`}
function vPages(){
  if(S.open){const l=S.posts.filter(p=>p.uid===S.open);
    return `<button class="btn sm" data-back style="margin-bottom:14px">← All pages</button><div class="stack-v" style="max-width:820px;gap:22px">${pageCard(S.open,true)}${codeSection(S.open)}${feed(l)}</div>`}
  return people().length?`<div class="pages">${people().map(m=>pageCard(m.id)).join('')}</div>`:empty('flower','No pages yet.')}
let draft=null,draftPic=null,draftBanner=null;
function previewCard(){const m=mem(S.me.id);if(!m)return'';const keep={...m};Object.assign(m,draft,draftPic?{img:draftPic}:{},draftBanner?{bannerImg:draftBanner}:{},draft?.noBanner?{bannerId:'',bannerImg:''}:{});const out=pageCard(S.me.id,true);Object.keys(m).forEach(k=>delete m[k]);Object.assign(m,keep);return out}
function vMine(){
  if(!draft){const p=prof(S.me.id);const fv=[...(p.faves||[])];while(fv.length<3)fv.push({label:'',value:''});
    draft={color:p.color,pattern:p.pattern,stickers:[...(p.stickers||[])],mood:p.mood||'',bio:p.bio||'',font:p.font||'',faves:fv.slice(0,3).map(x=>({label:x.label||'',value:x.value||''})),noBanner:false}}
  const d=draft;
  return `<div class="grid"><div class="stack-v">${feedCard()}<div class="card form">
   <h2>Decorate my page</h2>
   <div><b>Colour</b><div class="swatches" style="margin-top:6px">${COLORS.map(c=>`<button type="button" data-color="${c}" aria-label="Colour ${c}" aria-pressed="${d.color===c}" style="background:${c}"></button>`).join('')}</div></div>
   <div><b>Banner</b><div class="pick" style="margin-top:6px">${PATTERNS.map(p=>`<button type="button" data-pat="${p}" aria-pressed="${d.pattern===p}" aria-label="${p} banner"><span class="pat" style="background-color:${safeColor(d.color)};${pattern(p)}"></span></button>`).join('')}</div></div>
   <div class="row"><label class="f" style="flex:1">Banner picture <span class="note">(covers the pattern)</span><input id="dBan" type="file" accept="image/*"></label>${(prof(S.me.id).bannerId||draftBanner)&&!d.noBanner?'<button class="btn sm gh" type="button" id="noBan">Use a pattern instead</button>':''}</div>
   <div><b>Stickers</b> <span class="note">(up to 6)</span><div class="pick" style="margin-top:6px">${allStickers().map(s=>`<button type="button" data-stk="${esc(s)}" aria-pressed="${d.stickers.includes(s)}" aria-label="${esc(stName(s))} sticker">${stk(s,32)}</button>`).join('')}</div></div>
   <div><b>Page font</b><div class="pick fonts" style="margin-top:6px"><button type="button" data-pfont="" aria-pressed="${!d.font}">Aa<small>Hub's font</small></button>${Object.entries(FONTS).map(([k,f])=>`<button type="button" data-pfont="${k}" aria-pressed="${d.font===k}" style="font-family:'${f.h}'">Aa<small>${f.n}</small></button>`).join('')}</div></div>
   <label class="f">Feeling <input id="dMood" maxlength="30" value="${esc(d.mood)}" placeholder="happy, cozy, sleepy…"></label>
   <label class="f">About me <textarea id="dBio" maxlength="240" placeholder="A little bit about you">${esc(d.bio)}</textarea></label>
   <div><b>My favourites</b> <span class="note">(show up on your page)</span><div class="stack-v" style="gap:8px;margin-top:6px">${d.faves.map((x,i)=>`<div class="row"><input class="inp" data-fl="${i}" maxlength="24" value="${esc(x.label)}" placeholder="${['Favourite colour','Favourite food','Favourite song'][i]}" style="flex:1"><input class="inp" data-fv="${i}" maxlength="60" value="${esc(x.value)}" placeholder="${['Purple','Tacos','Anything by…'][i]}" style="flex:2"></div>`).join('')}</div></div>
   <label class="f">Profile picture <input id="dPic" type="file" accept="image/*"></label>
   <div class="row"><button class="btn pri" id="saveMine">Save my page</button><button class="btn" id="undoMine">↺ Undo changes</button><span class="note" id="mineMsg"></span></div>
  </div>${codeCard()}</div><aside class="stack-v"><b>Preview</b><div id="prev">${previewCard()}</div>
   <div class="card form"><h2>How I see the hub</h2><p class="note" style="margin:0">Only changes this device.</p>
    <div class="seg" style="margin:0">${[['','Match my device'],['light','Light'],['dark','Dark']].map(([k,l])=>`<button data-mode="${k}" aria-pressed="${(store.get('th_mode')||'')===k}">${l}</button>`).join('')}</div>${THEMES[look().theme]?.dark?'<p class="note" style="margin:0">This hub uses a dark theme, so it stays dark.</p>':''}</div>
   <div class="card form"><h2>Change my PIN</h2>
    <label class="f">Current PIN <input id="cpOld" type="password" inputmode="numeric" autocomplete="current-password"></label>
    <label class="f">New PIN <span class="note">(4 to 8 numbers)</span><input id="cpNew" type="password" inputmode="numeric" autocomplete="new-password"></label>
    <div class="row"><button class="btn" id="savePin">Change PIN</button><span class="note" id="pinMsg"></span></div></div>
   <div class="card form"><h2>Leave this hub</h2>
    <p class="note" style="margin:0">This deletes your page and everything you shared: your ${esc(W())}s, photos, comments and reactions, plus the replies and reactions on your posts. It can't be undone. ${cap(W())}s other people wrote to you stay, since they're theirs.</p>
    <label class="opt"><input type="checkbox" id="leaveOk"><span>I understand everything I posted will be deleted.</span></label>
    <div class="row"><button class="btn" id="leaveHub" style="border-color:#c2185b;color:#c2185b">Leave and delete my things</button><span class="note" id="leaveMsg"></span></div></div></aside></div>`}


/* ---------- custom code on member pages ----------
   Runs in a sandboxed iframe with its own blank origin (no allow-same-origin), so it cannot read the hub's
   sign-in token, other people's posts or the page around it. A Content-Security-Policy blocks all network
   requests except pictures from the hub's Drive (or any https picture if the owner allows it) and Google Fonts. */
const CODE_MAX=30000;
const CODE_EX={html:`<div class="box">
  <h2>Hi, I'm <span id="who"></span></h2>
  <p>This part of my page is my own code.</p>
  <button id="btn">Click me</button>
</div>`,css:`.box{padding:20px;border-radius:14px;background:linear-gradient(135deg,#ffd1df,#fff6e3);font-family:Georgia,serif}
button{padding:8px 16px;border:0;border-radius:10px;background:#ff4f8b;color:#fff;font-weight:700;cursor:pointer}`,
js:`document.getElementById('who').textContent = GH.page.name;
let clicks = 0;
const btn = document.getElementById('btn');
btn.onclick = () => { clicks++; btn.textContent = 'Clicked ' + clicks + (clicks === 1 ? ' time' : ' times'); };`};
function codeData(id){const p=prof(id);
  return {page:{name:name(id),bio:p.bio||'',mood:p.mood||'',color:safeColor(p.color),favourites:(p.faves||[]).filter(x=>x&&(x.label||x.value))},
    posts:S.posts.filter(x=>x.uid===id&&x.status!=='pending').map(x=>({kind:x.kind,title:x.title||'',text:x.text||'',date:new Date(x.ts).toISOString(),photo:x.photoId?drive(x.photoId):''}))}}
function codeDoc(id,c){const imgs=S.set.f.codeImgs?'https:':'https://lh3.googleusercontent.com';
  const csp=`default-src 'none'; img-src data: blob: ${imgs}; media-src data: blob:; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; script-src 'unsafe-inline'`;
  const data=JSON.stringify(codeData(id)).replace(/</g,'\\u003c');
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${csp}"><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0}body{padding:12px;font-family:system-ui,sans-serif}</style><script>window.GH=${data};(function(){function s(){parent.postMessage({gh:'h',h:Math.ceil(document.documentElement.scrollHeight)},'*')}addEventListener('load',s);try{new ResizeObserver(s).observe(document.documentElement)}catch(e){setInterval(s,1000)}})();<\/script><style>${c.css||''}</style></head><body>${c.html||''}<script>${c.js||''}<\/script></body></html>`}
function codeFrame(id,c){return `<iframe class="ucode-f" sandbox="allow-scripts" referrerpolicy="no-referrer" title="${esc(name(id))}'s own section" srcdoc="${esc(codeDoc(id,c))}"></iframe>`}
function codeSection(id){const m=mem(id);return S.set.f.code&&hasCode(m)?`<div class="ucode">${codeFrame(id,m.code)}</div>`:''}
addEventListener('message',e=>{const d=e.data;if(!d||d.gh!=='h')return;const f=$$('iframe.ucode-f').find(x=>x.contentWindow===e.source);if(f)f.style.height=Math.max(40,Math.min(3000,+d.h||0))+'px'});
let draftCode=null;S.ctab='html';
function codeCard(){if(!S.set.f.code)return'';
  if(!draftCode){const c=prof(S.me.id).code||{};draftCode={html:c.html||'',css:c.css||'',js:c.js||'',on:!!c.on}}
  const c=draftCode,len=c.html.length+c.css.length+c.js.length,any=(c.html+c.css+c.js).trim();
  return `<div class="card form" id="codeCard"><div class="row" style="justify-content:space-between"><h2 style="margin:0">Custom code</h2><span class="chip">For people who code</span></div>
   <p class="note" style="margin:0">Add your own section to your page with HTML, CSS and JavaScript. It runs in a locked box, so it can't see anyone's sign-in or PIN or other people's ${esc(W())}s, and it can't change the rest of the hub. Your code can read <code>GH.page</code> (your name, about me, feeling, colour, favourites) and <code>GH.posts</code> (your own posts).${S.set.f.codeImgs?'':' Pictures from other websites will not load; use pictures from your hub posts.'}</p>
   <div class="seg" style="margin:0">${[['html','HTML'],['css','CSS'],['js','JavaScript']].map(([k,l])=>`<button type="button" data-ctab="${k}" aria-pressed="${S.ctab===k}">${l}${c[k].trim()?' •':''}</button>`).join('')}</div>
   <textarea class="code" id="ucSrc" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="${{html:'HTML',css:'CSS',js:'JavaScript'}[S.ctab]} code" placeholder="${{html:'<h2>Hello</h2>',css:'h2 { color: hotpink; }',js:"document.querySelector('h2').textContent = 'Hi ' + GH.page.name;"}[S.ctab]}">${esc(c[S.ctab])}</textarea>
   <div class="row"><label class="opt" style="flex:1"><input type="checkbox" id="ucOn" ${c.on?'checked':''}><span><b>Show it on my page</b></span></label><span class="note" id="ucLen">${len.toLocaleString()} / ${CODE_MAX.toLocaleString()} characters</span></div>
   <div class="row"><button class="btn" id="ucRun">Run preview</button><button class="btn pri" id="ucSave">Save code</button><button class="btn gh" id="ucEx">Load an example</button>${any?'<button class="btn gh" id="ucClear">Clear</button>':''}<span class="note" id="ucMsg"></span></div>
   <div id="ucPrev" class="ucode">${any?codeFrame(S.me.id,c):'<p class="note" style="margin:0">Your preview shows here.</p>'}</div></div>`}

/* ---------- My home feed (master settings for what I land on and see) ---------- */
function feedCard(){if(!draftPrefs)draftPrefs=clone(savedPrefs());const P=draftPrefs,L=look();
  const tb=(k,on,label)=>`<button type="button" data-fp="${k}" aria-pressed="${!!on}">${label}</button>`;
  const opt=(k,val,label)=>`<button type="button" data-fpv="${k}" data-v="${val}" aria-pressed="${String(P[k])===String(val)}">${label}</button>`;
  const others=people().filter(m=>m.id!==S.me.id),cards=L.home.filter(c=>c.show);
  const count=myFeed(P).length,dirtyP=JSON.stringify(P)!==JSON.stringify(savedPrefs());
  return `<div class="card form" id="feedCard"><div class="row" style="justify-content:space-between"><h2 style="margin:0">My home feed</h2><span class="chip">Just for me</span></div>
   <p class="note" style="margin:0">Your master settings for the page you land on and what your feed shows. They follow you to any device.</p>
   <div class="fq"><b>Open the hub on</b><div class="seg" style="margin:0">${L.tabs.filter(t=>tabOn(t.k)).map(t=>opt('start',t.k,`${EM(t.emoji)}${esc(t.label)}`)).join('')}</div></div>
   <div class="fq"><b>Show in my feed</b><div class="chips">${tb('letters',P.letters,`${esc(cap(W()))}s`)}${tb('photos',P.photos,'Photos')}${tb('videos',P.videos,'Videos')}${tb('voices',P.voices,'Voice messages')}${tb('mine',P.mine,'My own posts')}${tb('toMe',!P.toMe,'Things sent to other people')}</div></div>
   <div class="fq"><b>From</b><div class="chips"><button type="button" data-fall aria-pressed="${!P.from.length}">Everyone</button>${others.map(m=>`<button type="button" data-fwho="${esc(m.id)}" aria-pressed="${P.from.includes(m.id)}">${av(m.id)}${esc(m.name)}</button>`).join('')}</div>${P.from.length?'<span class="note">Only the people you picked (and you, if My own posts is on).</span>':''}</div>
   <div class="fq"><b>Order</b><div class="seg" style="margin:0">${opt('order','new','Newest first')}${opt('order','old','Oldest first')}</div></div>
   <div class="fq"><b>How many at a time</b><div class="seg" style="margin:0">${[10,20,50,'all'].map(n=>opt('count',n,n==='all'?'All':n)).join('')}</div></div>
   <div class="fq"><b>How posts look</b><div class="seg" style="margin:0">${opt('view','full','Full')}${opt('view','compact','Compact')}</div></div>
   <div class="fq"><b>Replies</b><div class="seg" style="margin:0">${opt('comments','open','Show them')}${opt('comments','closed','Tuck them away')}</div></div>
   <div class="fq"><b>New since my last visit</b><div class="seg" style="margin:0">${opt('newBadge',true,'Mark them')}${opt('newBadge',false,"Don't mark")}</div></div>
   ${cards.length?`<div class="fq"><b>Cards on my Home</b><div class="chips">${cards.map(c=>`<button type="button" data-fcard="${c.k}" aria-pressed="${!P.hide.includes(c.k)}">${HOMECARDS[c.k][1]}</button>`).join('')}</div><span class="note">The hub owner picks which cards exist. You can hide any of them for yourself.</span></div>`:''}
   <div class="hl" style="border-radius:14px;padding:10px 12px;border:2px solid var(--ink)">With these settings your feed shows <b>${count}</b> post${count===1?'':'s'} right now.</div>
   <div class="row"><button class="btn pri" id="saveFeed" ${dirtyP?'':'disabled'}>Save my feed</button><button class="btn" id="undoFeed" ${dirtyP?'':'disabled'}>↺ Undo</button><button class="btn gh" id="defFeed">Hub defaults</button><span class="note" id="feedMsg"></span></div></div>`}

/* ---------- settings ---------- */
/* ---------- admin page (admin.html) ---------- */
const memberLink=()=>CFG.shareUrl||CFG.hubUrl||location.origin+location.pathname.replace(/admin\.html$/,'');
const adminLink=()=>CFG.adminUrl||'admin.html';
const tgl=(k,l)=>`<label class="opt"><input type="checkbox" data-f="${k}" ${S.set.f[k]?'checked':''}><span><b>${l}</b></span></label>`;
function vAbout(){const s=S.set,v=VERSIONS[s.version]||VERSIONS.friends;
  return `<div class="stack-v" style="max-width:760px"><div class="card"><h2>About this hub</h2><p>This is a <b>${esc(v.name)}</b> hub. ${esc(v.d)}</p><p class="note">Everyone in the hub can see every post, including ${esc(W())}s addressed to one person.</p><div class="row"><button class="btn" data-signout>Sign out</button>${admin()?`<a class="btn yel" href="${esc(adminLink())}">Admin page</a>`:''}</div></div></div>`}
/* admin console helpers */
const AF={q:'',role:'',kind:'',status:'',who:'',sort:'',dir:-1,sel:new Set(),cq:''};
const kindLbl=p=>({photo:'Photo',video:'Video',voice:'Voice message'}[p.kind]||cap(W()));
const fmtDate=t=>t?new Date(t).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'}):'—';
const fmtDT=t=>t?new Date(t).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}):'—';
const plural=(n,w,ws)=>n+' '+(n===1?w:(ws||w+'s'));
const clipTxt=(v,n=90)=>{v=String(v||'').replace(/\s+/g,' ').trim();return v.length>n?v.slice(0,n-1)+'…':v};
function stats(id){const ps=S.posts.filter(p=>p.uid===id),cs=S.comments.filter(c=>c.uid===id),rs=S.reacts.filter(r=>r.uid===id);
  return {posts:ps.length,comments:cs.length,reacts:rs.length,last:Math.max(0,...ps.map(p=>p.ts),...cs.map(c=>c.ts))}}
const badge=(t,k='')=>`<span class="a-badge ${k}">${esc(t)}</span>`;
const tile=(n,l,sub='',go='')=>`<${go?`button data-go="${go}"`:'div'} class="a-tile"><span class="a-num">${n}</span><span class="a-lbl">${l}</span>${sub?`<span class="a-sub">${sub}</span>`:''}</${go?'button':'div'}>`;
const ROLE={owner:'Owner',grownup:'Lead teacher',member:'Member'};
const sortBtn=(k,l)=>`<th scope="col"><button class="a-sort" data-sort="${k}">${l}${AF.sort===k?(AF.dir>0?' ↑':' ↓'):''}</button></th>`;
function sorted(rows,get){if(!AF.sort)return rows;const k=AF.sort,d=AF.dir;
  return [...rows].sort((a,b)=>{const x=get(a,k),y=get(b,k);return (typeof x==='string'?x.localeCompare(y):(x-y))*d})}
const hasCode=m=>!!(m&&m.code&&m.code.on&&((m.code.html||'')+(m.code.css||'')+(m.code.js||'')).trim());

function quickStart(){if(store.get('th_qs_hide'))return'';const active=S.members.filter(m=>m.status!=='pending'),L=fillLook(S.set.look);
  const items=[[S.set.title&&S.set.title!=='Teacher Hub','Give your hub a name','home','Design'],
    [!!(S.set.look&&(S.set.look.theme||S.set.look.pack)),'Pick a look or a ready-made pack','home','Design'],
    [!!L.welcome.trim(),'Write a welcome message','home','Design'],
    [!!S.set.joinCode,'Set a join code (optional)','rules','Settings'],
    [!!store.get('th_shared'),'Copy the member link and send it','share','Share links'],
    [active.length>1,'Let your first person in','people','People'],
    [S.posts.length>0,'Write the first post','','']];
  const done=items.filter(x=>x[0]).length;if(done===items.length)return'';
  return `<section class="a-card"><div class="a-head"><h2>Quick start</h2><span class="a-muted sm">${done} of ${items.length} done</span></div>
   <ul class="a-list">${items.map(([ok,lbl,tab,btn])=>`<li><div><span class="${ok?'a-done':''}">${ok?'<span class="a-badge ok">Done</span> ':''}${esc(lbl)}</span></div>${ok?'':tab?`<button class="a-btn sm" data-tab="${tab}">${btn}</button>`:`<a class="a-btn sm" href="${esc(CFG.hubUrl||'index.html')}">Open the hub</a>`}</li>`).join('')}</ul>
   <button class="a-btn sm" data-qshide style="justify-self:start">Hide this list</button></section>`}
function vOverview(){const act=people(),reqs=S.members.filter(m=>m.status==='pending'),pend=S.posts.filter(p=>p.status==='pending'),wk=Date.now()-7*864e5;
  const noPin=act.filter(m=>m.mustChange);
  const att=[reqs.length&&[plural(reqs.length,'join request')+' waiting','Approve or decline them in People.','people'],
    pend.length&&[plural(pend.length,'post')+' waiting for approval','Members cannot see them until they are approved.','approvals'],
    noPin.length&&[plural(noPin.length,'person','people')+' still on a one-time PIN',noPin.map(m=>m.name).join(', '),'people']].filter(Boolean);
  const kinds=[['letter',cap(W())+'s'],['photo','Photos'],['video','Videos'],['voice','Voice messages']].map(([k,l])=>[l,S.posts.filter(p=>p.kind===k).length,S.posts.filter(p=>p.kind===k&&p.ts>wk).length]);
  const top=act.map(m=>({m,...stats(m.id)})).sort((a,b)=>(b.posts+b.comments)-(a.posts+a.comments)).slice(0,6);
  const recent=[...S.posts.map(p=>({t:p.ts,uid:p.uid,what:(p.status==='pending'?'Posted (waiting) a ':'Posted a ')+kindLbl(p).toLowerCase(),d:p.title||p.text})),
    ...S.comments.map(c=>({t:c.ts,uid:c.uid,what:'Replied to '+name((S.posts.find(p=>p.id===c.postId)||{}).uid),d:c.text}))].sort((a,b)=>b.t-a.t).slice(0,12);
  return `${quickStart()}<div class="a-stats">${tile(act.length,'Members',plural(act.filter(m=>m.role!=='member').length,'owner or lead teacher','owners or lead teachers'),'people')}${tile(S.posts.length,'Posts',S.posts.filter(p=>p.ts>wk).length+' in the last 7 days','posts')}${tile(S.comments.length,'Replies',S.comments.filter(c=>c.ts>wk).length+' in the last 7 days','comments')}${tile(S.reacts.length,'Reactions')}${tile(reqs.length,'Join requests','','people')}${tile(pend.length,'Awaiting approval',S.set.approval?'Approval is on':'Approval is off','approvals')}</div>
   <div class="a-cols">
    <section class="a-card"><h2>Needs attention</h2>${att.length?`<ul class="a-list">${att.map(([t,d,go])=>`<li><div><b>${esc(t)}</b><span class="a-muted">${esc(d)}</span></div><button class="a-btn sm" data-go="${go}">Open</button></li>`).join('')}</ul>`:'<p class="a-muted">Nothing needs you right now.</p>'}</section>
    <section class="a-card"><h2>Posts by type</h2><table class="a-tbl"><thead><tr><th>Type</th><th class="n">All time</th><th class="n">Last 7 days</th></tr></thead><tbody>${kinds.map(([l,a,b])=>`<tr><td>${esc(l)}</td><td class="n">${a}</td><td class="n">${b}</td></tr>`).join('')}</tbody></table></section>
   </div>
   <div class="a-cols">
    <section class="a-card"><h2>Recent activity</h2>${recent.length?`<table class="a-tbl"><thead><tr><th>When</th><th>Who</th><th>What</th><th>Details</th></tr></thead><tbody>${recent.map(r=>`<tr><td class="nw">${fmtDT(r.t)}</td><td class="nw">${esc(name(r.uid))}</td><td class="nw">${esc(r.what)}</td><td class="a-muted">${esc(clipTxt(r.d,70))}</td></tr>`).join('')}</tbody></table>`:'<p class="a-muted">No activity yet.</p>'}</section>
    <section class="a-card"><h2>Most active</h2>${top.length?`<table class="a-tbl"><thead><tr><th>Person</th><th class="n">Posts</th><th class="n">Replies</th><th>Last active</th></tr></thead><tbody>${top.map(r=>`<tr><td><button class="a-link" data-adet="${esc(r.m.id)}">${esc(r.m.name)}</button></td><td class="n">${r.posts}</td><td class="n">${r.comments}</td><td class="nw">${r.last?ago(r.last):'—'}</td></tr>`).join('')}</tbody></table>`:'<p class="a-muted">No one yet.</p>'}</section>
   </div>`}

function vPeople(){const reqs=S.members.filter(m=>m.status==='pending'),q=AF.q.toLowerCase();
  let rows=people().map(m=>({m,...stats(m.id)})).filter(r=>(!q||r.m.name.toLowerCase().includes(q))&&(!AF.role||r.m.role===AF.role));
  rows=sorted(rows,(r,k)=>k==='name'?r.m.name.toLowerCase():k==='role'?r.m.role:k==='joined'?(r.m.joined||0):r[k]||0);
  const owner=S.me.role==='owner',det=S.adet&&mem(S.adet);
  return `${pinCard()}
   ${reqs.length?`<section class="a-card"><h2>Join requests <span class="a-count">${reqs.length}</span></h2><div class="a-scroll"><table class="a-tbl"><thead><tr><th>Name</th><th>Note</th><th>Asked</th><th>Role</th><th></th></tr></thead><tbody>${reqs.map(m=>`<tr><td><b>${esc(m.name)}</b></td><td class="a-muted">${esc(m.note||'—')}</td><td class="nw">${fmtDate(m.joined)}</td>
     <td><select class="a-input sm" data-rrole="${esc(m.id)}" aria-label="Role for ${esc(m.name)}"><option value="member">Member</option><option value="grownup">Lead teacher</option></select></td>
     <td class="a-acts"><button class="a-btn sm pri" data-okm="${esc(m.id)}">Approve and make PIN</button><button class="a-btn sm" data-rm="${esc(m.id)}">Decline</button></td></tr>`).join('')}</tbody></table></div></section>`:''}
   <div class="a-split${det?' open':''}"><section class="a-card">
    <div class="a-head"><h2>People <span class="a-count">${people().length}</span></h2>
     <div class="a-tools"><input class="a-input" id="afQ" data-af="q" type="search" placeholder="Search names" value="${esc(AF.q)}" aria-label="Search people">
      <select class="a-input" data-af="role" aria-label="Filter by role"><option value="">All roles</option>${Object.entries(ROLE).map(([k,l])=>`<option value="${k}" ${AF.role===k?'selected':''}>${l}</option>`).join('')}</select></div></div>
    <div class="a-scroll"><table class="a-tbl"><thead><tr>${sortBtn('name','Name')}${sortBtn('role','Role')}<th>Status</th>${sortBtn('joined','Joined').replace('<th ','<th class="a-hide" ')}${sortBtn('posts','Posts')}${sortBtn('comments','Replies')}${sortBtn('reacts','Reactions').replace('<th ','<th class="a-hide" ')}${sortBtn('last','Last active')}<th><span class="sr">Actions</span></th></tr></thead>
     <tbody>${rows.map(({m,posts,comments,reacts,last})=>{const self=m.id===S.me.id,lockOwner=m.role==='owner'&&!owner;
      return `<tr class="${S.adet===m.id?'sel':''}"><td><button class="a-person" data-adet="${esc(m.id)}">${av(m.id)}<b>${esc(m.name)}</b>${self?'<span class="a-muted">(you)</span>':''}</button></td>
      <td><select class="a-input sm" data-setrole="${esc(m.id)}" ${self||lockOwner?'disabled':''} aria-label="Role for ${esc(m.name)}">${Object.entries(ROLE).filter(([k])=>owner||k!=='owner'||m.role==='owner').map(([k,l])=>`<option value="${k}" ${m.role===k?'selected':''}>${l}</option>`).join('')}</select></td>
      <td>${m.mustChange?badge('One-time PIN','warn'):badge('Active','ok')}${hasCode(m)?badge('Custom code'):''}</td>
      <td class="nw a-hide">${fmtDate(m.joined)}</td><td class="n">${posts}</td><td class="n">${comments}</td><td class="n a-hide">${reacts}</td><td class="nw">${last?ago(last):'—'}</td>
      <td class="a-acts">${self?'':`<button class="a-btn sm" data-repin="${esc(m.id)}">New PIN</button><button class="a-btn sm danger" data-rm="${esc(m.id)}">Remove</button>`}</td></tr>`}).join('')||'<tr><td colspan="9" class="a-muted">No one matches.</td></tr>'}</tbody></table></div>
    <p class="a-muted sm">Remove deletes the person and everything they posted, replied and reacted, the same as leaving. New PIN signs them out and gives them a one-time PIN.</p>
    <div class="a-form-row"><label class="a-field">Add someone yourself<input class="a-input" id="nName" maxlength="30" placeholder="Name"></label>
     <label class="a-field">Role<select class="a-input" id="nRole"><option value="member">Member</option><option value="grownup">Lead teacher</option>${owner?'<option value="owner">Owner</option>':''}</select></label>
     <button class="a-btn pri" id="addMem">Add and make PIN</button><span class="a-muted" id="memMsg"></span></div>
   </section>${det?personDetail(det):''}</div>`}

function personDetail(m){const st=stats(m.id),ps=S.posts.filter(p=>p.uid===m.id).sort((a,b)=>b.ts-a.ts),c=m.code||{};
  const kinds=['letter','photo','video','voice'].map(k=>[k==='letter'?cap(W())+'s':{photo:'Photos',video:'Videos',voice:'Voice'}[k],ps.filter(p=>p.kind===k).length]);
  return `<aside class="a-card a-detail"><div class="a-head"><div class="a-person">${av(m.id)}<div><h2>${esc(m.name)}</h2><span class="a-muted">${ROLE[m.role]||m.role} · joined ${fmtDate(m.joined)}</span></div></div><button class="a-btn sm" data-adet="">Close</button></div>
   <dl class="a-dl"><div><dt>Posts</dt><dd>${st.posts}</dd></div><div><dt>Replies</dt><dd>${st.comments}</dd></div><div><dt>Reactions given</dt><dd>${st.reacts}</dd></div><div><dt>Last active</dt><dd>${st.last?ago(st.last):'—'}</dd></div></dl>
   <p class="a-muted sm">${kinds.map(([l,n])=>`${l}: ${n}`).join(' · ')}</p>
   ${m.mood||m.bio?`<h3>Their page</h3>${m.mood?`<p class="sm">Feeling ${esc(m.mood)}</p>`:''}${m.bio?`<p class="sm">${esc(m.bio)}</p>`:''}`:''}
   <h3>Custom code</h3>${hasCode(m)?`<p class="sm">${badge('On','ok')} ${[c.html&&'HTML',c.css&&'CSS',c.js&&'JavaScript'].filter(Boolean).join(', ')}, ${((c.html||'')+(c.css||'')+(c.js||'')).length.toLocaleString()} characters</p>
     <details class="a-code"><summary>See the code</summary>${['html','css','js'].filter(k=>c[k]).map(k=>`<b>${k.toUpperCase()}</b><pre>${esc(c[k])}</pre>`).join('')}</details>
     <button class="a-btn sm danger" data-codeoff="${esc(m.id)}">Turn off their custom code</button>`:`<p class="a-muted sm">${c.html||c.css||c.js?'Written but turned off.':'None.'}</p>`}
   <h3>Recent posts</h3>${ps.length?`<ul class="a-list">${ps.slice(0,8).map(p=>`<li><div><b>${esc(p.title||clipTxt(p.text,40)||kindLbl(p))}</b><span class="a-muted">${kindLbl(p)} · ${fmtDT(p.ts)}${p.status==='pending'?' · waiting':''}</span></div><button class="a-btn sm" data-apost="${esc(p.id)}">View</button></li>`).join('')}</ul>`:'<p class="a-muted sm">No posts yet.</p>'}
  </aside>`}

function postsTable(list,opts={}){const sel=AF.sel,ids=list.map(p=>p.id),all=ids.length&&ids.every(i=>sel.has(i)),nsel=ids.filter(i=>sel.has(i)).length;
  list=sorted(list,(p,k)=>k==='author'?name(p.uid).toLowerCase():k==='type'?p.kind:k==='reacts'?S.reacts.filter(r=>r.postId===p.id).length:k==='replies'?S.comments.filter(c=>c.postId===p.id).length:k==='title'?(p.title||p.text||'').toLowerCase():p.ts);
  if(!AF.sort)list=[...list].sort((a,b)=>b.ts-a.ts);
  return `${nsel?`<div class="a-bulk"><b>${nsel} selected</b><button class="a-btn sm pri" data-bulk="approve">Approve</button><button class="a-btn sm danger" data-bulk="remove">Remove</button><button class="a-btn sm" data-bulk="clear">Clear selection</button></div>`:''}
   <div class="a-scroll"><table class="a-tbl"><thead><tr><th class="ck"><input type="checkbox" data-selall="${esc(ids.join(','))}" ${all?'checked':''} aria-label="Select all"></th>${sortBtn('title','Post')}${sortBtn('type','Type')}${sortBtn('author','Author')}<th>To</th><th>Status</th>${sortBtn('reacts','Reactions')}${sortBtn('replies','Replies')}${sortBtn('ts','Posted')}<th><span class="sr">Actions</span></th></tr></thead>
   <tbody>${list.map(p=>{const rn=S.reacts.filter(r=>r.postId===p.id).length,cn=S.comments.filter(c=>c.postId===p.id).length,open=S.aopen===p.id,rx=postReacts(p);
    return `<tr class="${open?'sel':''}"><td class="ck"><input type="checkbox" data-sel="${esc(p.id)}" ${sel.has(p.id)?'checked':''} aria-label="Select post"></td>
     <td><button class="a-link" data-apost="${esc(p.id)}">${esc(p.title||clipTxt(p.text,60)||'(no title)')}</button>${p.title&&p.text?`<div class="a-muted sm">${esc(clipTxt(p.text,80))}</div>`:''}</td>
     <td class="nw">${kindLbl(p)}</td><td class="nw">${esc(name(p.uid))}</td><td class="nw">${p.kind==='photo'||p.kind==='video'||!p.to||p.to==='all'?'Everyone':esc(name(p.to))}</td>
     <td>${p.status==='pending'?badge('Waiting','warn'):badge('Live','ok')}</td>
     <td class="nw"><span class="a-rx" title="Reactions allowed on this post">${rx.map(r=>stk(r,16)).join('')}</span> ${rn}${Array.isArray(p.reacts)&&p.reacts.length?' <span class="a-muted sm">custom</span>':''}</td><td class="n">${cn}</td><td class="nw">${fmtDT(p.ts)}</td>
     <td class="a-acts">${p.status==='pending'?`<button class="a-btn sm pri" data-aapprove="${esc(p.id)}">Approve</button>`:''}<button class="a-btn sm danger" data-adel="${esc(p.id)}">Remove</button></td></tr>
     ${open?`<tr class="a-exp"><td colspan="10"><div class="hubview">${postCard(p)}</div></td></tr>`:''}`}).join('')||`<tr><td colspan="10" class="a-muted">${opts.empty||'No posts match.'}</td></tr>`}</tbody></table></div>`}
function vPosts(){const q=AF.q.toLowerCase();
  const list=S.posts.filter(p=>(!q||((p.title||'')+' '+(p.text||'')).toLowerCase().includes(q))&&(!AF.kind||p.kind===AF.kind)&&(!AF.who||p.uid===AF.who)&&(!AF.status||p.status===AF.status));
  return `<section class="a-card"><div class="a-head"><h2>Posts <span class="a-count">${list.length}${list.length!==S.posts.length?' of '+S.posts.length:''}</span></h2>
   <div class="a-tools"><input class="a-input" id="afQ" data-af="q" type="search" placeholder="Search titles and text" value="${esc(AF.q)}" aria-label="Search posts">
    <select class="a-input" data-af="kind" aria-label="Type"><option value="">All types</option>${[['letter',cap(W())+'s'],['photo','Photos'],['video','Videos'],['voice','Voice messages']].map(([k,l])=>`<option value="${k}" ${AF.kind===k?'selected':''}>${esc(l)}</option>`).join('')}</select>
    <select class="a-input" data-af="who" aria-label="Author"><option value="">Everyone</option>${people().map(m=>`<option value="${esc(m.id)}" ${AF.who===m.id?'selected':''}>${esc(m.name)}</option>`).join('')}</select>
    <select class="a-input" data-af="status" aria-label="Status"><option value="">Any status</option><option value="live" ${AF.status==='live'?'selected':''}>Live</option><option value="pending" ${AF.status==='pending'?'selected':''}>Waiting</option></select></div></div>
   ${postsTable(list)}<p class="a-muted sm">Select a post's title to open it as members see it. The small stickers show which reactions that post allows.</p></section>`}
function vApprovals(){const pend=S.posts.filter(p=>p.status==='pending');
  return `<section class="a-card"><div class="a-head"><h2>Approvals <span class="a-count">${pend.length}</span></h2><span class="a-muted">${S.set.approval?'Approval is on. Posts from members wait here until an owner or lead teacher approves them.':'Approval is off, so posts go up right away. Turn it on in Settings.'}</span></div>
   ${postsTable(pend,{empty:'Nothing is waiting.'})}</section>${typeof cbApprovals==='function'?cbApprovals():''}`}
function vComments(){const q=AF.cq.toLowerCase();
  const list=S.comments.filter(c=>!q||c.text.toLowerCase().includes(q)||name(c.uid).toLowerCase().includes(q)).sort((a,b)=>b.ts-a.ts);
  return `<section class="a-card"><div class="a-head"><h2>Replies <span class="a-count">${list.length}</span></h2><div class="a-tools"><input class="a-input" id="afC" data-af="cq" type="search" placeholder="Search replies or names" value="${esc(AF.cq)}" aria-label="Search replies"></div></div>
   <div class="a-scroll"><table class="a-tbl"><thead><tr><th>Reply</th><th>By</th><th>On</th><th>When</th><th><span class="sr">Actions</span></th></tr></thead><tbody>
   ${list.map(c=>{const p=S.posts.find(x=>x.id===c.postId)||{};return `<tr><td>${esc(c.text)}</td><td class="nw">${esc(name(c.uid))}</td><td><button class="a-link" data-apost="${esc(p.id||'')}">${esc(clipTxt(p.title||p.text||kindLbl(p),40))}</button><div class="a-muted sm">by ${esc(name(p.uid))}</div></td><td class="nw">${fmtDT(c.ts)}</td><td class="a-acts"><button class="a-btn sm danger" data-rmc="${esc(c.id)}">Remove</button></td></tr>`}).join('')||'<tr><td colspan="5" class="a-muted">No replies.</td></tr>'}</tbody></table></div></section>`}

const FEAT=[['plans','Lesson plans','Shared lesson plans. New plans are private to the teacher who makes them; they choose to keep it private, share it with teachers they pick, or share it with the whole hub. Plans can come straight from the Lesson Planner.'],['cal','Plan calendar','Each teacher drags their plans onto a calendar: across several days, paused and picked back up. Teammates see each other\'s shared plans on it.'],['letters',()=>cap(W())+'s','Written posts, with paper and stickers.'],['photos','Photos','Picture posts, saved to the Drive photo folder.'],['video','Videos','Recorded or uploaded, up to 1 minute. Kept private.'],['voice','Voice messages','Up to 3 minutes. Kept private.'],['pages','Member pages','Everyone gets a page they can decorate.'],['books','Cookbooks','Recipe books. New books are private to the person who makes them; they choose to keep it private, share it with people they pick, or publish it to the hub.'],['comments','Replies','People can reply under posts.'],['reactions','Reactions','Sticker reactions on posts.'],['postReacts','Pick reactions per post','The person posting chooses which reactions their post allows. Otherwise every post uses the hub set (Customize, Look).'],['toOne',()=>cap(W())+'s to one person','Address a '+W()+' to one person. Everyone can still read it.'],['code','Custom code on member pages','People who know HTML, CSS or JavaScript can add their own section to their page. It runs in a locked box with no access to sign-ins, PINs or other people\'s posts.'],['codeImgs','Outside pictures in custom code','Lets custom code load pictures from other websites. Off keeps everything inside the hub (and stops outside sites from seeing who visits).']];
function vRules(){const s=S.set;return `<div class="a-settings">
  <section class="a-card"><h2>General</h2><div class="a-grid2"><label class="a-field">Hub name<input class="a-input" id="sTitle" maxlength="40" value="${esc(s.title)}"></label><label class="a-field">Tagline<input class="a-input" id="sTag" maxlength="80" value="${esc(s.tagline)}"></label></div></section>
  <section class="a-card"><h2>Version</h2><p class="a-muted sm">Changing the version also sets approval and one-person ${esc(W())}s to that version's defaults.</p><div class="a-radios">${Object.entries(VERSIONS).map(([k,v])=>`<label class="a-radio"><input type="radio" name="ver" value="${k}" ${s.version===k?'checked':''}><span><b>${v.name}</b><span class="a-muted sm">${v.d}</span></span></label>`).join('')}</div></section>
  <section class="a-card"><h2>Features</h2><table class="a-tbl a-feat"><tbody>${FEAT.map(([k,l,d])=>`<tr><td class="ck"><input type="checkbox" id="f_${k}" data-f="${k}" ${s.f[k]?'checked':''}></td><td><label for="f_${k}"><b>${esc(typeof l==='function'?l():l)}</b></label><div class="a-muted sm">${esc(d)}</div></td></tr>`).join('')}</tbody></table></section>
  <section class="a-card"><h2>Access</h2><label class="a-field">Join code <span class="a-muted sm">Optional. People need it to ask to join. Leave blank so anyone with the link can ask.</span><input class="a-input" id="sCode" maxlength="20" value="${esc(s.joinCode||'')}"></label>
   <label class="a-check"><input type="checkbox" id="sAppr" ${s.approval?'checked':''}><span><b>Approve posts before others see them</b><span class="a-muted sm">Owners and lead teachers approve. The Kids version turns this on.</span></span></label></section>
  <div class="a-savebar"><button class="a-btn pri" id="saveSet">Save settings</button><span class="a-muted" id="setMsg"></span></div>
  <section class="a-card"><h2>Appearance</h2><p class="a-muted sm">Colours, fonts, header, tabs, Home cards, quotes, prompts, stickers, packs, the hub's reaction set and whether tabs use emoji.</p><button class="a-btn" data-customize>Open the customizer</button></section></div>`}
function vShare(){const ml=memberLink(),code=S.set.joinCode||'';
  const msg=`Come join ${S.set.title}! Open ${ml} and tap "New here? Ask to join".${code?` The join code is ${code}.`:''} I'll send you a PIN once I let you in.`;
  const row=(lbl,url,nt)=>`<tr><th scope="row">${lbl}</th><td><input class="a-input" readonly value="${esc(url)}"><div class="a-muted sm">${nt}</div></td><td class="a-acts"><button class="a-btn sm" data-copy="${esc(url)}">Copy</button><a class="a-btn sm" href="${esc(url)}" target="_blank" rel="noopener">Open</a></td></tr>`;
  return `<section class="a-card"><h2>Links</h2><table class="a-tbl a-links"><tbody>
    ${row('Member link',ml,CFG.shareUrl?'The frozen copy for members. It only changes when you ask for an update.':'Set shareUrl in config.js to give members a separate frozen copy.')}
    ${CFG.shareUrl&&CFG.hubUrl?row('Main hub',CFG.hubUrl,'Where new features show up first. Same people and posts.'):''}
    ${row('Admin console',CFG.adminUrl||location.href.split('#')[0],'Only owners and lead teachers can use it.')}</tbody></table></section>
   <section class="a-card"><h2>Invite message</h2><textarea id="inviteText" class="a-input" readonly rows="4">${esc(msg)}</textarea>
    <div class="a-form-row"><button class="a-btn pri" data-copy-el="inviteText">Copy message</button><span class="a-muted sm">${code?'Includes your join code.':'No join code is set, so anyone with the link can ask. Set one in Settings.'}</span></div></section>`}
const siteLink=()=>memberLink();
function pinMsg(p){return `Hi ${p.name}! You're in ${S.set.title}. Sign in at ${siteLink()} with your name (${p.name}) and this one-time PIN: ${p.pin}. Then you'll pick your own PIN.`}
function pinCard(){const p=S.pinFor;if(!p)return'';
  return `<section class="a-card a-callout"><h2>One-time PIN for ${esc(p.name)}: <span class="a-pin">${esc(p.pin)}</span></h2>
   <p class="sm">Send this to them now. It works once: they pick their own PIN when they sign in.</p>
   <textarea id="pinText" class="a-input" readonly rows="3">${esc(pinMsg(p))}</textarea>
   <div class="a-form-row"><button class="a-btn pri" id="copyPin">Copy message</button><button class="a-btn" id="donePin">Done</button><span class="a-muted" id="copyMsg"></span></div></section>`}

/* ---------- Customize panel ---------- */
const dirty=()=>S.edit&&(JSON.stringify(draftLook)!==JSON.stringify(fillLook(S.set.look))||draftRules.title!==S.set.title||draftRules.tagline!==S.set.tagline||draftRules.version!==S.set.version);
function picRow(key,label){const L=draftLook;return `<div class="row"><label class="f" style="flex:1">${label}<input type="file" accept="image/*" data-lookpic="${key}"></label>${L[key]?`<button class="btn sm gh" type="button" data-nopic="${key}">✕ Remove</button>`:''}</div>`}
function pLook(){const L=draftLook,T=THEMES[L.theme];return `
  <div class="pgrp"><div class="row" style="justify-content:space-between"><h3>Theme</h3><button class="btn sm yel" data-surprise>Surprise me</button></div>
   <div class="themes">${Object.entries(THEMES).map(([k,t])=>`<button data-theme-pick="${k}" aria-pressed="${L.theme===k}"><span class="sw"><i style="background:${t.acc}"></i><i style="background:${t.bg1}"></i><i style="background:${t.mint}"></i><i style="background:${t.ink}"></i></span><b>${t.dark?'':''}${t.name}</b></button>`).join('')}</div>
   <div class="colors" style="margin-top:10px">
    <label><input type="color" data-lookcol="acc" value="${hexOk(L.acc)?L.acc:T.acc}"> Main colour</label>
    <label><input type="color" data-lookcol="bg" value="${hexOk(L.bg)?L.bg:T.bg1}"> Background</label>
    <label><input type="color" data-lookcol="ink" value="${hexOk(L.ink)?L.ink:T.ink}"> Text and outlines</label>
    <label><input type="color" data-lookcol="hink" value="${hexOk(L.hink)?L.hink:'#ffffff'}"> Header text</label></div>
   <button class="btn sm gh" id="resetCols" style="margin-top:8px">↺ Use the theme's colours</button></div>
  <div class="pgrp"><h3>Shape and size</h3>
   ${[['shape','Corners'],['lines','Outlines'],['size','Text size'],['headAlign','Header layout'],['headSize','Header height']].map(([k,lbl])=>`<b style="font-size:14px;display:block;margin:6px 0 4px">${lbl}</b><div class="shapes" style="grid-template-columns:repeat(${SHAPES[k].length},minmax(0,1fr))">${SHAPES[k].map(o=>`<button data-shape-k="${k}" data-shape-v="${o[0]}" aria-pressed="${L[k]===o[0]}">${k==='shape'?`<i style="border-radius:${o[2]}px"></i>`:k==='lines'?`<i style="border:${o[2]} #1d1626;box-shadow:${o[0]==='chunky'?'0 2px 0 #1d1626':o[0]==='none'?'0 3px 8px #0003':'none'}"></i>`:k==='size'?`<span style="font-size:${Math.round(16*o[2])}px">Aa</span>`:''}${o[1]}</button>`).join('')}</div>`).join('')}</div>
  <div class="pgrp"><h3>Font</h3><div class="pick fonts">${Object.entries(FONTS).map(([k,f])=>`<button data-font-pick="${k}" aria-pressed="${L.font===k}" style="font-family:'${f.h}'">Aa<small>${f.n}</small></button>`).join('')}</div></div>
  <div class="pgrp"><h3>Header</h3><div class="pick">${PATTERNS.map(p=>`<button data-head-pick="${p}" aria-pressed="${!L.headerPhoto&&L.header===p}" aria-label="${p} header"><span class="pat" style="background-color:${hexOk(L.acc)?L.acc:T.acc};${pattern(p)}"></span></button>`).join('')}</div>
   ${picRow('headerPhoto','Or use a picture')}</div>
  <div class="pgrp"><h3>Logo</h3><label class="f">A few letters before the hub name<input id="lkLogo" maxlength="6" value="${esc(L.logo)}" placeholder="GH"></label>${picRow('logoPhoto','Or use a picture')}</div>
  <div class="pgrp"><h3>Wallpaper</h3><div class="pick">${PATTERNS.map(p=>`<button data-wall-pick="${p}" aria-pressed="${!L.wallPhoto&&L.wall===p}" aria-label="${p} wallpaper"><span class="pat" style="background-color:${T.bg1};${pattern(p,hexOk(L.acc)?L.acc:T.acc,.3)}"></span></button>`).join('')}</div>${picRow('wallPhoto','Or a faded picture')}</div>
  <div class="pgrp"><h3>Reactions</h3><p class="note" style="margin:0 0 6px">Pick up to 6 stickers people can react with.</p><div class="pick">${allStickers(L).map(x=>`<button data-react-pick="${esc(x)}" aria-pressed="${L.reacts.includes(x)}" aria-label="${esc(stName(x))}">${stk(x,30,L)}</button>`).join('')}</div></div>`}
function pLayout(){const L=draftLook,R=draftRules;return `
  <div class="pgrp"><h3>Name and tagline</h3><p class="note" style="margin:0 0 6px">Or tap them right on the cover.</p>
   <label class="f">Hub name<input id="lkTitle" maxlength="40" value="${esc(R.title)}"></label><label class="f" style="margin-top:8px">Tagline<input id="lkTag" maxlength="80" value="${esc(R.tagline)}"></label></div>
  <div class="pgrp"><h3>Tabs</h3><div class="seg" style="margin:0 0 8px"><button data-emoji="0" aria-pressed="${!L.emoji}">No emoji</button><button data-emoji="1" aria-pressed="${!!L.emoji}">Emoji on tabs</button></div><p class="note" style="margin:0 0 6px">Name and order${L.emoji?', plus an emoji for each':''}. Turn Letters, Photos and Pages on or off in Hub rules.</p>
   <div class="olist">${L.tabs.map((t,i)=>`<div class="orow">${L.emoji?`<input type="text" class="emo" data-tabemo="${i}" maxlength="4" value="${esc(t.emoji||'')}" aria-label="Emoji for the ${t.k} tab">`:''}<div class="grow"><input type="text" data-tablabel="${i}" maxlength="20" value="${esc(t.label)}" aria-label="Name for the ${t.k} tab">${tabOn(t.k)?'':'<span class="note">Off in Hub rules</span>'}</div><button class="mv" data-tabmv="${i}" data-d="-1" aria-label="Move up">↑</button><button class="mv" data-tabmv="${i}" data-d="1" aria-label="Move down">↓</button></div>`).join('')}</div>
   <label class="f" style="margin-top:10px">What to call a letter<input id="lkWord" maxlength="20" value="${esc(L.word)}" placeholder="letter, note, journal entry, postcard…"></label></div>
  <div class="pgrp"><h3>Home cards</h3><p class="note" style="margin:0 0 6px">Or use the yellow bars on each card.</p>
   <div class="olist">${L.home.map((c,i)=>`<div class="orow"><label class="grow" style="display:flex;gap:8px;align-items:center;font-weight:900"><input type="checkbox" data-homeshow="${i}" ${c.show?'checked':''} style="width:20px;height:20px;accent-color:var(--acc)">${HOMECARDS[c.k][1]}</label><select class="inp" data-homeside="${i}" style="min-height:38px;padding:4px" aria-label="Where ${HOMECARDS[c.k][1]} goes"><option value="main" ${c.side?'':'selected'}>Main</option><option value="side" ${c.side?'selected':''}>Side</option></select><button class="mv" data-homemv="${i}" data-d="-1" aria-label="Move up">↑</button><button class="mv" data-homemv="${i}" data-d="1" aria-label="Move down">↓</button></div>`).join('')}</div></div>
  <div class="pgrp"><h3>Welcome card</h3><label class="f">Shown under "Welcome, (their name)!"<textarea id="lkWelcome" maxlength="400" style="min-height:80px" placeholder="So happy you're here! Write a letter to someone today.">${esc(L.welcome)}</textarea></label></div>
  <div class="pgrp"><h3>Links card</h3><p class="note" style="margin:0 0 6px">Buttons to other places, like a group chat, a shared calendar or a playlist. Links must start with https://</p>
   <div class="olist">${L.links.map((x,i)=>`<div class="orow" style="flex-wrap:wrap">${L.emoji?`<input type="text" class="emo" data-lkemo="${i}" maxlength="4" value="${esc(x.emoji||'')}" aria-label="Emoji">`:''}<div class="grow" style="display:grid;gap:4px;flex:1"><input type="text" data-lklabel="${i}" maxlength="30" value="${esc(x.label||'')}" placeholder="Button name" aria-label="Button name"><input type="text" data-lkurl="${i}" maxlength="400" value="${esc(x.url||'')}" placeholder="https://…" aria-label="Link"></div><button class="mv" data-lkrm="${i}" aria-label="Remove link">✕</button></div>`).join('')}</div>
   <button class="btn sm" data-lkadd style="margin-top:6px" ${L.links.length>=12?'disabled':''}>+ Add a link</button></div>
  <div class="pgrp"><h3>Sign-in screen</h3><label class="f">A message people see before they sign in<textarea id="lkGate" maxlength="300" style="min-height:70px" placeholder="Welcome to our little corner of the internet!">${esc(L.gateMsg)}</textarea></label><p class="note" style="margin:4px 0 0">The sign-in screen also uses your theme, font and logo.</p></div>
  <div class="pgrp"><h3>Quote of the day</h3>
   <div class="seg" style="margin:0 0 8px">${PICKS.map(([k,l])=>`<button data-qmode="${k}" aria-pressed="${L.quoteMode===k}">${l}</button>`).join('')}</div>
   <label class="f">One per line. Put " — " before who said it, like: Be kind. — Grandma<textarea id="lkQuotes" style="min-height:170px">${esc(L.quotes.join('\n'))}</textarea></label>
   <div class="row" style="margin-top:6px"><button class="btn sm gh" data-qstart>↺ Starter quotes</button><span class="note">${L.quotes.length} quote${L.quotes.length===1?'':'s'}</span></div></div>
  <div class="pgrp"><h3>Journal prompts</h3>
   <div class="seg" style="margin:0 0 8px">${PICKS.map(([k,l])=>`<button data-pmode="${k}" aria-pressed="${L.promptMode===k}">${l}</button>`).join('')}</div>
   <label class="f">One per line. "Need an idea?" always picks one at random.<textarea id="lkPrompts" style="min-height:170px">${esc(L.prompts.join('\n'))}</textarea></label></div>`}
function pStickers(){const L=draftLook;return `
  <div class="pgrp"><h3>My stickers</h3><p style="margin:0 0 8px">Turn your own pictures into stickers, like a theme in Visuals Studio. They show up everywhere stickers do: on pages, on ${esc(W())}s and as reactions. Pictures with see-through backgrounds (PNG) look best.</p>
   <div class="row"><input class="inp" id="stName" maxlength="24" placeholder="Name, like Our dog" style="flex:1"><label class="btn pri" style="cursor:pointer">+ Add a picture<input type="file" accept="image/*" id="stFile" hidden></label></div></div>
  <div class="pgrp"><h3>Yours (${L.stickers.length})</h3>${L.stickers.length?`<div class="olist">${L.stickers.map((x,i)=>`<div class="orow">${stk(x.key,44,L)}<div class="grow"><input type="text" data-stname="${i}" maxlength="24" value="${esc(x.name||'')}" aria-label="Sticker name"></div><button class="mv" data-strm="${i}" aria-label="Remove sticker"></button></div>`).join('')}</div><p class="note" style="margin:8px 0 0">Removing a sticker takes it off reactions. Pages and posts that used it just stop showing it.</p>`:'<p class="note" style="margin:0">None yet.</p>'}</div>
  <div class="pgrp"><h3>Built in (${STICKERS.length})</h3><div class="pick">${STICKERS.map(x=>`<span class="chip" style="padding:4px">${stk(x,30)}</span>`).join('')}</div></div>`}
function lookSnapshot(L){const o=clone(L);delete o.saved;return o}
function pPacks(){const L=draftLook;return `
  <div class="pgrp"><h3>My saved looks</h3><p class="note" style="margin:0 0 6px">Save the look you have now so you can switch back to it any time, like holiday or summer looks.</p>
   <div class="row"><input class="inp" id="svName" maxlength="30" placeholder="Name, like Christmas look" style="flex:1"><button class="btn sm pri" data-svsave ${L.saved.length>=8?'disabled':''}>Save this look</button></div>
   ${L.saved.length?`<div class="olist" style="margin-top:8px">${L.saved.map((x,i)=>`<div class="orow"><div class="grow"><b>${esc(x.name)}</b><br><span class="note">${esc(THEMES[x.look?.theme]?.name||'')} · ${esc(FONTS[x.look?.font]?.n||'')}</span></div><button class="btn sm" data-svuse="${i}">Use</button><button class="mv" data-svrm="${i}" aria-label="Delete saved look">✕</button></div>`).join('')}</div>`:'<p class="note" style="margin:6px 0 0">None saved yet. You can keep up to 8.</p>'}</div>
  <div class="pgrp"><h3>Copy a look to another hub</h3><p class="note" style="margin:0 0 6px">Copy this code and paste it into another Teacher Hub copy's Customize panel.</p>
   <div class="row"><button class="btn sm" data-lkcopy>Copy look code</button></div>
   <label class="f" style="margin-top:8px">Paste a look code<textarea id="lkPaste" style="min-height:60px" placeholder="Paste here, then tap Use pasted look"></textarea></label>
   <div class="row" style="margin-top:6px"><button class="btn sm" data-lkpaste>Use pasted look</button></div></div>
  <div class="pgrp"><h3>Ready-made packs</h3><p style="margin:0">A pack changes the colours, font, patterns, tab names, what letters are called, reactions and prompts all at once. Your stickers, logo and cards stay. Nothing is saved until you tap Save.</p></div>
  <div class="packs">${Object.entries(PACKS).map(([k,p])=>`<div class="pack" data-on="${L.pack===k}"><div class="row">${L.emoji?`<span class="e" aria-hidden="true">${p.e}</span>`:''}<div class="grow" style="flex:1"><b style="font-size:17px">${esc(p.n)}</b><br><span class="note" style="${L.pack===k?'color:#5d4a00':''}">${esc(p.d)}${p.version?` Sets the ${VERSIONS[p.version].name} version.`:''}</span></div></div><div class="row"><span class="pick">${(p.look.reacts||[]).map(x=>stk(x,24)).join('')}</span><button class="btn sm ${L.pack===k?'':'pri'}" data-pack="${k}" style="margin-left:auto">${L.pack===k?'✓ In use':'Use this pack'}</button></div></div>`).join('')}</div>
  <div class="pgrp"><button class="btn yel" data-surprise style="width:100%">Surprise me</button></div>`}
function renderPanel(){const P=$('#panel');if(!S.edit){P.classList.add('hide');return}
  P.classList.remove('hide');
  const tabsP=[['look','Look'],['layout','Layout'],['stickers','Stickers'],['packs','Packs']];
  const keepScroll=P.querySelector('.pbody')?.scrollTop||0,sameTab=P.dataset.t===S.ptab;
  P.dataset.t=S.ptab;
  P.innerHTML=`<div class="panel-h"><h2>Customize</h2><button class="btn sm" data-editdone>✕ Close</button></div>
   <div class="ptabs" role="tablist">${tabsP.map(([k,l])=>`<button role="tab" data-ptab="${k}" aria-selected="${S.ptab===k}">${l}</button>`).join('')}</div>
   <div class="pbody">${{look:pLook,layout:pLayout,stickers:pStickers,packs:pPacks}[S.ptab]()}</div>
   <div class="pfoot"><p class="note">${dirty()?'You have changes. Only you can see them until you save.':'Everything is saved. Tap anything on the page to change it.'}</p><button class="btn" id="undoLook" ${dirty()?'':'disabled'}>↺ Undo</button><button class="btn pri" id="saveLook" ${dirty()?'':'disabled'} style="flex:1">Save for everyone</button></div>`;
  if(sameTab)P.querySelector('.pbody').scrollTop=keepScroll}
function startEdit(){if(MODE!=='admin'){location.href=adminLink();return}S.edit=true;draftLook=fillLook(S.set.look);draftRules={title:S.set.title,tagline:S.set.tagline,version:S.set.version};S.tab='home';render();scrollTo(0,0)}
function endEdit(){S.edit=false;draftLook=null;draftRules=null;render()}
function applyPack(k){const p=PACKS[k],L=draftLook;Object.assign(L,{theme:p.look.theme,font:p.look.font,header:p.look.header,wall:p.look.wall,acc:'',bg:'',ink:'',hink:'',headerPhoto:'',wallPhoto:'',pack:k});
  if(p.look.word)L.word=p.look.word;if(p.look.reacts)L.reacts=[...p.look.reacts];if(p.look.prompts)L.prompts=[...p.look.prompts];
  if(p.look.tabs)L.tabs=L.tabs.map(t=>p.look.tabs[t.k]?{...t,emoji:p.look.tabs[t.k][0],label:p.look.tabs[t.k][1]}:t);
  if(p.version)draftRules.version=p.version}
function surprise(){const L=draftLook,pick=a=>a[Math.floor(Math.random()*a.length)];
  Object.assign(L,{theme:pick(Object.keys(THEMES).filter(k=>k!==L.theme)),font:pick(Object.keys(FONTS)),header:pick(PATTERNS.filter(p=>p!=='plain')),wall:pick(['plain','dots','hearts','stars','flowers','waves']),acc:'',bg:'',ink:'',hink:'',headerPhoto:'',wallPhoto:'',pack:''});
  const st=[...STICKERS].sort(()=>Math.random()-.5);L.reacts=st.slice(0,4)}

/* ---------- render ---------- */
function render(){
  const R=rules(),L=look();
  const tt=$('#hubTitleText'),tg=$('#hubTag');
  if(document.activeElement!==tt)tt.textContent=R.title||'Teacher Hub';
  if(document.activeElement!==tg)tg.textContent=R.tagline||'';
  tt.contentEditable=tg.contentEditable=S.edit?'plaintext-only':'false';
  if(S.edit){tt.setAttribute('aria-label','Hub name (tap to change)');tg.setAttribute('aria-label','Tagline (tap to change)')}
  document.title=R.title||'Teacher Hub';applyLook();
  document.body.classList.toggle('edon',S.edit);
  $('#editBtn').classList.toggle('hide',MODE!=='admin'||!admin()||S.edit);
  const al=$('#adminLink');if(al){al.classList.toggle('hide',MODE==='admin'||!admin()||S.demo);al.href=adminLink()}
  $('#meName').textContent=S.me.name||name(S.me.id);const a=document.createElement('span');a.innerHTML=av(S.me.id);a.firstChild.id='meAv';$('#meAv').replaceWith(a.firstChild);
  tabs();
  if(MODE==='admin'){
    const titles={overview:'Overview',people:'People',posts:'Posts',approvals:'Approvals',comments:'Replies',home:'Design',rules:'Settings',share:'Share links'};
    $('#aTitle').textContent=S.edit?'Customize the hub':titles[S.tab]||'';$('#aHub').textContent=R.title||'Teacher Hub';
    $('#aWho').textContent=S.me.name?'Signed in as '+S.me.name+' ('+(ROLE[S.me.role]||S.me.role)+')':'';
    const prev=S.tab==='home'||S.edit;$('#previewWrap').classList.toggle('hide',!prev);$('#view').classList.toggle('hubview',prev);
    if(!S.demo&&S.me.id!=='demo-me'&&!admin()){$('#view').innerHTML=`<section class="a-card"><h2>This console is for the hub owner</h2><p>You are signed in as a member, so there is nothing to manage here.</p><a class="a-btn pri" href="${esc(memberLink())}">Go to the hub</a></section>`;$('#anav').innerHTML='';renderPanel();return}
    $('#view').innerHTML=prev?(S.edit?'':`<div class="a-card a-callout a-row"><span>This is what members see. Open the customizer to change colours, fonts, cards, tabs and reactions.</span><button class="a-btn pri" data-customize>Customize</button></div>`)+vHome()
      :({overview:vOverview,people:vPeople,posts:vPosts,approvals:vApprovals,comments:vComments,rules:vRules,share:vShare}[S.tab]||vOverview)();
    renderPanel();if(S.demo&&!S.edit)note('Sample hub. Connect your Apps Script to manage your real one.',true);return}
  $('#view').innerHTML=({plans:()=>typeof vPlans==='function'?vPlans():'',cal:()=>typeof vCal==='function'?vCal():'',home:vHome,letters:vLetters,photos:vPhotos,pages:vPages,mine:vMine,books:()=>typeof vBooks==='function'?vBooks():'',about:vAbout}[S.tab]||vHome)();
  renderPanel();
  if(S.demo&&!S.edit)note('Sample hub. Connect your Apps Script to start your real one.',true);
}

function reView(){const a=document.activeElement,id=a&&a.id,pos=a&&a.selectionStart;render();if(id){const e=document.getElementById(id);if(e){e.focus();try{e.setSelectionRange(pos,pos)}catch{}}}}
/* ---------- pictures ---------- */
async function shrink(file,max=1600,png){const img=await createImageBitmap(file);const k=Math.min(1,max/Math.max(img.width,img.height));const c=document.createElement('canvas');c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);return png?c.toDataURL('image/png'):c.toDataURL('image/jpeg',.85)}
async function uploadPic(data,what){if(S.demo)return data;const j=await api('upload',{photo:data,what:what||''});return j.photoId}

/* ---------- composer ---------- */
/* ---------- recording (camera / microphone) ---------- */
const LIMIT={video:60,voice:180};
let rec=null;
function stopStream(){if(rec?.stream)rec.stream.getTracks().forEach(t=>t.stop());if(rec?.timer)clearInterval(rec.timer)}
function pickMime(kind){const opts=kind==='video'?['video/webm;codecs=vp8,opus','video/webm','video/mp4']:['audio/webm;codecs=opus','audio/webm','audio/mp4'];return opts.find(m=>window.MediaRecorder&&MediaRecorder.isTypeSupported(m))||''}
function recUI(){const k=rec.kind,b=$('#recBtns'),t=$('#recTime');if(!b)return;
  t.innerHTML=(rec.state==='rec'?'<span class="recdot"></span> ':'')+clock(rec.secs)+' / '+clock(LIMIT[k]);
  b.innerHTML=rec.state==='rec'?'<button type="button" class="btn pri" id="recStop">⏹ Stop</button>':rec.blob?'<button type="button" class="btn" id="recAgain">↺ Record again</button>':`<button type="button" class="btn pri" id="recGo">Start recording</button>`;
  const done=$('#recDone');if(rec.blob&&!done.dataset.u){done.dataset.u=1;done.innerHTML=(k==='video'?`<video controls playsinline src="${rec.url}"></video>`:`<audio controls src="${rec.url}"></audio>`)+`<span class="note">Ready to post (${clock(rec.secs)}).</span>`}
  if(!rec.blob){done.innerHTML='';delete done.dataset.u}
  const live=$('#recLive');if(live)live.classList.toggle('hide',!(rec.state==='rec'||rec.state==='live'))}
async function recStart(){const k=rec.kind;
  if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw new Error('This browser cannot record here. Try "Pick a file" instead.');
  rec.stream=await navigator.mediaDevices.getUserMedia(k==='video'?{video:{facingMode:'user',width:{ideal:640},height:{ideal:480}},audio:true}:{audio:true});
  if(k==='video'){const v=$('#recLive');v.srcObject=rec.stream;v.play().catch(()=>{})}
  const mime=pickMime(k);rec.chunks=[];rec.mr=new MediaRecorder(rec.stream,{...(mime?{mimeType:mime}:{}),videoBitsPerSecond:700000,audioBitsPerSecond:48000});
  rec.mr.ondataavailable=e=>{if(e.data.size)rec.chunks.push(e.data)};
  rec.mr.onstop=()=>{const type=(rec.mr.mimeType||mime||(k==='video'?'video/webm':'audio/webm')).split(';')[0];rec.blob=new Blob(rec.chunks,{type});rec.url=URL.createObjectURL(rec.blob);rec.state='done';stopStream();recUI()};
  rec.secs=0;rec.state='rec';rec.mr.start(1000);
  rec.timer=setInterval(()=>{rec.secs++;if(rec.secs>=LIMIT[k])rec.mr.state==='recording'&&rec.mr.stop();recUI()},1000);recUI()}
const blobToData=b=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(b)});
function compose(kind,prompt){
  stopStream();rec=(kind==='video'||kind==='voice')?{kind,state:'idle',secs:0}:null;
  const canTo=kind!=='photo'&&S.set.f.toOne&&VERSIONS[rules().version]?.letters!==false;
  const isMedia=!!rec;
  $('#composer').innerHTML=`<h2>${{photo:'Post a photo',video:'Record a video',voice:'Voice message'}[kind]||'Write a '+esc(W())}</h2>
   ${isMedia?`<div class="recbox">${kind==='video'?'<video id="recLive" class="hide" muted playsinline autoplay></video>':''}
     <div class="row"><span id="recBtns"></span><span class="chip" id="recTime">0:00</span><label class="btn gh sm" style="cursor:pointer;margin-left:auto">Or pick a file<input type="file" id="recFile" accept="${kind==='video'?'video/*':'audio/*'}" hidden></label></div>
     <div id="recDone" class="stack-v" style="gap:6px"></div>
     <span class="note">${kind==='video'?'Up to 1 minute.':'Up to 3 minutes.'} Your browser will ask to use the ${kind==='video'?'camera and microphone':'microphone'}.</span></div>`:''}
   ${canTo?`<label class="f">To <select id="cTo"><option value="all">Everyone</option>${people().filter(m=>m.id!==S.me.id).map(m=>`<option value="${esc(m.id)}">${esc(m.name)}</option>`).join('')}</select></label>`:''}
   ${kind==='photo'?`<label class="f">Photo <input id="cImg" type="file" accept="image/*" required></label>`:''}
   <label class="f">${kind==='letter'?'Title':'Caption title'} <input id="cTitle" maxlength="80" value="${esc(prompt||'')}"></label>
   <label class="f">${kind==='letter'?'Your '+esc(W()):'Caption <span class="note">(optional)</span>'} <textarea id="cText" maxlength="4000" ${kind==='letter'?'required':''} ${isMedia?'style="min-height:70px"':''}></textarea></label>
   ${kind==='letter'&&look().prompts.length?'<div><button class="btn sm yel" type="button" id="cIdea">Need an idea?</button></div>':''}
   ${kind==='letter'?`<div><b>Paper</b><div class="seg" style="margin:6px 0 0">${PAPERS.map(([k,l],i)=>`<button type="button" data-paper="${k}" aria-pressed="${i===0}">${l}</button>`).join('')}</div></div>`:''}
   <div><b>Stickers</b> <span class="note">(up to 3)</span><div class="pick" style="margin-top:6px">${allStickers().map(x=>`<button type="button" data-cstk="${esc(x)}" aria-pressed="false" aria-label="${esc(stName(x))} sticker">${stk(x,30)}</button>`).join('')}</div></div>
   ${S.set.f.reactions&&S.set.f.postReacts?`<div><b>Reactions people can use</b> <span class="note">(up to 6; starts with the hub's set)</span><div class="pick" style="margin-top:6px">${allStickers().map(x=>`<button type="button" data-crx="${esc(x)}" aria-pressed="${look().reacts.includes(x)}" aria-label="${esc(stName(x))} reaction">${stk(x,30)}</button>`).join('')}</div></div>`:''}
   ${S.set.approval&&!admin()?'<p class="note" style="margin:0">A lead teacher will approve this before others see it.</p>':''}
   <div class="row"><button class="btn pri" value="ok" id="cGo">Post</button><button class="btn" value="cancel" formnovalidate>Cancel</button><span class="note" id="cMsg"></span></div>`;
  $('#composer').dataset.kind=kind;$('#dlg').showModal();if(rec)recUI()}
$('#dlg').addEventListener('close',()=>{stopStream();if(rec&&rec.mr&&rec.mr.state==='recording'){try{rec.mr.stop()}catch{}}})
$('#composer').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.paper){e.preventDefault();b.parentElement.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b))}
  if(b.dataset.cstk){e.preventDefault();const on=b.getAttribute('aria-pressed')==='true',n=$$('#composer [data-cstk][aria-pressed=true]').length;if(on||n<3)b.setAttribute('aria-pressed',!on)}
  if(b.id==='recGo'||b.id==='recAgain'){e.preventDefault();if(rec.url)URL.revokeObjectURL(rec.url);rec.blob=null;rec.url='';recUI();
    if(b.id==='recGo'||b.id==='recAgain')recStart().catch(err=>{rec.state='idle';stopStream();$('#cMsg').textContent=/denied|allowed|Permission/i.test(err.message)?'The browser was not allowed to use the '+(rec.kind==='video'?'camera':'microphone')+'. Allow it in the browser settings, or pick a file.':err.message;recUI()})}
  if(b.dataset.crx){e.preventDefault();const on=b.getAttribute('aria-pressed')==='true',n=$$('#composer [data-crx][aria-pressed=true]').length;if(on?n>1:n<6)b.setAttribute('aria-pressed',!on)}
  if(b.id==='recStop'){e.preventDefault();rec.mr?.state==='recording'&&rec.mr.stop()}
  if(b.id==='cIdea'){e.preventDefault();const ps=look().prompts.filter(x=>x.trim());if(ps.length)$('#cTitle').value=ps[Math.floor(Math.random()*ps.length)]}});
$('#composer').addEventListener('submit',async e=>{
  if(e.submitter?.value!=='ok')return;e.preventDefault();
  const kind=$('#composer').dataset.kind,btn=$('#cGo');btn.disabled=true;$('#cMsg').textContent='Posting…';
  try{const file=$('#cImg')?.files?.[0];const photo=file?await shrink(file):'';
    let media='',seconds=0;
    if(rec){if(!rec.blob)throw new Error(kind==='video'?'Record or pick a video first.':'Record or pick a voice message first.');
      if(rec.blob.size>24e6)throw new Error('That is too big to send. Try something shorter.');
      $('#cMsg').textContent='Sending… this can take a moment';media=await blobToData(new Blob([rec.blob],{type:rec.blob.type.split(';')[0]}));seconds=rec.secs}
    const paper=$('#composer [data-paper][aria-pressed=true]')?.dataset.paper||'';const stickers=$$('#composer [data-cstk][aria-pressed=true]').map(b=>b.dataset.cstk);
    let reacts=$$('#composer [data-crx][aria-pressed=true]').map(b=>b.dataset.crx);if([...reacts].sort().join()===[...look().reacts].sort().join())reacts=[];
    const d={reacts,kind,to:$('#cTo')?.value||'all',title:$('#cTitle').value.trim(),text:$('#cText').value.trim(),photo,paper,stickers,media,seconds};
    await act('post',d,()=>S.posts.unshift({id:'d'+Date.now(),uid:S.me.id,kind,to:d.to,title:d.title,text:d.text,img:photo,paper,stickers,reacts,ts:Date.now(),status:S.set.approval&&!admin()?'pending':'live',mediaUrl:rec?.url||'',seconds}));
    if(rec)rec.url='';
    $('#dlg').close();if(kind==='photo'&&S.set.f.photos){S.tab='photos';render()}}
  catch(err){$('#cMsg').textContent='Could not post: '+err.message}finally{btn.disabled=false}});

/* ---------- clicks ---------- */
$('#editBtn').addEventListener('click',startEdit);
document.addEventListener('click',async e=>{const t=e.target.closest('button');if(!t||t.closest('#gate')||t.closest('#composer'))return;
  if(t.dataset.tab==='books'&&typeof CB!=='undefined'){CB.open=null;CB.edit=null;CB.draft=null;if(!S.demo&&CB.books)cbLoad(true).then(()=>S.tab==='books'&&render())}
  if(t.dataset.tab==='home'&&MODE==='admin'&&!S.edit){S.adet=null;S.aopen=null;startEdit();return}
  if(t.dataset.tab){if(S.edit&&t.dataset.tab!=='home'){if(dirty()&&!t.dataset.sure){t.dataset.sure=1;note('You have unsaved changes in Design. Tap the section again to leave without saving.');return}S.edit=false;draftLook=null;draftRules=null}S.tab=t.dataset.tab;S.open=null;S.adet=null;S.aopen=null;S.rxEdit=null;AF.sel.clear();AF.q='';AF.sort='';draftCode=null;draft=null;draftPic=null;draftBanner=null;draftPrefs=null;S.more=1;render();scrollTo(0,0);return}
  if('customize' in t.dataset){startEdit();return}
  if('qshide' in t.dataset){store.set('th_qs_hide','1');render();return}
  if(t.dataset.copy||t.dataset.copyEl){store.set('th_shared','1');const v=t.dataset.copy||$('#'+t.dataset.copyEl).value;try{await navigator.clipboard.writeText(v);t.textContent='Copied'}catch{note('Press and hold the text to copy it.')}return}
  if(t.dataset.mode!==undefined){store.set('th_mode',t.dataset.mode);render();return}
  if(t.dataset.go){S.tab=t.dataset.go;render();return}
  if(t.dataset.new){compose(t.dataset.new,t.dataset.prompt?todaysPrompt():'');return}
  if(t.dataset.filter){S.filter=t.dataset.filter;render();return}
  if(t.dataset.person!==undefined){if(S.set.f.pages)S.tab='pages';S.open=t.dataset.person;render();scrollTo(0,0);return}
  if('back' in t.dataset){S.open=null;render();return}
  if(draftPrefs&&S.tab==='mine'){const P=draftPrefs;let hit=true;
    if(t.dataset.fp){const k=t.dataset.fp;P[k]=!P[k]}
    else if(t.dataset.fpv){const k=t.dataset.fpv,v=t.dataset.v;P[k]=v==='true'?true:v==='false'?false:(k==='count'&&v!=='all'?+v:v)}
    else if('fall' in t.dataset)P.from=[];
    else if(t.dataset.fwho){const id=t.dataset.fwho;P.from=P.from.includes(id)?P.from.filter(x=>x!==id):[...P.from,id]}
    else if(t.dataset.fcard){const k=t.dataset.fcard;P.hide=P.hide.includes(k)?P.hide.filter(x=>x!==k):[...P.hide,k]}
    else if(t.id==='undoFeed')draftPrefs=clone(savedPrefs());
    else if(t.id==='defFeed')draftPrefs=clone(PREF_DEF);
    else if(t.id==='saveFeed'){const np=clone(draftPrefs);t.disabled=true;t.textContent='Saving…';
      try{await act('prefs',{prefs:np},()=>{S.me.prefs=np});draftPrefs=clone(savedPrefs());note('Your feed settings are saved.')}catch(err){note('That did not save: '+err.message)}}
    else hit=false;
    if(hit){const y=scrollY;$('#feedCard').outerHTML=feedCard();scrollTo(0,y);return}}
  if('myfeed' in t.dataset){S.tab='mine';render();setTimeout(()=>$('#feedCard')?.scrollIntoView({behavior:'smooth',block:'start'}),50);return}
  if('more' in t.dataset){S.more=(S.more||1)+1;render();return}
  if(draft){if(t.dataset.color){draft.color=t.dataset.color;render();return}
    if(t.dataset.pat){draft.pattern=t.dataset.pat;render();return}
    if(t.dataset.pfont!==undefined){draft.font=t.dataset.pfont;render();return}
    if(t.dataset.stk){const s=t.dataset.stk,a=draft.stickers;draft.stickers=a.includes(s)?a.filter(x=>x!==s):a.length<6?[...a,s]:a;render();return}
    if(t.id==='noBan'){draft.noBanner=true;draftBanner=null;render();return}}
  if('signout' in t.dataset){TOKEN='';store.set('th_token','');gate('login');return}
  if('play' in t.dataset){const card=t.closest('.post'),id=card?.dataset.id,p=S.posts.find(x=>x.id===id);if(!p)return;
    const box=t.closest('.media');t.disabled=true;t.innerHTML='Loading…';
    try{let url=p.mediaUrl||mediaCache[id];if(!url){const j=await api('media',{postId:id});const bin=atob(j.data),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);url=mediaCache[id]=URL.createObjectURL(new Blob([u],{type:j.mime}))}
      box.innerHTML=mediaEl(p,url);box.firstChild.play?.().catch(()=>{})}catch(err){t.disabled=false;t.textContent='▶ Try again';note('That did not play: '+err.message)}return}
  if('print' in t.dataset){const art=t.closest('.post');art.classList.add('printing');const off=()=>{art.classList.remove('printing');removeEventListener('afterprint',off)};addEventListener('afterprint',off);print();return}
  /* Customize */
  if(S.edit){const L=draftLook;let hit=true;
    if(t.dataset.ptab)S.ptab=t.dataset.ptab;
    else if('editdone' in t.dataset){if(dirty()&&!t.dataset.sure){t.dataset.sure=1;t.textContent='Close without saving?';return}endEdit();return}
    else if(t.dataset.themePick){L.theme=t.dataset.themePick;L.acc=L.bg=L.ink='';L.pack=''}
    else if(t.dataset.fontPick)L.font=t.dataset.fontPick;
    else if(t.dataset.headPick){L.header=t.dataset.headPick;L.headerPhoto=''}
    else if(t.dataset.wallPick){L.wall=t.dataset.wallPick;L.wallPhoto=''}
    else if(t.dataset.reactPick){const x=t.dataset.reactPick;L.reacts=L.reacts.includes(x)?L.reacts.filter(y=>y!==x):L.reacts.length<6?[...L.reacts,x]:L.reacts;if(!L.reacts.length)L.reacts=[x]}
    else if(t.dataset.nopic)L[t.dataset.nopic]='';
    else if(t.id==='resetCols'){L.acc=L.bg=L.ink=L.hink=''}
    else if(t.dataset.tabmv!==undefined||t.dataset.homemv!==undefined){const arr=t.dataset.tabmv!==undefined?L.tabs:L.home,i=+(t.dataset.tabmv??t.dataset.homemv),j=i+(+t.dataset.d);if(j>=0&&j<arr.length)[arr[i],arr[j]]=[arr[j],arr[i]]}
    else if(t.dataset.hcmv){const col=L.home.find(c=>c.k===t.dataset.hcmv).side,same=L.home.filter(c=>c.side===col),i=same.findIndex(c=>c.k===t.dataset.hcmv),j=i+(+t.dataset.d);if(j>=0&&j<same.length){const a=L.home.indexOf(same[i]),b=L.home.indexOf(same[j]);[L.home[a],L.home[b]]=[L.home[b],L.home[a]]}}
    else if(t.dataset.hcside){const c=L.home.find(c=>c.k===t.dataset.hcside);c.side=!c.side}
    else if(t.dataset.hcshow){const c=L.home.find(c=>c.k===t.dataset.hcshow);c.show=!c.show}
    else if(t.dataset.emoji!==undefined)L.emoji=t.dataset.emoji==='1';
    else if(t.dataset.shapeK)L[t.dataset.shapeK]=t.dataset.shapeV;
    else if('lkadd' in t.dataset)L.links.push({emoji:'',label:'',url:''});
    else if(t.dataset.lkrm!==undefined)L.links.splice(+t.dataset.lkrm,1);
    else if('svsave' in t.dataset){const n=($('#svName')?.value||'').trim()||('Look '+(L.saved.length+1));L.saved.push({name:n,at:Date.now(),look:lookSnapshot(L)});note('Saved "'+n+'". Tap Save for everyone to keep it.')}
    else if(t.dataset.svuse!==undefined){const x=L.saved[+t.dataset.svuse];if(x){const keep=L.saved;Object.assign(L,fillLook(x.look));L.saved=keep}}
    else if(t.dataset.svrm!==undefined){if(!t.dataset.sure){t.dataset.sure=1;t.textContent='Sure?';return}L.saved.splice(+t.dataset.svrm,1)}
    else if('lkcopy' in t.dataset){const code='GHLOOK:'+btoa(unescape(encodeURIComponent(JSON.stringify(lookSnapshot(L)))));try{await navigator.clipboard.writeText(code);t.textContent='Copied'}catch{$('#lkPaste').value=code;note('Press and hold the code to copy it.')}return}
    else if('lkpaste' in t.dataset){try{const raw=($('#lkPaste').value||'').trim().replace(/^GHLOOK:/,'');const o=JSON.parse(decodeURIComponent(escape(atob(raw))));const keep=L.saved;Object.assign(L,fillLook(o));L.saved=keep;note('Look loaded. Tap Save for everyone to keep it.')}catch{note('That code did not work. Copy it again and paste the whole thing.');return}}
    else if(t.dataset.qmode)L.quoteMode=t.dataset.qmode;
    else if(t.dataset.pmode)L.promptMode=t.dataset.pmode;
    else if('qstart' in t.dataset)L.quotes=[...QUOTES];
    else if(t.dataset.pack)applyPack(t.dataset.pack);
    else if('surprise' in t.dataset)surprise();
    else if(t.dataset.strm!==undefined){const x=L.stickers.splice(+t.dataset.strm,1)[0];L.reacts=L.reacts.filter(r=>r!==x.key);if(!L.reacts.length)L.reacts=['heart']}
    else if(t.id==='undoLook'){draftLook=fillLook(S.set.look);draftRules={title:S.set.title,tagline:S.set.tagline,version:S.set.version}}
    else if(t.id==='saveLook'){const n=clone(S.set);n.look=draftLook;n.title=(draftRules.title||'').trim()||'Teacher Hub';n.tagline=(draftRules.tagline||'').trim();
      if(draftRules.version!==S.set.version){n.version=draftRules.version;n.approval=VERSIONS[n.version].approval;n.f.toOne=VERSIONS[n.version].letters}
      t.disabled=true;t.textContent='Saving…';
      try{await act('settings',n,()=>{S.set=n});draftLook=fillLook(S.set.look);draftRules={title:S.set.title,tagline:S.set.tagline,version:S.set.version};note('Saved. Everyone sees the new look now.')}catch(err){note('That did not save: '+err.message)}}
    else hit=false;
    if(hit){render();return}}
  /* custom code */
  if(t.dataset.ctab){S.ctab=t.dataset.ctab;render();$('#codeCard')?.scrollIntoView({block:'nearest'});return}
  if(t.id==='ucRun'){$('#ucPrev').innerHTML=codeFrame(S.me.id,draftCode);return}
  if(t.id==='ucEx'){Object.assign(draftCode,clone(CODE_EX),{on:true});render();$('#codeCard')?.scrollIntoView({block:'nearest'});return}
  if(t.id==='ucClear'){if(!t.dataset.sure){t.dataset.sure=1;t.textContent='Tap again to clear';return}Object.assign(draftCode,{html:'',css:'',js:'',on:false});render();return}
  if(t.id==='ucSave'){const c=clone(draftCode),len=c.html.length+c.css.length+c.js.length;if(len>CODE_MAX){$('#ucMsg').textContent='That is over '+CODE_MAX.toLocaleString()+' characters.';return}
    t.disabled=true;$('#ucMsg').textContent='Saving…';try{await act('code',{code:c},()=>{mem(S.me.id).code=c});note(c.on?'Your code is saved and showing on your page.':'Your code is saved. It is hidden until you tick Show it on my page.')}catch(err){$('#ucMsg').textContent='That did not save: '+err.message;t.disabled=false}return}
  /* admin console */
  if(t.dataset.sort){const k=t.dataset.sort;if(AF.sort===k)AF.dir*=-1;else{AF.sort=k;AF.dir=['name','role','author','title','type'].includes(k)?1:-1}render();return}
  if(t.dataset.adet!==undefined){S.adet=t.dataset.adet||null;if(S.adet&&S.tab!=='people'){S.tab='people';AF.q='';AF.role=''}render();if(S.adet)$('.a-detail')?.scrollIntoView({block:'nearest',behavior:'smooth'});return}
  if(t.dataset.apost!==undefined){const id=t.dataset.apost;if(!id)return;const p=S.posts.find(x=>x.id===id);S.aopen=S.aopen===id?null:id;
    if(S.tab!=='posts'&&!(S.tab==='approvals'&&p&&p.status==='pending')){S.tab='posts';S.adet=null;Object.assign(AF,{q:'',kind:'',who:'',status:''})}render();$('.a-exp')?.scrollIntoView({block:'nearest',behavior:'smooth'});return}
  if(t.dataset.bulk){const op=t.dataset.bulk,ids=[...AF.sel].filter(i=>S.posts.some(p=>p.id===i));if(op==='clear'||!ids.length){AF.sel.clear();render();return}
    if(op==='remove'&&!t.dataset.sure){t.dataset.sure=1;t.textContent='Remove '+ids.length+'? Tap again';return}
    t.disabled=true;try{await act('bulk',{op,ids},()=>{if(op==='approve')S.posts.forEach(p=>{if(ids.includes(p.id))p.status='live'});else S.posts=S.posts.filter(p=>!ids.includes(p.id))});AF.sel.clear();render();note(op==='approve'?plural(ids.length,'post')+' approved.':plural(ids.length,'post')+' removed.')}catch(err){note('That did not save: '+err.message);t.disabled=false}return}
  if(t.dataset.aapprove){const id=t.dataset.aapprove;t.disabled=true;try{await act('approve',{postId:id},()=>{S.posts.find(p=>p.id===id).status='live'})}catch(err){note('That did not save: '+err.message)}return}
  if(t.dataset.adel){if(!t.dataset.sure){t.dataset.sure=1;t.textContent='Tap again';return}const id=t.dataset.adel;try{await act('remove',{postId:id},()=>{S.posts=S.posts.filter(p=>p.id!==id)});AF.sel.delete(id)}catch(err){note('That did not save: '+err.message)}return}
  if(t.dataset.rmc){if(!t.dataset.sure){t.dataset.sure=1;t.textContent='Tap again';return}const id=t.dataset.rmc;try{await act('removeComment',{id},()=>{S.comments=S.comments.filter(c=>c.id!==id)})}catch(err){note('That did not save: '+err.message)}return}
  if(t.dataset.codeoff){if(!t.dataset.sure){t.dataset.sure=1;t.textContent='Tap again to turn it off';return}const id=t.dataset.codeoff;try{await act('codeOff',{id},()=>{const m=mem(id);if(m.code)m.code.on=false});note('Their custom code is turned off. They can see it on their page and turn it back on.')}catch(err){note('That did not save: '+err.message)}return}
  const pid=t.closest('[data-id]')?.dataset.id;
  /* reactions on my own post */
  if(pid&&'rxedit' in t.dataset){const p=S.posts.find(x=>x.id===pid);S.rxEdit=pid;S.rxDraft=[...postReacts(p)];render();return}
  if(pid&&t.dataset.rxpick){const x=t.dataset.rxpick,a=S.rxDraft;S.rxDraft=a.includes(x)?(a.length>1?a.filter(y=>y!==x):a):a.length<6?[...a,x]:a;render();return}
  if(pid&&'rxcancel' in t.dataset){S.rxEdit=null;render();return}
  if(pid&&('rxsave' in t.dataset||'rxdef' in t.dataset)){const reacts='rxdef' in t.dataset?[]:[...S.rxDraft];t.disabled=true;
    try{await act('postReacts',{postId:pid,reacts},()=>{S.posts.find(x=>x.id===pid).reacts=reacts});S.rxEdit=null;render();note('Reactions updated.')}catch(err){note('That did not save: '+err.message);t.disabled=false}return}
  try{
  if(t.dataset.react&&pid){const r=t.dataset.react;t.disabled=true;await act('react',{postId:pid,r},()=>{const id=pid+'__'+S.me.id,i=S.reacts.findIndex(x=>x.id===id);if(i>=0&&S.reacts[i].r===r)S.reacts.splice(i,1);else if(i>=0)S.reacts[i].r=r;else S.reacts.push({id,postId:pid,uid:S.me.id,r})});return}
  if('approve' in t.dataset&&pid){await act('approve',{postId:pid},()=>{S.posts.find(p=>p.id===pid).status='live'});return}
  if('del' in t.dataset&&pid){if(!t.dataset.sure){t.dataset.sure=1;t.textContent='Tap again to remove';return}await act('remove',{postId:pid},()=>{S.posts=S.posts.filter(p=>p.id!==pid)});return}
  if(t.id==='undoMine'){draft=null;draftPic=null;draftBanner=null;render();return}
  if(t.id==='saveMine'){$('#mineMsg').textContent='Saving…';t.disabled=true;
    const faves=draft.faves.filter(x=>x.label.trim()||x.value.trim());
    await act('profile',{...draft,faves,photo:draftPic||'',banner:draftBanner||''},()=>{Object.assign(mem(S.me.id),draft,{faves},draftPic?{img:draftPic}:{},draftBanner?{bannerImg:draftBanner}:{},draft.noBanner?{bannerId:'',bannerImg:''}:{})});
    draft=null;draftPic=null;draftBanner=null;render();note('Your page is saved.');return}
  if(t.id==='saveSet'){const n=clone(S.set);n.title=$('#sTitle').value.trim()||'Teacher Hub';n.tagline=$('#sTag').value.trim();
    const ver=document.querySelector('input[name=ver]:checked')?.value||'friends',changed=ver!==S.set.version;
    $$('[data-f]').forEach(c=>n.f[c.dataset.f]=c.checked);n.approval=$('#sAppr').checked;
    if(changed){n.approval=VERSIONS[ver].approval;n.f.toOne=VERSIONS[ver].letters}n.version=ver;n.joinCode=$('#sCode').value.trim();
    $('#setMsg').textContent='Saving…';await act('settings',n,()=>{S.set=n});note('Rules saved.');return}
  if(t.id==='addMem'){const d={name:$('#nName').value.trim(),role:$('#nRole').value};
    if(!d.name){$('#memMsg').textContent='Add a name.';return}
    await act('addMember',d,()=>{const id='d'+Date.now();S.members.push({id,name:d.name,role:d.role,color:'#ff4f8b',pattern:'plain',stickers:[],status:'active',mustChange:true});S.pinFor={id,name:d.name,pin:'4821'}});scrollTo(0,0);return}
  if(t.dataset.okm){const id=t.dataset.okm,role=document.querySelector(`[data-rrole="${CSS.escape(id)}"]`)?.value||'member';t.disabled=true;
    await act('approveMember',{id,role},()=>{const m=mem(id);Object.assign(m,{status:'active',role,mustChange:true});S.pinFor={id,name:m.name,pin:'7350'}});scrollTo(0,0);return}
  if(t.dataset.repin){if(!t.dataset.sure){t.dataset.sure=1;t.textContent='Tap again';return}const id=t.dataset.repin;
    await act('resetPin',{id},()=>{const m=mem(id);m.mustChange=true;S.pinFor={id,name:m.name,pin:'2468'}});scrollTo(0,0);return}
  if(t.id==='copyPin'){try{await navigator.clipboard.writeText($('#pinText').value);$('#copyMsg').textContent='Copied!'}catch{$('#pinText').select();$('#copyMsg').textContent='Press and hold to copy.'}return}
  if(t.id==='donePin'){S.pinFor=null;render();return}
  if(t.id==='leaveHub'){if(!$('#leaveOk').checked){$('#leaveMsg').textContent='Tick the box first.';return}
    if(!t.dataset.sure){t.dataset.sure=1;t.textContent='Tap again to leave for good';return}
    $('#leaveMsg').textContent='Deleting…';t.disabled=true;
    if(S.demo){const id=S.me.id;S.posts=S.posts.filter(p=>p.uid!==id);S.members=S.members.filter(m=>m.id!==id);gate('left');return}
    await api('leave');TOKEN='';store.set('th_token','');gate('left');return}
  if(t.id==='savePin'){const o=$('#cpOld').value.trim(),n=$('#cpNew').value.trim();
    if(!/^\d{4,8}$/.test(n)){$('#pinMsg').textContent='Use 4 to 8 numbers.';return}
    $('#pinMsg').textContent='Saving…';await act('changePin',{oldPin:o,pin:n});note('Your PIN is changed.');return}
  if(t.dataset.rm){if(!t.dataset.sure){t.dataset.sure=1;t.textContent='Tap again';return}const id=t.dataset.rm;await act('removeMember',{id},()=>{const pids=new Set(S.posts.filter(p=>p.uid===id).map(p=>p.id));S.members=S.members.filter(m=>m.id!==id);S.posts=S.posts.filter(p=>p.uid!==id);S.comments=S.comments.filter(c=>c.uid!==id&&!pids.has(c.postId));S.reacts=S.reacts.filter(r=>r.uid!==id&&!pids.has(r.postId))});note('Done.');return}
  }catch(err){note('That did not save: '+err.message);t.disabled=false}
});

/* ---------- typing ---------- */
const softUpdate=()=>{const f=$('#panel .pfoot');if(f){const d=dirty();f.querySelector('.note').textContent=d?'You have changes. Only you can see them until you save.':'Everything is saved. Tap anything on the page to change it.';$('#undoLook').disabled=!d;$('#saveLook').disabled=!d}};
document.addEventListener('input',e=>{const el=e.target;
  if(el.dataset.af&&el.tagName==='INPUT'){AF[el.dataset.af]=el.value;reView();return}
  if(el.id==='ucSrc'&&draftCode){draftCode[S.ctab]=el.value;const n=draftCode.html.length+draftCode.css.length+draftCode.js.length,l=$('#ucLen');if(l){l.textContent=n.toLocaleString()+' / '+CODE_MAX.toLocaleString()+' characters';l.style.color=n>CODE_MAX?'#c2185b':''}return}
  if(S.edit){const L=draftLook;let hit=true,re=false;
    if(el.id==='hubTitleText'){draftRules.title=el.textContent;document.title=el.textContent}
    else if(el.id==='hubTag')draftRules.tagline=el.textContent;
    else if(el.id==='lkTitle'){draftRules.title=el.value;$('#hubTitleText').textContent=el.value}
    else if(el.id==='lkTag'){draftRules.tagline=el.value;$('#hubTag').textContent=el.value}
    else if(el.dataset.inline==='announce')L.announce=el.textContent;
    else if(el.dataset.inline==='welcome')L.welcome=el.textContent;
    else if(el.id==='lkWelcome'){L.welcome=el.value;re=true}
    else if(el.id==='lkGate')L.gateMsg=el.value;
    else if(el.dataset.lkemo!==undefined){L.links[+el.dataset.lkemo].emoji=el.value;re=true}
    else if(el.dataset.lklabel!==undefined){L.links[+el.dataset.lklabel].label=el.value;re=true}
    else if(el.dataset.lkurl!==undefined){L.links[+el.dataset.lkurl].url=el.value.trim();re=true}
    else if(el.dataset.inline==='cdName')L.countdown.name=el.value;
    else if(el.dataset.inline==='cdDate'){L.countdown.date=el.value;re=true}
    else if(el.dataset.lookcol){L[el.dataset.lookcol]=el.value;L.pack=''}
    else if(el.id==='lkLogo')L.logo=el.value;
    else if(el.id==='lkWord')L.word=el.value.trim()||'letter';
    else if(el.id==='lkPrompts'){L.prompts=el.value.split('\n').map(x=>x.trim()).filter(Boolean);re=true}
    else if(el.id==='lkQuotes'){L.quotes=el.value.split('\n').map(x=>x.trim()).filter(Boolean);re=true}
    else if(el.dataset.tablabel!==undefined){L.tabs[+el.dataset.tablabel].label=el.value;tabs()}
    else if(el.dataset.tabemo!==undefined){L.tabs[+el.dataset.tabemo].emoji=el.value;tabs()}
    else if(el.dataset.homeshow!==undefined){L.home[+el.dataset.homeshow].show=el.checked;re=true}
    else if(el.dataset.homeside!==undefined){L.home[+el.dataset.homeside].side=el.value==='side';re=true}
    else if(el.dataset.stname!==undefined)L.stickers[+el.dataset.stname].name=el.value;
    else hit=false;
    if(hit){applyLook();if(re&&S.tab==='home'){$('#view').innerHTML=vHome()}softUpdate();return}}
  if(draft&&el.dataset.fl!==undefined){draft.faves[+el.dataset.fl].label=el.value;$('#prev').innerHTML=previewCard();return}
  if(draft&&el.dataset.fv!==undefined){draft.faves[+el.dataset.fv].value=el.value;$('#prev').innerHTML=previewCard();return}
  if(!draft)return;if(el.id==='dMood')draft.mood=el.value;if(el.id==='dBio')draft.bio=el.value;if(['dMood','dBio'].includes(el.id))$('#prev').innerHTML=previewCard()});
document.addEventListener('keydown',e=>{if(e.key==='Tab'&&!e.shiftKey&&e.target.matches?.('textarea.code')){e.preventDefault();e.target.setRangeText('  ',e.target.selectionStart,e.target.selectionEnd,'end');e.target.dispatchEvent(new Event('input',{bubbles:true}));return}
  if(e.key==='Enter'&&(e.target.id==='hubTitleText'||e.target.id==='hubTag')){e.preventDefault();e.target.blur()}});
document.addEventListener('change',async e=>{const el=e.target;
  if(el.id==='ucOn'&&draftCode){draftCode.on=el.checked;return}
  if(el.dataset.af&&el.tagName==='SELECT'){AF[el.dataset.af]=el.value;render();return}
  if(el.dataset.sel){el.checked?AF.sel.add(el.dataset.sel):AF.sel.delete(el.dataset.sel);render();return}
  if(el.dataset.selall!==undefined){el.dataset.selall.split(',').filter(Boolean).forEach(i=>el.checked?AF.sel.add(i):AF.sel.delete(i));render();return}
  if(el.dataset.setrole){const id=el.dataset.setrole,role=el.value;el.disabled=true;try{await act('setRole',{id,role},()=>{mem(id).role=role});note(name(id)+' is now '+(ROLE[role]||role).toLowerCase()+'.')}catch(err){note('That did not save: '+err.message);render()}return}
  if(el.id==='recFile'&&el.files[0]&&rec){const f=el.files[0];if(f.size>24e6){$('#cMsg').textContent='That file is too big. Pick one under 24 MB, or record a short one.';return}
    stopStream();if(rec.url)URL.revokeObjectURL(rec.url);rec.blob=f;rec.url=URL.createObjectURL(f);rec.state='done';
    const m=document.createElement(rec.kind==='video'?'video':'audio');m.preload='metadata';m.onloadedmetadata=()=>{rec.secs=isFinite(m.duration)?Math.round(m.duration):0;$('#recDone').removeAttribute('data-u');recUI()};m.src=rec.url;recUI();return}
  if(el.id==='dPic'&&el.files[0]){draftPic=await shrink(el.files[0],600);$('#prev').innerHTML=previewCard()}
  if(el.id==='dBan'&&el.files[0]){draftBanner=await shrink(el.files[0],1400);draft.noBanner=false;$('#prev').innerHTML=previewCard()}
  if(!S.edit)return;
  if(el.dataset.lookpic&&el.files[0]){const key=el.dataset.lookpic;note('Uploading picture…',true);
    try{draftLook[key]=await uploadPic(await shrink(el.files[0],key==='logoPhoto'?400:1800));render();note('Picture added. Save so everyone sees it.')}catch(err){note('That picture did not upload: '+err.message)}}
  if(el.id==='stFile'&&el.files[0]){note('Adding your sticker…',true);
    try{const src=await uploadPic(await shrink(el.files[0],320,true),'sticker');const key='c:'+(S.demo?'d'+Date.now().toString(36):src);
      draftLook.stickers.push({key,src,name:$('#stName').value.trim()||'My sticker'});render();note('Sticker added. Save so everyone can use it.')}catch(err){note('That sticker did not upload: '+err.message)}}});
document.addEventListener('submit',async e=>{if(!e.target.matches('[data-cmt]'))return;e.preventDefault();const pid=e.target.closest('[data-id]').dataset.id,i=e.target.t,v=i.value.trim();if(!v)return;
  try{await act('comment',{postId:pid,text:v},()=>S.comments.push({id:'c'+Date.now(),postId:pid,uid:S.me.id,text:v,ts:Date.now()}))}catch(err){note('That did not save: '+err.message)}});
addEventListener('beforeunload',e=>{if(dirty()){e.preventDefault();e.returnValue=''}});

/* ---------- start ---------- */
if(S.demo){loadDemo();render();gate('setup')}
else if(!TOKEN){render();gate('login');api('hello').then(j=>{hello(j);const g=$('#gTitle');if(g)g.textContent=(look().logo||'')+' '+j.title;render()}).catch(()=>{})}
else{render();note('Loading your hub…',true);api('load').then(j=>{take(j);note('')}).catch(err=>note(err.message,true))}
setInterval(refresh,45000);
document.addEventListener('visibilitychange',refresh);

/* ===== Teacher Hub 📚 Cookbooks (v1.0, 2026-12-09) =====
   Loaded after hub.js on index.html and admin.html. Brings the Home Hub cookbook look
   (themes, papers, fonts, page-by-page reading, printing) into the hub, plus hub stickers.
   Each book has a privacy choice, picked by the person who made it:
     🔒 Just me        – only you see it
     👯 Me + people I pick – they can add and change recipes with you
     🌍 Published      – everyone in the hub can read it (people you pick can still help)
   Anyone who can read a book can make their own 🔒 private copy of it. */

const CB_THEMES={
  hub:{n:'Match my hub',e:'💖',paper:'white',font:'Nunito',head:'Fredoka',accent:'',bg:'',ink:''},
  classic:{n:'Classic',e:'📖',paper:'cream',font:'Lora',head:'Playfair Display',accent:'#7a5cc2',bg:'#2b2140',ink:'#2a2233'},
  cozy:{n:'Cozy lavender',e:'💜',paper:'dots',font:'Nunito',head:'Fredoka',accent:'#8f73d1',bg:'#b7a2e8',ink:'#2a2233'},
  farmhouse:{n:'Farmhouse',e:'🌾',paper:'kraft',font:'Kalam',head:'Amatic SC',accent:'#56704f',bg:'#3d4a3e',ink:'#33291f'},
  holiday:{n:'Holiday',e:'🎄',paper:'linen',font:'Lora',head:'Playfair Display',accent:'#b3263a',bg:'#1f3d2b',ink:'#2a2233'},
  vintage:{n:'Vintage recipe card',e:'🗃️',paper:'card',font:'Special Elite',head:'Special Elite',accent:'#b03a2e',bg:'#5a4636',ink:'#2b2b2b'},
  bright:{n:'Bright & fun',e:'🌈',paper:'gingham',font:'Nunito',head:'Baloo 2',accent:'#e8457f',bg:'#ffcf3f',ink:'#222222'},
  garden:{n:'Garden party',e:'🌷',paper:'floral',font:'Lora',head:'Caveat',accent:'#3f8f6b',bg:'#a7d3b5',ink:'#24352c'},
  bistro:{n:'Chalkboard bistro',e:'🍷',paper:'chalk',font:'Patrick Hand',head:'Permanent Marker',accent:'#f2c14e',bg:'#1d2421',ink:'#f3f1e8'}};
const CB_PAPERS=[['cream','Cream'],['white','White'],['kraft','Kraft'],['lined','Lined'],['grid','Grid'],['dots','Dots'],['linen','Linen'],['card','Recipe card'],['floral','Floral'],['gingham','Gingham'],['chalk','Chalkboard']];
const CB_FONTS=['Lora','Playfair Display','Nunito','Fredoka','Kalam','Caveat','Patrick Hand','Caitlin Handwriting','Amatic SC','Special Elite','Baloo 2','Permanent Marker'];
const CB_PRIV={private:['🔒','Just me','Only you can see it.'],helpers:['👯','Me + people I pick','You and the people you pick can see it and add or change recipes.'],hub:['🌍','Published to the hub','Everyone in the hub can read it. People you pick can still help.']};
const CB_EMOJI='📖 🍪 🧁 🎂 🍰 🥧 🍝 🍲 🥗 🍕 🌮 🥞 🍓 🍋 🍎 🥑 ☕ 🫖 🎄 🎃 🌷 💜 💕 ⭐'.split(' ');

const CB={books:null,recipes:[],open:null,page:0,edit:null,draft:null,seg:'all',busy:false,err:''};

/* ---------- data ---------- */
function cbDemo(){const t=Date.now();
  CB.books=[{id:'b1',owner:'demo-me',title:'Sleepover Snacks',emoji:'🍿',intro:'Everything we make when everyone stays over.',privacy:'helpers',helpers:['m1'],sections:'Sweet, Salty',look:{theme:'bright',stickers:['heart','star']},status:'live',updated:t,canEdit:true},
    {id:'b2',owner:'m1',title:"Maya's Cozy Soups",emoji:'🍲',intro:'Soups for rainy days.',privacy:'hub',helpers:[],sections:'',look:{theme:'cozy'},status:'live',updated:t-9e6,canEdit:false},
    {id:'b3',owner:'demo-me',title:'My Secret Recipes',emoji:'🤫',intro:'',privacy:'private',helpers:[],sections:'',look:{theme:'vintage'},status:'live',updated:t-2e7,canEdit:true}];
  CB.recipes=[{id:'r1',bookId:'b1',uid:'demo-me',name:'Puppy Chow',section:'Sweet',servings:'8',prep:10,cook:5,ingredients:'9 cups rice cereal\n1 cup chocolate chips\n1/2 cup peanut butter\n1 1/2 cups powdered sugar',steps:'Melt the chocolate chips and peanut butter together.\nPour over the cereal and stir.\nShake it in a bag with the powdered sugar.',notes:'Double it. Trust me.',stickers:['heart'],ord:1},
    {id:'r2',bookId:'b1',uid:'m1',name:'Ranch Pretzels',section:'Salty',servings:'6',prep:5,cook:15,ingredients:'1 bag pretzels\n1 packet ranch mix\n1/2 cup oil',steps:'Mix the oil and ranch.\nToss the pretzels.\nBake at 250°F for 15 minutes.',notes:'',stickers:[],ord:2},
    {id:'r3',bookId:'b2',uid:'m1',name:'Tomato Soup',section:'',servings:'4',prep:10,cook:30,ingredients:'2 cans tomatoes\n1 onion\n2 cups broth\nsplash of cream',steps:'Cook the onion.\nAdd tomatoes and broth and simmer.\nBlend and stir in the cream.',notes:'Grilled cheese on the side.',stickers:[],ord:1}]}
async function cbLoad(force){if(CB.books&&!force)return;
  if(S.demo){if(!CB.books)cbDemo();return}
  CB.busy=true;try{cbTake(await api('books'))}catch(e){CB.err=e.message}CB.busy=false}
function cbTake(j){CB.books=j.books||[];CB.recipes=j.recipes||[];CB.err='';if(j.savedId)CB.open=j.savedId}
const cbBook=id=>(CB.books||[]).find(b=>b.id===id);
const cbMine=b=>b.owner===S.me.id;
const cbRecipes=b=>CB.recipes.filter(r=>r.bookId===b.id);
const cbTheme=b=>{const L=b.look||{},T=CB_THEMES[L.theme]||CB_THEMES.classic;return{...T,...Object.fromEntries(['paper','font','head','accent','bg','ink'].filter(k=>L[k]).map(k=>[k,L[k]]))}};
const cbPic=b=>b.coverImg||(b.coverId?drive(b.coverId):'');
const rPic=r=>r.img||(r.photoId?drive(r.photoId):'');
const lines=t=>String(t||'').split(/\n+/).map(s=>s.replace(/^\s*(\d+[.)]|[-•*])\s*/,'').trim()).filter(Boolean);
const secList=b=>String(b.sections||'').split(/\s*,\s*/).filter(Boolean);
function cbBadge(b){const p=CB_PRIV[b.privacy]||CB_PRIV.private;return `<span class="chip" title="${esc(p[2])}">${EM(p[0])}${esc(p[1])}</span>${b.status==='pending'?'<span class="chip">'+EM('⏳')+'Waiting for approval</span>':''}`}

/* ---------- the shelf ---------- */
function vBooks(){
  if(CB.books===null){cbLoad().then(()=>S.tab==='books'&&render());return `<div class="card empty">${stk('book',48)}<p>Opening the cookbooks…</p></div>`}
  if(CB.edit)return CB.edit==='book'?cbBookForm():cbRecipeForm();
  if(CB.open&&cbBook(CB.open))return cbReader(cbBook(CB.open));
  CB.open=null;
  const segs=[['all',EM('📚')+'All'],['mine',EM('✨')+'Mine'],['shared',EM('👯')+'Shared with me'],['hub',EM('🌍')+'Published']];
  const l=CB.books.filter(b=>CB.seg==='mine'?cbMine(b):CB.seg==='shared'?(!cbMine(b)&&b.helpers.includes(S.me.id)):CB.seg==='hub'?b.privacy==='hub':true);
  return `${CB.err?`<div class="card hl">${EM('⚠️')}${esc(CB.err)}</div>`:''}
   <div class="row" style="justify-content:space-between;align-items:flex-start"><div class="seg" style="flex:1;max-width:620px">${segs.map(([k,t])=>`<button data-cbseg="${k}" aria-pressed="${CB.seg===k}">${t}</button>`).join('')}</div>
   <button class="btn pri" data-cbnew>${EM('➕')}New cookbook</button></div>
   ${l.length?`<div class="cb-shelf">${l.map(cbSpine).join('')}</div>`:empty('book',CB.seg==='mine'||!CB.books.length?'No cookbooks yet. Tap '+EM('➕')+'New cookbook to start one. It stays private to you unless you choose to share it.':'Nothing here yet.')}
   <p class="note" style="margin-top:16px">${EM('🔒')}New cookbooks are private to you. You choose who else can see each one.</p>`}
function cbSpine(b){const T=cbTheme(b),n=cbRecipes(b).length,img=cbPic(b);
  return `<button class="cb-spine" data-cbopen="${esc(b.id)}" style="--cbbg:${esc(T.bg||'var(--acc)')};--cbacc:${esc(T.accent||'var(--acc)')}">
   <span class="cb-cv p-${esc(T.paper)}" style="font-family:'${esc(T.head)}',serif">${img?`<img src="${esc(img)}" alt="">`:`<span class="cb-em">${esc(b.emoji||'📖')}</span>`}<b>${esc(b.title)}</b></span>
   <span class="cb-meta"><span>${n} recipe${n===1?'':'s'} · by ${esc(cbMine(b)?'you':name(b.owner))}</span><span class="row" style="gap:4px">${cbBadge(b)}</span></span></button>`}

/* ---------- reading a book (one page at a time, swipe or arrows) ---------- */
function cbPages(b){const T=cbTheme(b),R=cbRecipes(b),secs=secList(b),P=[];
  const rank=s=>!s?-1:secs.indexOf(s)>-1?secs.indexOf(s):500;
  R.sort((a,c)=>rank(a.section)-rank(c.section)||String(a.section||'').localeCompare(c.section||'')||a.ord-c.ord||String(a.name).localeCompare(c.name));
  const st=(b.look||{}).stickers||[],img=cbPic(b);
  P.push({cls:'cover',html:`${img?`<img class="cimg" src="${esc(img)}" alt="">`:`<div class="ce">${esc(b.emoji||'📖')}</div>`}<h1>${esc(b.title)}</h1><div class="cs">${R.length} recipe${R.length===1?'':'s'}</div>
    ${st.length?`<div class="cb-st">${st.map(k=>stk(k,40)).join('')}</div>`:''}<div class="cb-by">${esc(b.emoji||'📖')} made by ${esc(cbMine(b)?S.me.name||'you':name(b.owner))}${b.helpers.length&&b.privacy!=='private'?' with '+b.helpers.map(name).map(esc).join(', '):''}</div>`});
  if(String(b.intro||'').trim())P.push({html:`<h2>${esc(b.emoji||'📖')} Welcome</h2><div class="intro">${esc(b.intro)}</div>`});
  const tocAt=P.length;P.push({html:''});const start={};let last=null;
  R.forEach(r=>{if((r.section||'')!==last){if(r.section)P.push({cls:'section',html:`<div class="se">${esc(b.emoji||'📖')}</div><h2>${esc(r.section)}</h2><div class="small">${R.filter(x=>x.section===r.section).length} recipes</div>`});last=r.section||''}
    start[r.id]=P.length;const ing=lines(r.ingredients),steps=lines(r.steps),pi=rPic(r);
    P.push({rid:r.id,html:`${pi?`<img class="hero" src="${esc(pi)}" alt="">`:''}${(r.stickers||[]).length?`<div class="cb-rst">${r.stickers.map(k=>stk(k,34)).join('')}</div>`:''}<h2>${esc(r.name)}</h2>
      <div class="meta">${[r.servings?r.servings+' servings':'',r.prep?'prep '+r.prep+' min':'',r.cook?'cook '+r.cook+' min':'',r.uid&&r.uid!==b.owner?'added by '+name(r.uid):''].filter(Boolean).map(esc).join(' · ')}</div>
      ${ing.length?`<h3>Ingredients</h3><ul class="ing">${ing.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}
      ${steps.length?`<h3>Steps</h3><ol class="steps">${steps.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`:''}
      ${r.notes?`<h3>Notes</h3><p class="intro">${esc(r.notes)}</p>`:''}
      ${/^https?:\/\//.test(r.source||'')?`<p class="small">Original recipe: <a href="${esc(r.source)}" target="_blank" rel="noopener">${esc(String(r.source).replace(/^https?:\/\/(www\.)?/,'').split('/')[0])}</a></p>`:''}`})});
  if(!R.length)P.push({html:`<h2>No recipes yet</h2><p class="small">${b.canEdit?'Tap '+EM('➕')+'Add a recipe to write the first one.':'Check back soon!'}</p>`});
  P.push({cls:'endp',html:`<div class="end">${esc(b.emoji||'📖')}<br>The End</div>`});
  let toc='',ls=null;R.forEach(r=>{if((r.section||'')!==ls){if(r.section)toc+=`<div class="ts">${esc(r.section)}</div>`;ls=r.section||''}toc+=`<a data-cbgo="${start[r.id]}"><span>${esc(r.name)}</span><span>${start[r.id]+1}</span></a>`});
  P[tocAt].html=`<h2>Contents</h2><div class="toc">${toc||'<p class="small">Nothing here yet.</p>'}</div>`;
  return P}
function cbVars(b){const T=cbTheme(b);return `--cbink:${T.ink||'var(--ink)'};--cbacc:${T.accent||'var(--acc)'};--cbbg:${T.bg||'var(--soft)'};--cbfont:'${T.font}',Georgia,serif;--cbhead:'${T.head}',Georgia,serif;`}
function cbReader(b){const P=cbPages(b),T=cbTheme(b),own=cbMine(b),pg=Math.min(CB.page,P.length-1),cur=P[pg];
  return `<div class="cb-bar row"><button class="btn sm" data-cbshelf>‹ Shelf</button><b class="cb-t">${esc(b.emoji||'📖')} ${esc(b.title)}</b>${cbBadge(b)}<span style="flex:1"></span>
    ${b.canEdit?`<button class="btn sm pri" data-cbaddr>${EM('➕')}Add a recipe</button>${cur.rid?`<button class="btn sm" data-cbeditr="${esc(cur.rid)}">${EM('✏️')}This recipe</button>`:''}<button class="btn sm" data-cbedit>${EM('🎨')}Book look & sharing</button>`:''}
    ${!own?'<button class="btn sm" data-cbcopy>'+EM('📋')+'Make my own copy</button>':''}<button class="btn sm" data-cbprint>${EM('🖨️')}Print</button></div>
   <div class="cb-book" style="${cbVars(b)}">
    <button class="cb-nav" data-cbpg="-1" aria-label="Previous page" ${pg?'':'disabled'}>‹</button>
    <div class="cb-pages">${P.map((p,i)=>`<section class="cb-paper ${p.cls||''} p-${esc(T.paper)}${i===pg?' on':''}" style="${(b.look||{}).tint?'background-color:'+esc(b.look.tint):''}">${p.html}<span class="pn">${i+1}</span></section>`).join('')}</div>
    <button class="cb-nav" data-cbpg="1" aria-label="Next page" ${pg<P.length-1?'':'disabled'}>›</button></div>
   <p class="note" style="text-align:center">Page ${pg+1} of ${P.length}. Swipe or use the arrows.</p>`}

/* ---------- making / changing a book ---------- */
function cbNewDraft(){return{title:'',emoji:'📖',intro:'',sections:'',privacy:'private',helpers:[],look:{theme:'classic',stickers:[]},coverId:''}}
function cbBookForm(){const d=CB.draft,own=!d.id||d.owner===S.me.id,L=d.look,T=CB_THEMES[L.theme]||CB_THEMES.classic,others=people().filter(m=>m.id!==S.me.id);
  const sw=(k,v,lbl,on)=>`<button type="button" data-cbl="${k}" data-v="${esc(v)}" aria-pressed="${on}">${lbl}</button>`;
  return `<div class="grid"><div class="stack-v"><div class="card form">
   <div class="row" style="justify-content:space-between"><h2>${d.id?EM('🎨')+'Book look & sharing':EM('📚')+'New cookbook'}</h2><button class="btn sm" data-cbcancel>Cancel</button></div>
   <label class="f">Name <input id="cbTitle" maxlength="60" value="${esc(d.title)}" placeholder="Like Sunday Suppers"></label>
   <div class="f">Book emoji<div class="chips">${CB_EMOJI.map(e=>`<button type="button" data-cbemo="${e}" aria-pressed="${d.emoji===e}">${e}</button>`).join('')}</div></div>
   <label class="f">Welcome page <span class="note">(optional)</span><textarea id="cbIntro" rows="3" maxlength="2000" placeholder="A little story about this book">${esc(d.intro)}</textarea></label>
   <label class="f">Sections, in order <span class="note">(optional, comma between them)</span><input id="cbSecs" maxlength="600" value="${esc(d.sections)}" placeholder="Breakfast, Dinner, Desserts"></label>
   <label class="f">Cover photo <span class="note">(optional)</span><input type="file" accept="image/*" id="cbCover"></label>${d.coverImg||d.coverId?`<div class="row"><img src="${esc(d.coverImg||drive(d.coverId))}" alt="" style="height:70px;border-radius:8px"><button type="button" class="btn sm" data-cbnocover>Remove photo</button></div>`:''}
   </div>
   <div class="card form"><h2>${EM('🎨')}Look</h2>
    <div class="f">Theme<div class="chips">${Object.entries(CB_THEMES).map(([k,t])=>sw('theme',k,EM(t.e)+t.n,L.theme===k)).join('')}</div></div>
    <div class="f">Paper<div class="chips">${CB_PAPERS.map(([k,n])=>sw('paper',k,n,(L.paper||T.paper)===k)).join('')}</div></div>
    <label class="f">Title font <select id="cbHead">${CB_FONTS.map(f=>`<option ${(L.head||T.head)===f?'selected':''}>${f}</option>`).join('')}</select></label>
    <label class="f">Writing font <select id="cbFont">${CB_FONTS.map(f=>`<option ${(L.font||T.font)===f?'selected':''}>${f}</option>`).join('')}</select></label>
    <div class="row"><label class="f">Accent <input type="color" id="cbAcc" value="${esc(L.accent||T.accent||'#ff4f8b')}"></label><label class="f">Shelf colour <input type="color" id="cbBg" value="${esc(L.bg||T.bg||'#ffd1e3')}"></label><button type="button" class="btn sm" data-cbreset>${EM('↺')}Theme colours</button></div>
    <div class="f">Cover stickers <span class="note">(up to 6, your hub's stickers too)</span><div class="chips">${allStickers().map(k=>`<button type="button" data-cbstk="${esc(k)}" aria-pressed="${(L.stickers||[]).includes(k)}">${stk(k,22)}</button>`).join('')}</div></div>
   </div></div>
   <aside class="stack-v"><div class="card form"><h2>${EM('🔐')}Who can see it</h2>
    ${own?`${Object.entries(CB_PRIV).map(([k,p])=>`<label class="opt"><input type="radio" name="cbPriv" value="${k}" ${d.privacy===k?'checked':''}><span><b>${EM(p[0])}${p[1]}</b><br><span class="note">${p[2]}</span></span></label>`).join('')}
     ${d.privacy!=='private'?`<div class="f">${d.privacy==='hub'?'People who can help edit':'People who can see it and help'}<div class="chips">${others.length?others.map(m=>`<button type="button" data-cbhelp="${esc(m.id)}" aria-pressed="${d.helpers.includes(m.id)}">${av(m.id)}${esc(m.name)}</button>`).join(''):'<span class="note">No one else has joined yet.</span>'}</div></div>`:''}
     ${d.privacy==='hub'&&S.set.approval&&!admin()?'<p class="note">This hub checks posts first, so a lead teacher will approve your book before everyone sees it.</p>':''}`
     :`<p>${cbBadge(d)}</p><p class="note">${esc(name(d.owner))} made this book, so only they can change who sees it.</p>`}
   </div>
   <div class="card"><div class="row"><button class="btn pri" data-cbsave>${EM('💾')}Save cookbook</button><span class="note" id="cbMsg"></span></div>
    ${d.id&&own?'<hr><button class="btn sm" data-cbdel>'+EM('🗑️')+'Delete this cookbook</button><p class="note">Deleting removes every recipe in it.</p>':''}</div>
   <div class="card cb-prev" style="${cbVars({look:L})}"><div class="cb-paper cover p-${esc(L.paper||T.paper)} on" style="min-height:0;padding:22px">${d.coverImg||d.coverId?`<img class="cimg" src="${esc(d.coverImg||drive(d.coverId))}" alt="">`:`<div class="ce">${esc(d.emoji)}</div>`}<h1 style="font-size:28px">${esc(d.title||'My cookbook')}</h1>${(L.stickers||[]).length?`<div class="cb-st">${L.stickers.map(k=>stk(k,28)).join('')}</div>`:''}</div></div></aside></div>`}
function cbReadBookForm(){const d=CB.draft;if(!$('#cbTitle'))return;
  d.title=$('#cbTitle').value;d.intro=$('#cbIntro').value;d.sections=$('#cbSecs').value;
  d.look.head=$('#cbHead').value;d.look.font=$('#cbFont').value;d.look.accent=$('#cbAcc').value;d.look.bg=$('#cbBg').value;
  const pr=document.querySelector('input[name=cbPriv]:checked');if(pr)d.privacy=pr.value}

/* ---------- writing / changing a recipe ---------- */
function cbRecipeForm(){const r=CB.draft,b=cbBook(r.bookId);
  return `<div class="card form" style="max-width:760px;margin:auto">
   <div class="row" style="justify-content:space-between"><h2>${r.id?EM('✏️')+'Change recipe':EM('➕')+'New recipe'} <span class="note">in ${esc(b?.title||'')}</span></h2><button class="btn sm" data-cbcancel>Cancel</button></div>
   <label class="f">Recipe name <input id="crName" maxlength="80" value="${esc(r.name||'')}"></label>
   <label class="f">Section <input id="crSec" maxlength="60" list="crSecs" value="${esc(r.section||'')}" placeholder="Pick or type one"><datalist id="crSecs">${secList(b||{}).map(s=>`<option>${esc(s)}</option>`).join('')}</datalist></label>
   <div class="row"><label class="f" style="flex:1">Servings <input id="crServ" maxlength="20" value="${esc(r.servings||'')}"></label><label class="f" style="flex:1">Prep (min) <input id="crPrep" inputmode="numeric" value="${esc(r.prep||'')}"></label><label class="f" style="flex:1">Cook (min) <input id="crCook" inputmode="numeric" value="${esc(r.cook||'')}"></label></div>
   <label class="f">Ingredients <span class="note">(one per line)</span><textarea id="crIng" rows="6">${esc(r.ingredients||'')}</textarea></label>
   <label class="f">Steps <span class="note">(one per line)</span><textarea id="crSteps" rows="7">${esc(r.steps||'')}</textarea></label>
   <label class="f">Notes <textarea id="crNotes" rows="2">${esc(r.notes||'')}</textarea></label>
   <label class="f">Link to the original recipe <span class="note">(optional)</span><input id="crSrc" type="url" value="${esc(r.source||'')}"></label>
   <label class="f">Photo <span class="note">(optional)</span><input type="file" accept="image/*" id="crPhoto"></label>${r.img||r.photoId?`<div class="row"><img src="${esc(r.img||drive(r.photoId))}" alt="" style="height:70px;border-radius:8px"><button type="button" class="btn sm" data-crnophoto>Remove photo</button></div>`:''}
   <div class="f">Stickers <span class="note">(up to 4)</span><div class="chips">${allStickers().map(k=>`<button type="button" data-crstk="${esc(k)}" aria-pressed="${(r.stickers||[]).includes(k)}">${stk(k,22)}</button>`).join('')}</div></div>
   <div class="row"><button class="btn pri" data-crsave>${EM('💾')}Save recipe</button>${r.id?'<button class="btn sm" data-crdel>'+EM('🗑️')+'Remove recipe</button>':''}<span class="note" id="cbMsg"></span></div></div>`}
function cbReadRecipeForm(){const r=CB.draft;if(!$('#crName'))return;
  Object.assign(r,{name:$('#crName').value,section:$('#crSec').value,servings:$('#crServ').value,prep:$('#crPrep').value,cook:$('#crCook').value,ingredients:$('#crIng').value,steps:$('#crSteps').value,notes:$('#crNotes').value,source:$('#crSrc').value})}

/* ---------- saving ---------- */
async function cbSend(action,data,demoFn){const m=$('#cbMsg');
  if(S.demo){demoFn();CB.edit=null;CB.draft=null;render();return}
  if(m)m.textContent='Saving…';
  try{cbTake(await api(action,data));CB.edit=null;CB.draft=null;render();note('Saved ✓')}catch(e){if(m)m.textContent=e.message;else note(e.message)}}
function cbPrint(){document.body.classList.add('cb-printing');setTimeout(()=>{print();setTimeout(()=>document.body.classList.remove('cb-printing'),300)},50)}

/* ---------- approvals (admin page) ---------- */
function cbApprovals(){if(CB.books===null){cbLoad().then(()=>S.tab==='approvals'&&render());return ''}
  const pend=(CB.books||[]).filter(b=>b.status==='pending');if(!pend.length)return '';
  return `<section class="a-card"><div class="a-head"><h2>Cookbooks waiting to be published <span class="a-count">${pend.length}</span></h2><span class="a-muted">A member chose to publish these to the hub. Until you publish them, only the maker and the people they picked can see them.</span></div>
   <div class="a-scroll"><table class="a-tbl"><thead><tr><th>Cookbook</th><th>By</th><th>Recipes</th><th><span class="sr">Actions</span></th></tr></thead><tbody>${pend.map(b=>`<tr><td>${esc(b.emoji)} <b>${esc(b.title)}</b></td><td class="nw">${esc(name(b.owner))}</td><td>${cbRecipes(b).length}</td><td class="a-acts"><button class="a-btn sm" data-cbpeek="${esc(b.id)}">Look</button><button class="a-btn sm pri" data-cbok="${esc(b.id)}">Publish</button></td></tr>`).join('')}</tbody></table></div></section>`}

/* ---------- clicks ---------- */
document.addEventListener('click',async e=>{const t=e.target.closest('button,a[data-cbgo]');if(!t||t.closest('#gate')||t.closest('#composer'))return;const d=t.dataset;
  if(!Object.keys(d).some(k=>/^(cb|cr)/.test(k)))return;
  if(CB.edit==='book')cbReadBookForm();if(CB.edit==='recipe')cbReadRecipeForm();
  if(d.cbseg){CB.seg=d.cbseg}
  else if('cbnew' in d){CB.draft=cbNewDraft();CB.edit='book'}
  else if(d.cbopen){CB.open=d.cbopen;CB.page=0;scrollTo(0,0)}
  else if('cbshelf' in d){CB.open=null}
  else if(d.cbpg){CB.page=Math.max(0,CB.page+ +d.cbpg)}
  else if(d.cbgo){CB.page=+d.cbgo}
  else if('cbprint' in d){cbPrint();return}
  else if('cbedit' in d){const b=cbBook(CB.open);CB.draft={...clone(b),look:{theme:'classic',stickers:[],...clone(b.look||{})},helpers:[...b.helpers]};CB.edit='book'}
  else if('cbaddr' in d){const b=cbBook(CB.open),cur=cbPages(b)[CB.page]||{};CB.draft={bookId:b.id,stickers:[],section:''};const r0=CB.recipes.find(r=>r.id===cur.rid);if(r0)CB.draft.section=r0.section||'';CB.edit='recipe'}
  else if(d.cbeditr){const r=CB.recipes.find(x=>x.id===d.cbeditr);CB.draft={...clone(r),stickers:[...(r.stickers||[])]};CB.edit='recipe'}
  else if('cbcancel' in d){CB.edit=null;CB.draft=null}
  else if(d.cbemo){CB.draft.emoji=d.cbemo}
  else if(d.cbl){const L=CB.draft.look;L[d.cbl]=d.v;if(d.cbl==='theme'){delete L.paper;delete L.font;delete L.head;delete L.accent;delete L.bg;delete L.ink}}
  else if('cbreset' in d){const L=CB.draft.look;delete L.accent;delete L.bg;delete L.ink}
  else if(d.cbstk){const L=CB.draft.look,s=L.stickers||(L.stickers=[]),k=d.cbstk;L.stickers=s.includes(k)?s.filter(x=>x!==k):s.length<6?[...s,k]:s}
  else if(d.crstk){const r=CB.draft,s=r.stickers||[],k=d.crstk;r.stickers=s.includes(k)?s.filter(x=>x!==k):s.length<4?[...s,k]:s}
  else if(d.cbhelp){const h=CB.draft.helpers,id=d.cbhelp;CB.draft.helpers=h.includes(id)?h.filter(x=>x!==id):[...h,id]}
  else if('cbnocover' in d){CB.draft.coverId='';delete CB.draft.coverImg;delete CB.draft.coverData}
  else if('crnophoto' in d){CB.draft.photoId='';delete CB.draft.img;delete CB.draft.photoData}
  else if('cbsave' in d){const b=CB.draft;if(!b.title.trim()){$('#cbMsg').textContent='Give your cookbook a name.';return}
    const look={...b.look};const T=CB_THEMES[look.theme]||CB_THEMES.classic;['paper','font','head','accent','bg'].forEach(k=>{if(look[k]===T[k])delete look[k]});
    const book={id:b.id,title:b.title,emoji:b.emoji,intro:b.intro,sections:b.sections,privacy:b.privacy,helpers:b.privacy==='private'?[]:b.helpers,look,cover:b.coverData||'',coverId:b.coverId};
    return cbSend('bookSave',{book},()=>{const nb={...book,owner:b.owner||S.me.id,canEdit:true,status:'live',updated:Date.now(),coverImg:b.coverImg};delete nb.cover;
      if(b.id)Object.assign(cbBook(b.id),nb);else{nb.id='b'+Date.now();CB.books.unshift(nb)}CB.open=nb.id;CB.page=0})}
  else if('cbdel' in d){if(!d.sure){t.dataset.sure=1;t.textContent='Tap again to delete it for good';return}const id=CB.draft.id;
    return cbSend('bookDelete',{id},()=>{CB.books=CB.books.filter(b=>b.id!==id);CB.recipes=CB.recipes.filter(r=>r.bookId!==id);CB.open=null})}
  else if('cbcopy' in d){const b=cbBook(CB.open);if(S.demo){const nb={...clone(b),id:'b'+Date.now(),owner:S.me.id,title:'My '+b.title,privacy:'private',helpers:[],canEdit:true};CB.books.unshift(nb);cbRecipes(b).forEach(r=>CB.recipes.push({...clone(r),id:'r'+Math.random(),bookId:nb.id,uid:S.me.id}));CB.open=nb.id;CB.page=0;note('📋 Your own private copy is ready.');render();return}
    note('Making your copy…',true);try{cbTake(await api('bookCopy',{id:b.id}));CB.page=0;render();note('📋 Your own private copy is ready.')}catch(err){note(err.message)}return}
  else if('crsave' in d){const r=CB.draft;if(!String(r.name||'').trim()){$('#cbMsg').textContent='Give the recipe a name.';return}
    const recipe={id:r.id,bookId:r.bookId,name:r.name,section:r.section,servings:r.servings,prep:r.prep,cook:r.cook,ingredients:r.ingredients,steps:r.steps,notes:r.notes,source:r.source,stickers:r.stickers||[],photo:r.photoData||'',photoId:r.photoId};
    return cbSend('recipeSave',{recipe},()=>{const nr={...recipe,uid:r.uid||S.me.id,img:r.img,ord:r.ord||Date.now()};delete nr.photo;if(r.id)Object.assign(CB.recipes.find(x=>x.id===r.id),nr);else{nr.id='r'+Date.now();CB.recipes.push(nr)}})}
  else if('crdel' in d){if(!d.sure){t.dataset.sure=1;t.textContent='Tap again to remove it';return}const id=CB.draft.id;
    return cbSend('recipeDelete',{id},()=>{CB.recipes=CB.recipes.filter(r=>r.id!==id);CB.page=0})}
  else if(d.cbok){note('Publishing…',true);try{cbTake(await api('bookApprove',{id:d.cbok}));render();note('📚 Published.')}catch(err){note(err.message)}return}
  else if(d.cbpeek){CB.open=d.cbpeek;CB.page=0;if(MODE==='admin'){location.href=(CFG.hubUrl||'index.html')+'#books';return}S.tab='books'}
  else return;
  render()});
document.addEventListener('change',async e=>{const el=e.target;
  if(el.id==='cbCover'||el.id==='crPhoto'){const f=el.files[0];if(!f)return;const data=await shrink(f,1400);
    if(el.id==='cbCover'){cbReadBookForm();CB.draft.coverData=data;CB.draft.coverImg=data}else{cbReadRecipeForm();CB.draft.photoData=data;CB.draft.img=data}render();return}
  if(CB.edit==='book'&&el.closest('.cb-form-live,#view')&&(el.name==='cbPriv'||['cbHead','cbFont','cbAcc','cbBg'].includes(el.id))){cbReadBookForm();render()}});
/* swipe between pages */
let cbX=null;
document.addEventListener('touchstart',e=>{cbX=e.target.closest('.cb-pages')?e.touches[0].clientX:null},{passive:true});
document.addEventListener('touchend',e=>{if(cbX===null)return;const dx=e.changedTouches[0].clientX-cbX;cbX=null;if(Math.abs(dx)<50)return;const n=$(`.cb-nav[data-cbpg="${dx<0?1:-1}"]`);if(n&&!n.disabled)n.click()});
document.addEventListener('keydown',e=>{if(S.tab!=='books'||!CB.open||CB.edit||/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||''))return;const n=e.key==='ArrowRight'?$('.cb-nav[data-cbpg="1"]'):e.key==='ArrowLeft'?$('.cb-nav[data-cbpg="-1"]'):null;if(n&&!n.disabled)n.click()});
/* a link like …/#books opens the Cookbooks tab (the admin page's ${EM('👀')}Look uses it) */
var cbWant=false;if(location.hash==='#books'&&MODE!=='admin'){cbWant=true;S.tab='books';history.replaceState(null,'',location.pathname+location.search)}
if(S.tab==='books')render();


/* ===== Teacher Hub: Plans + Calendar (v1.0, 2026-12-11) =====
   Plans: shared lesson plans. New plans are private; the teacher who made a plan picks
     Just me / Me + teachers I pick (they can edit too) / Whole hub (everyone can read it).
     Anyone who can read a plan can make their own private copy, send it to their Lesson Planner,
     put it on their own calendar, and leave notes on it.
   Calendar: each teacher's own plan calendar, kept in the Sched tab of the sheet.
     Drag a plan from the tray onto a day. Drag a bar to move it, drag its ends to stretch it
     across days. Tap a bar for pause / pick back up / skip a day / color / remove.
     Double-tap an empty day to start a plan right there. Tap a date for "no school".
   Plans arrive from the Lesson Planner as …/TeacherHub/#lp=<data>, and go back as
   …/LessonPlanner/#hubplan=<data>. */

const TP_FIELDS=[['Objective','What students will do'],['Materials','Materials'],['Opening','Opening'],['Teach','Teach'],['Guided Practice','Guided practice'],['Independent Practice','Independent practice'],['Supports','Supports and accommodations'],['Data / Check','Data / check for understanding'],['Closing','Closing'],['Notes','Notes']];
const TP_PRIVATE=['Supports','Data / Check','Notes'];
const TP_STD=['Ohio Standards','Extended Standards','SEL Standards'];
const TP_PARTS=['Teacher Prep','Opening','Teach','Practice','Check','Home Connection'];
const TP_SUBJ=['English Language Arts','Math','Science','Social Studies','Social-Emotional Learning','Life Skills','Behavior','Other'];
const TP_BANDS=['K-2','3-5','6-8','9-12'];
const TP_PRIV={private:['🔒','Just me','Only you can see it.'],helpers:['👥','Me + teachers I pick','You and the teachers you pick can see it and change it.'],hub:['🌍','Whole hub','Every teacher in the hub can read it. Teachers you pick can still change it.']};
const TC_COLORS={sky:['#ddedfd','#2f65a6'],mint:['#dbf3e5','#23774b'],sun:['#fff2bd','#8a6400'],rose:['#fde2e8','#a8385c'],lav:['#eee5fd','#6b4bb8'],paper:['#ffffff','#5c5668']};
const TC_SUBJCOL={'English Language Arts':'sky','Math':'sun','Science':'mint','Social Studies':'rose','Social-Emotional Learning':'lav'};
const TC_MON=['January','February','March','April','May','June','July','August','September','October','November','December'];

var tpReady=false;
var TP={plans:null,notes:[],sched:[],open:null,seg:'all',q:'',subj:'',band:'',err:'',incoming:null,saving:'',focus:false,sure:'',
  cal:{anchor:'',sel:null,drag:null,resume:null,newDay:'',dayBar:'',preview:null,tray:'mine',tq:'',undo:null},
  busyUI(){return TP.focus||!!TP.cal.drag||!!TP.cal.newDay||(S.tab==='cal'&&(!!TP.cal.sel||!!TP.cal.resume))||(S.tab==='plans'&&!!TP.open)}};

/* ---------- small helpers ---------- */
const b64e=s=>btoa(unescape(encodeURIComponent(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const b64d=s=>decodeURIComponent(escape(atob(String(s).replace(/-/g,'+').replace(/_/g,'/'))));
const tIso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const tDate=s=>new Date(s+'T12:00:00');
const tAdd=(s,n)=>{const d=tDate(s);d.setDate(d.getDate()+n);return tIso(d)};
const tToday=()=>tIso(new Date());
const tDiff=(a,b)=>Math.round((tDate(b)-tDate(a))/864e5);
const tNice=(s,o)=>tDate(s).toLocaleDateString('en-US',o||{weekday:'short',month:'short',day:'numeric'});
const tpPrefs=()=>({weekdays:true,team:true,view:'month',off:[],...((S.me.prefs||{}).tp||{})});
async function tpSavePrefs(patch){const np={...(S.me.prefs||{}),tp:{...tpPrefs(),...patch}};S.me.prefs=np;if(!S.demo){try{await api('prefs',{prefs:np})}catch(e){note('Calendar settings did not save: '+e.message)}}}
const isOff=s=>tpPrefs().off.includes(s);
const teachDay=s=>{const w=tDate(s).getDay();return !isOff(s)&&(!tpPrefs().weekdays||(w!==0&&w!==6))};
const nextTeach=s=>{let d=s;for(let i=0;i<400&&!teachDay(d);i++)d=tAdd(d,1);return d};
const endAfter=(s,n)=>{let d=nextTeach(s),k=1;while(k<Math.max(1,n)){d=nextTeach(tAdd(d,1));k++}return d};
const lastTeach=x=>{let d=x.e;for(let i=0;i<400&&d>x.s&&!teachDay(d);i++)d=tAdd(d,-1);return d};
const okD=s=>/^\d{4}-\d\d-\d\d$/.test(s||'');
const countTeach=(s,e)=>{let n=0;if(!okD(s)||!okD(e))return 0;for(let d=s,i=0;d<=e&&i<800;d=tAdd(d,1),i++)if(teachDay(d))n++;return n};
const tpPlan=id=>(TP.plans||[]).find(p=>p.id===id);
const tpMine=p=>p.owner===S.me.id;
const mySched=pid=>TP.sched.find(r=>r.uid===S.me.id&&r.planId===pid);
const myRuns=pid=>(mySched(pid)?.runs||[]).slice().sort((a,b)=>a.s<b.s?-1:1);
const tcColor=(pid,r)=>{const c=(r||mySched(pid))?.color;if(TC_COLORS[c])return c;return TC_SUBJCOL[tpPlan(pid)?.subject]||'paper'};
function runsText(runs){return runs.map(r=>r.s===r.e?tNice(r.s,{month:'short',day:'numeric'}):tNice(r.s,{month:'short',day:'numeric'})+'–'+(r.s.slice(0,7)===r.e.slice(0,7)?tDate(r.e).getDate():tNice(r.e,{month:'short',day:'numeric'}))).join(', ')}
function tpBadge(p){const v=TP_PRIV[p.privacy]||TP_PRIV.private;return `<span class="chip" title="${esc(v[2])}">${EM(v[0])}${esc(v[1])}</span>`}
function tpStd(p){const f=p.data?.fields||{};const a=TP_STD.flatMap(k=>String(f[k]||'').split(/;\s*/)).filter(Boolean);return a.length?a:String(p.standards||'').split(/;\s*/).filter(Boolean)}
/* day-by-day: which of my plans are on a date, and which day of the plan it is */
function onDay(d,uid){const out=[];for(const r of TP.sched){if(r.uid!==(uid||S.me.id))continue;const p=tpPlan(r.planId);if(!p)continue;
  const runs=r.runs.slice().sort((a,b)=>a.s<b.s?-1:1),tot=runs.reduce((n,x)=>n+countTeach(x.s,x.e),0);let k=0;
  for(const x of runs){if(d>=x.s&&d<=x.e&&teachDay(d)){out.push({p,k:k+countTeach(x.s,d),tot});break}k+=countTeach(x.s,x.e)}}return out}

/* ---------- data ---------- */
function tpDemo(){const t=Date.now(),td=tToday(),mon=tAdd(td,-((tDate(td).getDay()+6)%7));
  const F=(o,te,gp)=>({fields:{Objective:o,Teach:te,'Guided Practice':gp},links:[]});
  TP.plans=[{id:'d1',owner:'demo-me',title:'Fractions with pizza visuals',subject:'Math',band:'K-2',standards:'1.G.3',privacy:'hub',helpers:['m1'],data:{fields:{Objective:'Students split a whole into 2 and 4 equal parts and name them halves and fourths.',Materials:'Paper pizzas, scissors, fraction cards',Opening:'Show a pizza cut unfairly. Is this fair?','Ohio Standards':'1.G.3'},links:[{name:'Fraction pizza cards',link:'https://www.k5learning.com/',part:'Practice',note:''}]},note:'',updated:t,canEdit:true},
    {id:'d2',owner:'m1',title:'Read-aloud: making predictions',subject:'English Language Arts',band:'K-2',standards:'RL.1.1',privacy:'hub',helpers:[],data:F('Students use picture clues to predict what happens next.','Model a prediction with a think-aloud.','Turn and talk at each stopping point.'),note:'Works great with any picture book.',updated:t-5e6,canEdit:false},
    {id:'d3',owner:'demo-me',title:'Calm-down choices',subject:'Social-Emotional Learning',band:'K-2',standards:'A1.1.a',privacy:'private',helpers:[],data:F('Students pick a calm-down tool from a choice board.','Teach each tool with a visual.','Practice in the calm corner.'),note:'',updated:t-9e6,canEdit:true},
    {id:'d4',owner:'m3',title:'Core words: help, more, stop',subject:'Life Skills',band:'K-2',standards:'',privacy:'hub',helpers:['demo-me'],data:F('Students use help, more and stop on their boards.','Model each word during play.','Practice during snack.'),note:'',updated:t-2e7,canEdit:true}];
  TP.notes=[{id:'n1',planId:'d1',uid:'m1',text:'Used this with my small group. Added a second day for fourths.',ts:t-36e5}];
  TP.sched=[{id:'s1',uid:'demo-me',planId:'d1',runs:[{s:mon,e:tAdd(mon,1)},{s:tAdd(mon,3),e:tAdd(mon,3)}],color:''},{id:'s2',uid:'demo-me',planId:'d3',runs:[{s:tAdd(mon,2),e:tAdd(mon,2)}],color:''},{id:'s3',uid:'m1',planId:'d1',runs:[{s:tAdd(mon,7),e:tAdd(mon,9)}],color:''},{id:'s4',uid:'m1',planId:'d2',runs:[{s:tAdd(mon,1),e:tAdd(mon,3)}],color:''}]}
async function tpLoad(force){if(TP.plans&&!force)return;if(S.demo){if(!TP.plans)tpDemo();return}
  try{tpTake(await api('plans'))}catch(e){TP.err=e.message;if(!TP.plans)TP.plans=[]}}
function tpTake(j){TP.plans=j.plans||[];TP.notes=j.notes||[];TP.sched=j.sched||[];TP.err='';if(j.savedId&&TP.wantOpen){TP.open=j.savedId;TP.wantOpen=false}}
let tpQ=Promise.resolve();
function tpSend(action,data,after){TP.saving='Saving…';tpStatus();
  tpQ=tpQ.then(async()=>{if(S.demo)return;const j=await api(action,data);tpTake(j)}).then(()=>{TP.saving='Saved';tpStatus();after&&after();if(!TP.focus&&!TP.cal.drag)render()},e=>{TP.saving='';tpStatus();note('That did not save: '+e.message)});return tpQ}
function tpStatus(){const s=$('#tpSaved');if(s)s.textContent=TP.saving}
function tpOut(p){return {id:p.id,title:p.title,subject:p.subject,band:p.band,standards:tpStd(p).join('; '),privacy:p.privacy,helpers:p.helpers,data:p.data,note:p.note}}
function saveSched(pid,runs,color){runs=tcNorm(runs);let r=mySched(pid);
  if(!runs.length)TP.sched=TP.sched.filter(x=>x!==r);else if(r){r.runs=runs;if(color!==undefined)r.color=color}else TP.sched.push(r={id:'tmp'+Date.now(),uid:S.me.id,planId:pid,runs,color:color||''});
  const c=color!==undefined?color:(r?.color||'');tpSend('schedSave',{planId:pid,runs,color:c})}
function tcNorm(runs){const a=runs.filter(r=>r&&r.s&&r.e).map(r=>r.s<=r.e?{...r}:{s:r.e,e:r.s}).sort((x,y)=>x.s<y.s?-1:1),o=[];
  for(const r of a){const l=o[o.length-1];if(l&&r.s<=tAdd(l.e,1)){if(r.e>l.e)l.e=r.e}else o.push(r)}return o}

/* ---------- plans from (and to) the Lesson Planner ---------- */
(function(){const m=location.hash.match(/^#lp=([\w-]+)/);if(m){try{const d=JSON.parse(b64d(m[1]));if(d&&Array.isArray(d.plans)){store.set('th_incoming',JSON.stringify(d));if(d.from&&!store.get('th_planner'))store.set('th_planner',d.from)}}catch(e){}history.replaceState(null,'',location.pathname+location.search)}
  const h=location.hash;if(MODE!=='admin'&&(h==='#plans'||h==='#cal')){S.tab=h.slice(1);history.replaceState(null,'',location.pathname+location.search)}
  try{TP.incoming=JSON.parse(store.get('th_incoming')||'null')}catch(e){TP.incoming=null}
  if(TP.incoming&&MODE!=='admin'){S.tab='plans';note('Your plan from the Lesson Planner is here. Sign in, or ask to join, to share it.')}
  if(S.tab==='plans'||S.tab==='cal')cbWant=true})();
function fromPlanner(x){const p=x.plan||x,f={};
  TP_FIELDS.forEach(([k])=>{if(p[k])f[k]=String(p[k])});TP_STD.forEach(k=>{if(p[k])f[k]=String(p[k])});if(p.Time)f.Time=String(p.Time);
  return {title:p.Title||'Untitled plan',subject:p.Subject||'',band:p['Grade Band']||'',date:/^\d{4}-\d\d-\d\d$/.test(p.Date||'')?p.Date:'',fields:f,
    links:(x.links||[]).map(l=>({name:l.name||l['Resource Name']||'Link',link:l.link||l.Link||'',part:l.part||l['Lesson Part']||'',note:l.note||l.Note||''})).filter(l=>/^https?:/.test(l.link))}}
function vIncoming(){const inc=TP.incoming,list=(inc.plans||[]).map(fromPlanner),st=TP.inc||(TP.inc={privacy:'hub',helpers:[],priv:false,cal:true,msg:''});
  const hasPriv=list.some(p=>TP_PRIVATE.some(k=>p.fields[k])),hasDate=list.some(p=>p.date);
  return `<section class="card tp-inc"><h2>${EM('📥')}From your Lesson Planner</h2>
   <ul class="tp-inclist">${list.map(p=>`<li><b>${esc(p.title)}</b> <span class="note">${esc([p.subject,p.band,p.date?tNice(p.date):''].filter(Boolean).join(' · '))}${p.links.length?' · '+p.links.length+' resources':''}</span></li>`).join('')}</ul>
   <h3>Who can see ${list.length===1?'it':'them'}?</h3>
   <div class="tp-priv">${Object.entries(TP_PRIV).map(([k,v])=>`<label class="tp-radio"><input type="radio" name="tpincp" value="${k}" ${st.privacy===k?'checked':''} data-tpinc="privacy"><span><b>${EM(v[0])}${esc(v[1])}</b><span class="note">${esc(v[2])}</span></span></label>`).join('')}</div>
   ${st.privacy!=='private'?tpPeoplePick(st.helpers,'tpinch'):''}
   ${hasPriv?`<label class="tp-check"><input type="checkbox" data-tpinc="priv" ${st.priv?'checked':''}> Include Supports, Data / Check and Notes <span class="note">(these can be about your students, so they are left out unless you tick this)</span></label>`:''}
   ${hasDate?`<label class="tp-check"><input type="checkbox" data-tpinc="cal" ${st.cal?'checked':''}> Put ${list.length===1?'it':'them'} on my Teacher Hub calendar on the planner date</label>`:''}
   <label class="f">Message to go with it (optional)<input id="tpIncMsg" maxlength="300" value="${esc(st.msg)}" placeholder="What should other teachers know?"></label>
   <div class="row"><button class="btn pri" data-tpincgo>${list.length===1?'Share this plan':'Share these '+list.length+' plans'}</button><button class="btn" data-tpincno>Not now</button></div></section>`}
function tpPeoplePick(sel,attr){const ps=people().filter(m=>m.id!==S.me.id);
  return `<div class="tp-people"><span class="note">Teachers who can change it with you:</span>${ps.map(m=>`<label class="tp-pp"><input type="checkbox" data-${attr}="${esc(m.id)}" ${sel.includes(m.id)?'checked':''}>${av(m.id)}${esc(m.name)}</label>`).join('')||'<span class="note">No one else has joined yet.</span>'}</div>`}
async function tpIncGo(){const st=TP.inc,list=(TP.incoming.plans||[]).map(fromPlanner);st.msg=$('#tpIncMsg')?.value||'';
  const btn=$('[data-tpincgo]');if(btn){btn.disabled=true;btn.textContent='Sharing…'}
  try{for(const p of list){const f={...p.fields};if(!st.priv)TP_PRIVATE.forEach(k=>delete f[k]);
    const pl={title:p.title,subject:p.subject,band:p.band,standards:TP_STD.map(k=>f[k]).filter(Boolean).join('; '),privacy:st.privacy,helpers:st.privacy==='private'?[]:st.helpers,data:{fields:f,links:p.links},note:st.msg,runs:st.cal&&p.date?[{s:p.date,e:p.date}]:undefined};
    if(S.demo){const id='d'+Date.now()+Math.random();TP.plans.unshift({...pl,id,owner:S.me.id,canEdit:true,updated:Date.now()});if(pl.runs)TP.sched.push({id:'s'+id,uid:S.me.id,planId:id,runs:pl.runs,color:''})}
    else tpTake(await api('planSave',{plan:pl}))}
    store.set('th_incoming','');TP.incoming=null;TP.inc=null;TP.seg='mine';note(list.length===1?'Shared. It is in your plans now.':'Shared all '+list.length+' plans.')}
  catch(e){note('That did not share: '+e.message)}render()}
function plannerUrl(){return store.get('th_planner')||CFG.plannerUrl||'https://cap136.pages.dev/LessonPlanner/'}
function toPlanner(p){const f={...(p.data?.fields||{})},runs=myRuns(p.id),first=runs.find(r=>r.e>=tToday())||runs[0];
  const plan={Title:p.title,Subject:p.subject||'','Grade Band':p.band||'',Status:'Planning',Date:first?first.s:''};
  TP_FIELDS.forEach(([k])=>{if(f[k])plan[k]=f[k]});TP_STD.forEach(k=>{if(f[k])plan[k]=f[k]});if(!TP_STD.some(k=>f[k])&&p.standards)plan['Ohio Standards']=p.standards;
  if(runs.length)plan.Notes=((plan.Notes?plan.Notes+'\n\n':'')+'Teacher Hub calendar: '+runsText(runs)).trim();
  plan.Notes=((plan.Notes?plan.Notes+'\n':'')+'From Teacher Hub'+(tpMine(p)?'':' (shared by '+name(p.owner)+')')).trim();
  const data={v:1,src:'Teacher Hub',plans:[{plan,links:(p.data?.links||[])}]};
  window.open(plannerUrl().split('#')[0]+'#hubplan='+b64e(JSON.stringify(data)),'_blank','noopener')}

/* ---------- Plans tab ---------- */
function vPlans(){if(!tpReady)return '';
  if(TP.plans===null){tpLoad().then(()=>S.tab==='plans'&&render());return `<div class="card empty">${stk('book',48)}<p>Opening the plans…</p></div>`}
  const inc=TP.incoming&&(S.demo||S.me.id!=='demo-me')?vIncoming():'';
  if(TP.open&&tpPlan(TP.open))return inc+tpView(tpPlan(TP.open));
  TP.open=null;
  const segs=[['all','All'],['mine','Mine'],['shared','Shared with me'],['hub','Whole hub']],q=TP.q.toLowerCase();
  const l=TP.plans.filter(p=>(TP.seg==='mine'?tpMine(p):TP.seg==='shared'?(!tpMine(p)&&p.helpers.includes(S.me.id)):TP.seg==='hub'?p.privacy==='hub':true)
    &&(!TP.subj||p.subject===TP.subj)&&(!TP.band||p.band===TP.band)&&(!q||[p.title,p.subject,p.standards,name(p.owner),JSON.stringify(p.data?.fields||{})].join(' ').toLowerCase().includes(q)));
  return `${inc}${TP.err?`<div class="card hl">${esc(TP.err)}</div>`:''}
   <div class="row tp-top"><div class="seg">${segs.map(([k,t])=>`<button data-tpseg="${k}" aria-pressed="${TP.seg===k}">${t}</button>`).join('')}</div><span style="flex:1"></span><button class="btn pri" data-tpnew>${EM('➕')}New plan</button></div>
   <div class="row tp-filters"><input id="tpQ" class="grow" placeholder="Search plans, standards, teachers" value="${esc(TP.q)}">
    <select data-tpf2="subj"><option value="">All subjects</option>${TP_SUBJ.map(x=>`<option ${TP.subj===x?'selected':''}>${esc(x)}</option>`).join('')}</select>
    <select data-tpf2="band"><option value="">All grades</option>${TP_BANDS.map(x=>`<option ${TP.band===x?'selected':''}>${x}</option>`).join('')}</select></div>
   ${l.length?`<div class="tp-grid">${l.map(tpCard).join('')}</div>`:empty('book',TP.plans.length?'No plans match.':'No plans yet. Tap New plan, or send one from your Lesson Planner with its Teacher Hub button.')}
   <p class="note" style="margin-top:14px">New plans are private to you until you choose who can see them. My Lesson Planner link (where "Use in my planner" opens): <span class="tp-ed tp-inline" contenteditable="plaintext-only" data-tpe="__planner" data-ph="https://…/LessonPlanner/">${esc(plannerUrl())}</span></p>`}
function tpCard(p){const st=tpStd(p).slice(0,3),runs=myRuns(p.id),n=TP.notes.filter(x=>x.planId===p.id).length,c=TC_COLORS[tcColor(p.id)];
  return `<button class="tp-card" data-tpopen="${esc(p.id)}" style="--tb:${c[0]};--tk:${c[1]}"><span class="tp-strip"></span><b class="tp-t">${esc(p.title)}</b>
   <span class="note">${esc([p.subject,p.band].filter(Boolean).join(' · '))}${p.subject||p.band?' · ':''}by ${esc(tpMine(p)?'you':name(p.owner))}</span>
   <span class="row" style="gap:4px;flex-wrap:wrap">${tpBadge(p)}${st.map(x=>`<span class="chip">${esc(x)}</span>`).join('')}</span>
   ${runs.length?`<span class="tp-when">On my calendar: ${esc(runsText(runs))}</span>`:''}${n?`<span class="note">${n} note${n>1?'s':''}</span>`:''}</button>`}
function ed(p,k,ph,tag='div',cls=''){const v=k==='title'?p.title:(p.data.fields[k]||'');
  return p.canEdit?`<${tag} class="tp-ed ${cls}" contenteditable="plaintext-only" spellcheck="true" data-tpe="${esc(k)}" data-ph="${esc(ph)}">${esc(v)}</${tag}>`:(v?`<${tag} class="tp-ro ${cls}">${esc(v)}</${tag}>`:'')}
function tpView(p){const own=tpMine(p),f=p.data.fields,runs=myRuns(p.id),team=TP.sched.filter(r=>r.planId===p.id&&r.uid!==S.me.id&&r.runs.length);
  const notes=TP.notes.filter(n=>n.planId===p.id).sort((a,b)=>a.ts-b.ts),links=p.data.links||[];
  const del=own||admin()?`<button class="btn sm danger" data-tpdel>${TP.sure==='del'?'Tap again to delete':'Delete'}</button>`:'';
  return `<div class="row tp-bar"><button class="btn sm" data-tpback>‹ All plans</button><span id="tpSaved" class="note">${esc(TP.saving)}</span><span style="flex:1"></span>
    <button class="btn sm pri" data-tpplan>Use in my planner</button>${own?'':`<button class="btn sm" data-tpcopy>Make my own copy</button>`}<button class="btn sm" data-tpprint>Print</button>${del}</div>
   <article class="card tp-plan">
    ${ed(p,'title','Lesson title','h2','tp-title')}
    <div class="row tp-meta">${p.canEdit?`<select data-tpm="subject"><option value="">Subject</option>${TP_SUBJ.map(x=>`<option ${p.subject===x?'selected':''}>${esc(x)}</option>`).join('')}</select><select data-tpm="band"><option value="">Grade band</option>${TP_BANDS.map(x=>`<option ${p.band===x?'selected':''}>${x}</option>`).join('')}</select>`:`<span class="note">${esc([p.subject,p.band].filter(Boolean).join(' · '))}</span>`}
     <span class="note">by ${esc(own?'you':name(p.owner))}${p.helpers.length&&p.privacy!=='private'?' with '+p.helpers.map(name).map(esc).join(', '):''}</span>${tpBadge(p)}</div>
    <div class="tp-std"><span class="note">Standards</span>${p.canEdit?`<span class="tp-ed tp-inline" contenteditable="plaintext-only" data-tpe="__std" data-ph="Add standards, like RF.1.2; 1.OA.6">${esc(tpStd(p).join('; '))}</span>`:tpStd(p).map(x=>`<span class="chip">${esc(x)}</span>`).join('')||'<span class="note">None listed</span>'}</div>
    ${own?`<details class="tp-share" ${p.privacy==='private'?'':'open'}><summary>Who can see it: <b>${esc(TP_PRIV[p.privacy][1])}</b></summary>
      <div class="tp-priv">${Object.entries(TP_PRIV).map(([k,v])=>`<label class="tp-radio"><input type="radio" name="tpp" value="${k}" ${p.privacy===k?'checked':''} data-tppriv><span><b>${EM(v[0])}${esc(v[1])}</b><span class="note">${esc(v[2])}</span></span></label>`).join('')}</div>
      ${p.privacy!=='private'?tpPeoplePick(p.helpers,'tphelp'):''}
      ${p.privacy!=='private'?`<div class="note">Message to the hub</div><div class="tp-ed" contenteditable="plaintext-only" data-tpe="__note" data-ph="What should other teachers know about this plan?">${esc(p.note||'')}</div>`:''}</details>`:(p.note?`<p class="tp-msg">${esc(p.note)}</p>`:'')}
    <section class="tp-calbox"><h3>Calendar</h3>${runs.length?`<p>On my calendar: <b>${esc(runsText(runs))}</b> <span class="note">(${(n=>n+' teaching day'+(n===1?'':'s'))(runs.reduce((n,r)=>n+countTeach(r.s,r.e),0))})</span></p>`:'<p class="note">Not on your calendar yet.</p>'}
     ${team.map(r=>`<p class="note">${esc(name(r.uid))} is teaching it ${esc(runsText(r.runs))}</p>`).join('')}
     <div class="row"><button class="btn sm" data-tpcal>${runs.length?'Open my calendar':'Put it on my calendar'}</button></div></section>
    <div class="tp-two"><div>${TP_FIELDS.filter(([k])=>p.canEdit||f[k]).map(([k,l])=>`<h3>${esc(l)}</h3>${ed(p,k,'Tap to write')}`).join('')||'<p class="note">No written plan.</p>'}</div>
     <div><h3>Lesson flow</h3>${TP_PARTS.map(pt=>{const r=links.map((x,i)=>[x,i]).filter(([x])=>(x.part||'Teacher Prep')===pt);return r.length||p.canEdit?`<div class="tp-part"><b>${esc(pt)}</b>${r.map(([x,i])=>`<div class="tp-link"><a href="${esc(x.link)}" target="_blank" rel="noopener">${esc(x.name)}</a>${x.note?`<span class="note">${esc(x.note)}</span>`:''}${p.canEdit?`<button class="tp-x" data-tplrm="${i}" aria-label="Remove ${esc(x.name)}">✕</button>`:''}</div>`).join('')||'<span class="note">Nothing here yet</span>'}</div>`:''}).join('')}
      ${p.canEdit?`<div class="tp-addl"><input id="tpLn" placeholder="Resource name"><input id="tpLl" type="url" placeholder="Link"><select id="tpLp">${TP_PARTS.map(x=>`<option>${x}</option>`).join('')}</select><button class="btn sm" data-tpladd>Add</button></div>`:''}</div></div>
    <section class="tp-notes"><h3>Notes from teachers</h3>${notes.map(n=>`<div class="tp-note">${av(n.uid)}<div><b>${esc(name(n.uid))}</b> <span class="note">${ago(n.ts)}</span><div>${esc(n.text)}</div></div>${n.uid===S.me.id||admin()?`<button class="tp-x" data-tpnrm="${esc(n.id)}" aria-label="Remove note">✕</button>`:''}</div>`).join('')||'<p class="note">No notes yet. Tried it? Tell everyone how it went.</p>'}
     <div class="row"><textarea id="tpNote" rows="2" class="grow" placeholder="How did it go? What would you change?"></textarea><button class="btn sm" data-tpnote>Post</button></div></section>
   </article>`}
function tpPrint(p){const f=p.data.fields,w=window.open('','_blank');if(!w)return note('Allow pop-ups to print.');
  w.document.write(`<!DOCTYPE html><title>${esc(p.title)}</title><style>body{font:14px/1.5 system-ui,sans-serif;max-width:760px;margin:30px auto;color:#222}h1{margin:0}h3{margin:16px 0 4px;font-size:15px}p{white-space:pre-wrap;margin:0}.m{color:#666}</style><h1>${esc(p.title)}</h1><p class="m">${esc([p.subject,p.band,tpStd(p).join('; ')].filter(Boolean).join(' · '))}</p>${myRuns(p.id).length?`<p class="m">Calendar: ${esc(runsText(myRuns(p.id)))}</p>`:''}${TP_FIELDS.filter(([k])=>f[k]).map(([k,l])=>`<h3>${esc(l)}</h3><p>${esc(f[k])}</p>`).join('')}${(p.data.links||[]).length?'<h3>Resources</h3>'+p.data.links.map(l=>`<p>${esc(l.part)}: ${esc(l.name)} – ${esc(l.link)}</p>`).join(''):''}<script>print()<\/script>`);w.document.close()}
let tpT=0;
function tpSaveOpen(now){const p=tpPlan(TP.open);if(!p||!p.canEdit)return;clearTimeout(tpT);tpT=setTimeout(()=>{if(S.demo){TP.saving='Saved';tpStatus();return}tpSend('planSave',{plan:tpOut(p)})},now?0:500)}

/* ---------- Home: My week ---------- */
function weekCard(){if(!tpReady)return '';if(!S.set.f.plans||!S.set.f.cal)return '';if(TP.plans===null){tpLoad().then(()=>S.tab==='home'&&render());return ''}
  const td=tToday(),mon=tAdd(td,-((tDate(td).getDay()+6)%7)),days=[0,1,2,3,4].map(i=>tAdd(mon,i));
  return `<div class="card tp-week"><div class="row" style="justify-content:space-between"><h2>My week</h2><button class="btn sm" data-tab="cal">Calendar</button></div>
   <div class="tp-wk">${days.map(d=>{const l=onDay(d);return `<div class="tp-wd${d===td?' now':''}${isOff(d)?' off':''}"><b>${esc(tNice(d,{weekday:'short'}))} <span>${tDate(d).getDate()}</span></b>${isOff(d)?'<span class="note">No school</span>':l.map(x=>{const c=TC_COLORS[tcColor(x.p.id)];return `<button class="tp-wp" style="--tb:${c[0]};--tk:${c[1]}" data-tpopen="${esc(x.p.id)}" data-tpgo>${esc(x.p.title)}${x.tot>1?`<span>day ${x.k} of ${x.tot}</span>`:''}</button>`}).join('')||'<span class="note">–</span>'}</div>`}).join('')}</div></div>`}

/* ---------- Calendar tab ---------- */
function weeksShown(){const pr=tpPrefs(),C=TP.cal;if(!C.anchor)C.anchor=tToday();
  if(pr.view==='month'){const [y,m]=C.anchor.split('-').map(Number),first=new Date(y,m-1,1),start=tAdd(tIso(first),-first.getDay()),n=Math.ceil((first.getDay()+new Date(y,m,0).getDate())/7);return {start,n,title:TC_MON[m-1]+' '+y,month:m}}
  const s=tAdd(C.anchor,-tDate(C.anchor).getDay()),n=pr.view==='two'?2:1,e=tAdd(s,n*7-1);return {start:s,n,title:tNice(s,{month:'short',day:'numeric'})+' – '+tNice(e,{month:'short',day:'numeric',year:'numeric'}),month:0}}
/* bars for one week: pieces of runs that fall on teaching days, stacked in lanes */
function weekPieces(ws){const pr=tpPrefs(),out=[],P=TP.cal.preview;
  for(const r of TP.sched){const mine=r.uid===S.me.id;if(!mine&&!pr.team)continue;const p=tpPlan(r.planId);if(!p)continue;
    let runs=r.runs.slice().sort((a,b)=>a.s<b.s?-1:1);if(mine&&P&&P.pid===r.planId)runs=P.runs;
    const tot=runs.reduce((n,x)=>n+countTeach(x.s,x.e),0);let before=0;
    runs.forEach((x,ri)=>{let cur=null;const lt=lastTeach(x);for(let i=0;i<7;i++){const d=tAdd(ws,i);if(d>=x.s&&d<=x.e&&teachDay(d)){if(!cur){cur={a:i,b:i,pid:r.planId,uid:r.uid,mine,ri,k:before+countTeach(x.s,d),tot,first:d===nextTeach(x.s),last:false,run:x,color:r.color};out.push(cur)}else cur.b=i;cur.last=d===lt}else cur=null}
      before+=countTeach(x.s,x.e)})}
  out.sort((x,y)=>(y.mine-x.mine)||(x.a-y.a)||((y.b-y.a)-(x.b-x.a)));const lanes=[];
  for(const pc of out){let l=0;while((lanes[l]||[]).some(o=>!(pc.b<o.a||pc.a>o.b)))l++;(lanes[l]=lanes[l]||[]).push(pc);pc.lane=l}
  return {pieces:out,n:lanes.length}}
function barHtml(pc){const p=tpPlan(pc.pid),c=TC_COLORS[tcColor(pc.pid,{color:pc.color})],sel=TP.cal.sel,on=sel&&pc.mine&&sel.pid===pc.pid&&sel.ri===pc.ri;
  const days=pc.b-pc.a+1,label=`${esc(p.title)}${pc.tot>1?` <i>${pc.k}${days>1?'–'+(pc.k+days-1):''}/${pc.tot}</i>`:''}`;
  return `<div class="tc-bar${pc.mine?'':' team'}${on?' sel':''}${pc.first?' st':''}${pc.last?' en':''}" style="grid-column:${pc.a+1}/${pc.b+2};grid-row:${pc.lane+2};--tb:${c[0]};--tk:${c[1]}" data-tcbar="${esc(pc.pid)}" data-ri="${pc.ri}" data-uid="${esc(pc.uid)}" title="${esc(p.title)}${pc.mine?'':' · '+esc(name(pc.uid))}">
   ${pc.mine&&pc.first?'<span class="tc-h l" data-tch="l" aria-hidden="true"></span>':''}${pc.mine?'':`<span class="tc-who">${esc(name(pc.uid).replace(/^(Ms|Mr|Mrs|Dr)\.?\s+/,'').slice(0,1))}</span>`}<span class="tc-lb">${label}</span>${pc.mine&&pc.last?'<span class="tc-h r" data-tch="r" aria-hidden="true"></span>':''}</div>`}
function vCal(){if(!tpReady)return '';
  if(TP.plans===null){tpLoad().then(()=>S.tab==='cal'&&render());return `<div class="card empty">${stk('book',48)}<p>Opening your calendar…</p></div>`}
  const pr=tpPrefs(),W=weeksShown(),C=TP.cal,td=tToday();let weeks='';
  for(let w=0;w<W.n;w++){const ws=tAdd(W.start,w*7),{pieces,n}=weekPieces(ws);
    let cells='';for(let i=0;i<7;i++){const d=tAdd(ws,i),dt=tDate(d),out=W.month&&dt.getMonth()+1!==W.month;
      cells+=`<div class="tc-day${out?' out':''}${d===td?' now':''}${!teachDay(d)?' rest':''}${isOff(d)?' off':''}${C.dayBar===d?' pick':''}" data-d="${d}" style="grid-column:${i+1};grid-row:1/-1">
       <div class="tc-hd"><button class="tc-num" data-tcday="${d}" aria-label="${esc(tNice(d))}">${dt.getDate()}</button>${isOff(d)?'<span class="tc-off">No school</span>':''}</div>
       ${C.newDay===d?`<div class="tc-new" contenteditable="plaintext-only" id="tcNew" data-ph="New plan title"></div>`:''}</div>`}
    weeks+=`<div class="tc-week" style="--lanes:${n};grid-template-rows:28px repeat(${n},24px) ${C.newDay&&C.newDay>=ws&&C.newDay<=tAdd(ws,6)?'auto':'1fr'}">${cells}${pieces.map(barHtml).join('')}</div>`}
  const tq=C.tq.toLowerCase(),tray=TP.plans.filter(p=>(C.tray==='mine'?tpMine(p)&&!myRuns(p.id).length:C.tray==='notyet'?!myRuns(p.id).length:true)&&(!tq||p.title.toLowerCase().includes(tq)));
  return `<div class="tc-top row"><div class="row tc-nav"><button class="btn sm" data-tcmv="-1" aria-label="Back">‹</button><b class="tc-title">${esc(W.title)}</b><button class="btn sm" data-tcmv="1" aria-label="Forward">›</button><button class="btn sm" data-tctoday>Today</button></div>
    <span style="flex:1"></span><div class="seg tc-view">${[['month','Month'],['two','2 weeks'],['week','Week']].map(([k,t])=>`<button data-tcview="${k}" aria-pressed="${pr.view===k}">${t}</button>`).join('')}</div>
    <label class="tp-check"><input type="checkbox" data-tcpref="weekdays" ${pr.weekdays?'checked':''}> School days only</label><label class="tp-check"><input type="checkbox" data-tcpref="team" ${pr.team?'checked':''}> Show teammates</label></div>
   ${C.resume?`<div class="card hl tc-resume">Tap the day to pick <b>${esc(tpPlan(C.resume.pid)?.title||'')}</b> back up (${C.resume.n} day${C.resume.n>1?'s':''} left). <button class="btn sm" data-tcresno>Stop here instead</button></div>`:''}
   <div class="tc-book"><div class="tc-page" id="tcPage">
    <div class="tc-dow">${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d=>`<span>${d}</span>`).join('')}</div>
    <div class="tc-grid${pr.view==='month'?'':' tall'}" id="tcGrid">${weeks}</div></div></div>
   <div class="card tc-tray"><div class="row" style="flex-wrap:wrap;gap:8px"><b>Drag a plan onto a day</b><div class="seg">${[['mine','Mine, not on it'],['notyet','Any, not on it'],['all','All plans']].map(([k,t])=>`<button data-tctray="${k}" aria-pressed="${C.tray===k}">${t}</button>`).join('')}</div><input id="tcTq" placeholder="Find a plan" value="${esc(C.tq)}"><button class="btn sm pri" data-tpnew data-tpfromcal>New plan</button></div>
    <div class="tc-chips">${tray.map(p=>{const c=TC_COLORS[tcColor(p.id)];return `<div class="tc-chip" data-tctray-p="${esc(p.id)}" style="--tb:${c[0]};--tk:${c[1]}">${esc(p.title)}${tpMine(p)?'':`<span class="note"> · ${esc(name(p.owner))}</span>`}</div>`}).join('')||'<span class="note">Nothing to add. Every plan here is already on your calendar.</span>'}</div>
    <p class="note" style="margin:6px 0 0">Drag a bar to move it, or drag its ends to make it longer or shorter. Tap a bar to pause it, skip a day or change its colour. Double-tap an empty day to start a plan there. Tap a date to mark no school.</p></div>
   ${C.undo?`<div class="tc-undo">${esc(C.undo.msg)} <button data-tcundo>Undo</button></div>`:''}`}

/* the little bar that floats over a picked bar or date */
function tcFloat(){document.querySelector('.tc-float')?.remove();const C=TP.cal,g=$('#tcGrid');if(!g||S.tab!=='cal')return;let el,html='';
  if(C.sel){el=document.querySelector(`.tc-bar.sel[data-ri="${C.sel.ri}"][data-tcbar="${CSS.escape(C.sel.pid)}"]`)||document.querySelector(`[data-tcbar="${CSS.escape(C.sel.pid)}"][data-uid="${CSS.escape(C.sel.uid)}"]`);if(!el)return;
    if(C.sel.uid!==S.me.id)html=`<button data-tcf="open">Open</button><button data-tcf="take">Add to my calendar</button>`;
    else{const r=myRuns(C.sel.pid)[C.sel.ri],d=C.sel.day;if(!r)return;const mid=d&&d>=r.s&&d<r.e;
      html=`<button data-tcf="open">Open</button>${mid?`<button data-tcf="pause">Pause after ${esc(tNice(d,{weekday:'short'}))}</button>`:''}${d&&d>=r.s&&d<=r.e?`<button data-tcf="skip">Skip ${esc(tNice(d,{weekday:'short'}))}</button>`:''}<button data-tcf="more" title="One more day">+1 day</button>${countTeach(r.s,r.e)>1?'<button data-tcf="less" title="One less day">−1 day</button>':''}<i></i>${Object.entries(TC_COLORS).map(([k,c])=>`<button class="sw${tcColor(C.sel.pid)===k?' on':''}" data-tcf="c:${k}" style="background:${c[0]}" aria-label="${k}"></button>`).join('')}<i></i><button data-tcf="rm">Remove</button>`}}
  else if(C.dayBar){el=document.querySelector(`[data-tcday="${C.dayBar}"]`);if(!el)return;html=`<b>${esc(tNice(C.dayBar))}</b><button data-tcf="newhere">New plan here</button><button data-tcf="off">${isOff(C.dayBar)?'School day after all':'No school (push plans back)'}</button>`}
  if(!html||!el)return;const f=document.createElement('div');f.className='tc-float';f.innerHTML=html;document.body.appendChild(f);
  const r=el.getBoundingClientRect();f.style.left=Math.max(8,Math.min(innerWidth-f.offsetWidth-8,r.left+r.width/2-f.offsetWidth/2))+scrollX+'px';f.style.top=(r.top+scrollY-f.offsetHeight-8)+'px'}
function tcCommit(pid,runs,color,msg){const before=clone(myRuns(pid)),bc=mySched(pid)?.color;saveSched(pid,runs,color);if(msg){TP.cal.undo={msg,pid,runs:before,color:bc};clearTimeout(tcCommit.t);tcCommit.t=setTimeout(()=>{TP.cal.undo=null;S.tab==='cal'&&render()},6000)}}
function tcAct(a){const C=TP.cal,s=C.sel,d=C.dayBar;
  if(a==='newhere'){C.newDay=d;C.dayBar='';return}
  if(a==='off'){const off=tpPrefs().off.slice(),i=off.indexOf(d);
    if(i>=0){off.splice(i,1);tpSavePrefs({off})}
    else{const hit=[];TP.sched.filter(r=>r.uid===S.me.id).forEach(r=>{const runs=r.runs.slice().sort((x,y)=>x.s<y.s?-1:1),k=runs.findIndex(x=>x.s<=d&&x.e>=d);if(k>=0&&teachDay(d))hit.push({pid:r.planId,runs,k,n:countTeach(runs[k].s,runs[k].e)})});
      off.push(d);tpSavePrefs({off});
      hit.forEach(h=>{const x=h.runs[h.k],ns=x.s===d?nextTeach(tAdd(d,1)):x.s;h.runs[h.k]={s:ns,e:endAfter(ns,h.n)};saveSched(h.pid,h.runs)})}
    C.dayBar='';note(i>=0?'Back to a school day.':'Marked no school. Plans on that day moved back a day.');return}
  if(!s)return;const pid=s.pid;
  if(a==='open'){TP.open=pid;S.tab='plans';C.sel=null;return}
  if(a==='take'){const r=TP.sched.find(x=>x.uid===s.uid&&x.planId===pid);if(r)tcCommit(pid,myRuns(pid).concat(clone(r.runs)),undefined,'Added to your calendar.');C.sel=null;return}
  const runs=myRuns(pid),r=runs[s.ri];if(!r)return;
  if(a==='rm'){runs.splice(s.ri,1);tcCommit(pid,runs,undefined,'Removed from your calendar.');C.sel=null;return}
  if(a==='more'){r.e=endAfter(r.s,countTeach(r.s,r.e)+1);tcCommit(pid,runs);return}
  if(a==='less'){r.e=endAfter(r.s,countTeach(r.s,r.e)-1);tcCommit(pid,runs);return}
  if(a.startsWith('c:')){tcCommit(pid,runs,a.slice(2));return}
  if(a==='pause'){const left=countTeach(tAdd(s.day,1),r.e);r.e=s.day;tcCommit(pid,runs);C.resume={pid,n:left};C.sel=null;return}
  if(a==='skip'){const n=countTeach(r.s,r.e),done=countTeach(r.s,tAdd(s.day,-1));const nr=[];if(done)nr.push({s:r.s,e:endAfter(r.s,done)});const ns=nextTeach(tAdd(s.day,1));nr.push({s:ns,e:endAfter(ns,n-done)});runs.splice(s.ri,1,...nr);tcCommit(pid,runs,undefined,'Skipped '+tNice(s.day,{weekday:'long'})+'. The rest moved back a day.');C.sel=null;return}}

/* ---------- dragging (mouse: just drag; finger: press and hold) ---------- */
let tcP=null,tcJust=0;
/* the day under a point, worked out from where the day squares are (bars sit on top of them) */
function dayAt(x,y){for(const c of document.querySelectorAll('.tc-day')){const r=c.getBoundingClientRect();if(x>=r.left&&x<r.right&&y>=r.top&&y<r.bottom)return c.dataset.d}return ''}
function tcStartDrag(){const C=TP.cal,p=tcP;C.sel=null;C.dayBar='';document.querySelector('.tc-float')?.remove();
  const g=document.createElement('div');g.className='tc-ghost';g.textContent=tpPlan(p.pid)?.title||'';const c=TC_COLORS[tcColor(p.pid)];g.style.cssText=`--tb:${c[0]};--tk:${c[1]}`;document.body.appendChild(g);
  C.drag={...p};tcMoveGhost(p.x,p.y);navigator.vibrate?.(8)}
function tcMoveGhost(x,y){const g=document.querySelector('.tc-ghost');if(g){g.style.left=x+12+'px';g.style.top=y+10+'px'}}
function tcPreview(d){const C=TP.cal,D=C.drag;if(!okD(d)||!D)return;if(D.kind==='move'&&!okD(D.grab))D.grab=d;const runs=clone(myRuns(D.pid));let r=runs[D.ri];
  if(D.kind==='tray'){const s=nextTeach(d);C.preview={pid:D.pid,runs:tcNormKeep(runs.concat([{s,e:s}]))}}
  else if(D.kind==='move'){const n=countTeach(r.s,r.e),off=tDiff(D.grab,d),s=nextTeach(tAdd(D.orig.s,off));runs[D.ri]={s,e:endAfter(s,n)};C.preview={pid:D.pid,runs}}
  else if(D.kind==='l'){r.s=d<=r.e?d:r.e;C.preview={pid:D.pid,runs}}
  else if(D.kind==='r'){r.e=d>=r.s?d:r.s;C.preview={pid:D.pid,runs}}
  const k=JSON.stringify(C.preview);if(k===D.last)return;D.last=k;const gr=$('#tcGrid');if(gr){const keep=$('#tcGrid').scrollTop;render();const g2=$('#tcGrid');if(g2)g2.scrollTop=keep}
  $$('.tc-day.drop').forEach(x=>x.classList.remove('drop'));document.querySelector(`.tc-day[data-d="${d}"]`)?.classList.add('drop')}
const tcNormKeep=runs=>runs.slice().sort((a,b)=>a.s<b.s?-1:1);
document.addEventListener('pointerdown',e=>{if(S.tab!=='cal'||e.button>0)return;const t=e.target;
  const bar=t.closest('[data-tcbar]'),chip=t.closest('[data-tctray-p]');if(!bar&&!chip)return;
  if(bar&&bar.dataset.uid!==S.me.id){tcP={pid:bar.dataset.tcbar,uid:bar.dataset.uid,tap:true,x:e.clientX,y:e.clientY,team:true,t:Date.now()};return}
  const h=t.closest('[data-tch]')?.dataset.tch,day=dayAt(e.clientX,e.clientY);
  tcP=chip?{kind:'tray',pid:chip.dataset.tctrayP,ri:-1,x:e.clientX,y:e.clientY}:{kind:h||'move',pid:bar.dataset.tcbar,ri:+bar.dataset.ri,grab:day,orig:clone(myRuns(bar.dataset.tcbar)[+bar.dataset.ri]||{}),x:e.clientX,y:e.clientY,day,uid:S.me.id};
  tcP.touch=e.pointerType!=='mouse';tcP.t=Date.now();
  if(tcP.touch)tcP.hold=setTimeout(()=>{if(tcP&&!TP.cal.drag)tcStartDrag()},h?120:260);
  if(!tcP.touch)e.preventDefault()},{passive:false});
addEventListener('pointermove',e=>{if(!tcP)return;const dx=e.clientX-tcP.x,dy=e.clientY-tcP.y,far=Math.hypot(dx,dy);
  if(!TP.cal.drag){if(tcP.team)return;if(tcP.touch){if(far>9){clearTimeout(tcP.hold);tcP=null}return}if(far>4)tcStartDrag();else return}
  e.preventDefault();tcMoveGhost(e.clientX,e.clientY);tcPreview(dayAt(e.clientX,e.clientY))},{passive:false});
addEventListener('touchmove',e=>{if(TP.cal.drag)e.preventDefault()},{passive:false});
function tcEnd(e){if(!tcP)return;clearTimeout(tcP.hold);tcJust=Date.now();const C=TP.cal,p=tcP;tcP=null;document.querySelector('.tc-ghost')?.remove();
  if(C.drag){const D=C.drag,P=C.preview;C.drag=null;C.preview=null;
    if(P&&e.type!=='pointercancel'){const runs=D.kind==='tray'?tcNorm(P.runs):P.runs;tcCommit(D.pid,runs,undefined,D.kind==='tray'?'Added to your calendar.':D.kind==='move'?'Moved.':'');}
    render();return}
  if(e.type==='pointercancel'||p.kind==='tray')return;
  /* a tap on a bar picks it (and remembers which day was tapped), a second quick tap opens the plan */
  const last=tcEnd.last;tcEnd.last={pid:p.pid,t:Date.now()};
  if(last&&last.pid===p.pid&&Date.now()-last.t<350){TP.open=p.pid;S.tab='plans';C.sel=null;render();scrollTo(0,0);return}
  C.dayBar='';C.sel={pid:p.pid,ri:p.team?0:p.ri,uid:p.uid||S.me.id,day:p.day||dayAt(e.clientX,e.clientY)};render()}
addEventListener('pointerup',tcEnd);addEventListener('pointercancel',tcEnd);
/* resume mode, double-tap to start a plan, tapping off */
document.addEventListener('click',e=>{if(S.tab!=='cal'||Date.now()-tcJust<400)return;const C=TP.cal,t=e.target;
  if(t.closest('.tc-float,[data-tcbar],[data-tctray-p],#tcNew'))return;
  const d=t.closest('[data-d]')?.dataset.d;
  if(C.resume&&d){const s=nextTeach(d),runs=myRuns(C.resume.pid).concat([{s,e:endAfter(s,C.resume.n)}]);tcCommit(C.resume.pid,runs,undefined,'Picked back up on '+tNice(s,{weekday:'long'})+'.');C.resume=null;render();return}
  if(t.closest('[data-tcday]')){const dd=t.closest('[data-tcday]').dataset.tcday;C.sel=null;C.dayBar=C.dayBar===dd?'':dd;render();return}
  if(C.sel||C.dayBar){if(t.closest('.tc-grid')||!t.closest('button,input,select,label')){C.sel=null;C.dayBar='';render()}}});
document.addEventListener('dblclick',e=>{if(S.tab!=='cal'||Date.now()-tcJust<700)return;const t=e.target;if(t.closest('[data-tcbar],.tc-num,#tcNew'))return;const d=t.closest('[data-d]')?.dataset.d;if(!d)return;TP.cal.newDay=d;TP.cal.sel=null;render()});
let tcTapDay={d:'',t:0};document.addEventListener('pointerup',e=>{if(S.tab!=='cal'||e.pointerType==='mouse')return;const t=e.target;if(t.closest('[data-tcbar],.tc-num,#tcNew'))return;const d=t.closest('[data-d]')?.dataset.d;if(!d)return;
  if(tcTapDay.d===d&&Date.now()-tcTapDay.t<350){TP.cal.newDay=d;TP.cal.sel=null;tcTapDay={d:'',t:0};render()}else tcTapDay={d,t:Date.now()}});
async function tcNewDone(save){const el=$('#tcNew'),C=TP.cal,d=C.newDay;if(!d)return;const title=(el?.textContent||'').trim();C.newDay='';TP.focus=false;
  if(!save||!title){render();return}const s=nextTeach(d),pl={title,subject:'',band:'',standards:'',privacy:'private',helpers:[],data:{fields:{},links:[]},note:'',runs:[{s,e:s}]};
  if(S.demo){const id='d'+Date.now();TP.plans.unshift({...pl,id,owner:S.me.id,canEdit:true,updated:Date.now()});TP.sched.push({id:'s'+id,uid:S.me.id,planId:id,runs:pl.runs,color:''});render();return}
  TP.plans.unshift({...pl,id:'tmp',owner:S.me.id,canEdit:true});TP.sched.push({id:'tmp',uid:S.me.id,planId:'tmp',runs:pl.runs,color:''});render();tpSend('planSave',{plan:pl})}
/* swipe the calendar page sideways to change months */
let tcSw=null;document.addEventListener('touchstart',e=>{if(S.tab!=='cal'||TP.cal.drag||!e.target.closest('#tcPage'))return;tcSw={x:e.touches[0].clientX,y:e.touches[0].clientY}},{passive:true});
document.addEventListener('touchend',e=>{if(!tcSw||TP.cal.drag||tcP){tcSw=null;return}const t=e.changedTouches[0],dx=t.clientX-tcSw.x,dy=t.clientY-tcSw.y;tcSw=null;if(Math.abs(dx)>70&&Math.abs(dx)>2*Math.abs(dy))tcMove(dx<0?1:-1)});
function tcMove(n){const C=TP.cal,v=tpPrefs().view;if(!C.anchor)C.anchor=tToday();
  if(v==='month'){const d=tDate(C.anchor);d.setDate(1);d.setMonth(d.getMonth()+n);C.anchor=tIso(d)}else C.anchor=tAdd(C.anchor,n*(v==='two'?14:7));
  C.sel=null;C.dayBar='';render();const pg=$('#tcPage');if(pg){pg.classList.add(n>0?'flipN':'flipP');pg.addEventListener('animationend',()=>pg.classList.remove('flipN','flipP'),{once:true})}}

/* ---------- clicks, typing, changes ---------- */
document.addEventListener('click',async e=>{const t=e.target.closest('button,[data-tpopen]');if(!t||t.closest('#gate')||t.closest('#composer'))return;const d=t.dataset;
  if(d.tab==='plans'||d.tab==='cal'){TP.open=null;TP.cal.sel=null;TP.cal.dayBar='';if(!S.demo&&TP.plans)tpLoad(true).then(()=>(S.tab==='plans'||S.tab==='cal')&&render());return}
  if(d.tcf){tcAct(d.tcf);render();return}
  if(!Object.keys(d).some(k=>/^(tp|tc)/.test(k)))return;
  if(d.tpseg){TP.seg=d.tpseg}
  else if(d.tpopen){TP.open=d.tpopen;TP.sure='';if('tpgo' in d||S.tab!=='plans')S.tab='plans';scrollTo(0,0)}
  else if('tpback' in d){TP.open=null;TP.sure=''}
  else if('tpnew' in d){const pl={title:'New plan',subject:'',band:'',standards:'',privacy:'private',helpers:[],data:{fields:{},links:[]},note:''};
    if('tpfromcal' in d){TP.cal.newDay=nextTeach(TP.cal.anchor&&TP.cal.anchor.slice(0,7)!==tToday().slice(0,7)?TP.cal.anchor:tToday());render();setTimeout(()=>$('#tcNew')?.focus(),30);return}
    if(S.demo){const id='d'+Date.now();TP.plans.unshift({...pl,id,owner:S.me.id,canEdit:true,updated:Date.now()});TP.open=id}else{TP.wantOpen=true;await tpSend('planSave',{plan:pl})}
    S.tab='plans';render();setTimeout(()=>{const el=document.querySelector('[data-tpe="title"]');if(el){el.focus();document.getSelection()?.selectAllChildren(el)}},50);return}
  else if('tpplan' in d){toPlanner(tpPlan(TP.open));return}
  else if('tpprint' in d){tpPrint(tpPlan(TP.open));return}
  else if('tpcal' in d){const p=tpPlan(TP.open);if(!myRuns(p.id).length){const s=nextTeach(tToday());tcCommit(p.id,[{s,e:s}],undefined,'Added to your calendar on '+tNice(s,{weekday:'long'})+'. Drag it to move it.')}TP.cal.anchor=myRuns(p.id)[0]?.s||tToday();S.tab='cal';TP.open=null;scrollTo(0,0)}
  else if('tpcopy' in d){if(S.demo){const p=tpPlan(TP.open),id='d'+Date.now();TP.plans.unshift({...clone(p),id,owner:S.me.id,privacy:'private',helpers:[],title:p.title+' (my copy)',canEdit:true});TP.open=id}else{TP.wantOpen=true;await tpSend('planCopy',{id:TP.open})}note('Your own copy is ready. It is private to you.')}
  else if('tpdel' in d){if(TP.sure!=='del'){TP.sure='del'}else{const id=TP.open;TP.open=null;TP.sure='';TP.plans=TP.plans.filter(p=>p.id!==id);TP.sched=TP.sched.filter(r=>r.planId!==id);if(!S.demo)tpSend('planDelete',{id})}}
  else if('tpnote' in d){const v=$('#tpNote').value.trim();if(!v)return;if(S.demo)TP.notes.push({id:'n'+Date.now(),planId:TP.open,uid:S.me.id,text:v,ts:Date.now()});else await tpSend('planNote',{id:TP.open,text:v})}
  else if(d.tpnrm){TP.notes=TP.notes.filter(n=>n.id!==d.tpnrm);if(!S.demo)tpSend('planNoteRm',{id:d.tpnrm})}
  else if(d.tplrm!=null){const p=tpPlan(TP.open);p.data.links.splice(+d.tplrm,1);tpSaveOpen(true)}
  else if('tpladd' in d){const n=$('#tpLn').value.trim(),l=$('#tpLl').value.trim(),pt=$('#tpLp').value;if(!/^https?:\/\//.test(l))return note('Paste a full link that starts with https://');const p=tpPlan(TP.open);(p.data.links=p.data.links||[]).push({name:n||l.replace(/^https?:\/\/(www\.)?/,'').split('/')[0],link:l,part:pt,note:''});tpSaveOpen(true)}
  else if('tpincgo' in d){tpIncGo();return}
  else if('tpincno' in d){store.set('th_incoming','');TP.incoming=null;TP.inc=null}
  else if(d.tcmv){tcMove(+d.tcmv);return}
  else if('tctoday' in d){TP.cal.anchor=tToday()}
  else if(d.tcview){await tpSavePrefs({view:d.tcview})}
  else if(d.tctray){TP.cal.tray=d.tctray}
  else if('tcresno' in d){TP.cal.resume=null}
  else if('tcundo' in d){const u=TP.cal.undo;TP.cal.undo=null;if(u)saveSched(u.pid,u.runs,u.color)}
  else return;
  render()});
document.addEventListener('focusin',e=>{if(e.target.closest('[data-tpe],#tcNew'))TP.focus=true});
document.addEventListener('focusout',e=>{const el=e.target;
  if(el.id==='tcNew'){tcNewDone(true);return}
  if(!el.dataset?.tpe)return;TP.focus=false;const k=el.dataset.tpe,v=el.textContent.replace(/\u00a0/g,' ').trim();
  if(k==='__planner'){if(/^https?:\/\//.test(v)){if(v!==plannerUrl()){store.set('th_planner',v);note('Planner link saved on this device.')}}else{el.textContent=plannerUrl();if(v)note('Paste a full link that starts with https://')}return}
  const p=tpPlan(TP.open);if(!p)return;
  if(k==='title'){if(v===p.title)return;p.title=v||'Untitled plan'}
  else if(k==='__std'){const a=v.split(/[;,]\s*/).filter(Boolean);TP_STD.forEach(x=>delete p.data.fields[x]);if(a.length)p.data.fields['Ohio Standards']=a.join('; ');p.standards=a.join('; ')}
  else if(k==='__note'){if(v===(p.note||''))return;p.note=v}
  else{if(v===(p.data.fields[k]||''))return;if(v)p.data.fields[k]=v;else delete p.data.fields[k]}
  tpSaveOpen()});
document.addEventListener('keydown',e=>{const el=e.target;
  if(el.id==='tcNew'){if(e.key==='Enter'){e.preventDefault();el.blur()}else if(e.key==='Escape'){el.textContent='';el.blur()}return}
  if(el.dataset?.tpe&&(el.dataset.tpe==='title'||el.dataset.tpe==='__std')&&e.key==='Enter'){e.preventDefault();el.blur()}
  if(e.key==='Escape'&&S.tab==='cal'&&(TP.cal.sel||TP.cal.dayBar||TP.cal.resume)){TP.cal.sel=null;TP.cal.dayBar='';TP.cal.resume=null;render()}});
document.addEventListener('input',e=>{const el=e.target;
  if(el.id==='tpQ'){TP.q=el.value;reView()}else if(el.id==='tcTq'){TP.cal.tq=el.value;reView()}});
document.addEventListener('change',async e=>{const el=e.target,d=el.dataset;if(!Object.keys(d).some(k=>/^(tp|tc)/.test(k)))return;const p=tpPlan(TP.open);
  if(d.tpf2){TP[d.tpf2]=el.value;render();return}
  if(d.tpm&&p){p[d.tpm]=el.value;tpSaveOpen(true);return}
  if('tppriv' in d&&p){p.privacy=el.value;if(p.privacy==='private')p.helpers=[];tpSaveOpen(true);render();return}
  if(d.tphelp&&p){p.helpers=el.checked?[...new Set([...p.helpers,d.tphelp])]:p.helpers.filter(x=>x!==d.tphelp);tpSaveOpen(true);return}
  if(d.tpinc){const st=TP.inc;if(d.tpinc==='privacy')st.privacy=el.value;else st[d.tpinc]=el.checked;st.msg=$('#tpIncMsg')?.value||st.msg;render();return}
  if(d.tpinch){const st=TP.inc;st.helpers=el.checked?[...new Set([...st.helpers,d.tpinch])]:st.helpers.filter(x=>x!==d.tpinch);return}
  if(d.tcpref){await tpSavePrefs({[d.tcpref]:el.checked});render();return}});
/* after every render: place the floating bar, focus a new-plan box */
const tpRender0=render;render=function(){tpRender0();if(S.tab==='cal'){tcFloat();const n=$('#tcNew');if(n&&document.activeElement!==n)n.focus()}else document.querySelector('.tc-float')?.remove()};
addEventListener('resize',()=>S.tab==='cal'&&tcFloat());
tpReady=true;render();

}

/* Caitlin Handwriting: her own font, in fonts/ */
;(()=>{const s=document.currentScript,st=document.createElement("style");st.textContent='@font-face{font-family:"Caitlin Handwriting";font-display:swap;src:url("'+new URL("fonts/caitlin-handwriting.woff2",(s&&s.src)||location.href).href+'") format("woff2")}';document.head.appendChild(st)})();
