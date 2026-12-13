/**
 * Teacher Dash – Pictures from a Google Drive folder (Apps Script)
 * Version 1.0 – 2026-12-07
 *
 * Lets every picture picker on Teacher Dash (schedules, Visuals Studio,
 * Class Today, Screens…) show the pictures in Google Drive folders you link.
 *
 * Safe by design: it only lists a folder that is already shared as
 * "Anyone with the link". Private folders are never listed.
 *
 * Set up (about 3 minutes, one time):
 *  1. Go to script.new (a new Apps Script project). Name it "Teacher Dash Drive Pictures".
 *  2. Replace everything in Code.gs with this file. Save.
 *  3. Deploy → New deployment → ⚙️ Web app. Execute as: Me. Who has access: Anyone. Deploy.
 *     Approve access when it asks (it's your own script).
 *  4. Copy the Web app URL (ends in /exec).
 *  5. In Teacher Dash, tap any picture box → 🗂️ Drive folder → paste the URL → Save.
 *  6. In Google Drive, share your picture folder as "Anyone with the link" (Viewer),
 *     copy its link, and paste it in 🗂️ Drive folder → Add folder.
 */

function doGet(e) {
  var out;
  try {
    var id = String((e && e.parameter && e.parameter.folder) || '').trim();
    out = id ? listFolder_(id) : { ok: true, hello: 'Teacher Dash Drive Pictures is running.' };
  } catch (err) {
    out = { ok: false, error: String(err && err.message || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function listFolder_(id) {
  if (!/^[\w-]{10,}$/.test(id)) return { ok: false, error: 'That does not look like a Drive folder link.' };
  var cache = CacheService.getScriptCache();
  var hit = cache.get('f:' + id);
  if (hit) return JSON.parse(hit);
  var folder;
  try { folder = DriveApp.getFolderById(id); } catch (e) { return { ok: false, error: 'Could not open that folder. Check the link.' }; }
  var acc = folder.getSharingAccess();
  if (acc !== DriveApp.Access.ANYONE_WITH_LINK && acc !== DriveApp.Access.ANYONE) {
    return { ok: false, error: 'Share the folder as "Anyone with the link" first (Share → General access).' };
  }
  var pics = [], subs = [];
  var it = folder.getFiles();
  while (it.hasNext() && pics.length < 600) {
    var f = it.next();
    if (/^image\//.test(f.getMimeType())) pics.push({ id: f.getId(), name: f.getName().replace(/\.[a-z0-9]+$/i, '') });
  }
  var fi = folder.getFolders();
  while (fi.hasNext() && subs.length < 60) { var s = fi.next(); subs.push({ id: s.getId(), name: s.getName() }); }
  pics.sort(function (a, b) { return a.name.localeCompare(b.name); });
  subs.sort(function (a, b) { return a.name.localeCompare(b.name); });
  var out = { ok: true, name: folder.getName(), pics: pics, folders: subs };
  try { cache.put('f:' + id, JSON.stringify(out), 300); } catch (e) { /* too big to cache */ }
  return out;
}
