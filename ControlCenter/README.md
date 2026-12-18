# Control Center

One admin view for Caitlin's shared sites: https://cap136.pages.dev/ControlCenter/

- **View as visitor** (adds `?cc=visitor`): the site without your admin keys or sign-ins; nothing done in that look is saved.
- **Admin view / Edit / Moderate**: the real site in a frame (phone, tablet or computer size), with the site's own editor or admin console.
- **Status**: put a site on hold (visitors see a notice) or lock visitor editing. Saved to `status.js`.
- **Published changes**: history of each site's settings files with roll back.

Each site loads `cc.js` first in its `<head>`:
`<script src="https://cap136.pages.dev/ControlCenter/cc.js"></script>`
Admin devices (a GitHub key or `igb:admin` in this browser) always see sites that are on hold.

## learn/

"How My Sites Work", a tutorial built from real fixes in the repos: https://cap136.pages.dev/ControlCenter/learn/

- `cases.js`: the lessons, the repo list and the word list. `guides.js`: the picture guides. `demos.js`: the Broken / Fixed examples. `app.js` and `style.css`: how it runs and looks.
- To add a lesson, copy one in `cases.js`, change it, then raise the `?v=` number in `learn/index.html`.
- `editor.js` / `editor.css`: Edit page (from the ycarehub editor). `sheet.js`: link to the Apps Script web app of the "How My Sites Work – Edits and Progress" sheet, which keeps page edits and finished lessons. `apps-script/Code.gs`: the script in that sheet. Saving needs the Editor PIN from its Settings tab.

## roles/

"Roles and positions": your private chart for all sites, https://cap136.pages.dev/ControlCenter/roles/

- Data lives in the "Roles and Positions (all sites)" Google Sheet (rows with Chart = master). `api.js` holds its web app link; `apps-script/Code.gs` is the script in that sheet.
- The same sheet holds the ycarehub chart (Chart = ycarehub), shown on ycarehub's Roles tab.
- `roles.js` / `roles.css` are shared with ycarehub: change both copies together and raise the `?v=` numbers.
