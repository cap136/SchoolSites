/* =====================================================================
   THRIVE BANK: the starting content. Changes made with Edit page are saved
   separately and win over what is here.
   Codes used everywhere:
     Standards:   A1..E4 (Ohio SEL, K-2 indicators)
     EF skills:   RI WM EC FL SA TI PP OR TM GP MC ST
     Strategies:  fwd breath shift reframe meta
     Brain buddy: boss checker alarm body memory engine spark friend dream
     Needs:       safety regulation connection autonomy competence rest meaning
     Audience:    student teacher parent adult women nd
   ===================================================================== */

const COMPETENCIES = [
  { id: "A", name: "Self-Awareness", desc: "Noticing feelings, knowing strengths and challenges, and asking for help.", color: "#f86b7f" },
  { id: "B", name: "Self-Management", desc: "Handling big feelings, working toward goals and sticking with hard things.", color: "#55b499" },
  { id: "C", name: "Social Awareness", desc: "Understanding how others feel, respecting differences and reading social cues.", color: "#ffb347" },
  { id: "D", name: "Relationship Skills", desc: "Communicating, making and keeping friends, and working through conflict.", color: "#6fa8dc" },
  { id: "E", name: "Responsible Decision-Making", desc: "Thinking ahead, weighing what could happen and being open to new things.", color: "#9b7fd1" }
];

const STANDARDS = [
  { id: "A1", text: "Demonstrate an awareness of personal emotions",
    k2: ["Identify basic personal emotions", "Recognize emotions as natural and important", "Recognize that current events can impact emotions", "Identify appropriate times/places to safely process emotions, independently or with the guidance of a trusted adult"],
    ef: ["EC","MC","ST"], strat: ["breath","meta"], buddy: ["body","alarm"], needs: ["safety","regulation","rest"],
    talk: ["All feelings are okay. Feelings are messengers, not bosses.", "Where do you feel that in your body? Let's name it together.", "Even grown-ups get that feeling. Here's what I do when I feel it."] },
  { id: "A2", text: "Demonstrate awareness of personal interests & qualities, including strengths & challenges",
    k2: ["Identify personal interests and qualities", "Explore opportunities to develop skills and talents"],
    ef: ["MC","GP"], strat: ["fwd"], buddy: ["spark","dream"], needs: ["competence","meaning"],
    talk: ["What's something your brain LOVES to do?", "Everybody has things that are easy and things that are hard YET.", "Your brain is different from mine, and that's a good thing."] },
  { id: "A3", text: "Demonstrate awareness of & willingness to seek help for self/others",
    k2: ["Identify at least one trusted adult at school and in the community and know when and how to access them", "Describe situations or locations that feel safe", "Seek help when faced with challenges or when frustrated with a task, skill or situation"],
    ef: ["MC","FL","ST"], strat: ["meta","fwd"], buddy: ["checker","friend"], needs: ["safety","connection"],
    talk: ["Asking for help is a strong-brain move, not a weak one.", "Who are your helpers? Let's count them on your fingers.", "When it gets tricky you can say: 'Can you help me with the first step?'"] },
  { id: "A4", text: "Demonstrate a sense of personal responsibility, confidence & advocacy",
    k2: ["Describe the outcomes of both following and breaking rules", "Identify ways to respectfully advocate for basic personal needs", "Demonstrate confidence in the ability to complete simple tasks and challenges independently, while expressing positive attitudes towards self"],
    ef: ["RI","TI","MC"], strat: ["reframe","fwd"], buddy: ["boss","spark"], needs: ["autonomy","competence"],
    talk: ["You're allowed to tell me what you need. Try: 'I need a break / water / help.'", "Mistakes are something you DID, not who you ARE.", "Look what you did all by yourself!"] },
  { id: "B1", text: "Regulate emotions & behaviors by using thinking strategies that are consistent with brain development",
    k2: ["Describe verbal & nonverbal ways to express emotions in different settings", "Identify personal behaviors or reactions when experiencing basic emotions", "Identify & begin to use strategies to regulate emotions & manage behaviors"],
    ef: ["EC","RI","ST","FL"], strat: ["fwd","breath","shift","reframe","meta"], buddy: ["alarm","boss","engine","body"], needs: ["regulation","safety","rest"],
    talk: ["Your amygdala (the Alarm) is ringing. Let's help your body feel safe first.", "Calm, then connect, then think.", "Which calm tool does your body want right now?"] },
  { id: "B2", text: "Set, monitor, adapt & evaluate goals to achieve success in school & life",
    k2: ["Identify goals for classroom behavior and academic success", "Identify how adults and peers can help with a goal", "Discuss obstacles that can get in the way of reaching a goal and ideas for handling those obstacles", "Describe what action steps can be taken to reach a short-term goal"],
    ef: ["PP","OR","TM","GP","TI","MC"], strat: ["fwd"], buddy: ["boss","checker","spark"], needs: ["competence","autonomy"],
    talk: ["What's ONE small step we can do first?", "What might get in the way? What's our plan if it does?", "Let's check: is our plan working, or do we need a new one?"] },
  { id: "B3", text: "Persevere through challenges & setbacks in school & life",
    k2: ["Explain how practice improves performance of a skill and can help in overcoming a challenge or setback", "Describe a time when you kept trying in a challenging situation"],
    ef: ["GP","ST","SA","FL"], strat: ["reframe","fwd"], buddy: ["checker","spark","engine"], needs: ["competence","meaning"],
    talk: ["You can't do it... YET.", "Remember when [skill] was hard? Look at you now.", "Frustrated means your brain is growing. Want to try again or take a break first?"] },
  { id: "C1", text: "Recognize, identify and empathize with the feelings and perspective of others",
    k2: ["Identify facial and body cues representing feelings in others", "Identify words and actions that may support or hurt the feelings of others", "Define empathy and identify empathetic reactions in others"],
    ef: ["MC","FL","WM"], strat: ["reframe","meta"], buddy: ["friend","body"], needs: ["connection"],
    talk: ["What do you think they're feeling? What clues tell you?", "What if they're doing the best they can right now?", "Have you ever felt like that too?"] },
  { id: "C2", text: "Demonstrate consideration for and contribute to the well-being of the school, community and world",
    k2: ["Identify characteristics of positive citizenship in the class and school", "Identify the purpose for having school-wide expectations and classroom rules", "Perform activities that contribute to class, school and home, with adult involvement as needed", "Identify and participate in activities to improve school or home"],
    ef: ["RI","PP","TI"], strat: ["fwd"], buddy: ["friend","spark"], needs: ["connection","meaning"],
    talk: ["Rules help everyone feel safe, including you.", "What's one way you helped our class today?", "How could we make our room better for everybody?"] },
  { id: "C3", text: "Demonstrate an awareness and respect for human dignity, including the similarities and differences of all people, groups and cultures",
    k2: ["Discuss how people can be the same or different", "Participate in cross-cultural activities and discuss differences, similarities and positive qualities across all cultures and groups", "Discuss the concept of, and practice, treating others the way you would want to be treated"],
    ef: ["FL","RI"], strat: ["reframe"], buddy: ["friend","memory"], needs: ["connection","safety"],
    talk: ["Different isn't wrong. It's just different.", "What's one way we're the same and one way we're different?", "Every brain works differently, and every brain belongs here."] },
  { id: "C4", text: "Read social cues and respond constructively",
    k2: ["Identify norms for various family and social situations", "Recognize social cues in different settings", "Recognize others' personal space and boundaries"],
    ef: ["RI","SA","WM","FL"], strat: ["meta","shift"], buddy: ["friend","boss","body"], needs: ["connection"],
    talk: ["Let's be detectives: what is their face/body telling us?", "Is this a library voice or a playground voice place?", "Ask instead of guessing: 'Do you want to play?'"] },
  { id: "D1", text: "Apply positive verbal and non-verbal communication and social skills to interact effectively with others and in groups",
    k2: ["Identify and engage in positive communication skills", "Practice giving and receiving feedback in a respectful way", "Develop an awareness that people communicate through social and digital media"],
    ef: ["RI","WM","SA","EC"], strat: ["meta","breath"], buddy: ["friend","boss"], needs: ["connection"],
    talk: ["Kind words, kind voice, kind body.", "Try: 'I like how you...' and 'Next time maybe...'", "Messages on screens have feelings behind them too."] },
  { id: "D2", text: "Develop and maintain positive relationships",
    k2: ["Demonstrate an awareness of roles in various relationships", "Recognize the need for inclusiveness", "Recognize that people may influence each other with words or actions"],
    ef: ["FL","EC","WM"], strat: ["reframe"], buddy: ["friend","memory"], needs: ["connection"],
    talk: ["Who could we invite in?", "Your words can make someone's day bigger or smaller.", "Friends can disagree and still be friends."] },
  { id: "D3", text: "Demonstrate the ability to prevent, manage and resolve interpersonal conflicts in constructive ways",
    k2: ["Identify common conflicts and describe possible causes", "Recognize that there are various ways to solve conflicts and utilize these techniques to practice solving problems", "Apply listening and attention skills to identify the feelings and perspectives of others"],
    ef: ["EC","FL","RI","ST","MC"], strat: ["meta","reframe","breath"], buddy: ["alarm","boss","friend"], needs: ["connection","regulation"],
    talk: ["Listening ears AND listening heart.", "They weren't trying to ruin your day. Maybe their amygdala (the Alarm) was ringing too.", "Calm first. Then we'll figure out the problem together.", "What's a solution that works for BOTH of you?"] },
  { id: "E1", text: "Develop, implement and model effective decision and critical thinking skills",
    k2: ["Identify a problem or needed decision and recognize that there may be multiple responses", "Identify strategies to solve a problem"],
    ef: ["PP","FL","MC","WM"], strat: ["fwd","reframe"], buddy: ["boss","checker"], needs: ["autonomy","competence"],
    talk: ["What's the problem? Let's think of THREE ideas.", "There's more than one way to solve this. What's another?", "Let's try one and check if it worked."] },
  { id: "E2", text: "Identify potential outcomes to help make constructive decisions",
    k2: ["Identify factors that can make it hard for a person to make the best decision in the classroom", "Identify reliable sources of adult help in the immediate setting", "Identify how personal choices will impact the outcome of a situation"],
    ef: ["RI","PP","MC"], strat: ["fwd"], buddy: ["boss","checker"], needs: ["safety","autonomy"],
    talk: ["If I do this, then what might happen?", "It's hard to choose well when you're hungry, tired or upset. That's everyone.", "Who could you ask right here, right now?"] },
  { id: "E3", text: "Consider the ethical and civic impact of decisions",
    k2: ["Identify how certain actions can impact others", "Recognize safe practices and actions", "Recognize the need for group decisions that support a common goal"],
    ef: ["RI","MC","PP"], strat: ["reframe","fwd"], buddy: ["friend","boss"], needs: ["connection","meaning"],
    talk: ["Is it safe? Is it kind? Is it helpful?", "How might that make someone else feel?", "Let's decide together so it's fair for the whole team.", "Fair doesn't always mean the same. It means everyone gets what they need."] },
  { id: "E4", text: "Explore and approach new situations with an open mind and curiosity while recognizing that some outcomes are not certain or comfortable",
    k2: ["Identify physical/emotional responses to unfamiliar situations", "Recognize that new opportunities may have positive outcomes", "Identify examples of transitions and how they're a necessary and appropriate part of school and life"],
    ef: ["FL","ST","EC"], strat: ["breath","reframe","fwd"], buddy: ["alarm","dream","memory"], needs: ["safety","autonomy","rest"],
    talk: ["New things can feel wiggly AND exciting.", "Be curious, not judgmental. What might be cool about this?", "First ___, then ___. Here's what's coming next."] }
];

