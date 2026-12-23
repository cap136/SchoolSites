/* Morning to Night: every room, thing and person, drawn with little squares on a 320 x 180 picture (art.js) */
window.ART=(function(){
"use strict";
const K="#1d1a33";let g;
const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
/* a box with a dark edge and one lighter line on top */
const B=(c,x,y,w,h,hi)=>{R(K,x,y,w,h);R(c,x+2,y+2,w-4,h-4);if(hi)R(hi,x+2,y+2,w-4,2)};
const F=142; /* the floor line that feet and furniture stand on */
/* things you can pick. x = middle */
const T={
clock:x=>{B("#a8693f",x-15,F-26,30,26,"#c98553");B("#e8453c",x-9,F-42,18,16,"#ff7a6b");R("#fff",x-5,F-38,10,8);R(K,x-1,F-37,2,5);R(K,x-1,F-34,4,2)},
phone:x=>{B("#a8693f",x-15,F-26,30,26,"#c98553");B("#33406b",x-6,F-45,12,20);R("#8fe3ff",x-4,F-42,8,13);R("#ff5b6e",x+2,F-47,6,6)},
tablet:x=>{B("#a8693f",x-15,F-24,30,24,"#c98553");B("#33406b",x-14,F-44,28,21);R("#8fe3ff",x-11,F-41,22,15);R("#ffd23f",x-7,F-35,5,5);R("#ff5b6e",x+2,F-38,5,8)},
dresser:x=>{B("#c98553",x-20,F-46,40,46,"#e5a56f");[0,1,2].forEach(i=>{R(K,x-16,F-31+i*12-10,32,1);R("#ffd23f",x-3,F-37+i*13,6,3)});R("#3dc1d3",x-9,F-51,18,5)},
bed:x=>{B("#7a4a2e",x-34,F-34,6,34);B("#fff",x-30,F-22,20,10);B("#6f7fe0",x-28,F-16,62,14,"#94a2ff");R(K,x-28,F-2,4,4);R(K,x+30,F-2,4,4)},
toaster:x=>{cab(x);B("#d9dfe8",x-11,F-50,22,16,"#fff");R("#d9995a",x-7,F-56,6,8);R("#d9995a",x+1,F-56,6,8);R("#ff5b6e",x+6,F-43,3,4)},
coffee:x=>{cab(x);B("#5a5f7d",x-10,F-56,20,22,"#7b82a6");R("#2b2436",x-6,F-46,12,8);R("#8a5230",x-5,F-43,10,5);R("#fff",x-2,F-62,2,4);R("#fff",x+3,F-64,2,4)},
cereal:x=>{cab(x);B("#ff8a3d",x-13,F-58,13,24,"#ffb27a");R("#fff",x-10,F-50,7,7);B("#fff",x+1,F-42,14,8);R("#ffd23f",x+4,F-43,8,3)},
fridge:x=>{B("#dfe9f2",x-16,F-72,32,72,"#fff");R(K,x-16,F-48,32,2);R(K,x+9,F-62,2,9);R(K,x+9,F-42,2,14);R("#ff5b6e",x-9,F-64,5,5);R("#ffd23f",x-10,F-38,9,9)},
laptop:x=>{B("#a8693f",x-20,F-26,40,6);R(K,x-17,F-20,3,20);R(K,x+14,F-20,3,20);B("#5a5f7d",x-12,F-44,24,18);R("#8fe3ff",x-9,F-41,18,12);R("#fff",x-6,F-38,10,2);R("#fff",x-6,F-34,7,2)},
schedule:x=>{B("#fff",x-15,F-78,30,58,"#fff");["#ff5b6e","#ffd23f","#3dc1d3","#7ac74f"].forEach((c,i)=>{R(c,x-10,F-73+i*13,8,9);R("#9aa3b8",x+1,F-70+i*13,9,3)})},
door:x=>{B("#c98553",x-18,F-76,36,76,"#e5a56f");B("#bfeaff",x-9,F-68,18,22);R("#ffd23f",x+10,F-34,4,5)},
copier:x=>{B("#c9d1de",x-19,F-42,38,42,"#eef3f9");R("#5a5f7d",x-19,F-46,38,5);R("#fff",x-9,F-52,18,8);R("#ff5b6e",x+10,F-37,4,4);R(K,x-14,F-22,28,2);R("#fff",x-22,F-19,10,6)},
desk:x=>{B("#c98553",x-24,F-30,48,7,"#e5a56f");B("#a8693f",x+6,F-24,16,24);R(K,x-21,F-23,3,23);B("#e8453c",x-14,F-38,9,8);B("#fff",x-1,F-35,14,5)},
table:x=>{B("#e5a56f",x-24,F-28,48,7,"#ffc793");R(K,x-2,F-21,4,21);R(K,x-10,F-2,20,2);B("#fff",x-13,F-35,16,7);R("#7ac74f",x-10,F-37,10,3);B("#ff8a3d",x+8,F-40,8,12)},
papers:x=>{B("#a8693f",x-22,F-26,44,6,"#c98553");R(K,x-19,F-20,3,20);R(K,x+16,F-20,3,20);for(let i=0;i<6;i++){R(K,x-11+(i%2)*2,F-32-i*4,20,5);R("#fff",x-10+(i%2)*2,F-31-i*4,18,3)}R("#e8453c",x+12,F-33,3,7)},
phonewall:x=>{B("#ffd23f",x-11,F-66,22,30,"#fff1a8");R(K,x-7,F-61,14,5);for(let i=0;i<9;i++)R(K,x-6+(i%3)*5,F-53+(i/3|0)*5,3,3);R(K,x+11,F-58,3,24)},
pot:x=>{cab(x);B("#e8453c",x-13,F-50,26,16,"#ff7a6b");R(K,x-17,F-45,4,3);R(K,x+13,F-45,4,3);R(K,x-2,F-54,4,4);R("#fff",x-6,F-62,2,5);R("#fff",x+4,F-65,2,6)},
couch:x=>{B("#3f9c8f",x-34,F-38,68,26,"#5cc2b3");B("#348579",x-36,F-28,12,26);B("#348579",x+24,F-28,12,26);B("#5cc2b3",x-25,F-24,50,14);B("#ffd23f",x-20,F-34,12,12)},
shoes:x=>{B("#7a4a2e",x-18,F-5,36,5);B("#ff5b6e",x-16,F-14,15,10);R("#fff",x-15,F-7,13,2);B("#ff5b6e",x+2,F-14,15,10);R("#fff",x+3,F-7,13,2);R("#fff",x-9,F-12,4,2);R("#fff",x+9,F-12,4,2)},
notebook:x=>{B("#a8693f",x-15,F-26,30,26,"#c98553");B("#7ac74f",x-10,F-38,18,13,"#a9e884");R("#fff",x-6,F-34,10,2);R("#fff",x-6,F-31,7,2);R("#ffd23f",x+9,F-40,3,14)},
backpack:x=>{B("#6f7fe0",x-14,F-34,28,34,"#94a2ff");B("#5262c4",x-9,F-17,18,14);R(K,x-5,F-39,10,2);R(K,x-5,F-39,2,6);R(K,x+3,F-39,2,6);R("#ffd23f",x-2,F-12,4,4)},
dog:x=>{B("#d9995a",x-14,F-20,24,14,"#efb87e");B("#d9995a",x+4,F-32,18,16,"#efb87e");R("#8a5230",x+4,F-32,5,11);R(K,x+13,F-26,3,3);R(K,x+18,F-23,4,3);R(K,x-11,F-7,4,7);R(K,x+4,F-7,4,7);R("#d9995a",x-19,F-27,5,10);R("#ff5b6e",x+8,F-17,10,3)},
ball:x=>{B("#ff8a3d",x-10,F-20,20,20,"#ffb27a");R(K,x-1,F-20,2,20);R(K,x-10,F-11,20,2);R(K,x-10,F-20,2,2);R(K,x+8,F-20,2,2)},
snack:x=>{B("#a8693f",x-20,F-26,40,6,"#c98553");R(K,x-17,F-20,3,20);R(K,x+14,F-20,3,20);B("#fff",x-14,F-31,20,5);B("#e8453c",x-8,F-41,11,11,"#ff7a6b");R("#7ac74f",x-2,F-45,4,4);B("#ffd98a",x+8,F-36,9,10)},
homework:x=>{B("#a8693f",x-20,F-26,40,6,"#c98553");R(K,x-17,F-20,3,20);R(K,x+14,F-20,3,20);B("#fff",x-13,F-42,20,17);R("#9aa3b8",x-9,F-38,12,2);R("#9aa3b8",x-9,F-34,9,2);R("#9aa3b8",x-9,F-30,11,2);R("#ffd23f",x+11,F-40,3,13)}
};
function cab(x){B("#8fb8c9",x-20,F-34,40,34,"#b7d8e5");R("#f3ead8",x-20,F-36,40,4);R("#ffd23f",x-2,F-22,5,3)}
/* rooms */
function win(x,y,sky,w){w=w||46;B(sky,x,y,w,38);R(K,x+w/2-1,y,2,38);R(K,x,y+18,w,2)}
const sky={dawn:"#ffb68a",day:"#9fe0ff",dusk:"#c97fb8",night:"#27306b"};
const moon=(x,y)=>{R("#fff6c9",x,y,8,8);R("#fff",x-14,y+6,2,2);R("#fff",x+16,y+14,2,2)};
const wall=(a,b,fl,fl2)=>{R(a,0,0,320,118);R(b,0,112,320,6);R(fl,0,118,320,62);for(let x=0;x<320;x+=40)R(fl2,x+((x/40)%2)*12,132,24,2),R(fl2,x,154,30,2)};
const P={
bedroom:()=>{wall("#8a7bd1","#6b5cb5","#c98f63","#b57c52");win(134,22,sky.dawn);B("#fff",222,28,30,24);R("#ff8a3d",227,33,20,14);T.bed(108)},
bedroomn:()=>{wall("#3d3670","#2e285a","#6b4a4a","#5c3e42");win(134,22,sky.night);moon(156,28);B("#8f86c9",222,28,30,24);R("#a5583a",227,33,20,14)},
kidroom:()=>{wall("#6fc7c9","#4fa8ad","#d9a86f","#c4925a");win(134,22,sky.dawn);B("#ffd23f",212,20,28,34);R("#e8453c",220,28,12,12);[250,262,274].forEach((x,i)=>R(["#ff5b6e","#fff","#ffd23f"][i],x,30+i*5,7,7));T.bed(108)},
kidroomn:()=>{wall("#2f5570","#24435c","#6b5244","#5a4439");win(134,22,sky.night);moon(156,28);B("#9c8a4a",212,20,28,34);[250,262,274,290].forEach((x,i)=>R("#ffe98a",x,18+(i*13)%24,3,3))},
kitchen:()=>{wall("#ffe3a8","#f0c574","#d7dfe3","#bcc8cf");win(137,18,sky.dawn);B("#8fb8c9",18,14,60,26,"#b7d8e5");B("#8fb8c9",242,14,60,26,"#b7d8e5");R("#ffd23f",46,30,4,4);R("#ffd23f",270,30,4,4)},
kitchenn:()=>{wall("#d99a6c","#bd7d52","#a9a2ad","#948d9a");win(137,18,sky.dusk);B("#7d96ad",18,14,60,26);B("#7d96ad",242,14,60,26);R("#fff3c4",226,0,2,30);B("#ffd23f",216,28,22,10);T.table(230)},
hall:()=>{wall("#b9e0c8","#8fc4a5","#cfd6dd","#b9c2cb");for(let i=0;i<13;i++){const x=6+i*24;B(i%2?"#e8763d":"#f0914f",x,34,24,80);R(K,x+6,44,12,2);R(K,x+6,49,12,2);R("#fff",x+16,74,3,8)}B("#fff",120,8,80,18);R("#3dc1d3",126,13,68,8)},
class:()=>{wall("#f6ecd2","#ddcda3","#b9cdb4","#a3baa0");B("#2f6b52",96,16,128,56);R("#dff5e6",106,28,40,2);R("#dff5e6",106,36,60,2);R("#ffd98a",106,48,28,2);R("#c98553",96,72,128,4);["A","B","C","D","E","F"].forEach((_,i)=>R(["#ff5b6e","#ffd23f","#3dc1d3","#7ac74f","#ff8a3d","#6f7fe0"][i],100+i*21,5,14,8));win(262,20,sky.day,44);B("#fff",14,18,30,38);R("#ff8a3d",20,24,18,12);R("#6f7fe0",20,40,18,10)},
lounge:()=>{wall("#cfc3e8","#aa9acb","#d9c2a0","#c5ac88");win(140,20,sky.day);B("#e8453c",14,34,40,80,"#ff7a6b");B("#bfeaff",20,42,20,44);[0,1,2].forEach(i=>{R("#ffd23f",23,48+i*13,5,6);R("#7ac74f",31,48+i*13,5,6)});R(K,44,50,5,8);B("#fff",222,24,50,30);R("#9aa3b8",228,31,36,3);R("#9aa3b8",228,38,28,3);R("#ff5b6e",228,45,20,3)},
living:()=>{wall("#e8a27c","#cc8460","#8c6a56","#7a5a48");win(136,20,sky.dusk);B("#fff",42,24,34,26);R("#7ac74f",47,38,24,8);R("#9fe0ff",47,29,24,9);R("#c98553",238,58,60,4);[242,250,256,266,274,284].forEach((x,i)=>B(["#6f7fe0","#ffd23f","#ff5b6e","#7ac74f","#fff","#3dc1d3"][i],x,38+(i%3)*2,8,21-(i%3)*2))},
bus:()=>{R("#ffd23f",0,0,320,180);R("#e0b21f",0,112,320,6);R("#6d7285",0,118,320,62);R("#5c6174",0,146,320,3);for(let i=0;i<5;i++){B(sky.day,8+i*63,20,52,44);R("#7ac74f",10+i*63,50,48,12)}for(let i=0;i<5;i++){B("#3f7f5c",14+i*63,82,34,50,"#5aa77c");B("#3f7f5c",14+i*63,112,46,18)}R("#c9d1de",0,8,320,4)},
yard:()=>{R(sky.day,0,0,320,110);R("#fff",40,20,34,8);R("#fff",50,14,18,8);R("#fff",220,30,40,8);R("#fff",232,24,18,8);for(let x=0;x<320;x+=20)R("#8d93a8",x,84,2,26);R("#8d93a8",0,84,106,2);R("#8d93a8",214,84,106,2);B("#e8763d",110,46,100,66);for(let i=0;i<4;i++){B("#bfeaff",118+i*23,58,14,14);B("#bfeaff",118+i*23,82,14,14)}R("#7ac74f",0,108,320,72);R("#62ad3b",0,108,320,4);for(let x=0;x<320;x+=26)R("#62ad3b",x,150+(x%3)*7,6,3);R("#fff",60,150,200,2)}
};
/* people: one shape, both eyes always the same size and level. s = {skin, hair, top, style} */
const SK=["#ffd9b8","#f0b98a","#c98a5a","#9a6239","#6b4128"],HC=["#2b2030","#5c3621","#a3612c","#e3b04b","#c2452d","#8b8f9e"],TC=["#e8453c","#3dc1d3","#7ac74f","#8a63d2","#ff8a3d","#f27fb2"],HS=["Short","Long","Puffs","Curly","Bun"];
function man(x,feet,s,o){o=o||{};const kid=o.kid,step=o.step||0,up=o.up?1:0,y=feet-(kid?40:48)-up,H=HC[s.hair],S=SK[s.skin],C=TC[s.top],flip=o.dir<0;
 R("#00000033",x-11,feet-1,22,3);
 const by=y+25,bh=kid?9:14,ly=by+bh;
 if(s.style===1)B(H,x-13,y+5,26,24);
 if(s.style===2){B(H,x-18,y-1,11,12);B(H,x+7,y-1,11,12)}if(s.style===4)B(H,x-6,y-7,12,10);
 /* legs */
 const a=step===1?3:step===2?-3:0;[[-6,a],[1,-a]].forEach(([dx,l])=>{B("#3a4a8c",x+dx,ly-1,6,feet-ly-Math.max(0,l)+1);R(K,x+dx-(flip?1:0),feet-3-Math.max(0,l),7,3)});
 /* body and arms */
 B(C,x-9,by-2,18,bh+3);R(S,x-12,by+bh-3-(a>0?2:0),4,4);R(K,x-12,by,4,bh-3);R(C,x-11,by+1,3,bh-4);R(K,x+8,by,4,bh-3);R(C,x+8,by+1,3,bh-4);R(S,x+8,by+bh-3-(a<0?2:0),4,4);
 /* head */
 B(S,x-11,y+3,22,22);R(H,x-11,y,22,7);R(K,x-9,y-1,18,1);R(H,x-12,y+3,3,s.style===1?18:8);R(H,x+9,y+3,3,s.style===1?18:8);
 if(s.style===3){[-13,-8,-3,2,7].forEach((d,i)=>B(H,x+d,y-5+(i%2?-2:0),8,9));}else R(H,x-9,y+6,flip?6:9,3);
 const e=flip?-2:2;if(o.blink){R(K,x-6+e,y+15,3,1);R(K,x+3+e,y+15,3,1)}else{R(K,x-6+e,y+13,3,4);R(K,x+3+e,y+13,3,4);R("#fff",x-6+e,y+13,1,1);R("#fff",x+3+e,y+13,1,1)}
 R("#ff7a7a88",x-8+e,y+18,3,2);R("#ff7a7a88",x+5+e,y+18,3,2);
 if(o.mood===-1)R("#8a3b2e",x-2+e,y+20,4,1);else if(o.mood===1){R("#8a3b2e",x-3+e,y+19,1,1);R("#8a3b2e",x-2+e,y+20,4,1);R("#8a3b2e",x+2+e,y+19,1,1)}else R("#8a3b2e",x-1+e,y+20,3,1)}
const WHO={milo:{skin:2,hair:0,top:1,style:3,kid:1},dana:{skin:3,hair:0,top:3,style:4},sam:{skin:1,hair:2,top:4,style:0,kid:1},teach:{skin:4,hair:0,top:5,style:2},grown:{skin:1,hair:1,top:2,style:1}};
const arrow=(x,y)=>{R(K,x-7,y,14,4);R(K,x-5,y+4,10,3);R(K,x-3,y+7,6,3);R(K,x-1,y+10,2,2);R("#ffd23f",x-5,y+1,10,3);R("#ffd23f",x-3,y+4,6,3);R("#ffd23f",x-1,y+7,2,2)};
/* where a thing stands: where it was dragged to, or spread out evenly */
const spot=(t,i,n)=>t.x!=null?t.x:Math.round(50+(n===1?100:i*(228/(n-1))));
const look=(D,k)=>Object.assign({skin:1,hair:1,top:1,style:0},WHO[k],D&&D.names[k]&&D.names[k][2]);
return {spot,look,use:c=>g=c,place:p=>P[p](),thing:(t,x)=>T[t](x),man,WHO,arrow,F,SK,HC,TC,HS,things:Object.keys(T),places:Object.keys(P),tall:{schedule:80,door:78,fridge:74,copier:54,coffee:66,phonewall:68,cereal:60,pot:67,toaster:58,papers:58,dresser:53}}
})();
