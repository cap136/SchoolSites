/* Connect to ____ (#connect): ages, how people know each other, kinds of connection, what makes it play,
   and Play match, the activity that shows what people have in common.
   The words below are the starting content. Renaming on the page wins over them and shows everywhere.
   Play match answers stay on the device. They only leave it inside a link someone chooses to send. */

/* age groups, for both blanks. ways/say = when you're connecting to someone this age. me = when you are this age */
const AGE=[
 {id:"child",name:"a child",yrs:"5 to 12",ways:["Play what they're already playing.","Let them be the expert. Ask them to teach you the rules.","Give them ten minutes where they pick and you follow."],say:["Can I play too?","Show me how you did that."],me:"Show them something you like, and ask what they like too."},
 {id:"teen",name:"a teen",yrs:"13 to 17",ways:["Do something side by side, like a game, music or cooking. Talking is often easier that way.","Ask what they're into, and listen without fixing or judging.","Give them a real say in what you do."],say:["What are you into right now?","Want to show me?"],me:"Share something you're into, even if you think they won't get it."},
 {id:"young",name:"a young adult",yrs:"18 to 29",ways:["Trade favorites, like a song, a show or a game.","Ask what they're working toward, and what they do to unwind.","Invite them to something low-key, and make it easy to say no."],say:["What do you do with a free day?","What did you love as a kid that you'd still do?"],me:"Ask for a story, and offer to show them something you're good at."},
 {id:"adult",name:"an adult",yrs:"30 to 64",ways:["Pick something short that's easy to fit in, like a walk or a quick game.","Ask who they are outside of work and taking care of people.","Bring back something they loved as a kid."],say:["What do you do that's just for you?","What did you do for fun when you were a kid?"],me:"Let yourself play without making it useful, and follow their idea sometimes."},
 {id:"older",name:"an older adult",yrs:"65 and up",ways:["Ask about the games, songs and recipes they grew up with.","Do things with them, not for them.","Ask them to teach you something, then teach them something back."],say:["What did you and your friends play growing up?","Would you show me how?"],me:"Tell them what you played, then ask to learn one of theirs."}
];
/* what each age is called once "I am" is picked (I am, then who). Any pair not here keeps its usual name */
const CALL=[
 ["child","child","a peer my age"],["child","teen","an older peer"],["child","young","a young grown-up"],["child","adult","a grown-up"],["child","older","an older grown-up"],
 ["teen","child","a younger kid"],["teen","teen","a peer my age"],
 ["young","young","a peer my age"],["young","adult","an older peer"],
 ["adult","young","a younger adult"],["adult","adult","a peer my age"],
 ["older","adult","a younger adult"],["older","older","a peer my age"]
].map(([m,t,name])=>({id:m+"-"+t,name}));
/* tips that fit better when a kid is the one connecting */
const KID=[
 {id:"child",ways:["Ask to join what they're playing.","Take turns picking the game.","Find one thing you both like."],say:["Can I play too?","Do you want to pick first?"]},
 {id:"teen",ways:["Ask them to teach you something they're good at.","Show them something you like.","If they're busy, it's okay. Try again another time."],say:["Can you show me how?","What did you like when you were my age?"]},
 {id:"grown",ways:["Ask them to teach you a game they played as a kid.","Show them your favorite game and teach them the rules.","Ask them to make something with you."],say:["What did you play when you were my age?","Will you play this with me?"]}
];
/* when both blanks are filled in */
const PAIR=[
 {id:"same",name:"You're close in age",note:"You may remember the same games, shows and songs, so start there. You can still be very different people."},
 {id:"lead",name:"You're the grown-up here",note:"You have more say than they do, so let them choose, and make it okay to say no."},
 {id:"down",name:"You're the older one",note:"You may have grown up with different games and shows. Ask about theirs before you tell them about yours."},
 {id:"up",name:"You're the younger one",note:"They were your age once. Ask what they played back then. You may find a match."}
];
/* optional: how you know them. bond = the kinds of connection that usually fit */
const WHO=[
 {id:"student",name:"a student",bond:["pal","ally"],ways:["Spend two minutes a day on something they care about, with no teaching in it.","Find one thing you have in common, and bring it up.","Join what they're already doing before you ask them to join you."],say:["I saw you working on that. How did you do it?","You know a lot about this. What should I learn first?"]},
 {id:"class",name:"my whole class",bond:["ally","pal"],ways:["Put answers on the wall so classmates can find their matches.","Pick one class goal everybody helps with.","Give the group a short bit of free play and watch who joins whom."],say:["Who else likes this? Look around.","What could we only do if we all did it together?"]},
 {id:"coworker",name:"a coworker",bond:["associate","ally"],ways:["Find one thing you both want for the same student, and start there.","Ask what would make their day easier, then do one small piece of it.","Trade one thing about yourself that has nothing to do with work."],say:["What are you hoping happens for this student?","What's something you like that nobody at work knows about?"]},
 {id:"team",name:"my team",bond:["ally","associate"],ways:["Say the shared goal out loud, and check that everyone means the same thing.","Ask each person what they like doing most, then split up the work that way.","Start a meeting with one Play match question."],say:["What do we all want here?","Which part of this would you pick if it were up to you?"]},
 {id:"family",name:"a student's family",bond:["ally","associate"],ways:["Share one good, specific thing about their child before anything else.","Ask what their child plays at home. Use it at school.","Ask how and when they like to hear from you."],say:["What does your child love doing at home?","What are you hoping for this year?"]},
 {id:"child",name:"my own child",bond:["companion","pal"],ways:["Set a regular time that's just for the two of you.","Play something you loved at their age.","Notice out loud what they enjoy, without turning it into a lesson."],say:["You pick. I'll follow you.","This was my favorite thing when I was little. Want to try it?"]},
 {id:"friend",name:"a friend",bond:["pal","companion"],ways:["Do something side by side. Talking is often easier that way.","Bring back something you used to do together.","Ask about the thing they mentioned last time."],say:["What have you been into lately?","Want to do that again?"]},
 {id:"partner",name:"my partner",bond:["companion","pal"],ways:["Plan one thing just for fun, with no errands attached.","Take turns picking, and try the other person's pick all the way.","Ask about something from before you met."],say:["What did you do all day when you were eight?","What have we not done in a long time?"]},
 {id:"new",name:"someone new",bond:["pal","associate"],ways:["Ask about what they like before what they do.","Look for one thing in common. One is enough to start.","Let it be a nice talk. It doesn't have to turn into a friendship."],say:["What do you do when nobody needs anything from you?","How did you get into that?"]},
 {id:"relative",name:"a family member",bond:["companion","pal"],ways:["Ask for a family story you haven't heard.","Learn a family game or recipe, or make up a new one.","Give them some time that's just the two of you."],say:["What was our family like when you were little?","What should we do every time we see each other?"]},
 {id:"teacher",name:"my teacher",bond:["ally"],ways:["Tell them one thing you like, so they can use it in class.","Ask what they liked when they were your age.","Tell them when something helped."],say:["Can I show you something I made?","What did you like to play when you were a kid?"]},
 {id:"self",name:"myself",bond:["companion"],ways:["List what you did as a kid when nobody told you what to do.","Pick one and do it badly, on purpose, for ten minutes.","Notice what makes you forget to check the time."],say:["What did I love before I worried about being good at it?","What would I do today if it didn't have to be useful?"]}
];
/* four kinds of connection, from the podcast episode, in our own words */
const BOND=[
 {id:"associate",name:"Associates",link:"You help each other get something done.",ex:"The front office, a substitute, the teacher you share supplies with.",grow:"Be easy to work with. Say what you need, and say thank you."},
 {id:"ally",name:"Allies",link:"You want the same outcome.",ex:"A student's team and family, or a class working on one goal.",grow:"Name the goal together, then check in on it."},
 {id:"pal",name:"Pals",link:"You like doing the same things.",ex:"Recess friends, lunch friends, the person who also loves puzzles.",grow:"Do the thing together. This is where Play match helps most."},
 {id:"companion",name:"Companions",link:"You care about each other, and the same things matter to you.",ex:"Family, close friends, the person you call on a hard day.",grow:"Show up, listen, and let them do the same for you."}
];
/* the seven properties of play. a/b = the two ends of the question, tip = what to do when people differ */
const PROP=[
 {id:"purpose",name:"Apparent purposelessness",mean:"You do it just to do it.",build:"Leave out the grade, the prize and the finished product.",check:"We did it for its own sake.",a:"Doing it just because",b:"Having something to show at the end",tip:"Make something silly that still counts as finished."},
 {id:"choice",name:"Voluntary",mean:"You want to, and you can stop.",build:"Offer two or three choices, and make \"no thanks\" a real answer.",check:"Everyone wanted to, and anyone could stop.",a:"Picking it myself",b:"Being invited by someone",tip:"One person invites, the other picks from two choices."},
 {id:"time",name:"Freedom from time",mean:"You lose track of time.",build:"Put the clock away. If you need an end time, have one person watch it.",check:"We lost track of time.",a:"Playing until we feel done",b:"Knowing when it will end",tip:"Set one quiet timer, then forget about it."},
 {id:"aware",name:"Diminished consciousness of self",mean:"You stop thinking about how you look.",build:"Skip the audience. Let the grown-up be silly first.",check:"We stopped worrying about how we looked.",a:"Jumping in and being silly",b:"Watching first, then joining",tip:"Start side by side, with nobody watching."},
 {id:"pull",name:"Inherent attraction",mean:"It's fun all by itself.",build:"Start with something people already like, not something they should like.",check:"It was fun without a reward.",a:"Trying something new",b:"Going back to an old favorite",tip:"Take an old favorite and change one thing."},
 {id:"improv",name:"Improvisational potential",mean:"It can change as you go.",build:"Use loose rules and open-ended stuff, and say yes to odd ideas.",check:"We changed it or made something up.",a:"Making it up as we go",b:"Knowing the rules first",tip:"Learn the rules, play once, then each add a rule."},
 {id:"again",name:"Continuation desire",mean:"You want to keep going or do it again.",build:"Stop while it's still fun, and leave it where you can come back to it.",check:"We wanted to keep going or do it again.",a:"One more round",b:"Stopping while it's still fun",tip:"Agree on \"one more\" before you start."}
];
/* play areas and what's in them. Add new things at the END of a list so saved answers still line up */
const PLAY=[
 {id:"build",name:"Building and making",color:"#f9a3af",items:["Blocks or LEGO","Forts","Model kits, trains or cars","Taking things apart","Sand, mud or snow building","Cooking or baking"],quick:"Build one thing together from whatever is on the table.",long:"Make a fort, a ramp or a recipe, and change the plan halfway through.",ask:"What's the best thing you ever built?"},
 {id:"pretend",name:"Pretend and stories",color:"#c9b8ea",items:["Dress-up","Dolls, figures or stuffed animals","Playing house, store or school","Making up stories","Puppets or putting on plays","Reading or being read to"],quick:"Tell a story one sentence at a time, taking turns.",long:"Make up a place together, with its own map, rules and people.",ask:"Who did you pretend to be?"},
 {id:"move",name:"Moving and being outside",color:"#8fd3bd",items:["Bikes, scooters or skates","Climbing","Tag or chase","Swimming or water play","Sports","Swinging, spinning or jumping"],quick:"Make up a short obstacle course, then swap.",long:"Go somewhere you can move, and let each person lead for a while.",ask:"Where did you go when you went outside to play?"},
 {id:"game",name:"Games and puzzles",color:"#a9c8ea",items:["Board games","Card games","Video games","Jigsaw puzzles","Riddles, word or number games","Making up rules for a game"],quick:"Play one round, then change one rule and play again.",long:"Leave out a puzzle or long game that anyone can add to.",ask:"What game would you still play right now?"},
 {id:"art",name:"Art and crafts",color:"#ffd37e",items:["Drawing or coloring","Painting","Clay or play dough","Sewing, yarn or beads","Paper crafts or scrapbooks","Photos or making videos"],quick:"Start a drawing, swap, and finish each other's.",long:"Work on separate projects at the same table.",ask:"What did you make that you were proud of?"},
 {id:"music",name:"Music and performing",color:"#dba9bd",items:["Singing","Dancing","Playing an instrument","Putting on shows","Telling jokes","Making beats or silly sounds"],quick:"Trade one song each and say why you picked it.",long:"Make a short show, dance or playlist together.",ask:"What song takes you straight back to being a kid?"},
 {id:"explore",name:"Collecting and exploring",color:"#a9cdd3",items:["Rocks, shells, bugs or leaves","Cards, stickers or little things","Animals or dinosaurs","Space, maps or far-off places","Science experiments","Wandering around and finding things"],quick:"Take a short walk and each bring back one interesting thing.",long:"Start a small collection you both add to.",ask:"What did you know everything about?"},
 {id:"care",name:"Caring and being together",color:"#f3c19b",items:["Taking care of a pet","Gardening or growing things","Helping a grown-up with real jobs","Clubs or secret groups","Sleepovers or just hanging out","Making gifts or surprises"],quick:"Make something small for a third person.",long:"Take care of one thing together, like a plant, a pet or a place.",ask:"Who did you play with most?"}
];
const POD={title:"The Four Kinds of Connections We Need",url:"https://podcasts.apple.com/us/podcast/the-four-kinds-of-connections-we-need/id1730985049?i=1000793834927"};

