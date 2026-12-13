/* Staff Training – Page Edits  (Code.gs v3, Dec 2026)
   The Staff Training site (cap136.github.io/staff-training) loads its page edits from this sheet
   and saves them here, so your phone and computer match.
   Tabs (made automatically the first time):
     Pages    – one row per edited page: Page, Edits (data, don't type here), Updated
     Pictures – pictures added in Edit page: Picture id, Drive file, Link, Added
     Settings – Editor PIN (needed to save from the site; anyone can view the site)
     Board Data – Page Board boards and pages (private: reading needs the PIN too)
     Board Files – PDFs and pictures added in Page Board, kept private in the Drive folder
                   "Staff Training – Board Files"
     Change Log – one line in plain words every time a page edit saves (newest at the top)
     Save point – … – frozen copies of the Pages tab (make or go back to them from the site: More > Save points) 
   Deploy: Deploy > New deployment > Web app, Execute as: Me, Who has access: Anyone. */

const PIC_FOLDER = 'Staff Training – Page Pictures';

function doGet(e) {
  const act = (e && e.parameter && e.parameter.action) || 'all';
  if (act === 'all') return out_(readAll_());
  return out_({ ok: false, error: 'Unknown action' });
}

function doPost(e) {
  let b = {};
  try { b = JSON.parse(e.postData.contents); } catch (x) { return out_({ ok: false, error: 'Bad request' }); }
  if (String(b.key || '') !== pin_()) return out_({ ok: false, error: 'PIN', msg: 'That PIN doesn’t match the Editor PIN in the Settings tab.' });
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    if (b.action === 'check') return out_({ ok: true });
    if (b.action === 'savePage') return out_(savePage_(String(b.page || ''), String(b.data || '')));
    if (b.action === 'savePic') return out_(savePic_(String(b.id || ''), String(b.data || '')));
    if (b.action === 'docs') return out_(docs_());
    if (b.action === 'docSet') return out_(docSet_(String(b.path || ''), String(b.data || '')));
    if (b.action === 'fileSave') return out_(fileSave_(String(b.data || ''), String(b.name || ''), String(b.type || '')));
    if (b.action === 'fileGet') return out_(fileGet_(String(b.id || '')));
    if (b.action === 'points') return out_(points_());
    if (b.action === 'makePoint') return out_(makePoint_(String(b.name || '')));
    if (b.action === 'restorePoint') return out_(restorePoint_(String(b.tab || '')));
    return out_({ ok: false, error: 'Unknown action' });
  } finally { lock.releaseLock(); }
}

function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function tab_(name, head, widths) {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold').setBackground('#ffd60a');
    sh.setFrozenRows(1);
    (widths || []).forEach((w, i) => sh.setColumnWidth(i + 1, w));
  }
  return sh;
}
const pages_ = () => tab_('Pages', ['Page', 'Edits (saved by the site, don’t type here)', 'Updated'], [160, 520, 160]);
const pics_ = () => tab_('Pictures', ['Picture id', 'Drive file', 'Link', 'Added'], [170, 200, 360, 160]);
function settings_() {
  const sh = tab_('Settings', ['Setting', 'Value', 'Notes'], [160, 160, 520]);
  if (!sh.getRange('A2').getValue()) {
    sh.getRange('A2:C2').setValues([['Editor PIN', String(Math.floor(1000 + Math.random() * 9000)), 'Type this once on each phone or computer when you tap Edit page. Change it any time.']]);
    sh.getRange('B2').setNumberFormat('@');
  }
  return sh;
}
function pin_() { return String(settings_().getRange('B2').getValue()).trim(); }

function readAll_() {
  const pages = {}, pics = {};
  const pv = pages_().getDataRange().getValues();
  for (let i = 1; i < pv.length; i++) if (pv[i][0] && pv[i][1]) { try { pages[pv[i][0]] = JSON.parse(pv[i][1]); } catch (x) {} }
  const iv = pics_().getDataRange().getValues();
  for (let i = 1; i < iv.length; i++) if (iv[i][0] && iv[i][2]) pics[iv[i][0]] = iv[i][2];
  return { ok: true, pages: pages, pics: pics, at: new Date().toISOString() };
}

function savePage_(page, data) {
  if (!page) return { ok: false, error: 'No page' };
  const sh = pages_(), v = sh.getDataRange().getValues();
  let row = 0;
  for (let i = 1; i < v.length; i++) if (String(v[i][0]) === page) { row = i + 1; break; }
  const old = row ? String(sh.getRange(row, 2).getValue()) : '';
  if (!data) { if (row) sh.deleteRow(row); logChange_(page, old ? 'Reset this page (all edits removed)' : ''); return { ok: true }; }
  if (data.length > 49000) return { ok: false, error: 'This page has too many edits to fit in one cell.' };
  const vals = [[page, data, new Date()]];
  if (row) sh.getRange(row, 1, 1, 3).setValues(vals); else sh.appendRow(vals[0]);
  logChange_(page, diff_(old, data));
  return { ok: true };
}

