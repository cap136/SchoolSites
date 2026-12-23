# Behavior Lessons

Games, Stand or Sit, printable worksheets, and cue and response cards for behavior lessons. Copied from the PATHS Extended layout, with its own lessons.

Live site: https://cap136.pages.dev/behavior-lessons/

- `index.html`: the app (games, Adapt panel, worksheets, cards, warm-ups and closings, ways to respond)
- `data/unitNN.js`: one file of lessons per unit. Starter units:
  1. Expected Behavior at School (Lessons 1 to 2)
  2. Calm Body, Calm Mind (Lessons 3 to 4)
  3. Asking for What I Need (Lessons 5 to 6)
  Add a lesson by copying a `{n:..}` block. Lesson numbers keep counting up across units. To add a unit, make `data/unit04.js` and add `<script src="data/unit04.js"></script>` after unit03 in `index.html`.
- Unit looks: each unit opens with its own look (cork board, stop lights, feelings faces, stepping stones, friendship chain, waves, notebook, gift boxes, lockers, quilt). Change a unit's look, colors or picture in `UT` in `index.html`.
- Slides, books and videos: `data/resources.js` (`DECKS`, `DECKNAME`, `SLIDE`, `RES`). Empty for now.
- Saved settings and pictures are kept separate from PATHS Extended (they use their own `bhl-` names in the browser).
- The Lesson Planner buttons are turned off for now (the planner's add-on reads PATHS lessons). `planner/behavior-lessons.json` is ready if you hook it up later: rebuild it with `node tools/build-planner-feed.js . planner/behavior-lessons.json`.

Ways to respond and warm-up ideas adapted from the OTR Mini Poster and OTR Slide Template Menu (St. Croix River Education District, CC BY-NC-SA 4.0).

## Stories and live games (Dec 23, 2026)
- `studio/` is the Story and Game Maker, and `live/` is where phones join. Only this site's settings are here (`studio/config.js`); the maker's code is shared from cap136/staff-training/studio.
- Saves to the Staff Training - Page Edits sheet in rows starting `_st-bhl:`, with the same Editor PIN.