/* ---------- what this device remembers ---------- */
const CN0=()=>({me:"",them:"",rel:"",tab:"ideas",view:"cards",ppl:[{n:"",a:{},s:{}},{n:"",a:{},s:{}}],mode:"list",cur:0,step:0,chk:[]});
let CN=CN0();try{const v=JSON.parse(localStorage.getItem("thrivePlay"));if(v&&Array.isArray(v.ppl)&&v.ppl.length)CN=Object.assign(CN0(),v)}catch(e){}
const cnShut=()=>{if(CN.mode==="paper")CN.mode="list"};cnShut();window.addEventListener("hashchange",cnShut);   /* coming back never opens on the paper copy */
const cnSave=()=>lset("thrivePlay",JSON.stringify(CN));
let cnMsg="",cnShare=-1,cnClear=false;
const CNC=["#ffd37e","#8fd3bd","#c9b8ea","#f9a3af"];
const cnName=i=>(CN.ppl[i].n||"").trim()||"Person "+(i+1);
const cnPicks=p=>Object.values(p.a).filter(Boolean).length;
const cnDone=p=>cnPicks(p)>0;
const cnAnd=a=>a.length<3?a.join(" and "):a.slice(0,-1).join(", ")+" and "+a[a.length-1];

/* ---------- sending answers in a link ---------- */
function cnLink(i){const p=CN.ppl[i],d={n:cnName(i),s:{},a:{}};D.play.forEach(x=>{const r=x.items.map((_,j)=>p.a[x.code+"."+j]||0).join("");if(/[1-3]/.test(r))d.a[x.code]=r});
  D.prop.forEach(x=>{if(p.s[x.code])d.s[x.code]=p.s[x.code]});
  const b=btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(d)))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
  return location.origin+location.pathname+"#connect?p="+b}