/* The brain and needs tags on each skill are a starting point; change them with Details and tags */
const EF_SKILLS = [
  { id: "RI", name: "Response Inhibition", kid: "Stop & think before I act", buddy: ["boss"], needs: ["safety","regulation","rest"] },
  { id: "WM", name: "Working Memory", kid: "Hold the steps in my head", buddy: ["boss"], needs: ["regulation","rest"] },
  { id: "EC", name: "Emotional Control", kid: "Handle big feelings", buddy: ["alarm","boss","body"], needs: ["safety","regulation","connection"] },
  { id: "FL", name: "Flexibility", kid: "Switch to Plan B", buddy: ["boss","checker"], needs: ["safety","regulation"] },
  { id: "SA", name: "Sustained Attention", kid: "Stay with it", buddy: ["boss","checker"], needs: ["rest","meaning"] },
  { id: "TI", name: "Task Initiation", kid: "Get started", buddy: ["boss","spark"], needs: ["competence","autonomy"] },
  { id: "PP", name: "Planning / Prioritization", kid: "Make a plan, do the important thing first", buddy: ["boss"], needs: ["competence","autonomy"] },
  { id: "OR", name: "Organization", kid: "Keep my stuff & ideas in order", buddy: ["boss"], needs: ["competence"] },
  { id: "TM", name: "Time Management", kid: "Know how long things take", buddy: ["boss"], needs: ["competence"] },
  { id: "GP", name: "Goal-Directed Persistence", kid: "Keep going toward my goal", buddy: ["spark","boss"], needs: ["meaning","competence"] },
  { id: "MC", name: "Metacognition", kid: "Notice my own thinking", buddy: ["boss","checker"], needs: ["safety","autonomy"] },
  { id: "ST", name: "Stress Tolerance", kid: "Handle the unknown & change", buddy: ["alarm","engine","boss"], needs: ["safety","connection","rest"] }
];

