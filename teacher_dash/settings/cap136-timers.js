/* MY TIMER PRESETS (cap136)
   Made with Teacher Dash Visuals Studio on 12/12/2026.
   Change them in Visuals Studio (hubs/timers/). */

window.TD_TIMERS = [
 {
  "id": "s-left",
  "name": "Time left in this activity",
  "emoji": "⏳",
  "source": "manual",
  "style": "tokens",
  "opts": {
   "face": "fit",
   "tokKind": "pic",
   "tokMode": "each",
   "tokMin": 0.5,
   "token": "https://static.wikia.nocookie.net/minecraft_gamepedia/images/9/99/Lucy_Axolotl_JE2.png/revision/latest?cb=20240729213943",
   "tokDir": "earn"
  },
  "min": 2.5,
  "then": {
   "pic": "https://static.wikia.nocookie.net/minecraft_gamepedia/images/9/99/Lucy_Axolotl_JE2.png/revision/latest?cb=20240729213943"
  }
 },
 {
  "id": "s-day",
  "name": "Our day wheel",
  "emoji": "🎡",
  "source": "routine",
  "style": "pie",
  "opts": {
   "pics": true,
   "digits": false,
   "textFont": "block"
  },
  "min": 5,
  "steps": [
   {
    "what": "Step 1",
    "pic": "1️⃣",
    "min": 2
   },
   {
    "what": "Step 2",
    "pic": "2️⃣",
    "min": 2
   }
  ]
 },
 {
  "id": "s-5",
  "name": "5-minute timer",
  "emoji": "🔴",
  "source": "manual",
  "min": 5,
  "label": "Timer",
  "pic": "⏱️",
  "style": "wedge",
  "opts": {
   "face": "60",
   "warn": 1
  }
 },
 {
  "id": "s-work",
  "name": "Work, then break",
  "emoji": "✏️",
  "source": "manual",
  "min": 1,
  "label": "Work",
  "pic": "https://static.arasaac.org/pictograms/22147/22147_300.png",
  "then": {
   "what": "Break",
   "pic": "https://static.arasaac.org/pictograms/27339/27339_300.png"
  },
  "style": "firstthen",
  "opts": {
   "ftTimer": "ring",
   "bg": "soft",
   "size": 0.8,
   "speak": true
  }
 },
 {
  "id": "s-clean",
  "name": "Clean up",
  "emoji": "🧹",
  "source": "manual",
  "min": 3,
  "label": "Clean up",
  "pic": "🧹",
  "style": "jar",
  "opts": {
   "color": "#1e88e5"
  }
 },
 {
  "id": "s-stars",
  "name": "Earn 5 stars",
  "emoji": "⭐",
  "source": "manual",
  "min": 10,
  "label": "Work time",
  "pic": "✏️",
  "style": "tokens",
  "opts": {
   "tokens": 5,
   "token": "⭐"
  }
 },
 {
  "id": "s-big",
  "name": "Big countdown",
  "emoji": "🔢",
  "source": "manual",
  "min": 2,
  "label": "Line up",
  "pic": "🏃",
  "style": "timeline",
  "opts": {
   "color": "#f2c200",
   "textColor": "#1e88e5",
   "names": false,
   "pics": true,
   "bg": "soft"
  }
 },
 {
  "id": "s-batt",
  "name": "Battery break",
  "emoji": "🔋",
  "source": "manual",
  "min": 5,
  "label": "Break",
  "pic": "🧸",
  "style": "battery",
  "opts": {
   "cells": 5,
   "color": "#2bb673"
  }
 },
 {
  "id": "s-hands",
  "name": "Wash hands",
  "emoji": "🧼",
  "source": "routine",
  "style": "steps",
  "steps": [
   {
    "what": "Wet hands",
    "pic": "💧",
    "min": 0.5
   },
   {
    "what": "Soap",
    "pic": "🧼",
    "min": 0.5
   },
   {
    "what": "Scrub",
    "pic": "🙌",
    "min": 0.5
   },
   {
    "what": "Rinse",
    "pic": "🚰",
    "min": 0.5
   },
   {
    "what": "Dry",
    "pic": "🧻",
    "min": 0.5
   }
  ],
  "opts": {
   "autoNext": true,
   "speak": true,
   "names": true
  }
 },
 {
  "id": "s-arrive",
  "name": "Morning arrival",
  "emoji": "🎒",
  "source": "routine",
  "style": "steps",
  "steps": [
   {
    "what": "Hang up backpack",
    "pic": "🎒",
    "min": 2
   },
   {
    "what": "Wash hands",
    "pic": "🧼",
    "min": 2
   },
   {
    "what": "Breakfast",
    "pic": "🥣",
    "min": 10
   },
   {
    "what": "Morning work",
    "pic": "✏️",
    "min": 10
   }
  ],
  "opts": {
   "autoNext": false,
   "names": true
  }
 },
 {
  "id": "pycdpix",
  "name": "New timer",
  "emoji": "⏱️",
  "source": "manual",
  "min": 5,
  "label": "",
  "pic": "⏱️",
  "style": "wedge",
  "opts": {}
 },
 {
  "id": "r0e1auu",
  "name": "Arrival routine",
  "emoji": "🎒",
  "source": "routine",
  "style": "steps",
  "steps": [
   {
    "what": "Arrive",
    "pic": "https://static.arasaac.org/pictograms/11708/11708_300.png",
    "min": 2
   },
   {
    "what": "Hang up coat",
    "pic": "https://static.arasaac.org/pictograms/27731/27731_300.png",
    "min": 2
   },
   {
    "what": "Empty backpack",
    "pic": "https://static.arasaac.org/pictograms/8216/8216_300.png",
    "min": 2
   },
   {
    "what": "Put papers in folder",
    "pic": "https://static.arasaac.org/pictograms/28077/28077_300.png",
    "min": 1
   },
   {
    "what": "Hang up backpack",
    "pic": "https://static.arasaac.org/pictograms/27731/27731_300.png",
    "min": 1
   },
   {
    "what": "Breakfast",
    "pic": "https://static.arasaac.org/pictograms/4625/4625_300.png",
    "min": 10
   },
   {
    "what": "Morning work",
    "pic": "https://static.arasaac.org/pictograms/37843/37843_300.png",
    "min": 10
   }
  ],
  "opts": {
   "autoNext": false,
   "names": true,
   "speak": true
  }
 },
 {
  "id": "3jjijpe",
  "name": "Arrival routine (mine)",
  "emoji": "🎒",
  "source": "routine",
  "style": "steps",
  "steps": [
   {
    "what": "Arrive",
    "pic": "album:mxck2be04myap|https://static.arasaac.org/pictograms/11708/11708_300.png",
    "min": 2
   },
   {
    "what": "Hang up coat",
    "pic": "album:mxde4mpfq86qf|https://static.arasaac.org/pictograms/27731/27731_300.png",
    "min": 2
   },
   {
    "what": "Empty backpack",
    "pic": "album:mxde4l4kgub4c|https://static.arasaac.org/pictograms/8216/8216_300.png",
    "min": 2
   },
   {
    "what": "Put papers in folder",
    "pic": "album:mxde4mnfglbks|https://static.arasaac.org/pictograms/28077/28077_300.png",
    "min": 1
   },
   {
    "what": "Hang up backpack",
    "pic": "album:mxde4mo4ubd9x|https://static.arasaac.org/pictograms/27731/27731_300.png",
    "min": 1
   },
   {
    "what": "Breakfast",
    "pic": "album:mxde4k694imar|https://static.arasaac.org/pictograms/4625/4625_300.png",
    "min": 10
   },
   {
    "what": "Morning work",
    "pic": "album:mxde4m98wwznk|https://static.arasaac.org/pictograms/37843/37843_300.png",
    "min": 10
   }
  ],
  "opts": {
   "autoNext": false,
   "names": true,
   "speak": true
  }
 },
 {
  "id": "i83cu60",
  "name": "Dismissal routine",
  "emoji": "🚌",
  "source": "routine",
  "style": "steps",
  "steps": [
   {
    "what": "Clean up",
    "pic": "https://static.arasaac.org/pictograms/8726/8726_300.png",
    "min": 3
   },
   {
    "what": "Get take-home things",
    "pic": "https://static.arasaac.org/pictograms/39109/39109_300.png",
    "min": 2
   },
   {
    "what": "Pack backpack",
    "pic": "https://static.arasaac.org/pictograms/8216/8216_300.png",
    "min": 2
   },
   {
    "what": "Put on coat",
    "pic": "https://static.arasaac.org/pictograms/27052/27052_300.png",
    "min": 2
   },
   {
    "what": "Line up",
    "pic": "https://static.arasaac.org/pictograms/39109/39109_300.png",
    "min": 2
   },
   {
    "what": "Bus",
    "pic": "https://static.arasaac.org/pictograms/2262/2262_300.png",
    "min": 5
   }
  ],
  "opts": {
   "autoNext": false,
   "names": true,
   "speak": true
  }
 },
 {
  "id": "uy90njw",
  "name": "Dismissal routine (mine)",
  "emoji": "🚌",
  "source": "routine",
  "style": "steps",
  "steps": [
   {
    "what": "Clean up",
    "pic": "album:mxde4m9wrspc6|https://static.arasaac.org/pictograms/8726/8726_300.png",
    "min": 3
   },
   {
    "what": "Get take-home things",
    "pic": "album:mxde4mmu582om|https://static.arasaac.org/pictograms/39109/39109_300.png",
    "min": 2
   },
   {
    "what": "Pack backpack",
    "pic": "album:mxde4mcawqjrq|https://static.arasaac.org/pictograms/8216/8216_300.png",
    "min": 2
   },
   {
    "what": "Put on coat",
    "pic": "album:mxde4mka1k4vn|https://static.arasaac.org/pictograms/27052/27052_300.png",
    "min": 2
   },
   {
    "what": "Line up",
    "pic": "album:mxckba7dny3vx|https://static.arasaac.org/pictograms/39109/39109_300.png",
    "min": 2
   },
   {
    "what": "Bus",
    "pic": "album:mxde4lnd3xq39|https://static.arasaac.org/pictograms/2262/2262_300.png",
    "min": 5
   }
  ],
  "opts": {
   "autoNext": false,
   "names": true,
   "speak": true
  }
 },
 {
  "id": "dk97b14",
  "name": "Morning meeting routine",
  "emoji": "📅",
  "source": "routine",
  "style": "steps",
  "steps": [
   {
    "what": "Circle time",
    "pic": "https://static.arasaac.org/pictograms/27575/27575_300.png",
    "min": 2
   },
   {
    "what": "Calendar",
    "pic": "https://static.arasaac.org/pictograms/3071/3071_300.png",
    "min": 3
   },
   {
    "what": "Today is…",
    "pic": "https://static.arasaac.org/pictograms/7131/7131_300.png",
    "min": 2
   },
   {
    "what": "Weather",
    "pic": "https://static.arasaac.org/pictograms/7223/7223_300.png",
    "min": 2
   },
   {
    "what": "Count",
    "pic": "https://static.arasaac.org/pictograms/2714/2714_300.png",
    "min": 2
   },
   {
    "what": "All done",
    "pic": "https://static.arasaac.org/pictograms/39109/39109_300.png",
    "min": 0.5
   }
  ],
  "opts": {
   "autoNext": false,
   "names": true,
   "speak": true
  }
 },
 {
  "id": "np2jk0j",
  "name": "Morning meeting routine (mine)",
  "emoji": "📅",
  "source": "routine",
  "style": "steps",
  "steps": [
   {
    "what": "Circle time",
    "pic": "album:mxck2bmeek3w8|https://static.arasaac.org/pictograms/27575/27575_300.png",
    "min": 2
   },
   {
    "what": "Calendar",
    "pic": "album:mxde4o55lsk4w|https://static.arasaac.org/pictograms/3071/3071_300.png",
    "min": 3
   },
   {
    "what": "Today is…",
    "pic": "album:mxde4obx0d68d|https://static.arasaac.org/pictograms/7131/7131_300.png",
    "min": 2
   },
   {
    "what": "Weather",
    "pic": "album:mxju2t2pg568o|https://static.arasaac.org/pictograms/7223/7223_300.png",
    "min": 2
   },
   {
    "what": "Count",
    "pic": "album:mxde4nudpaasm|https://static.arasaac.org/pictograms/2714/2714_300.png",
    "min": 2
   },
   {
    "what": "All done",
    "pic": "album:mxde4k5s21mw4|https://static.arasaac.org/pictograms/39109/39109_300.png",
    "min": 0.5
   }
  ],
  "opts": {
   "autoNext": false,
   "names": true,
   "speak": true
  }
 },
 {
  "id": "ctgl7v4",
  "name": "Snack routine",
  "emoji": "🍎",
  "source": "routine",
  "style": "steps",
  "steps": [
   {
    "what": "Wash hands",
    "pic": "https://static.arasaac.org/pictograms/9006/9006_300.png",
    "min": 2
   },
   {
    "what": "Snack",
    "pic": "https://static.arasaac.org/pictograms/4694/4694_300.png",
    "min": 10
   },
   {
    "what": "Throw away trash",
    "pic": "https://static.arasaac.org/pictograms/7278/7278_300.png",
    "min": 1
   },
   {
    "what": "Clean up",
    "pic": "https://static.arasaac.org/pictograms/8726/8726_300.png",
    "min": 2
   }
  ],
  "opts": {
   "autoNext": false,
   "names": true,
   "speak": true
  }
 },
 {
  "id": "o9o5d60",
  "name": "Snack routine (mine)",
  "emoji": "🍎",
  "source": "routine",
  "style": "steps",
  "steps": [
   {
    "what": "Wash hands",
    "pic": "album:mxckb64moucum|https://static.arasaac.org/pictograms/9006/9006_300.png",
    "min": 2
   },
   {
    "what": "Snack",
    "pic": "album:mxck2euvce1f3|https://static.arasaac.org/pictograms/4694/4694_300.png",
    "min": 10
   },
   {
    "what": "Throw away trash",
    "pic": "album:mxde4oagpym5r|https://static.arasaac.org/pictograms/7278/7278_300.png",
    "min": 1
   },
   {
    "what": "Clean up",
    "pic": "album:mxde4m9wrspc6|https://static.arasaac.org/pictograms/8726/8726_300.png",
    "min": 2
   }
  ],
  "opts": {
   "autoNext": false,
   "names": true,
   "speak": true
  }
 },
 {
  "id": "iazt6hd",
  "name": "Lunch routine",
  "emoji": "🍽️",
  "source": "routine",
  "style": "steps",
  "steps": [
   {
    "what": "Wash hands",
    "pic": "https://static.arasaac.org/pictograms/9006/9006_300.png",
    "min": 2
   },
   {
    "what": "Line up",
    "pic": "https://static.arasaac.org/pictograms/39109/39109_300.png",
    "min": 2
   },
   {
    "what": "Lunch",
    "pic": "https://static.arasaac.org/pictograms/4609/4609_300.png",
    "min": 25
   },
   {
    "what": "Throw away trash",
    "pic": "https://static.arasaac.org/pictograms/7278/7278_300.png",
    "min": 1
   },
   {
    "what": "Clean up",
    "pic": "https://static.arasaac.org/pictograms/8726/8726_300.png",
    "min": 2
   },
   {
    "what": "Recess",
    "pic": "https://static.arasaac.org/pictograms/27339/27339_300.png",
    "min": 20
   }
  ],
  "opts": {
   "autoNext": false,
   "names": true,
   "speak": true
  }
 },
 {
  "id": "bd431cr",
  "name": "Lunch routine (mine)",
  "emoji": "🍽️",
  "source": "routine",
  "style": "steps",
  "steps": [
   {
    "what": "Wash hands",
    "pic": "album:mxckb64moucum|https://static.arasaac.org/pictograms/9006/9006_300.png",
    "min": 2
   },
   {
    "what": "Line up",
    "pic": "album:mxckba7dny3vx|https://static.arasaac.org/pictograms/39109/39109_300.png",
    "min": 2
   },
   {
    "what": "Lunch",
    "pic": "album:mxde4kb44wi0i|https://static.arasaac.org/pictograms/4609/4609_300.png",
    "min": 25
   },
   {
    "what": "Throw away trash",
    "pic": "album:mxde4oagpym5r|https://static.arasaac.org/pictograms/7278/7278_300.png",
    "min": 1
   },
   {
    "what": "Clean up",
    "pic": "album:mxde4m9wrspc6|https://static.arasaac.org/pictograms/8726/8726_300.png",
    "min": 2
   },
   {
    "what": "Recess",
    "pic": "album:mxck2ebh9fxf4|https://static.arasaac.org/pictograms/27339/27339_300.png",
    "min": 20
   }
  ],
  "opts": {
   "autoNext": false,
   "names": true,
   "speak": true
  }
 },
 {
  "id": "mwa8qd5",
  "name": "Bathroom routine",
  "emoji": "🚽",
  "source": "routine",
  "style": "steps",
  "steps": [
   {
    "what": "Bathroom",
    "pic": "https://static.arasaac.org/pictograms/5921/5921_300.png",
    "min": 3
   },
   {
    "what": "Wash hands",
    "pic": "https://static.arasaac.org/pictograms/9006/9006_300.png",
    "min": 2
   },
   {
    "what": "All done",
    "pic": "https://static.arasaac.org/pictograms/39109/39109_300.png",
    "min": 0.5
   }
  ],
  "opts": {
   "autoNext": false,
   "names": true,
   "speak": true
  }
 },
 {
  "id": "y0po2a4",
  "name": "Bathroom routine (mine)",
  "emoji": "🚽",
  "source": "routine",
  "style": "steps",
  "steps": [
   {
    "what": "Bathroom",
    "pic": "album:mxde4qytcd39m|https://static.arasaac.org/pictograms/5921/5921_300.png",
    "min": 3
   },
   {
    "what": "Wash hands",
    "pic": "album:mxckb64moucum|https://static.arasaac.org/pictograms/9006/9006_300.png",
    "min": 2
   },
   {
    "what": "All done",
    "pic": "album:mxde4k5s21mw4|https://static.arasaac.org/pictograms/39109/39109_300.png",
    "min": 0.5
   }
  ],
  "opts": {
   "autoNext": false,
   "names": true,
   "speak": true
  }
 },
 {
  "id": "1ocdmkh",
  "name": "Break routine",
  "emoji": "🧸",
  "source": "routine",
  "style": "steps",
  "steps": [
   {
    "what": "Break",
    "pic": "https://static.arasaac.org/pictograms/3369/3369_300.png",
    "min": 5
   },
   {
    "what": "All done",
    "pic": "https://static.arasaac.org/pictograms/39109/39109_300.png",
    "min": 0.5
   }
  ],
  "opts": {
   "autoNext": false,
   "names": true,
   "speak": true
  }
 },
 {
  "id": "ffuth5x",
  "name": "Break routine (mine)",
  "emoji": "🧸",
  "source": "routine",
  "style": "steps",
  "steps": [
   {
    "what": "Break",
    "pic": "album:mxde4kc3wlwod|https://static.arasaac.org/pictograms/3369/3369_300.png",
    "min": 5
   },
   {
    "what": "All done",
    "pic": "album:mxde4k5s21mw4|https://static.arasaac.org/pictograms/39109/39109_300.png",
    "min": 0.5
   }
  ],
  "opts": {
   "autoNext": false,
   "names": true,
   "speak": true
  }
 }
];