function cnImport(){
  const m=/^#connect\?p=([\w-]+)/.exec(location.hash||"");if(!m)return;
  history.replaceState(null,"",location.pathname+location.search+"#connect");
  try{
    const d=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0))));
    const p={n:String(d.n||"").slice(0,30),a:{},s:{}};
    for(const x of PLAY){const r=String((d.a||{})[x.id]||"");[...r].slice(0,40).forEach((c,j)=>{if(/[1-3]/.test(c))p.a[x.id+"."+j]=+c})}
    for(const x of PROP){const v=(d.s||{})[x.id];if(/^[abe]$/.test(v||""))p.s[x.id]=v}
    if(!cnDone(p))throw 0;
    let i=CN.ppl.findIndex(q=>q.n.trim()&&q.n.trim().toLowerCase()===p.n.toLowerCase());
    if(i<0)i=CN.ppl.findIndex(q=>!cnDone(q)&&!q.n.trim());
    if(i<0&&CN.ppl.length<4)i=CN.ppl.push(p)-1;
    if(i<0)cnMsg="Four people is the most that fit. Take someone out, then open "+p.n+"'s link again.";
    else{CN.ppl[i]=p;cnMsg=p.n+"'s answers are here. Add yours to see what you share."}
    CN.mode="list";CN.tab="match";cnShare=-1;cnSave();
  }catch(e){CN.tab="match";cnMsg="That link didn't work. Ask them to copy it again."}
}

/* ---------- what people share ---------- */
function cnMatch(){
  const ix=CN.ppl.map((p,i)=>i).filter(i=>cnDone(CN.ppl[i])),sh=[],solo={};ix.forEach(i=>solo[i]=[]);
  D.play.forEach(x=>x.items.forEach((t,j)=>{
    const k=x.code+"."+j,v=i=>CN.ppl[i].a[k]||0,on=ix.filter(v);if(!on.length)return;
    if(on.length===1){solo[on[0]].push({x,j,now:!!(v(on[0])&2)});return}
    const now=on.filter(i=>v(i)&2),then=on.filter(i=>v(i)&1);
    sh.push({x,j,on,now,then,kind:now.length>1?"now":then.length>1?"then":"bridge"});
  }));
  const areas=D.play.map(x=>({x,n:sh.filter(s=>s.x===x).length,w:sh.filter(s=>s.x===x).reduce((a,s)=>a+s.on.length+(s.kind==="now"?1:0),0)})).filter(a=>a.n).sort((a,b)=>b.w-a.w);
  return {ix,sh,solo,areas};
}

/* ---------- slides: one idea at a time, grouped by color ----------
   Every slide is on the page, so printing, See all and Edit page show them together. */
const DK={},DKALL={};
/* the back of a slide. resources: a book or related read from the bank, a standard, or the podcast */
function cnRes(k){
  if(k==="pod")return `<a class="cn-r" href="${POD.url}" target="_blank" rel="noopener">Podcast: ${POD.title}</a>`;
  const x=BY[k];if(!x||x.gone)return "";
  if(k.startsWith("std-"))return `<a class="cn-r" href="#standard-${x.code}">Standard ${x.code}: more tools and phrases</a>`;
  if(k.startsWith("book-"))return [[x.training,"training slides"],[x.web,"website"],[x.pod,"podcast"]].filter(u=>link(u[0])).slice(0,2).map(([u,n])=>`<a class="cn-r" href="${esc(link(u))}" target="_blank" rel="noopener">${esc(x.title)}: ${n}</a>`).join("");
  return `<span class="cn-r">Book: ${esc(x.title)}, ${esc(x.author)}</span>`;
}
const cnLab=y=>/^(def|fit|bond|prop|pair)/.test(y)?"Why it matters":"Why it works";
const cnHasWhy=x=>!!(BY["why-"+x.y]||(x.idea&&x.idea.why)||ciRes(x).length);
function cnWhy(x){const w=BY["why-"+x.y],r=(w?w.res.map(cnRes).join(""):"")+ciLinks(x);
  return `${w?F(w,"text","p"):x.idea&&x.idea.why?F(x.idea,"why","p"):""}${w?`<h5>Research</h5>${w.src.length?`<ul>${w.src.map(k=>`<li>${esc(SRC[k].found)} <a href="${SRC[k].url}" target="_blank" rel="noopener">${esc(SRC[k].by)}</a></li>`).join("")}</ul>`:`<p class="muted">No study listed for this one.${cnLab(x.y)==="Why it works"?" It's a practical tip.":""}</p>`}`:""}${r?`<h5>Resources</h5><div class="cn-rs">${r}</div>`:""}`}
