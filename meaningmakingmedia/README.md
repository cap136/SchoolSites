# Meaning Making Media

Scenes from shows, movies and books that start real conversations, sorted by what they teach.
Live at https://cap136.pages.dev/meaningmakingmedia/

Same look and page editor as ycarehub.

| File | What it is |
|---|---|
| `index.html`, `app.css`, `app.js` | The site |
| `data/bank.js` | The media bank (made by `tools/build.mjs`) |
| `data/books.js` | Books and sources |
| `data/site.js`, `data/pages.json` | Changes made on the site. The editor writes these. |
| `edit.js`, `pe-editor.js` | Admin and the page editor |
| `training.js`, `drop.js`, `video.js` | Trainings, My bank (the private board, `#drop`), YouTube popup |
| `my-media.html`, `my-media.js`, `data/mt-form.js`, `data/titles.js` | The page participants get, with no way into the rest of the site |
| `examples.js` | Examples: their results and trends, read from the private sheet |
| `catalog.js` | Catalog: the main page when signed in. Everything in one list, with her own status, rating, tags, notes and columns |
| `thoughts.js` | My Thoughts: her own opinions about books, shows and anything else, in her own sections. Private, saved like My bank |
| `notes.js` | My Thoughts > Book Notes: a small Google Docs. Pages, her own fonts, and bringing in Google Docs or Word files. The notes and loaded fonts are only in her private My bank sheet (src "bn", "bf", "bp"), never in this repo. Marks: sticky tabs on lines with her own key, and a Marks list that finds them (saved with the page and in her private settings) |
| `saved.js` | My Thoughts > Saved posts: her screenshots with pictures, tags and notes. Crop, rename, note and hide right on the page (kept in her private My bank sheet, src "sv"). Read from her private Screenshot Reference Library sheet. None of it is in this repo |
| `cards.js` | Keeps cards and folders the same size, with Expand and New tab |
| `timeline.js`, `data/timelines/` | Timelines, and the ones that have been shared |
| `story.js`, `story.css`, `data/stories/` | Storybooks: timelines you page through, with pictures, songs and links. Private (rows with src "bp" and a kind) until shared, which puts a copy with its pictures in `data/stories/` |
| `figures.js` | Stick figures (body, pose, face, hair, clothes) and the simple drawings for Storybooks. Pen and saved characters are in `story.js` |
| `tools/*.txt` | The starting examples as plain text. Lines with `{check}` haven't been confirmed. |

To add an example, use Edit page on the site. To change the starting list, edit `tools/` and run `node tools/build.mjs`.
Changes made on the site are kept on top of the starting list.
