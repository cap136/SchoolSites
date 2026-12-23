/* Morning to Night: real-life tips and resources (more.js). Starting words only; change them on the edit page.
   "scene.choice" (or just "scene" for one that comes back later): tip = something to try, src = things to read.
   Each src: t = title, n = what it says, u = link. Looked up Dec 23, 2026. */
(function(){
const R={
 habits:{t:"Atomic Habits, by James Clear (book)",n:"Habits start with a cue. Make the cue for a habit you want easy to see, and put the cue for one you don't want out of sight.",u:"https://jamesclear.com/choice-architecture"},
 phone:{t:"Does having a phone nearby hurt focus? (2024 review)",n:"The research is mixed. This review found a small effect on working memory and nothing on other thinking skills. Moving the phone may help most because you stop reaching for it.",u:"https://research.vu.nl/en/publications/does-the-mere-presence-of-a-smartphone-impact-cognitive-performan/"},
 email:{t:"Checking email less often (Kushlev and Dunn, 2015)",n:"People felt less stressed in a week when they checked email about three times a day than in a week when they checked as often as they liked.",u:"https://psych.ubc.ca/news/checking-your-email-less-can-help-reduce-stress-new-study-by-phd-candidate-kostadin-kushlev/"},
 snooze:{t:"Is snoozing bad for you? (Sundelin, 2023)",n:"For people who already snooze, 30 minutes of it didn't hurt mood or sleep that night. The trouble in this story is the lost time, not the snooze itself.",u:"https://www.su.se/english/news/articles/2023-10-23-you-dont-lose-if-you-snooze"},
 ifthen:{t:"If-then plans (Gollwitzer and Sheeran, 2006)",n:"Across 94 tests, people who decided when, where and how ahead of time were more likely to follow through.",u:"https://cancercontrol.cancer.gov/brp/research/constructs/implementation-intentions"},
 door:{t:"Positive Greetings at the Door (Cook and others, 2018)",n:"In 10 middle school classrooms, greeting students at the door raised engagement and lowered disruptions.",u:"https://www.edutopia.org/article/welcoming-students-smile"},
 visual:{t:"Visual supports (AFIRM, University of North Carolina)",n:"A free guide with steps and checklists. Visual supports, schedules included, are an evidence-based practice for autistic students.",u:"https://afirm.fpg.unc.edu/wp-content/uploads/Visual-Supports-Brief-Packet.pdf"},
 fct:{t:"Functional communication training: a practical guide (Tiger, Hanley and Bruzek, 2008)",n:"Teach a way to ask that gets the same thing the behavior was getting, like a break.",u:"https://pmc.ncbi.nlm.nih.gov/articles/PMC2846575"},
 fctkit:{t:"Functional communication training (AFIRM)",n:"A free step-by-step packet with planning and data sheets.",u:"https://afirm.fpg.unc.edu/wp-content/uploads/Functional-Communication-Training-Brief-Packet-Griffin-AFIRM-Team-Updated-2025-1.pdf"},
 calls:{t:"Calling home (Kraft and Dougherty, 2013)",n:"In a summer school study, regular calls home raised homework completion, on-task behavior and participation. Those were daily calls, so one call is a start.",u:"https://annenberg.brown.edu/publications/effect-teacher-family-communication-student-engagement-evidence-randomized-field"},
 detach:{t:"Switching off after work (Sonnentag and Bayer, 2005)",n:"On evenings when people mentally left work behind, they tended to have better moods and less fatigue.",u:"https://kops.uni-konstanz.de/bitstreams/3a755cc9-9cc9-4589-9439-aacedd90a514/download"},
 list:{t:"Writing a to-do list at bedtime (Scullin and others, 2018)",n:"In a sleep lab, people who spent five minutes writing tomorrow's to-do list fell asleep about nine minutes faster than people who wrote about finished tasks.",u:"https://pmc.ncbi.nlm.nih.gov/articles/PMC5758411"},
 breath:{t:"Slow breathing with a long breath out (Balban and others, 2023)",n:"Five minutes a day for a month improved mood and lowered anxiety. Long breaths out helped mood the most.",u:"https://pmc.ncbi.nlm.nih.gov/articles/PMC9873947"}
};
const x=(tip,...k)=>({tip,src:k.map(i=>R[i])});
window.DAYMORE={
teacher:{
 "alarm.snooze":x("Put the alarm across the room, so getting up is how you turn it off.","snooze","habits"),
 "alarm.phone":x("Keep all the electronics in one room overnight, so they're not in view to begin with. A plain alarm clock can do the phone's job.","habits","email","phone"),
 "alarm.up":x("Pick one first step the night before: “When the alarm goes off, I put on the clothes on the chair.”","ifthen"),
 "kitchen.ate":x("Keep one breakfast that takes no cooking and no deciding."),
 "kitchen.lunch":x("Pack lunch while you clean up from dinner. The food is already out.","ifthen"),
 "kitchen.email":x("Pick your email times, like 7:45, lunch and 3:15. Put them in your email signature so families know.","email"),
 "dana.all":x("Offer a time you can really give: “I want to hear this. Can we sit together at lunch?”"),
 "dana.walk":x("Have a sentence ready before you need it: “I want to hear this. Walk with me?”","ifthen"),
 "dana.no":x("Add a when to your no: “I can't right now. Can I find you at lunch?”"),
 "setup.schedule":x("Leave the schedule up all week and only swap the cards that change.","visual"),
 "setup.greet":x("Say their name, one kind thing, and what to do first.","door"),
 "setup.copier":x("Keep a folder with two days of no-copy plans for mornings like this one."),
 "paper.public":x("Move close, get low, and use a few quiet words. Leave them a way to say yes."),
 "paper.hall":x("Before sending someone out, ask what leaving gets them. If it's a way out of the work, teach a way to ask for a break.","fct"),
 "paper.quiet":x("Put a break card on the desk before the hard work comes out.","fct","fctkit"),
 "again":x("Write down what happens right before and right after. If ripping keeps getting him out of work, teach him to ask for a break, and say yes when he asks.","fct","fctkit"),
 "power":x("Repair in private, and keep it short: “That was hard. I'm glad you're here. Let's start over.”"),
 "card":x("Say yes right away while the skill is new. Stretch the time between breaks later.","fct"),
 "lunch.grade":x("Pick two lunches a week that are only for lunch, and tell someone which ones."),
 "lunch.call":x("Make one good-news call a week. Keep a list so every family gets one.","calls"),
 "assembly.warn":x("Teach a “change” card on a calm day, using a fun change first.","visual"),
 "assembly.rush":x("Keep a “change” card by the schedule. Show it, count down, and say what stays the same.","visual"),
 "email.hot":x("Write it with the To line empty. You can't send it by accident."),
 "email.draft":x("Make it a rule ahead of time: “If an email makes my face hot, I answer it tomorrow.”","ifthen"),
 "after.late":x("Choose tomorrow's three most important things, then stop when those are ready.","detach"),
 "after.ten":x("Set a timer for ten minutes and end by writing down where to start tomorrow."),
 "evening.laptop":x("Leave the laptop in your bag by the door, or at school on Fridays.","detach","habits"),
 "evening.walk":x("Tie it to something you already do: “After I park, I walk around the block before I go in.”","ifthen","detach"),
 "night.scroll":x("Charge every device in one room that isn't your bedroom. Put a book on your pillow.","habits"),
 "night.list":x("Keep a pen and paper by the bed. Be specific: “Copy page 12,” not “math.”","list")},
student:{
 "alarm.snooze":x("Put your alarm across the room. You have to get up to turn it off!"),
 "alarm.tablet":x("Ask your family to keep all the tablets and phones in one room at night. If you can't see it, it's easier not to want it."),
 "alarm.up":x("Pick your clothes before bed and put them on a chair."),
 "kitchen.pack":x("Put your bag by the door every night, in the same spot."),
 "bus.mean":x("Try, “I feel left out.” It tells your friend the real thing."),
 "bus.ask":x("When you don't know why, ask. You might be guessing wrong."),
 "arrive.run":x("Ask for a movement break: wall pushes, stairs, or carrying books to the office."),
 "math.crumple":x("Make a card that says “I need a break” and keep it on your desk."),
 "math.copy":x("Try, “Can you show me the first one?”"),
 "math.help":x("Make a help signal with your teacher, like a red cup on your desk."),
 "back":x("Practice your break words when you feel calm, so they're ready when you don't."),
 "recess.yell":x("Pick a cool-down spot at recess before you ever need it."),
 "recess.rps":x("Agree on the rule for “was it out?” before the game starts."),
 "hw":x("Homework goes in the bag as soon as it's done, not in the morning."),
 "sorry.fix":x("A good sorry has two parts: what you did, and what you'll do next time."),
 "home.game":x("Set a timer before you start, not after."),
 "dinner.fine":x("Try high, low, funny: the best part, the hard part, and something that made you laugh."),
 "dinner.yell":x("Ask for ten quiet minutes when you get home."),
 "night.tablet":x("Let the tablet sleep in the kitchen, with all the other screens in your house."),
 "night.pack":x("Draw a list of what goes in your bag and tape it by the door.")}};
/* fixes: meter number, now or plan, place in the list */
window.DAYMORE.fix={teacher:{"1.now.0":x("","breath"),"1.plan.0":x("","ifthen"),"2.plan.1":x("","door")},student:{}};
})();
