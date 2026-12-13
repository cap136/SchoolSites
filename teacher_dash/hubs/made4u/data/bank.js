/* made4u starter bank. Each activity is one block.
   Words with pictures are written "word|picture". The FIRST answer is always the correct one.
   Types:
   choose: items: [prompt, prompt picture, correct, [wrong, wrong, ...]]
   count:  items: [picture, how many]
   match:  items: [left, right]          (pairs)
   sort:   cats: [category, ...], items: [thing, category number starting at 0]
   write:  items: ["word|picture", ...]  (trace, copy or write the word)
   dom: ABLLS-R domain letters this practices. std: a standard or skill note. */
M4U.bank.push(
{id:"colors",title:"Colors",dom:["B","C"],std:"K: name and match colors",type:"choose",dir:"What color is it?",items:[
 ["What color is it?","🍎","red|🟥",["green|🟩","blue|🟦","yellow|🟨"]],
 ["What color is it?","🍌","yellow|🟨",["red|🟥","purple|🟪","green|🟩"]],
 ["What color is it?","🐸","green|🟩",["orange|🟧","blue|🟦","red|🟥"]],
 ["What color is it?","🍊","orange|🟧",["purple|🟪","green|🟩","blue|🟦"]],
 ["What color is it?","🍇","purple|🟪",["yellow|🟨","red|🟥","orange|🟧"]],
 ["What color is it?","💧","blue|🟦",["red|🟥","yellow|🟨","green|🟩"]]]},
{id:"shapes",title:"Find the Shape",dom:["B","C"],std:"K.G: identify shapes",type:"choose",dir:"Find the shape.",items:[
 ["Find the circle.","","circle|⚪",["square|⬜","triangle|🔺","star|⭐"]],
 ["Find the square.","","square|⬜",["circle|⚪","heart|❤️","triangle|🔺"]],
 ["Find the triangle.","","triangle|🔺",["star|⭐","circle|⚪","square|⬜"]],
 ["Find the star.","","star|⭐",["heart|❤️","square|⬜","circle|⚪"]],
 ["Find the heart.","","heart|❤️",["triangle|🔺","star|⭐","circle|⚪"]]]},
{id:"animals-r",title:"Find the Animal",dom:["C"],std:"Receptive labels: animals",type:"choose",dir:"Find the animal.",items:[
 ["Find the dog.","","dog|🐶",["cat|🐱","fish|🐟","bird|🐦"]],
 ["Find the cat.","","cat|🐱",["cow|🐮","dog|🐶","pig|🐷"]],
 ["Find the fish.","","fish|🐟",["bird|🐦","horse|🐴","dog|🐶"]],
 ["Find the cow.","","cow|🐮",["pig|🐷","cat|🐱","fish|🐟"]],
 ["Find the bird.","","bird|🐦",["horse|🐴","cow|🐮","cat|🐱"]],
 ["Find the pig.","","pig|🐷",["dog|🐶","bird|🐦","cow|🐮"]]]},
{id:"animals-l",title:"Name the Animal",dom:["G","Q"],std:"Labeling: animals",type:"choose",dir:"What is it?",items:[
 ["What is it?","🐶","dog",["cat","fish","bird"]],
 ["What is it?","🐱","cat",["dog","cow","pig"]],
 ["What is it?","🐟","fish",["bird","horse","dog"]],
 ["What is it?","🐮","cow",["pig","cat","fish"]],
 ["What is it?","🐦","bird",["horse","cow","cat"]],
 ["What is it?","🐴","horse",["dog","bird","cow"]]]},
{id:"feelings",title:"Feelings",dom:["C","G","L"],std:"SEL: identify feelings",type:"choose",dir:"Find the feeling.",items:[
 ["Find happy.","","happy|😀",["sad|😢","mad|😠","scared|😨"]],
 ["Find sad.","","sad|😢",["happy|😀","tired|😴","mad|😠"]],
 ["Find mad.","","mad|😠",["happy|😀","scared|😨","sad|😢"]],
 ["Find scared.","","scared|😨",["tired|😴","happy|😀","mad|😠"]],
 ["Find tired.","","tired|😴",["sad|😢","scared|😨","happy|😀"]]]},
{id:"body",title:"Body Parts",dom:["C"],std:"Receptive labels: body parts",type:"choose",dir:"Find the body part.",items:[
 ["Find the nose.","","nose|👃",["ear|👂","eye|👁️","hand|✋"]],
 ["Find the ear.","","ear|👂",["foot|🦶","nose|👃","mouth|👄"]],
 ["Find the eye.","","eye|👁️",["hand|✋","ear|👂","foot|🦶"]],
 ["Find the hand.","","hand|✋",["mouth|👄","eye|👁️","nose|👃"]],
 ["Find the foot.","","foot|🦶",["nose|👃","hand|✋","ear|👂"]],
 ["Find the mouth.","","mouth|👄",["eye|👁️","foot|🦶","hand|✋"]]]},
{id:"functions",title:"What Do We Use It For?",dom:["C","H"],std:"Receptive by function",type:"choose",dir:"Which one do you use?",items:[
 ["Which one do you eat with?","","spoon|🥄",["sock|🧦","car|🚗","book|📘"]],
 ["Which one do you write with?","","pencil|✏️",["cup|🥤","shoe|👟","bed|🛏️"]],
 ["Which one do you sleep in?","","bed|🛏️",["spoon|🥄","pencil|✏️","ball|⚽"]],
 ["Which one do you wear on your feet?","","shoe|👟",["book|📘","cup|🥤","spoon|🥄"]],
 ["Which one do you cut with?","","scissors|✂️",["ball|⚽","bed|🛏️","sock|🧦"]],
 ["Which one do you drink from?","","cup|🥤",["pencil|✏️","shoe|👟","scissors|✂️"]]]},
{id:"count5",title:"Count to 5",dom:["R"],std:"K.CC: count to tell how many",type:"count",dir:"How many?",items:[["🍎",3],["⭐",1],["🐟",4],["🎈",2],["🌸",5],["🚗",3]]},
{id:"count10",title:"Count to 10",dom:["R"],std:"K.CC: count to tell how many",type:"count",dir:"How many?",items:[["🍪",6],["⚽",8],["🦋",7],["🍓",9],["🐞",10],["🧸",6]]},
{id:"add5",title:"Add Within 5",dom:["R"],std:"K.OA: add within 5",type:"choose",dir:"Add.",items:[
 ["2 + 1 =","🍎🍎 ➕ 🍎","3",["2","4","5"]],
 ["1 + 1 =","⭐ ➕ ⭐","2",["1","3","4"]],
 ["3 + 2 =","🐟🐟🐟 ➕ 🐟🐟","5",["4","3","6"]],
 ["2 + 2 =","🎈🎈 ➕ 🎈🎈","4",["3","5","2"]],
 ["4 + 1 =","🌸🌸🌸🌸 ➕ 🌸","5",["4","3","6"]]]},
{id:"letters",title:"Big and Little Letters",dom:["Q"],std:"RF.K.1d: upper and lowercase",type:"match",dir:"Match the big letter to the little letter.",items:[["A","a"],["B","b"],["D","d"],["E","e"],["G","g"],["M","m"]]},
{id:"sounds",title:"Beginning Sounds",dom:["Q","T"],std:"RF.K.2d: beginning sounds",type:"choose",dir:"What sound does it start with?",items:[
 ["cat starts with…","🐱","c",["m","s","b"]],
 ["sun starts with…","☀️","s",["t","c","d"]],
 ["mouse starts with…","🐭","m",["b","p","s"]],
 ["ball starts with…","⚽","b",["d","m","t"]],
 ["dog starts with…","🐶","d",["b","g","c"]],
 ["pig starts with…","🐷","p",["b","s","m"]]]},
{id:"sight",title:"Sight Words",dom:["Q"],std:"RF.K.3c: high-frequency words",type:"choose",dir:"Find the word.",items:[
 ["Find: the","","the",["and","is","to"]],
 ["Find: and","","and",["the","a","see"]],
 ["Find: is","","is",["in","it","to"]],
 ["Find: see","","see",["me","we","the"]],
 ["Find: we","","we",["me","see","is"]],
 ["Find: to","","to",["the","go","is"]]]},
{id:"rhyme",title:"Rhyming Words",dom:["Q","H"],std:"RF.K.2a: recognize rhymes",type:"choose",dir:"Which one rhymes?",items:[
 ["Which one rhymes with cat?","🐱","hat|🎩",["dog|🐶","sun|☀️","cup|🥤"]],
 ["Which one rhymes with bee?","🐝","tree|🌳",["car|🚗","ball|⚽","fish|🐟"]],
 ["Which one rhymes with frog?","🐸","log|🪵",["star|⭐","bed|🛏️","cake|🎂"]],
 ["Which one rhymes with car?","🚗","star|⭐",["moon|🌙","fish|🐟","pig|🐷"]],
 ["Which one rhymes with goat?","🐐","boat|⛵",["sun|☀️","cat|🐱","bee|🐝"]]]},
{id:"cvc",title:"Write CVC Words",dom:["S","T"],std:"L.K.2d: spell simple words",type:"write",dir:"Write the word.",items:["cat|🐱","dog|🐶","sun|☀️","hat|🎩","bus|🚌","pig|🐷"]},
{id:"same",title:"Match the Same",dom:["B"],std:"Visual performance: match identical pictures",type:"match",dir:"Find the one that is the same.",items:[["car|🚗","car|🚗"],["apple|🍎","apple|🍎"],["ball|⚽","ball|⚽"],["star|⭐","star|⭐"],["dog|🐶","dog|🐶"],["house|🏠","house|🏠"]]},
{id:"opposites",title:"Opposites",dom:["H","C"],std:"L.K.5b: opposites",type:"match",dir:"Match the opposites.",items:[["hot|🔥","cold|🧊"],["up|⬆️","down|⬇️"],["day|☀️","night|🌙"],["big|🐘","small|🐭"],["happy|😀","sad|😢"]]},
{id:"fruitveg",title:"Fruit or Vegetable?",dom:["B","C"],std:"Sort by category",type:"sort",dir:"Sort it.",cats:["fruit|🍎","vegetable|🥕"],items:[["banana|🍌",0],["grapes|🍇",0],["strawberry|🍓",0],["pear|🍐",0],["carrot|🥕",1],["corn|🌽",1],["broccoli|🥦",1],["potato|🥔",1]]},
{id:"weather",title:"Hot Day or Cold Day?",dom:["B","H"],std:"Sort by category",type:"sort",dir:"What do you wear?",cats:["hot day|☀️","cold day|❄️"],items:[["shorts|🩳",0],["sunglasses|🕶️",0],["t-shirt|👕",0],["sandals|🩴",0],["gloves|🧤",1],["scarf|🧣",1],["coat|🧥",1],["boots|🥾",1]]},
{id:"habitats",title:"Land, Water or Sky?",dom:["B","C"],std:"K-LS: where animals live",type:"sort",dir:"Where does it live?",cats:["land|🌳","water|🌊","sky|☁️"],items:[["dog|🐶",0],["cow|🐮",0],["fish|🐟",1],["whale|🐳",1],["octopus|🐙",1],["bird|🐦",2],["butterfly|🦋",2],["horse|🐴",0]]}
);
