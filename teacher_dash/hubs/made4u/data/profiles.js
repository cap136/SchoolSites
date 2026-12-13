/* made4u preset worksheet profiles.
   choices: 2, 3, 4, "all" or "none" (none = no word bank when writing)
   show: "pic" (pictures only), "picword" (picture and word), "word" (words only)
   resp: "point" (point or eye gaze), "place" (cut and glue), "circle", "trace", "write"
   font: "m", "l", "xl"   per: items per page (0 = as many as fit)
   contrast: bold black lines   example: first item done as a model
   errorless: correct answer gently highlighted   script: teacher read-aloud lines
   dirpics: picture directions   data: +/P/- boxes for teacher data   mark: small symbol on each page */
M4U.presets.push(
 {id:"p1",name:"Level 1: Errorless point",desc:"Pictures only, 2 big choices, point or eye gaze, one item per page, answer highlighted.",choices:2,show:"pic",resp:"point",font:"xl",per:1,contrast:true,example:false,errorless:true,script:true,dirpics:true,data:true,mark:"●"},
 {id:"p2",name:"Level 2: Picture choice",desc:"Picture and word, 2 choices, cut and glue, 2 items per page, example first.",choices:2,show:"picword",resp:"place",font:"xl",per:2,contrast:true,example:true,errorless:false,script:true,dirpics:true,data:false,mark:"▲"},
 {id:"p3",name:"Level 3: Supported",desc:"Picture and word, 3 choices, circle the answer, 4 per page, example first.",choices:3,show:"picword",resp:"circle",font:"l",per:4,contrast:false,example:true,errorless:false,script:false,dirpics:true,data:false,mark:"■"},
 {id:"p4",name:"Level 4: Building independence",desc:"Words with pictures, 4-word bank, write the answer, example first.",choices:4,show:"picword",resp:"write",font:"l",per:0,contrast:false,example:true,errorless:false,script:false,dirpics:true,data:false,mark:"◆"},
 {id:"p5",name:"Level 5: Independent",desc:"Words only, no word bank, write the answer, full page.",choices:"none",show:"word",resp:"write",font:"m",per:0,contrast:false,example:false,errorless:false,script:false,dirpics:false,data:false,mark:"★"}
);
M4U.domains={A:"Cooperation and Reinforcer Effectiveness",B:"Visual Performance",C:"Receptive Language",D:"Motor Imitation",E:"Vocal Imitation",F:"Requests",G:"Labeling",H:"Intraverbals",I:"Spontaneous Vocalizations",J:"Syntax and Grammar",K:"Play and Leisure",L:"Social Interaction",M:"Group Instruction",N:"Classroom Routines",P:"Generalized Responding",Q:"Reading",R:"Math",S:"Writing",T:"Spelling",U:"Dressing",V:"Eating",W:"Grooming",X:"Toileting",Y:"Gross Motor",Z:"Fine Motor"};