const STRATEGIES = [
  { id: "fwd", name: "Forward-Looking", when: "Transitions, new places, tests, and anything that has been hard before.", desc: "Plan ahead: preview, first/then, picture the next step, set up the situation before it gets hard." },
  { id: "breath", name: "Mindful Breathing", when: "Racing hearts, tight muscles and worry, or settling a whole class.", desc: "Use the body to calm the body: belly breaths, smell-the-flower, finish the stress cycle with movement." },
  { id: "shift", name: "Attention Shifting", when: "Getting unstuck from a feeling or thought, waiting, and short breaks.", desc: "Move attention somewhere helpful: a calm tool, a distraction, a happy memory, a change of scene." },
  { id: "reframe", name: "Cognitive Reframing", when: "\"I can't\" moments, mistakes, and thinking someone did it on purpose.", desc: "Change the story: 'not yet', 'what if they're doing their best?', 'what else could be true?'" },
  { id: "meta", name: "Meta-Moment", when: "The moment right before yelling, grabbing or shutting down. Adults too.", desc: "Pause between feeling and reacting: notice, breathe, picture your best self, then choose (Brackett, RULER)." }
];

/* Always shown as the brain part first, with the buddy name beside it: Amygdala (The Alarm) */
const BUDDIES = [
  { id: "boss", name: "The Boss", part: "Prefrontal Cortex", desc: "Plans ahead, makes choices, and helps me stop and think." },
  { id: "checker", name: "The Checker", part: "Anterior Cingulate Cortex", desc: "Notices mistakes and mix-ups so I can fix them or try another way." },
  { id: "alarm", name: "The Alarm", part: "Amygdala", desc: "Watches for danger and sets off big feelings fast." },
  { id: "body", name: "The Body Detective", part: "Insula", desc: "Notices signals inside my body, like hunger, a tight tummy or a racing heart." },
  { id: "memory", name: "The Memory Keeper", part: "Hippocampus", desc: "Saves what happened and brings it back when I need it." },
  { id: "engine", name: "The Engine", part: "Hypothalamus + Brainstem", desc: "Runs the basics: breathing, heartbeat, hunger, sleep and energy." },
  { id: "spark", name: "The Spark", part: "Reward System", desc: "Makes things feel good, so I want to start and try again." },
  { id: "friend", name: "The Friend Finder", part: "Social Brain", desc: "Helps me read faces and voices and guess what others think and feel." },
  { id: "dream", name: "The Daydreamer", part: "Default Mode Network", desc: "Turns on when my mind wanders, imagines, or thinks about me and my life." }
];

const NEEDS = [
  { id: "safety", name: "Safety", desc: "Body and brain feel safe enough to learn (Perry: regulate first)." },
  { id: "regulation", name: "Regulation", desc: "Tools and co-regulation to come back to calm." },
  { id: "connection", name: "Connection & Belonging", desc: "Relatedness: someone who gets me; I belong here." },
  { id: "autonomy", name: "Autonomy & Voice", desc: "Choices, a say, being able to advocate." },
  { id: "competence", name: "Competence", desc: "Things I can do, and a way to get better at hard things." },
  { id: "rest", name: "Rest & Play", desc: "Breaks, daydreaming, play; rest is not lazy." },
  { id: "meaning", name: "Meaning & Contribution", desc: "Interests, purpose, helping others." }
];

const AUDIENCES = [
  { id: "student", name: "Student tools", icon: "🎒" },
  { id: "teacher", name: "Teacher & staff tools", icon: "🍎" },
  { id: "parent", name: "Parents & caregivers", icon: "🏡" },
  { id: "adult", name: "Adults (for yourself)", icon: "☕" },
  { id: "women", name: "Women", icon: "🌸" },
  { id: "nd", name: "Neurodivergent", icon: "🧩" }
];

/* ---------- What each big group is, in plain words. Used on Home, Crosswalk, standard pages and Manage ---------- */
const KINDS = {
  std: { name: "Ohio SEL standards", unit: "standards", color: "#f9a3af", desc: "What Ohio says K-2 students should learn about feelings, goals, friendships and choices. They're sorted into 5 areas, A to E. Everything else here connects to these." },
  strat: { name: "Regulation strategies", unit: "strategies", color: "#ffd37e", desc: "What to do with a big feeling. Five ways to calm down or stay steady, each with calm tools to practice it." },
  ef: { name: "Executive functioning skills", unit: "skills", color: "#8fd3bd", desc: "The thinking skills behind getting things done: starting, planning, waiting, remembering and finishing." },
  needs: { name: "Human needs", unit: "needs", color: "#a9cdd3", desc: "What has to be in place first. It's hard to learn a skill when you don't feel safe, rested or connected." },
  buddy: { name: "Parts of the brain", aside: "Brain Buddies", unit: "brain parts", color: "#c9b8ea", desc: "Which part of the brain is doing the work. Each one has a kid-friendly buddy name beside it." }
};

/* ---------- Suggested building order for the executive functioning skills (the Building order page) ----------
   Starts from the order in Dawson and Guare's list. Emotional Control is moved up one, to sit before Working Memory. */
const BUILD = [
  { id: "base", name: "The base", color: "#f9a3af", desc: "Stopping, calming and remembering. The other skills lean on these three.", steps: [
    { ef: "RI", on: "This is the base. Every other skill needs a pause first.", try: "Red Light, Green Light, Simon Says, and taking turns.", next: "They can stop with one reminder most of the time." },
    { ef: "EC", on: "Pausing gives kids a moment to notice the feeling.", try: "Naming feelings, and practicing calm tools while everyone is already calm.", next: "They can name a feeling and pick a calm tool with a little help." },
    { ef: "WM", on: "It's easier to hold on to steps when you're calm.", try: "Saying directions back, memory games, and songs that add on.", next: "They can follow a two-step direction without hearing it again." } ] },
  { id: "next", name: "Built on the base", color: "#ffd37e", desc: "Switching, sticking with it and getting started. These use the first three together.", steps: [
    { ef: "FL", on: "Kids have to stop Plan A and remember Plan B.", try: "Plan A and Plan B stories, changing one rule in a game, and finding two ways to solve a problem.", next: "They can try a Plan B when someone prompts them." },
    { ef: "SA", on: "Kids have to ignore distractions and remember what they're doing.", try: "Listening games, and short work times that grow a minute at a time.", next: "They can stay with a short task until it's done or the timer ends." },
    { ef: "TI", on: "Kids have to stop the fun thing, handle the \"ugh\" feeling, and remember the first step.", try: "First-step cards, a countdown to start, and starting together.", next: "They can start a task they know soon after being asked." } ] },
  { id: "help", name: "Grown-ups help with these for now", color: "#a9cdd3", help: true, desc: "Most K-2 students still need an adult to set these up. Use the supports now, and teach the skills more directly in about grades 3 to 5.", steps: [
    { ef: "PP", try: "First/then boards and picture schedules." },
    { ef: "OR", try: "Labeled bins, and a photo of what \"cleaned up\" looks like." },
    { ef: "TM", try: "Visual timers, and guessing how long something will take." },
    { ef: "GP", try: "One small goal at a time, with a way to see progress." } ] },
  { id: "along", name: "All along the way", color: "#c9b8ea", help: true, desc: "These grow alongside every other skill, so they don't need their own turn.", steps: [
    { ef: "MC", try: "End a lesson with \"What helped?\" or \"What could we try next time?\"" },
    { ef: "ST", try: "Practice small changes and surprises while everyone is calm. This goes well with Emotional Control." } ] }
];

