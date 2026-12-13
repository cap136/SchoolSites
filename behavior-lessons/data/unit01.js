/* Unit 1 starter lessons. Add a lesson by copying a {n:..} block. Lesson numbers keep counting up across units. */
PE.push({n:1,t:"Expected Behavior at School",d:"Following directions, waiting and taking turns",lessons:[
{n:1,t:"Following Directions",q:"What does it look like to follow a direction?",g:[
 S("fd","Following or Not?","Is this student following the direction?",[["Following","#a3cb38",UP],["Not yet","#ff5a5f",DN]],[
  ["The teacher says, “Line up,” and Sam walks to the line.",0,"Sam did what was asked, right away."],
  ["The teacher says, “Get your pencil,” and Mia gets her pencil.",0,"Mia listened and did it."],
  ["The teacher says, “Clean up,” and Leo puts the blocks away.",0,"Leo followed the direction."],
  ["The teacher says, “Eyes on me,” and Ava looks at the teacher.",0,"Ava showed she is listening."],
  ["The teacher says, “Sit down,” and Max keeps running.",1,"Max did not do what was asked."],
  ["The teacher says, “Line up,” and Jo hides under the table.",1,"Jo did not follow the direction."],
  ["The teacher says, “Get your book,” and Eli says, “No!”",1,"Eli could try first, then ask for help."]]),
 Q("steps","Steps to Follow a Direction","Look, listen, do it, check it.",[
  ["What is the first step?",["Look at the person talking","Run away","Talk to a friend"],"Looking helps us listen."],
  ["What do we do after we listen?",["Do what was asked","Wait an hour","Do something else"],"Then we do it."],
  ["If you don't understand the direction, you can...",["Ask, “Can you say that again?”","Do nothing","Yell"],"Asking is a great choice."],
  ["When should you start?",["Right away","Tomorrow","Never"],"Starting right away shows you are ready."]])]},
{n:2,t:"Waiting and Taking Turns",q:"How can I wait for my turn?",g:[
 S("wait","Good Waiting?","Is this a good way to wait?",[["Good waiting","#a3cb38",UP],["Not good waiting","#ff5a5f",DN]],[
  ["Keep hands in my lap",0],["Count to ten in my head",0],["Watch my friend's turn",0],["Take a deep breath",0],["Say, “Can I go next?”",0],
  ["Grab the toy",1],["Push to the front",1],["Yell, “My turn!”",1]]),
 Q("turns","Taking Turns","Everyone gets a turn.",[
  ["Why do we take turns?",["So everyone gets a chance","So one person wins","So the game ends"],"Turns are fair for everyone."],
  ["Your friend is on the swing. What can you say?",["“Can I have a turn when you're done?”","“Get off now!”","Nothing, just push"],"Asking kindly works best."],
  ["Waiting can feel...",["Hard, and that's okay","Easy all the time","Silly"],"Waiting is hard. We can still do it."]])]}
]});
