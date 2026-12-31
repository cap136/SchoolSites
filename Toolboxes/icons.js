/* Toolboxes: the picture bank. Every picture is drawn here (no emojis), so they all match and nothing has to load.
   To add one: put a line in the group it belongs to: id:["Name","words that should suggest it", drawing].
   Drawings are 100 by 100. P = a path, C = a circle, R = a box, L = a line. The last thing in P, C and R is the color. */
(function(){
"use strict";
const K="#13201f",ST=`stroke="${K}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
const red="#ff5a5f",yel="#ffd23f",grn="#7fd9ab",blu="#6fa3ff",org="#ff8a3d",pnk="#ff9ecb",pur="#a98bf0",gry="#c9d3dc",brn="#b97a4a",sky="#bfe3ff",wht="#fff";
const P=(d,f)=>`<path d="${d}" fill="${f||"none"}" ${ST}/>`,C=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f||"none"}" ${ST}/>`,R=(x,y,w,h,r,f)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f||"none"}" ${ST}/>`;
const L=(d,c,w)=>`<path d="${d}" fill="none" stroke="${c||K}" stroke-width="${w||5}" stroke-linecap="round" stroke-linejoin="round"/>`,D=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c||K}"/>`,T=(a,s)=>`<g transform="${a}">${s}</g>`;
/* a person: skin, hair drawing, shirt */
const who=(skin,back,front,shirt,extra)=>(back||"")+P("M14 94c2-20 16-28 36-28s34 8 36 28z",shirt)+C(50,42,23,skin)+(front||"")+D(42,44,3)+D(58,44,3)+L("M42 53q8 6 16 0",K,4)+(extra||"");
const S1="#f6cfae",S2="#8d5a3b",S3="#c98f62",S4="#e8b48a",S5="#7a4b32";
const G=[
["Tools",{
 mine:["Wrench","fix repair adjust strateg support",`<path d="M34 12a20 20 0 0 0-14 32l-10 34c-2 8 8 14 14 8l24-28a20 20 0 0 0 20-28L54 44 40 38l-2-14z" fill="${gry}" ${ST}/>`+L("M62 60l22 26",K,16)+L("M62 60l22 26",red,7)],
 hammer:["Hammer","build make practice work",T("rotate(-38 50 50)",R(43,34,14,60,5,brn)+P("M22 12h44c10 0 16 6 18 16H66v8H34v-8H22z",gry))],
 driver:["Screwdriver","tweak adjust small change adapt",T("rotate(40 50 50)",R(45,44,10,38,1,gry)+P("M41 82h18l-4 12H45z",gry)+R(38,2,24,44,9,red)+L("M46 12v24M54 12v24",K,3))],
 pliers:["Pliers","grip hold tension",P("M44 44C28 58 24 74 26 92l10 0c0-16 6-28 18-38zM56 44c16 14 20 30 18 48l-10 0c0-16-6-28-18-38z",red)+P("M38 48C28 34 32 14 47 8v26h6V8c15 6 19 26 9 40l-8 8h-8z",gry)+C(50,46,5,wht)],
 tape:["Tape measure","measure progress data track monitor score assess",R(10,20,58,58,14,yel)+C(39,47,15,wht)+P("M68 62h26v16H40",wht)+L("M76 64v6M86 64v8",K,4)],
 level:["Level","balance even calm fair regulate steady",R(4,34,92,34,6,yel)+R(32,42,36,18,8,"#c9f7a5")+C(50,51,6,wht)+L("M42 42v18M58 42v18",K,3)+D(17,51,4)+D(83,51,4)],
 flash:["Flashlight","find notice look see focus attention spot",P("M8 40h38l14-12v44L46 60H8z",blu)+L("M20 50h12",K,5)+P("M60 28h8v44h-8z",gry)+L("M78 50h16M77 34l13-8M77 66l13 8","#e0a800",6)],
 saw:["Saw","cut break down smaller steps chunk",P("M36 30l58 26-4 12-7-2-5 5-7-7-6 5-6-8-7 4-6-8-8 4-6-7z",gry)+P("M36 30L30 58c-6 8-20 8-22-2l4-24c2-10 20-12 24-2z",org)+P("M20 38l-2 14",org)],
 drill:["Drill","practice repeat drill fluency",P("M14 22h46v26H42l4 34H22l4-34H14z",grn)+P("M60 26h12v18H60z",gry)+L("M74 35h20",K,6)+L("M44 56h8",K,5)+R(16,78,36,12,3,K)],
 brush:["Paintbrush","art create express draw color craft",T("rotate(40 50 50)",R(44,4,12,46,6,yel)+R(39,46,22,14,2,gry)+P("M39 60h22c4 14-4 22-11 34-7-12-15-20-11-34z",red))],
 glue:["Glue","stick connect together attach bond",P("M42 6h16l4 20H38z",org)+P("M30 26h40l6 14v46c0 4-2 6-6 6H30c-4 0-6-2-6-6V40z",wht)+R(24,50,52,24,0,blu)],
 ladder:["Ladder","step climb goal level up next progress",P("M26 94L34 6M74 94L66 6",0)+L("M33 22h34M31 40h38M29 58h42M28 76h44",K,11)+L("M33 22h34M31 40h38M29 58h42M28 76h44",yel,4)],
 bolt:["Nut and bolt","fit together match part",P("M38 6h24l8 10-8 12H38l-8-12z",gry)+R(41,28,18,54,3,gry)+L("M41 74h18",K,4)+P("M30 44h40l8 11-8 11H30l-8-11z",yel)],
 rope:["Rope","hold on tie knot connect support pull",L("M6 34c30-22 62 0 44 24S14 66 30 46s46-12 64 20",K,17)+L("M6 34c30-22 62 0 44 24S14 66 30 46s46-12 64 20","#e3b778",8)],
 goggles:["Safety goggles","safe protect see careful",L("M4 40l10 6M96 40l-10 6",K,8)+P("M14 34h72c6 0 8 6 6 14-2 14-8 22-18 22-12 0-14-12-24-12S38 70 26 70C16 70 10 62 8 48c-2-8 0-14 6-14z",sky)+L("M26 44l-6 10M70 44l-6 10",wht,5)],
 hat:["Hard hat","work job safe ready career vocational",P("M14 66c0-28 16-44 36-44s36 16 36 44z",yel)+P("M40 24v22M60 24v22M38 24c0-10 24-10 24 0",yel)+R(6,64,88,14,7,yel)],
 gear:["Gear","work system routine executive function process",P("M42 6h16l3 12 9 4 11-6 11 12-7 10 4 9 0 0 5 3v0l-5 3-4 9 7 10-11 12-11-6-9 4-3 12H42l-3-12-9-4-11 6L8 72l7-10-4-9-5-3 5-3 4-9-7-10 11-12 11 6 9-4z",blu)+C(50,50,14,wht)],
 key:["Key","unlock important main idea open vocabulary",C(30,32,22,yel)+C(26,28,6,wht)+P("M44 44L58 38 94 76v14H80v-8h-8v-9h-8v-8z",yel)+L("M46 46l10-6",yel,10)],
 lock:["Lock","private safe boundary boundaries consent secret",P("M30 46V30c0-26 40-26 40 0v16",0)+R(18,44,64,48,8,yel)+C(50,64,6,K)+L("M50 66v12",K,6)],
 duct:["Roll of tape","fix quick patch mend repair",C(44,48,36,gry)+C(44,48,16,wht)+P("M44 84h48V68H74",gry)],
 toolbox:["Toolbox","tools kit all together set",P("M34 34V18h32v16",0)+R(8,34,84,52,7,red)+L("M8 54h84")+R(40,46,20,18,4,yel)],
 bucket:["Bucket","fill kindness carry collect",P("M16 34c2-38 66-38 68 0",0)+P("M12 34h76l-10 56H22z",blu)+P("M12 34h76",0)+L("M30 48l4 28",wht,6)],
 shovel:["Shovel","dig deeper root cause why under",T("rotate(35 50 50)",R(45,14,10,44,2,brn)+P("M36 4h28v12H36z",red)+P("M32 56h36v20c0 10-10 18-18 22-8-4-18-12-18-22z",gry))],
 plug:["Plug","connect recharge power energy connection",P("M34 8v22M66 8v22",0)+P("M22 30h56v16c0 16-12 26-28 26S22 62 22 46z",org)+P("M50 72v8c0 14 24 14 34 4",0)],
 wheel:["Steering wheel","control choice choices drive in charge self-control",C(50,50,42,gry)+C(50,50,29,wht)+P("M21 46h58l-2 12H62l-7 20H45l-7-20H23z",gry)+C(50,54,7,yel)]}],
["Feelings and calm",{
 heart:["Heart","feeling love kind care empathy compassion",P("M50 88C16 66 8 48 11 33c4-16 26-19 39 1 13-20 35-17 39-1 3 15-5 33-39 55z",grn)+L("M36 46h.1M64 46h.1",K,8)+L("M38 58q12 10 24 0")],
 happy:["Happy face","happy joy glad positive",C(50,50,40,yel)+D(36,42,5)+D(64,42,5)+P("M30 56h40c-2 22-38 22-40 0z",wht)],
 sad:["Sad face","sad hurt grief loss cry disappoint",C(50,50,40,blu)+D(36,42,5)+D(64,42,5)+L("M34 70q16-14 32 0")+P("M70 52c6 8 8 16 0 16s-6-8 0-16z",wht)],
 mad:["Mad face","mad angry anger frustrat upset",C(50,50,40,red)+D(36,48,5)+D(64,48,5)+L("M26 34l16 8M74 34l-16 8M34 70q16-12 32 0")],
 worry:["Worried face","worry worries anxi nervous scared fear stress",C(50,50,40,pur)+D(36,46,5)+D(64,46,5)+L("M26 34l14-6M74 34l-14-6M30 68l8-6 8 6 8-6 8 6 8-6")],
 quiet:["Calm face","calm peace relax rest quiet mindful",C(50,50,40,grn)+L("M28 46q8 8 16 0M56 46q8 8 16 0M38 64q12 8 24 0")],
 mask:["Two faces","mixed feelings perspective act show hide mask",P("M36 26h54v26c0 18-14 30-26 30S36 72 36 52z",blu)+D(54,44,4)+D(74,44,4)+L("M56 66q8-7 16 0",K,4)+P("M8 12h50v26c0 18-13 28-25 28S8 56 8 38z",yel)+D(24,30,4)+D(43,30,4)+L("M24 46q9 9 18 0",K,4)],
 brain:["Brain","brain think regulat mind neuro self-talk",P("M48 16c-10-10-26-4-26 8-12 2-16 16-8 24-8 10-2 24 10 24 2 14 18 18 24 8zM52 16c10-10 26-4 26 8 12 2 16 16 8 24 8 10 2 24-10 24-2 14-18 18-24 8z",pnk)+L("M34 34q8 0 8 8M26 54q10-2 14 6M66 34q-8 0-8 8M74 54q-10-2-14 6",K,4)],
 breath:["Breath","breath breathe breathing air blow",L("M8 36h46c16 0 16-22 2-22-8 0-12 6-10 12M8 52h70c18 0 18-24 2-24M8 68h40c16 0 16 22 2 22-8 0-12-6-10-12",K,14)+L("M8 36h46c16 0 16-22 2-22-8 0-12 6-10 12M8 52h70c18 0 18-24 2-24M8 68h40c16 0 16 22 2 22-8 0-12-6-10-12",sky,5)],
 thermo:["Thermometer","temperature level how big size of zones intensity check-in",P("M40 58V18c0-14 20-14 20 0v40a19 19 0 1 1-20 0z",wht)+D(50,74,12,red)+L("M50 74V36",red,8)+L("M72 22h12M72 36h8M72 50h12")],
 battery:["Battery","energy tired recharge rest low burnout sleep",R(6,28,78,44,8,wht)+P("M84 42h8v16h-8z",K)+`<rect x="14" y="36" width="18" height="28" rx="3" fill="${red}"/><rect x="36" y="36" width="18" height="28" rx="3" fill="${yel}"/>`],
 volume:["Volume dial","volume voice loud intensity turn down level",C(50,54,34,gry)+C(50,54,20,wht)+L("M50 54L64 38",red,7)+L("M12 88l5-5M4 54h5M14 20l5 5M50 6v6M86 20l-5 5M96 54h-5M88 88l-5-5")],
 storm:["Storm cloud","storm hard rough crisis escalat big feelings meltdown",P("M26 62c-22 0-22-28-2-28 2-22 36-26 42-4 26-4 28 32 4 32z",gry)+P("M52 54L38 76h12l-6 20 22-28H54l8-14z",yel)],
 umbrella:["Umbrella","protect cope coping cover shelter ready",P("M8 52C10 6 90 6 92 52c-8-8-20-8-28 0-8-8-20-8-28 0-8-8-20-8-28 0z",pur)+P("M50 48v34c0 12-18 12-18 0",0)],
 sun:["Sun","bright hope optimis morning good day gratitude",L("M50 4v12M50 84v12M4 50h12M84 50h12M18 18l8 8M74 74l8 8M82 18l-8 8M26 74l-8 8",K,6)+C(50,50,24,yel)],
 moon:["Moon","night sleep bedtime rest dream",P("M62 10C30 8 10 34 18 60s42 36 66 14C52 78 38 40 62 10z",yel)+P("M76 24l3 8 8 3-8 3-3 8-3-8-8-3 8-3z",wht)],
 wave:["Wave","wave urge ride surf come and go flow flexib",P("M4 86c0-44 30-70 58-66 22 3 28 22 18 32-8 8-20 2-18-8-14 4-14 26 4 34 10 5 22 4 30 0v8z",blu)+L("M20 74q8-24 26-34",wht,5)],
 rainbow:["Rainbow","after hope different variety neurodivers include",L("M12 80a38 38 0 0 1 76 0",K,30)+L("M8 80a42 42 0 0 1 84 0",red,7)+L("M15 80a35 35 0 0 1 70 0",yel,7)+L("M22 80a28 28 0 0 1 56 0",blu,7)+`<path d="M-9 81h43M66 81h43" stroke="#13201f" stroke-width="5"/>`],
 balloon:["Balloon","let go release celebrate worry float",P("M50 8c20 0 32 14 32 32S62 74 50 74 18 58 18 40 30 8 50 8z",red)+P("M44 74h12l-6-6z",red)+P("M50 74c-10 8 10 12 0 22",0)+L("M32 34c2-8 6-10 10-12",wht,5)],
 jar:["Calm jar","calm jar settle glitter sensory bottle wait",R(30,6,40,14,4,yel)+P("M26 20h48c8 8 10 14 10 24v38c0 6-4 10-10 10H26c-6 0-10-4-10-10V44c0-10 2-16 10-24z",sky)+D(34,76,5,pur)+D(52,80,5,red)+D(68,74,5,grn)+D(44,62,4,yel)+D(62,54,4,pur)+D(36,44,4,grn)]}],
["People and talking",{
 talk:["Two speech bubbles","talk conversation discuss communicat say",P("M8 14h56v38H32L18 66V52H8z",wht)+P("M92 36H72v24H46v14h22l14 14V74h10z","#8ea0ff")+L("M22 28h28M22 39h18")],
 say:["Speech bubble","words script opener say phrase sentence starter",P("M8 14h84v52H46L26 86V66H8z",yel)+L("M24 32h52M24 48h34")],
 think:["Thought bubble","think thought wonder imagine reframe",P("M28 62C6 62 4 34 24 32c2-24 38-28 46-10 24-4 30 34 4 38-8 8-20 8-26 0-6 6-14 6-20 2z",wht)+C(28,78,7,wht)+C(14,90,4,wht)],
 ear:["Ear","listen hear active listening",P("M24 42C22 4 82 4 78 42c-2 20-18 20-20 36-2 18-28 18-30 0",S4)+P("M38 42c0-20 28-20 26 0-2 10-14 8-14 20",0)],
 eye:["Eye","see look notice observe watch perspective",P("M4 50C24 16 76 16 96 50 76 84 24 84 4 50z",wht)+C(50,50,18,blu)+D(50,50,8)],
 question:["Question","question ask why curious wonder unsure",C(50,50,42,blu)+L("M36 38c0-20 30-18 28 0-1 10-14 10-14 22",wht,9)+D(50,75,6,wht)],
 mega:["Megaphone","advocate self-advoca speak up announce voice",P("M10 40h18l44-24v60L28 58H10z",org)+P("M22 58l8 30h14l-8-26",org)+L("M82 34l10-6M84 48h12M82 62l10 6")],
 phone:["Phone","call contact family text reach out",R(26,4,48,92,9,K)+`<rect x="33" y="16" width="34" height="60" rx="2" fill="${sky}"/>`+D(50,86,4,wht)],
 mail:["Letter","letter email note send write family parent",R(6,20,88,62,6,wht)+P("M8 24l42 34 42-34",0)],
 shake:["Two hands","agree help partner collaborat together repair apolog trust",P("M2 34h20l18 6 14 14-8 10-16-8-8 10H2z",S2)+P("M98 34H78L56 36 38 50c2 8 10 8 18 2l18 16h24z",S1)+L("M56 68l-8 8M66 66l-8 10",K,5)],
 hand:["Raised hand","ask help hand up volunteer turn stop wait",P("M28 58V26c0-8 11-8 11 0v18V14c0-8 11-8 11 0v28V16c0-8 11-8 11 0v28V26c0-8 11-8 11 0v38c0 20-10 30-24 30-12 0-18-8-24-18L14 58c-5-9 6-14 14 0z",S3)],
 team:["Group","team friend group class belong community social together",P("M4 86c0-18 8-26 22-26s22 8 22 26z",grn)+C(26,42,14,S5)+P("M52 86c0-18 8-26 22-26s22 8 22 26z",pur)+C(74,42,14,S1)+P("M24 94c0-20 10-30 26-30s26 10 26 30z",yel)+C(50,44,16,S3)],
 kid1:["Student, curly hair","student kid child teen",who(S2,`<g fill="${K}"><circle cx="28" cy="34" r="13"/><circle cx="36" cy="20" r="13"/><circle cx="52" cy="14" r="13"/><circle cx="66" cy="22" r="13"/><circle cx="73" cy="36" r="12"/></g>`,P("M30 34c8-12 32-12 40 0",0),yel)],
 kid2:["Student, long hair","student kid child teen",who(S1,P("M24 74V38C24 8 76 8 76 38v36z","#a5522a"),P("M28 38c10-2 18-8 22-16 4 8 12 14 22 16-2-26-42-26-44 0z","#a5522a"),blu)],
 kid3:["Student with headphones","headphones sensory quiet noise student",who(S4,P("M27 36C24 8 76 8 73 36z","#3a2a20"),L("M24 42C22 4 78 4 76 42",K,6)+R(17,36,13,20,5,red)+R(70,36,13,20,5,red),grn)],
 kid4:["Student with glasses","student teen glasses reader",who(S3,"",P("M26 40c-2-34 50-34 48 0-6-10-16-14-26-14s-18 4-22 14z",K)+`<g fill="#fff8" ${ST.replace('"5"','"3.5"')}><circle cx="41" cy="44" r="8"/><circle cx="59" cy="44" r="8"/><path d="M49 44h2"/></g>`,org)],
 kid5:["Person in a headscarf","adult staff teacher parent family",who(S4,P("M20 84C14 4 86 4 80 84z",pur),P("M28 46c0-26 44-26 44 0 0-34-44-34-44 0z",pur),pur)],
 kid6:["Adult with a beard","adult staff teacher dad parent caregiver",who(S5,"",P("M28 34c2-22 42-22 44 0-14-6-30-6-44 0z",K)+P("M28 46c0 28 44 28 44 0-4 6-8 6-12 4H40c-4 2-8 2-12-4z",K)+L("M43 58h14",wht,4),blu)],
 kid7:["Wheelchair user","wheelchair access mobility accessib",C(44,66,26,sky)+C(44,66,8,wht)+C(46,16,11,S2)+P("M38 30h16l4 24h20l8 26h-12l-6-16H42z",red)+C(82,88,6,wht)],
 family:["Family","family home parent caregiver sibling",P("M8 92c0-26 6-34 20-34s20 8 20 34z",blu)+C(28,38,14,S2)+P("M54 92c0-26 6-34 20-34s18 8 18 34z",red)+C(74,38,14,S3)+P("M36 94c0-14 4-20 15-20s15 6 15 20z",yel)+C(51,62,11,S2)],
 aac:["Talking board","aac device communication board pictures choice",R(8,14,84,72,8,wht)+`<rect x="18" y="24" width="18" height="16" rx="3" fill="${red}"/><rect x="41" y="24" width="18" height="16" rx="3" fill="${yel}"/><rect x="64" y="24" width="18" height="16" rx="3" fill="${grn}"/><rect x="18" y="46" width="18" height="16" rx="3" fill="${blu}"/><rect x="41" y="46" width="18" height="16" rx="3" fill="${pur}"/><rect x="64" y="46" width="18" height="16" rx="3" fill="${org}"/>`+L("M22 74h56",K,5)]}],
["Think and plan",{
 bulb:["Light bulb","idea learn understand insight solve know",P("M34 66C14 50 20 8 50 8s36 42 16 58v8H34z",yel)+P("M36 74h28v10H36zM42 84h16v8H42z",gry)+L("M42 44l8 8 8-8M50 52v20",K,4)],
 find:["Magnifying glass","look closer find function investigate detective clue assess",L("M64 64l26 26",K,17)+L("M66 66l24 24",org,7)+C(42,42,32,sky)+L("M24 40c2-10 8-14 16-16",wht,6)],
 puzzle:["Puzzle piece","problem solve solving fit piece figure out",P("M10 32h24c-8-22 26-22 18 0h24v22c22-8 22 26 0 18v20H52c8-20-26-20-18 0H10V68c18 8 18-26 0-18z",grn)],
 map:["Map","map plan path route where",P("M6 22l28-10 32 10 28-10v66L66 88 34 78 6 88z",wht)+P("M34 12v66M66 22v66",0)+L("M16 66q10-20 26-14t18-16",red,5)+L("M74 34l10 10M84 34L74 44",red,5)],
 compass:["Compass","direction values guide choose decide decision",C(50,50,42,wht)+P("M50 16l10 34H40z",red)+P("M50 84L40 50h20z",gry)+D(50,50,4)],
 path:["Path","path steps journey sequence",L("M20 90c0-24 60-18 60-40S26 38 26 12",K,20)+L("M20 90c0-24 60-18 60-40S26 38 26 12",yel,10)+C(20,88,8,red)+C(26,13,8,"#26de81")],
 stairs:["Stairs","steps step by step level up growth progress",P("M6 90V72h22V54h22V36h22V18h22v72z",blu)+L("M14 52L56 14M42 12l14 2-2 14",red,6)],
 target:["Target","goal aim target focus objective",C(46,54,36,wht)+C(46,54,21,"#8ea0ff")+D(46,54,6)+P("M46 54l36-38M82 16l2-10M82 16l11-1",0)],
 flag:["Flag","finish goal reach mileston start red flag warning",L("M22 6v88",K,8)+P("M24 10c20-8 34 10 62 0v40c-28 10-42-8-62 0z",red)],
 check:["Checklist","check list task finish routine to do organiz",R(16,10,68,84,7,wht)+R(36,4,28,14,4,yel)+L("M26 36l6 6 10-12M26 60l6 6 10-12","#1fa86a",6)+L("M52 38h20M52 62h20M28 80h44")],
 cal:["Calendar","schedule calendar day week plan when date",R(10,18,80,72,6,wht)+P("M10 40V24c0-4 2-6 6-6h68c4 0 6 2 6 6v16z",red)+L("M30 8v18M70 8v18",K,6)+D(30,56,5)+D(50,56,5)+D(70,56,5)+D(30,74,5)+D(50,74,5,red)],
 plan:["Planner","planner week blocks organiz",R(10,18,80,72,6,wht)+P("M10 38h80",0)+P("M30 8v18M70 8v18",0)+`<rect x="24" y="50" width="16" height="14" fill="${org}"/><rect x="48" y="50" width="28" height="14" fill="${blu}"/><rect x="24" y="70" width="34" height="10" fill="#26de81"/>`],
 timer:["Timer","time wait timer how long countdown",C(50,54,36,wht)+P("M50 54V18a36 36 0 0 1 31 54z",red)+P("M42 8h16",0)],
 sand:["Sand timer","patien wait delay pause slow down time",P("M22 8h56M22 92h56",0)+P("M28 8h44c0 24-14 30-14 42s14 18 14 42H28c0-24 14-30 14-42S28 32 28 8z",sky)+P("M36 28h28L50 46zM34 90c2-14 32-14 32 0z",yel)],
 pencil:["Pencil and paper","write worksheet journal adapt",R(12,10,58,80,5,wht)+P("M24 30h34M24 46h24M24 62h16",0)+P("M50 78l4-16 30-32 12 11-31 32z",yel)],
 journal:["Journal","journal diary reflect reflection notebook write log",R(18,8,66,84,6,pur)+P("M32 8v84",0)+R(44,24,30,20,3,wht)+L("M12 24h12M12 42h12M12 60h12M12 78h12",K,5)],
 story:["Open book","read story book learn about",P("M50 24C38 14 22 12 8 16v64c14-4 30-2 42 8 12-10 28-12 42-8V16c-14-4-30-2-42 8z",wht)+P("M50 24v64",0)+C(29,42,8,yel)+P("M64 40h16M64 54h16",0)],
 books:["Books","books library research background",R(12,20,20,68,3,red)+R(32,10,22,78,3,yel)+P("M58 26l18-6 18 62-18 6z",blu)+P("M4 90h92",0)],
 folder:["Folder","folder file resource keep other",P("M8 24c0-4 2-6 6-6h24l8 10h40c4 0 6 2 6 6v46c0 4-2 6-6 6H14c-4 0-6-2-6-6z",yel)+P("M8 42h84",0)],
 chart:["Bar graph","data graph chart results baseline",P("M10 8v82h84",0)+R(22,54,16,36,1,red)+R(46,36,16,54,1,yel)+R(70,18,16,72,1,grn)],
 scale:["Scale","fair weigh pros cons consequence compare both sides",P("M50 10v78M28 90h44M14 26h72",0)+P("M4 60l14-34 14 34c-4 12-24 12-28 0zM68 60l14-34 14 34c-4 12-24 12-28 0z",yel)],
 branch:["Two paths","choice choices option if then decision either or",L("M50 94V60L20 34V14M50 60l30-26V14",K,17)+L("M50 94V60L20 34V14M50 60l30-26V14",yel,7)+P("M8 18L20 4l12 14zM68 18L80 4l12 14z",red)]}],
["Safe and strong",{
 shield:["Shield","protect safe safety boundary defend",P("M50 6c12 8 24 12 38 12 0 38-10 62-38 76C22 80 12 56 12 18c14 0 26-4 38-12z",blu)+L("M32 50l13 14 24-28",wht,9)],
 anchor:["Anchor","ground grounding steady hold strong",C(50,16,9,wht)+L("M50 26v62M30 38h40M10 60c4 40 76 40 80 0",K,15)+L("M50 28v60M31 38h38M11 61c5 37 73 37 78 0",blu,5)],
 ring:["Life ring","help rescue crisis support emergency",C(50,50,42,wht)+P("M36 10a42 42 0 0 1 28 0l-8 22a18 18 0 0 0-12 0zM36 90a42 42 0 0 0 28 0l-8-22a18 18 0 0 1-12 0zM10 36a42 42 0 0 0 0 28l22-8a18 18 0 0 1 0-12zM90 36a42 42 0 0 1 0 28l-22-8a18 18 0 0 0 0-12z",red)+C(50,50,18,"#f2fbfa")],
 bridge:["Bridge","transition connect get across bridge between",P("M4 70h92v12H4z",org)+P("M26 70V24M74 70V24M4 56C14 50 22 40 26 26c10 40 38 40 48 0 4 14 12 24 22 30M38 50v20M50 56v14M62 50v20",0)],
 house:["House","home safe place belong",P("M14 46v44h72V46",yel)+P("M4 50L50 10l46 40",0)+P("M14 44L50 12l36 32z",red)+R(41,58,18,32,2,wht)],
 tent:["Tent","quiet space calm corner break cozy",P("M50 14L94 86H6z",grn)+P("M50 34l18 52H32z",K)+P("M50 14L44 6M50 14l6-8",0)],
 stop:["Stop hand","stop no refuse limit boundary pause",P("M32 8h36l24 24v36L68 92H32L8 68V32z",red)+`<path d="M34 54V36c0-6 8-6 8 0v10V28c0-6 8-6 8 0v18V30c0-6 8-6 8 0v18V36c0-6 8-6 8 0v24c0 12-6 18-16 18-8 0-12-5-16-12l-7-10c-2-6 4-8 7-2z" fill="#fff"/>`],
 light:["Traffic light","stop think go zones impulse self-control",R(28,4,44,86,12,K)+D(50,22,11,red)+D(50,47,11,yel)+D(50,72,11,"#26de81")],
 weight:["Dumbbell","strong strength exercise movement practice resilien",L("M28 50h44",K,12)+R(18,24,16,52,5,red)+R(66,24,16,52,5,red)+R(6,36,12,28,4,gry)+R(82,36,12,28,4,gry)],
 patch:["Bandage","heal hurt repair recover fix mistake",T("rotate(-40 50 50)",R(4,32,92,36,18,"#f2c79b")+R(32,32,36,36,0,"#fbe6cf")+D(43,43,3)+D(57,43,3)+D(43,57,3)+D(57,57,3))],
 bounce:["Bounce back","bounce back resilien recover try again setback",L("M4 90h92",K,6)+C(76,30,17,org)+L("M66 18q10 12 6 28M60 32q16-6 32 2",K,3)+L("M6 26Q26 38 36 86Q42 56 56 46",K,5)],
 again:["Try again","again retry repeat redo practice growth mindset",L("M80 34A36 36 0 1 0 86 56",K,17)+L("M80 34A36 36 0 1 0 86 56",grn,7)+P("M90 12v28H62z",grn)],
 light2:["Lighthouse","guide support person show the way adult lead",P("M38 34h24l8 58H30z",wht)+P("M36 52h28l2 14H34z",red)+R(38,18,24,16,2,yel)+P("M34 18L50 4l16 14z",red)+L("M28 24L8 16M28 30L8 38M72 24l20-8M72 30l20 8","#e0a800",5)],
 rock:["Mountain","hard big challenge climb persever grit overcome",P("M2 88L38 18l20 36 12-18 28 52z",pur)+P("M38 18L27 40l8-3 6 6 8-6z",wht)+L("M38 18V4",K,4)+P("M38 4l14 5-14 6z",red)]}],
["Grow",{
 grow:["Sprout","grow growth resilien new start",P("M50 92V44",0)+P("M50 56C26 56 14 42 16 22c22-2 34 12 34 34z",grn)+P("M50 46c0-22 12-34 34-34 2 22-12 34-34 34z",yel)+P("M24 92h52",0)],
 tree:["Tree","root strong grow values identity",P("M42 60h16l4 34H38z",brn)+P("M50 6c16 0 22 10 20 18 16 4 16 28 0 32-6 10-34 10-40 0-16-4-16-28 0-32C28 16 34 6 50 6z",grn)],
 seed:["Watering can","water nurture care grow support",P("M24 40h42v44c0 4-2 6-6 6H30c-4 0-6-2-6-6z",blu)+P("M24 62L8 34M66 48c28-14 28 34 0 30M30 40c0-22 30-22 30 0",0)+L("M2 36l12-8",K,6)],
 flower:["Flower","bloom kind garden spring",P("M50 58v36M50 82c-16 0-20-8-22-16 14-2 20 4 22 16z",grn)+`<g fill="${pnk}" ${ST}><circle cx="50" cy="18" r="13"/><circle cx="69" cy="32" r="13"/><circle cx="62" cy="53" r="13"/><circle cx="38" cy="53" r="13"/><circle cx="31" cy="32" r="13"/></g>`+C(50,37,11,yel)],
 fly:["Butterfly","change transform become transition",P("M48 46C38 8 4 10 8 34c2 14 16 20 28 18-16 4-20 18-12 28 10 12 24-4 24-26zM52 46c10-38 44-36 40-12-2 14-16 20-28 18 16 4 20 18 12 28-10 12-24-4-24-26z",org)+L("M50 34v46",K,8)+L("M50 34L40 18M50 34l10-16",K,4)],
 nest:["Nest","belong safe care young",P("M12 56h76c0 20-16 34-38 34S12 76 12 56z",brn)+`<g fill="${sky}" ${ST}><ellipse cx="34" cy="46" rx="11" ry="15"/><ellipse cx="66" cy="46" rx="11" ry="15"/><ellipse cx="50" cy="42" rx="12" ry="16"/></g>`+P("M8 56h84M24 70l12 6M50 66l-4 12M74 68l-12 8",0)]}],
["Everyday",{
 star:["Star","star earn reward reinforc token good job strength",P("M50 8l13 27 29 4-21 20 5 29-26-14-26 14 5-29L8 39l29-4z",yel)],
 trophy:["Trophy","win success achieve celebrate proud accomplish",P("M28 18H10c0 20 8 28 22 28M72 18h18c0 20-8 28-22 28",0)+P("M28 8h44v26c0 18-8 26-22 26S28 52 28 34z",yel)+P("M50 60v18M30 90h40l-6-12H36z",brn)],
 gift:["Gift","give share kindness reward thank",R(14,44,72,48,3,pnk)+R(8,28,84,18,3,red)+L("M50 28v64",yel,9)+P("M50 28C34 26 24 16 32 8s16 6 18 20c2-14 10-28 18-20s-2 18-18 20z",yel)],
 pack:["Backpack","school pack ready carry morning",P("M36 18c0-16 28-16 28 0",0)+P("M20 88V42c0-34 60-34 60 0v46c0 4-2 6-6 6H26c-4 0-6-2-6-6z",org)+R(30,56,40,26,5,yel)+L("M36 38h28")],
 stand:["Standing up","body move movement stretch exercise stand up behavior",C(50,20,13,yel)+L("M34 58L14 40M66 58l20-18")+P("M32 92V56c0-12 8-18 18-18s18 6 18 18v36H54V72h-8v20z",org)],
 present:["Slides on a screen","slide lesson teach training present",R(10,12,80,50,5,wht)+P("M50 62v14M30 92l20-16 20 16",0)+L("M24 48l14-14 12 10 22-18","#2f6fe0",6)],
 film:["Clapboard","video movie watch clip film",R(8,34,84,52,6,wht)+P("M8 34l6-18 78-2v20z",K)+L("M28 16l-6 16M50 15l-6 17M72 15l-6 17",wht,6)+P("M42 48l22 12-22 12z",yel)],
 paint:["Paint palette","art paint create craft",P("M50 12c-24 0-40 16-40 36s16 38 36 38c10 0 8-10 6-14-3-8 4-13 12-13h12c10 0 14-8 14-15 0-18-18-32-40-32z",wht)+D(30,42,7,red)+D(46,28,7,yel)+D(66,32,7,blu)+D(30,62,7,"#26de81")],
 music:["Music note","music song listen sing playlist",P("M38 74V18l44-10v54",0)+P("M38 34l44-10",0)+`<g fill="${pur}" ${ST}><ellipse cx="26" cy="76" rx="13" ry="11"/><ellipse cx="70" cy="64" rx="13" ry="11"/></g>`],
 dice:["Dice","game play roll turn chance",T("rotate(-10 50 50)",R(14,14,72,72,14,wht)+D(33,33,7,red)+D(67,33,7,red)+D(50,50,7,red)+D(33,67,7,red)+D(67,67,7,red))],
 cards:["Cards","cards card deck cue sort match",T("rotate(-14 40 50)",R(16,16,44,64,6,blu))+T("rotate(10 60 50)",R(38,18,44,64,6,wht)+P("M60 38l10 13-10 13-10-13z",red))],
 blocks:["Blocks","build play foundation basic block stack",R(8,52,40,40,4,red)+R(52,52,40,40,4,blu)+R(30,12,40,40,4,yel)],
 ball:["Ball","play sport recess outside",C(50,50,41,red)+P("M12 34q38 22 76 0M12 66q38-22 76 0",0)],
 cup:["Warm drink","break cozy comfort drink cope self-care",P("M14 34h56v34c0 14-10 22-28 22S14 82 14 68z",wht)+P("M70 42c26-6 26 32 0 30",0)+L("M30 24c-6-8 6-10 0-18M50 24c-6-8 6-10 0-18",K,4)+L("M26 50h32",red,7)],
 fidget:["Fidget spinner","fidget sensory hands busy",`<g fill="${grn}" ${ST}><circle cx="50" cy="24" r="18"/><circle cx="26" cy="68" r="18"/><circle cx="74" cy="68" r="18"/></g>`+P("M50 40l14 22H36z",grn)+C(50,54,10,yel)+D(50,24,7)+D(26,68,7)+D(74,68,7)],
 bed:["Bed","sleep rest tired bedtime",P("M8 26v62M92 88V60",0)+P("M8 50h70c8 0 14 6 14 14v12H8z",blu)+R(14,38,26,18,7,wht)],
 plate:["Plate and fork","food eat lunch snack nutrition hungry",C(58,50,36,wht)+C(58,50,20,grn)+L("M12 10v18M5 10v16c0 10 14 10 14 0V10M12 34v56",K,5)],
 bus:["School bus","bus ride travel field trip school community",P("M6 24c0-4 2-6 6-6h58c4 0 6 2 8 6l6 22h10v28H6z",yel)+R(16,28,16,16,2,sky)+R(38,28,16,16,2,sky)+P("M60 28h10l5 16H60z",sky)+C(26,76,11,gry)+C(74,76,11,gry)],
 coin:["Coins","money budget pay save bank buy",`<g fill="${yel}" ${ST}><ellipse cx="38" cy="78" rx="30" ry="12"/><ellipse cx="38" cy="66" rx="30" ry="12"/><ellipse cx="38" cy="54" rx="30" ry="12"/></g>`+C(70,28,21,yel)+L("M70 18v20",K,6)],
 tablet:["Laptop","computer website online app technology screen",R(16,16,68,50,5,K)+`<rect x="23" y="23" width="54" height="36" rx="2" fill="${sky}"/>`+P("M4 80l10-14h72l10 14z",gry)],
 print:["Printer","print printable handout worksheet",R(28,6,44,30,2,wht)+R(8,34,84,38,7,blu)+R(26,58,48,34,2,wht)+L("M36 70h28M36 81h18")+D(80,46,4,yel)]}]];
