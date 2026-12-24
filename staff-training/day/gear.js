/* Morning to Night: the bag (gear.js). Headphones, fidgets and other things people bring, use, ask for or turn down.
   Starting words only; change them on the edit page (Bag tab).
   tools = each thing: n = name, t = its drawing, w = where it shows (ears, eyes, neck, head, hand, "" = not shown), e = what it changes,
           best = when it helps one more (loud, upset, tired), r = what happens, y = why.
   bagtx = what is said when somebody asks: yes, no, and after = what you can do about a no. {thing} becomes the thing's name.
   A scene of kind "bag" is where you pack (n = how many fit). On other scenes, bag = "" (use it freely), "ask" (the answer is yes),
   "no" (the answer is no) or "off" (no bag). "t:headphones.used" works like an earlier choice; so do .brought, .got and .no.
   {milo} and the other names in curly brackets become whatever that person is called now. */
(function(){
"use strict";
const W=(w,a,b)=>({if:w,a,b});
const G={
teacher:{
 tools:[
  {id:"headphones",n:"headphones",t:"headphones",w:"ears",e:[0,1,0],best:"loud",r:"The noise drops to a hum. Your shoulders drop with it.",y:"Noise uses up energy and calm, even when you think you've tuned it out. Turning it down gives some of that back."},
  {id:"fidget",n:"fidget",t:"fidget",w:"hand",e:[0,1,0],best:"upset",r:"You spin it under the table. Nobody notices, and your jaw loosens.",y:"Small, steady movement can help your body settle while your mind stays on what's happening."},
  {id:"ball",n:"stress ball",t:"stressball",w:"hand",e:[0,1,0],best:"upset",r:"Squeeze, hold, let go. You do it five times.",y:"Tightening and then letting go helps your muscles relax. You can do it in the middle of a meeting."},
  {id:"water",n:"water bottle",t:"water",w:"hand",e:[1,0,0],best:"tired",r:"You drink half of it. You didn't know you were that thirsty.",y:"It's easy to go all day without a drink at school. Being thirsty can feel a lot like being tired."},
  {id:"snack",n:"granola bar",t:"granola",w:"",e:[1,0,0],best:"tired",r:"Gone in three bites. The room seems friendlier.",y:"A little food helps when you're running low. You packed it when it was easy, for a moment when it isn't."},
  {id:"timer",n:"timer",t:"timer",w:"hand",e:[0,1,0],best:"upset",r:"You set it for five minutes. Now you only have to do five minutes.",y:"A hard thing feels smaller when you can see the end of it. That's true for you, too, not only for students."},
  {id:"shades",n:"sunglasses",t:"shades",w:"eyes",e:[0,1,0],r:"Everything gets a little softer. You also look mysterious.",y:"Bright light wears some people out. Changing the light is easier than trying to ignore it."}],
 bagtx:{yes:{r:"“Sure, use mine.” You get to use the {thing}.",y:"You said what you needed, and it took five seconds. Most people are glad to help when they know how."},
  no:{r:"“Sorry, not right now.” You don't get the {thing}.",y:"A no can sting, even a small one. It's about right now. It isn't about whether you should have asked."},
  after:[{k:"ok",lab:"“No problem. When would work?”",e:[0,0,1],r:"“After lunch?” That works.",y:"Asking when keeps the door open. You also showed that a no is safe to say to you."},
   {k:"why",lab:"“It would really help me. Here's why.”",need:[0,2,0],no:"Explaining it takes some calm, and you're short on it.",get:1,e:[0,0,0],r:"“Oh, I didn't know that. Go ahead.”",y:"The no was missing some information. You gave the reason without a fight, and the answer changed."},
   {k:"mad",lab:"“Fine. Forget it.”",e:[0,-1,-1],r:"It's quiet for a second. You both feel weird about it.",y:"You felt brushed off, and it came out sharp. Now the need is still there, and there's a bad feeling on top of it."}]},
 bag:{},
 scenes:[
  [["socks","kitchen"],{id:"pack",t:"7:05 AM",at:"kitchen",kind:"bag",n:W(["alarm.snooze"],1,3),say:W(["alarm.snooze"],"You're late. You have time to grab one thing for your bag.","What goes in your bag today? Three things fit.")}],
  [["card","power","again","paper"],{id:"loud",t:"11:10 AM",at:"class",kind:"ask",who:"milo",snd:"crowd",say:"The room is getting loud. {milo} has his hands over his ears. “Can I have my headphones?”",ch:[
   {lab:"“Not right now. Everybody else is fine.”",k:"no",e:[0,-1,-2],r:"{milo} puts his hands back over his ears and stops working.",y:"He noticed what was wrong and asked for what helps, with words. That's a skill people work on for years, and this time it got him nothing."},
   {lab:"“Yes, go ahead.”",k:"yes",e:[0,1,1],r:"He puts them on and picks up his pencil.",y:"He asked, and asking worked. That makes it more likely he'll use words the next time it's loud."},
   {lab:"“Yes. You don't have to ask for those.”",k:"any",need:[0,3,0],no:"Changing the rule on the spot takes some calm. You're only getting through this minute.",e:[0,1,2],r:"You hang them on a hook by his desk. He looks at the hook, then at you.",y:"If a support helps, it should be easy to reach. Now he can use it early, before it gets hard to ask.",tip:"Put headphones and fidgets where students can get them without asking."}]}],
  [["loud"],{id:"under",n:"The headphones",t:"11:35 AM",at:"class",kind:"then",from:"loud",who:"milo",when:["loud.no"],e:[-1,-1,-1],r:"{milo} is under the table with his hood pulled tight. It takes ten minutes to help him come out.",y:"He asked with words and it didn't work, and the room was still too loud. So he found another way to make it quieter. The behavior was telling you the same thing his words did."}],
  [["assembly"],{id:"offer",t:"1:50 PM",at:"class",kind:"ask",who:"milo",say:"{milo} is tapping his pencil, hard. You hold out a fidget. “I don't WANT that.”",ch:[
   {lab:"“Just try it!” Put it in his hand",k:"push",e:[-1,-1,-1],r:"The fidget bounces off the whiteboard.",y:"He said no with words, and it didn't count. When no doesn't work, people look for something stronger."},
   {lab:"“Okay. It's here if you change your mind.”",k:"leave",need:[0,2,0],no:"Letting it go takes calm. The tapping has used most of yours up.",e:[0,1,2],r:"You set it on the corner of his desk and walk away. Ten minutes later, it's in his hand.",y:"You respected the no and left the door open. A support only helps when the person gets to choose it."},
   {lab:"“What would help instead?”",k:"ask",e:[0,0,1],r:"He shrugs. Then he points at the door. He wants a drink of water.",y:"You guessed, and the guess was wrong. Asking got you a better answer, and it told him his answer matters."}]}]]
},
student:{
 tools:[
  {id:"headphones",n:"headphones",t:"headphones",w:"ears",e:[0,1,0],best:"loud",r:"The loud gets small. You can hear yourself think.",y:"Loud places can be hard on your brain. Headphones turn the noise down so you have more room to think."},
  {id:"fidget",n:"fidget",t:"fidget",w:"hand",e:[0,1,0],best:"upset",r:"You spin it in your lap. Your legs stop bouncing.",y:"Moving your hands can help the rest of your body feel calm. It works best when your eyes can stay on what you're doing."},
  {id:"ball",n:"squishy ball",t:"stressball",w:"hand",e:[0,1,0],best:"upset",r:"Squeeze, squeeze, let go. Your hands feel looser.",y:"Squeezing and letting go helps your body relax."},
  {id:"chewy",n:"chewy necklace",t:"chewy",w:"neck",e:[0,1,0],best:"upset",r:"You chew on it for a while. Your shirt stays dry today.",y:"Some people feel calmer when they chew. A chewy necklace is a safe thing to chew on."},
  {id:"water",n:"water bottle",t:"water",w:"hand",e:[1,0,0],best:"tired",r:"Glug, glug. You feel more awake.",y:"Your brain needs water to work. Sometimes you feel tired when you're really thirsty."},
  {id:"shades",n:"sunglasses",t:"shades",w:"eyes",e:[0,1,0],r:"The bright lights aren't so bright now.",y:"Bright lights bother some people's eyes. Sunglasses can help, even inside."},
  {id:"stuffy",n:"stuffed animal",t:"stuffy",w:"hand",e:[0,1,0],best:"upset",r:"You give it one quick hug. It smells like home.",y:"Something from home can help you feel safe when you're away from home."},
  {id:"break",n:"break card",t:"breakcard",w:"hand",e:[0,1,0],best:"upset",r:"You hold it up. You get two minutes in the quiet spot.",y:"The card asks for you. That helps when talking is hard."}],
 bagtx:{yes:{r:"“Sure! Thanks for asking.” You get to use the {thing}.",y:"You told a grown-up what you need. They can't see inside your head, so your words helped."},
  no:{r:"“Not right now.” You don't get to use the {thing}.",y:"Hearing no is hard. Sometimes a grown-up has a reason, and sometimes they don't know how much it helps you."},
  after:[{k:"ok",lab:"“Okay. When can I?”",e:[0,1,1],r:"“After math. I'll remind you.” She writes it on a sticky note.",y:"Now you know when it's coming. Waiting is easier when you can see the end."},
   {k:"why",lab:"“It helps me think. Can I show you?”",need:[0,2,0],no:"You'd have to be calm enough to explain. The words won't come out right now.",get:1,e:[0,0,1],r:"She thinks about it. “I didn't know that. Let's try it.”",y:"You told her why, in a calm voice. Now she knows something about you that she didn't know before.",tip:"If something helps you at school, ask a grown-up to put it in your plan. Then you won't have to explain it every time."},
   {k:"mad",lab:"Use it anyway and hide it",e:[0,-1,-1],r:"She sees it. Now it's in her desk until the end of the day.",y:"You needed it, and that's real. But hiding it made her think you were playing. Telling her why works better."}]},
 bag:{math:"no",arrive:"ask"},
 scenes:[
  [["kitchen"],{id:"packbag",t:"7:25 AM",at:"kidroom",kind:"bag",n:W(["alarm.up"],3,1),say:W(["alarm.up"],"What goes in your bag today? You can bring three things.","Hurry, the bus is coming! You can grab one thing.")}],
  [["yes","show","back","math"],{id:"offer",t:"11:15 AM",at:"class",kind:"ask",who:"teach",say:"Your leg won't stop bouncing. {teach} holds out a fidget. “Want this?”",ch:[
   {lab:"“Yes, please.”",k:"yes",e:[0,1,1],r:"You roll it in your hand. Your leg slows down.",y:"She saw that your body needed to move. Taking help is a way to take care of yourself."},
   {lab:"“No, thank you.”",k:"no",e:[0,1,1],r:"“Okay,” she says. “It's here if you change your mind.”",y:"You're allowed to say no to help. You said it kindly, so she knew you were okay."},
   {lab:"Knock it out of her hand",k:"hit",e:[0,-1,-2],r:"It slides under the bookshelf. Everybody looks at you.",y:"You didn't want it, and that's okay. But hitting it made a new problem. “No, thank you” would have worked."}]}]]
}};
window.DAYGEAR=(v,day)=>{const who=k=>(day.names[k]||{milo:["Milo"],teach:["Ms. Reed"]}[k])[0],M=JSON.parse(JSON.stringify(G[v]),(k,x)=>typeof x==="string"?x.replace(/\{(milo|teach)\}/g,(m,a)=>who(a)):x),S=id=>day.scenes.find(s=>s.id===id);
 if(!day.tools)day.tools=M.tools;if(!day.bagtx)day.bagtx=M.bagtx;for(const k in M.bag){const s=S(k);if(s&&s.bag==null)s.bag=M.bag[k]}
 M.scenes.forEach(([after,s])=>{if(S(s.id))return;if(s.who&&!day.names[s.who])delete s.who;const a=after.map(S).find(Boolean),i=a?day.scenes.indexOf(a)+1:Math.max(0,day.scenes.length-1);day.scenes.splice(i,0,s)});return day};
})();
