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
  Add a lesson by copying a `{n:..}` block. Lesson numbers keep counting up across units. To add a unit, make `data/unit04.js` and add `<script src="data/unit04.js"></script>` after unit03 in `index.html`.
- Unit looks: change a unit's look, colors or picture in `UT` in `index.html`.
- **Banks** (`banks.js`, `banks.css`): Trainings, Slideshows, Videos, Books and podcasts, Activities, Handouts, Discussion questions, Quotes, Ideas, plus any bank added on the site. Everything can have topics and be connected to anything else (connections show on both sides). Starting content: `slides/index.js` (33 slideshows brought in from Canva Dec 16, 2026), `slides/<name>.json` (each slide's words, shapes and pictures), `slides/img/`, `data/banks.js` (videos, books, quotes, topics). Changes save to the same Page Edits sheet, Pages tab: rows starting `_b:` are bank things, rows starting `s-` are slides that were changed. A slide nobody has changed is never copied to the sheet, and "Put back the original" removes its row.
  - Addresses: `#banks`, `#build` (Create a training: choose trainings, their slides fill in, tap slides on or off), `#d-good-inside` (slideshow), `#s-good-inside-p5` (one slide), `#i-...` (one thing), `#topics`, `#topic-crisis`.
- Slides, books and videos for each lesson: `data/resources.js` (`DECKS`, `DECKNAME`, `SLIDE`, `RES`). Empty for now.
- Saved settings and pictures are kept separate from your other sites (they use their own `stt-` names in the browser).
- Lesson Planner buttons are off for now. `planner/staff-training.json` is ready if you hook it up later: `node tools/build-planner-feed.js . planner/staff-training.json`

Ways to respond and warm-up ideas adapted from the OTR Mini Poster and OTR Slide Template Menu (St. Croix River Education District, CC BY-NC-SA 4.0).

## Save points
- **Save point 1 – Start (Dec 12, 2026):** branch `save-point-1` on GitHub (frozen copy of the code; do not edit it). Page edits frozen in the sheet tab "Save point – Save point 1 - Start (Dec 12, 2026 2.32 PM)". Everything after this is listed in the sheet's Change Log tab (newest at the top) and in the Code Log.
- **Before the banks (Dec 16, 2026):** branch `save-point-2` on GitHub, the code as it was before the Canva slideshows and banks were added.
- Make a new save point or go back to one on the site: Edit page > More > Save points. Going back first saves the current edits as their own save point ("Before going back").
- Code: compare any later version with `git diff save-point-1`, or browse it at https://github.com/cap136/staff-training/tree/save-point-1