const ALL={},LIST=[];G.forEach(([g,o])=>{for(const id in o){const [t,k,s]=o[id];if(ALL[id])console.warn("Two pictures called "+id);ALL[id]={id,g,t,k:(t+" "+k).toLowerCase(),s};LIST.push(ALL[id])}});
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
/* an id from the bank, or the web address of a picture */
const svg=i=>/^https:\/\//.test(i||"")?`<img src="${esc(i)}" alt="" loading="lazy">`:`<svg viewBox="0 0 100 100" aria-hidden="true">${(ALL[i]||ALL.mine).s}</svg>`;
/* pictures that go with some words, best first. A word matches when it starts the same way ("breathing" and "breath"). */
const SKIP=new Set("the and for with your you what when how out about into from this that them they are not can have get its some more tool tools new note use using things".split(" "));
const same=(a,b)=>a===b?3:a.length>3&&b.length>3&&(a.startsWith(b)||b.startsWith(a))?2:0;
function guess(text,max){const W=String(text||"").toLowerCase().split(/[^a-z]+/).filter(w=>w.length>2&&!SKIP.has(w));if(!W.length)return [];
 return LIST.map((x,i)=>{const kw=x.w||(x.w=x.k.split(/[^a-z]+/).filter(w=>w.length>2&&!SKIP.has(w)));return [W.reduce((n,w)=>n+Math.max(0,...kw.map(y=>same(w,y))),0),i,x.id]}).filter(a=>a[0]).sort((a,b)=>b[0]-a[0]||a[1]-b[1]).slice(0,max||8).map(a=>a[2])}
const KIND={Video:"film",Movie:"film",Show:"film",Book:"books",Slideshow:"present",Training:"present",Lesson:"present",Game:"dice",Activity:"blocks",Printable:"print",Handout:"print",Worksheet:"pencil",Timer:"timer",Routine:"check",Goal:"target",Note:"pencil",Website:"tablet",Strategy:"brain",Reinforcer:"star"};
/* the picture a tool gets until somebody picks one */
const auto=x=>guess(x.t,1)[0]||KIND[x.k]||guess(x.d,1)[0]||"mine";
window.TBI={GROUPS:G.map(([g,o])=>[g,Object.keys(o)]),ALL,svg,guess,auto};
})();
