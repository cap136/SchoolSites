/* =====================================================================
   Adapt Studio add-on: worksheet THEMES and WHAT THE LEVELS DO.
   Loaded after index.html's main script. Everything is saved in the same
   place as the rest of Adapt Studio (S), so it goes into backups too.

   Themes: colors and a border, a character with a cheer, and swapping the
   names and objects in the questions (Sam -> Rex, apples -> bones).
   Type {hero}, {thing} or {things} in the items to use a theme's words.
   Characters are original emoji or your own pictures, no brand characters.
   ===================================================================== */
(function(){
if(typeof renderWork!=='function'||typeof S==='undefined')return;

/* ---------- built-in themes ---------- */
const T=(id,group,name,hero,deco,acc,soft,paper,cheer,names,things,keys)=>({id,group,name,hero,deco:deco.split(' '),acc,soft,paper,cheer,names:names.split(','),things:things.split(',').map(x=>x.split('/')),keys});
const THEMES=[
 T('dino','Animals and nature','Dinosaurs','🦕','🦖 🌿 🦴 🌋','#3d8b3d','#e3f3dc','#fbfdf5','Roar-some work!','Rex,Tops,Ptera,Stego,Dina','dinosaur egg,bone,footprint,fossil,leaf/leaves','dinosaur dinosaurs dino dinos t-rex fossil fossils jurassic'),
 T('farm','Animals and nature','Farm','🐄','🐔 🌻 🚜 🌾','#b5651d','#fbe9d6','#fffcf5','Moo-velous job!','Daisy,Clover,Hank,Mabel,Rosie','egg,carrot,pumpkin,piglet,chick','farm farms cow cows horse horses tractor tractors barn chicken pig animals'),
 T('ocean','Animals and nature','Ocean','🐙','🐠 🐚 🌊 🦀','#1f7fa8','#dcf0f8','#f7fcff','Fin-tastic work!','Finn,Coral,Pearl,Shelly,Marina','shell,fish/fish,starfish/starfish,crab,pearl','ocean sea fish shark sharks whale whales beach water swimming'),
 T('bugs','Animals and nature','Bugs','🐞','🐝 🦋 🐛 🌼','#c0392b','#fde3df','#fffaf8','You’re buzzing along!','Buzz,Dot,Wiggles,Flutter,Bea','ladybug,butterfly/butterflies,bee,caterpillar,flower','bug bugs insect insects butterfly butterflies bee bees spider spiders nature garden'),
 T('pets','Animals and nature','Pets','🐶','🐱 🐾 🦴 🐟','#8a5aa6','#efe3f6','#fdfaff','Paws-itively great!','Buddy,Luna,Coco,Biscuit,Milo','puppy/puppies,kitten,bone,ball,treat','pet pets dog dogs puppy puppies cat cats kitten kittens animal animals'),
 T('trains','Vehicles and space','Trains','🚂','🚃 🛤️ 🚉 🎫','#2f4f8f','#dfe7f7','#f9fbff','Full steam ahead!','Casey,Tootle,Puff,Rails,Chug','train car,ticket,wheel,caboose,coal car','train trains railroad railway engine engines locomotive'),
 T('trucks','Vehicles and space','Trucks and diggers','🚚','🚜 🚧 🛞 🚒','#d38b00','#fff0cc','#fffdf5','You dug in and did it!','Dusty,Diggs,Rocky,Bo,Tank','truck,cone,wheel,rock,shovel','truck trucks digger diggers construction tractor cars car vehicles fire truck excavator'),
 T('space','Vehicles and space','Space','🚀','🪐 ⭐ 🌙 👽','#3b2f8f','#e4e0f8','#fbfaff','Out of this world!','Astro,Luna,Cosmo,Nova,Orbit','star,planet,rocket,moon rock,comet','space planet planets rocket rockets astronaut astronauts stars moon solar system aliens'),
 T('fall','Seasons and holidays','Fall','🍂','🎃 🍎 🍁 🌰','#c2561b','#fbe4d3','#fffaf4','Leaf it to you!','Maple,Hazel,Rusty,Autumn,Acorn','leaf/leaves,pumpkin,acorn,apple,pinecone','fall autumn leaves pumpkin pumpkins apples harvest'),
 T('winter','Seasons and holidays','Winter','⛄','❄️ 🧤 🧣 🛷','#2b7bb9','#dff0fb','#f8fcff','Snow much fun!','Flurry,Snowy,Holly,Jack,Crystal','snowflake,mitten,snowball,hat,sled','winter snow snowman snowmen sledding ice skating cold'),
 T('spring','Seasons and holidays','Spring','🌷','🌸 🐣 🌈 ☔','#c2457a','#fbe1ee','#fffafd','You’re in full bloom!','Blossom,Robin,Daisy,Sunny,Lily','flower,raindrop,bird,egg,seed','spring flowers flower garden gardening rain rainbow rainbows'),
 T('summer','Seasons and holidays','Summer','☀️','🏖️ 🍉 🌊 🕶️','#e0861b','#fff0d6','#fffcf3','Sun-sational work!','Sunny,Sandy,Kai,Skye,Marina','watermelon,beach ball,shell,popsicle,sandcastle','summer beach pool swimming sun sunshine vacation'),
 T('halloween','Seasons and holidays','Halloween','🎃','👻 🦇 🍬 🕸️','#e2731b','#fde6cf','#fffaf4','Spook-tacular job!','Boo,Pumpkin,Spooky,Midnight,Bat','pumpkin,candy/candies,bat,ghost,costume','halloween spooky costume costumes candy trick or treat'),
 T('lights','Seasons and holidays','Winter holidays','🎁','✨ 🕯️ 🍪 ⭐','#b8282f','#fbe0e1','#fffafa','You light up the room!','Joy,Star,Noel,Holly,Sparkle','gift,light,cookie,candle,star','holiday holidays presents gifts lights christmas hanukkah kwanzaa'),
 T('hearts','Seasons and holidays','Hearts','💌','❤️ 💗 🌹 🧁','#d1406b','#fde1ea','#fffafc','Heart-y high five!','Rosie,Valentina,Cupid,Sweetie,Pinky','heart,card,cupcake,flower,balloon','valentine valentines hearts love friendship'),
 T('party','Seasons and holidays','Birthday party','🎂','🎈 🎉 🎁 🧁','#7b3fb3','#ece0f8','#fdfaff','Party-perfect work!','Confetti,Sprinkles,Party,Candle,Cake','cupcake,balloon,present,candle,party hat','birthday party parties cake cupcakes balloons celebrate')
];

/* names and things the swap looks for (in worksheets you type or paste) */
const NAME_POOL='Sam,Max,Mia,Ben,Tom,Ana,Anna,Leo,Zoe,Jack,Emma,Lily,Liam,Noah,Ava,Mike,Sara,Sarah,Jill,Kim,Pat,Tim,Dan,Jen,Amy,Bob,Joe,Ann,Kate,Lucy,Maria,Jose,Ella,Eli,Ryan,Jake,Nina,Ali,Omar,Jay,Ted,Meg,Nick,Rosa,Luis,Carlos,Sofia,Grace,Owen,Lisa,Mark,Paul,John,Jane,Mary,Sue,Ron,Ken,Jim,Kai'.split(',');
const THING_POOL=['apple','ball','cookie','pencil','crayon','block','car','toy','sticker','book','marble','cupcake','balloon','candy/candies','cherry/cherries','orange','banana','grape','button','shell','flower','star','cup','hat','sock','shoe','bead','coin','egg','fish/fish','dog','cat','bird','frog','duck','bug','leaf/leaves','box/boxes','peach/peaches','strawberry/strawberries','muffin','donut','pizza','sandwich/sandwiches','truck','bus/buses','kite','bear','fork','spoon'].map(x=>{const[a,b]=x.split('/');return[a,b||a+'s']});
const DEF_HERO='Sam',DEF_THING=['apple','apples'];
const plural=t=>t[1]||(/(s|x|ch|sh)$/.test(t[0])?t[0]+'es':/[^aeiou]y$/.test(t[0])?t[0].slice(0,-1)+'ies':t[0]+'s');
const reEsc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const capLike=(src,w)=>/^[A-Z]/.test(src)?w.charAt(0).toUpperCase()+w.slice(1):w;

const all=()=>[...THEMES,...(S.themes||[])];
const byId=id=>all().find(t=>t.id===id)||null;
function fromInterests(txt){txt=' '+String(txt||'').toLowerCase()+' ';let best=null,sc=0;
 all().forEach(t=>{let n=0;String(t.keys||'').split(/\s+/).filter(Boolean).forEach(k=>{if(txt.includes(' '+k+' ')||txt.includes(' '+k+',')||txt.includes(' '+k+'.'))n++});if(n>sc){sc=n;best=t}});return best}
function profTheme(p){if(!p)return null;if(p.theme&&p.theme!=='auto')return byId(p.theme);if(p.theme==='auto'||p.theme===undefined)return fromInterests(p.interests);return null}

/* ---------- the swap ---------- */
const NAME_RE=new RegExp('\\b('+NAME_POOL.map(reEsc).join('|')+')\\b','g');
const forms=[];THING_POOL.forEach((t,i)=>{forms.push([t[1],i,1]);if(t[1]!==t[0])forms.push([t[0],i,0])});forms.sort((a,b)=>b[0].length-a[0].length);
const THING_RE=new RegExp('\\b(?:(a|an|A|An)\\s+)?('+forms.map(f=>reEsc(f[0])).join('|')+')\\b','gi');
function plan(doc,th,stu){const txt=[doc.title,doc.directions,doc.items,doc.wordBank].join('\n').replace(/img:\S+/g,'');const skip=new Set(((doc.theme||{}).skip)||[]);
 const names=new Map(),things=new Map();let ni=0,ti=0;
 const seenN=new Set(),seenT=new Set();(txt.match(NAME_RE)||[]).forEach(n=>{if(seenN.has(n))return;seenN.add(n);const to=ni===0&&stu?stu:th.names[(ni+(stu?-1:0)+th.names.length)%th.names.length];ni++;if(!skip.has(n))names.set(n,to)});
 let m;THING_RE.lastIndex=0;while((m=THING_RE.exec(txt))){const f=forms.find(x=>x[0].toLowerCase()===m[2].toLowerCase());if(!f)continue;const base=THING_POOL[f[1]][0];if(seenT.has(base))continue;seenT.add(base);const to=th.things[ti%th.things.length];ti++;if(!skip.has(base))things.set(base,to)}
 return{names,things}}
function swapText(s,P,th,stu){if(!s)return s;
 return String(s).split(/(img:\S+)/).map(part=>{if(part.startsWith('img:'))return part;
  part=part.replace(NAME_RE,n=>P.names.get(n)||n);
  part=part.replace(THING_RE,(all,art,w)=>{const f=forms.find(x=>x[0].toLowerCase()===w.toLowerCase());if(!f)return all;const to=P.things.get(THING_POOL[f[1]][0]);if(!to)return all;
   const word=capLike(w,f[2]?plural(to):to[0]);if(!art)return word;const an=/^[aeiou]/i.test(word);return capLike(art,an?'an':'a')+' '+word});
  return part}).join('')}
function tokens(s,th,stu){if(!s)return s;const hero=stu||(th?th.names[0]:DEF_HERO),thing=th?th.things[0]:DEF_THING;
 return String(s).replace(/\{hero\}/gi,hero).replace(/\{things\}/gi,plural(thing)).replace(/\{thing\}/gi,thing[0])}
function themedDoc(doc,th,stu,swap){const P=th&&swap?plan(doc,th,stu):null;const f=s=>{s=tokens(s,th,stu);return P?swapText(s,P,th,stu):s};
 return{...doc,title:f(doc.title),directions:f(doc.directions),items:f(doc.items),wordBank:f(doc.wordBank)}}

/* ---------- drawing a themed page ---------- */
const _renderWork=renderWork;
renderWork=function(doc,opts,label){
 opts=opts||{};const t=doc.theme||{};const id=opts.__th!==undefined?opts.__th:t.id;const th=id?byId(id):null;const stu=opts.__stu||'';
 const html=_renderWork(themedDoc(doc,th,stu,t.swap!==false),opts,label||'');
 if(!th||(t.colors===false&&t.hero===false))return html;
 const box=document.createElement('div');box.innerHTML=html;
 box.querySelectorAll('.page').forEach((pg,i,arr)=>{
  if(t.colors!==false){pg.classList.add('th-on');pg.style.setProperty('--th',th.acc);pg.style.setProperty('--ths',th.soft);pg.style.setProperty('--nc',th.acc);if(/\bov-none\b/.test(pg.className))pg.style.background=th.paper;
   ['tl','tr','bl','br'].forEach((c,k)=>{const d=th.deco[k%th.deco.length];if(d)pg.insertAdjacentHTML('beforeend',`<span class="th-c th-${c}" aria-hidden="true">${iconHTML(d)}</span>`)})}
  if(t.hero!==false&&th.hero)pg.insertAdjacentHTML('beforeend',`<div class="th-hero">${th.cheer?`<span class="th-bub">${esc(i===arr.length-1?th.cheer:th.cheer)}</span>`:''}<span class="th-ch">${iconHTML(th.hero)}</span></div>`)});
 return box.innerHTML};

const css=document.createElement('style');css.textContent=`
.page.th-on{position:relative;border:.09in solid var(--th);border-radius:20px}
.page.th-on .w-head h1{color:var(--th)}
.page.th-on .w-bank{border-color:var(--th);background:var(--ths)}
.page.th-on .item.boxed{border-color:var(--th)}
.page.th-on .m-point .ch{border-color:var(--th)}
.page.th-on .w-name span,.page.th-on .nm-line{border-color:var(--th)}
.th-c{position:absolute;font-size:.32in;line-height:1;opacity:.9}.th-c img{width:.36in;height:.36in;object-fit:contain}
.th-tl{top:.06in;left:.08in}.th-tr{top:.06in;right:.08in}.th-bl{bottom:.06in;left:.08in}.th-br{bottom:.06in;right:.08in}
.th-hero{display:flex;justify-content:flex-end;align-items:flex-end;gap:.4em;margin-top:.6em;break-inside:avoid}
.th-ch{font-size:.75in;line-height:1}.th-ch img{width:.85in;height:.85in;object-fit:contain}
.th-bub{background:var(--ths,#f3f3f3);border:2px solid var(--th,#666);border-radius:16px;padding:.3em .7em;font-weight:700;position:relative;margin-bottom:.5em}
.th-bub::after{content:"";position:absolute;right:-9px;bottom:8px;border:8px solid transparent;border-left-color:var(--th,#666)}
#thFld .chk{margin:.2em 0}.th-sw{display:flex;flex-wrap:wrap;gap:.3em;margin-top:.3em}
.th-sw button{font-size:.8em;padding:.15em .55em;border-radius:20px}.th-sw button.off{text-decoration:line-through;opacity:.55}
.th-grid{display:grid;grid-template-columns:1fr 1fr;gap:.2em .8em}.th-grid .fld{margin:.3em 0}
.lv-grp{border:1px solid #ddd;border-radius:10px;padding:.4em .6em;margin:.4em 0}.lv-grp>b{display:block;font-size:.85em;margin-bottom:.2em}
.lv-grp .seg button{font-size:.8em}.lv-tag{font-size:.7em;background:#fff3c4;border-radius:10px;padding:.05em .45em;margin-left:.3em}
@media print{.th-c,.th-hero{print-color-adjust:exact;-webkit-print-color-adjust:exact}.page.th-on{print-color-adjust:exact;-webkit-print-color-adjust:exact}}
`;document.head.appendChild(css);

/* ---------- theme panel on the Adapt tab ---------- */
function themeOptions(sel,extra=''){const groups={};all().forEach(t=>{const g=S.themes&&S.themes.includes(t)?'My themes':t.group;(groups[g]=groups[g]||[]).push(t)});
 return extra+`<option value="">No theme</option>`+Object.entries(groups).map(([g,ts])=>`<optgroup label="${esc(g)}">${ts.map(t=>`<option value="${t.id}" ${t.id===sel?'selected':''}>${esc((/^(https?:|data:)/.test(t.hero)?'':t.hero+' ')+t.name)}</option>`).join('')}</optgroup>`).join('')}
function drawThemeUI(){
 let f=$('#thFld');if(!f){const anchor=$('#aProfile')&&$('#aProfile').closest('.fld');if(!anchor)return;anchor.insertAdjacentHTML('afterend',`<div class="fld" id="thFld"><label>🎨 Theme <small>colors, a character, and theme names and words</small></label><div class="row"><select id="thSel"></select><button class="sm" id="thMake">✏️ Make my own</button></div><div id="thOpts"></div></div>`);f=$('#thFld');
  $('#thSel').onchange=e=>{S.curA.theme={...(S.curA.theme||{}),id:e.target.value};save();renderA();drawThemeUI()};
  $('#thMake').onclick=()=>themeEditor(null);
  let tm;['aTitle','aDirs','aItems','aBank'].forEach(id=>$('#'+id)&&$('#'+id).addEventListener('input',()=>{clearTimeout(tm);tm=setTimeout(drawSwaps,400)}))}
 const t=S.curA.theme||{};$('#thSel').innerHTML=themeOptions(t.id||'');const th=byId(t.id);
 $('#thOpts').innerHTML=th?`<div class="hint" style="margin:.3em 0">${esc(th.cheer||'')}</div>
  <label class="chk"><input type="checkbox" data-tho="colors" ${t.colors!==false?'checked':''}> Colors, border and corner pictures</label>
  <label class="chk"><input type="checkbox" data-tho="hero" ${t.hero!==false?'checked':''}> Character with a cheer</label>
  <label class="chk"><input type="checkbox" data-tho="swap" ${t.swap!==false?'checked':''}> Swap names and words to fit the theme</label>
  <div id="thSw"></div>${(S.themes||[]).find(x=>x.id===th.id)?`<button class="sm" id="thEdit" style="margin-top:.3em">✏️ Edit “${esc(th.name)}”</button>`:''}`
  :`<div class="hint">Pick a theme to dress up the page. In items, <code>{hero}</code> and <code>{things}</code> become the theme’s character name and objects.</div>`;
 $$('[data-tho]').forEach(c=>c.onchange=()=>{S.curA.theme={...(S.curA.theme||{}),[c.dataset.tho]:c.checked};save();renderA();drawSwaps()});
 const ed=$('#thEdit');if(ed)ed.onclick=()=>themeEditor(th.id);
 drawSwaps()}
function drawSwaps(){const el=$('#thSw');if(!el)return;const t=S.curA.theme||{};const th=byId(t.id);if(!th||t.swap===false){el.innerHTML='';return}
 const P=plan({...S.curA,theme:{...t,skip:[]}},th,'');const skip=new Set(t.skip||[]);const rows=[...P.names].map(([a,b])=>[a,a,b]).concat([...P.things].map(([a,b])=>[a,a,b[0]]));
 if(!rows.length){el.innerHTML='<div class="hint">No names or objects to swap yet. Use words like Sam, apples or balls, or type {hero} and {things}.</div>';return}
 const P2=plan(S.curA,th,'');
 el.innerHTML=`<div class="hint" style="margin-top:.2em">Tap a swap to turn it off or on:</div><div class="th-sw">${rows.map(([k,a])=>{const on=!skip.has(k);const to=on?(P2.names.get(a)||(P2.things.get(a)||[])[0]):'';return `<button type="button" class="${on?'':'off'}" data-sk="${esc(k)}">${esc(a)}${on?' → '+esc(to):''}</button>`}).join('')}</div>`;
 el.onclick=e=>{const b=e.target.closest('[data-sk]');if(!b)return;const k=b.dataset.sk;const s=new Set(S.curA.theme.skip||[]);s.has(k)?s.delete(k):s.add(k);S.curA.theme={...S.curA.theme,skip:[...s]};save();renderA();drawSwaps()}}

/* ---------- make my own theme ---------- */
function themeEditor(id){
 S.themes=S.themes||[];let t=id?S.themes.find(x=>x.id===id):null;const isNew=!t;
 t=t?clone(t):{id:'my-'+uid(),group:'My themes',name:'',hero:'🌟',deco:['⭐','✨','🌈','💫'],acc:'#5b7fd6',soft:'#e3ebfb',paper:'#fbfcff',cheer:'You did it!',names:['Star','Sunny','Sky'],things:[['star','stars']],keys:''};
 const b=modal(`<h2>${isNew?'✏️ Make my own theme':'✏️ Edit theme'}</h2>
  <div class="th-grid">
   <div class="fld"><label>Theme name</label><input type="text" id="tN" value="${esc(t.name)}" placeholder="e.g. Trains and Thomas’s favorite colors"></div>
   <div class="fld"><label>Character <small>emoji or picture link</small></label><div class="row"><span id="tHp" style="font-size:1.6em">${iconHTML(t.hero)}</span><input type="text" id="tH" value="${/^data:/.test(t.hero)?'':esc(t.hero)}"><label class="btn sm">📷<input type="file" accept="image/*" id="tHf" hidden></label></div></div>
   <div class="fld" style="grid-column:1/-1"><label>Cheer <small>what the character says</small></label><input type="text" id="tC" value="${esc(t.cheer)}"></div>
   <div class="fld"><label>Corner pictures <small>up to 4 emoji, with spaces</small></label><input type="text" id="tD" value="${esc(t.deco.join(' '))}"></div>
   <div class="fld"><label>Colors</label><div class="row"><label class="hint">Main <input type="color" id="tA" value="${t.acc}"></label><label class="hint">Light <input type="color" id="tS" value="${t.soft}"></label><label class="hint">Paper <input type="color" id="tP" value="${t.paper}"></label></div></div>
   <div class="fld" style="grid-column:1/-1"><label>Names <small>commas · they replace names like Sam or Mia</small></label><input type="text" id="tNm" value="${esc(t.names.join(', '))}"></div>
   <div class="fld" style="grid-column:1/-1"><label>Things <small>commas · they replace objects like apples or balls · odd plurals: mouse/mice</small></label><input type="text" id="tTh" value="${esc(t.things.map(x=>x[1]&&x[1]!==x[0]+'s'?x[0]+'/'+x[1]:x[0]).join(', '))}"></div>
   <div class="fld" style="grid-column:1/-1"><label>Interest words <small>students whose interests mention these get this theme</small></label><input type="text" id="tK" value="${esc(t.keys||'')}" placeholder="trains, thomas, railroad"></div>
  </div>
  <div class="row" style="margin-top:.8em"><button class="pri" id="tSave">💾 Save theme</button>${isNew?'':'<button id="tDel">🗑️ Delete</button>'}</div>`);
 $('#tH',b).oninput=e=>{t.hero=e.target.value.trim();$('#tHp',b).innerHTML=iconHTML(t.hero)};
 $('#tHf',b).onchange=e=>{const f=e.target.files[0];if(f)fileToIcon(f,u=>{t.hero=u;$('#tHp',b).innerHTML=iconHTML(u);$('#tH',b).value=''})};
 $('#tSave',b).onclick=()=>{t.name=$('#tN',b).value.trim()||'My theme';t.cheer=$('#tC',b).value.trim();t.deco=$('#tD',b).value.trim().split(/\s+/).filter(Boolean).slice(0,4);
  t.acc=$('#tA',b).value;t.soft=$('#tS',b).value;t.paper=$('#tP',b).value;
  t.names=$('#tNm',b).value.split(',').map(x=>x.trim()).filter(Boolean);if(!t.names.length)t.names=['Star'];
  t.things=$('#tTh',b).value.split(',').map(x=>x.trim()).filter(Boolean).map(x=>{const[a,p]=x.split('/').map(y=>y.trim());return[a,p||plural([a])]});if(!t.things.length)t.things=[['star','stars']];
  t.keys=$('#tK',b).value.toLowerCase().replace(/,/g,' ');
  const i=S.themes.findIndex(x=>x.id===t.id);if(i>=0)S.themes[i]=t;else S.themes.push(t);
  S.curA.theme={...(S.curA.theme||{}),id:t.id};save();closeModal();drawThemeUI();renderA();toast('Theme saved ✓')};
 const d=$('#tDel',b);if(d)d.onclick=()=>{if(!confirm(`Delete the “${t.name}” theme?`))return;S.themes=S.themes.filter(x=>x.id!==t.id);if((S.curA.theme||{}).id===t.id)S.curA.theme.id='';save();closeModal();drawThemeUI();renderA()}}

/* ---------- profiles: first name, interests, theme ---------- */
const _drawProfiles=drawProfiles;
drawProfiles=function(){_drawProfiles.apply(this,arguments);const p=S.profiles.find(x=>x.id===curP);const n=$('#pNotes');if(!p||!n)return;
 const auto=fromInterests(p.interests);
 n.closest('.fld').insertAdjacentHTML('afterend',`<div class="row"><div class="fld" style="flex:1"><label>First name <small>for story problems (optional)</small></label><input type="text" id="pFirst" value="${esc(p.first||'')}"></div>
  <div class="fld" style="flex:2"><label>Interests <small>e.g. trains, dinosaurs, Minecraft</small></label><input type="text" id="pInt" value="${esc(p.interests||'')}"></div></div>
  <div class="fld"><label>🎨 Theme for this student</label><select id="pTheme">${themeOptions(p.theme===undefined?'auto':p.theme,`<option value="auto" ${p.theme===undefined||p.theme==='auto'?'selected':''}>✨ Pick from interests${auto?` (now: ${esc(auto.name)})`:''}</option>`)}</select><div class="hint">Used by 🖨️ Print versions when “each student’s theme” is on.</div></div>`);
 $('#pFirst').oninput=e=>{p.first=e.target.value.trim();save()};
 $('#pInt').oninput=e=>{p.interests=e.target.value;save();const a=fromInterests(p.interests);const o=$('#pTheme option[value=auto]');if(o)o.textContent='✨ Pick from interests'+(a?` (now: ${a.name})`:'')};
 $('#pTheme').onchange=e=>{p.theme=e.target.value;save()}};

/* ---------- print versions: each student's theme ---------- */
function versions(){
 const b=modal(`<h2>🖨️ Print versions</h2><p class="hint">Prints this work once for each profile you pick, labeled in the corner.</p>
  <label class="chk"><input type="checkbox" value="__cur" checked> Current settings (no label)</label>
  ${S.profiles.map(p=>{const th=profTheme(p);return `<label class="chk"><input type="checkbox" value="${p.id}"> ${esc(p.name)} ${p.label?`<span class="badge">${esc(p.label)}</span>`:''}${(p.levels||{})[S.curA.domain]?` <span class="badge">🎯 Level ${p.levels[S.curA.domain]}</span>`:''}${th?` <span class="badge">${/^(https?:|data:)/.test(th.hero)?'':th.hero} ${esc(th.name)}</span>`:''}</label>`}).join('')||'<p class="hint">No profiles yet — make some in 👤 Profiles.</p>'}
  <label class="chk" style="margin-top:.8em"><input type="checkbox" id="vTh" ${S.profiles.some(p=>profTheme(p))?'checked':''}> 🎨 Use each student’s theme and first name</label>
  <label class="chk"><input type="checkbox" id="vKey" ${S.vKey?'checked':''}> 🔑 Add an answer key for each version</label>
  <div class="fld"><label>Label in the corner</label><select id="vMark"><option value="name" ${S.vMark!=='symbol'&&S.vMark!=='none'?'selected':''}>Profile name or initials</option><option value="symbol" ${S.vMark==='symbol'?'selected':''}>Small symbol (students can’t tell the level)</option><option value="none" ${S.vMark==='none'?'selected':''}>None</option></select></div>
  <div class="row" style="margin-top:1em"><button class="pri" id="vGo">🖨️ Print selected</button></div>`);
 $('#vGo',b).onclick=()=>{const per=$('#vTh',b).checked,key=$('#vKey',b).checked,mk=$('#vMark',b).value;S.vKey=key;S.vMark=mk;save();const SYM=['●','▲','■','◆','★','♥','✚','☾','☀','♣','✿','⬟'];let si=0;const both=(o,lab)=>{const L=mk==='none'?'':mk==='symbol'?SYM[si++%SYM.length]:lab;return renderWork(S.curA,o,L)+(key?renderWork(S.curA,{...o,__key:true},L):'')};const html=$$('input:checked',b).filter(i=>i.value&&i.id!=='vTh'&&i.id!=='vKey').map(i=>{if(i.value==='__cur')return both(S.curA.opts,'');
  const p=S.profiles.find(x=>x.id===i.value);const l=(p.levels||{})[S.curA.domain];const o=optsFor(S.curA,p);if(per){const th=profTheme(p);if(th)o.__th=th.id;if(p.first)o.__stu=p.first}
  return both(o,(p.label||p.name)+(l?` · ${S.curA.domain}${l}`:''))}).join('');closeModal();if(html)doPrint(html)}}
if($('#aVersions'))$('#aVersions').onclick=versions;

/* ---------- what the levels do ---------- */
const LV_DEF={};Object.entries(ABLLS_MENU).forEach(([d,v])=>LV_DEF[d]=clone(v[2]));
const LV_NAMES_DEF=clone(LEVELS);
function applyLevels(){const m=S.levelMap||{};Object.keys(ABLLS_MENU).forEach(d=>{ABLLS_MENU[d][2]=clone(LV_DEF[d]);Object.entries(m[d]||{}).forEach(([l,ids])=>{ABLLS_MENU[d][2][+l-1]=ids.filter(id=>CARDS[id])})});
 LEVELS.forEach((x,i)=>{const n=(S.levelNames||[])[i];x[1]=n&&n.name||LV_NAMES_DEF[i][1];x[2]=n&&n.about||LV_NAMES_DEF[i][2]})}
applyLevels();
const GRP_NAMES={size:'Print size',perPage:'Items per page',maxChoices:'Choices shown',answerCue:'Answer cue',sortColor:'Sorting colors',response:'Answer by',space:'Answer space',wordBank:'Word bank',numSupport:'Number supports',autoHL:'Highlight key words',dirIcons:'Picture directions',spacing:'Spacing',boxes:'Boxes',checks:'Done boxes',breakCard:'Break reminders'};
const GROUPS=(()=>{const g={};Object.entries(CARDS).forEach(([id,c])=>{const k=Object.keys(c[2])[0];(g[k]=g[k]||[]).push(id)});return g})();
function levelsEditor(){
 let dom=S.curA.domain&&ABLLS_MENU[S.curA.domain]?S.curA.domain:Object.keys(ABLLS_MENU)[0],lvl=1;
 const b=modal('');const changed=(d,l)=>!!((S.levelMap||{})[d]||{})[l];
 const draw=()=>{const ids=new Set(ABLLS_MENU[dom][2][lvl-1]);
  b.innerHTML=`<h2>⚙️ What the levels do</h2><p class="hint" style="margin-top:0">Pick a skill area and a level, then choose what that level changes on the page. Profiles with that level, and the 🎯 Adapt menu, use your choices.</p>
  <div class="fld"><label>Skill area</label><div class="seg" id="lD">${Object.entries(ABLLS_MENU).map(([k,v])=>`<button data-v="${k}" class="${k===dom?'on':''}">${k} · ${v[0]}${[1,2,3].some(l=>changed(k,l))?' ✎':''}</button>`).join('')}</div></div>
  <div class="fld"><label>Level</label><div class="seg" id="lL">${LEVELS.map(([n,t])=>`<button data-v="${n}" class="${+n===lvl?'on':''}">${n} · ${esc(t)}${changed(dom,+n)?' ✎':''}</button>`).join('')}</div></div>
  <div class="row"><div class="fld" style="flex:1"><label>Level ${lvl} name</label><input type="text" id="lNm" value="${esc(LEVELS[lvl-1][1])}"></div><div class="fld" style="flex:2"><label>What it means</label><input type="text" id="lAb" value="${esc(LEVELS[lvl-1][2])}"></div></div>
  <h3 style="margin:.5em 0 .2em">${esc(ABLLS_MENU[dom][0])}, Level ${lvl} ${changed(dom,lvl)?'<span class="lv-tag">changed by you</span>':''}</h3>
  <div id="lG">${Object.entries(GROUPS).map(([k,list])=>{const on=list.find(id=>ids.has(id));
   return list.length>1?`<div class="lv-grp"><b>${esc(GRP_NAMES[k]||k)}</b><div class="seg" data-g="${k}"><button data-id="" class="${on?'':'on'}">Leave as is</button>${list.map(id=>`<button data-id="${id}" class="${ids.has(id)?'on':''}" title="${esc(CARDS[id][1]||'')}">${esc(CARDS[id][0])}</button>`).join('')}</div></div>`
   :`<label class="chk"><input type="checkbox" data-one="${list[0]}" ${on?'checked':''}> ${esc(CARDS[list[0]][0])}${CARDS[list[0]][1]?` <span class="hint">${esc(CARDS[list[0]][1])}</span>`:''}</label>`}).join('')}</div>
  <div class="row" style="margin-top:.8em"><button class="pri" id="lDone">✅ Done</button><button id="lReset">↺ Put this level back</button><button id="lResetAll">↺ Put all levels back</button></div>`;
  const store=ids2=>{S.levelMap=S.levelMap||{};S.levelMap[dom]=S.levelMap[dom]||{};S.levelMap[dom][lvl]=[...ids2];applyLevels();save()};
  $('#lD',b).onclick=e=>{const x=e.target.closest('button');if(x){dom=x.dataset.v;draw()}};
  $('#lL',b).onclick=e=>{const x=e.target.closest('button');if(x){lvl=+x.dataset.v;draw()}};
  $('#lG',b).onclick=e=>{const x=e.target.closest('[data-id]');if(!x)return;const g=x.closest('[data-g]').dataset.g;const s=new Set(ABLLS_MENU[dom][2][lvl-1]);GROUPS[g].forEach(id=>s.delete(id));if(x.dataset.id)s.add(x.dataset.id);store(s);draw()};
  $('#lG',b).onchange=e=>{const id=e.target.dataset.one;if(!id)return;const s=new Set(ABLLS_MENU[dom][2][lvl-1]);e.target.checked?s.add(id):s.delete(id);store(s);draw()};
  const nm=()=>{S.levelNames=S.levelNames||[];S.levelNames[lvl-1]={name:$('#lNm',b).value.trim(),about:$('#lAb',b).value.trim()};applyLevels();save()};
  $('#lNm',b).onchange=()=>{nm();draw()};$('#lAb',b).onchange=nm;
  $('#lReset',b).onclick=()=>{if(S.levelMap&&S.levelMap[dom])delete S.levelMap[dom][lvl];applyLevels();save();draw()};
  $('#lResetAll',b).onclick=()=>{if(!confirm('Put every level back the way Adapt Studio came?'))return;S.levelMap={};S.levelNames=[];applyLevels();save();draw()};
  $('#lDone',b).onclick=()=>{closeModal();const p=S.profiles.find(x=>x.id===S.curA.profileId);if(p&&S.curA.domain&&(p.levels||{})[S.curA.domain]){S.curA.opts=optsFor(S.curA,p);fillAdapt();toast('Levels updated, and this work re-adapted ✓')}else toast('Levels updated ✓')}};
 draw()}
window.adaptLevelsEditor=levelsEditor;
const menuBtn=$('#aMenu');if(menuBtn&&!$('#aLevels'))menuBtn.insertAdjacentHTML('afterend','<button id="aLevels" class="sm" title="Choose what each level changes">⚙️ Levels</button>');
if($('#aLevels'))$('#aLevels').onclick=levelsEditor;
const sg=$('#tab-settings .sgrid');if(sg&&!$('#lvCard'))sg.insertAdjacentHTML('afterbegin',`<div class="card" id="lvCard"><h2>🎯 Levels and 🎨 themes</h2><p class="hint" style="margin-top:0">Choose what Level 1, 2 and 3 change for each skill area, rename the levels, or make your own worksheet theme.</p><div class="row"><button class="pri" id="lvOpen">⚙️ What the levels do</button><button id="thOpen">🎨 Make my own theme</button></div><div id="myThemes" class="hint" style="margin-top:.5em"></div></div>`);
const drawMine=()=>{const el=$('#myThemes');if(el)el.innerHTML=(S.themes||[]).length?'Your themes: '+S.themes.map(t=>`<button class="sm" data-myth="${t.id}">${/^(https?:|data:)/.test(t.hero)?'':t.hero} ${esc(t.name)}</button>`).join(' '):''};
if($('#lvOpen')){$('#lvOpen').onclick=levelsEditor;$('#thOpen').onclick=()=>themeEditor(null);$('#lvCard').addEventListener('click',e=>{const x=e.target.closest('[data-myth]');if(x)themeEditor(x.dataset.myth)});drawMine()}

/* ---------- Visuals Album in Adapt Studio's picture picker ---------- */
(function(){const sc=document.createElement('script');sc.src='../shared/album.js';sc.onload=()=>{};document.head.appendChild(sc);
 if(typeof fileToIcon==='function'){const _fti=fileToIcon;fileToIcon=function(file,cb){try{if(window.TDAlbum&&file instanceof Blob)TDAlbum.add(file,{from:'Adapt Studio'}).catch(()=>{})}catch(e){}return _fti.apply(this,arguments)}}
 if(typeof openPicker==='function'){const _op=openPicker;openPicker=function(cur,cb){_op.apply(this,arguments);const b=$('#mBody');const h=[...b.querySelectorAll('h4')].find(x=>/icon bank/i.test(x.textContent));if(!h)return;
  h.insertAdjacentHTML('beforebegin','<h4>📁 My album</h4><div id="pkAlbum"><p class="hint">Loading…</p></div>');
  const go=()=>{if(window.TDAlbum)TDAlbum.mount($('#pkAlbum'),pic=>{closeModal();cb(pic)});else $('#pkAlbum').innerHTML='<p class="hint">The album didn’t load.</p>'};
  if(window.TDAlbum)go();else sc.addEventListener('load',go)}}
})();
/* Show on screen gets the theme's names and words too */
if(typeof openScreen==='function'){const _os=openScreen;openScreen=function(doc){const t=(doc&&doc.theme)||{};return _os(doc&&doc.type==='adapt'?themedDoc(doc,byId(t.id),'',t.swap!==false):doc)}}
/* keep the theme panel in step when the work changes (New, Copy, open from Library) */
const _fillAdapt=fillAdapt;fillAdapt=function(){_fillAdapt.apply(this,arguments);drawThemeUI()};
const _closeModal=closeModal;closeModal=function(){_closeModal.apply(this,arguments);drawMine()};
drawThemeUI();renderA();
})();