/* the same ideas as plain lists, all on one page */
function cnText(id,sl,flow){
  const why=x=>cnHasWhy(x)?`<details class="cn-wd"><summary>${cnLab(x.y)}</summary><div>${cnWhy(x)}</div></details>`:"";
  if(flow)return `<div class="cn-text" data-pe="v.tx-${id}">${sl.map(x=>`<div class="cn-tb" data-pe="v.sl-${x.pe}">${x.k?`<h3>${esc(x.k)}</h3>`:""}${x.h}</div>`).join("")}</div>`;
  const of=x=>x.g==="p"?"p":x.k||x.g;
  const gs=[...new Set(sl.map(of))];
  return `<div class="cn-text" data-pe="v.tx-${id}">${gs.map(g=>{const a=sl.filter(x=>of(x)===g),one=a.length===1;return `<div class="cn-tg">${g==="p"?"":`<h3>${esc(g)}</h3>`}<ul${one?' class="one"':""}>${a.map(x=>`<li data-pe="v.sl-${x.pe}">${x.k&&x.k!==g?`<b class="cn-tk">${esc(x.k)}</b>`:""}${x.h}${why(x)}${ciRow(x)}</li>`).join("")}</ul></div>`}).join("")}</div>`;
}
function cnDeck(id,sl,flow){
  if(!flow){sl=ciSlides(id,sl);if(!sl.length)return ciBar(id)+`<div class="empty">Nothing here right now.</div>`}
  if(CN.view==="text")return (flow?"":ciBar(id))+cnText(id,sl,flow);
  const n=sl.length,at=DK[id]=Math.max(0,Math.min(DK[id]||0,n-1)),gs=[...new Set(sl.map(x=>x.g))];
  return (flow?"":ciBar(id))+`<div class="cn-deck${flow?" flow":""}${DKALL[id]?" all":""}" data-dk="${id}" data-pe="v.dk-${id}">
  ${gs.length>1?`<div class="cn-groups" role="group" aria-label="Jump to" data-pe="v.dkg-${id}">${gs.map(g=>{const f=sl.findIndex(x=>x.g===g),c=sl.filter(x=>x.g===g).length;return `<button type="button" data-dkto="${f}" data-g="${esc(g)}" aria-pressed="${sl[at].g===g}" style="--c:${sl[f].c}">${esc(g)}${c>1?` <span>${c}</span>`:""}</button>`}).join("")}</div>`:""}
  <div class="cn-slides" data-pe="v.dks-${id}">${sl.map((x,i)=>{const two=cnHasWhy(x),kick=x.k===""?"":`<div class="cn-kick">${esc(x.k||x.g)}</div>`,front=`${kick}<div class="cn-sb">${x.h}</div>`;
    return `<div class="cn-slide${i===at?" on":""}${two?" two":""}" data-g="${esc(x.g)}" data-pe="v.sl-${x.pe}" style="--c:${x.c}">${two?`<div class="cn-flip"><div class="cn-face cn-front">${front}<button type="button" class="cn-turn" data-turn>Flip: ${cnLab(x.y).toLowerCase()}</button></div><div class="cn-face cn-back"${cnEd()?"":" inert"}><div class="cn-kick">${cnLab(x.y)}</div><div class="cn-sb cn-why">${cnWhy(x)}</div><button type="button" class="cn-turn" data-turn>Flip back</button></div></div>`:front}${flow?"":ciRow(x)}</div>`}).join("")}</div>
  <div class="cn-dnav" data-pe="v.dkn-${id}"><button type="button" class="btn alt" data-dkgo="-1"${at?"":" disabled"}>Back</button><span class="cn-count" role="status">${at+1} of ${n}</span><button type="button" class="btn" data-dkgo="1"${at<n-1?"":" disabled"}>Next</button><button type="button" class="cn-all" data-dkall aria-pressed="${!!DKALL[id]}">${DKALL[id]?"One at a time":"See all"}</button></div></div>`;
}
function cnTurn(s,on){const b=s.querySelector(".cn-back");if(!b)return;s.classList.toggle("flipped",on);b.inert=!on;s.querySelector(".cn-front").inert=on}
/* flip with the button, or by tapping anywhere on the slide that isn't a link */
/* a link from another page that opens one tab here */
document.addEventListener("click",e=>{const a=e.target.closest("[data-cn-open]");if(a){CN.tab=a.dataset.cnOpen;CN.mode="list";cnSave();if(location.hash==="#connect")route()}});
document.addEventListener("click",e=>{const s=e.target.closest(".cn-slide.two");if(!s||(window.PageEditor&&PageEditor.isOn()))return;
  const btn=e.target.closest("[data-turn]");if(!btn&&(e.target.closest("a,button,input,label,summary")||String(getSelection()||"")))return;
  const on=!s.classList.contains("flipped");cnTurn(s,on);if(btn)s.querySelector(on?".cn-back .cn-turn":".cn-front .cn-turn").focus({preventScroll:true})});
