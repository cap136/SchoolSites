# Staff Training

Practice games, Stand or Sit, printable handouts, and cue and response cards for staff training. Same layout as PATHS Extended and Behavior Lessons, with its own lessons.

Live site: https://cap136.pages.dev/staff-training/

- `index.html`: the app (games, Adapt panel, worksheets, cards, warm-ups and closings, ways to respond)
- `editor.js` + `editor.css`: Edit page mode. Tap **Edit page** in the top bar, then tap anything to pick it, tap again to type new words, drag to move (drop a card on another card to swap them), corner dots resize, the handle underneath turns. The bottom bar adds picture frames (slide, zoom and crop the picture inside the frame), text and shapes, with Undo/Redo. A floating edit box has colors (any color), sizes, fonts, frame shapes and borders, see-through, hide and put back. Edits save as you go to the **Staff Training – Page Edits** Google Sheet (tabs: Pages, Pictures, Settings) through its Apps Script web app (`apps-script/Code.gs`; link in `API` at the top of `editor.js`), so every phone and computer matches. Pictures go to the Drive folder Staff Training – Page Pictures. Saving needs the Editor PIN from the sheet's Settings tab, typed once per device; anyone can view. More > Save a copy / Load a copy makes a backup file. **Tools box** (pops up in Edit page, drag it or shrink it): Pick and move, Pick several (then Group, Lock, Line up, Duplicate, Copy to paste on another page), Cut & move (lifts any part of the page out as a picture; uses html2canvas from cdnjs), Text, Sticky note, Pen, Marker, Box, Cover up (redact, any color), Shape (drag to draw), Eraser, Picture, Frame.
- `board.html`: **Page Board** (button in the top bar). Drop in PDFs or pictures, drag pages into order, split, combine, rotate, copy, put pics on one page, and write on pages: Cut & move (lift any part of a page out as its own piece), text, sticky notes, pen, marker, boxes, shapes (circle, triangle, diamond, star, heart, line, arrows) with fills, redact (any color), eraser, pictures that slide and zoom inside their frame, select several, group, lock, line up, copy and paste between pages. Downloads one PDF, separate PDFs or pictures. Boards save to the Page Edits sheet (Board Data tab) and files to the private Drive folder Staff Training – Board Files; it needs the Editor PIN to open (boards are private).
- `data/unitNN.js`: one file of lessons per unit. Starter units:
  1. Behavior Basics: observable behavior, the ABCs (Lessons 1 to 2)
  2. Why Behavior Happens: the four functions, reinforcement (Lessons 3 to 4)
  3. Staying Calm in Hard Moments: de-escalation, following the plan (Lessons 5 to 6)
  4. Collaborative & Proactive Solutions: problems not behavior, writing unsolved problems, Plan B (Lessons 7 to 9, added Dec 17, 2026)
  5. FBAs and Behavior Plans: define and measure, find the function, from FBA to plan (Lessons 10 to 12, added Dec 17, 2026)
  6. CHAMPS Classroom Management: level of support and the plan, teaching CHAMPS expectations, encouraging and correcting (Lessons 13 to 15, added Dec 17, 2026)
  7. Tough Kid Tools: requests that work, motivation tools, levels/home notes/self-monitoring (Lessons 16 to 18, added Dec 17, 2026)
  Add a lesson by copying a `{n:..}` block. Lesson numbers keep counting up across units. To add a unit, make `data/unit04.js` and add `<script src="data/unit04.js"></script>` after unit03 in `index.html`.
