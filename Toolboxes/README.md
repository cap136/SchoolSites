# Toolboxes

Toolboxes for a job (build resilience, hard conversations...), built from templates and filled from one Reference bank.
Live at https://cap136.pages.dev/Toolboxes/

- **Toolboxes** (home page) are made on the site and saved in `data/site.js` (`bank.boxes`). They are public. Templates and the two empty starters are `TEMPLATES` and `START` in `boxes.js`.
- A toolbox holds **tools** in a list. A tool has a picture and can open a link, hold things inside, or both. **Drawers** are sub skills and are optional: a tool with `dr:""` isn't in one.
- **Pictures** are in `icons.js`, drawn for this site (no emojis). To add one, put a line in the group it belongs to. Its words decide when it gets suggested.
- **Handouts and worksheets** (`#sheets`, `#s-<id>`) are built on the site from pieces and saved in `data/site.js` (`bank.sheets`). They are bank section 14, so they can go in any toolbox. "Make adapted versions" sends pick, match and sort parts to made4u through its share link.
  Tapping words opens a bar (size, color, fill, outline, font). Each box keeps its look in `st`, a piece keeps its width in `pw`, and "Put anywhere" boxes (`tbox`, `fpic`) stay beside the piece named in `at`.
- **Reference bank** (`#bank`) is everything from the other sites, in 13 sections (`BOXES` in `boxes.js`).
- A tool put in a toolbox keeps its own copy of the name, words and link, so they can be changed there without changing the bank.

The bank isn't copied. Each section reads the bank straight from the site it belongs to when it opens, so a change there shows here.
Hubs are left out on purpose: Hiram Farm, I.S. Dash, ycarehub, LPYCare, SchoolHub, Teacher Hub, Girls Hub, Teacher Dash, Control Center.

| File | What it is |
|---|---|
| `boxes.js` | The bank sections and how each one reads its site, plus the toolbox templates |
| `sheets.js` | Handouts and worksheets: the templates, the pieces, the page builder and printing |
| `icons.js` | The picture bank for tools and toolboxes |
| `app.js`, `toolbox.css` | The pages and the toolbox look |
| `app.css` | The PATHS look, from Meaning Making Media |
| `edit.js`, `pe-editor.js`, `pe-editor.css` | Admin and the page editor, from Meaning Making Media |
| `cards.js`, `video.js` | Same-size cards with Expand, and the video popup |
| `data/site.js`, `data/pages.json` | Changes made on the site. The editor writes these |

| Bank section | Reads from |
|---|---|
| Visuals | VisualsStudio (`hubs/shared/timers.js`), aac4me, SocialStoryBuilder pictures |
| Staff trainings | staff-training (`data/banks.js`, `slides/index.js`, `data/unit*.js`) and its Page Edits sheet |
| Meaning making media | meaningmakingmedia (`data/bank.js`, `data/books.js`, `data/site.js`) |
| Feelings and calm | thrive (`data.js`, `calm.js`) and its Page Edits sheet, brain-games |
| Behavior lessons | behavior-lessons, behavior-sim, `staff-training/studio/otr.js` |
| PATHS | paths-extended (`data/unit*.js`) |
| IEP goals | IEPGoalBank (`index.html`: BUILTIN, LEVEL_GOALS) |
| Reinforcers | Reinforcers (`data.js`) |
| Lesson resources | LessonPlanner (`banks/*.json`), resources (its Google Sheet) |
| Activities and crafts | ActivityRecipes (`data/activities.json`) |
| Worksheets and adapting | made4u (`data/bank.js`), adapt_studio |
| Social stories | SocialStoryBuilder (TEMPLATES) |
| Planners and room setup | Links |

- If a list is renamed in one of those files, its section says it couldn't open. Fix the name in `boxes.js`.
- Never shown: private and licensed handouts, drafts, removed or hidden things, and anything from My Thoughts, the Board or Examples on Meaning Making Media.
- A site on hold in Control Center drops out of the bank.
- `AT` in `boxes.js` lists every site with its whole address. The school copy needs them written out.