/* while editing, both sides show and both can be changed */
const cnEd=()=>document.documentElement.classList.contains("pe-on");
new MutationObserver(()=>document.querySelectorAll(".cn-slide.two").forEach(s=>{const f=s.classList.contains("flipped");s.querySelector(".cn-back").inert=!cnEd()&&!f;s.querySelector(".cn-front").inert=!cnEd()&&f})).observe(document.documentElement,{attributes:true,attributeFilter:["class"]});
function cnGo(d,i){
  const id=d.dataset.dk,sl=[...d.querySelectorAll(".cn-slide")];i=Math.max(0,Math.min(i,sl.length-1));DK[id]=i;
  sl.forEach((x,j)=>{x.classList.toggle("on",j===i);if(!DKALL[id])cnTurn(x,false)});
  d.querySelectorAll("[data-dkto]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.g===sl[i].dataset.g));
  d.querySelector(".cn-count").textContent=(i+1)+" of "+sl.length;
  d.querySelector('[data-dkgo="-1"]').disabled=!i;d.querySelector('[data-dkgo="1"]').disabled=i===sl.length-1;
  if(window.PageEditor)PageEditor.apply();
}
document.addEventListener("click",e=>{const b=e.target.closest("[data-dkgo],[data-dkto],[data-dkall]"),d=b&&b.closest(".cn-deck");if(!d)return;const id=d.dataset.dk;
  if(b.dataset.dkgo)cnGo(d,DK[id]+ +b.dataset.dkgo);
  else if(b.dataset.dkto){cnGo(d,+b.dataset.dkto);if(DKALL[id])d.querySelector(".cn-slide.on").scrollIntoView({block:"nearest",behavior:"smooth"})}
  else{DKALL[id]=!DKALL[id];d.classList.toggle("all",DKALL[id]);b.textContent=DKALL[id]?"One at a time":"See all";b.setAttribute("aria-pressed",DKALL[id])}});
{let x0=null,y0=0;const deck=e=>e.target.closest&&e.target.closest(".cn-slides");   /* swipe on a phone */
 document.addEventListener("touchstart",e=>{x0=deck(e)?e.touches[0].clientX:null;y0=e.touches[0].clientY},{passive:true});
 document.addEventListener("touchend",e=>{if(x0==null)return;const t=e.changedTouches[0],dx=t.clientX-x0,d=e.target.closest(".cn-deck");x0=null;
  if(d&&!DKALL[d.dataset.dk]&&!(window.PageEditor&&PageEditor.isOn())&&Math.abs(dx)>50&&Math.abs(dx)>2*Math.abs(t.clientY-y0))cnGo(d,DK[d.dataset.dk]+(dx<0?1:-1))},{passive:true})}

/* ---------- the page ---------- */
const cnB=(act,lab,cls="btn",x="")=>`<button type="button" class="${cls}" data-cn="${act}"${x}>${lab}</button>`;
/* which "how I know them" choices go with the ages picked; the rest are hidden */
const cnKid=a=>a==="child"||a==="teen";
function cnRelOK(c){const m=CN.me,t=CN.them,mk=cnKid(m),tk=cnKid(t);
  if(c==="self")return true;
  if(c==="relative")return true;
  if(c==="teacher")return mk&&!tk;
  if(c==="class")return tk||!t;
  if(c==="student")return !mk&&(tk||!t||t==="young");
  if(c==="child")return !mk&&t!=="older";
  if(c==="friend"||c==="new")return !m||!t||mk===tk;
  return !mk&&!tk;                                   /* coworker, team, a student's family, partner: adults only */
}
const cnPair=()=>{const o=AGE.map(a=>a.id),m=o.indexOf(CN.me),t=o.indexOf(CN.them);return m===t?"same":m<t?"up":cnKid(CN.them)&&!cnKid(CN.me)?"lead":"down"};
const cnBlank=()=>(CN.rel==="self"?"myself":(cnCall(CN.them)||BY["who-"+CN.rel]||{}).name||"____");
const cnCall=t=>BY["call-"+CN.me+"-"+t]||BY["age-"+t];
const cnTips=()=>{const m=CN.me,t=CN.them;return cnKid(m)&&!cnKid(t)?BY["kid-grown"]:m==="child"?BY["kid-"+t]:BY["age-"+t]};
function connectPage(){
  cnImport();
  if(CN.mode==="paper")return cnPaper();
  const me=BY["age-"+CN.me],them=BY["age-"+CN.them],w=BY["who-"+CN.rel];
  const pick=(l,k,ok)=>D[l].filter(x=>!ok||ok(x.code)).map(x=>`<button type="button" class="chip${CN[k]===x.code?" on":""}" data-cn="${k}" data-v="${x.code}" aria-pressed="${CN[k]===x.code}">${F(k==="them"?cnCall(x.code):x,"name")}${x.yrs?` <span class="cn-yr">${F(x,"yrs")}</span>`:""}</button>`).join("");
  const self=CN.rel==="self",pr=me&&them&&BY["pair-"+cnPair()],sl=[],tp=them&&cnTips();
  const add=(g,c,pe,h,k,y)=>sl.push({g,c,pe,h,k:k||undefined,y:y||pe}),big=(x,f,q)=>`<p class="cn-bigt">${q?'"':""}${F(x,f)}${q?'"':""}</p>`,G="#8fd3bd",Y="#ffd37e",P="#c9b8ea",B="#a9c8ea";
  const forW=w&&!self&&them?", for "+w.name:"";
  cnPlaces=[tp&&tp.id,w&&w.id].filter(Boolean);
  if(tp)tp.ways.forEach((_,j)=>add("Try this",G,tp.id+"-w"+j,big(tp,"ways."+j)));
  if(w)w.ways.forEach((_,j)=>add("Try this",G,w.id+"-w"+j,big(w,"ways."+j),"Try this"+forW));
  if(tp)tp.say.forEach((_,j)=>add("Say this",Y,tp.id+"-s"+j,big(tp,"say."+j,1),"",tp.id+"-s"));
  if(w)w.say.forEach((_,j)=>add(self?"Ask yourself":"Say this",Y,w.id+"-s"+j,big(w,"say."+j,1),self?"Ask yourself":"Say this"+forW,w.id+"-s"));
  if(me&&!self)add("Your part",P,me.id+"-me",big(me,"me"));
  if(pr)add("Keep in mind",B,pr.id,`<h3>${F(pr,"name")}</h3>`+big(pr,"note"));
  if(w)add("Keep in mind",B,w.id+"-fit",`<h3>This is usually a good fit</h3>${w.bond.map(b=>`<p class="cn-bigt"><b>${esc(get("bond",b).name)}:</b> ${esc(get("bond",b).link)}</p>`).join("")}`,"","fit");
  const T=[["ideas","Ways to connect"],["kinds","Kinds of connection"],["play","What makes it play"],["match","Play match"]],on=T.some(t=>t[0]===CN.tab)?CN.tab:"ideas";
  const tab=(k,h)=>`<section class="cn-tab${on===k||CN.view==="text"?" on":""}${k==="match"?"":" cn-x"}" id="${k==="match"?"cnplay":"cn"+k}" tabindex="-1" data-pe="v.cn-t-${k}">${CN.view==="text"?`<h2>${T.find(t=>t[0]===k)[1]}</h2>`:""}${h}</section>`;
  return `<div class="cn-x cn-top" data-pe="v.cn-top"><div class="cn-hd" data-pe="v.cn-hd"><h2>Connect to <span class="cn-blank" id="cnblank">${esc(cnBlank())}</span></h2>
  <div class="cn-vw" data-pe="v.cn-vw"><span role="group" aria-label="How to show this page">${[["cards","Cards"],["text","Text only"]].map(([v,n])=>`<button type="button" data-cn="view" data-v="${v}" aria-pressed="${CN.view===v}">${n}</button>`).join("")}</span>${CN.view==="text"?`<button type="button" class="cn-all" data-cn="whys">Open all the reasons</button>`:""}</div></div>
  <div class="cn-tabs" role="group" aria-label="Parts of this page" data-pe="v.cn-tabs">${T.map(([k,n])=>`<button type="button" data-cn="tab" data-v="${k}" aria-pressed="${on===k}">${n}</button>`).join("")}</div></div>
  ${tab("ideas",`<div class="card cn-fill" data-pe="v.cn-fill"><p class="muted" data-pe="v.cn-how">Fill in one or both. Tap a choice again to clear it.</p>
    <div class="cn-q" data-pe="v.cn-me"><b>I am</b><div class="cn-chips">${pick("age","me")}</div></div>
    <div class="cn-q" data-pe="v.cn-them"><b>I want to connect to</b><div class="cn-chips">${pick("age","them")}</div></div>
    <div class="cn-q" data-pe="v.cn-rel"><b>How I know them (optional)</b><div class="cn-chips cn-sm">${pick("who","rel",cnRelOK)}</div></div></div>
    ${sl.length?cnDeck("ideas",sl)+`<p class="muted" data-pe="v.cn-agen">Age is only a starting point. Go by the person, not the number.</p>`:`<div class="empty">Pick at least one choice above to see ways to connect.</div>`}`)}
  ${tab("kinds",cnDeck("kinds",[{g:"What connection means",c:"#a9cdd3",pe:"def",y:"def",h:`<p class="cn-def">"the energy that exists between people when they feel seen, heard, and valued"</p><p>That's how Brené Brown defines connection. She adds two more parts: both people can give and take without being judged, and the relationship leaves them stronger.</p><p class="muted">Brown, B. (2021). <i>Atlas of the Heart</i>, p. 169.</p>`},
    ...D.bond.map((b,i)=>({g:b.name,c:["#f3c19b","#a9c8ea","#ffd37e","#f9a3af"][i%4],pe:"bond-"+b.code,y:"bond-"+b.code,h:`${F(b,"link","p",' class="cn-bigt"')}<p><b>For example:</b> ${F(b,"ex")}</p><p><b>To build it:</b> ${F(b,"grow")}</p>${w&&w.bond.includes(b.code)?`<p class="muted">Usually a good fit for ${esc(w.name)}.</p>`:""}`}))])
    +`<p data-pe="v.cn-kn">Not every connection has to be a close one. One person can be more than one kind.</p><p class="muted" data-pe="v.cn-cr1">The four kinds come from Adam Grant's book <i>Vibe</i>, as he and Brené Brown discuss in <a href="${POD.url}" target="_blank" rel="noopener">${POD.title}</a>, <i>The Curiosity Shop</i> podcast (October 8, 2026). The descriptions and examples here are in our own words.</p>`+noteMore("cn-kinds","Big ideas about connection",notesFor(x=>x.topic.includes("conn"))))}
  ${tab("play",`<p data-pe="v.cn-pin">Play has seven properties. Use them to build something playful, or to spot play that's already happening.</p>`+cnDeck("props",D.prop.map((p,i)=>({g:"p",k:(i+1)+". "+p.name,c:["#f9a3af","#ffd37e","#8fd3bd","#a9c8ea","#c9b8ea","#f3c19b","#a9cdd3"][i%7],pe:"prop-"+p.code,y:"prop-"+p.code,h:`${F(p,"mean","p",' class="cn-bigt"')}<p><b>How to build it in:</b> ${F(p,"build")}</p>`})))
    +`<p class="muted" data-pe="v.cn-cr2">The seven properties are from Stuart Brown, M.D., with Christopher Vaughan, <i>Play: How It Shapes the Brain, Opens the Imagination, and Invigorates the Soul</i> (2009).</p>`+noteMore("cn-play","Big ideas about play",notesFor(x=>x.topic.includes("play"))))}
  ${tab("match",`<div id="cnbox" data-pe="v.cn-box">${cnBox()}</div>`)}
  <details class="cn-x cn-std" data-pe="v.cn-srcs"><summary>All the research on this page</summary><ul>${Object.values(SRC).sort((a,b)=>a.full.localeCompare(b.full)).map(r=>`<li>${esc(r.full)} <a href="${r.url}" target="_blank" rel="noopener">Open</a></li>`).join("")}</ul></details>
  <details class="cn-x cn-std" data-pe="v.cn-std"><summary>Standards this page supports</summary><ul class="stdl two">${["A2","C1","C3","D1","D2","E4"].map(c=>BY["std-"+c]).filter(Boolean).map(s=>`<li><a href="#standard-${s.code}">${chip(s)}${F(s,"text")}</a></li>`).join("")}</ul></details>`;
}
const cnBox=()=>CN.mode==="quiz"?cnQuiz():CN.mode==="result"?cnResult():cnList();

function cnList(){
  const ok=CN.ppl.filter(cnDone).length>1;
  return `<div data-pe="v.cn-list"><p>Each person marks what they loved as a kid and what they like now. Then you see where you overlap and get things to do together. It takes about 5 minutes each, for 2 to 4 people.</p>
  <p class="cn-say" role="status">${esc(cnMsg)}</p>
  ${CN.ppl.map((p,i)=>`<div class="card cn-p" style="--c:${CNC[i]}"><label>Person ${i+1}<input type="text" data-cnn="${i}" maxlength="30" autocomplete="off" placeholder="First name or nickname" value="${esc(p.n)}"></label>
    <span class="muted">${cnDone(p)?cnPicks(p)+" picked":"Not started"}</span>
    <div class="btns">${cnB("go",cnDone(p)?"Change answers":"Start",cnDone(p)?"btn alt":"btn",` data-i="${i}"`)}${cnDone(p)?cnB("share","Send these answers","btn alt",` data-i="${i}"`):""}${CN.ppl.length>2?cnB("drop","Take out","btn alt",` data-i="${i}"`):""}</div>
    ${cnShare===i?`<div class="cn-link"><label>Link with ${esc(cnName(i))}'s answers<input type="text" readonly id="cnlink" value="${esc(cnLink(i))}"></label>${cnB("copy","Copy link")}<p class="muted">Whoever opens it can add their own answers and see the match. Anyone with the link can read these answers.</p></div>`:""}</div>`).join("")}
  <div class="btns">${ok?cnB("result","See what you share"):""}${CN.ppl.length<4?cnB("add","Add a person","btn alt"):""}${cnB("paper","Paper copy","btn alt")}${CN.ppl.some(p=>cnDone(p)||p.n)?cnB("clear",cnClear?"Tap again to erase all answers":"Start over","btn alt"):""}</div>
  <p class="muted">On different phones? Answer on yours, then tap Send these answers. Answers stay on this device unless you send the link, so use first names or nicknames.</p></div>`;
}

function cnQuiz(){
  const n=D.play.length,i=CN.cur,p=CN.ppl[i],st=Math.min(CN.step,n),x=D.play[st];
  const bar=`<div class="cn-prog"><b>${esc(cnName(i))}</b><span class="muted">Step ${st+1} of ${n+1}</span><progress max="${n+1}" value="${st+1}" aria-label="Progress"></progress></div>`;
  const nav=`<div class="btns cn-nav">${cnB("back",st?"Back":"Back to names","btn alt")}${cnB("next",st<n?"Next":"Done")}</div>`;
  if(st===n)return `<div class="card" data-pe="v.cn-qs" style="border-top:6px solid ${CNC[i]}">${bar}<h3>How do you like to play?</h3><p>There are no wrong answers. Pick the side that sounds more like you.</p>
    ${D.prop.map(y=>`<div class="cn-ab" role="group" aria-label="${esc(y.a)} or ${esc(y.b)}">${["a","e","b"].map(v=>`<button type="button" data-cn="side" data-k="${y.code}" data-v="${v}" aria-pressed="${p.s[y.code]===v}">${v==="e"?"Either":F(y,v)}</button>`).join("")}</div>`).join("")}${nav}</div>`;
  return `<div class="card" data-pe="v.cn-q-${x.code}" style="border-top:6px solid ${CNC[i]}">${bar}<h3>${F(x,"name")}</h3><p>Tap <b>As a kid</b> if you loved it when you were little. Tap <b>Now</b> if you like it now or want to try it. Tap both if both fit, and skip the rest.</p>
    <ul class="cn-items">${x.items.map((t,j)=>{const k=x.code+"."+j,v=p.a[k]||0;return `<li>${F(x,"items."+j)}<span class="cn-tn">${[[1,"As a kid"],[2,"Now"]].map(([b,l])=>`<button type="button" data-cn="mark" data-k="${k}" data-v="${b}" aria-pressed="${!!(v&b)}" aria-label="${esc(t)}: ${l}">${l}</button>`).join("")}</span></li>`}).join("")}</ul>${nav}</div>`;
}

function cnResult(){
  const {ix,sh,solo,areas}=cnMatch(),nm=i=>esc(cnName(i));
  if(ix.length<2){CN.mode="list";return cnList()}
  const two=ix.length===2,all=cnAnd(ix.map(nm)),who=s=>two?"":` <span class="muted">(${cnAnd(s.map(nm))})</span>`,it=s=>esc(s.x.items[s.j]);
  const dots=s=>two?"":s.on.map(i=>`<i class="cn-dot" style="background:${CNC[i]}"></i>`).join("");
  const G=[["now",two?"You both like these now":"Liked now by two or more",s=>who(s.now)],["then",two?"You both loved these as kids":"Loved as kids by two or more",s=>who(s.then)],["bridge","One of you did it then, one likes it now",s=>` <span class="muted">(${cnAnd(s.then.map(nm))} then, ${cnAnd(s.now.map(nm))} now)</span>`]];
  const groups=G.map(([k,h,f])=>{const a=sh.filter(s=>s.kind===k);return a.length?`<h4>${h}</h4><ul>${a.map(s=>`<li>${dots(s)}${it(s)}${f(s)}</li>`).join("")}</ul>`:""}).join("");
  const side=i=>{const a=solo[i].slice().sort((p,q)=>q.now-p.now);return `<div class="cn-v" style="--c:${CNC[i]}"><h4>Only ${nm(i)}</h4>${a.length?`<ul>${a.slice(0,7).map(s=>`<li>${it(s)}</li>`).join("")}</ul>${a.length>7?`<p class="muted">and ${a.length-7} more</p>`:""}`:`<p class="muted">Nothing on their own list.</p>`}</div>`};
  const mid=`<div class="cn-v cn-mid"><h4>${two?"Both of you":"Shared"}</h4><div class="cn-big">${sh.length}</div><p>${sh.length===1?"thing":"things"} in common</p></div>`;
  const top=areas.slice(0,3).map(a=>a.x),max=Math.max(1,...areas.map(a=>a.n));
  const sides=D.prop.map(y=>{const v=ix.map(i=>[i,CN.ppl[i].s[y.code]]).filter(z=>z[1]),a=v.filter(z=>z[1]==="a"),b=v.filter(z=>z[1]==="b");return {y,v,a,b}}).filter(z=>z.v.length===ix.length);
  const same=sides.filter(z=>!(z.a.length&&z.b.length)&&(z.a.length||z.b.length)),diff=sides.filter(z=>z.a.length&&z.b.length),easy=sides.filter(z=>!z.a.length&&!z.b.length);
  const teach=ix.map(i=>{const s=solo[i].find(z=>z.now)||solo[i][0];return s?`<li><b>${nm(i)}</b> can show everyone: ${it(s)}</li>`:""}).join("");
  const n=CN.chk.filter(c=>D.prop.some(p=>p.code===c)).length;
  return `<div class="cn-res" data-pe="v.cn-res"><div class="btns noprint">${cnB("list","Back to names","btn alt")}${cnB("print","Print this match","btn alt")}</div>
  ${cnDeck("res",[
    {g:"Your match",k:"",c:"#55b499",pe:"r-venn",h:`<h3 class="cn-h">${all}: ${top.length?`you meet at ${esc(top[0].name.charAt(0).toLowerCase()+top[0].name.slice(1))}`:"no matches yet, and that's useful too"}</h3>
      <div class="cn-venn${two?"":" many"}">${two?side(ix[0])+mid+side(ix[1]):mid+ix.map(side).join("")}</div>
      <p>${top.length?"This shows what you have in common, not how good your relationship is. What's different is useful too, because it gives you something to teach each other.":"You each have things the other hasn't tried. Take turns showing each other one."}</p>`},
    ...(sh.length?[{g:"What you share",k:"",c:"#ffd37e",pe:"r-share",h:`<div class="cn-cols"><div><h3>What you share</h3>${groups}</div><div><h3>Where you overlap</h3>${areas.map(a=>`<div class="cn-bar"><span>${esc(a.x.name)}</span><span class="cn-track"><i style="width:${a.n/max*100}%;background:${a.x.color}"></i></span><b>${a.n}</b></div>`).join("")}</div></div>`}]:[]),
    ...top.map(x=>({g:"Do together",k:"Do together: "+x.name,c:x.color,pe:"r-do-"+x.code,h:`<p><b>Got 10 minutes?</b> ${F(x,"quick")}</p><p><b>Got longer?</b> ${F(x,"long")}</p><p><b>Ask each other:</b> ${F(x,"ask")}</p>`})),
    ...(teach?[{g:"Do together",k:"Do together: Trade places",c:"#a9cdd3",pe:"r-trade",h:`<ul>${teach}</ul>`}]:[]),
    ...(sides.length?[{g:"How you play",k:"",c:"#c9b8ea",pe:"r-how",h:`<h3>How you like to play</h3>${same.length?`<h4>Same</h4><ul>${same.map(z=>`<li>${esc(z.a.length?z.y.a:z.y.b)}</li>`).join("")}</ul>`:""}${diff.length?`<h4>Different, so meet in the middle</h4><ul>${diff.map(z=>`<li>${cnAnd(z.a.map(q=>nm(q[0])))}: ${esc(z.y.a.charAt(0).toLowerCase()+z.y.a.slice(1))}. ${cnAnd(z.b.map(q=>nm(q[0])))}: ${esc(z.y.b.charAt(0).toLowerCase()+z.y.b.slice(1))}.<br><b>Try:</b> ${F(z.y,"tip")}</li>`).join("")}</ul>`:""}${easy.length?`<p class="muted">You're easygoing about the other ${easy.length===1?"one":easy.length}.</p>`:""}`}]:[]),
    {g:"Was it play?",k:"",c:"#f9a3af",pe:"r-chk",h:`<h3>Was it play?</h3><p>Try something together, then check what was true.</p><div class="cn-chk">${D.prop.map(p=>`<label class="ck"><input type="checkbox" data-cnk="${p.code}"${CN.chk.includes(p.code)?" checked":""}><span>${F(p,"check")} <span class="muted">${esc(p.name)}</span></span></label>`).join("")}</div><p id="cnscore" role="status">${cnScore(n)}</p>`},
    {g:"What's next",k:"",c:"#f3c19b",pe:"r-next",h:`<h3>What this builds</h3><p>Liking the same things is how <b>${esc(get("bond","pal").name.toLowerCase())}</b> connect. To grow into <b>${esc(get("bond","ally").name.toLowerCase())}</b>, pick a goal you both care about. To grow into <b>${esc(get("bond","companion").name.toLowerCase())}</b>, talk about what matters to you and be there when it's hard.</p>`}
  ],1)}
  <p class="muted">Sources: Brown and Grant, <a href="${POD.url}" target="_blank" rel="noopener">${POD.title}</a>, <i>The Curiosity Shop</i> podcast (October 8, 2026); Stuart Brown, <i>Play</i> (2009). Play match and its eight play areas were made for Thrive Bank. It's a conversation starter, not a tested assessment.</p></div>`;
}
function cnScore(n){const t=D.prop.length,miss=D.prop.find(p=>!CN.chk.includes(p.code));return !n?"":`<b>${n} of ${t}.</b> ${n===t?"That was play. Do it again soon.":`To make it more playful next time: ${esc(miss.build)}`}`}

/* paper copy: one person's sheet, then a page to fill in together */
function cnPaper(){
  const sq='<i class="cn-sq"></i>';
  return `<div data-pe="v.cn-paper"><div class="btns noprint">${cnB("list","Back to the page","btn alt")}${cnB("print","Print")}</div><p class="muted noprint">Print one for each person. The last page is for filling in together.</p>
  <h2>Play match</h2><p>Name: ______________________ &nbsp; Check what you loved as a kid and what you like now or want to try.</p>
  <div class="cn-pg">${D.play.map(x=>`<div class="card"><table><thead><tr><th>${esc(x.name)}</th><th>As a kid</th><th>Now</th></tr></thead><tbody>${x.items.map(t=>`<tr><td>${esc(t)}</td><td>${sq}</td><td>${sq}</td></tr>`).join("")}</tbody></table></div>`).join("")}</div>
  <div class="card"><h3>How do you like to play? Circle the side that sounds more like you.</h3><table class="cn-pab">${D.prop.map(y=>`<tr><td>${esc(y.a)}</td><td>or</td><td>${esc(y.b)}</td></tr>`).join("")}</table></div>
  <div class="cn-last"><h2>What we share</h2><p>Names: ______________________ and ______________________</p>
  <div class="cn-venn"><div class="cn-v" style="--c:${CNC[0]}"><h4>Only me</h4></div><div class="cn-v cn-mid"><h4>Both of us</h4></div><div class="cn-v" style="--c:${CNC[1]}"><h4>Only you</h4></div></div>
  <p><b>One thing we'll try together:</b> ________________________________________________</p>
  <h3>Was it play? Check what was true.</h3>${D.prop.map(p=>`<p class="cn-pl">${sq} ${esc(p.check)}</p>`).join("")}
  <p class="muted">Seven properties of play: Stuart Brown, Play (2009). Four kinds of connection: Brown and Grant, "${POD.title}," The Curiosity Shop podcast (October 8, 2026).</p></div></div>`;
}

/* ---------- taps ---------- */
function cnDraw(top){cnSave();const b=document.getElementById("cnbox");if(!b||CN.mode==="paper"){route();scrollTo(0,0);return}b.innerHTML=cnBox();if(top){const s=document.getElementById("cnplay");s.scrollIntoView({block:"start"});s.focus({preventScroll:true})}}
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-cn]");if(!b||(window.PageEditor&&PageEditor.isOn()&&e.target.closest("[contenteditable]")))return;
  const a=b.dataset.cn,i=+b.dataset.i,p=CN.ppl[CN.cur],n=D.play.length;
  if(a!=="clear")cnClear=false;if(a!=="share"&&a!=="copy")cnShare=-1;
  if(a==="whys"){const d=[...document.querySelectorAll(".cn-wd")],on=d.some(x=>!x.open);d.forEach(x=>{x.open=on});b.textContent=on?"Close all the reasons":"Open all the reasons";return}
  if(a==="view"){CN.view=b.dataset.v;cnSave();const y=scrollY;route();scrollTo(0,y);const f=document.querySelector(`[data-cn=view][data-v="${CN.view}"]`);if(f)f.focus({preventScroll:true});return}
  if(a==="tab"){CN.tab=b.dataset.v;cnSave();const y=scrollY;route();scrollTo(0,y);const f=document.querySelector(`[data-cn=tab][data-v="${CN.tab}"]`);if(f)f.focus({preventScroll:true});return}
  if(a==="me"||a==="them"||a==="rel"){const v=b.dataset.v;CN[a]=CN[a]===v?"":v;DK.ideas=0;
    if(a==="rel"&&CN.rel==="self")CN.them="";if(a==="them"&&CN.them&&CN.rel==="self")CN.rel="";if(CN.rel&&!cnRelOK(CN.rel))CN.rel="";cnSave();const y=scrollY;route();scrollTo(0,y);const f=document.querySelector(`[data-cn="${a}"][data-v="${b.dataset.v}"]`);if(f)f.focus({preventScroll:true});return}
  if(a==="mark"){const k=b.dataset.k,v=+b.dataset.v;p.a[k]=(p.a[k]||0)^v;if(!p.a[k])delete p.a[k];b.setAttribute("aria-pressed",!!((p.a[k]||0)&v));cnSave();return}
  if(a==="side"){p.s[b.dataset.k]=b.dataset.v;b.parentElement.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));cnSave();return}
  if(a==="copy"){const t=document.getElementById("cnlink");t.focus();t.select();const ok=()=>{b.textContent="Copied"};navigator.clipboard?navigator.clipboard.writeText(t.value).then(ok,()=>{if(document.execCommand("copy"))ok()}):document.execCommand("copy")&&ok();return}
  if(a==="print"){printPage();return}
  cnMsg="";
  if(a==="go"){CN.mode="quiz";CN.cur=i;CN.step=0}
  else if(a==="next"){if(CN.step<n)CN.step++;else{
    if(!cnDone(p)){CN.mode="list";cnMsg="Pick at least one thing for "+cnName(CN.cur)+" to get a match."}
    else{const nx=CN.ppl.findIndex(q=>!cnDone(q));CN.mode=nx<0?"result":"list";DK.res=0;if(nx>=0)cnMsg="Thanks, "+cnName(CN.cur)+". Pass it to "+cnName(nx)+", or send your answers."}}}
  else if(a==="back"){if(CN.step)CN.step--;else CN.mode="list"}
  else if(a==="add")CN.ppl.push({n:"",a:{},s:{}});
  else if(a==="drop")CN.ppl.splice(i,1);
  else if(a==="share")cnShare=cnShare===i?-1:i;
  else if(a==="clear"){if(!cnClear)cnClear=true;else{cnClear=false;CN.ppl=CN0().ppl;CN.chk=[]}}
  else if(a==="result"){CN.mode="result";DK.res=0}
  else if(a==="paper")CN.mode="paper";
  else if(a==="list"){const was=CN.mode;CN.mode="list";if(was==="paper"){cnSave();route();document.getElementById("cnplay").scrollIntoView();return}}
  cnDraw(["go","next","back","result","list"].includes(a));
});
document.addEventListener("input",e=>{const t=e.target;
  if(t.dataset&&t.dataset.cnn){CN.ppl[+t.dataset.cnn].n=t.value;cnSave()}
  else if(t.dataset&&t.dataset.cnk){const k=t.dataset.cnk;CN.chk=CN.chk.filter(c=>c!==k).concat(t.checked?k:[]);cnSave();document.getElementById("cnscore").innerHTML=cnScore(CN.chk.length)}
});
