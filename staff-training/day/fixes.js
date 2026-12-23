/* Morning to Night: what to do when there isn't enough left for the choice you want (fixes.js)
   now  = a quick fix. It refills that meter enough for this moment, then some of it wears off.
   plan = a long-term change. It doesn't help this moment. Tomorrow starts with more of that meter.
   One list for each meter, in the same order as m in stories.js. home = only when you're at home, work = only when you're at school.
   Each one: t = the choice, r = what happened, y = why. */
window.FIXES={
teacher:[
 {now:[{t:"Drink some water and eat a few crackers",r:"You find crackers in the drawer. They're only a little stale.",y:"A small refill works fast because your body was running low. It's a patch, though. It won't last the afternoon."},
       {t:"Sit down for two minutes",r:"You sit. Everything keeps going without you for two whole minutes.",y:"Stopping, even briefly, gives you something to work with. It doesn't replace the rest you've been missing."}],
  plan:[{t:"Keep easy food where you'll need it",r:"You put a box of granola bars on tomorrow's list, one for your bag and one for your desk.",y:"You changed the setup, so tired you doesn't have to figure it out. The best plans work on your worst mornings."},
        {t:"Pick a stopping time and tell someone",r:"“I'm leaving at 4:00 this week. Ask me if I did.”",y:"A finish line you share is easier to keep. More nights that end on time means more energy to start with."}]},
 {now:[{t:"Take five slow breaths before you answer",r:"In, and a longer breath out. By the fourth one, your shoulders come down.",y:"Slow breathing tells your body the danger has passed. It buys you a minute of clear thinking, not a whole calm day."},
       {t:"“Can you cover me for two minutes?”",work:1,r:"A coworker stands in. You walk to the end of the hall and back.",y:"Space lets the feeling get smaller before you act on it. Asking for help is a skill too."},
       {t:"Put on one song and do nothing else",home:1,r:"Three minutes and forty seconds of nobody needing anything.",y:"Doing one simple thing gives your mind a place to rest. The worry will probably be back later, so it helps to have a plan too."}],
  plan:[{t:"Set up a tap-out plan with a coworker",r:"You agree on a signal. No questions asked, either way.",y:"You won't have to ask in the middle of a hard moment, when asking is hardest. The decision is already made."},
        {t:"Put one quiet minute on your schedule",r:"You write it on the schedule in pen, right before students come in.",y:"Calm that's planned happens more often than calm you hope for. You'll start the day with more to give."}]},
 {now:[{t:"Say one true, kind thing to somebody",r:"“I'm glad you're here today.” They look surprised. Then they smile.",y:"Small warm moments rebuild trust quickly. One won't fix a rough week, but it opens the door."},
       {t:"“I'm having a hard day. Bear with me?”",r:"“Same,” they say. You both laugh a little.",y:"Being honest lowers the pressure for both of you. It works now, and it works better with people you check in with often."}],
  plan:[{t:"Eat lunch with someone twice a week",r:"Tuesdays and Thursdays. It's on the calendar, so it's real.",y:"Support is easier to lean on when it's already there. You're building it before you need it."},
        {t:"Learn one new thing about a student each day",r:"You start a page in your notebook. Milo: likes sharks. A lot.",y:"Relationships are built in ordinary minutes. When a hard moment comes, there's something there to lean on."}]}],
student:[
 {now:[{t:"Get a drink and a snack",r:"Water and crackers. Your head feels less fuzzy.",y:"Your body was low on fuel. A snack helps right away, but it doesn't last all day."},
       {t:"Put your head down for two minutes",r:"It's dark and quiet under your arms. That helps a little.",y:"A short rest gives you a little energy back. Your body still wants real sleep later."}],
  plan:[{t:"Ask for help making a bedtime plan",r:"You and a grown-up pick a time. You get to pick the book.",y:"Sleep fills up your energy for the whole next day. A plan makes it easier, so you don't have to decide when you're tired."},
        {t:"Pick tomorrow's breakfast tonight",r:"You put the bowl on the counter. It's ready and waiting.",y:"Now the easy choice is the one that helps you. You made mornings simpler."}]},
 {now:[{t:"Take five slow breaths",r:"In... and out. Your hands stop squeezing.",y:"Slow breathing tells your body it's safe. It helps for a little while, and you can do it anywhere."},
       {t:"Ask for a two-minute break",work:1,r:"You show your break card. You walk to the quiet spot and back.",y:"Space helps big feelings get smaller. Asking with a card or words works, even when talking is hard."},
       {t:"Hug a pillow really tight",home:1,r:"You squeeze it, then let go. You feel a little looser.",y:"Squeezing and letting go can help your body relax. It helps right now, and you can do it again."}],
  plan:[{t:"Make a calm-down plan with a grown-up",r:"You pick three things that help you. They go on a card in your desk.",y:"It's hard to think of ideas when you're upset. Now the ideas are already there for you."},
        {t:"Pick a secret signal with your teacher",r:"You touch your ear. That means “I need a minute.”",y:"You won't have to explain when it's hard to talk. Your teacher will already know."}]},
 {now:[{t:"Say hi to somebody",r:"“Hi.” “Hi!” That was easier than you thought.",y:"One small friendly thing can start things over. It's a start, and friendships need more than one."},
       {t:"Ask a grown-up to help you talk",r:"They stand next to you while you say it. They don't take over.",y:"Hard talks are easier with someone on your side. You still did the talking."}],
  plan:[{t:"Invite someone to play tomorrow",r:"“Want to play kickball tomorrow?” “Okay!”",y:"Now you both have something to look forward to. Friends are made a little bit at a time."},
        {t:"Practice saying sorry with a grown-up",r:"You practice in the kitchen. The dog forgives you.",y:"Practicing when you're calm makes it easier when it's real. It's like practicing a sport."}]}]};