- Unit looks: change a unit's look, colors or picture in `UT` in `index.html`.
- **Pictures on every page** (`pics.js`, `pics.css`, Dec 17, 2026): Picture on the bottom bar opens one Add a picture box on every page, including the survey and quiz screens: My pictures (everything added before, kept in the `_pics` row of the Pages tab), Device or link (also paste or drag a picture onto the page; Drive and Dropbox share links work), Elements (Iconify), Pictograms (ARASAAC), Photos (Openverse) and From my slides (`slides/pics.json`). Pictures that need a credit add it at the bottom of the page. Any part of a page can hold a picture (pick it, then the picture button). Every bank, topic, slideshow, book, video or other thing in a bank can have a cover picture.
- **Picture tools**: Edit photo (crop shapes, turn, flip, brightness, contrast, warmth, color, remove background, sticker), Trace a cut-out, polaroid with caption, taped, wide border, sticker edge, shadows, flip. The background remover downloads from jsdelivr the first time it's used on a device.
- **More editor tools**: washi tape, gradient and outline-only words, two-color glow, color codes and kept colors, links to any page on the site, group a card's drawing with its box, More > Page background (color, paper, picture; one page or every page) and More > Site design (colors, fonts, corners, outlines, shadows).
- The survey and quiz screens (`getknow/`, `quiz/`) load the same `editor.js`; `PE_KEY()` in each `play.js` names the screen. The edit button shows there only on devices where the Editor PIN was typed.
- **Banks** (`banks.js`, `banks.css`): Trainings, Slideshows, Videos, Books and podcasts, Activities, Handouts, Discussion questions, Quotes, Ideas, plus any bank added on the site. Everything can have topics and be connected to anything else (connections show on both sides). Starting content: `slides/index.js` (33 slideshows brought in from Canva Dec 16, 2026), `slides/<name>.json` (each slide's words, shapes and pictures), `slides/img/`, `data/banks.js` (videos, books, quotes, topics). Changes save to the same Page Edits sheet, Pages tab: rows starting `_b:` are bank things, rows starting `s-` are slides that were changed. A slide nobody has changed is never copied to the sheet, and "Put back the original" removes its row.
  - Addresses: `#banks`, `#build` (Create a training: choose trainings, their slides fill in, tap slides on or off), `#d-good-inside` (slideshow), `#s-good-inside-p5` (one slide), `#i-...` (one thing), `#topics`, `#topic-crisis`.
- Slides, books and videos for each lesson: `data/resources.js` (`DECKS`, `DECKNAME`, `SLIDE`, `RES`). Empty for now.
- Saved settings and pictures are kept separate from your other sites (they use their own `stt-` names in the browser).
- Lesson Planner buttons are off for now. `planner/staff-training.json` is ready if you hook it up later: `node tools/build-planner-feed.js . planner/staff-training.json`

Ways to respond and warm-up ideas adapted from the OTR Mini Poster and OTR Slide Template Menu (St. Croix River Education District, CC BY-NC-SA 4.0).

## CPS and Plan B (Dec 17, 2026)
- Unit 4 (`data/unit04.js`) and the slideshow **Collaborative & Proactive Solutions** (`slides/cps-plan-b.json`, 17 slides, editable like the others).
- The Lives in the Balance paperwork is in `files/cps/` and in the Handouts bank under the topic **CPS and Plan B**: CPS Overview, ASUP 2024, ALSUP 2020, ASUP Meeting Checklist, Plan B Meeting Checklist, Plan B Cheat Sheet, Plan B Builds Skills, Problem Solving Plan, and the sample CPS-flavored IEP.
- **Fill-in forms** at `cps/` (https://cap136.pages.dev/staff-training/cps/): ASUP (skills checklist, school or home prompts, wording check on each unsolved problem), Problem Solving Plan (offers the problems from that child's ASUP), Plan B Meeting Checklist and ASUP Meeting Checklist (1 to 5 with comments and an average). Filled-in forms stay on the device only (they hold student information), with Print, Make a copy, and Download / Load a copy.
- Bank links can now point at the site's own `files/` and `cps/` pages.

## FBAs and behavior plans (Dec 17, 2026)
- Unit 5 (`data/unit05.js`) and the slideshow **FBAs and Behavior Plans** (`slides/fba-bip.json`, 14 slides).
- Shareable paperwork in `files/fba/` and the Handouts bank under **FBAs and assessments**: FBA Summary Report (O'Neill model), FBA Prevent-Teach-Reinforce template (Word), FACTS teacher interview, FAST, Frustration Pattern Finder, 57 Questions (TEACCH), MSWOR.
- The behavior plan, cheat sheet and self check-out sheet she sent named real students and staff, so they are NOT in the repo. Blank versions were rebuilt as fill-in forms instead.
- **Fill-in forms** at `fba/`: FACTS interview, FAST (scores itself), FBA summary, FBA (Prevent-Teach-Reinforce) with a hypothesis builder, Behavior Observation (10-second timer, target and peer codes, teacher interaction counts, totals and percentages), MSWOR (totals and top 3), Frustration Pattern Finder, Behavior Plan, Cheat Sheet, Self Check-out (questions can be changed; shows which blocks were earned). Same saving as the CPS forms: this device only, with Print, Make a copy, Download / Load a copy.

## CHAMPS and private (licensed) handouts (Dec 17, 2026)
- Unit 6 (`data/unit06.js`) and the slideshow **CHAMPS Classroom Management** (`slides/champs.json`, 12 slides), written in our own words.
- Two more fill-in forms on the forms page (`fba/`, now called Behavior and Classroom Forms): Classroom Management Plan (all 11 items) and CHAMPS Expectations for one activity.
- **Licensed files are never put in this public repo.** The Ancora reproducibles (CHAMPS 1.1, 1.1W, 1.2, 1.3, 1.3P and the Rhode and Jenson Behavior Observation Form) live in the private Drive folder "Staff Training – Private Handouts (licensed, do not post)". Their bank items have `"priv":1`: they only show on devices where the Editor PIN was typed, and the links open in Drive, so only people that folder is shared with can open them. To let a staff member use them, share the Drive folder (or a file) with them as Viewer.
- `banks.js`: `ok()` hides `priv` items unless `mine()`.

## Tough Kid tools (Dec 17, 2026)
- Unit 7 (`data/unit07.js`) and the slideshow **Tough Kid Tools** (`slides/tough-kid.json`, 12 slides), based on ideas from The Tough Kid Book (Rhode and Jenson), in our own words.
- 37 licensed Tough Kid forms (print and fillable) are in the private Drive folder "Tough Kid (Rhode and Jenson) forms" inside "Staff Training – Private Handouts". Each has a `priv` bank item under the topic **Tough Kid tools**, plus one item for the whole folder.
- Our own versions on the forms page (`fba/`): Compliance Probe (percentage), ABC Assessment, Classroom Rules (with a checklist), Behavior Contract, Weekly Self-Monitoring (points), Social Skills Lesson, Classroom Setup Check, and print tools: Punch Cards, Tootling Cards, 100 Club board (counts full rows/columns) and tickets, Cover Copy Compare worksheet and mastered list, Daily Point Card and Home Note (level colors). Print on those prints just the cards or worksheet.

## Stories and live games (Dec 23, 2026)
- `studio/`: **Story and Game Maker**. A story is one scrolling page of blocks; a live game is the same blocks shown one at a time. Blocks: text, picture, video, audio, embed, PDF pages, pick the answer, true or false, type the answer, put in order, slide to a number, poll, open question, talk it over.
- Addresses: `studio/#edit/<id>`, `#read/<id>` (story), `#open/<id>` (game front page), `#solo/<id>` (practice), `#host/<id>` (big screen). `L1` to `L18` are games made by themselves from each lesson in `data/unitNN.js`.
- Hosting: On their phones, Teams on one screen, or Just show it. Phones join at `live/` with a 5-number code. Rooms last up to 6 hours, up to 80 people.
- Saved in the Page Edits sheet, Pages tab, rows starting `_st:` (one per story or game). "On the site" ones also get a card in the Activities and games bank (`_b:st-<id>`). Phone game scores go to the Game Results and Game Questions tabs.
- **Party rounds** (Jackbox-style, our own names and content; `party.js`): Fool the room, Best answer, Odd one out, Read the room, Draw it. Each has several steps (write, vote, reveal) and needs phones. They mix with any other block in a live game. Six finished ones (`P1` to `P6`) are in Ready to play.
- `studio/#try/<id>`: play any game with five pretend players and your own phone beside the big screen. Nothing is saved or sent, and the sheet isn't needed.
- Phones need `apps-script/Code.gs` v5 or newer deployed; Draw it needs v6. Teams, Just show it, practice, try-outs and stories work without it.
- Files: `config.js` (settings), `data.js` (saving, block types, themes), `maker.js` (home and maker), `play.js` (read, practice, host), `party.js` (party rounds, drawing pad, pretend players), `studio.css`, `../live/join.js` (phones).
- Tap to type: anything made with `ST.W(doc, block, field)` can be typed on right in the list and the reading page on a device with the PIN. The **Edit page** button on those pages is the normal page editor (`editor.js`), for headers, colors and pictures. It stays off inside the maker.
- `ST.rows(blocks)` decides what sits side by side: a scene goes beside the concept after it. Pages fill the whole screen; don't add a narrow center column.
- The training list sits under one header that opens and closes (`fold()` in `maker.js`; name = `setName` in `config.js`, or tap it on the page).
- `baseline/`: **Baseline Data**. `?t=<training id>&w=before|after|later` is what staff open (consent, username, questions). Without `?t`, the Editor PIN opens results. `studio/share.js` holds the consent step, also used by practice quizzes, `live/` and `quiz/`. Rows go to the Baseline Data and Baseline Answers tabs, only after a yes. Reading needs the PIN. Real names are never asked for on a check; the who's-who sheet is print only.
- Live games save names and scores only for people who ticked yes when they joined (Code.gs v7). Question totals are always saved, without names.
- **Shared with other sites:** PATHS Extended and Behavior Lessons load the maker from this folder and keep only their own `studio/config.js` (and, for PATHS, `studio/training.js`). Changing a file here changes it on all three, so raise the `?v=` numbers on those sites too. Copy one of those folders to add another site.
- Media scene and Name the concept blocks: a scene can be picked from the Meaning Making Media bank; a concept can link to one of the site's lessons. Stories have a Present button for the big screen.

## Morning to Night (Dec 23, 2026)
- `day/`: a TV-style pixel game with arrows and two buttons. One day from alarm to lights out, with consequences later in the day and a "Why it happened" for each. Three endings, and you can go back to any moment.
- `day/#teacher` and `day/#student` open one version by itself. The student page has no links to the staff site. Nothing leaves the device; it only remembers the character and endings found.
- A choice can need energy, calm or connection (`need`). Without enough it turns grey, and picking it opens "Not enough": a quick fix (helps now, wears off) or a long-term plan (tomorrow starts with +1). Those are in `fixes.js`.
- **Edit page**: `day/edit.html` (the Edit button in the game, Editor PIN). Words, choices, meters, people, places, fixes and endings, all in place. Saves to the Page Edits sheet, Pages tab, rows `_stday:teacher` and `_stday:student` (one whole day each, 49,000 letters at most). Once a day is saved there, it is used instead of `stories.js` and `fixes.js`, so later changes to those two files won't show until "Go back to the original day". `store.js` does the loading and saving. No script update was needed.
- `more.js`: the starting "Try this in real life" tips and "Learn more" resources (teacher day has sources; the student day has tips only). They show after a choice and as "Ideas to try from today" at bedtime.
- `stories.js` has every starting word and choice, `art.js` draws the rooms, things and people, `day.js` runs it.

## Save points
- **Save point 1 – Start (Dec 12, 2026):** branch `save-point-1` on GitHub (frozen copy of the code; do not edit it). Page edits frozen in the sheet tab "Save point – Save point 1 - Start (Dec 12, 2026 2.32 PM)". Everything after this is listed in the sheet's Change Log tab (newest at the top) and in the Code Log.
- **Before the banks (Dec 16, 2026):** branch `save-point-2` on GitHub, the code as it was before the Canva slideshows and banks were added.
- Make a new save point or go back to one on the site: Edit page > More > Save points. Going back first saves the current edits as their own save point ("Before going back").
- Code: compare any later version with `git diff save-point-1`, or browse it at https://github.com/cap136/staff-training/tree/save-point-1