/* ---------- What goes in each of the library groups (My group on the Manage page) ---------- */
const GROUPS = {
  "A Little SPOT": "Things that go with Diane Alber's A Little SPOT books.",
  "Changes and new situations": "New teachers, new schools, field trips, saying goodbye, and flexible thinking when plans change.",
  "Check these": "Things that may not belong here, or that need a closer look before they're tagged.",
  "Counseling (clinical)": "Therapy-style worksheets and workbooks (CBT, DBT, ACT) for counselors and clinicians.",
  "Emotions": "Naming feelings: check-ins, feelings charts, matching games and mood meters.",
  "Friendship and social skills": "Making and keeping friends, conversations, personal space and good sportsmanship.",
  "Growth mindset and goals": "Not giving up, learning from mistakes, setting goals, planning and getting organized.",
  "Inside Out": "Activities and posters that use the Inside Out characters.",
  "Kindness, respect and gratitude": "Bucket filling, compliments, kindness challenges, respect and being thankful.",
  "Lessons and references": "Whole units, SEL overviews, book lists and things for adults to read.",
  "Mind & Heart": "Lessons and family guides from the Mind & Heart curriculum.",
  "Morning meeting and getting to know you": "Icebreakers, Would You Rather, This or That, and All About Me pages.",
  "PATHS": "Lessons and pieces from the PATHS curriculum, by unit.",
  "Problem solving and conflict": "Working out disagreements, apologizing, and thinking through choices.",
  "Safety and behavior reflection": "Safety plans, rules and expectations, and looking back at what happened.",
  "Self-esteem": "Confidence, affirmations, and knowing what's good about you.",
  "Self-regulation and coping": "Calming down: breathing, coping skills, calm corners, anger and worry.",
  "Support guides and classroom visuals": "IEP and 504 guides for families, behavior tools for staff, and picture supports."
};

