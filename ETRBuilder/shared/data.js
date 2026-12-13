/* ETR Builder: shared content for the A (guided) and B (team workspace) versions.
   Ohio sources: PR-06 Evaluation Team Report (2024) and its guidance, Operating Standards
   (OAC 3301-51-01 and 3301-51-06), Developmental Delay guidance (2023).
   Everything here is a starting point. Teams check their own district procedures. */
window.ETR_DATA = (function(){

const ROLES = {
  psych:  {label:"School psychologist", short:"Psych"},
  is:     {label:"Intervention specialist", short:"IS"},
  gened:  {label:"General education teacher", short:"Gen ed"},
  slp:    {label:"Speech-language pathologist", short:"SLP"},
  ot:     {label:"Occupational therapist", short:"OT"},
  pt:     {label:"Physical therapist", short:"PT"},
  nurse:  {label:"School nurse", short:"Nurse"},
  bcba:   {label:"Behavior specialist / BCBA", short:"BCBA"},
  parent: {label:"Parent or guardian", short:"Parent"}
};

/* Ohio PR-06: evaluation methods listed on the Individual Evaluator's Assessment */
const METHODS = ["Observations","Interviews","Review of records","Interventions","Curriculum-based assessments","Norm-referenced assessments","Classroom-based assessments"];

/* Areas of assessment, who usually assesses them, and the IEP Goal Bank area they feed */
const AREAS = {
  cognitive:   {label:"Cognitive / intellectual functioning", short:"Cognitive", roles:["psych"], goal:"readiness"},
  reading:     {label:"Academic achievement: reading", short:"Reading", roles:["psych","is"], goal:"reading"},
  writing:     {label:"Academic achievement: written expression", short:"Writing", roles:["psych","is"], goal:"writing"},
  math:        {label:"Academic achievement: math", short:"Math", roles:["psych","is"], goal:"math"},
  communication:{label:"Communicative status (speech and language)", short:"Communication", roles:["slp"], goal:"communication"},
  social:      {label:"Social, emotional and behavioral status", short:"Social-emotional", roles:["psych","bcba","is"], goal:"social"},
  behavior:    {label:"Behavior (functional behavior assessment)", short:"Behavior", roles:["bcba","psych"], goal:"behavior"},
  adaptive:    {label:"Adaptive behavior / daily living", short:"Adaptive", roles:["psych","is"], goal:"selfcare"},
  executive:   {label:"Executive functioning and attention", short:"Executive functioning", roles:["psych","is"], goal:"executive"},
  finemotor:   {label:"Fine motor, visual-motor and sensory", short:"Fine motor", roles:["ot"], goal:"writing"},
  grossmotor:  {label:"Gross motor and physical access", short:"Gross motor", roles:["pt"], goal:"motor"},
  health:      {label:"Health, vision and hearing", short:"Health", roles:["nurse"], goal:""},
  vocational:  {label:"Transition / vocational (age 14+)", short:"Transition", roles:["is"], goal:"executive"},
  classroom:   {label:"Classroom performance and observation", short:"Classroom", roles:["gened","is"], goal:""}
};

/* School-age disability categories (Ohio, OAC 3301-51-01; developmental delay per 3301-51-01/-03).
   Criteria are short plain-language summaries for a team checklist, not the rule text. */
const CATS = {
  autism: {label:"Autism", areas:["communication","social","adaptive","cognitive","classroom","health"], criteria:[
    "A developmental disability that significantly affects verbal and nonverbal communication",
    "Significantly affects social interaction",
    "Generally evident before age 3 (a child who shows the characteristics after age 3 can still qualify)",
    "Other characteristics often seen: repetitive activities and stereotyped movements, resistance to change in environment or routines, unusual responses to sensory experiences",
    "Not primarily because of an emotional disturbance"]},
  db: {label:"Deaf-blindness", areas:["health","communication","adaptive","cognitive","classroom"], criteria:[
    "Has both a hearing impairment and a visual impairment",
    "Together they cause such severe communication, developmental and educational needs that they can't be met in programs solely for children with deafness or blindness"]},
  deaf: {label:"Deafness", areas:["health","communication","reading","classroom"], criteria:[
    "A hearing impairment so severe the child is impaired in processing language through hearing, with or without amplification"]},
  ed: {label:"Emotional disturbance", areas:["social","behavior","cognitive","reading","math","classroom","health"], criteria:[
    "Shows one or more of the following over a long period of time and to a marked degree:",
    "An inability to learn that can't be explained by intellectual, sensory or health factors",
    "An inability to build or keep satisfactory relationships with peers and teachers",
    "Inappropriate types of behavior or feelings under normal circumstances",
    "A general pervasive mood of unhappiness or depression",
    "A tendency to develop physical symptoms or fears associated with personal or school problems",
    "Not a child who is only socially maladjusted (unless the team also finds an emotional disturbance)"]},
  hi: {label:"Hearing impairment", areas:["health","communication","reading","classroom"], criteria:[
    "A hearing impairment, permanent or fluctuating, that isn't included under deafness"]},
  id: {label:"Intellectual disability", areas:["cognitive","adaptive","reading","math","communication","classroom"], criteria:[
    "Significantly below-average general intellectual functioning (use Ohio's cutoff in OAC 3301-51-01)",
    "Existing at the same time as deficits in adaptive behavior",
    "Shown during the developmental period"]},
  md: {label:"Multiple disabilities", areas:["cognitive","adaptive","communication","finemotor","grossmotor","health","classroom"], criteria:[
    "Two or more impairments at the same time (for example, intellectual disability with an orthopedic impairment)",
    "Together they cause such severe educational needs that they can't be met in a program for only one of the impairments",
    "Does not include deaf-blindness",
    "Check Ohio's additional requirements for this category (OAC 3301-51-01 and 3301-51-06)"]},
  oi: {label:"Orthopedic impairment", areas:["grossmotor","finemotor","health","classroom"], criteria:[
    "A severe orthopedic impairment (from a congenital anomaly, disease, or other causes)"]},
  ohi: {label:"Other health impairment", areas:["health","executive","social","classroom","reading","math"], criteria:[
    "Limited strength, vitality or alertness (including heightened alertness to the surroundings that limits alertness to schoolwork)",
    "Due to a chronic or acute health problem (for example ADHD, asthma, diabetes, epilepsy, a heart condition)",
    "Ohio splits this category into major and minor for funding: note which applies"]},
  sld: {label:"Specific learning disability", areas:["reading","writing","math","cognitive","classroom","communication"], sld:true, criteria:[
    "Does not achieve adequately for age or grade-level standards in one or more of the eight areas (see SLD documentation)",
    "Given learning experiences and instruction appropriate for age or grade level",
    "Either does not make enough progress with scientific, research-based intervention, or shows a pattern of strengths and weaknesses (use your district's method)",
    "Not primarily the result of the exclusionary factors (see SLD documentation)"]},
  sli: {label:"Speech or language impairment", areas:["communication","classroom","health"], criteria:[
    "A communication disorder such as stuttering, impaired articulation, a language impairment or a voice impairment"]},
  tbi: {label:"Traumatic brain injury", areas:["cognitive","executive","social","communication","finemotor","grossmotor","health","classroom"], criteria:[
    "An acquired injury to the brain (check Ohio's definition for the causes it covers)",
    "Results in total or partial functional disability or psychosocial impairment",
    "Affects one or more areas such as cognition, language, memory, attention, reasoning, problem-solving, sensory or motor abilities, behavior, or information processing",
    "Not a congenital or degenerative condition, or brain injury caused by birth trauma"]},
  vi: {label:"Visual impairment", areas:["health","finemotor","reading","classroom","grossmotor"], criteria:[
    "An impairment in vision that, even with correction, adversely affects educational performance (includes partial sight and blindness)"]},
  dd: {label:"Developmental delay (ages 3 to 9)", areas:["cognitive","communication","social","adaptive","finemotor","grossmotor","classroom"], criteria:[
    "At least 3 years old and under 10 years old",
    "A delay in one or more areas: physical, cognitive, communication, social or emotional, adaptive",
    "May be supported by scores 2 standard deviations below the mean in one area, or 1.5 standard deviations below in two or more areas (a standard score can't be the only factor)",
    "Not because of limited English proficiency or a lack of appropriate reading or math instruction"]}
};
/* Two things every category needs */
const EVERY = ["The disability adversely affects educational performance","The child needs specially designed instruction (special education and related services)"];

/* SLD (OAC 3301-51-06(H) / 34 CFR 300.309) */
const SLD_AREAS = ["Oral expression","Listening comprehension","Written expression","Basic reading skill","Reading fluency skills","Reading comprehension","Mathematics calculation","Mathematics problem solving"];
const SLD_EXCLUDE = ["A visual, hearing or motor disability","Intellectual disability","Emotional disturbance","Cultural factors","Environmental or economic disadvantage","Limited English proficiency"];
const SLD_CHECKS = [
  "Data show the child was given appropriate instruction in regular education settings by qualified staff",
  "Repeated assessments of achievement at reasonable intervals, showing progress, were shared with the parents",
  "The child was observed in the learning environment, including the general education classroom, in the area(s) of difficulty"];

/* Standard-score ranges (mean 100, SD 15). Labels differ by test: change them to match your manual. */
const RANGES = [
  {min:130, label:"very high"}, {min:120, label:"high"}, {min:110, label:"high average"},
  {min:90, label:"average"}, {min:80, label:"low average"}, {min:70, label:"very low"}, {min:0, label:"extremely low"}];

/* Common tests, for the dropdown (type any other) */
const TESTS = {
  cognitive:["WISC-V","WPPSI-IV","KABC-II NU","DAS-II","SB-5","WJ IV COG","RIAS-2","UNIT-2","CTONI-2"],
  reading:["WJ IV ACH","WIAT-4","KTEA-3","CTOPP-2","TOWRE-2","GORT-5","DIBELS 8","Acadience Reading"],
  writing:["WJ IV ACH","WIAT-4","KTEA-3","TOWL-4"],
  math:["WJ IV ACH","WIAT-4","KTEA-3","KeyMath-3"],
  communication:["CELF-5","CELF Preschool-3","PLS-5","GFTA-3","CASL-2","OWLS-II","EVT-3","PPVT-5","CTOPP-2"],
  social:["BASC-3","Conners 4","CBCL/TRF","BRIEF2","SSIS","CDI-2","RCMAS-2"],
  behavior:["FBA (direct observation)","ABC data","FAST","QABF"],
  adaptive:["Vineland-3","ABAS-3","SIB-R"],
  executive:["BRIEF2","Conners 4","NEPSY-II","CEFI"],
  finemotor:["Beery VMI","BOT-2","PDMS-3","Sensory Profile 2","SPM-2"],
  grossmotor:["BOT-2","PDMS-3","TGMD-3","School Function Assessment"],
  health:["Vision screening","Hearing screening","Health history"],
  vocational:["Transition interview","Career interest inventory"],
  classroom:["Classroom observation","Work samples","Benchmark data"]
};

/* Statement bank: Part 1 summaries in parent-friendly language. {student} becomes the placeholder. */
const STATEMENTS = {
  cognitive:[
    "On the {test}, {student} earned a {composite} standard score of {score}, which is in the {range} range ({pct} percentile). This means {student} scored as well as or better than about {pctn} out of 100 students the same age.",
    "{student}'s scores were similar across areas, so the overall score is a good summary of {student}'s thinking and reasoning skills.",
    "{student}'s scores varied across areas. {student} showed a relative strength in {strength} and a relative weakness in {weakness}.",
    "{student} worked carefully and stayed engaged during testing, so these results are believed to be an accurate picture of {student}'s current skills."],
  reading:[
    "On the {test}, {student} earned a {composite} standard score of {score}, in the {range} range ({pct} percentile).",
    "{student} reads grade-level text at about {wcpm} words correct per minute, compared with a benchmark of {benchmark}.",
    "{student} can {can}, but has difficulty with {cannot}.",
    "Classroom reading data from {months} months of intervention show {student} is making {rate} progress compared with peers."],
  writing:[
    "On the {test}, {student} earned a {composite} standard score of {score}, in the {range} range ({pct} percentile).",
    "In writing samples, {student} writes {can} but has difficulty with {cannot}.",
    "{student} writes about {count} words in 3 minutes on a curriculum-based measure, compared with a grade-level benchmark of {benchmark}."],
  math:[
    "On the {test}, {student} earned a {composite} standard score of {score}, in the {range} range ({pct} percentile).",
    "{student} can {can} accurately, but has difficulty with {cannot}.",
    "On grade-level math probes, {student} scored {score} correct digits per minute, compared with a benchmark of {benchmark}."],
  communication:[
    "On the {test}, {student} earned a {composite} standard score of {score}, in the {range} range ({pct} percentile).",
    "{student}'s speech is understood by unfamiliar listeners about {pct2} of the time.",
    "{student} understands {can}, but has difficulty with {cannot}.",
    "In conversation, {student} uses {mode} to request, comment and answer questions."],
  social:[
    "On the {test}, {rater} ratings placed {student}'s {composite} in the {level} range.",
    "{student} gets along well with {can}, and has difficulty with {cannot}.",
    "Teachers report that {student} {behavior} about {freq} times a {period}, most often during {setting}.",
    "{student} described feeling {feeling} at school and named {supports} as things that help."],
  behavior:[
    "Direct observation across {count} sessions showed {behavior} at an average of {freq} times per {period}.",
    "The behavior most often happens during {setting} and appears to serve the function of {func}.",
    "When {support} was in place, {behavior} decreased to {freq2} times per {period}."],
  adaptive:[
    "On the {test}, {rater} ratings placed {student}'s overall adaptive behavior at a standard score of {score}, in the {range} range ({pct} percentile).",
    "{student} can {can} on their own and needs help with {cannot}."],
  executive:[
    "On the {test}, {rater} ratings showed {level} concerns with {composite}.",
    "{student} starts tasks with {support} and has difficulty with {cannot}."],
  finemotor:[
    "On the {test}, {student} earned a standard score of {score}, in the {range} range ({pct} percentile).",
    "{student} holds a pencil with a {grasp} grasp and {can}; {student} has difficulty with {cannot}.",
    "Sensory input such as {sensory} affects {student}'s attention to classroom work."],
  grossmotor:[
    "On the {test}, {student} earned a standard score of {score}, in the {range} range ({pct} percentile).",
    "{student} moves around the school {can} and needs support with {cannot}."],
  health:[
    "{student} passed vision and hearing screenings on {date}.",
    "{student} has a diagnosis of {diagnosis}, reported by {source}. It may affect school by {impact}.",
    "{student} takes {med} at school; staff report {impact}."],
  vocational:["{student} is interested in {can} and wants to {goal} after high school."],
  classroom:[
    "In a {minutes}-minute observation during {setting}, {student} was on task for {pct2} of intervals, compared with {peer} for a peer.",
    "{student}'s current grades are {grades}. Work samples show {can}, with difficulty in {cannot}."]
};

/* Implications for instruction and progress monitoring (suggestions to pick from) */
const IMPLICATIONS = {
  cognitive:["Break directions into one or two steps and check understanding.","Pair spoken directions with pictures or written steps.","Give extra processing time before expecting a response."],
  reading:["Explicit, systematic phonics instruction daily.","Repeated reading of instructional-level text.","Monitor progress weekly with oral reading fluency probes."],
  writing:["Use graphic organizers and sentence frames.","Teach writing in short, modeled steps.","Monitor progress with curriculum-based writing probes every two weeks."],
  math:["Use concrete materials, then pictures, then numbers.","Practice math facts briefly every day.","Monitor progress with computation probes every two weeks."],
  communication:["Model and expand the student's language in natural routines.","Use visual supports for vocabulary.","Monitor progress with language samples and probe data."],
  social:["Teach and practice coping and social skills directly.","Plan check-ins with a trusted adult.","Monitor progress with daily behavior ratings."],
  behavior:["Teach a replacement behavior that meets the same need.","Change triggers in the environment (antecedent strategies).","Collect data on the target behavior daily."],
  adaptive:["Teach daily living skills with task analysis and visual steps.","Practice skills in the real setting where they're used.","Monitor progress with task-analysis data."],
  executive:["Use checklists, timers and a planner routine.","Break long tasks into short chunks with check-ins.","Monitor work completion weekly."],
  finemotor:["Adapted tools (pencil grips, slant board, adapted paper).","Short fine-motor warm-ups before writing.","Monitor progress with work samples."],
  grossmotor:["Plan safe access and movement breaks.","Adapted PE as needed.","Monitor progress with skill checklists."],
  health:["Follow the health plan and share it with staff.","Watch for changes that affect learning."],
  vocational:["Build in career exploration and job skills.","Connect with transition and community agencies."],
  classroom:["Preferential seating near instruction.","Check for understanding often."]
};

/* Parent input questions */
const PARENT_Q = [
  {k:"strengths", q:"What does your child do well? What do they enjoy?"},
  {k:"concerns", q:"What worries you about school right now?"},
  {k:"history", q:"Anything about early development or health we should know?"},
  {k:"home", q:"How does your child do with routines, chores and getting along at home?"},
  {k:"works", q:"What helps your child when things are hard?"},
  {k:"hopes", q:"What would you like your child to be able to do by the end of this year?"},
  {k:"other", q:"Anything else you'd like the team to know?"}
];

return {ROLES, METHODS, AREAS, CATS, EVERY, SLD_AREAS, SLD_EXCLUDE, SLD_CHECKS, RANGES, TESTS, STATEMENTS, IMPLICATIONS, PARENT_Q};
})();
