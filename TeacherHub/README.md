# Teacher Hub

A shared space for teachers: posts, photos, teacher pages, **shared lesson plans** and a **drag-and-drop plan calendar**. Built from Girls Hub. Teachers join from the **Teacher Hub** button in the Lesson Planner, or straight from the site. Joining is optional.

- Site: `index.html` (GitHub Pages) and `admin.html` (admin console for owners and lead teachers)
- Data: a Google Sheet with the Apps Script in `apps-script/Code.gs`
- Settings for this copy: `config.js` (web app link, site links, default Lesson Planner link)

## Plans

- A plan can come from the Lesson Planner (**Teacher Hub → Share plans**) or be started in the hub (**New plan**, or double-tap a day on the Calendar).
- **New plans are private.** The teacher who made a plan picks who can see it: **Just me**, **Me + teachers I pick** (those teachers can change it too) or **Whole hub** (everyone can read it).
- When plans come in from the planner, Group stays in the planner. Supports, Data / Check and Notes are left out unless the teacher ticks the box, because they can be about students.
- Anyone who can read a plan can **make their own copy**, **put it on their calendar**, leave **notes from teachers**, **print** it, or send it to their planner with **Use in my planner**. That opens their Lesson Planner and adds the plan with its resources and date.
- Edit in place: tap any text to change it, and tap off to save. There are no Save buttons.

## Calendar

Each teacher has their own calendar, saved in the sheet (Sched tab), so a teacher's phone and computer match.

- **Drag a plan from the tray onto a day.** Drag a bar to move it. Drag either end to stretch it across more days or shorten it.
- **Tap a bar** for: Open, **Pause after** a day (then tap the day to pick it back up, with the days left), **Skip** a day (the rest move back a day), +1 day, −1 day, colour, Remove. Each change can be undone for a few seconds.
- **Double-tap an empty day** to start a new plan right there.
- **Tap a date** to mark **No school**. Plans on that day move back a day.
- **School days only** skips weekends. **Show teammates** shows striped bars for shared plans other teachers have on their calendars.
- On a phone: press and hold a bar or a tray plan to drag it. Swipe the page sideways to change months.
- Month, 2-week and Week views.

The dates also show up in other places: on plan cards ("On my calendar"), on the plan page (with teaching-day counts and who else is teaching it), on Home in the **My week** card ("day 2 of 3"), and in the Lesson Planner when a plan is sent there.

## Setup

1. Make a Google Sheet named **Teacher Hub**. Make an Apps Script project, paste in `apps-script/Code.gs`, and put the sheet's ID in `SHEET_ID` (or bind the script to the sheet and leave it blank). Run `setup()` once.
2. In the **Members** tab, change the Owner PIN from 1234.
3. Deploy → New deployment → Web app. Execute as: **Me**. Who has access: **Anyone**. Put the URL in `api` in `config.js`.
4. Teachers tap **Ask to join**. Approve them in the admin console under People. Roles: owner, grownup (shown as **Lead teacher**: can approve and moderate) and member.

## Updating the Apps Script

Paste the whole file over Code.gs, then Deploy → Manage deployments → edit (pencil) → Version: New version → Deploy. New tabs (Plans, PlanNotes, Sched) are added by themselves.

## Lesson Planner link

The Lesson Planner (`cap136/LessonPlanner`, `lp-bridge.js`) has a **Teacher Hub** button. It sends plans as `TeacherHub/#lp=<data>`. The hub sends plans back as `LessonPlanner/#hubplan=<data>`. Each teacher can set their own planner link at the bottom of the Plans tab. Plan data travels in the link itself and is never saved on GitHub.
