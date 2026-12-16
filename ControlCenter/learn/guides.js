/* Picture guides. Each step: t = title, p = words, d = numbered taps (match the pink numbers), s = drawn screen, copy = text to copy. */
(function(){
const T=(n,h,c="")=>`<span class="tap ${c}" data-n="${n}">${h}</span>`;
const url=(u)=>`<div class="url"><i>${u}</i></div>`;
const tabs=(on,tap)=>`<div class="tabs">${["Code","Issues","Pull requests","Actions","Settings"].map(x=>{const h=`<span class="${x===on?"on":""}">${x}</span>`;return tap===x?T(1,h):h}).join("")}</div>`;
const scr=(u,body)=>`<div class="scr" role="img" aria-label="Drawing of the screen">${url(u)}${body}</div>`;
const files=(rows)=>`<div class="bx">${rows.map(r=>`<div><span>${r[0]}</span><span class="mut">${r[1]||""}</span></div>`).join("")}</div>`;
const PRACTICE=`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>My practice page</title>
<style>
body { font-family: sans-serif; background: #eef1f4; padding: 30px; }
.card { background: white; border-radius: 14px; padding: 24px; max-width: 500px; }
.btn { background: #2f4b7c; color: white; border: 0; border-radius: 10px; padding: 12px 18px; font-size: 16px; }
</style>
</head>
<body>
<div class="card">
  <h1>Hello from my first page</h1>
  <p>I made this myself.</p>
  <button class="btn" id="hi">Press me</button>
  <p id="msg"></p>
</div>
<script>
document.getElementById("hi").onclick = function () {
  document.getElementById("msg").textContent = "It works!";
};
</script>
</body>
</html>`;
const codeLines=(hl,txt)=>`<pre>&lt;div class="card"&gt;
  &lt;h1&gt;${hl?hl:txt}&lt;/h1&gt;
  &lt;p&gt;I made this myself.&lt;/p&gt;
  &lt;button class="btn" id="hi"&gt;Press me&lt;/button&gt;</pre>`;
const page=(h,c="#2f4b7c",m="")=>`<div class="in" style="background:#eef1f4"><div style="background:#fff;border-radius:14px;padding:18px;display:grid;gap:10px;justify-items:start"><b style="font-size:22px">${h}</b><span>I made this myself.</span><span style="background:${c};color:#fff;border-radius:9px;padding:9px 15px">Press me</span>${m}</div></div>`;
const dlg=(msg,n1,n2)=>`<div class="in" style="background:#8c959f55"><div class="dlg"><b style="font-size:16px">Commit changes</b><div><b>Commit message</b><br>${T(n1,`<span class="f" style="display:inline-block">${msg}</span>`)}</div><div><b>Extended description</b><br><span class="f mut" style="display:block">Add an optional extended description...</span></div><div>(o) Commit directly to the <b>main</b> branch<br><span class="mut">( ) Create a new branch for this commit...</span></div><div class="r" style="justify-content:flex-end"><span class="b">Cancel</span>${T(n2,'<span class="b g">Commit changes</span>')}</div></div></div>`;

window.LEARN_GUIDES=[
{id:"map",t:"How your sites fit together",d:"What happens between your code and the page you see. Nothing to click yet.",
 steps:[
 {t:"Every site is a folder of files",p:"On GitHub that folder is called a <b>repo</b>. This is ycarehub's. The names tell you what's inside: visuals.js runs the Visuals tab, and supplies.js runs Supplies.",
  s:scr("github.com/cap136/ycarehub",tabs("Code")+`<div class="in">${files([["data","folder: words, plans and lists"],["index.html","the main page"],["visuals.js","the Visuals tab"],["supplies.js","the Supplies tab"],["pe-editor.js","the page editor"],["pe-editor.css","how the editor looks"]])}</div>`)},
 {t:"Three kinds of code",p:"<b>HTML</b> puts things on the page. <b>CSS</b> makes them look right. <b>JavaScript</b> makes them do something. Here is one button built from all three.",
  s:`<div class="scr"><div class="in"><div class="bx"><div><b>HTML</b><pre>&lt;button class="btn"&gt;Press me&lt;/button&gt;</pre><span style="border:1px solid #767676;background:#efefef;padding:2px 7px">Press me</span></div><div><b>+ CSS</b><pre>.btn { background:#2f4b7c; color:white }</pre><span style="background:#2f4b7c;color:#fff;border-radius:9px;padding:9px 15px">Press me</span></div><div><b>+ JavaScript</b><pre>onclick = show "It works!"</pre><span style="background:#2f4b7c;color:#fff;border-radius:9px;padding:9px 15px">Press me</span> <b>It works!</b></div></div></div></div>`},
 {t:"GitHub turns the files into a website",p:"Saving a change on GitHub is called a <b>commit</b>. After each one, GitHub publishes the site again. On ycarehub that has been taking about 40 seconds.",
  s:`<div class="flow"><div>You commit a change</div><div>GitHub publishes it</div><div>The live site is updated</div><div>You reload and see it</div></div>`},
 {t:"Some things are saved somewhere else",p:"Not everything on your sites is in the code. When something looks wrong, it helps to know which of these three places it came from.",
  s:`<div class="scr"><div class="in"><div class="bx"><div><b>GitHub</b><span>The code, and what you change with Edit page on ycarehub. Everyone sees it.</span></div><div><b>Google Sheets</b><span>Supplies, school data, sign-ins. Everyone with access sees it.</span></div><div><b>One browser</b><span>Things like which tab you left open. Only that device has it.</span></div></div></div></div>`}]},

{id:"practice",t:"Make a practice site",d:"A small site of your own where breaking things is fine.",
 steps:[
 {t:"Start a new repo",d:["Go to <a href='https://github.com/new' target='_blank' rel='noopener'>github.com/new</a> and type <b>practice</b> in the Repository name box.","Next to Add README, click the switch so it says On.","Click <b>Create repository</b>."],p:"Leave everything else the way it is. Choose visibility should say Public.",
  s:scr("github.com/new",`<div class="in"><b style="font-size:18px">Create a new repository</b><div><b>Owner *</b> &nbsp; <b>Repository name *</b><div class="r"><span class="b">cap136</span> / ${T(1,'<span class="f new">practice</span>')}</div></div><div class="bx"><div><b>Choose visibility *</b><span class="b">Public</span></div><div><b>Add README</b>${T(2,'<span class="b new">On</span>')}</div><div><b>Add license</b><span class="b">No license</span></div></div><div class="r" style="justify-content:flex-end">${T(3,'<span class="b g">Create repository</span>')}</div></div>`)},
 {t:"Add a file",d:["Click <b>Add file</b>.","In the list that drops down, click <b>Create new file</b>."],
  s:scr("github.com/cap136/practice",tabs("Code")+`<div class="in"><div class="r sp"><span class="b">main</span><span class="r">${T(1,'<span class="b">Add file</span>')}<span class="b g">Code</span></span></div><div class="menu" style="margin-left:auto"><div>${T(2,"+ Create new file","new")}</div><div>Upload files</div></div>${files([["README.md","Initial commit"]])}</div>`)},
 {t:"Name it and paste the page",d:["In the box at the top, type <b>index.html</b>. It has to be exactly that. GitHub opens the file with that name first.","Copy the code below, click in the big empty area and paste it.","Click <b>Commit changes...</b>"],copy:PRACTICE,
  s:scr("github.com/cap136/practice/new/main",tabs("Code")+`<div class="in"><div class="r sp"><span class="r"><span class="lnk">practice</span> / ${T(1,'<span class="f new">index.html</span>')} in main</span><span class="r"><span class="b">Cancel changes</span>${T(3,'<span class="b g">Commit changes...</span>')}</span></div>${T(2,`<div class="bx" style="width:100%"><div><b>Edit</b><span class="mut">Preview</span></div><div class="new"><pre>&lt;!DOCTYPE html&gt;
&lt;html lang="en"&gt;
&lt;head&gt;
...</pre></div></div>`)}</div>`)},
 {t:"Save it",d:["GitHub fills in a short note for you. You can leave it or type your own.","Click <b>Commit changes</b>."],p:"A commit is just Save with a note attached.",
  s:scr("github.com/cap136/practice/new/main",dlg("Create index.html",1,2))},
 {t:"Turn it into a website",d:["Click <b>Settings</b> at the top.","In the list on the left, click <b>Pages</b>.","Under Branch, click <b>None</b> and pick <b>main</b>.","Click <b>Save</b>."],
  s:scr("github.com/cap136/practice/settings/pages",tabs("Settings","Settings")+`<div class="in" style="grid-template-columns:minmax(110px,1fr) minmax(0,3fr)"><div style="display:grid;gap:8px;align-content:start"><span>General</span><span>Actions</span><span>Codespaces</span><span>${T(2,"<b>Pages</b>")}</span></div><div style="display:grid;gap:12px"><b style="font-size:17px">GitHub Pages</b><div><b>Source</b><br><span class="b">Deploy from a branch</span></div><div><b>Branch</b><div class="r">${T(3,'<span class="b new">main</span>')}<span class="b">/ (root)</span>${T(4,'<span class="b">Save</span>')}</div></div></div></div>`)},
 {t:"Open your site",d:["Wait a minute or two, then go to <b>https://cap136.github.io/practice/</b>"],p:"If it says 404, it hasn't finished publishing. Wait another minute and reload. This is your practice site, and you can't hurt anything by changing it.",copy:"https://cap136.github.io/practice/",
  s:`<div class="scr"><div class="url">${T(1,"<i>cap136.github.io/practice/</i>")}</div>${page("Hello from my first page")}</div>`}]},

{id:"change",t:"Make your first change",d:"Change some words, change a color, and see it live. Do the practice site first.",
 steps:[
 {t:"Open the file",d:["On your practice repo, click <b>index.html</b>."],
  s:scr("github.com/cap136/practice",tabs("Code")+`<div class="in">${files([[T(1,"index.html"),"Create index.html"],["README.md","Initial commit"]])}</div>`)},
 {t:"Click the pencil",d:["Click the <b>pencil</b> near the top right of the code."],p:"The clock with the word History just above it shows every older version. You'll use that in the Undo guide.",
  s:scr("github.com/cap136/practice/blob/main/index.html",tabs("Code")+`<div class="in"><div class="r sp"><span>cap136 &nbsp;<span class="mut">Create index.html</span></span><span class="mut">History</span></div><div class="bx"><div><span><b>Code</b> &nbsp; Blame</span><span class="r"><span class="b">Raw</span>${T(1,'<span class="b" aria-label="pencil"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg></span>')}</span></div><div>${codeLines("","Hello from my first page")}</div></div></div>`)},
 {t:"Find the words and change them",d:["Click inside the code and press <b>Ctrl+F</b> (<b>Cmd+F</b> on a Mac). Type <b>Hello</b> to find the line.","Change only the words between the two tags. Leave &lt;h1&gt; and &lt;/h1&gt; alone.","Click <b>Commit changes...</b>, then <b>Commit changes</b> again in the box that opens."],
  s:scr("github.com/cap136/practice/edit/main/index.html",tabs("Code")+`<div class="in"><div class="r sp"><span class="lnk">practice / index.html</span><span class="r"><span class="b">Cancel changes</span>${T(3,'<span class="b g">Commit changes...</span>')}</span></div><div style="text-align:right">${T(1,'<span class="f">Find: Hello</span>')}</div><div class="bx"><div>${codeLines(T(2,"Welcome to my classroom","new"),"")}</div></div></div>`)},
 {t:"Watch it publish",d:["Click <b>Actions</b> at the top.","Wait for the top line to get a <b>green check</b>."],p:"A yellow dot means it's still working. A red X means it didn't publish, and clicking that line shows why.",
  s:scr("github.com/cap136/practice/actions",tabs("Actions","Actions")+`<div class="in"><b>All workflows</b><div class="bx"><div><span class="r">${T(2,'<span style="background:#1a7f37;color:#fff;border-radius:50%;width:20px;height:20px;display:grid;place-items:center">&#10003;</span>')} <b>pages build and deployment</b></span><span class="mut">40s</span></div><div><span class="r"><span style="background:#1a7f37;color:#fff;border-radius:50%;width:20px;height:20px;display:grid;place-items:center">&#10003;</span> pages build and deployment</span><span class="mut">44s</span></div></div></div>`)},
 {t:"Reload your site",d:["Go back to your site and reload it. If you still see the old words, hold <b>Shift</b> and click reload."],
  s:`<div class="scr"><div class="url">${T(1,'<b style="padding:0 6px">&#8635;</b>')}<i>cap136.github.io/practice/</i></div>${page("<span class=new>Welcome to my classroom</span>")}</div>`},
 {t:"Now try a color",d:["Open the file with the pencil again and find <b>#2f4b7c</b>.","Change it to <b>#7e2081</b>, the purple on ycarehub's tour button, then commit."],p:"Colors are written as a # and six letters or numbers. To find others, search the web for <b>color picker</b> and copy the code it shows.",
  s:`<div class="scr"><div class="in"><div><b>Before</b><pre>.btn { background: ${T(1,"#2f4b7c")}; color: white; ...</pre></div><div><b>After</b><pre>.btn { background: ${T(2,"#7e2081","new")}; color: white; ...</pre></div></div>${page("Welcome to my classroom","#7e2081")}</div>`}]},

{id:"detective",t:"Find out what's wrong",d:"Four checks to do, in order, when something breaks.",
 steps:[
 {t:"Make sure you're seeing the newest version",d:["Hold <b>Shift</b> and click reload.","Still wrong? Open the site in an <b>Incognito window</b>: click the three dots at the top right of Chrome, then New Incognito window."],p:"If it works there, the site is fine and your browser had an old copy or an old setting.",
  s:`<div class="scr"><div class="url">${T(1,'<b style="padding:0 6px">&#8635;</b>')}<i>cap136.github.io/practice/</i>${T(2,'<b style="padding:0 6px">&#8942;</b>')}</div><div class="in"><div class="menu" style="margin-left:auto"><div>New tab</div><div>New window</div><div class="new">New Incognito window</div></div></div></div>`},
 {t:"Look at the broken piece",d:["Right-click the piece that's wrong and choose <b>Inspect</b>.","The code for that piece is highlighted. Read its <b>class</b> names.","The <b>Styles</b> list shows its CSS. Crossed-out lines lost to another rule."],p:"Try changing things here. Nothing you do in Inspect is saved, and reloading puts it all back.",
  s:`<div class="scr"><div class="url"><i>cap136.github.io/ycarehub/#visuals</i></div><div class="in" style="grid-template-columns:repeat(auto-fit,minmax(230px,1fr))"><div style="display:grid;gap:10px;align-content:start"><div style="border:3px solid #13201f;border-radius:12px;background:#e6f3fb;padding:12px;font-weight:700">Visuals</div><div class="menu"><div>Back</div><div>Reload</div><div>${T(1,"Inspect","new")}</div></div></div><div class="bx"><div><b>Elements</b><span>Console</span><span>Network</span></div><div><pre>&lt;section class="${T(2,"ucover pe-free","new")}"&gt;</pre></div><div><b>Styles</b></div><div><pre>${T(3,"display: grid;")}
<s class="mut">display: none;</s></pre></div></div></div></div>`},
 {t:"Read the Console",d:["In the Inspect panel, click <b>Console</b>, then reload the page.","Read the <b>first</b> red message.","The blue link on the right is the file and line number."],p:"This message means the code asked for something named lplCards and it wasn't there. That's the blank page lesson.",
  s:`<div class="scr"><div class="url"><i>cap136.pages.dev/teacher_dash/home/</i></div><div class="in"><div class="bx"><div><span class="r"><span>Elements</span>${T(1,"<b>Console</b>")}<span>Network</span></span></div><div style="background:#fff0f0;color:#b3261e"><pre>${T(2,"Uncaught ReferenceError: lplCards is not defined")}</pre>${T(3,'<span class="lnk">index.html:307</span>')}</div></div></div></div>`},
 {t:"Ask what changed last",d:["On GitHub, open the repo and click the number of <b>Commits</b>, next to the clock above the file list.","The newest change is at the top. Click the last one made before you noticed the problem.","Red lines were removed and green lines were added. The cause is often right there."],
  s:scr("github.com/cap136/ActivityRecipes",`<div class="in"><div class="r sp"><b style="font-size:17px">ActivityRecipes</b>${T(1,'<span class="b">31 Commits</span>')}</div><div class="bx"><div>${T(2,"Step builder: tap words one at a time","new")}<span class="mut">735c031</span></div><div><span>Search boxes stay active while typing</span><span class="mut">777f79d</span></div></div><div class="bx"><div style="background:#ffebe9"><pre>- function stepWordsHTML(r, text) {</pre></div><div style="background:#dafbe1">${T(3,"<pre>+ the new step builder</pre>")}</div></div></div>`)},
 {t:"Put it in one sentence",p:"Once you've looked, fill in this sentence. It's often enough to see the answer yourself. If you ask Claude instead, it gets you a faster fix.",copy:"On (site and page), when I (what you did), it (what happened) instead of (what should happen). It works on (a page or device where it's fine). The Console says (first red message). The last thing that changed was (commit name).",
  s:`<div class="scr"><div class="in"><span>On <b class="new">ycarehub, Visuals</b>, when I <b class="new">tap the top box in Edit page</b>, it <b class="new">does nothing</b> instead of <b class="new">getting picked</b>. It works on <b class="new">the blue header</b>.</span></div></div>`}]},

{id:"undo",t:"Undo a change",d:"Put a file back to how it was before.",
 steps:[
 {t:"Open the file's history",d:["Open the file on GitHub and click <b>History</b>, above the code on the right."],
  s:scr("github.com/cap136/practice/blob/main/index.html",tabs("Code")+`<div class="in"><div class="r sp"><span>cap136 &nbsp;<span class="mut">Update index.html</span></span>${T(1,'<span class="b">History</span>')}</div></div>`)},
 {t:"Pick the version that worked",d:["Find the last version from before the mistake.","At the right end of that line, click the <b>&lt;&gt;</b> button. It shows the file the way it was then."],
  s:scr("github.com/cap136/practice/commits/main/index.html",`<div class="in"><b style="font-size:17px">Commits</b><div class="bx"><div><span>Update index.html <span class="mut">(the mistake)</span></span><span class="r"><span class="mut">a41c7e0</span><span class="b">&lt;&gt;</span></span></div><div>${T(1,"Create index.html","new")}<span class="r"><span class="mut">09be2d3</span>${T(2,'<span class="b">&lt;&gt;</span>')}</span></div></div></div>`)},
 {t:"Copy the old code",d:["Click the <b>copy button</b>, the two small squares next to Raw."],
  s:scr("github.com/cap136/practice/blob/09be2d3/index.html",`<div class="in"><div class="bx"><div><span><b>Code</b> &nbsp; Blame</span><span class="r"><span class="b">Raw</span>${T(1,'<span class="b"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/></svg></span>')}</span></div><div>${codeLines("","Hello from my first page")}</div></div></div>`)},
 {t:"Paste it into today's file",d:["Go back to the repo, open the file and click the pencil.","Click in the code. Press <b>Ctrl+A</b> to select it all, then <b>Ctrl+V</b> to paste. On a Mac, use Cmd.","Click <b>Commit changes...</b>"],p:"This puts back the whole file, so anything good you changed after that version goes too. Nothing is lost for good: every version stays in the history.",
  s:scr("github.com/cap136/practice/edit/main/index.html",`<div class="in"><div class="r sp">${T(1,"practice / index.html")}${T(3,'<span class="b g">Commit changes...</span>')}</div>${T(2,`<div class="bx"><div class="new">${codeLines("","Hello from my first page")}</div></div>`)}</div>`)}]},

{id:"real",t:"Change a real site safely",d:"The same steps, with a few extra checks, on a site people use.",
 steps:[
 {t:"Check whether you need code at all",p:"On ycarehub, words, colors, pictures and moving things are all in <b>Edit page</b>. Use the code for what the editor can't do.",
  s:`<div class="flow"><div>Can Edit page do it? Use that</div><div>Is it words or a color in the code? Good first change</div><div>Is it how something works? Try it on practice first</div></div>`},
 {t:"Find the right file",d:["Open the repo, click the search box at the very top of the page, and type words you can see on your site.","Click the result."],p:"Put the words in quotes to find that exact phrase.",
  s:scr("github.com/cap136/ycarehub",tabs("Code")+`<div class="in">${T(1,'<span class="f new" style="display:block">repo:cap136/ycarehub "Open a page, or pick a few"</span>')}<div class="bx"><div>${T(2,"visuals.js")}<span class="mut">1 match</span></div></div></div>`)},
 {t:"Change one thing",d:["Make one change, click <b>Commit changes...</b> and type a note that says what you did.","Click <b>Commit changes</b>."],p:"One change at a time means that if something breaks, you know what did it. Leave <code>data/pages.json</code> alone: that's where Edit page saves your work.",
  s:scr("github.com/cap136/ycarehub/edit/main/visuals.js",dlg("Reword the line under Visuals",1,2))},
 {t:"Raise the version number",d:["If you changed a .js or .css file, open <b>index.html</b> and find that file's name.","Add one to the number after <b>?v=</b> and commit."],p:"Skip this and people may keep seeing the old version. See the lesson called I fixed it, but nothing changed.",
  s:scr("github.com/cap136/ycarehub/edit/main/index.html",`<div class="in"><div class="bx"><div><b>Before</b><pre>&lt;script src="${T(1,"visuals.js")}?v=3"&gt;</pre></div><div><b>After</b><pre>&lt;script src="visuals.js?v=${T(2,"4","new")}"&gt;</pre></div></div></div>`)},
 {t:"Check it like a visitor",p:"Go through this list after every change to a site other people use.",
  s:`<div class="scr"><div class="in"><div class="bx"><div>The page I changed looks right</div><div>One other page still works</div><div>It looks right on my phone</div><div>The Console has no new red messages</div><div>Copies of this site have the change too, if they need it</div></div></div></div>`}]}
];
})();
