/* Stick figures and simple drawings for Storybooks (story.js). Nothing here touches the page: it only turns a figure's settings into a picture.
   A figure is saved as: bd body, a the ten angles below, fc face, hr hair, hc hair color, sk head color, cl clothes, cc clothes color, c line color, sw line, gl ht cr bw wc extras, fl flipped.
   Angles: lean, head, then upper and lower for left arm, right arm, left leg, right leg. An arm or leg at 0 hangs straight down, 90 points right.
   The hips are always at 0,0, so a figure stays put while its arms and legs move. */
(function(){
"use strict";
const R=Math.PI/180,n1=v=>Math.round(v*10)/10,col=(c,d)=>/^#[0-9a-f]{3,8}$/i.test(c||"")?c:d;
const BODY={adult:["Grown-up",52,25,32,18],teen:["Teen",45,22,28,18],kid:["Kid",34,17,19,17],baby:["Baby",24,11,10,16]};
const POSE={stand:["Standing",[0,0,-30,-20,30,20,-14,-10,14,10]],wave:["Waving",[0,0,-30,-20,115,160,-14,-10,14,10]],hips:["Hands on hips",[0,0,-55,42,55,-42,-14,-10,14,10]],point:["Pointing",[0,0,-28,-15,92,92,-14,-10,14,10]],think:["Thinking",[0,6,-32,38,38,168,-12,-8,12,8]],cheer:["Arms up",[0,0,-138,-160,138,160,-14,-10,14,10]],reach:["Reaching",[6,4,62,98,84,102,-14,-10,16,8]],walk:["Walking",[4,2,-36,-10,28,58,-26,-40,28,6]],run:["Running",[14,6,-62,14,48,118,-38,-98,66,4]],jump:["Jumping",[0,0,-128,-150,128,150,-52,12,52,-12]],sit:["Sitting",[0,0,-22,38,24,62,86,6,78,-2]],floor:["Sitting on the floor",[0,0,-32,18,32,-18,-76,82,76,-82]],down:["Head down",[8,26,-6,4,18,10,-8,-4,8,4]],ears:["Hands on ears",[0,0,-97,-201,97,201,-14,-10,14,10]],lie:["Lying down",[90,90,-72,-84,-104,-96,-88,-92,-82,-88]]};
const FACE={happy:"Happy",big:"Excited",calm:"Calm",plain:"Neutral",sad:"Sad",cry:"Crying",mad:"Mad",worried:"Worried",surprised:"Surprised",none:"No face"};
const HAIR={none:"None",short:"Short",long:"Long",curly:"Curly",pony:"Ponytail",bun:"Bun",braids:"Braids",spiky:"Spiky",scarf:"Headscarf"};
const WEAR={none:"None",shirt:"Shirt",dress:"Dress",cape:"Cape"};
const EXTRA=[["gl","Glasses"],["ht","Hat"],["cr","Crown"],["bw","Bow"],["wc","Wheelchair"]];
const B=e=>BODY[e.bd]||BODY.adult,A=e=>{const a=Array.isArray(e.a)?e.a:[];return POSE.stand[1].map((d,i)=>Number.isFinite(+a[i])?+a[i]:d)};
const to=(p,l,a)=>[p[0]+l*Math.sin(a*R),p[1]+l*Math.cos(a*R)];
function joints(e){const [,T,ar,lg,r]=B(e),a=A(e),hip=[0,0],nk=to(hip,T,180-a[0]),sh=to(hip,T*.88,180-a[0]),hd=to(nk,r,180-a[1]),J={hip,nk,sh,hd,r};
 [["la",sh,ar,2],["ra",sh,ar,4],["ll",hip,lg,6],["rl",hip,lg,8]].forEach(([k,p,l,i])=>{J[k+1]=to(p,l,a[i]);J[k+2]=to(J[k+1],l,a[i+1])});return J}
/* the smallest box the whole figure fits in */
function geo(e){const J=joints(e),s=J.r/18,pr=((e.hr&&e.hr!=="none")||e.ht||e.cr||e.bw?30:20)*s,P=[J.nk,J.hip,J.la1,J.la2,J.ra1,J.ra2,J.ll1,J.ll2,J.rl1,J.rl2].map(p=>[p[0],p[1],7]);P.push([J.hd[0],J.hd[1],pr]);
 const f=B(e)[3]/32;if(e.cl==="dress"||e.cl==="cape"){const h=to([0,0],B(e)[3]*.55,-A(e)[0]);P.push([h[0],h[1],24*f+6])}if(e.wc)P.push([-44*f,0,2],[44*f,54*f,3]);
 const x=n1(Math.min(...P.map(p=>p[0]-p[2]))),y=n1(Math.min(...P.map(p=>p[1]-p[2])));return {x,y,w:n1(Math.max(...P.map(p=>p[0]+p[2]))-x),h:n1(Math.max(...P.map(p=>p[1]+p[2]))-y),J}}
const EYES='<circle cx="-6" cy="-3" r="1.9"/><circle cx="6" cy="-3" r="1.9"/>',UP='<path d="M-9.500-7.500L-4-10M9.500-7.500L4-10"/>';
const FACES={happy:EYES+'<path d="M-7 4Q0 11 7 4"/>',big:EYES+'<path class="s" d="M-8 3Q0 17 8 3Z"/>',calm:'<path d="M-9-3Q-6 0-3-3M3-3Q6 0 9-3M-5 5Q0 9 5 5"/>',plain:EYES+'<path d="M-5 6L5 6"/>',sad:EYES+UP+'<path d="M-6 9Q0 3 6 9"/>',cry:EYES+UP+'<path d="M-6 9Q0 3 6 9"/><path fill="#4a9fe0" stroke="none" d="M-8 0q-3 5 0 6q3-1 0-6M8 0q-3 5 0 6q3-1 0-6"/>',mad:EYES+'<path d="M-10-10L-3-7M10-10L3-7M-6 9Q0 4 6 9"/>',worried:EYES+UP+'<path d="M-7 7q2.300-3 4.600 0t4.600 0t4.600 0"/>',surprised:'<circle cx="-6" cy="-3" r="2.600"/><circle cx="6" cy="-3" r="2.600"/><path d="M-9-9Q-6-12-3-9M3-9Q6-12 9-9"/><ellipse cx="0" cy="8" rx="3" ry="4"/>',none:""};
const TOP='<path d="M-18.500 0Q-20-20 0-20Q20-20 18.500 0Q15-9 6-11Q-6-9-12-9Q-17-6-18.500 0Z"/>',ring=(r,d)=>[180,205,230,255,280,305,330,360].map(a=>`<circle cx="${n1(d*Math.cos(a*R))}" cy="${n1(d*Math.sin(a*R)-1)}" r="${r}"/>`).join("");
const BACK={long:'<path d="M-19-2Q-21-21 0-21Q21-21 19-2L22 21Q15 26 9 22L-9 22Q-15 26-22 21Z"/>',pony:'<path d="M10-16Q28-22 27 0Q27 12 21 18Q22 2 12-4Z"/>',bun:'<circle cx="0" cy="-23" r="7"/>',braids:'<path d="M-17-4Q-27 2-22 9Q-28 14-22 20Q-25 25-20 27Q-14 22-17 17Q-12 12-15 7ZM17-4Q27 2 22 9Q28 14 22 20Q25 25 20 27Q14 22 17 17Q12 12 15 7Z"/>',scarf:'<path d="M-21-2Q-22-22 0-22Q22-22 21-2Q23 14 17 25Q0 30-17 25Q-23 14-21-2Z"/>'};
const FRONT={short:TOP,long:TOP,pony:TOP,bun:TOP,braids:TOP,curly:ring(6,17),spiky:'<path d="M-18.500-1L-22-13L-14-13L-13-24L-5-18L1-28L7-18L15-24L15-13L22-12L18.500-1Q10-10 0-10Q-10-10-18.500-1Z"/>',scarf:'<path d="M-18.500 1Q-20-20 0-20Q20-20 18.500 1Q15-12 0-12Q-15-12-18.500 1Z"/>'};
function svg(e,cls){const G=geo(e),J=G.J,b=B(e),a=A(e),c=col(e.c,"#22201c"),sw=Math.min(20,Math.max(1,+e.sw||5))*({teen:.9,kid:.72,baby:.52}[e.bd]||1),cc=col(e.cc,"#2c5f9e"),hc=col(e.hc,"#5b3a21"),f=b[3]/32,s=n1(J.r/18*100)/100,P=(...L)=>"M"+L.map(p=>n1(p[0])+" "+n1(p[1])).join("L"),
 /* along the body, 0 hips to 1 neck, and out to the side */
 on=(t,o)=>{const q=to([0,0],b[1]*t,180-a[0]);return [q[0]+o*Math.cos(a[0]*R),q[1]+o*Math.sin(a[0]*R)]},low=(t,o)=>{const q=to([0,0],b[3]*t,-a[0]);return [q[0]+o*Math.cos(a[0]*R),q[1]+o*Math.sin(a[0]*R)]};
 const hd=x=>`<g transform="translate(${n1(J.hd[0])} ${n1(J.hd[1])}) rotate(${n1(a[1])}) scale(${e.fl?-s:s} ${s})">${x}</g>`,thin=n1(Math.min(3.2,sw*.55)),hair=x=>x?`<g fill="${hc}" stroke="${hc}" stroke-width="1">${x}</g>`:"",hr=e.hr;let h="";
 if(e.wc)h+=`<g stroke="#5a6b78" stroke-width="4" transform="scale(${e.fl?-f:f} ${f})"><circle cx="-4" cy="24" r="25"/><path d="M-15-40L-14 7L24 7L31 44L42 44"/><circle cx="26" cy="47" r="5"/></g>`;
 if(e.cl==="cape")h+=`<path fill="${cc}" stroke-width="${thin}" d="${P(on(.95,-5),low(.5,-23*f),low(.5,23*f),on(.95,5))}Z"/>`;
 h+=hd(hair(BACK[hr]||""));
 h+=`<path d="${P(J.ll2,J.ll1,J.hip,J.rl1,J.rl2)}M${P(J.hip,J.nk).slice(1)}"/>`;
 if(e.cl==="shirt")h+=`<path fill="${cc}" stroke-width="${thin}" d="${P(on(1,-8*f-1),on(1,8*f+1),on(-.02,11*f),on(-.02,-11*f))}Z"/>`;
 if(e.cl==="dress")h+=`<path fill="${cc}" stroke-width="${thin}" d="${P(on(1,-7*f-1),on(1,7*f+1),on(.45,8*f),low(.55,23*f),low(.55,-23*f),on(.45,-8*f))}Z"/>`;
 h+=`<path d="${P(J.la2,J.la1,J.sh,J.ra1,J.ra2)}"/>`;
 if(e.cl==="shirt"||e.cl==="dress"){const m=k=>[J.sh[0]+(J[k][0]-J.sh[0])*.62,J.sh[1]+(J[k][1]-J.sh[1])*.62],d=P(m("la1"),J.sh,m("ra1"));h+=`<path stroke-width="${n1(sw+7*f+thin)}" stroke-linecap="butt" d="${d}"/><path stroke="${cc}" stroke-width="${n1(sw+7*f-thin)}" stroke-linecap="butt" d="${d}"/>`}
 h+=hd(`<circle r="18" fill="${col(e.sk,"#ffffff")}" stroke-width="${n1(sw*.8/s)}"/><g fill="none" stroke-width="2.200">${(FACES[e.fc]===undefined?FACES.happy:FACES[e.fc]).replace(/<(circle|ellipse)/g,`<$1 fill="${c}" stroke="none"`).replace('class="s"',`fill="${c}"`)}</g>${hair(FRONT[hr]||"")}${e.gl?'<g fill="#ffffff55" stroke-width="2"><circle cx="-6.500" cy="-2.500" r="5"/><circle cx="6.500" cy="-2.500" r="5"/><path d="M-1.500-2.500L1.500-2.500M-11.500-3L-17-5M11.500-3L17-5"/></g>':""}${e.ht?`<g fill="${cc}" stroke-width="2"><path d="M-17-9Q-17-27 0-27Q17-27 17-9Z"/><path d="M4-9L28-9" stroke-width="4"/></g>`:""}${e.cr?'<path fill="#f2c230" stroke-width="2" d="M-13-14L-16-28L-7-21L0-30L7-21L16-28L13-14Z"/>':""}${e.bw?`<path fill="${cc}" stroke-width="2" d="M11-18L2-25L2-11ZM11-18L20-25L20-11Z"/>`:""}`);
 return `<svg class="${cls||"sb-x"}" viewBox="${G.x} ${G.y} ${G.w} ${G.h}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Stick figure, ${(FACE[e.fc]||"Happy").toLowerCase()}">${h}</svg>`}
/* pull a hand, foot, elbow, knee or the head to a spot (measured from the hips): the rest follows the way a body would */
const ang=(x,y)=>Math.atan2(x,y)/R,norm=v=>((v+540)%360+360)%360-180;
function pull(e,k,x,y){const a=A(e),J=joints(e),b=B(e);if(k==="hd"){const t=Math.max(-100,Math.min(100,norm(ang(x,-y)))),d=t-a[0];a[0]=t;a[1]+=d}
 else{const m=k.slice(0,2),i={la:2,ra:4,ll:6,rl:8}[m],o=i<6?J.sh:J.hip,l=i<6?b[2]:b[3],dx=x-o[0],dy=y-o[1];if(k[2]==="1"){const v=ang(dx,dy),d=v-a[i];a[i]=v;a[i+1]+=d}
  else{const D=Math.max(l*.35,Math.min(l*1.998,Math.hypot(dx,dy))),q=Math.acos(D/(2*l))/R,v=ang(dx,dy),s=Math.sin((a[i]-a[i+1])*R)<0?-1:1;a[i]=v+s*q;a[i+1]=v-s*q}}
 e.a=a.map(v=>Math.round(norm(v)))}
const flip=e=>{const a=A(e).map(v=>-v);e.a=[a[0],a[1],a[4],a[5],a[2],a[3],a[8],a[9],a[6],a[7]];if(e.fl)delete e.fl;else e.fl=1};
/* simple line drawings. Each one lands as a drawing she can add to with the pen: [points, color, line, fill] */
const K="#22201c",ov=(x,y,r,q)=>{const L=[];for(let i=0;i<=28;i++){const t=i/28*2*Math.PI;L.push(Math.round(x+r*Math.cos(t)),Math.round(y+(q||r)*Math.sin(t)))}return L};
const THINGS={dog:["Dog",[[[78,150,50,118,34,80],K,8],[ov(150,165,82,44),K,7,"#d9a066"],[[95,195,92,262],K,8],[[125,205,124,262],K,8],[[180,205,182,262],K,8],[[208,195,212,262],K,8],[ov(238,100,46,42),K,7,"#d9a066"],[ov(204,92,14,34),K,6,"#8a5a2b"],[ov(250,90,4),K,6,K],[ov(282,104,7),K,5,K],[[262,122,272,126,282,120],K,5]]],
 cat:["Cat",[[[80,190,48,170,40,130,56,100,48,84],K,8],[ov(145,190,72,48),K,7,"#b9b4ac"],[[105,228,103,268],K,8],[[185,228,187,268],K,8],[[180,88,176,42,206,66],K,7,"#b9b4ac"],[[234,66,264,42,260,88],K,7,"#b9b4ac"],[ov(220,104,46,40),K,7,"#b9b4ac"],[ov(204,98,4),K,5,K],[ov(236,98,4),K,5,K],[[212,116,220,122,228,116],K,5],[[196,114,164,108],K,3],[[196,120,166,126],K,3],[[244,114,276,108],K,3],[[244,120,274,126],K,3]]],
 house:["House",[[[60,130,60,280,260,280,260,130,60,130],K,7,"#f4e8d3"],[[36,140,160,36,284,140,36,140],K,7,"#c0504d"],[[140,280,140,205,185,205,185,280,140,280],K,6,"#8a5a2b"],[[82,165,118,165,118,200,82,200,82,165],K,6,"#cfe6f5"],[[206,165,242,165,242,200,206,200,206,165],K,6,"#cfe6f5"]]],
 tree:["Tree",[[[140,280,146,180,174,180,180,280,140,280],K,7,"#8a5a2b"],[ov(160,115,80,82),K,7,"#6aa05a"]]],
 sun:["Sun",[[ov(150,150,58),"#d98032",7,"#f6cf4a"]].concat([0,45,90,135,180,225,270,315].map(a=>[[76,122].flatMap(r=>[Math.round(150+r*Math.cos(a*R)),Math.round(150+r*Math.sin(a*R))]),"#d98032",9]))],
 desk:["Desk and chair",[[[100,130,290,130],K,12],[[115,136,115,270],K,8],[[275,136,275,270],K,8],[[20,90,26,195,84,195],K,9],[[28,198,24,270],K,8],[[80,198,84,270],K,8]]]};
window.MMM_FIG={BODY,POSE,FACE,HAIR,WEAR,EXTRA,THINGS,geo,svg,pull,flip,SKIN:["#ffffff","#ffe3c8","#f1c79a","#d49a63","#a86b3c","#7d4c2c"],HC:["#22201c","#5b3a21","#a0652b","#e2b34a","#b5452c","#9a9a9a","#6a4c93","#1f6f78"]};
})();