/* ---------- RESOURCES (slides, sites, printables, tools) ---------- */
const RESOURCES = [
  { title: "K-2 Social Emotional Standards", type: "Slides", url: "https://www.canva.com/d/mowQdC0C_LlYCz_", aud: ["teacher"], std: ["*"], note: "Your Canva overview + one page per competency (Ohio K-2)." },
  { title: "Self-Awareness Standards & Connections", type: "Slides", url: "https://www.canva.com/d/fF-eRV18-yBHyMZ", aud: ["teacher"], std: ["A1","A2","A3","A4"], note: "Competency A pages with connections." },
  { title: "3-5 Social Emotional Standards", type: "Slides", url: "https://www.canva.com/d/LUDS25fpskiXIrF", aud: ["teacher"], std: ["*"], note: "Next grade band, for stretching or reviewing." },
  { title: "Social Emotional Learning – PreK-2, 6-12 & All Grades", type: "Slides", url: "https://www.canva.com/d/AXwmvjAFmjJDwIr", aud: ["teacher","parent"], std: ["*"], note: "Your SEL resource collection deck." },
  { title: "SEL 3-5", type: "Slides", url: "https://www.canva.com/d/uq4rrNcamWBwega", aud: ["teacher"], std: ["*"], note: "Grades 3-5 SEL resource deck." },
  { title: "The Regulated Brain (grown-up version)", type: "Training", url: "https://www.canva.com/d/yYah6oev3cCX33o", aud: ["teacher","parent","adult"], std: ["A1","B1","B3","C1","D3","E4"], ef: ["EC","ST","RI"], strat: ["breath","meta"], note: "Brain parts, flipped lid → calm brain, stress cycle." },
  { title: "Relaxed & Regulated: Kids' Edition", type: "Slides", url: "https://www.canva.com/d/plAdZ8SVn0hi4xc", aud: ["student","parent"], std: ["A1","B1","B3","C1","C4","D3"], ef: ["EC","RI","GP"], strat: ["breath","reframe"], note: "Meet the parts of the brain (the Brain Buddies), with Bluey/Pixar examples on every page." },
  { title: "The Four Kinds of Connections We Need", type: "Podcast", url: "https://podcasts.apple.com/us/podcast/the-four-kinds-of-connections-we-need/id1730985049?i=1000793834927", aud: ["adult","teacher","parent"], std: ["C1","D1","D2"], note: "Brené Brown and Adam Grant on The Curiosity Shop (October 8, 2026). Goes with the Connect to ____ page." },
  { title: "Brain Games", type: "Game", url: "https://cap136.pages.dev/brain-games/", aud: ["student","adult","teacher"], std: ["A1","B1","C1","C4"], strat: ["meta"], note: "Interactive games built from The Regulated Brain (grown-up + kids versions)." },
  { title: "PATHS Extended", type: "Game", url: "https://cap136.pages.dev/paths-extended/", aud: ["student","teacher"], std: ["A1","B1","C1","D1","D3","E1"], note: "Games, whole-class activities & worksheets for PATHS Units 1-10." },
  { title: "made4u adapted worksheets", type: "Printable", url: "https://cap136.pages.dev/made4u/", aud: ["teacher","nd"], std: ["A2","B2"], note: "Same activity printed at different levels with worksheet profiles." },
  { title: "Teacher Dash", type: "Website", url: "https://cap136.pages.dev/teacher_dash/", aud: ["teacher"], std: ["*"], note: "Copyable classroom control panel that links all your tools." },
  { title: "Executive Skills Questionnaire for Children", type: "Printable", url: "https://www.canva.com/d/DCWGnwQmdXBz7hf", aud: ["parent","teacher"], std: ["A2","B2","B3"], ef: ["RI","WM","EC","FL","SA","TI","PP","OR","TM","GP","MC","ST"], note: "Rate each skill, find top 3 strengths & top 3 challenges." },
  { title: "Calm Down Strategies", type: "Printable", url: "https://www.canva.com/d/OmhS7pItwn-edIf", aud: ["student","teacher","parent"], std: ["B1","A1"], ef: ["EC"], strat: ["breath","shift"], note: "One-page calm-down visual." },
  { title: "Breathing Exercises for Kids (mindfulness & self-regulation)", type: "Printable", url: "https://www.canva.com/d/dJJNaL2IwxjpUxx", aud: ["student","teacher","parent"], std: ["B1","A1","E4"], ef: ["EC","ST"], strat: ["breath"], note: "Breathing cards and calming activities." },
  { title: "Function-Based Strategies & Interventions", type: "Printable", url: "https://www.canva.com/d/WOblSqePju7vhm0", aud: ["teacher"], std: ["B1","A4","D3"], note: "Match strategies to the why behind behavior." },
  { title: "Classroom Management", type: "Slides", url: "https://www.canva.com/d/jhz21VDptzjCTMm", aud: ["teacher"], std: ["C2","A4","B2"], ef: ["OR","TM","RI"], strat: ["fwd"], note: "Your classroom management resource deck." },
  { title: "Brain Neurodiversity Self-Inclusion Presentation", type: "Slides", url: "https://www.canva.com/d/dnXmcZRJemomK0B", aud: ["student","teacher","nd"], std: ["A2","C3","D2"], strat: ["reframe"], note: "Every brain is different; every brain belongs." },
  { title: "Media Made Meaningful (Bookshelf deck)", type: "Training", url: "https://www.canva.com/d/j2IDmyFMf8U9BrU", aud: ["adult","teacher","parent"], std: ["*"], note: "Your bookshelf of books with training slides, websites and podcasts." },
  { title: "Calm Tools Library", type: "App", url: "https://script.google.com/macros/s/AKfycbzZZV_ikj0O-wJh2uFeHhC5ypGPpm23FVecrwEhuSSK0cB_cpV7ok9Y9dUhBteTQVXwNw/exec", aud: ["student","teacher","parent"], std: ["B1","A1","E4"], strat: ["fwd","breath","shift","reframe","meta"], note: "Student quiz that helps kids pick a calm tool, plus boards for each student. The same tools are listed on the Strategies page here." },
  { title: "Universal Supports × Executive Functioning (expanded crosswalk)", type: "Article", url: "https://drive.google.com/file/d/1hhhTsog91_DxWWNpczgSZf9rU_u1Tl2H/view", aud: ["teacher","adult","nd"], std: ["B2","A3","A4"], ef: ["RI","WM","EC","FL","SA","TI","PP","OR","TM","GP","MC","ST"], note: "All 12 skills: what adults already use, what works for the whole class, and what to add for a student who needs more." },
  { title: "Staff Training", type: "Training", url: "https://cap136.pages.dev/staff-training/", aud: ["teacher"], std: ["B1","D3","A4"], strat: ["fwd"], note: "Behavior basics, why behavior happens, and staying calm in hard moments, with practice games and cue cards." },
  { title: "Behavior Sim", type: "Game", url: "https://cap136.pages.dev/behavior-sim/", aud: ["teacher","adult"], std: ["D3","B1","E1"], ef: ["EC","FL"], strat: ["meta"], note: "Practice real-life behavior moments as choose-what-to-do scenes." },
  { title: "Visuals Studio", type: "Website", url: "https://cap136.pages.dev/VisualsStudio/", aud: ["student","teacher","parent","nd"], std: ["B1","B2","E4"], ef: ["TM","TI","FL"], strat: ["fwd","shift"], note: "Visual timers, routines, first/then and sensory breaks." },
  { title: "Social Story Builder", type: "Website", url: "https://cap136.pages.dev/SocialStoryBuilder/", aud: ["teacher","parent","nd"], std: ["C4","E4","D2"], ef: ["FL","ST"], strat: ["fwd"], note: "Build a story with pictures that shows what to expect in a new place or situation." },
  { title: "aac4me", type: "Website", url: "https://cap136.pages.dev/aac4me/", aud: ["student","teacher","parent","nd"], std: ["A4","A3","D1"], note: "Talking picture board, so every student has a way to ask for help and speak up." },
  { title: "Activity Recipes", type: "Printable", url: "https://cap136.pages.dev/ActivityRecipes/", aud: ["teacher","parent"], std: ["B2","A2"], ef: ["PP","WM","TI"], strat: ["fwd"], note: "Visual step-by-step recipes for crafts and activities." },
  /* outside resources */
  { title: "Ohio K-12 SEL Standards (official page)", type: "Website", url: "https://education.ohio.gov/Topics/Learning-in-Ohio/Social-and-Emotional-Learning", aud: ["teacher"], std: ["*"], note: "Ohio Department of Education & Workforce SEL standards page." },
  { title: "Ohio K-12 SEL Standards (full PDF)", type: "Printable", url: "https://education.ohio.gov/getattachment/Topics/Learning-in-Ohio/Social-and-Emotional-Learning/K-12-SEL-Standards-Full.pdf.aspx?lang=en-US", aud: ["teacher"], std: ["*"], note: "All grade bands, all indicators." },
  { title: "Harvard Center on the Developing Child: Executive Function", type: "Website", url: "https://developingchild.harvard.edu/", aud: ["teacher","parent","adult"], std: ["B1","B2","E1"], ef: ["WM","RI","FL"], note: "Research-based explainers, activity guides by age." },
  { title: "Lives in the Balance (Collaborative & Proactive Solutions)", type: "Website", url: "https://livesinthebalance.org/", aud: ["parent","teacher"], std: ["D3","E1","C1"], ef: ["FL","EC"], strat: ["reframe"], best: true, note: "Ross Greene's free CPS tools: kids do well if they can." }
];

