# Behavior Sim

Scenario training simulations for practicing real-life behavior interventions, like a CPR course: watch a scene or YouTube clip, choose what to do (optionally timed), get feedback, finish with a score and certificate.

Scenes are written in a Google Sheet (tab named **Scenes**, shared as "Anyone with the link can view"). Paste the Sheet link under "Use your own scenes" on the site.


## Scenario builder

Click **Build or edit a scenario** on the start page to write scenes visually: pick a setting, people and feelings, write choices with points, feedback and where each choice goes, and play-test right away. Drafts save in your browser. When a scenario is ready, use **Copy rows for Google Sheet** and paste into the Scenes tab to share it.

## Edit the picture directly

In the builder, tap anything in the scene picture to change it. Tap a person's hair, face, shirt, glasses, wheelchair or name and a menu for that part pops up (Face & feeling, Hair, Clothes & size, Extras, Name & role). Tap an object for size, layer, color, duplicate or remove. Tap the background to change the setting or add people and things. Tap the speech bubble or caption to type right on it. The menu box can be dragged by its top bar, shrunk with the minus button, or closed by tapping outside it. Changes save as you go.

## Sitcom mode

Sitcom mode (on by default, toggle on the start page or during a scenario) plays each scenario like a TV episode:

- **Title card** with season and episode number, plus "Previously on Behavior Sim" from your last try.
- **Gags on weaker choices**: a "Meanwhile…" cutaway, a worst-case daydream, or a freeze-frame with a record scratch. Then the real feedback.
- **Funny feedback that still teaches**: a quip, then the explanation, sometimes as "Notes from the Network", a narrator line or a cast cameo.
- **Rewind: three minutes earlier**: shows what set the moment off (antecedent teaching).
- **Recurring cast**: Deb the para who laminates everything, Mr. Hollis the sports-metaphor principal (shows up when time runs out), Kyle the substitute, and Mr. Ortiz the wise custodian.
- **Running gags**: Sir Reginald Fins the class fish reacts to your choices, a "Days since last surprise fire drill" sign resets, and every drawn scene hides an Easter egg.
- **End of episode**: episode rating, a word from Mr. Ortiz, roll credits, a blooper reel (Take 1 / Take 2), and bonus outtakes for finding every Easter egg.
- **Sounds** are made in the browser. The laugh track and applause are off by default.

House rule: the jokes are about the adults, the building and the chaos, never the student.

In the builder, each scenario has an **Episode title**, each scene has an optional **Rewind** line and **Cameo**, each choice (and each tap move) can pick a **Sitcom gag** with its own text, and the recurring cast can be added to a scene with one tap. In the Google Sheet these are the columns `episode`, `rewind`, `cameo` (like `para|I laminated it twice.`) and `a_gag` to `d_gag` (like `cutaway|In the copy room…`; types are auto, cutaway, daydream, freeze, none).
