/**
 * Visuals Album – Google Drive sync (Apps Script)
 * Version 1.0 – 2026-12-07
 *
 * Keeps your Teacher Dash Visuals Album in your own Google Drive, so the same
 * pictures show on every device and in your other apps (like Calm Tools Library).
 *
 *  - Pictures are saved as image files in a private Drive folder ("Visuals Album – Pictures").
 *  - This sheet lists every picture (name, folder, tags) on the Album tab.
 *  - Only someone with your Album key can read or change the album. Keep the key private.
 *
 * Set up (about 5 minutes):
 *  1. Make a new Google Sheet called "Visuals Album". Extensions → Apps Script.
 *  2. Replace everything in Code.gs with this file. Save.
 *  3. Choose "setup" next to ▶ Run and click Run. Approve access (it's your own script).
 *  4. Deploy → New deployment → Web app. Execute as: Me. Who has access: Anyone. Deploy.
 *  5. Copy the Web app URL. Your Album key is on the Setup tab of the sheet.
 *  6. In Teacher Dash → Visuals Album → ☁️ Keep in Google Drive, paste both and tap Connect.
 */

const TAB_ALBUM = 'Album';
const TAB_FOLDERS = 'Folders';
const TAB_SETUP = 'Setup';
const PIC_FOLDER = 'Visuals Album – Pictures';
const HEAD = ['ID', 'Name', 'Folder', 'Tags', 'From', 'Added', 'Updated', 'Deleted', 'Width', 'Height', 'Key', 'Big file', 'Small file'];

/* ---------- one-time setup ---------- */

function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let a = ss.getSheetByName(TAB_ALBUM);
  if (!a) {
    a = ss.getSheets()[0];
    if (a.getLastRow() > 0 || a.getName() !== 'Sheet1') a = ss.insertSheet(TAB_ALBUM); else a.setName(TAB_ALBUM);
  }
  a.getRange(1, 1, 1, HEAD.length).setValues([HEAD]).setFontWeight('bold').setBackground('#FFF3C4');
  a.setFrozenRows(1);
  a.getRange('A:M').setNumberFormat('@');
  let f = ss.getSheetByName(TAB_FOLDERS);
  if (!f) { f = ss.insertSheet(TAB_FOLDERS); f.getRange(1, 1).setValue('Folder').setFontWeight('bold'); f.setFrozenRows(1); }
  folder_();
  const props = PropertiesService.getScriptProperties();
  let key = props.getProperty('ALBUM_KEY');
  if (!key) { key = Utilities.getUuid().replace(/-/g, '').slice(0, 20); props.setProperty('ALBUM_KEY', key); }
  let s = ss.getSheetByName(TAB_SETUP);
  if (!s) s = ss.insertSheet(TAB_SETUP);
  s.clear();
  s.getRange(1, 1, 8, 2).setValues([
    ['Visuals Album – Google Drive', ''],
    ['Album key', key],
    ['Pictures folder', folder_().getUrl()],
    ['', ''],
    ['Next', 'Deploy → New deployment → Web app. Execute as: Me. Who has access: Anyone. Then copy the Web app URL.'],
    ['Then', 'In Teacher Dash, open the Visuals Album → ☁️ Keep in Google Drive. Paste the Web app URL and the Album key, then tap Connect.'],
    ['Keep private', 'Anyone with the Web app URL AND the key can see and change your album. Don’t post the key anywhere.'],
    ['New key', 'To lock out old devices, run newKey from the Apps Script editor, then reconnect your devices.']
  ]);
  s.getRange('A1').setFontWeight('bold').setFontSize(14);
  s.getRange('A2:A8').setFontWeight('bold');
  s.getRange('B2').setBackground('#FFF3C4').setFontWeight('bold');
  s.setColumnWidth(1, 140); s.setColumnWidth(2, 620);
  s.getRange('B5:B8').setWrap(true);
  return key;
}

/** Makes a new key. Every device has to reconnect with it. */
function newKey() {
  PropertiesService.getScriptProperties().deleteProperty('ALBUM_KEY');
  return setup();
}

function folder_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('PIC_FOLDER_ID');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) { /* make a new one */ } }
  const file = DriveApp.getFileById(SpreadsheetApp.getActiveSpreadsheet().getId());
  const parents = file.getParents();
  const parent = parents.hasNext() ? parents.next() : DriveApp.getRootFolder();
  const f = parent.createFolder(PIC_FOLDER);
  props.setProperty('PIC_FOLDER_ID', f.getId());
  return f;
}

/* ---------- web app ---------- */

function doGet() {
  return ContentService.createTextOutput('Visuals Album is running. Connect it from Teacher Dash → Visuals Album → ☁️ Keep in Google Drive.');
}