/* ---------- BOOKS (from your Bookshelf deck) ---------- */
const BOOKS = [
  { title: "The Explosive Child", author: "Ross Greene", training: "https://canva.link/s97i72yh9827plv", web: "https://livesinthebalance.org/connect/#overview", pod: "https://podcasts.apple.com/us/podcast/the-lives-in-the-balance-podcast/id391404394",
    aud: ["parent","teacher","nd"], std: ["B1","D3","E1","C1"], ef: ["FL","EC","ST"], strat: ["reframe","fwd"], best: true,
    idea: "Kids do well if they can: behavior shows a lagging skill or an unsolved problem, not a lack of wanting to." },
  { title: "Good Inside", author: "Dr. Becky Kennedy", training: "https://www.canva.com/d/kjYbuEnAP7DWNZP", web: "https://www.goodinside.com", pod: "https://podcasts.apple.com/us/podcast/good-inside-with-dr-becky/id1561689671",
    aud: ["parent","teacher"], std: ["A1","B1","D2","C1"], ef: ["EC"], strat: ["reframe","meta"], best: true,
    idea: "Everyone is good inside; behavior is a window into what a child needs, and repair matters more than perfection." },
  { title: "Life on the Bridge", author: "Kaelynn Partlow", training: "https://www.canva.com/d/W0y94CwN64s9V7y", web: "https://www.instagram.com/kaelynnpartlow/", pod: "https://inchstones.castos.com/episodes/supporting-neurodivergent-kids-a-conversation-with-love-on-the-spectrums-kaelynn-partlow",
    aud: ["nd","women","adult","teacher","parent"], std: ["A2","A4","C3","C4"], ef: ["FL","ST","MC"], strat: ["reframe"], best: true,
    idea: "An autistic woman who is also a behavior technician explains autism from the inside, bridging both worlds." },
  { title: "Self-Compassion", author: "Kristin Neff", training: "https://www.canva.com/d/LdI2zOwcZ65VtLY", web: "https://self-compassion.org", pod: "https://greatergood.berkeley.edu/podcasts/item/kristin_neff_on_the_power_of_self_compassion",
    aud: ["adult","women","teacher"], std: ["A1","A2","B3"], ef: ["EC","ST"], strat: ["reframe","meta"], best: true,
    idea: "Self-kindness, common humanity and mindfulness: treat yourself like you'd treat a friend who's struggling." },
  { title: "Emotional Agility", author: "Susan David", training: "https://www.canva.com/d/048tIAn0QW9k-AH", web: "https://www.susandavid.com", pod: "https://rickhanson.net/being-well-podcast-becoming-emotionally-agile-with-dr-susan-david",
    aud: ["adult","teacher","women"], std: ["A1","B1","B2","E4"], ef: ["EC","FL","MC"], strat: ["meta","reframe"],
    idea: "Hold thoughts and feelings loosely: Showing Up → Stepping Out → Walking Your Why → Moving On." },
  { title: "Insight", author: "Tasha Eurich", training: "https://www.canva.com/d/ka22dYIx7DbBKoS", web: "https://www.tashaeurich.com", pod: "https://www.jordanharbinger.com/296",
    aud: ["adult","teacher"], std: ["A1","A2","C1"], ef: ["MC"], strat: ["meta"],
    idea: "Real self-awareness has an inside view and an outside view; ask 'what' instead of 'why'." },
  { title: "Burnout", author: "Emily & Amelia Nagoski", training: "https://www.canva.com/d/_yD2qyAPj7dsG-V", web: "https://www.emilynagoski.com", pod: "https://podcasts.apple.com/us/podcast/feminist-survival-project/id1485281031",
    aud: ["women","adult","teacher"], std: ["B1","A3","A1"], ef: ["ST","EC"], strat: ["breath","shift"],
    idea: "Dealing with the stressor isn't the same as dealing with the stress: complete the stress cycle." },
  { title: "Primal Intelligence", author: "Angus Fletcher", training: "https://www.canva.com/d/d3YrvrHVIPyoAD0", web: "https://www.angusfletcher.co", pod: "https://healthy.ucla.edu/92-primal-intelligence-from-special-ops-to-shakespeare/",
    aud: ["adult","teacher"], std: ["E1","E4","A2"], ef: ["FL","PP"], strat: ["fwd"],
    idea: "Intuition, imagination, emotion and commonsense as trainable human intelligence; stories as brain tools." },
  { title: "The Happiness Advantage", author: "Shawn Achor", training: "https://www.canva.com/d/NP9YmMNvEw3lGbx", web: "https://www.shawnachor.com", pod: "https://www.jordanharbinger.com/shawn-achor-leveraging-the-happiness-advantage/",
    aud: ["adult","teacher"], std: ["B3","B2","D2"], ef: ["GP","TI"], strat: ["shift","fwd"],
    idea: "Happiness fuels success, not the other way around: Tetris Effect, Social Investment, the 20-Second Rule." }
];

/* Related reads not yet on your bookshelf (suggestions, no training deck yet) */
const RELATED_READS = [
  { title: "Rising Strong", author: "Brené Brown", why: "Chapter 6 is the 'are people doing the best they can?' research.", best: true, std: ["C1","D3"] },
  { title: "Smart but Scattered", author: "Peg Dawson & Richard Guare", why: "Source of the executive skills list and questionnaire.", std: ["B2","B3"] },
  { title: "Permission to Feel", author: "Marc Brackett", why: "RULER and the Meta-Moment strategy.", std: ["A1","B1"] },
  { title: "The Whole-Brain Child", author: "Dan Siegel & Tina Payne Bryson", why: "Flipping your lid; connect & redirect.", std: ["B1","D3"] },
  { title: "What Happened to You?", author: "Bruce Perry & Oprah Winfrey", why: "Regulate, relate, reason; behavior as adaptation.", best: true, std: ["B1","A3"] },
  { title: "Vibe", author: "Adam Grant", why: "The four kinds of connection on the Connect to ____ page.", std: ["D1","D2"] },
  { title: "Play", author: "Stuart Brown & Christopher Vaughan", why: "The seven properties of play on the Connect to ____ page.", std: ["A2","D2"] },
  { title: "Lost at School", author: "Ross Greene", why: "The Explosive Child's ideas for schools.", best: true, std: ["D3","E1"] }
];