/* ---------- Change Log + save points ---------- */
const clog_ = () => tab_('Change Log', ['When', 'Page', 'What changed'], [160, 170, 620]);
function pageName_(k) {
  if (k === '_site') return 'Top header / grid (every page)';
  if (k === 'home') return 'Home';
  let m = /^u(\d+)(-(.+))?$/.exec(k); if (m) return 'Unit ' + m[1] + (m[3] ? ' (' + m[3] + ')' : '');
  m = /^l(\d+)(-(.+))?$/.exec(k); if (m) return 'Lesson ' + m[1] + (m[3] ? ' (' + m[3] + ')' : '');
  return k;
}
function logChange_(page, what) {
  if (!what) return;
  const sh = clog_(); sh.insertRowAfter(1); sh.getRange(2, 1, 1, 3).setValues([[new Date(), pageName_(page), what]]);
}
const KIND_ = { pic: 'picture', text: 'text', shape: 'shape', ink: 'drawing' };
function diff_(oldS, newS) {
  let o, n; try { o = oldS ? JSON.parse(oldS) : {}; n = newS ? JSON.parse(newS) : {}; } catch (x) { return 'Edited'; }
  const oe = o.el || {}, ne = n.el || {}, out = [];
  let words = 0, del = 0, back = 0, hid = 0, look = 0, putback = 0;
  Object.keys(ne).forEach(k => { const a = oe[k] || {}, b = ne[k]; if (JSON.stringify(a) === JSON.stringify(b)) return;
    if (b.t !== a.t) words++; else if (b.del && !a.del) del++; else if (!b.del && a.del) back++; else if (b.h && !a.h) hid++; else look++; });
  Object.keys(oe).forEach(k => { if (!ne[k]) putback++; });
  const oi = {}; (o.items || []).forEach(i => oi[i.id] = i); const ni = {}; (n.items || []).forEach(i => ni[i.id] = i);
  const added = Object.keys(ni).filter(id => !oi[id]).map(id => KIND_[ni[id].k] || ni[id].k);
  const removed = Object.keys(oi).filter(id => !ni[id]).length;
  const changed = Object.keys(ni).filter(id => oi[id] && JSON.stringify(oi[id]) !== JSON.stringify(ni[id])).length;
  if (words) out.push('typed new words (' + words + ')');
  if (del) out.push('deleted ' + del + ' part' + (del > 1 ? 's' : ''));
  if (back) out.push('brought back ' + back + ' deleted part' + (back > 1 ? 's' : ''));
  if (hid) out.push('hid ' + hid + ' part' + (hid > 1 ? 's' : ''));
  if (look) out.push('moved, resized or restyled ' + look + ' part' + (look > 1 ? 's' : ''));
  if (putback) out.push('put back ' + putback + ' part' + (putback > 1 ? 's' : '') + ' how it was');
  if (added.length) out.push('added ' + added.length + ' thing' + (added.length > 1 ? 's' : '') + ' (' + added.join(', ') + ')');
  if (removed) out.push('removed ' + removed + ' added thing' + (removed > 1 ? 's' : ''));
  if (changed) out.push('moved or changed ' + changed + ' added thing' + (changed > 1 ? 's' : ''));
  if (JSON.stringify(o.ord || {}) !== JSON.stringify(n.ord || {})) out.push('changed the order of cards');
  if (JSON.stringify(o.grid || {}) !== JSON.stringify(n.grid || {})) out.push('changed the layout grid / snapping');
  return out.length ? out.join('; ') : '';
}
const PT_ = 'Save point – ';
function points_() {
  const list = SpreadsheetApp.getActive().getSheets().filter(sh => sh.getName().indexOf(PT_) === 0)
    .map(sh => ({ tab: sh.getName(), name: sh.getName().slice(PT_.length), pages: Math.max(0, sh.getLastRow() - 1) }));
  return { ok: true, points: list.reverse() };
}
function makePoint_(name) {
  const ss = SpreadsheetApp.getActive();
  const when = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'MMM d, yyyy h.mm a');
  let tab = (PT_ + (name ? name.replace(/[\[\]\*\/\\?:]/g, ' ').slice(0, 60) + ' (' + when + ')' : when)).slice(0, 99);
  while (ss.getSheetByName(tab)) tab += ' ';
  const copy = pages_().copyTo(ss).setName(tab);
  ss.setActiveSheet(copy); ss.moveActiveSheet(ss.getSheets().length);
  copy.setTabColor('#9b6bff');
  logChange_('_site', 'SAVE POINT made: ' + tab.slice(PT_.length));
  return { ok: true, tab: tab };
}
function restorePoint_(tab) {
  const ss = SpreadsheetApp.getActive(), src = ss.getSheetByName(tab);
  if (!src || tab.indexOf(PT_) !== 0) return { ok: false, error: 'That save point was not found.' };
  makePoint_('Before going back');
  const sh = pages_(), last = sh.getLastRow();
  if (last > 1) sh.getRange(2, 1, last - 1, 3).clearContent();
  const n = src.getLastRow() - 1;
  if (n > 0) sh.getRange(2, 1, n, 3).setValues(src.getRange(2, 1, n, 3).getValues());
  if (last > 1 + n) sh.deleteRows(2 + n, last - 1 - n);
  logChange_('_site', 'WENT BACK to save point: ' + tab.slice(PT_.length));
  return { ok: true };
}

