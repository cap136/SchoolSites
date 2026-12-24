/* Morning to Night: the questions at the start, and what the answers change (about.js). Starting words only; change them on the edit page.
   ask  = the questions. a = the answers: k = short name, l = words, t = the thing drawn when it's highlighted.
   only = who gets a scene or a choice, like ["q:pets.dog"]. Two answers to one question mean "or". Answers to different questions mean "and".
   An answer also works anywhere an earlier choice does: W(["q:home.me"], A, B).
   DAYABOUT(version, day) adds all of it to a day once, saved days included. Words she already changed are left alone. */
(function(){
"use strict";
const W=(w,a,b)=>({if:w,a,b}),pets=q=>({id:"pets",q,a:[{k:"dog",l:"A dog",t:"dog"},{k:"cat",l:"A cat",t:"cat"},{k:"small",l:"A small one, like a fish",t:"fish"},{k:"none",l:"No pets"}]});
const KIDS=["q:home.kids","q:home.both"],ME=["q:home.me"],ADULT=["q:home.adult","q:home.both"],DOG=["q:pets.dog"],CAT=["q:pets.cat"],FISH=["q:pets.small"],NONE=["q:pets.none"],YES=["q:chores.yes"];
const A={
teacher:{
 ask:[{id:"home",q:"Who's at home with you?",a:[{k:"me",l:"Just me"},{k:"adult",l:"A partner or another grown-up"},{k:"kids",l:"Kids"},{k:"both",l:"Kids and another grown-up"}]},pets("Any pets?"),
  {id:"chores",q:"Do you want chores in this day?",a:[{k:"yes",l:"Yes, the laundry is real",t:"basket"},{k:"no",l:"Not today"}]}],
 names:{riley:["Riley","your kid",{skin:2,hair:1,top:0,style:0,kid:1}],jordan:["Jordan","at home",{skin:2,hair:0,top:2,style:0}]},
 add:{kitchen:[
   {t:"dog",lab:"Walk the dog",k:"walkdog",only:DOG,e:[-1,1,1],r:"Once around the block in the dark. The dog reads every mailbox.",y:"The dog can't wait until 4:00, and now nobody has to. You got some fresh air out of it too."},
   {t:"cat",lab:"Feed the cat",k:"feedcat",only:CAT,e:[0,1,0],r:"The yelling stops the second the bowl hits the floor.",y:"It took one minute, and now it's off your mind. The cat asked, and you answered before it had to get louder."},
   {t:"fish",lab:"Feed the fish",k:"feedfish",only:FISH,e:[0,1,0],r:"A pinch of flakes. The fish acts like it has never eaten before.",y:"It's a tiny job with a clear end. Finishing one of those early can steady the rest of the morning."}],
  evening:[
   {t:"cereal",lab:"Cereal over the sink",k:"cereal",only:ME,e:[1,0,0],r:"Dinner takes four minutes, and there's one bowl to wash.",y:"Some nights easy is the right call, and you did eat. If it's every night, “I'm only cooking for me” may be standing in for “I'm too worn out.”"},
   {t:"basket",lab:"Fold the laundry",k:"laundry",only:YES,e:[-1,1,0],r:"You fold nine things. The rest go back in the basket, which is basically a dresser now.",y:"Part of a chore still counts. Picking a small stopping point makes it easier to start again tomorrow.",tip:"Set a timer for ten minutes and stop when it rings, even if you're not done."}]},
 swap:[["evening","dinner","lab","Dinner",W(ME,"Cook dinner for just you",W(KIDS,"Make dinner for everybody","Dinner"))],
  ["evening","dinner","r","Breakfast for dinner. No notes.",W(ME,"Eggs and toast, on a real plate, sitting down.",W(KIDS,"Everybody has an opinion about the noodles. Everybody eats something.","Breakfast for dinner. No notes."))],
  ["evening","dinner","y","You've been taking care of other people since 7:35. This is you getting a turn.",W(ME,"It's easy to skip cooking when nobody else is eating. You count as somebody to cook for.",W(KIDS,"It took some energy to make, and you still came out ahead because you ate too. A simple meal together beats a fancy one you're too tired to sit down for.","You've been taking care of other people since 7:35. This is you getting a turn."))]],
 scenes:[
  ["kitchen",{id:"socks",t:"6:50 AM",at:"living",kind:"ask",who:"riley",only:KIDS,say:"“These socks feel WRONG.” You need to leave in five minutes.",ch:[
   {lab:"“Put them on. Now.”",k:"push",e:[-1,-2,-1],r:"The socks fly across the room. Now you're looking for socks.",y:"You were both in a hurry, and pushing harder gave Riley something to push back on. The socks may really feel bad, too."},
   {lab:"“This pair or that pair?”",k:"two",need:[0,3,0],no:"Offering a choice in a calm voice takes calm, and you're watching the clock.",e:[0,1,1],r:"A long, serious look at both pairs. The soft ones win.",y:"The socks still go on, and Riley gets some say in how. Two choices you can live with is often enough.",tip:"Let your kid pick tomorrow's socks tonight, when nobody is in a hurry."},
   {lab:"Shoes with no socks. Go.",k:"skip",e:[1,0,0],r:"You're in the car on time. There are socks in your bag, just in case.",y:"You let a small thing be small. That's different from giving up, because you decided it on purpose."}]}],
  ["replied",{id:"puddle",n:"The puddle by the door",t:"6:20 PM",at:"living",kind:"then",from:"kitchen",only:DOG,when:["!kitchen.walkdog"],e:[-1,-1,0],r:"There's a puddle by the door. The dog will not look at you.",y:"The dog didn't get a walk this morning, and it was a long day to wait. This isn't the dog being bad. It's a need that didn't get met in time."}],
  ["puddle",{id:"cup",n:"The cat and the cup",t:"6:20 PM",at:"living",kind:"then",from:"kitchen",only:CAT,when:["!kitchen.feedcat"],e:[0,-1,0],r:"The cat looks right at you and pushes a cup off the shelf.",y:"The cat didn't get breakfast from you, and yelling didn't work. Knocking things over always gets you to stand up. The cat has learned what works."}],
  ["cup",{id:"howday",t:"6:30 PM",at:"living",kind:"ask",who:"jordan",only:ADULT,say:"“Hey. How was your day?”",ch:[
   {lab:"“Fine.”",k:"fine",e:[0,0,-1],r:"“Okay,” says Jordan, and goes back to the mail.",y:"“Fine” ends the conversation, which can be a relief. It also means nobody at home knows what kind of day you had."},
   {lab:"Tell the whole thing, all at once",k:"vent",e:[-1,1,0],r:"Twenty minutes later you've told all of it, and you never asked about Jordan's day.",y:"Getting it out helped you. It works even better when the other person knows if you want ideas or just someone to listen."},
   {lab:"“Give me ten minutes, then I want to tell you”",k:"ten",need:[0,2,0],no:"You'd have to notice what you need before you snap. You're past noticing.",e:[1,1,2],r:"You change your clothes and sit down. Then you tell the good part and the hard part.",y:"You asked for the break and promised to come back, so Jordan didn't have to guess. That's the same skill you teach at school.",tip:"Pick a coming-home routine together, like ten quiet minutes before anyone asks about the day."}]}],
  ["evening",{id:"show",t:"8:00 PM",at:"living",kind:"ask",who:"riley",only:KIDS,say:"“One more show? Please? PLEASE?”",ch:[
   {lab:"Say no six times, then yes",k:"give",e:[-1,-2,0],r:"The seventh “please” works. It's quiet again. It's also 8:40.",y:"Giving in stopped the asking, so it felt better right away. It also taught Riley that no can turn into yes if you keep going."},
   {lab:"“One short one, then teeth. You pick it.”",k:"plan",need:[0,2,0],no:"You'd have to say it once and stick to it. You don't have the calm for the sticking part.",e:[0,1,2],r:"Riley picks. The show ends. There's some grumbling, and then there are teeth.",y:"Riley knew what was coming and when it would end. A clear finish line is easier to follow than a surprise “that's it.”",tip:"Say the plan before the TV goes on, not when the show is ending."},
   {lab:"“Not tonight,” and stick with it",k:"no",e:[-1,0,0],r:"Loud for four minutes. Then a book, then quiet.",y:"It got louder before it got quieter, which happens when asking stops working. You stayed the same the whole time, so tomorrow may be easier."}]}]]
},
student:{
 ask:[{id:"home",q:"Who is at your house?",a:[{k:"little",l:"A little brother or sister"},{k:"big",l:"A big brother or sister"},{k:"grown",l:"Just grown-ups and me"}]},pets("Is there a pet?"),
  {id:"chores",q:"Do you have a job to do at home?",a:[{k:"yes",l:"Yes"},{k:"no",l:"No"}]}],
 names:{bo:["Bo","little one",{skin:2,hair:0,top:4,style:0,kid:1}],ari:["Ari","big one",{skin:2,hair:0,top:3,style:1}]},
 only:[["kitchen","dog",DOG]],
 add:{kitchen:[
   {t:"cat",lab:"Pet the cat",k:"cat",only:CAT,e:[0,2,0],r:"The cat purrs so loud you can feel it.",y:"Petting an animal can help your body slow down. Calm at the start of the day gives you more to use later."},
   {t:"fish",lab:"Say hi to the fish",k:"fish",only:FISH,e:[0,2,0],r:"You watch it swim around and around. It blows one bubble.",y:"Watching something slow can help your body slow down too. Now you have more calm for later."},
   {t:"door",lab:"Stand outside for a minute",k:"out",only:NONE,e:[0,2,0],r:"The air is cold and it smells like morning.",y:"A quiet minute helps your body wake up slowly. Now you have more calm for later."}],
  home:[
   {t:"dog",lab:"Do your job: walk the dog",k:"walkdog",only:DOG.concat(YES),e:[-1,1,1],r:"The dog pulls you to every tree. Your grown-up says, “Thanks for doing that.”",y:"The dog needed you, and you helped. When you do your job, people know they can count on you."},
   {t:"cat",lab:"Do your job: feed the cat",k:"feedcat",only:CAT.concat(YES),e:[-1,1,1],r:"The cat rubs on your leg the whole time. Your grown-up says, “Thanks for doing that.”",y:"The cat needed you, and you helped. When you do your job, people know they can count on you."},
   {t:"fish",lab:"Do your job: feed the fish",k:"feedfish",only:FISH.concat(YES),e:[0,1,1],r:"One pinch, not two. Your grown-up says, “Thanks for doing that.”",y:"The fish needed you, and you helped. Small jobs count."},
   {t:"table",lab:"Do your job: set the table",k:"table",only:NONE.concat(YES),e:[-1,1,1],r:"Forks, cups, napkins. Your grown-up says, “Thanks for doing that.”",y:"You helped everybody eat. When you do your job, people know they can count on you."}]},
 fix:[[2,"plan",1,"r","You practice in the kitchen. The dog forgives you.","You practice in the kitchen. The fridge forgives you."]],
 scenes:[
  ["home",{id:"tower",t:"4:45 PM",at:"living",kind:"ask",who:"bo",only:["q:home.little"],say:"You built a tall tower. Bo runs by and knocks it down.",ch:[
   {lab:"Yell and push Bo",k:"push",e:[0,-2,-2],r:"Bo cries. Now everybody is talking about the push, not the tower.",y:"You were mad, and that makes sense. But pushing hurts, and now you're the one in trouble."},
   {lab:"Ask a grown-up for help",k:"ask",e:[0,0,1],r:"Your grown-up helps Bo find something else to do. You start over.",y:"You asked for help with words. That kept everybody safe."},
   {lab:"“Here are your blocks. These are mine.”",k:"share",need:[0,3,0],no:"You'd have to be calm to be that nice right now. You're still mad about the tower.",e:[0,1,2],r:"Bo builds a very small tower. Bo is very proud.",y:"Bo wanted to play with you and didn't know how. You showed Bo a way that doesn't break things.",tip:"Build on a table that little kids can't reach."}]}],
  ["tower",{id:"remote",t:"4:45 PM",at:"living",kind:"ask",who:"ari",only:["q:home.big"],say:"“Give me the remote. You always get to pick.”",ch:[
   {lab:"Grab it and run",k:"run",e:[-1,-1,-2],r:"Ari chases you. The TV gets turned off for both of you.",y:"Running kept the remote for one minute. Then nobody got to watch anything."},
   {lab:"“You pick one, then I pick one”",k:"turns",need:[0,2,0],no:"Taking turns feels too hard right now. You just want to win.",e:[0,1,2],r:"Ari picks a loud one. Then you get to pick yours.",y:"Taking turns means you both get something. It's easier to wait when you know your turn is next.",tip:"Make a rule for who picks first before you turn on the TV."},
   {lab:"Go do something else",k:"leave",e:[0,1,0],r:"You go draw a shark with a hat.",y:"You didn't need to fight about this one. You can still ask for a turn later."}]}],
  ["remote",{id:"busy",t:"4:45 PM",at:"living",kind:"ask",who:"grown",only:["q:home.grown"],say:"You want to show your grown-up something. They're on the phone.",ch:[
   {lab:"Say their name ten times",k:"ten",e:[0,-1,-1],r:"“ONE minute!” they say. It's the loud kind of one minute.",y:"You were excited, and waiting is hard. But they couldn't listen to two people at once."},
   {lab:"Hold up one finger and wait",k:"wait",need:[0,2,0],no:"Waiting takes calm. You're too wiggly to wait.",e:[0,1,2],r:"They nod at you. When they hang up, they say, “Okay, show me!”",y:"They knew you needed them, and you knew they saw you. That makes waiting easier.",tip:"Make a secret “I need you” signal with your grown-up."},
   {lab:"Play by yourself",k:"play",e:[0,1,0],r:"You make a race track out of socks.",y:"Finding something to do makes the time go faster. You can show them later."}]}],
  ["busy",{id:"wait",n:"The dog's walk",t:"5:30 PM",at:"living",kind:"then",from:"home",only:DOG.concat(YES),when:["!home.walkdog"],e:[0,-1,-1],r:"The dog is crying at the door. Your grown-up has to stop cooking to take the dog out.",y:"You didn't get to your job today, so somebody else had to do it. Everybody forgets sometimes. A note on the door can help you remember."}],
  ["wait",{id:"meow",n:"The cat's dinner",t:"5:30 PM",at:"living",kind:"then",from:"home",only:CAT.concat(YES),when:["!home.feedcat"],e:[0,-1,-1],r:"MEOW. MEOW. The cat's bowl is empty. Your grown-up fills it.",y:"You didn't get to your job today, so somebody else had to do it. Everybody forgets sometimes. A note by the bowl can help you remember."}]]
}};
window.DAYABOUT=(v,day)=>{const M=JSON.parse(JSON.stringify(A[v])),S=id=>day.scenes.find(s=>s.id===id),C=(a,k)=>((S(a)||{}).ch||[]).find(c=>c.k===k);
 if(!day.ask)day.ask=M.ask;for(const k in M.names)if(!day.names[k])day.names[k]=M.names[k];
 (M.only||[]).forEach(([a,k,o])=>{const c=C(a,k);if(c&&!c.only)c.only=o});
 for(const id in M.add){const s=S(id);if(s&&s.ch)M.add[id].forEach(c=>{if(!s.ch.some(x=>x.k===c.k))s.ch.push(c)})}
 (M.swap||[]).forEach(([a,k,f,was,now])=>{const c=C(a,k);if(c&&c[f]===was)c[f]=now});
 (M.fix||[]).forEach(([i,w,j,f,was,now])=>{const x=day.fix&&day.fix[i]&&day.fix[i][w][j];if(x&&x[f]===was)x[f]=now});
 let at=-1;M.scenes.forEach(([after,s])=>{if(S(s.id)){at=day.scenes.indexOf(S(s.id));return}const i=day.scenes.findIndex(x=>x.id===after);at=i>=0?i+1:at>=0?at+1:Math.max(0,day.scenes.length-1);day.scenes.splice(at,0,s)});
 return day};
})();