function doPost(e) {
  let out;
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    out = handle(body);
  } catch (err) {
    out = { ok: false, error: String(err && err.message || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

/** Also callable from another Apps Script in the same account (no web request needed). */
function handle(body) {
  body = body || {};
  const key = PropertiesService.getScriptProperties().getProperty('ALBUM_KEY');
  if (!key) return { ok: false, error: 'Run setup in the album script first.' };
  if (String(body.key || '') !== key) return { ok: false, error: 'Wrong album key.' };
  const a = String(body.a || '');
  if (a === 'ping') return { ok: true, count: rows_().filter(function (r) { return !r.deleted; }).length };
  if (a === 'list') return { ok: true, pics: rows_().map(meta_), folders: folders_(), now: Date.now() };
  if (a === 'get') return getPic_(body.id);
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    if (a === 'put') return putPic_(body.pic || {});
    if (a === 'del') return delPic_(body.id, body.at);
    if (a === 'folders') return setFolders_(body.folders || []);
  } finally {
    lock.releaseLock();
  }
  return { ok: false, error: 'Unknown action.' };
}

/* ---------- the album list ---------- */

function sheet_() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(TAB_ALBUM);
  if (!sh) throw new Error('Run setup in the album script first.');
  return sh;
}
function rows_() {
  const sh = sheet_();
  if (sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, HEAD.length).getValues().map(function (r, i) {
    return {
      row: i + 2, id: String(r[0]), name: String(r[1]), folder: String(r[2]),
      tags: String(r[3]).split(',').map(function (t) { return t.trim(); }).filter(String),
      from: String(r[4]), added: Number(r[5]) || 0, updated: Number(r[6]) || 0, deleted: Number(r[7]) || 0,
      w: Number(r[8]) || 0, h: Number(r[9]) || 0, key: String(r[10]), big: String(r[11]), small: String(r[12])
    };
  }).filter(function (x) { return x.id; });
}
function meta_(x) {
  return { id: x.id, name: x.name, folder: x.folder, tags: x.tags, from: x.from, added: x.added,
           updated: x.updated, deleted: x.deleted, w: x.w, h: x.h, key: x.key };
}
function writeRow_(x) {
  const vals = [[x.id, x.name || '', x.folder || '', (x.tags || []).join(', '), x.from || '',
    String(x.added || ''), String(x.updated || ''), String(x.deleted || ''), String(x.w || ''), String(x.h || ''),
    x.key || '', x.big || '', x.small || '']];
  const sh = sheet_();
  const row = x.row || sh.getLastRow() + 1;
  sh.getRange(row, 1, 1, HEAD.length).setNumberFormat('@').setValues(vals);
  x.row = row;
}

function dataUrl_(fileId) {
  if (!fileId) return '';
  const b = DriveApp.getFileById(fileId).getBlob();
  return 'data:' + b.getContentType() + ';base64,' + Utilities.base64Encode(b.getBytes());
}
function saveFile_(dataUrl, name, oldId) {
  const m = String(dataUrl || '').match(/^data:(image\/[\w.+-]+);base64,(.+)$/);
  if (!m) return oldId || '';
  if (oldId) { try { DriveApp.getFileById(oldId).setTrashed(true); } catch (e) { /* already gone */ } }
  const ext = (m[1].split('/')[1] || 'png').replace('jpeg', 'jpg').replace(/\+.*/, '');
  const clean = String(name || 'picture').replace(/[\\/:*?"<>|]/g, ' ').slice(0, 60).trim() || 'picture';
  const f = folder_().createFile(Utilities.newBlob(Utilities.base64Decode(m[2]), m[1], clean + '.' + ext));
  return f.getId();
}

function getPic_(id) {
  const x = rows_().filter(function (r) { return r.id === String(id); })[0];
  if (!x || x.deleted) return { ok: false, error: 'Not found.' };
  const pic = meta_(x);
  pic.img = dataUrl_(x.big);
  pic.sm = x.small ? dataUrl_(x.small) : pic.img;
  return { ok: true, pic: pic };
}

function putPic_(p) {
  if (!p.id) return { ok: false, error: 'Missing picture id.' };
  const list = rows_();
  let x = list.filter(function (r) { return r.id === String(p.id); })[0];
  const now = Date.now();
  if (!x) {
    if (!p.img) return { ok: false, error: 'New pictures need the picture.' };
    x = { id: String(p.id) };
  } else if ((Number(p.updated) || 0) && x.updated > Number(p.updated)) {
    return { ok: true, skipped: true, updated: x.updated };   // the album already has a newer change
  }
  ['name', 'folder', 'from', 'key'].forEach(function (k) { if (p[k] != null) x[k] = String(p[k]); });
  if (p.tags) x.tags = p.tags;
  if (p.added) x.added = Number(p.added);
  if (p.w) x.w = p.w;
  if (p.h) x.h = p.h;
  if (p.img) {
    x.big = saveFile_(p.img, x.name, x.big);
    x.small = p.sm && p.sm !== p.img ? saveFile_(p.sm, (x.name || 'picture') + ' (small)', x.small) : '';
  }
  x.deleted = 0;
  x.updated = Number(p.updated) || now;
  writeRow_(x);
  return { ok: true, updated: x.updated };
}

function delPic_(id, at) {
  const x = rows_().filter(function (r) { return r.id === String(id); })[0];
  if (!x) return { ok: true };
  [x.big, x.small].forEach(function (fid) { if (fid) { try { DriveApp.getFileById(fid).setTrashed(true); } catch (e) { /* gone */ } } });
  x.big = ''; x.small = '';
  x.deleted = Number(at) || Date.now();
  x.updated = x.deleted;
  writeRow_(x);
  return { ok: true };
}

function folders_() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(TAB_FOLDERS);
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, 1).getDisplayValues().map(function (r) { return r[0].trim(); }).filter(String);
}
function setFolders_(list) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(TAB_FOLDERS);
  const clean = (list || []).map(function (f) { return String(f).trim(); }).filter(String);
  if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, 1).clearContent();
  if (clean.length) sh.getRange(2, 1, clean.length, 1).setNumberFormat('@').setValues(clean.map(function (f) { return [f]; }));
  return { ok: true };
}
