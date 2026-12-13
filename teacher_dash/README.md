# Teacher Dash

A free classroom control panel any teacher can copy and make their own. No coding needed.

**What's inside**

- **Today**: a greeting, your daily schedule (highlights what's happening now), a timer, a to-do list, a sticky note, and big buttons for the things you use most.
- **🧑‍🏫 Teacher Today**: your plan for one day: meetings, IEPs, duties and repeating reminders, staff and student changes, home notes and data to take, and who's where on the schedule (it flags blocks that need coverage when someone's out). Flip to any day, or print it for a sub.
- **📺 Class Today**: the board display for your class: date and weather (with what to wear), today's special and lunch, picture schedule with now and next, who's here (students tap in), class jobs, and something new today. Press Present for full screen.
- **Students**: a profile for each student. Type ABLLS-R area scores (%) or just pick a level for each area (Priority, Emerging, Developing, Strength). Add other test scores too.
- **Find for a student**: pick a student, type what you need ("counting", "colors", "feelings"), and Teacher Dash matches made4u worksheets at the right level, IEP goal levels, and your own tools and links.
- **My tools**: everything in the `hubs` folder (see below).
- **School links**: your everyday websites, in groups.
- **Set up**: fill in boxes to personalize everything, then download your settings file.

Student profiles, to-dos and notes are saved only in your own web browser. They are never uploaded to GitHub.

## Set up your own copy (about 10 minutes)

1. Sign in or sign up (free) at [github.com](https://github.com).
2. At the top of this page, click the green **Use this template** button, then **Create a new repository**.
3. Name it `teacher-dash`, choose **Public**, and click **Create repository**.
4. In your new repository, click **Settings**, then **Pages** (left side). Under **Branch**, choose `main` and `/ (root)`, then click **Save**.
5. Wait a minute and refresh. GitHub shows your web address, like `https://yourname.github.io/teacher-dash/`. Bookmark it.
6. Open your dash and make it yours:
   - **Settings:** your name, school, title, logo, colors, tools, links and home note lists. Click **Save**.
   - **Today:** click **Edit** on the schedule to add your day and pictures, and **⚙️ Customize** to choose the cards on your dash.
7. In Settings, under **Make your changes permanent**, either connect GitHub once (then every change publishes by itself) or download your settings file and upload it to the `settings` folder. Every device gets your changes in about a minute.

Your copy starts blank. Your own settings are saved in `settings/YOUR-GITHUB-NAME.js`, which only your site reads, so anyone who copies your dash starts fresh too. Choose what Teacher Today and Class Today show in **Settings → Teacher Today and Class Today**. Students, staff names, home notes, to-dos and sticky notes are never uploaded: they stay in your browser.

## My Home (private teacher page)

Open `your-site/home/` (for example `https://yourname.github.io/teacher-dash/home/`) and bookmark it. It is a blank home screen just for you: add your own tools in **Settings**, pick home cards (clock, to-do, sticky note), and make schedules. **Give each schedule its days (Mon–Fri, just Fridays, weekends); **Today's schedule (auto)** picks the right one each day. **Show a schedule** presents any schedule as First-Then, First-Then-Next, One at a time, Now and Next, the Whole schedule, or a Big timer, with optional timers, chimes and follow-the-clock. My Home is saved only in your browser and is never published, so nobody else sees it. It is not linked from the main dash.

## Change pictures everywhere

Tap the **🖼️** button in the bottom-left corner of any page, then tap any picture or icon (they get dashed outlines) and pick a new one: a picture symbol, emoji, your own photo or a link. It changes on every page that uses that picture: your schedules, Screens, My Home, made4u, PATHS Extended, Brain Games and the rest. **My picture swaps** lists every change so you can undo it. Swaps publish to every device in `settings/YOUR-GITHUB-NAME-pictures.js` when GitHub is connected (or download that file and upload it to the `settings` folder).

## Visuals Album in Google Drive (optional)

The Visuals Album (My tools → 📁 Visuals Album) keeps pictures in your browser. To see the same album on every device and in your own Apps Script apps, open the album and tap **☁️ Keep in Google Drive → Set it up**. You paste one script (`hubs/shared/album-cloud.gs`) into a new Google Sheet, run `setup`, deploy it as a web app, then paste its link and your album key. Pictures go into a private folder in your own Drive; the key stays on your devices and is never put on GitHub. To add another device, open the connect link shown in the album's ☁️ Settings on it once.

## The hubs folder

| Folder | What it is |
| --- | --- |
| `hubs/made4u` | Adapted K-2 worksheets printed (or played) in every learner's version at once |
| `hubs/iep-goal-bank` | Searchable, printable IEP goals and objectives with ABLLS-R levels and student scores |
| `hubs/paths-extended` | Games, worksheets and cue cards for PATHS Units 1 to 10 |
| `hubs/brain-games` | Relaxed & Regulated games for kids and staff |
| `hubs/resources` | A resource library that reads from your own Google Sheet |
| `hubs/adapt` | Adapt: bring in any worksheet, PDF or typed questions and make leveled versions to print or use on screen |
| `hubs/screens` | Screens: your class display (visual schedule, now and next, timers, First-Then, voice level, name picker, day wheel, time-left wheel, visual timeline) |
| `hubs/day` | My Day: the student view of the school day as a day wheel, a time-left wheel or a picture timeline |
| `hubs/shared/daywheel.js` | The day wheel and timeline used by the Today card, Screens and My Day. Edit the day (start, end, activities with minutes) from any of them |

**Resource library sheet:** make a Google Sheet with the columns `Name, Type, Topic, Description, Link`. Then File → Share → Publish to web → CSV → Publish, and paste the link into `resourceSheetCsv` in your settings file (or in `config.js`).

**Add your own hub:** upload a folder into `hubs`, then add a line for it under `tools` in `config.js`.

## Tips

- Use the **Back up** button in Settings to move students and notes to another computer.
- "Send to your other tools" on a student copies them into made4u and the IEP Goal Bank, because they all live on the same site.
- Use initials instead of full names if you share a computer.