/* ---------- MEDIA ----------
   best: true = shows the "doing the best they can / not doing it to me on purpose" shift
   src: "deck" = already in your Regulated Brain Kids' Edition deck
   age: Kids | Teens | Adults
*/
const MEDIA = [
  /* --- Doing the best they can --- */
  { title: "Inside Out", kind: "Movie", age: "Kids", best: true, std: ["A1","C1","B1"], strat: ["reframe"], buddy: ["memory"],
    moment: "Joy spends the movie keeping Sadness away from the controls, then realizes Sadness was never wrecking things on purpose: she's the one who helps Riley get comfort.",
    ask: "Was Sadness trying to ruin things? What was she actually doing for Riley?" },
  { title: "Inside Out 2", kind: "Movie", age: "Kids", also: ["women"], best: true, std: ["A1","B1","E4"], strat: ["meta","breath"], buddy: ["alarm"],
    moment: "Anxiety takes over and makes a mess, but everything she does comes from trying to protect Riley's future.",
    ask: "What was Anxiety trying to protect? What does YOUR worry part try to protect?" },
  { title: "Turning Red", kind: "Movie", age: "Kids", also: ["women"], best: true, std: ["C1","A1","D3"], strat: ["reframe"], buddy: ["alarm","friend"],
    moment: "Mei is sure her mom is just controlling, until she meets teenage Ming and sees her mom has been carrying her own big feelings and pressure all along.",
    ask: "What did Mei learn about her mom? Could a grown-up you know be doing their best too?" },
  { title: "Encanto", kind: "Movie", age: "Kids", best: true, std: ["C1","D2","D3"], strat: ["reframe"], buddy: ["memory","engine"],
    moment: "Abuela's pressure comes from fear and old loss, and Bruno was blamed for things he only saw coming. Mirabel helps the family see each other differently.",
    ask: "Why was Abuela so strict? Was Bruno really the problem?" },
  { title: "Zootopia", kind: "Movie", age: "Kids", best: true, std: ["C3","C1","D3"], strat: ["reframe"], buddy: ["friend"],
    moment: "Judy and Nick both judge each other at first. When Nick shares what happened to him as a kid, Judy understands why he acts tough, and she owns the hurtful thing she said.",
    ask: "What did Judy not know about Nick? How did she repair it?" },
  { title: "Wonder", kind: "Movie / Book", age: "Kids", best: true, std: ["C1","C3","D2"], strat: ["reframe"], buddy: ["friend"],
    moment: "The story switches to different characters' points of view, so we see why Via, Jack and Miranda act the way they do.",
    ask: "Whose side of the story surprised you? Everyone is going through something." },
  { title: "Wreck-It Ralph", kind: "Movie", age: "Kids", best: true, std: ["A2","C3","D2"], strat: ["reframe"], buddy: ["spark"],
    moment: "Ralph is stuck with the 'bad guy' label because of his job in the game; he isn't bad, he just wants to be seen and included.",
    ask: "Is Ralph a bad guy or a guy who was given a hard role?" },
  { title: "Up", kind: "Movie", age: "Kids", best: true, std: ["C1","D2","A1"], strat: ["reframe"], buddy: ["memory"],
    moment: "Carl seems grumpy and mean, but he's grieving Ellie. Russell has his own sadness about his dad. They figure each other out.",
    ask: "Why was Carl so grumpy? What did Russell need?" },
  { title: "Paddington 2", kind: "Movie", age: "Kids", best: true, std: ["C1","D2","C3"], strat: ["reframe"], buddy: ["friend"],
    moment: "Paddington keeps looking for the good in everyone, even the scariest cook in prison, and it changes them.",
    ask: "How did Paddington treat people who were grumpy? What happened?" },
  { title: "Lilo & Stitch", kind: "Movie", age: "Kids", best: true, std: ["C1","D2","D3"], strat: ["reframe"], buddy: ["alarm","friend"],
    moment: "Lilo acts out because she's lonely and grieving, Nani is trying her hardest to keep the family together, and Stitch was built to destroy but learns to belong.",
    ask: "Who in this family was doing their best? What did each of them need?" },
  { title: "How to Train Your Dragon", kind: "Movie", age: "Kids", best: true, std: ["C3","E4","C1"], strat: ["reframe"], buddy: ["friend","alarm"],
    moment: "Everyone believes dragons attack because they're evil. Hiccup gets curious, learns why Toothless acts the way he does, and helps his dad see it too.",
    ask: "What changed when Hiccup got curious instead of scared?" },
  { title: "The Mitchells vs. the Machines", kind: "Movie", age: "Kids", best: true, std: ["C1","D2","D3"], strat: ["reframe"], buddy: ["friend"],
    moment: "Katie thinks her dad doesn't get her; her dad is clumsily trying to stay close. On the road trip they each see what the other was trying to do.",
    ask: "What was Katie's dad really trying to do?" },
  { title: "Kung Fu Panda", kind: "Movie", age: "Kids", best: true, std: ["B3","C1","A2"], strat: ["reframe","fwd"], buddy: ["spark"],
    moment: "Shifu is hard on Po because of his own past hurt. Once he understands what motivates Po, he teaches him in a way that works.",
    ask: "Why was Shifu so tough on Po? What helped Po learn?" },
  { title: "The Grinch (2018)", kind: "Movie", age: "Kids", best: true, std: ["C1","D2","C2"], strat: ["reframe"], buddy: ["friend","memory"],
    moment: "The Grinch's meanness comes from a lonely childhood; Cindy Lou's kindness lets him back in.",
    ask: "Why did the Grinch want to stop Christmas?" },
  { title: "Spider-Man: Into the Spider-Verse", kind: "Movie", age: "Teens", best: true, std: ["C1","D2","B3"], strat: ["reframe"], buddy: ["friend"],
    moment: "Miles feels like his dad is always on his case. His dad's talk through the dorm door shows he was trying to love and protect him all along.",
    ask: "What was Miles's dad really saying?" },
  { title: "Elemental", kind: "Movie", age: "Teens", best: true, std: ["A1","B1","C1"], strat: ["meta"], buddy: ["alarm","engine"],
    moment: "Ember's temper isn't about being a 'bad' kid; it's the pressure of trying to live up to her dad's sacrifices.",
    ask: "What was under Ember's anger?" },
  { title: "Avatar: The Last Airbender (Zuko's arc)", kind: "TV series", age: "Teens", best: true, std: ["B3","E3","C1"], strat: ["reframe","meta"], buddy: ["checker"],
    moment: "Zuko starts out as the angry villain chasing approval. Uncle Iroh's patience shows how someone can be doing their best with what they have and still grow.",
    ask: "How did Iroh treat Zuko when he messed up?" },
  { title: "Ted Lasso (Season 1)", kind: "TV series", age: "Adults", best: true, std: ["C1","D3","E4"], strat: ["reframe"], buddy: ["friend"],
    moment: "In the darts scene Ted explains 'be curious, not judgmental.' When he learns Rebecca had been working against him out of her own hurt, he responds with grace.",
    ask: "(Staff PD) Who in your building would look different if you got curious instead of judgmental?" },
  { title: "A Beautiful Day in the Neighborhood", kind: "Movie", age: "Adults", best: true, std: ["C1","D2","A1"], strat: ["meta","reframe"], buddy: ["friend"],
    moment: "A cynical journalist meets Fred Rogers and, slowly, starts seeing his own father as a person who was also hurting and trying.",
    ask: "(Adults) Who is someone you could see as doing their best?" },
  { title: "Brené Brown: The Call to Courage", kind: "Special", age: "Adults", also: ["women"], best: true, std: ["A1","C1"], strat: ["reframe"], buddy: ["friend"],
    moment: "Brené talks about vulnerability and the stories we make up about other people; pairs with Rising Strong's 'doing the best they can' chapter.",
    ask: "(Adults) What story did I make up about someone this week?" },

  /* --- Neurodivergent characters, and stories for women --- */
  { title: "Sesame Street: \"Meet Julia\"", kind: "Episode", age: "Kids", best: true, also: ["nd"], std: ["C1","C3","D2"], strat: ["reframe"], buddy: ["friend"],
    moment: "Big Bird says hello, Julia keeps painting, and he decides she must not like him. Alan explains that Julia is autistic and may take longer to answer, and they find a way to play.",
    ask: "What did Big Bird think at first? What was really going on for Julia?" },
  { title: "Loop (Pixar short)", kind: "Short", age: "Kids", best: true, also: ["nd"], std: ["C1","C4","D1"], ef: ["FL"], strat: ["reframe","shift"], buddy: ["friend","alarm"],
    moment: "Marcus is stuck in a canoe with Renee, who is autistic and doesn't speak. When a loud tunnel overwhelms her, he stops pushing, sits nearby, and learns what she has been telling him.",
    ask: "How did Renee tell Marcus what she needed? What did he do that helped?" },
  { title: "Temple Grandin", kind: "Movie", age: "Adults", best: true, also: ["nd","women"], std: ["A2","A4","C3"], strat: ["reframe"], buddy: ["spark","alarm"],
    moment: "People read Temple as difficult. A science teacher gets curious about how she thinks, and what looked like a problem turns out to be how she solves things.",
    ask: "(Staff PD) Which student's 'difficult' might be a different way of thinking?" },
  { title: "Lady Bird", kind: "Movie (rated R)", age: "Adults", best: true, also: ["women"], std: ["C1","D2","D3"], strat: ["reframe"], buddy: ["friend","memory"],
    moment: "Mother and daughter keep hurting each other while both are trying hard. Marion's criticism comes from worry and love, and Lady Bird sees it once she has some distance.",
    ask: "(Adults) When did someone's worry sound like criticism to you?" },
  { title: "Everything Everywhere All at Once", kind: "Movie (rated R)", age: "Adults", best: true, also: ["women"], std: ["C1","D3","E4"], strat: ["reframe","meta"], buddy: ["friend"],
    moment: "Evelyn thinks her husband is naive. Then she sees that kindness is how he chooses to fight, and she uses it to reach her daughter.",
    ask: "(Adults) Where could you try kindness first when you're confused or overwhelmed?" },
  { title: "Barbie (2023)", kind: "Movie (PG-13)", age: "Adults", also: ["women"], std: ["A2","A4","E4"], strat: ["reframe","meta"], buddy: ["checker"],
    moment: "Gloria says out loud how impossible it is to meet every expectation put on women, and naming it helps the others think clearly again.",
    ask: "(Adults) Which expectation are you ready to put down?" },
  { title: "Hidden Figures", kind: "Movie (PG)", age: "Teens", also: ["women","adult"], std: ["A4","C3","B3"], ef: ["GP"], strat: ["reframe"], buddy: ["spark"],
    moment: "Katherine, Dorothy and Mary keep going, speak up for what they need, and lift each other up in a place that wasn't built for them.",
    ask: "How did each woman ask for what she needed?" },

  /* --- From your Regulated Brain Kids' Edition deck --- */
  { title: "Bluey: \"Army\"", kind: "Episode", age: "Kids", src: "deck", std: ["C4","D2","B1"], ef: ["RI","SA"], buddy: ["boss","friend"],
    moment: "Jack can't sit still and forgets his hat; new friend Rusty helps him use all that energy in a game.",
    ask: "How did Rusty help Jack? Was Jack trying to be wiggly?", best: true },
  { title: "Bluey: \"Takeaway\"", kind: "Episode", age: "Kids", src: "deck", std: ["B1","A1"], ef: ["RI"], buddy: ["boss","body"],
    moment: "Bluey and Bingo try SO hard to wait five whole minutes, and Bingo suddenly realizes she really needs the bathroom.",
    ask: "What helped them wait? What body clue did Bingo notice?" },
  { title: "Bluey: \"Bike\"", kind: "Episode", age: "Kids", src: "deck", std: ["B3","B2"], ef: ["GP","ST"], buddy: ["checker"],
    moment: "Bluey wants to quit learning to ride, watches her friends keep trying at their own hard things, then tries again.",
    ask: "What did Bluey see her friends do?" },
  { title: "Bluey: \"Baby Race\"", kind: "Episode", age: "Kids", src: "deck", std: ["A2","B3"], ef: ["MC"], buddy: ["checker"],
    moment: "Chilli learns to 'run your own race' instead of comparing.",
    ask: "What does 'run your own race' mean?", best: true },
  { title: "Bluey: \"Dance Mode\"", kind: "Episode", age: "Kids", src: "deck", std: ["D3","B1"], strat: ["breath"], buddy: ["engine"],
    moment: "After Dad eats Bingo's last chip, the family dances together to make it up to her: repair plus finishing the stress wave.",
    ask: "How did they fix it? How did dancing help?" },
  { title: "Bluey: \"Sleepytime\"", kind: "Episode", age: "Kids", src: "deck", std: ["A1","E4"], buddy: ["dream"],
    moment: "Bingo dreams she's floating from planet to planet.",
    ask: "What does your brain do when you rest?" },
  { title: "Finding Dory", kind: "Movie", age: "Kids", also: ["nd"], src: "deck", std: ["A2","B3","A3"], ef: ["WM"], buddy: ["memory"],
    moment: "Dory follows little bits of memory to find her family.",
    ask: "What helped Dory when remembering was hard?", best: true },
  { title: "Phineas and Ferb", kind: "TV series", age: "Kids", src: "deck", std: ["A2","B2"], ef: ["PP","TI"], buddy: ["spark"],
    moment: "To make the most of summer, they build something HUGE every day.",
    ask: "What would YOU build? What's step one?" },
  { title: "Cars", kind: "Movie", age: "Kids", src: "deck", std: ["D2","E3"], buddy: ["spark","friend"],
    moment: "Lightning McQueen only wants the trophy at first, then ends up caring more about his friends.",
    ask: "What changed for Lightning?" },
  { title: "Toy Story", kind: "Movie", age: "Kids", src: "deck", std: ["C1","D2","D3"], buddy: ["friend"],
    moment: "Woody gets jealous because he guesses Andy likes Buzz better.",
    ask: "Was Buzz trying to replace Woody? What could Woody have asked?", best: true },
  { title: "Luca", kind: "Movie", age: "Kids", src: "deck", std: ["E4","D2"], buddy: ["friend"],
    moment: "Luca and Alberto are braver together.",
    ask: "Who helps you feel brave?" },
  { title: "Soul", kind: "Movie", age: "Kids", src: "deck", std: ["A2","E4"], buddy: ["dream"],
    moment: "22 discovers what makes life worth living.",
    ask: "What little things make your day good?" }
];
