/* Story and Game Maker: ways to respond (otr.js)
   From the OTR Mini Poster and the OTR Classroom Kit (St. Croix River Education District, CC BY-NC-SA 4.0).
   #respond/<game>   = any game played with no phones: each question picks a way for students to show the answer
   #cards            = response card sets, #cards/<set> = the card editor, #cards/for-<game> = cards that match one game
   A card set is saved like a story or game (one row), with kind "cards". A site gets all this by loading this file. */
window.OTR=(function(){
"use strict";
const {$,$$,esc,uid,clone,IC,T,LET,COL,C}=ST;
const pickOne=a=>a[Math.floor(Math.random()*a.length)];

/* ---------- the ways ----------
   n name, g group, w who can use it, f does it fit this question, s what to say, go what the host calls out.
   q = what the question looks like: {k, O (has choices), n (how many), L (the choices), lo, hi (number questions)} */
const letters=q=>LET.slice(0,q.n).split("").join(", ").replace(/, (\w)$/," or $1"),ALL=["all","combo","solo"];
const ACTS=["Touch your nose","Clap once","Pat your head","Stay still"],nums=q=>q.k==="scale"&&q.lo>=0&&q.hi<=10;
const WAYS={
speak:{n:"Say it out loud",g:"Say it",w:ALL,f:q=>q.k!=="order",s:(q,w)=>w==="all"?"Say it out loud, all together.":"Say your answer out loud.",go:"Say it!"},
silent:{n:"Silently, then tell a partner",g:"Say it",w:["all","combo"],f:()=>1,s:()=>"Say it silently in your head. Then tell your partner.",go:"Tell your partner!"},
sign:{n:"Sign it",g:"Say it",w:["all","solo"],f:q=>q.O,s:q=>q.k==="tf"?"Sign yes for true and no for false.":`Sign the letter: ${letters(q)}.`,go:"Sign it!"},
cards:{n:"Response cards",g:"Hold it up",w:["all","combo"],f:q=>q.O||nums(q),s:q=>q.k==="tf"?"Hold up your True card or your False card.":q.O?`Hold up your ${letters(q)} card.`:"Hold up your number card.",go:"Cards up!"},
fingers:{n:"Hold up fingers",g:"Hold it up",w:["all","solo"],f:q=>q.O&&q.n<6||nums(q),s:q=>q.O?`Hold up fingers: ${[...Array(q.n).keys()].map(i=>i+1+" for "+(q.k==="tf"?q.L[i]:LET[i])).join(", ")}.`:"Hold up that many fingers.",go:"Fingers up!"},
thumbs:{n:"Thumbs up, down or middle",g:"Hold it up",w:["all","solo"],f:q=>q.O&&q.n<4,s:q=>`Thumbs up for ${nm(q,0)}. Thumbs down for ${nm(q,1)}.${q.n>2?` In the middle for ${nm(q,2)}.`:""}`,go:"Show your thumb!"},
thermo:{n:"Fist to five",g:"Hold it up",w:["all","solo"],f:q=>q.k==="scale"&&q.lo>=0&&q.hi<=5,s:q=>`Show a fist for 0, or hold up 1 to ${q.hi} fingers.`,go:"Show it!"},
scale:{n:"Show it on a scale",g:"Hold it up",w:["all","solo"],f:q=>q.k==="scale"&&q.lo>=0&&q.hi<=100,s:q=>`Point to your number on your 0 to ${q.hi>10?100:10} sheet.`,go:"Show your number!"},
updown:{n:"Stand or sit",g:"Move or point",w:["all"],f:q=>q.O&&q.n===2,s:q=>`Stand up for ${nm(q,0)}. Stay sitting for ${nm(q,1)}.`,go:"Stand or sit!"},
move:{n:"Move to it",g:"Move or point",w:["all","combo"],f:q=>q.O&&q.n<5||q.k==="scale",s:q=>!q.O?`Line up from ${q.lo} to ${q.hi} and stand at your number.`:q.n===2?`Go to the left side for ${nm(q,0)}. Go to the right side for ${nm(q,1)}.`:`Go to the ${letters(q)} corner.`,go:"Move!"},
point:{n:"Point to it",g:"Move or point",w:["all","solo"],f:q=>q.O,s:()=>"Point to your answer on the board.",go:"Point!"},
doif:{n:"Do an action",g:"Move or point",w:["all"],f:q=>q.O&&q.n<5,s:q=>[...Array(q.n).keys()].map(i=>`${ACTS[i]} for ${nm(q,i)}.`).join(" "),go:"Do it!"},
act:{n:"Act it out",g:"Move or point",w:["combo","solo"],f:q=>q.k==="words"||q.k==="talk",s:()=>"Act out your answer without talking. Everyone else guesses.",go:"Act it out!"},
write:{n:"Write or draw it",g:"Write it",w:ALL,f:()=>1,s:q=>q.k==="order"?"Write the letters in order on your whiteboard.":"Write or draw your answer on your whiteboard.",go:"Boards up!"},
finger:{n:"Finger write",g:"Write it",w:["all","solo"],f:q=>q.O||q.k==="scale",s:q=>`Write the ${q.O?"letter":"number"} with your finger on your palm or in the air.`,go:"Finger write!"},
pass:{n:"Pass or post it",g:"Write it",w:["all","combo"],f:q=>open(q),s:()=>"Write or draw your answer. Then pass it on or post it on the wall. What do you notice in the others?",go:"Pass or post!"},
bucket:{n:"Bucket ball",g:"Write it",w:["all"],f:q=>open(q),s:()=>"Write your answer, crumple it up and toss it at the bucket. We read the ones that make it in.",go:"Toss!"},
whip:{n:"Whip around",g:"Take turns",w:["solo"],f:q=>open(q),s:()=>"Go around the circle. Each person gives a short answer. It's OK to pass.",go:"Go around!"},
roulette:{n:"Speaker roulette",g:"Take turns",w:["combo"],f:q=>q.k!=="scale",s:()=>"Count off 1 to 4 in your group. Agree on an answer. The number that comes up speaks for the group.",go:"Who speaks?"},
click:{n:"Tap the screen",g:"Take turns",w:["combo","solo"],f:q=>q.O,s:()=>"Come up and tap your answer on the screen.",go:"Come tap it!"}};
const open=q=>["words","talk","list","type"].includes(q.k),nm=(q,i)=>q.k==="tf"?q.L[i]:LET[i];
const GR=["Say it","Hold it up","Move or point","Write it","Take turns"];
const WHO={all:["Everyone","The whole class answers at the same time."],combo:["Partners or groups","Talk it over first, then answer together."],solo:["One student","One student answers. A classmate says it again in their own words."]};
const PAIR=["Find someone with the same shirt color.","Find someone with a birthday near yours.","Find someone you haven't worked with today.","Work with the person beside you.","Make groups of 3.","Make groups of 4.","Find someone whose name starts with a letter near yours."];
const look=(b,O)=>{const o=["pick","tf","poll"].includes(b.k),L=o?(O||(b.o||[]).filter(x=>x.trim()).map(t=>({t}))).map(x=>x.t):[];return {k:b.k,O:o,n:L.length,L,lo:+b.min,hi:+b.max}};
const fits=b=>{const q=look(b);return Object.keys(WAYS).filter(k=>WAYS[k].f(q))};
const two=(q,k)=>q.k==="tf"||q.n===2&&["updown","move","doif","thumbs"].includes(k),PN=["#26de81","#ff5a5f"];
const tint=(q,k,i)=>two(q,k)?PN[i]:COL[i%8];
/* the small label on each choice, so the screen says the same thing as the directions */
const tag=(q,k,i)=>k==="updown"?["Stand","Sit"][i]:k==="thumbs"?["Up","Down","Middle"][i]:k==="fingers"?i+1:k==="move"&&q.n===2?["Left","Right"][i]:k==="doif"?["Nose","Clap","Head","Still"][i]:q.k==="tf"&&k==="cards"?["True","False"][i]:LET[i];

/* ---------- drawings ---------- */
const SK={ink:"#13201f",skin:"#ffd9b3",shirt:["#4b8bff","#ff8a3d","#26de81","#9b6bff","#f78fb3"]};
function skTxt(t,n){t=String(t);return t.length>n?t.slice(0,n-1)+"…":t}
function kid(x,y,o){o=o||{};const s=o.s||1,c=o.c||SK.shirt[0],L=[];
 const T=(a,b)=>`translate(${x} ${y}) scale(${s})`;
 const arm=(x1,y1,x2,y2)=>`<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${SK.ink}" stroke-width="4" stroke-linecap="round"/>`;
 let arms="";const p=o.pose||"down";
 if(p==="down")arms=arm(-10,26,-16,48)+arm(10,26,16,48);
 else if(p==="up")arms=arm(-10,24,-20,2)+arm(10,24,20,2);
 else if(p==="one")arms=arm(-10,26,-16,48)+arm(10,24,22,0);
 else if(p==="hold")arms=arm(-10,26,-6,10)+arm(10,26,6,10);
 else if(p==="point")arms=arm(-10,26,-16,48)+arm(10,24,32,16);
 else if(p==="nose")arms=arm(-10,26,-16,48)+arm(10,26,2,8);
 const body=o.sit?`<rect x="-12" y="20" width="24" height="24" rx="8" fill="${c}" stroke="${SK.ink}" stroke-width="3"/><path d="M-8 44 h16 v12 M-8 44 v12" stroke="${SK.ink}" stroke-width="4" fill="none" stroke-linecap="round"/><rect x="-20" y="50" width="40" height="6" rx="2" fill="#b07a45"/>`
  :`<rect x="-12" y="20" width="24" height="32" rx="8" fill="${c}" stroke="${SK.ink}" stroke-width="3"/><path d="M-6 52 v20 M6 52 v20" stroke="${SK.ink}" stroke-width="4" stroke-linecap="round"/>`;
 const mouth=o.mouth==="open"?`<ellipse cx="0" cy="8" rx="4" ry="3" fill="${SK.ink}"/>`:o.mouth==="shut"?`<path d="M-4 8 h8" stroke="${SK.ink}" stroke-width="2.5" stroke-linecap="round"/>`:`<path d="M-5 6 q5 5 10 0" stroke="${SK.ink}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
 return `<g transform="${T()}">${body}${arms}<circle cx="0" cy="0" r="14" fill="${SK.skin}" stroke="${SK.ink}" stroke-width="3"/><circle cx="-5" cy="-2" r="2" fill="${SK.ink}"/><circle cx="5" cy="-2" r="2" fill="${SK.ink}"/>${mouth}${o.extra||""}</g>`}
function card(x,y,w,h,fill,label,fs){return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${fill}" stroke="${SK.ink}" stroke-width="3"/><text x="${x+w/2}" y="${y+h/2+fs*.35}" font-size="${fs}" font-family="Lilita One,Impact,sans-serif" text-anchor="middle" fill="${SK.ink}">${esc(label)}</text>`}
function bubble(x,y,w,txt,fs){return `<rect x="${x}" y="${y}" width="${w}" height="${fs+12}" rx="10" fill="#fff" stroke="${SK.ink}" stroke-width="2.5"/><path d="M${x+14} ${y+fs+12} l-4 9 l12 -9" fill="#fff" stroke="${SK.ink}" stroke-width="2.5" stroke-linejoin="round"/><text x="${x+w/2}" y="${y+fs+3}" font-size="${fs}" font-weight="800" font-family="Nunito,sans-serif" text-anchor="middle" fill="${SK.ink}">${esc(txt)}</text>`}
function hand(x,y,n,c,s){s=s||1;const f=n===0?`<rect x="-14" y="-8" width="28" height="12" rx="6" fill="${SK.skin}" stroke="${SK.ink}" stroke-width="2.5"/>`:Array.from({length:Math.min(n,5)},(_,j)=>j===4?`<rect x="13" y="2" width="8" height="18" rx="4" transform="rotate(35 17 11)" fill="${SK.skin}" stroke="${SK.ink}" stroke-width="2.5"/>`:`<rect x="${-14+j*7.5}" y="-20" width="7" height="26" rx="3.5" fill="${SK.skin}" stroke="${SK.ink}" stroke-width="2.5"/>`).join("");
 return `<g transform="translate(${x} ${y}) scale(${s})">${c?`<circle cx="0" cy="8" r="26" fill="${c}"/>`:""}${f}<rect x="-15" y="2" width="30" height="24" rx="8" fill="${SK.skin}" stroke="${SK.ink}" stroke-width="2.5"/></g>`}
function thumb(x,y,up,c){return `<g transform="translate(${x} ${y})${up?"":" rotate(180)"}"><circle cx="0" cy="0" r="17" fill="${c}" stroke="${SK.ink}" stroke-width="2.5"/><rect x="-8" y="-2" width="14" height="12" rx="3" fill="${SK.skin}" stroke="${SK.ink}" stroke-width="2"/><rect x="-6" y="-13" width="6" height="13" rx="3" fill="${SK.skin}" stroke="${SK.ink}" stroke-width="2"/></g>`}
const say1=(x,y,t)=>`<text x="${x}" y="${y}" font-size="13" font-weight="800" text-anchor="middle" font-family="Nunito,sans-serif">${esc(t)}</text>`;
const note=(x,y,r)=>`<g transform="translate(${x} ${y}) rotate(${r||0})"><rect x="-15" y="-12" width="30" height="24" rx="3" fill="#fff1a8" stroke="${SK.ink}" stroke-width="2.5"/><path d="M-9 -4h18M-9 3h12" stroke="${SK.ink}" stroke-width="2"/></g>`;
const big1=(x,y,u,c)=>`<g transform="translate(${x} ${y}) scale(1.7)${u===2?" rotate(-90)":""}">${thumb(0,0,u!==0,c)}</g>`;
function more(how){
 if(how==="thumbs")return big1(55,62,1,"#a3cb38")+big1(140,62,0,"#ff8f7a")+big1(225,62,2,"#ffd23f")+say1(55,120,"up")+say1(140,120,"down")+say1(225,120,"middle");
 if(how==="pass")return `<rect x="150" y="10" width="120" height="96" rx="6" fill="#f5efe4" stroke="${SK.ink}" stroke-width="3"/>`+note(178,34,-5)+note(222,38,4)+note(248,78,-3)+note(196,78,3)+kid(50,58,{})+kid(112,58,{c:SK.shirt[1],pose:"hold"})+note(81,82,0)+say1(140,146,"pass it on, or post it up");
 if(how==="whip")return `<ellipse cx="140" cy="88" rx="96" ry="34" fill="none" stroke="${SK.ink}" stroke-width="2.5" stroke-dasharray="5 5"/>`+[[50,56],[110,38],[170,38],[230,56]].map((p,i)=>kid(p[0],p[1],{s:.8,c:SK.shirt[i],mouth:i===1?"open":""})).join("")+bubble(84,0,54,"brave",13)+say1(140,146,"one after another");
 if(how==="roulette")return [0,1,2,3].map(i=>kid(40+i*66,62,{s:.9,c:SK.shirt[i],mouth:i===2?"open":""})+card(28+i*66,86,24,24,i===2?"#ffd60a":"#fff",i+1,16)).join("")+bubble(118,4,130,"We think it's B!",14)+say1(140,146,"number 3 speaks for the group");
 if(how==="act")return kid(80,60,{pose:"up",s:1.1})+`<path d="M48 34q-8 6 0 14M112 34q8 6 0 14" stroke="${SK.ink}" stroke-width="2.500" fill="none"/>`+kid(180,72,{c:SK.shirt[1],s:.85,mouth:"open"})+kid(230,72,{c:SK.shirt[3],s:.85})+bubble(166,14,88,"Is it calm?",14)+say1(140,150,"no talking: they guess");
 if(how==="bucket")return kid(56,58,{pose:"one"})+`<path d="M86 50 Q150 -10 212 66" stroke="${SK.ink}" stroke-width="2.500" fill="none" stroke-dasharray="4 6"/><circle cx="150" cy="22" r="10" fill="#fff1a8" stroke="${SK.ink}" stroke-width="2.500"/><path d="M188 76h54l-8 46h-38z" fill="#7fa8ff" stroke="${SK.ink}" stroke-width="3" stroke-linejoin="round"/>`+say1(140,146,"write it, crumple it, toss it");
 return ""}
let MKN=0;
function sketch(how,who,ch){const big=!!ch;const W=280,H=150,C=ch||{kind:"abcd",list:["A","B","C","D"]},two=C.kind==="two";const mk="ar"+(++MKN);let b="";
 const lab=(i)=>two?skTxt(C.list[i],12):C.kind==="many"?LET[i]:C.list[i];
 const col=(i)=>two?(i?"#ff5a5f":"#26de81"):COL[i%8];
 const n=two?2:Math.min(C.list.length,4);
 if(how==="speak")b=(who==="solo"?kid(140,74,{c:SK.shirt[1],mouth:"open",pose:"one"}):who==="combo"?kid(110,74,{c:SK.shirt[0],mouth:"open"})+kid(170,74,{c:SK.shirt[1],mouth:"open"}):[0,1,2].map(i=>kid(50+i*90,74,{c:SK.shirt[i],mouth:"open"})).join(""))+bubble(40,8,200,big&&two?"\""+skTxt(C.list[0],14)+"!\"":"\"The answer is B!\"",15);
 else if(how==="silent")b=kid(70,56,{mouth:"shut",extra:`<path d="M18 -14 q14 -10 28 0" stroke="${SK.ink}" stroke-width="2" fill="none" stroke-dasharray="3 4"/>`})+`<circle cx="120" cy="30" r="5" fill="#fff" stroke="${SK.ink}" stroke-width="2"/><circle cx="132" cy="18" r="8" fill="#fff" stroke="${SK.ink}" stroke-width="2"/>`+bubble(138,0,70,"B...",14)+`<path d="M110 86 h40" stroke="${SK.ink}" stroke-width="3" marker-end="url(#${mk})"/>`+kid(200,56,{c:SK.shirt[1],mouth:"open"})+`<text x="140" y="150" font-size="13" font-weight="800" text-anchor="middle" font-family="Nunito,sans-serif">think, then tell a partner</text>`;
 else if(how==="sign")b=who==="solo"?kid(140,54,{pose:"one",extra:hand(24,-6,2,null,.6)}):kid(90,54,{pose:"one",extra:hand(24,-6,2,null,.6)})+kid(190,54,{c:SK.shirt[1],pose:"one",extra:hand(24,-6,1,null,.6)})+`<text x="140" y="150" font-size="13" font-weight="800" text-anchor="middle" font-family="Nunito,sans-serif">${big&&two?esc("yes = "+skTxt(C.list[0],10)+" · no = "+skTxt(C.list[1],10)):"sign your answer"}</text>`;
 else if(how==="cards"||how==="write"){const k=how==="write"?(who==="solo"?1:who==="combo"?2:3):Math.min(n,4);b=Array.from({length:k},(_,i)=>{const x=k===1?140:k===2?90+i*100:40+i*(200/Math.max(k-1,1)),j=how==="write"?[1,1,0][i]:i,cc=how==="write"?"#fff":col(j);return kid(two&&how!=="write"?[70,210][i]:x,82,{c:SK.shirt[i],pose:"hold",extra:two&&how!=="write"?card(-50,-50,100,36,cc,lab(j),12):card(-22,-46,44,32,cc,how==="write"?["B","B","A"][i]:lab(j),20)})}).join("")+(how==="write"?`<text x="140" y="16" font-size="13" font-weight="800" text-anchor="middle" font-family="Nunito,sans-serif">"Boards up!"</text>`:"")}
 else if(how==="fingers")b=Array.from({length:Math.min(n,4)},(_,i)=>hand(two?80+i*120:45+i*63,62,i+1,col(i),1)+`<text x="${two?80+i*120:45+i*63}" y="122" font-size="${two?14:18}" font-family="Lilita One,Impact,sans-serif" text-anchor="middle">${esc(two?skTxt(C.list[i],10):LET[i])}</text>`).join("");
 else if(how==="updown")b=kid(80,60,{pose:"up",c:"#26de81",extra:thumb(26,-8,true,"#a3cb38")})+kid(200,70,{sit:true,c:"#ff5a5f",extra:thumb(26,24,false,"#ff5a5f")})+`<text x="80" y="146" font-size="13" font-weight="800" text-anchor="middle" font-family="Nunito,sans-serif">stand: ${esc(big&&two?skTxt(C.list[0],12):"yes")}</text><text x="200" y="146" font-size="13" font-weight="800" text-anchor="middle" font-family="Nunito,sans-serif">sit: ${esc(big&&two?skTxt(C.list[1],12):"no")}</text>`;
 else if(how==="thermo")b=[0,1,2,3,4,5].map(i=>hand(28+i*45,60,i,["#c0392b","#ff5a5f","#ff8a3d","#ffd23f","#a3cb38","#26de81"][i],.8)+`<text x="${28+i*45}" y="116" font-size="12" font-weight="800" text-anchor="middle" font-family="Nunito,sans-serif">${big?i:["lost","fuzzy","sort of","mostly","got it","teach it"][i]}</text>`).join("");
 else if(how==="scale")b=Array.from({length:11},(_,i)=>`<rect x="${10+i*24}" y="20" width="24" height="30" fill="${i<4?"#ffd9d4":i<7?"#fff4c2":"#d4f5c6"}" stroke="${SK.ink}" stroke-width="2"/><text x="${22+i*24}" y="41" font-size="14" font-weight="900" text-anchor="middle" font-family="Nunito,sans-serif">${i}</text>`).join("")+kid(200,86,{pose:"up",extra:hand(22,-14,5,null,.5)+hand(-22,-14,3,null,.5)})+`<text x="90" y="110" font-size="13" font-weight="800" text-anchor="middle" font-family="Nunito,sans-serif">"I'm an 8: pretty sure!"</text>`;
 else if(how==="move"){b=`<rect x="8" y="6" width="264" height="138" rx="6" fill="#f5efe4" stroke="${SK.ink}" stroke-width="3"/>`;const pos=two?[[50,40],[230,40]]:[[44,30],[236,30],[44,118],[236,118]];
  pos.slice(0,two?2:Math.min(n,4)).forEach((p,i)=>{b+=card(p[0]-(two?40:18),p[1]-14,two?80:36,26,col(i),lab(i),two?11:18)});
  b+=kid(120,70,{s:.7,c:SK.shirt[0]})+kid(160,74,{s:.7,c:SK.shirt[1]})+`<path d="M110 62 L64 40 M172 66 L220 42" stroke="${SK.ink}" stroke-width="2.5" stroke-dasharray="5 5" marker-end="url(#${mk})"/>`}
 else if(how==="point"){b=`<rect x="120" y="10" width="150" height="100" rx="6" fill="#fff" stroke="${SK.ink}" stroke-width="3"/>`+Array.from({length:two?2:Math.min(n,4)},(_,i)=>card(130,18+i*(two?44:22),130,two?36:18,col(i),two?skTxt(C.list[i],16):lab(i),two?11:12)).join("")+kid(60,70,{pose:"point",extra:`<path d="M32 16 L56 ${two?-34:-30}" stroke="${SK.ink}" stroke-width="2" stroke-dasharray="3 4"/>`})}
 else if(how==="doif")b=kid(two?70:60,64,{pose:"nose"})+`<text x="${two?70:60}" y="150" font-size="13" font-weight="800" text-anchor="middle" font-family="Nunito,sans-serif">nose = ${esc(two?skTxt(C.list[0],9):"A")}</text>`+kid(two?210:140,64,{c:SK.shirt[1],pose:"hold",extra:`<path d="M-10 4 l-6 -6 M10 4 l6 -6" stroke="${SK.ink}" stroke-width="2"/>`})+`<text x="${two?210:140}" y="150" font-size="13" font-weight="800" text-anchor="middle" font-family="Nunito,sans-serif">clap = ${esc(two?skTxt(C.list[1],9):"B")}</text>`+(two?"":kid(220,64,{c:SK.shirt[2],pose:"up"})+`<text x="220" y="150" font-size="13" font-weight="800" text-anchor="middle" font-family="Nunito,sans-serif">head = C</text>`);
 else if(how==="finger")b=hand(90,70,1,null,1.4)+`<path d="M150 40 q30 -30 50 0 t40 10" stroke="#4b8bff" stroke-width="5" fill="none" stroke-linecap="round" stroke-dasharray="2 8"/><text x="200" y="110" font-size="46" font-family="Lilita One,Impact,sans-serif" text-anchor="middle" fill="#4b8bff" opacity=".7">${esc(two?"✓":"B")}</text><text x="140" y="144" font-size="13" font-weight="800" text-anchor="middle" font-family="Nunito,sans-serif">write it on your palm or in the air</text>`;
 else if(how==="click")b=`<rect x="70" y="8" width="160" height="104" rx="8" fill="#fff" stroke="${SK.ink}" stroke-width="3"/>`+Array.from({length:two?2:Math.min(n,4)},(_,i)=>card(two?82+i*74:80+i*36,two?40:46,two?66:32,40,col(i),two?skTxt(C.list[i],8):lab(i),two?11:16)).join("")+kid(40,74,{pose:"point"})+`<circle cx="${two?115:96}" cy="60" r="10" fill="none" stroke="#ff5a5f" stroke-width="3"/>`;
 else b=more(how);
 return `<svg viewBox="0 0 ${W} ${H+6}" class="sketch" role="img" aria-label="${esc((WAYS[how]||{}).n||how)}"><defs><marker id="${mk}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="${SK.ink}"/></marker></defs>${b}</svg>`}
function whoSketch(w){let b="";
 if(w==="all")b=[0,1,2,3].map(i=>kid(36+i*70,64,{c:SK.shirt[i],pose:"up",mouth:"open",s:.9})).join("");
 else if(w==="combo")b=kid(40,64,{s:.85})+kid(90,64,{c:SK.shirt[1],s:.85,mouth:"open"})+`<path d="M52 30 q14 -16 26 0" stroke="${SK.ink}" stroke-width="2" fill="none"/>`+kid(190,64,{c:SK.shirt[2],s:.85,mouth:"open"})+kid(240,64,{c:SK.shirt[3],s:.85})+`<path d="M202 30 q14 -16 26 0" stroke="${SK.ink}" stroke-width="2" fill="none"/>`;
 else b=[0,1,3].map(i=>kid(36+i*70,70,{c:"#cfd8dc",s:.8})).join("")+`<circle cx="176" cy="58" r="44" fill="#ffd60a" opacity=".55"/>`+kid(176,58,{c:SK.shirt[1],pose:"one",mouth:"open"});
 return `<svg viewBox="0 0 280 130" class="sketch sm" aria-hidden="true">${b}</svg>`}
const pic=(k,who,q)=>sketch(k,who||WAYS[k].w[0],q&&{kind:two(q,k)?"two":"abcd",list:q.O?(q.k==="tf"?q.L:LET.slice(0,Math.min(q.n,4)).split("")):["1","2","3","4"]});

/* ---------- playing ---------- */
let G=null,tm=0;
const stop=()=>{clearTimeout(tm);G=null;const p=$("#cprt");if(p)p.remove();box(null)};
const br=t=>esc(t||"").replace(/\n/g,"<br>");
const RK=ST.SK+"-otr",ROST=ST.SK+"-otr-names"; /* names stay on this device only */
const own=d=>ST.canEdit()&&!d.ready&&ST.API;
const mine=d=>Object.assign({off:[],who:["all","combo"],think:5},d.ready?{}:null,own(d)||d.ow?d.ow:ST.get(RK,null));
const names=()=>ST.get(ROST,"").split(/[\n,]+/).map(x=>x.trim()).filter(Boolean);
function respond(d,el){stop();const L=d.blocks.filter(b=>!ST.gap(b)&&!T[b.k].p);G={d,el,L,i:-1,O:mine(d),used:{},hist:[],s:0,max:0,ph:"setup",left:[],size:ST.get(RK+"-size",20)};setup()}
const frame=(h,foot,cls)=>{PLAY.paint(G.el,`<div class="ho rsp ${cls||""}" style="${ST.themeCss(G.d)}"><div class="hb"><button type="button" class="b" data-r="quit">${IC.x}<span>${G.ph==="setup"?"Leave":"End"}</span></button><b class="ht">${esc(G.d.t||"Ways to respond")}</b>${G.max?`<span class="hc">Class points <b>${G.s.toLocaleString()}</b></span>`:""}<button type="button" class="ib" data-r="full" title="Full screen" aria-label="Full screen">${IC.full}</button></div><div class="hm">${h}</div><div class="hf">${foot||""}</div></div>`);G.el.onclick=tap;document.onkeydown=keys};
const yel=(k,t)=>`<button type="button" class="b yel lg" data-r="${k}">${t}</button>`;
function setup(){const O=G.O,qs=G.L.filter(b=>T[b.k].q||b.k==="talk"),skip=G.d.blocks.length-G.L.length,y=($(".hm",G.el)||{}).scrollTop||0;
 frame(`<div class="rset"><h1>How will students answer?</h1><p>Each question picks one of these ways and shows students what to do. Tap any you don't want today. A way only comes up when it fits the question.</p>
 ${qs.length?"":`<p class="msg">${G.d.blocks.length?"This game has no finished questions that work without phones.":"This game has no questions yet."}</p>`}${skip&&qs.length?`<p class="msg">${skip} ${skip===1?"block is":"blocks are"} skipped: unfinished, or a party round that needs phones.</p>`:""}
 <div class="wgs">${GR.map(g=>`<section><h2>${g}</h2><div class="wgr">${Object.keys(WAYS).filter(k=>WAYS[k].g===g).map(k=>`<button type="button" class="wy" data-r="way" data-v="${k}" aria-pressed="${!O.off.includes(k)}">${pic(k)}<b>${WAYS[k].n}</b></button>`).join("")}</div></section>`).join("")}
 <section class="wop"><h2>Who answers</h2><div class="wgr">${Object.keys(WHO).map(k=>`<button type="button" class="wy ww" data-r="who" data-v="${k}" aria-pressed="${O.who.includes(k)}">${whoSketch(k)}<b>${WHO[k][0]}</b><span>${WHO[k][1]}</span></button>`).join("")}</div></section>
 <section class="wop"><h2>Think time first</h2><div class="seg" role="group" aria-label="Think time">${[0,3,5,10,20,30].map(s=>`<button type="button" data-r="think" data-v="${s}" aria-pressed="${O.think===s}">${s?s+" sec":"None"}</button>`).join("")}</div>
 ${O.who.includes("solo")?`<label class="rn1"><b>Class list, for picking one student</b><textarea class="in" rows="3" data-names placeholder="One name per line. Leave it empty to pick a number.">${esc(ST.get(ROST,""))}</textarea><span class="hint2">Names stay on this device. They are never sent to your sheet.</span></label>${names().length?"":`<label class="sl">How many students<input type="number" min="2" max="60" data-size value="${G.size}"></label>`}`:""}</section></div>
 <p class="crd">Ways to respond adapted from the OTR Mini Poster by the St. Croix River Education District (CC BY-NC-SA 4.0).</p></div>`,`<a class="b lg" href="#cards/for-${esc(G.d.id)}">Print cards for this game</a><span class="gr"></span>${qs.length?yel("start","Start"):""}`,"rs0");$(".hm",G.el).scrollTop=y}
function keep(){const d=G.d,v={off:G.O.off,who:G.O.who,think:G.O.think};if(own(d)){const n=ST.doc(d.id);if(n){n.ow=v;ST.saveDoc(n)}}else ST.put(RK,v)}
/* a way and a who for this question: ways that fit, the ones used least first */
function choose(b,q,not){const O=G.O;let who=O.who.length?O.who:["all"],W=Object.keys(WAYS).filter(k=>WAYS[k].f(q)),on=W.filter(k=>!O.off.includes(k)&&WAYS[k].w.some(x=>who.includes(x)));G.fell=0;
 if(b.how&&W.includes(b.how)&&!not)on=[b.how];else{if(!on.length){on=W.filter(k=>WAYS[k].w.some(x=>who.includes(x)));if(!on.length)on=W;G.fell=1}const r=on.filter(k=>k!==(not||G.last));if(r.length)on=r;const m=Math.min(...on.map(k=>G.used[k]||0));on=on.filter(k=>(G.used[k]||0)===m)}
 const k=pickOne(on),w=WAYS[k].w.filter(x=>who.includes(x)),pool=(w.length?w:WAYS[k].w).flatMap(x=>Array({all:3,combo:2,solo:1}[x]).fill(x));return [k,pickOne(pool)]}
function next(){clearTimeout(tm);G.i++;if(G.i>=G.L.length)return end();const b=G.L[G.i];
 if(!T[b.k].q&&b.k!=="talk"){G.ph="slide";return frame(`<div class="sl2 k-${b.k}">${PLAY.still(b)}</div>`,step()+yel("next",G.i===G.L.length-1?"Finish":"Next"))}
 G.ord=["pick","tf","poll","order"].includes(b.k)?PLAY.opts(b,!G.d.keep):null;G.q=look(b,G.ord);newWay();}
function newWay(not){const b=G.L[G.i];[G.way,G.who]=choose(b,G.q,not);G.used[G.way]=(G.used[G.way]||0)+1;G.last=G.way;extra();G.ph="think";G.n=G.O.think;G.n?(draw(),tick()):(G.ph="go",draw())}
function extra(){G.ex=G.who==="combo"?pickOne(PAIR.filter(x=>x!==G.ex)):G.who==="solo"&&G.way!=="whip"?student():""}
function student(){const R=names().length?names():[...Array(+G.size||20).keys()].map(i=>"Student "+(i+1));if(!(G.left=G.left.filter(x=>R.includes(x))).length)G.left=R.slice();const w=pickOne(G.left);G.left=G.left.filter(x=>x!==w);return w}
const step=()=>`<span class="stp2">${G.i+1} of ${G.L.length}</span>`;
function tick(){clearTimeout(tm);tm=setTimeout(()=>{if(!G||G.ph!=="think")return;G.n--;if(G.n>0){const c=$("#rthink",G.el);if(c)c.textContent=G.n;PLAY.beep("tick");tick()}else go()},1000)}
function go(){clearTimeout(tm);G.ph="go";if(G.way==="roulette")G.num=1+Math.floor(Math.random()*4);PLAY.beep("go");draw()}
const choices=(b,done)=>{const q=G.q;if(b.k==="order")return done?`<ol class="ops ord rv">${b.o.filter(x=>x.trim()).map((t,k)=>`<li class="op ok" style="--c:${COL[k]}"><i>${k+1}</i><span>${br(t)}</span></li>`).join("")}</ol>`:`<div class="ops">${G.ord.map((o,k)=>`<div class="op" style="--c:${COL[k]}"><i>${LET[k]}</i><span>${br(o.t)}</span></div>`).join("")}</div>`;
 if(q.O)return `<div class="ops n${q.n}${done?" rv":""}">${G.ord.map((o,k)=>{const r=done&&b.k!=="poll"&&(b.c||[]).includes(o.i),t=tag(q,G.way,k);return `<${G.way==="click"&&!done?'button type="button" data-r="hit"':"div"} class="op ${done&&b.k!=="poll"?r?"ok":"no":""}" style="--c:${tint(q,G.way,k)}"><i class="${String(t).length>1?"wd1":""}">${t}</i><span>${br(o.t)}</span>${r?`<u class="ck1">${IC.check}</u>`:""}</${G.way==="click"&&!done?"button":"div"}>`}).join("")}</div>`;
 if(done&&["type","list"].includes(b.k)&&PLAY.right(b))return `<p class="big ans">${esc(PLAY.right(b))}</p>`;if(b.k==="scale")return done&&ST.SCORED(b)?`<p class="big ans">${esc(b.v)}</p>`:`<div class="nline"><span>${esc(b.min)}</span><i></i><span>${esc(b.max)}</span></div>`;
 if(b.k==="list"&&!done)return `<p class="tip">Name ${b.n}</p>`;return ""};
function draw(){const b=G.L[G.i],W=WAYS[G.way],q=G.q,th=G.ph==="think",last=G.i===G.L.length-1;
 frame(`<div class="rq"><div class="qs">${PLAY.qtop(b,"h1")}${choices(b)}</div><aside class="rway${th?"":" go"}"><p class="rwho">${WHO[G.who][0]}</p><h2>${W.n}</h2><div class="rpic">${pic(G.way,G.who,q)}</div><p class="rsay">${esc(W.s(q,G.who))}</p>${G.who==="combo"&&G.way!=="roulette"?`<p class="rex">Talk it over first. ${esc(G.ex)}</p>`:G.who==="solo"&&G.ex?`<p class="rex">Up next: <b>${esc(G.ex)}</b></p>`:""}
 <div class="rcue" role="status">${th?`<span id="rthink">${G.n}</span><b>Think quietly</b>`:`<b class="rgo">${W.go}${G.way==="roulette"?" Number "+G.num+".":""}</b>`}</div>${G.fell?'<p class="rfell">None of the ways you picked fit this question, so it used this one.</p>':""}</aside></div>`,
 `${step()}<span class="gr"></span><button type="button" class="ib" data-r="say" title="Read it out loud" aria-label="Read it out loud">${IC.say}</button>${G.who==="combo"&&G.way!=="roulette"?'<button type="button" class="b" data-r="mix">New partners</button>':G.who==="solo"&&G.ex?'<button type="button" class="b" data-r="mix">Pick someone else</button>':""}<button type="button" class="b" data-r="spin">Different way</button>${th?yel("go","Go now"):ST.SCORED(b)||b.why?yel("show","Show the answer"):yel("next",last?"Finish":"Next")}`,"isq");G.shown=0}
const HOW=[[1,"Everyone"],[.75,"Most"],[.4,"Some"],[0,"Not yet"]];
function log(b,v){const h={i:G.i,q:b.q,way:G.way,v};G.hist=G.hist.filter(x=>x.i!==G.i).concat(h);const S=x=>1000*(G.L[x.i].pts===2?2:1),R=G.hist.filter(x=>x.v!=null);G.s=Math.round(R.reduce((a,x)=>a+x.v*S(x),0));G.max=R.reduce((a,x)=>a+S(x),0)}
function reveal(){clearTimeout(tm);const b=G.L[G.i],h=G.hist.find(x=>x.i===G.i),sc=ST.SCORED(b);G.ph="reveal";if(!h)PLAY.beep("end");
 frame(`<div class="qs">${PLAY.qtop(b,"h1",PLAY.gapA&&PLAY.gapA(b))}${choices(b,1)}${PLAY.said(b)}${sc?`<div class="got"><p>How many had it?</p>${HOW.map(([v,t])=>`<button type="button" class="tb2 ${h&&h.v===v?"got":""}" style="--c:${v===1?"#8fe0a6":v>.5?"#d3ec8f":v?"#ffe08a":"#ffc2ab"}" data-r="had" data-v="${v}" aria-pressed="${!!(h&&h.v===v)}">${t}</button>`).join("")}</div>`:""}</div>`,step()+'<span class="gr"></span>'+yel("next",G.i===G.L.length-1?"Finish":"Next"))}
function end(){G.ph="end";PLAY.beep("win");const n=G.hist.length,again=G.hist.filter(h=>h.v!=null&&h.v<.5),used=[...new Set(G.hist.map(h=>h.way))];
 frame(`<div class="en"><h1>${G.max?G.s.toLocaleString()+" class points":"That's all"}</h1><p class="tip">${n} ${n===1?"chance":"chances"} to respond${G.max?`, out of ${G.max.toLocaleString()} points`:""}</p>${used.length?`<div class="hard"><h2>Ways you answered</h2><div class="wgr">${used.map(k=>`<div class="wy">${pic(k)}<b>${WAYS[k].n}</b></div>`).join("")}</div></div>`:""}${again.length?`<div class="hard"><h2>Teach these again</h2>${again.map(h=>`<p>${br(h.q)}</p>`).join("")}</div>`:""}</div>`,`<button type="button" class="b" data-r="copy">Copy results</button><span class="gr"></span><button type="button" class="b yel lg" data-r="again">Play again</button>`)}
function keys(e){if(!G||$(".mo")||/INPUT|TEXTAREA|BUTTON|A|SELECT/.test(document.activeElement.tagName))return;if(e.key===" "||e.key==="ArrowRight"){const b=$(".hf .yel",G.el);if(b&&G.ph!=="setup"&&G.ph!=="end"){e.preventDefault();b.click()}}}
function leave(){const d=G.d;location.hash=own(d)&&d.otr?"edit/"+d.id:"open/"+d.id}
function tap(e){const t=e.target.closest("[data-r]");if(!t||!G)return;const k=t.dataset.r,v=t.dataset.v,O=G.O,flip=(a,x)=>a.includes(x)?a.filter(y=>y!==x):a.concat(x);
 if(k==="quit")return G.ph==="setup"||G.ph==="end"?leave():G.hist.length?end():leave();
 if(k==="full")return document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen().catch(()=>{});
 if(k==="way"){O.off=flip(O.off,v);keep();t.setAttribute("aria-pressed",!O.off.includes(v));return}
 if(k==="who"){const n=flip(O.who,v);if(!n.length)return ST.toast("Keep at least one.");O.who=n;keep();return setup()}
 if(k==="think"){O.think=+v;keep();return setup()}
 if(k==="start"||k==="next"){if(k==="next"&&G.L[G.i]&&["go","reveal"].includes(G.ph)&&!G.hist.some(h=>h.i===G.i))log(G.L[G.i],null);return next()}
 if(k==="go")return go();if(k==="show")return reveal();if(k==="hit"){$$(".op",G.el).forEach(x=>x.classList.toggle("mine",x===t));return}
 if(k==="spin"){G.used[G.way]--;return newWay(G.way)}
 if(k==="mix"){extra();const x=$(".rex",G.el);if(x)x.innerHTML=G.who==="combo"?"Talk it over first. "+esc(G.ex):`Up next: <b>${esc(G.ex)}</b>`;return}
 if(k==="had"){log(G.L[G.i],+v);return reveal()}
 if(k==="say"){const b=G.L[G.i];return ST.speak(b.q+". "+(G.q.O?G.ord.map((o,i)=>(G.q.k==="tf"?"":LET[i]+", ")+o.t).join(". ")+". ":"")+WAYS[G.way].s(G.q,G.who))}
 if(k==="copy")return ST.copy("Question\tWay to respond\tHow many had it\n"+G.hist.map(h=>[h.q.replace(/\s+/g," "),WAYS[h.way].n,h.v==null?"":HOW.find(x=>x[0]===h.v)[1]].join("\t")).join("\n"),"Results copied. Paste them into a sheet.");
 if(k==="again")respond(ST.doc(G.d.id)||G.d,G.el)}
document.addEventListener("input",e=>{if(!G||G.ph!=="setup")return;if(e.target.dataset.names!==undefined)ST.put(ROST,e.target.value);if(e.target.dataset.size!==undefined){G.size=Math.max(2,Math.min(60,+e.target.value||20));ST.put(RK+"-size",G.size)}});

/* ---------- response cards ----------
   card = {id, t words, s small words, c color, f filled (1) or just an edge (0), img picture or ic drawing, p where things sit}
   p = {pic:[x,y,width], t:[x,y,size], s:[x,y,size]}: x and y are the middle, in % of the card; sizes are % of its short side */
const K=(t,c,x)=>Object.assign({t,c,f:1},x);
const hands=n=>`<svg viewBox="-30 -30 60 62">${hand(0,0,n,null,1)}</svg>`,kidS=o=>`<svg viewBox="-34 -28 68 104">${kid(0,0,o)}</svg>`;
const qd=[["#e4574b","High energy","Unpleasant"],["#ffd23f","High energy","Pleasant"],["#5b8def","Low energy","Unpleasant"],["#5dbb63","Low energy","Pleasant"]];
function art(k){const [a,b]=k.split(":");
 if(a==="way")return WAYS[b]?pic(b):"";if(a==="hand")return hands(+b);
 if(a==="thumb")return `<svg viewBox="-20 -20 40 40">${thumb(0,0,b!=="down","#ffffff").replace("<g transform=\"translate(0 0)",`<g transform="translate(0 0)${b==="mid"?" rotate(-90)":""}`)}</svg>`;
 if(a==="kid")return kidS({stand:{pose:"up"},sit:{sit:1,c:SK.shirt[1]},nose:{pose:"nose"},clap:{pose:"hold",c:SK.shirt[1]},head:{pose:"up",c:SK.shirt[2]},still:{c:SK.shirt[3]}}[b]);
 if(a==="lines")return `<svg viewBox="0 0 100 74">${[14,32,50,68].map(y=>`<path d="M2 ${y}h96" stroke="#13201f" stroke-width=".7"/>${y<68?`<path d="M2 ${y+9}h96" stroke="#7a8c89" stroke-width=".5" stroke-dasharray="2 2"/>`:""}`).join("")}</svg>`;
 if(a==="hundred")return `<svg viewBox="0 0 110 92">${[...Array(101).keys()].map(n=>{const r=n?Math.floor((n-1)/10)+1:0,c=n?(n-1)%10:0;return `<rect x="${c*11+.5}" y="${r*8.3+.4}" width="10" height="7.500" rx="1" fill="${n%10?"#fff":"#ffe08a"}" stroke="#13201f" stroke-width=".4"/><text x="${c*11+5.5}" y="${r*8.3+5.8}" font-size="4.6" font-weight="900" text-anchor="middle" font-family="Nunito,sans-serif" fill="#13201f">${n}</text>`}).join("")}</svg>`;
 if(a==="mood")return `<svg viewBox="0 0 100 100">${qd.map((q,i)=>`<rect x="${(i%2)*50+.5}" y="${(i>>1)*50+.5}" width="49" height="49" rx="3" fill="${q[0]}" stroke="#13201f" stroke-width="1"/><text x="${(i%2)*50+25}" y="${(i>>1)*50+24}" font-size="6" font-weight="900" text-anchor="middle" font-family="Nunito,sans-serif" fill="#13201f">${q[1]}</text><text x="${(i%2)*50+25}" y="${(i>>1)*50+32}" font-size="6" font-weight="900" text-anchor="middle" font-family="Nunito,sans-serif" fill="#13201f">${q[2]}</text>`).join("")}</svg>`;
 return ""}
const GN="#7fe0a0",RD="#ff8f7a";
const SETS=[
 ["abcd","A, B, C, D","One letter on each card, each its own color.",{sz:4},()=>[0,1,2,3].map(i=>K(LET[i],COL[i]))],
 ["tf","True and False","Green and red. Prints back to back, like your OTR kit.",{sz:4,two:1,n:2},()=>[K("True",GN),K("False",RD)]],
 ["yn","Yes and No","Green and red. Prints back to back, like your OTR kit.",{sz:4,two:1,n:2},()=>[K("Yes",GN),K("No",RD)]],
 ["agree","Agree or Disagree","Three cards, with one for not sure.",{sz:4},()=>[K("Agree",GN),K("Disagree",RD),K("Not sure","#ffe08a")]],
 ["thumbs","Thumbs","Up, down and in the middle.",{sz:4},()=>[K("Up",GN,{ic:"thumb:up"}),K("Down",RD,{ic:"thumb:down"}),K("Middle","#ffe08a",{ic:"thumb:mid"})]],
 ["stand","Stand and Sit signs","Two big signs to hold up.",{sz:2},()=>[K("Stand","#ffe08a",{ic:"kid:stand"}),K("Sit","#9fdfe8",{ic:"kid:sit"})]],
 ["corner","Corner signs","Post one in each corner of the room.",{sz:1,wide:1},()=>[0,1,2,3].map(i=>K(LET[i],COL[i],{s:"Corner "+LET[i]}))],
 ["five","Fist to five","How well do you get it?",{sz:6},()=>["I'm lost","It's fuzzy","I sort of get it","I mostly get it","I got it","I could teach it"].map((t,i)=>K(t,["#f0a49a",RD,"#ffbd8a","#ffe08a","#cfe58a",GN][i],{ic:"hand:"+i}))],
 ["fingers","Finger cards","1 to 4 fingers, for A to D.",{sz:4},()=>[0,1,2,3].map(i=>K(LET[i],COL[i],{ic:"hand:"+(i+1)}))],
 ["ten","0 to 10","A number on each card.",{sz:12},()=>[...Array(11).keys()].map(i=>K(String(i),i<4?RD:i<7?"#ffe08a":GN))],
 ["action","Action cards","Do an action to show the answer.",{sz:4},()=>["nose","clap","head","still"].map((k,i)=>K(ACTS[i],COL[i],{ic:"kid:"+k,s:"means "+LET[i]}))],
 ["board","Writing board","Blank on one side, writing lines on the other. Laminate it.",{sz:1,wide:1,two:1},()=>[K("","#ffffff"),K("","#ffffff",{ic:"lines",p:{pic:[50,50,124]}})]],
 ["sheet","0 to 100 and feelings","Numbers on one side, the four feelings colors on the other.",{sz:1,wide:1,two:1},()=>[K("","#ffffff",{ic:"hundred",p:{pic:[50,50,112]}}),K("","#ffffff",{ic:"mood",p:{pic:[50,50,94]}})]],
 ["ways","Ways to respond","For you to hold up: one card for each way to answer.",{sz:4},()=>Object.keys(WAYS).map(k=>({t:WAYS[k].n,c:"#ffd60a",f:0,ic:"way:"+k,p:{pic:[50,40,90]}}))]];
const fresh=k=>{const S=SETS.find(x=>x[0]===k);return {id:uid(),kind:"cards",t:S[1],blocks:[],cards:S[4]().map(c=>Object.assign(c,{id:uid()})),ps:Object.assign({n:1,cut:1},S[3])}};
/* the cards one game needs: its letters, True and False, numbers */
function fromGame(d){const B=d.blocks.filter(b=>!ST.gap(b)&&!T[b.k].p).map(b=>look(b)),n=Math.max(0,...B.filter(q=>q.O&&q.k!=="tf").map(q=>q.n)),hi=Math.max(-1,...B.filter(nums).map(q=>q.hi)),o=[];for(let i=0;i<n;i++)o.push(K(LET[i],COL[i]));if(B.some(q=>q.k==="tf"))o.push(K("True",GN),K("False",RD));if(hi>=0)for(let i=0;i<=hi;i++)o.push(K(String(i),i<hi/3?RD:i<hi*2/3?"#ffe08a":GN));return o.map(c=>Object.assign(c,{id:uid()}))}
function answersOf(d){const S=new Map();d.blocks.filter(b=>!T[b.k].p).forEach(b=>{(b.k==="tf"?b.o:["pick","poll","order"].includes(b.k)?b.o:b.k==="type"?b.a.slice(0,1):b.k==="list"?ST.answers(b).map(x=>x[0]):[]).forEach(x=>{const t=x.trim();if(t&&!S.has(ST.norm(t)))S.set(ST.norm(t),t)})});return [...S.values()].map((t,i)=>K(t,COL[i%8],{id:uid(),f:0}))}

const LAY={1:[1,1],2:[1,2],4:[2,2],6:[2,3],8:[2,4],9:[3,3],12:[3,4]};
const grid=p=>{const [a,b]=LAY[p.sz]||LAY[4];return p.wide?{c:b,r:a,w:10,h:7.5}:{c:a,r:b,w:7.5,h:10}},shape=p=>{const g=grid(p);return (g.w/g.c)/(g.h/g.r)};
const tsize=t=>{const n=Math.max(...String(t).split(/\s+/).map(x=>x.length),1),l=String(t).length;return l<2?66:/^\d\d$/.test(t)?54:Math.min(34,Math.max(7,Math.min(130/n,l>40?9:l>22?12:l>12?16:34)))};
function lay(c,ar){const P=c.p||{},pc=c.img||c.ic,s=String(c.s||"").trim(),t=String(c.t||"").trim();return {pic:P.pic||(/^kid/.test(c.img?"":c.ic||"")?[50,s?35:38,s?33:37]:[50,t||s?40:50,t||s?60:80]),t:P.t||[50,pc?(s?73:83):(s?44:50),pc?Math.min(t.length<2?24:s?13:16,tsize(t)):s?tsize(t)*.86:tsize(t)],s:P.s||[50,pc?92:87,s.length>22?6:8]}}
/* one card. ed = it can be typed on and moved */
function face(c,ed){const L=lay(c),im=c.img?`<img src="${esc(ST.src(c.img))}" alt="" draggable="false" referrerpolicy="no-referrer">`:c.ic?art(c.ic):"",at=(k,x)=>`style="left:${L[k][0]}%;top:${L[k][1]}%;${x}"`,h=ed?'<span class="hz" data-hz title="Drag to change the size"></span>':"";
 const tx=(k,ph)=>ed||String(c[k]||"").trim()?`<div class="ct1 ${k==="t"?"big3":"sm3"}" data-part="${k}" ${at(k,`font-size:${L[k][2]}cqmin`)}>${ed?`<div class="tx3" contenteditable="plaintext-only" spellcheck="true" data-ct="${k}" data-ph="${ph}" role="textbox" aria-label="${ph}">${esc(c[k]||"")}</div>`:`<div class="tx3">${br(c[k])}</div>`}${h}</div>`:"";
 return `<div class="fc3${c.f?"":" edge"}" style="--c:${esc(c.c||"#ffffff")}">${im?`<div class="cp3" data-part="pic" ${at("pic",`width:${L.pic[2]}cqmin`)}>${im}${h}</div>`:""}${tx("t","Words")}${tx("s","Small words")}</div>`}

let D=null,SEL="",UN=[],BX=null;
const save=()=>ST.saveDoc(D),find=id=>D.cards.find(c=>c.id===id);
function snap(){const s=JSON.stringify(D);if(UN[UN.length-1]!==s)UN.push(s);if(UN.length>60)UN.shift()}
function change(f){snap();f();save();cards()}
function undo(){const now=JSON.stringify(D);let s=UN.pop();while(s&&s===now)s=UN.pop();if(!s)return ST.toast("Nothing left to undo.");D=JSON.parse(s);save();cards();const n=$("#ctn");if(n)n.value=D.t}

/* all the sets */
function shelf(app){stop();D=null;document.title="Response cards · "+C.title;const M=ST.docs().filter(d=>d.kind==="cards").sort((a,b)=>(b.up||0)-(a.up||0)),tile=(cs,p)=>`<div class="stk${shape(p)>1?" wide2":""}" style="--a:${shape(p)}">${cs.slice(0,shape(p)>1?2:3).map(c=>`<div class="cdv">${face(c)}</div>`).join("")}</div>`;
 app.className="home crds";app.innerHTML=`<header class="hd"><a class="b" href="#">${IC.back}${esc(C.title)}</a><h1>Response cards</h1></header><main class="hw">
 ${M.length?`<h2 class="ch2">My sets</h2><div class="cards">${M.map(d=>`<article class="cd" data-id="${esc(d.id)}"><button type="button" class="cv" data-c="open" aria-label="Open ${esc(d.t||"Untitled")}">${tile(d.cards,d.ps)}</button><div class="ct"><h3>${esc(d.t||"Untitled")}</h3><small>${d.cards.length} ${d.cards.length===1?"card":"cards"}</small></div><div class="ca"><button type="button" class="b yel" data-c="print">Print</button><button type="button" class="b" data-c="open">Edit</button><button type="button" class="ib" data-c="dup" title="Make a copy" aria-label="Make a copy">${IC.copy}</button><button type="button" class="ib" data-c="del" title="Delete" aria-label="Delete">${IC.trash}</button></div></article>`).join("")}</div>`:""}
 <h2 class="ch2">Start with one of these</h2><p class="lead">Print one as it is, or change it first. Changing one makes your own copy. For cards that match a game, open the game and choose Response cards.</p><div class="cards">${SETS.map(S=>`<article class="cd" data-set="${S[0]}"><button type="button" class="cv" data-c="use" aria-label="Change ${S[1]}">${tile(S[4](),S[3])}</button><div class="ct"><h3>${S[1]}</h3><p>${S[2]}</p></div><div class="ca"><button type="button" class="b yel" data-c="print">Print</button><button type="button" class="b" data-c="use">Change it</button></div></article>`).join("")}
 <article class="cd" data-set="blank"><button type="button" class="cv" data-c="use" aria-label="Start from scratch"><span>${IC.plus}</span></button><div class="ct"><h3>Start from scratch</h3><p>One empty card. Add as many as you like.</p></div><div class="ca"><button type="button" class="b" data-c="use">Start</button></div></article></div>
 <p class="crd">Card sets based on the OTR Classroom Kit by the St. Croix River Education District (CC BY-NC-SA 4.0).</p></main>`;
 app.onclick=async e=>{const t=e.target.closest("[data-c]"),a=t&&t.closest(".cd");if(!a||!location.hash.startsWith("#cards"))return;const k=t.dataset.c,s=a.dataset.set,d=s?(s==="blank"?{id:uid(),kind:"cards",t:"",blocks:[],cards:[K("","#ffffff",{id:uid(),f:0})],ps:{sz:4,n:1,cut:1}}:fresh(s)):clone(ST.doc(a.dataset.id));
  if(k==="print")return s&&d.ps.two||d.ps.n>1?ask(d):print(d);if(k==="use"){ST.saveDoc(d);location.hash="cards/"+d.id}
  if(k==="open")location.hash="cards/"+d.id;if(k==="dup"){d.id=uid();d.t=(d.t||"Untitled")+" (copy)";ST.saveDoc(d);shelf(app)}
  if(k==="del"){ST.delDoc(d.id);shelf(app);ST.toast(`Deleted “${d.t||"Untitled"}”.`,"Undo",()=>{ST.saveDoc(d);if(location.hash==="#cards")shelf(app)})}}}
/* printing straight from the list: how many */
function ask(d){const m=MK.modal(`<h2>Print ${esc(d.t)}</h2><div class="set">${ctl(d.ps)}</div><p class="hint" data-sum></p><div class="row end"><button type="button" class="b" data-x>Not now</button><button type="button" class="b yel" data-ok>Print</button></div>`,"small"),u=()=>$("[data-sum]",m).textContent=sum(d);u();m.addEventListener("change",e=>{read(e.target,d.ps);u()});m.addEventListener("input",e=>{if(e.target.type==="number"){read(e.target,d.ps);u()}});$("[data-ok]",m).onclick=()=>{m.remove();print(d)}}
const ctl=p=>`<label class="sl">Size<select data-ps="sz">${Object.keys(LAY).map(n=>`<option value="${n}" ${+p.sz===+n?"selected":""}>${n==="1"?"Whole page":n+" to a page"}</option>`).join("")}</select></label><label class="sl">Paper<select data-ps="wide"><option value="0">Tall</option><option value="1" ${p.wide?"selected":""}>Wide</option></select></label><label class="sl">How many sets<input type="number" min="1" max="60" data-ps="n" value="${p.n||1}"></label><label class="ck"><input type="checkbox" data-ps="two" ${p.two?"checked":""}>Back to back</label><label class="ck"><input type="checkbox" data-ps="cut" ${p.cut?"checked":""}>Cut lines</label><label class="ck"><input type="checkbox" data-ps="hole" ${p.hole?"checked":""}>Mark for a ring</label>`;
function read(t,p){const k=t.dataset.ps;if(!k)return 0;p[k]=t.type==="checkbox"?(t.checked?1:0):k==="n"?Math.max(1,Math.min(60,Math.round(+t.value)||1)):+t.value;return 1}
const pairs=d=>{const o=[],s=d.ps.two?2:1;for(let n=0;n<(d.ps.n||1);n++)for(let i=0;i<d.cards.length;i+=s)o.push([d.cards[i],d.cards[i+1]]);return o};
function sum(d){const g=grid(d.ps),n=Math.ceil(pairs(d).length/(g.c*g.r)),t=d.ps.two;return `${n} ${n===1?"sheet":"sheets"} of paper.`+(t?` Each card has the next one on its back. In the print box, turn on two-sided and pick “flip on ${d.ps.wide?"short":"long"} edge”.`:"")+(t&&d.cards.length%2?" The last card has a blank back.":"")}
async function print(d){let p=$("#cprt");if(p)p.remove();const g=grid(d.ps),per=g.c*g.r,L=pairs(d),pg=[],cell=(c,bk)=>`<div class="pc">${c?`<div class="cdv">${face(c)}</div>${d.ps.hole?`<i class="hol${bk?" bk":""}"></i>`:""}`:""}</div>`,page=(a,bk)=>`<div class="pp${d.ps.cut?" cut":""}">${a.map(c=>cell(c,bk)).join("")}</div>`;
 for(let i=0;i<L.length;i+=per){const a=L.slice(i,i+per);while(a.length<per)a.push([]);pg.push(page(a.map(x=>x[0])));if(d.ps.two){const b=[];for(let r=0;r<g.r;r++)for(let c=g.c-1;c>=0;c--)b.push(a[r*g.c+c][1]);pg.push(page(b,1))}}
 p=document.createElement("div");p.id="cprt";p.innerHTML=`<style>@page{size:letter ${d.ps.wide?"landscape":"portrait"};margin:.5in}#cprt .pp{width:${g.w}in;height:${g.h-.02}in;grid-template-columns:repeat(${g.c},1fr);grid-template-rows:repeat(${g.r},1fr)}</style>${pg.join("")}`;document.body.appendChild(p);
 const im=$$("img",p);if(im.length)ST.toast("Getting the pictures ready…");await Promise.race([Promise.all(im.map(i=>i.decode?i.decode().catch(()=>{}):0).concat(document.fonts?document.fonts.ready:0)),new Promise(r=>setTimeout(r,8000))]);const o=document.title;document.title=d.t||"Response cards";window.print();document.title=o}

/* the editor */
async function edit(app,id){stop();const g=id.startsWith("for-")?id.slice(4):"";let src=null;D=ST.doc(g?"c-"+g:id);
 if(g){src=await ST.find(g);if(!src){location.hash="cards";return}if(!D){const cs=fromGame(src);D={id:"c-"+g,kind:"cards",t:"Cards for "+(src.t||"my game"),blocks:[],cards:cs.length?cs:[K("","#ffffff",{id:uid(),f:0})],ps:{sz:4,n:1,cut:1},g}}}
 if(!D||D.kind!=="cards"){location.hash="cards";return}D=clone(D);SEL="";UN=[];document.title=(D.t||"Response cards")+" · "+C.title;const gid=D.g||g;
 app.className="crds";app.innerHTML=`<header class="tb"><a class="b" href="${gid?"#open/"+esc(gid):"#cards"}">${IC.back}<span>${gid?"The game":"All cards"}</span></a><label class="nm"><input id="ctn" maxlength="95" placeholder="Name these cards" aria-label="Name" value="${esc(D.t)}"></label><span class="sv" id="sv" role="status"></span><button type="button" class="ib" data-c="undo" title="Undo" aria-label="Undo">${IC.undo}</button>${gid?'<a class="b" href="#cards">All cards</a>':""}<button type="button" class="b yel" data-c="print">Print</button></header>
 <div class="pbar"><div class="set" id="ctl">${ctl(D.ps)}</div><p class="hint" id="csum"></p></div><main class="cpage"><p class="lead">Tap words to change them. Drag words or pictures anywhere on the card, and pull the yellow corner to change the size.</p><div class="cgr" id="cgr"></div></main>`;
 $("#ctn").oninput=e=>{D.t=e.target.value;save()};$("#ctn").onfocus=snap;$("#ctn").onkeydown=e=>{if(e.key==="Enter"||e.key==="Escape")e.target.blur()};
 const c=$("#ctl");c.onchange=e=>{snap();if(read(e.target,D.ps)){save();if(e.target.type==="number")e.target.value=D.ps.n;cards()}};c.oninput=e=>{if(e.target.type==="number"){read(e.target,D.ps);$("#csum").textContent=sum(D)}};
 app.onclick=tapC;app.onpointerdown=dragC;app.oninput=e=>{const k=e.target.dataset.ct;if(!k)return;const w=e.target.closest(".cw"),x=find(w.dataset.id);x[k]=e.target.innerText.replace(/\n$/,"");if(!x[k])e.target.innerHTML="";save();const L=lay(x);["pic","t","s"].forEach(q=>{const el=$(`[data-part="${q}"]`,w);if(el){el.style.left=L[q][0]+"%";el.style.top=L[q][1]+"%";q==="pic"?el.style.width=L.pic[2]+"cqmin":el.style.fontSize=L[q][2]+"cqmin"}})};
 app.onfocusin=null;app.onkeydown=e=>{if(e.key==="Escape"&&e.target.isContentEditable)e.target.blur()};cards();const s=$("#sv");s.textContent=ST.DIRTY?"":ST.state}
function cards(){const g=$("#cgr");if(!g)return;g.style.setProperty("--a",shape(D.ps));g.innerHTML=D.cards.map((c,i)=>`<section class="cw${SEL===c.id?" on":""}" data-id="${c.id}" aria-label="Card ${i+1}"><div class="ch3"><button type="button" class="gp" title="Drag to move this card" aria-label="Drag to move this card">${IC.grip}</button><b>${i+1}${D.ps.two?i%2?" (back)":" (front)":""}</b><button type="button" class="ib" data-c="style" title="Color and picture" aria-label="Color and picture">${IC.theme}</button><button type="button" class="ib" data-c="dupc" title="Duplicate" aria-label="Duplicate">${IC.copy}</button><button type="button" class="ib" data-c="delc" title="Delete" aria-label="Delete">${IC.trash}</button></div><div class="cdv">${face(c,1)}</div></section>`).join("")+`<div class="cw addc"><button type="button" class="b yel" data-c="add">${IC.plus}Add a card</button><button type="button" class="b" data-c="more">Add a set or a game's answers</button></div>`;
 Sortable.create(g,{handle:".gp",draggable:".cw:not(.addc)",animation:150,onStart:snap,onEnd:e=>{if(e.oldDraggableIndex===e.newDraggableIndex)return;const x=D.cards.splice(e.oldDraggableIndex,1)[0];D.cards.splice(e.newDraggableIndex,0,x);save();cards()}});
 $("#csum").textContent=sum(D);if(SEL&&find(SEL)&&BX)box(find(SEL));else box(null)}
function pick(id){SEL=id;$$(".cw").forEach(w=>w.classList.toggle("on",w.dataset.id===id));if(BX)find(id)?box(find(id)):box(null)}
function tapC(e){const t=e.target.closest("[data-c]"),w=e.target.closest(".cw");if(!t){if(!w&&!e.target.closest(".tb,.pbar")){SEL="";pick("");box(null)}return}const k=t.dataset.c,id=w&&w.dataset.id,at=D.cards.findIndex(c=>c.id===id);
 if(k==="undo")return undo();if(k==="print")return D.cards.length?print(D):ST.toast("Add a card first.");
 if(k==="style"){if(BX&&SEL===id)return box(null);SEL=id;pick(id);return box(find(id))}
 if(k==="add"){const n=K("",(D.cards[D.cards.length-1]||{}).c||"#ffffff",{id:uid(),f:(D.cards[D.cards.length-1]||{f:0}).f});SEL=n.id;change(()=>D.cards.push(n));const x=$(`.cw[data-id="${n.id}"] [data-ct=t]`);if(x)x.focus();return}
 if(k==="dupc"){const n=clone(D.cards[at]);n.id=uid();SEL=n.id;return change(()=>D.cards.splice(at+1,0,n))}
 if(k==="delc"){change(()=>D.cards.splice(at,1));return ST.toast("Card deleted.","Undo",undo)}
 if(k==="more")return addMore()}
function addMore(){const Gs=ST.docs().filter(d=>d.kind==="game"),m=MK.modal(`<h2>Add cards</h2><p>They go after the cards you have.</p><label><b>A ready-made set</b><select class="in" data-as><option value="">Choose a set</option>${SETS.map(S=>`<option value="${S[0]}">${S[1]}</option>`).join("")}</select></label><label><b>The answers from a game</b><select class="in" data-ag><option value="">Choose a game</option></select></label><div class="row end"><button type="button" class="b" data-x>Not now</button></div>`,"small"),put=cs=>{m.remove();if(!cs.length)return ST.toast("That game has no answers to put on cards.");change(()=>D.cards.push(...cs));ST.toast(`Added ${cs.length} ${cs.length===1?"card":"cards"}.`,"Undo",undo)};
 $("[data-as]",m).onchange=e=>e.target.value&&put(fresh(e.target.value).cards);const s=$("[data-ag]",m);ST.lessons().then(L=>{const A=Gs.concat(ST.ready().filter(d=>d.blocks.some(b=>!T[b.k].p)),L);s.innerHTML='<option value="">Choose a game</option>'+A.map(d=>`<option value="${esc(d.id)}" ${d.id===D.g?"selected":""}>${esc(d.t||"Untitled")}</option>`).join("");if(D.g&&A.some(d=>d.id===D.g)){const b=document.createElement("button");b.type="button";b.className="b";b.textContent="Add this game's answers";b.onclick=async()=>put(answersOf(await ST.find(D.g)));s.closest("label").after(b)}});s.onchange=async()=>{const d=await ST.find(s.value);if(d)put(answersOf(d))}}
/* drag words and pictures; pull the corner to change the size. Tapping words still types. */
function dragC(e){const w=e.target.closest(".cw:not(.addc)");if(!w||e.button)return;if(SEL!==w.dataset.id)pick(w.dataset.id);const p=e.target.closest("[data-part]");if(!p)return;const tx=$(".tx3",p),hz=e.target.closest("[data-hz]");if(!hz&&tx&&document.activeElement===tx)return;
 const f=p.closest(".fc3").getBoundingClientRect(),k=p.dataset.part,c=find(w.dataset.id),L=clone(lay(c)[k]),x0=e.clientX,y0=e.clientY,m=Math.min(f.width,f.height),cx=f.left+f.width*L[0]/100,cy=f.top+f.height*L[1]/100,r0=Math.max(8,Math.hypot(x0-cx,y0-cy));let on=0;if(hz)e.preventDefault();
 const mv=v=>{const dx=v.clientX-x0,dy=v.clientY-y0;if(!on){if(Math.hypot(dx,dy)<6)return;on=1;snap();if(tx)tx.blur();getSelection().removeAllRanges();w.classList.add("drg")}v.preventDefault();let a=L.slice();
  if(hz){a[2]=Math.max(3,Math.min(k==="pic"?180:95,L[2]*Math.hypot(v.clientX-cx,v.clientY-cy)/r0));a[2]=Math.round(a[2]*10)/10}else{a[0]=Math.max(3,Math.min(97,L[0]+dx/f.width*100));a[1]=Math.max(3,Math.min(97,L[1]+dy/f.height*100));if(Math.abs(a[0]-50)<2)a[0]=50;if(Math.abs(a[1]-50)<2)a[1]=50;a[0]=Math.round(a[0]*10)/10;a[1]=Math.round(a[1]*10)/10}
  c.p=Object.assign({},c.p,{[k]:a});p.style.left=a[0]+"%";p.style.top=a[1]+"%";k==="pic"?p.style.width=a[2]+"cqmin":p.style.fontSize=a[2]+"cqmin"};
 const up=()=>{document.removeEventListener("pointermove",mv);document.removeEventListener("pointerup",up);document.removeEventListener("pointercancel",up);w.classList.remove("drg");if(on){save();if(tx)tx.blur()}else if(!hz&&tx)tx.focus()};
 document.addEventListener("pointermove",mv,{passive:false});document.addEventListener("pointerup",up);document.addEventListener("pointercancel",up)}
/* the floating box for one card: drag it by its top, or shrink it */
let BP=ST.get(ST.SK+"-otr-box",{x:0,y:0,min:0});
const SW=["#ffffff",GN,RD,"#ffe08a","#9fdfe8"].concat(COL);
function box(c){if(!c){if(BX)BX.remove();BX=null;return}if(!BX){BX=document.createElement("div");BX.className="cbx";BX.setAttribute("role","dialog");BX.setAttribute("aria-label","Card colors and picture");document.body.appendChild(BX)}
 BX.classList.toggle("min",!!BP.min);BX.innerHTML=`<div class="cbh"><b>Card ${D.cards.indexOf(c)+1}</b><button type="button" class="ib" data-k="min" title="${BP.min?"Open":"Shrink"}" aria-label="${BP.min?"Open":"Shrink"}">${BP.min?IC.up:IC.down}</button><button type="button" class="ib" data-k="x" title="Close" aria-label="Close">${IC.x}</button></div><div class="cbb"><p>Color</p><div class="sws">${SW.map(s=>`<button type="button" data-k="c" data-v="${s}" style="background:${s}" aria-label="Color ${s}" aria-pressed="${c.c===s}"></button>`).join("")}<label title="Your own color"><input type="color" value="${/^#[0-9a-f]{6}$/i.test(c.c||"")?c.c:"#ffffff"}" aria-label="Your own color"></label></div>
 <div class="seg"><button type="button" data-k="f" data-v="1" aria-pressed="${!!c.f}">Filled</button><button type="button" data-k="f" data-v="0" aria-pressed="${!c.f}">Just the edge</button></div><button type="button" class="lk" data-k="all">Use this color on every card</button>
 <p>Picture</p><div class="row"><button type="button" class="b" data-k="pic">${c.img||c.ic?"Change it":"Add a picture"}</button>${c.img?'<button type="button" class="b" data-k="crop">Crop</button>':""}${c.img||c.ic?'<button type="button" class="b" data-k="nop">Remove</button>':""}</div>${c.p?'<button type="button" class="lk" data-k="reset">Put everything back in place</button>':""}</div>`;
 const pl=()=>{BX.style.left=Math.max(6,Math.min(innerWidth-BX.offsetWidth-6,BP.x||innerWidth-BX.offsetWidth-18))+"px";BX.style.top=Math.max(6,Math.min(innerHeight-BX.offsetHeight-6,BP.y||150))+"px"};pl();
 BX.onclick=async e=>{const t=e.target.closest("[data-k]");if(!t)return;const k=t.dataset.k,v=t.dataset.v,id=c.id,me=()=>find(id);if(k==="x")return box(null);if(k==="min"){BP.min=BP.min?0:1;ST.put(ST.SK+"-otr-box",BP);return box(me())}
  if(k==="c")change(()=>me().c=v);if(k==="f")change(()=>me().f=+v);if(k==="all")change(()=>{const m=me();D.cards.forEach(x=>{x.c=m.c;x.f=m.f})});if(k==="nop")change(()=>{delete me().img;delete me().ic;if(me().p)delete me().p.pic});if(k==="reset")change(()=>delete me().p);
  if(k==="pic"){const r=await PicKit.pick({title:"Picture for this card"});if(r&&D&&me())change(()=>{delete me().ic;me().img=r.img;if(me().p)delete me().p.pic})}
  if(k==="crop"){const r=await PicKit.edit(ST.src(c.img)),im=r&&(r.img||(r.data&&await ST.putPic(r.data))||(typeof r==="string"&&await ST.putPic(r)));if(im&&D&&me())change(()=>me().img=im)}};
 const ci=$("input[type=color]",BX);ci.onclick=snap;ci.oninput=()=>{const m=find(c.id);m.c=ci.value;const f=$(`.cw[data-id="${c.id}"] .fc3`);if(f)f.style.setProperty("--c",ci.value);save()};
 $(".cbh",BX).onpointerdown=e=>{if(e.target.closest("button"))return;e.preventDefault();const r=BX.getBoundingClientRect(),dx=e.clientX-r.left,dy=e.clientY-r.top,h=e.currentTarget;h.setPointerCapture(e.pointerId);h.onpointermove=v=>{BP.x=v.clientX-dx;BP.y=v.clientY-dy;pl()};h.onpointerup=()=>{h.onpointermove=h.onpointerup=null;ST.put(ST.SK+"-otr-box",BP)}}}

/* ---------- a finished game that uses a lot of the ways ---------- */
const b=(i,k,q,x)=>Object.assign({id:"R1"+i,k,q,secs:20},x);
const READY=[{id:"R1",kind:"game",ready:1,otr:1,t:"Show Me What You Know",d:"Ten quick questions about feelings and calming down. Students stand, point, write, move and hold up cards.",theme:"pine",blocks:[
 b(0,"tf","Slow breaths can help your body calm down.",{o:["True","False"],c:[0],how:"updown",why:"Slow breathing tells your body it is safe to settle."}),
 b(1,"pick","Which one could help you calm down?",{o:["Count slowly to 10","Push a chair","Yell at a friend","Rip your paper"],c:[0],how:"cards"}),
 b(2,"pick","Your friend drops all their crayons. What could you do?",{o:["Help pick them up","Laugh","Kick the crayons","Take the best ones"],c:[0],how:"move"}),
 b(3,"words","What is one thing you can do when you feel mad?",{how:"write"}),
 b(4,"tf","It is OK to feel mad.",{o:["True","False"],c:[0],how:"thumbs",why:"All feelings are OK. What we do with them matters."}),
 b(5,"pick","Someone takes your pencil. What could you say?",{o:["Can I have my pencil back, please?","You can't be my friend!"],c:[0],how:"doif"}),
 b(6,"pick","You need a break. What could you do first?",{o:["Ask for a break","Run out of the room","Hide under the desk"],c:[0],how:"fingers"}),
 b(7,"words","What is something kind you could say to a classmate?",{how:"silent"}),
 b(8,"type","Finish it: Please and thank ____.",{a:["you"],how:"speak"}),
 b(9,"scale","How ready are you to use a calming tool today? 0 is not yet. 5 is very ready.",{min:0,max:5,v:5,tol:0,pts:0,how:"thermo"})]}];
return {WAYS,fits,mini:k=>pic(k),respond,stop,shelf,edit,READY}
})();
