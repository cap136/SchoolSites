# ETR Builder

Evaluation Team Report (ETR) site for school psychologists and ETR teams, built on Ohio's PR-06 ETR.

- **Site:** https://cap136.pages.dev/ETRBuilder/ (choose a version)
- **Version A (guided):** https://cap136.pages.dev/ETRBuilder/a/
- **Version B (team workspace):** https://cap136.pages.dev/ETRBuilder/b/

Both versions share `shared/data.js` (roles, areas, Ohio categories, statement bank) and `shared/core.js` (sections, saving, report).
Everything saves in the browser only; copies use a placeholder like [Student] for find and replace.
Needs link to the [IEP Goal Bank](https://cap136.pages.dev/IEPGoalBank/).
Edit page works on admin devices (`?admin`); `shared/publish.js` publishes page edits to `settings/site.js` with a GitHub key that includes this repository.
