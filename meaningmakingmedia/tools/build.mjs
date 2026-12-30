/* Builds data/bank.js from the word lists in this folder.
   node tools/build.mjs            (run from the site folder)
   bank-*.txt: #T topic | ? question | ## group | title | scene | what happens | question to ask | links | also in topics */
import fs from "node:fs";import path from "node:path";import {fileURLToPath} from "node:url";
const here=path.dirname(fileURLToPath(import.meta.url)),rd=f=>fs.readFileSync(path.join(here,f),"utf8");
const T=new Map(),I=[],used={};
const slug=s=>s.toLowerCase().replace(/&/g,"and").replace(/['’.!?"“”,:()]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const id=(n,t,s)=>{let b=n+"-"+slug(t).slice(0,24)+"-"+slug(s).slice(0,22);b=b.replace(/-+$/,"");used[b]=(used[b]||0)+1;return used[b]>1?b+"-"+used[b]:b};
const links=s=>(s||"").split(" ; ").map(x=>x.trim()).filter(Boolean).map(x=>{const i=x.lastIndexOf(">http");if(i<0)throw new Error("link: "+x);return [x.slice(0,i),x.slice(i+1)]});
const meta=new Map(rd("titles.txt").split("\n").filter(Boolean).map(l=>{const [t,k,y,a,n]=l.split("|").map(x=>x.trim());return [t,{t,k,y,a:a.split(""),n:n||""}]}));
const A={K:"Kids",T:"Teens",A:"Adults"};
let top=null,grp=null;
for(const f of ["bank-1.txt","bank-2.txt","bank-3.txt","bank-4.txt"])for(const raw of rd(f).split("\n")){const l=raw.trim();if(!l)continue;
 if(l.startsWith("#T ")){const [n,t,d,big,key]=l.slice(3).split(" | ").map(x=>x.trim());top={n:+n,t,d,big,key,q:[],g:[]};T.set(+n,top);continue}
 if(l.startsWith("? ")){top.q.push(l.slice(2));continue}
 if(l.startsWith("## ")){const [t,d]=l.slice(3).split(" :: ");grp={id:top.n+"-"+slug(t).slice(0,26),t,d:d||""};top.g.push(grp);continue}
 const [t,s0,w,ask0,lk,also]=l.replace(/ \| \| /g," |  | ").split(" | ").map(x=>x.trim());const check=/\{check\}/.test(l)?1:0,cl=x=>(x||"").replace(/\s*\{check\}/,"");
 I.push({id:id(top.n,t,cl(s0)),t,s:cl(s0),w,q:cl(ask0),l:links(lk),n:top.n,g:grp.id,also:(also||"").split(",").filter(Boolean).map(Number),...(check?{c:1}:{})})}
/* topic 5: her "doing the best they can" list from Thrive Bank */
{const M=JSON.parse(rd("thrive.json"));const t={n:5,t:"Doing the best they can",d:"Was it on purpose, or were they having a hard time?",big:"From your Thrive Bank list. Each one shows a character who looked mean, difficult or lazy until someone learned what was going on. It goes with Ross Greene's \"kids do well if they can\" and Brené Brown's question: what if they're doing the best they can?",key:"You can be upset and they can be having a hard time. Both can be true.",q:["Were they doing it on purpose?","What did we find out later that changed how you see them?","What might they have been feeling?","Is this \"won't\" or \"can't right now\"?","Assuming good intent doesn't mean no boundaries. What would a kind limit sound like?"],g:[{id:"5-kids",t:"With kids",d:"Movies and episodes most kids know."},{id:"5-teens",t:"With teens",d:"Older stories, same question."},{id:"5-adults",t:"With staff and other adults",d:"Good openers for a staff meeting."},{id:"5-bluey",t:"Bluey",d:"Short episodes that fit in a morning meeting."}]};T.set(5,t);
 for(const m of M){let tt=m.title,s="The turning point";const e=/^(Bluey|Sesame Street): "(.+)"$/.exec(tt);if(e){tt=e[1];s=`"${e[2]}"`}
  const map={"Avatar: The Last Airbender (Zuko's arc)":["Avatar: The Last Airbender","Zuko and Uncle Iroh"],"Ted Lasso (Season 1)":["Ted Lasso","The darts scene, and forgiving Rebecca"],"Loop (Pixar short)":["Loop","Renee and Marcus in the canoe"],"Barbie (2023)":["Barbie","Gloria says it out loud"],"The Grinch (2018)":["The Grinch","Cindy Lou and the Grinch"]}[tt];if(map)[tt,s]=map;
  const ask=m.ask.replace(/^\((Staff PD|Adults)\) /,"");I.push({id:id(5,tt,s),t:tt,s,w:m.moment,q:ask,l:tt==="Ted Lasso"?[["The darts scene","https://www.youtube.com/watch?v=CDRXv80F3Us"]]:[],n:5,g:tt==="Bluey"?"5-bluey":m.age==="Kids"?"5-kids":m.age==="Teens"?"5-teens":"5-adults",also:[]})}}
/* topic 7: Self-Compassion Scale, one group per statement */
{const t={n:7,t:"Self-compassion, always to never",d:"One statement, three characters",big:"Each statement comes from Kristin Neff's Self-Compassion Scale. For each one there is a character who would almost always say it, one who sometimes would and one who almost never would. These come from general knowledge of the shows, so rewatch a scene before you use it.",key:"Leslie Knope and Ron Swanson are the steady ones. Meredith Grey, Jan Levinson and Ross Geller are the hard-on-themselves ones. Two or three characters used again and again are easier to remember than a new one each time.",q:["Where would you put yourself on this one today?","What would this character say to a friend in the same spot?","What helped the \"sometimes\" character get there?","Which character do you sound like after a hard day?"],g:[],spec:1,src:"Neff, K. D. (2003). The development and validation of a scale to measure self-compassion. Self and Identity, 2(3), 223-250."};T.set(7,t);
 rd("spectrum.txt").split("\n").filter(Boolean).forEach((l,i)=>{const [st,sign,...c]=l.split("|"),g={id:"7-s"+(i+1),t:st,d:sign==="+"?"Saying this often is a sign of self-compassion.":"Saying this often is a sign of being hard on yourself."};t.g.push(g);
  c.forEach((x,j)=>{const [tt,who,w]=x.split("~");const v=["Almost always","Sometimes","Almost never"][j];I.push({id:"7-"+(i+1)+"abc"[j],t:tt,s:who,w,q:"",l:[],n:7,g:g.id,also:[],v})})})}
/* topic 16: clips from her book training decks */
{const D=JSON.parse(rd("decks.json"));const gone=new Set(rd("clips-gone.txt").split(/\s+/).filter(Boolean));
 const t={n:16,t:"Book clips for training",d:"Videos matched to the books on your shelf",big:"The clips from your eight book training decks, grouped by book. Each one shows a single idea, so you can pick a clip for the point you are making.",key:"Preview every clip. Some are uploaded by fans and can disappear.",q:["Where did you see the idea in the clip?","When has this happened here?","What would you try tomorrow?"],g:[]};T.set(16,t);
 for(const d of D){const g={id:"16-"+slug(d.book),t:d.book,d:"By "+d.author+"."};t.g.push(g);for(const c of d.clips){const y=c.u.match(/(?:v=|shorts\/)([\w-]{11})/)[1];const m=/^(.+?): (.+)$/.exec(c.t);let tt=c.t,s=c.idea;
   const known=/^Daniel Tiger:/.test(c.t)?"Daniel Tiger":[...meta.keys()].find(k=>c.t===k||c.t.startsWith(k+":")||c.t.startsWith(k+" (")||c.t.startsWith(k+"'"));if(known){tt=known==="Daniel Tiger"?"Daniel Tiger's Neighborhood":known;s=c.t.slice(known.length).trim().replace(/^['’]\s*/,"").replace(/^:\s*/,"").replace(/^\((\d{4}|read-aloud|full episode)\):?\s*/,"")||c.idea;s=s.replace(/^\((.+)\)$/,"$1")}
   else{tt="Talks and explainers";s=c.t}
   I.push({id:id(16,tt,s),t:tt,s,w:c.d,q:"",idea:c.idea,l:gone.has(y)?[]:[["Watch the clip",c.u]],n:16,g:g.id,also:[],...(gone.has(y)?{gone:1}:{})})}}}
/* topic 17 also shows every Parks and Rec example from the other topics */
I.forEach(x=>{if(x.t==="Parks and Recreation"&&x.n!==17)x.also=[...(x.also||[]),17]});
const miss=[...new Set(I.map(x=>x.t))].filter(t=>!meta.has(t));if(miss.length){console.log("No details for:\n"+miss.join("\n"));process.exitCode=1}
const topics=[...T.values()].sort((a,b)=>a.n-b.n);
const titles=[...meta.values()].filter(m=>I.some(x=>x.t===m.t)).map(m=>({id:slug(m.t),t:m.t,k:m.k,y:m.y,a:m.a.map(x=>A[x]),n:m.n}));
const unused=[...meta.keys()].filter(t=>!I.some(x=>x.t===t));if(unused.length)console.log("Not used: "+unused.join("; "));
const ids=new Set();I.forEach(x=>{if(ids.has(x.id))console.log("dupe id",x.id);ids.add(x.id);if(/[—]/.test(JSON.stringify(x)))console.log("dash",x.id)});
/* titles only, for my-media.html */
fs.writeFileSync(path.join(here,"../data/titles.js"),"/* Titles only, for my-media.html (made from data/bank.js by tools/build.mjs). */\nwindow.MT_TITLES="+JSON.stringify(titles.filter(t=>/\d{4}/.test(t.y)&&!/Real life|Talk/.test(t.k)).map(t=>[t.t,t.k,/\d{4}/.exec(t.y)[0]]))+";\n");
fs.writeFileSync(path.join(here,"../data/bank.js"),"/* The media bank. Built by tools/build.mjs from the lists in tools/. Changes made on the site live in data/site.js, not here. */\nwindow.MMM_BANK={\n topics:[\n"+topics.map(x=>"  "+JSON.stringify(x)).join(",\n")+"],\n titles:[\n"+titles.map(x=>"  "+JSON.stringify(x)).join(",\n")+"],\n items:[\n"+I.map(x=>"  "+JSON.stringify(x)).join(",\n")+"]};\n");
console.log(I.length+" examples, "+titles.length+" titles, "+topics.length+" topics, "+I.filter(x=>x.l.length).length+" with a link");
