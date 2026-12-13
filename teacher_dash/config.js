/* =====================================================================
   TEACHER DASH: STARTING SETTINGS
   Every new copy starts with these. You don't need to edit this file.

   Make the dash yours in the Settings tab, and edit your schedule on the
   Today tab. Your changes are saved in settings/YOUR-GITHUB-NAME.js, which
   Teacher Dash makes for you (Settings → Make your changes permanent).
   ===================================================================== */

window.TEACHER_DASH = {

  /* ---------- About you ---------- */
  teacherName: "",                       // how the greeting says your name
  school: "",
  room: "",
  tagline: "Everything for my classroom in one place.",
  accentColor: "#5b3c88",                // header color
  textColor: "",                         // page text color ("" = automatic)
  headerTextColor: "",                   // header text color ("" = white)

  /* ---------- A sample day (Today tab, Screens and home notes) ----------
     24-hour times "HH:MM". "pic" is an emoji or a picture link.
     Change it on the Today tab: click Edit on the schedule card. */
  schedule: [
    { start: "08:00", end: "08:30", what: "Morning meeting", pic: "🌅" },
    { start: "08:30", end: "09:15", what: "Reading", pic: "📖" },
    { start: "09:15", end: "10:00", what: "Math", pic: "🔢" },
    { start: "10:00", end: "10:20", what: "Movement break", pic: "🧘" },
    { start: "10:20", end: "11:00", what: "Social skills", pic: "🌈" },
    { start: "11:00", end: "11:45", what: "Lunch and recess", pic: "🍽️" },
    { start: "11:45", end: "12:30", what: "Centers", pic: "🧩" },
    { start: "12:30", end: "13:15", what: "Specials", pic: "🎨" },
    { start: "13:15", end: "14:00", what: "Independent work", pic: "✏️" },
    { start: "14:00", end: "14:30", what: "Pack up and go home", pic: "🎒" }
  ],

  /* ---------- Your tools ----------
     These all live in the hubs folder of your copy. "areas" are ABLLS-R area
     letters and "keywords" help the Find tab match tools to a student.
     Add your own apps in Settings or here: { name, emoji, url, about, show: true, group: "My tools" }
     "group" puts a tool under a heading on the My tools tab, like School links. */
  tools: [
    { name: "Visuals Album", emoji: "📁", url: "hubs/album/index.html", show: true,
      about: "Every picture you upload, in one place: folders, tags and search. Pick from it in any picture button.",
      areas: ["A","N"], keywords: "pictures photos images album visuals upload folders tags icons symbols" },
{ name: "My Day", emoji: "🎡", url: "hubs/day/index.html", show: true,
      about: "For students: the school day as a wheel, a time-left wheel or a picture timeline. Open it on a student device or the board.",
      areas: ["A","M","N"], keywords: "day wheel visual timeline time left timer schedule student device routine transitions" },
    { name: "Visuals Studio", emoji: "🎨", url: "hubs/timers/index.html", show: true,
      about: "Build visual timers and routines once, use them everywhere: red wedge, sand timer, traffic light, race to the finish, candle, picture reveal, First-Then, token board, picture steps and more. Starts with a bank of ready-made timers and routines.",
      areas: ["A","M","N"], keywords: "timer visual timer time timer countdown wedge routine steps first then token board sand jar battery transitions" },
    { name: "Screens", emoji: "📺", url: "hubs/screens/index.html", show: true,
      about: "Your class display for the board: visual schedule, now and next, timers, First-Then, voice level, name picker. Press Present for full screen.",
      areas: ["A","M","N"], keywords: "screen projector board display visual schedule timer first then now next transitions voice level name picker" },
    { name: "Adapt", emoji: "✂️", url: "hubs/adapt/index.html", show: true,
      about: "Bring in any worksheet, PDF or typed questions and make it fit every learner: bigger print, fewer items, pictures, fewer choices. Print, use on screen, or make a version for each student.",
      areas: ["B","C","G","Q","R","S","T"], keywords: "adapt modify accommodate worksheet pdf print bigger fewer choices pictures visual supports differentiate" },
    { name: "made4u", emoji: "🖨️", url: "hubs/made4u/index.html", show: true,
      about: "One activity in, every learner's version out. Print or play adapted worksheets by profile.",
      areas: ["B","C","G","Q","R","S","T","Z"], keywords: "worksheet print adapt colors shapes counting matching sorting letters words play" },
    { name: "IEP Goal Bank", emoji: "🎯", url: "hubs/iep-goal-bank/index.html", show: true,
      about: "Search, individualize and print IEP goals and objectives, with ABLLS-R levels and student scores.",
      areas: ["A","B","C","D","E","F","G","H","I","J","K","L","M","N","Q","R","S","T","U","V","W","X","Y","Z"], keywords: "iep goal objective baseline ablls present levels" },
    { name: "PATHS Extended", emoji: "🌈", url: "hubs/paths-extended/index.html", show: true,
      about: "Games, Stand or Sit, worksheets and cue cards for PATHS Units 1 to 10.",
      areas: ["L","K","M","A"], keywords: "social emotional feelings sel paths calm friendship problem solving" },
    { name: "Brain Games", emoji: "🧠", url: "hubs/brain-games/index.html", show: true,
      about: "Relaxed and Regulated games for kids and for staff training.",
      areas: ["A","L","M","Y"], keywords: "regulation calm brain break sensory staff pd movement" },
    { name: "Resource Library", emoji: "📚", url: "hubs/resources/index.html", show: true,
      about: "Your own searchable library of worksheets, guides, videos and sites, from a Google Sheet.",
      areas: [], keywords: "resources library worksheets guides videos templates" }
  ],

  /* ---------- Your Resource Library sheet ----------
     Make a Google Sheet with columns Name, Type, Topic, Description, Link.
     Then File > Share > Publish to web > pick the sheet > CSV > Publish, and
     paste the link here. A sheet shared as "Anyone with the link can view"
     also works with a .../gviz/tq?tqx=out:csv&sheet=TabName link. */
  resourceSheetCsv: "",
  resourceLibraryName: "Resource Library",

  /* ---------- Home notes (the Home notes tab) ----------
     appUrl adds a button to another home notes app ("" for none). */
  homeNotes: {
    appName: "",
    appUrl: "",
    signOff: "",
    ratings: ["Followed directions", "Did my work", "Was kind to friends", "Used my calm-down tools"],
    needs: ["Change of clothes", "Snack", "Water bottle", "Signed paper", "Library book", "Headphones"],
    phrases: ["Ask me about", "I worked hard on", "I'm proud of", "I had a great time at", "Tomorrow we will", "Please practice"]
  },

  /* ---------- School links ---------- */
  linkGroups: [
    { title: "School", links: [
      { name: "School website", url: "https://example.com", emoji: "🏫" },
      { name: "Staff calendar", url: "https://calendar.google.com", emoji: "📅" }
    ]},
    { title: "Planning and data", links: [
      { name: "Google Drive", url: "https://drive.google.com", emoji: "📁" },
      { name: "Google Docs", url: "https://docs.google.com", emoji: "📝" }
    ]},
    { title: "For students", links: [
      { name: "Read-aloud stories", url: "https://www.storylineonline.net/", emoji: "📖", areas: ["Q","C"], keywords: "reading listening stories" }
    ]}
  ],

  /* Big buttons on the Today tab (tool or link names). */
  pinned: ["Screens", "Adapt", "made4u", "IEP Goal Bank", "Resource Library", "Brain Games", "PATHS Extended", "Google Drive"]
};

/* The built-in tools, kept before your settings file loads, so tools added to the
   template later (like Visuals Studio) still show up for you. */
window.TD_DEFAULT_TOOLS = (window.TEACHER_DASH.tools || []).slice();

/* Loads your own settings file (settings/YOUR-GITHUB-NAME.js) if your site has one.
   Copies of the template have no file yet, so they start with the settings above. */
(function () {
  var me = document.currentScript && document.currentScript.src;
  var m = /^([^.]+)\.github\.io$/i.exec(location.hostname);
  if (!me || !m) return;
  var base = me.replace(/config\.js(\?.*)?$/, "");
  document.write('<script src="' + base + "settings/" + m[1].toLowerCase() + '.js"><\/script>');
})();