function folder_() {
  const p = PropertiesService.getScriptProperties(); let id = p.getProperty('PIC_FOLDER');
  if (id) { try { return DriveApp.getFolderById(id); } catch (x) {} }
  const parent = DriveApp.getFileById(SpreadsheetApp.getActive().getId()).getParents();
  const f = (parent.hasNext() ? parent.next() : DriveApp.getRootFolder()).createFolder(PIC_FOLDER);
  p.setProperty('PIC_FOLDER', f.getId());
  return f;
}

function savePic_(id, dataUrl) {
  const m = /^data:(image\/[a-z+]+);base64,(.+)$/.exec(dataUrl);
  if (!id || !m) return { ok: false, error: 'Bad picture' };
  const sh = pics_(), v = sh.getDataRange().getValues();
  for (let i = 1; i < v.length; i++) if (String(v[i][0]) === id) return { ok: true, url: v[i][2] };
  const ext = m[1].split('/')[1].replace('jpeg', 'jpg');
  const file = folder_().createFile(Utilities.newBlob(Utilities.base64Decode(m[2]), m[1], id + '.' + ext));
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  const url = 'https://lh3.googleusercontent.com/d/' + file.getId();
  sh.appendRow([id, file.getName(), url, new Date()]);
  return { ok: true, url: url };
}

/* ---------- Page Board (private) ---------- */
const BOARD_FOLDER = 'Staff Training \u2013 Board Files';
const bdata_ = () => tab_('Board Data', ['Path', 'Data (saved by Page Board, don\u2019t type here)', 'Updated'], [220, 520, 160]);
const bfiles_ = () => tab_('Board Files', ['File id', 'Name', 'Type', 'Size (KB)', 'Added'], [260, 240, 140, 90, 160]);
function docs_() {
  const v = bdata_().getDataRange().getValues(), docs = {};
  for (let i = 1; i < v.length; i++) if (v[i][0] && v[i][1]) { try { docs[v[i][0]] = JSON.parse(v[i][1]); } catch (x) {} }
  return { ok: true, docs: docs };
}
function docSet_(path, data) {
  if (!path) return { ok: false, error: 'No path' };
  const sh = bdata_(), v = sh.getDataRange().getValues();
  let row = 0;
  for (let i = 1; i < v.length; i++) if (String(v[i][0]) === path) { row = i + 1; break; }
  if (!data) { if (row) sh.deleteRow(row); return { ok: true }; }
  if (data.length > 49000) return { ok: false, error: 'This page has too much on it to fit in one cell.' };
  const vals = [[path, data, new Date()]];
  if (row) sh.getRange(row, 1, 1, 3).setValues(vals); else sh.appendRow(vals[0]);
  return { ok: true };
}
function bfolder_() {
  const p = PropertiesService.getScriptProperties(); const id = p.getProperty('BOARD_FOLDER');
  if (id) { try { return DriveApp.getFolderById(id); } catch (x) {} }
  const parent = DriveApp.getFileById(SpreadsheetApp.getActive().getId()).getParents();
  const f = (parent.hasNext() ? parent.next() : DriveApp.getRootFolder()).createFolder(BOARD_FOLDER);
  p.setProperty('BOARD_FOLDER', f.getId());
  return f;
}
function fileSave_(dataUrl, name, type) {
  const m = /^data:([^;,]*)(?:;[^,]*)?;base64,(.+)$/.exec(dataUrl);
  if (!m) return { ok: false, error: 'Bad file' };
  const mime = m[1] || type || 'application/octet-stream';
  const ext = mime === 'application/pdf' ? '.pdf' : mime.indexOf('image/') === 0 ? '.' + mime.split('/')[1].replace('jpeg', 'jpg').replace('svg+xml', 'svg') : '';
  const bytes = Utilities.base64Decode(m[2]);
  const file = bfolder_().createFile(Utilities.newBlob(bytes, mime, (name || 'Board file ' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH.mm.ss')).replace(/\.[a-z0-9]+$/i, '') + ext));
  bfiles_().appendRow([file.getId(), file.getName(), mime, Math.round(bytes.length / 1024), new Date()]);
  return { ok: true, id: file.getId() };
}
function fileGet_(id) {
  let file; try { file = DriveApp.getFileById(id); } catch (x) { return { ok: false, error: 'File not found' }; }
  const want = bfolder_().getId(), ps = file.getParents(); let inside = false;
  while (ps.hasNext()) if (ps.next().getId() === want) inside = true;
  if (!inside) return { ok: false, error: 'Not a Page Board file' };
  const blob = file.getBlob();
  return { ok: true, type: blob.getContentType(), data: Utilities.base64Encode(blob.getBytes()) };
}

/* Run once from the editor (Run > setup) to make the tabs and the PIN. */
function setup() { pages_(); pics_(); settings_(); folder_(); bdata_(); bfiles_(); bfolder_(); clog_(); }
