# Behavior Sim

Scenario training simulations for practicing real-life behavior interventions, like a CPR course: watch a scene or YouTube clip, choose what to do (optionally timed), get feedback, finish with a score and certificate.

Scenes are written in a Google Sheet (tab named **Scenes**, shared as "Anyone with the link can view"). Paste the Sheet link under "Use your own scenes" on the site.


## Scenario builder

Click **Build or edit a scenario** on the start page to write scenes visually: pick a setting, people and feelings, write choices with points, feedback and where each choice goes, and play-test right away. Drafts save in your browser. When a scenario is ready, use **Copy rows for Google Sheet** and paste into the Scenes tab to share it.

## Edit the picture directly

In the builder, tap anything in the scene picture to change it. Tap a person's hair, face, shirt, glasses, wheelchair or name and a menu for that part pops up (Face & feeling, Hair, Clothes & size, Extras, Name & role). Tap an object for size, layer, color, duplicate or remove. Tap the background to change the setting or add people and things. Tap the speech bubble or caption to type right on it. The menu box can be dragged by its top bar, shrunk with the minus button, or closed by tapping outside it. Changes save as you go.

## People or animals

When you start a new scenario, pick **People** or **Animals** first. Every scene starts from that cast. You can switch any time with **Characters are: People / Animals** at the top of the builder; switching back brings each character's animal back.

Animals are whole animals (body, arms, paws, feet and tail), not a person with an animal head: cat, dog, bear, bunny, fox, mouse, panda, frog, lion, pig, monkey, penguin, elephant and owl. They wear no clothes unless you pick **Shirt** (Animal or Clothes tab).

## Dialogue and voices

Each drawn scene has a **Dialogue** box. Lines play in order, one speech bubble at a time.

- Pick who says each line, or **Narrator** for words that aren't anyone's.
- Drag the dotted handle to reorder lines (or use the up and down arrow keys on it).
- Press Enter in a line to start the next one. Backspace in an empty line removes it.
- **Hear** plays one line; **Play all lines** plays the whole conversation in the preview.
- You can also tap the bubble in the picture and type. Enter starts the next line there too.

**Voices:** each character gets a voice: Kid, Grown-up, Deep, Squeaky, Calm and slow, Fast talker, or No voice. You can also pick a specific voice from the device. A voice stays with that character in every scene. If another device doesn't have the device voice you picked, it uses its own closest voice. Set voices in the Dialogue box or in the **Voice** tab when you tap a character.

When playing, lines advance on their own (tap the bubble to skip ahead, or **Replay lines**). Learners can turn **Character voices** off under the scene.

In the Google Sheet, put all of a scene's lines in the Speech cell, split with ` | `, like `Pip: Hey! Stop! | Benny: It was MY turn!`. Voice codes go in the person's look: `vo=kid`, `vo=grown`, `vo=deep`, `vo=squeaky`, `vo=calm`, `vo=fast` or `vo=none`.

## Animal characters and behavior animations

Any person in a drawn scene can be an animal (see the list above), with a fur color. Animals keep their extras, wheelchair and AAC device. In the builder, tap a person and use the **Animal** tab.

The **Action** tab makes a person act out a behavior as a looping cartoon (in that scene only):

- Aggression: hitting, kicking, pushing, throwing things, biting others, grabbing / pulling
- Self-injury (SIB): hitting own head, head banging, biting own hand, scratching / picking
- Other: dropping to the floor, running off, screaming, crying, rocking, hand flapping, covering ears, hiding face

The cartoons stay simple and non-graphic (motion lines and a small "pow" star, no injuries). Behaviors face the nearest person. If someone has reduced motion turned on, a still pose shows instead.

In tap (interactive) scenes, a move can make the person **stop** the behavior, and any move that makes them calm or happy also stops it.

In the Google Sheet, add these to the person's look, like `student:angry:Benny:animal=bear;fur=#8d5a3b;act=hit`. Action codes: hit, kick, push, throw, bite, grab, headhit, headbang, handbite, scratch, flop, run, scream, cry, rock, flap, ears, hide.

The sample **Paws off: aggression at recess** shows it in action.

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
