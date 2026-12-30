# Thrive Bank

A resource bank for social-emotional learning, built on the Ohio K-2 SEL standards.

Live site: https://cap136.pages.dev/thrive/

Home (`#start`) is a map: a long header for standards, executive functioning and strategies, each with its parts as tabs. Each tab opens its own page with the same header and tabs (`#area-A`, `#group-base`, `#strategy-breath`). Parts of the brain and human needs are tags on each standard and skill; tapping one opens `#brain` or `#needs`. `#calm` lists every calm tool.

- `data.js`: starting content (standards, skills, strategies, resources, books, media)
- `calm.js`: calm tools, copied from the Emotion Regulation Strategy Library sheet on Dec 15, 2026
- `app.js`: the pages, filters, Details and tags box, and printing
- `connect.js` + `connect.css`: the Connect to ____ page (`#connect`) and its Play match activity. Play match answers stay on the visitor's device, or travel inside a link they choose to send
- `ideas.js`: edit tools on the Connect page. Send back to the Idea Log sheet, bring ideas in, add ideas and resources
- `why.js`: the back of each Connect slide (why it works, research, resources)
- `notes.js`: the Big ideas page (`#notes`), takeaways on feelings, regulation, play and connection from Caitlin's Book Notes doc and Idea Log sources, in our own words. They also show on the standard, strategy, Books, Ways to talk and Connect pages
- `editor.js` + `editor.css`: Edit page, the same page editor as Staff Training
- `manage.js`: the Manage page (`#manage`, needs the Editor PIN). Lists everything, shows or hides it for visitors, and adds, tags and groups new things. They are kept in the sheet's **Library** tab; visitors are only sent the rows where On site is TRUE
- `store.js`: where edits are kept. On GitHub that is the **Thrive Bank - Page Edits** Google Sheet (link in `SHEET` at the top)
- `apps-script/Code.gs`: the script inside that sheet

Edits made on the site win over what is in `data.js` and `calm.js`. Saving needs the Editor PIN from the sheet's Settings tab, typed once on each device. Anyone can view.
