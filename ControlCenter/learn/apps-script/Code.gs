/* How My Sites Work - Edits and Progress  (Code.gs v1, Dec 2026)
   The tutorial (cap136.github.io/ControlCenter/learn) keeps two things here, so your phone and
   computer match: your Edit page changes, and which lessons and guides you have finished.
   Tabs (made automatically the first time):
     Progress   - one row per finished lesson or guide. Only sent to a device that has the PIN
     Pages      - one row per edited page (data, don't type here)
     Pictures   - pictures added in Edit page
     Settings   - Editor PIN (needed to save from the site; anyone can view the site)
     Change Log - one line in plain words every time an edit saves (newest at the top)
     Save point ... - frozen copies of the Pages tab (on the site: More > Save points)
   Deploy: Deploy > New deployment > Web app, Execute as: Me, Who has access: Anyone. */

const PIC_FOLDER = 'How My Sites Work – Page Pictures';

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
    if (b.action === 'progress') return out_(progress_(b.done || {}));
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
const pages_ = () => tab_('Pages', ['Page', 'Edits (saved by the site, don’t type here)', 'Updated', 'More edits (when one cell is full)'], [160, 520, 160, 220]);
const pics_ = () => tab_('Pictures', ['Picture id', 'Drive file', 'Link', 'Added'], [170, 200, 360, 160]);
function settings_() {
  const sh = tab_('Settings', ['Setting', 'Value', 'Notes'], [160, 160, 520]);
  if (!sh.getRange('A2').getValue()) {
    sh.getRange('A2:C2').setValues([['Editor PIN', String(Math.floor(100000 + Math.random() * 900000)), 'Type this once on each phone or computer when you tap Edit page. Change it any time.']]);
    sh.getRange('B2').setNumberFormat('@');
  }
  return sh;
}
function pin_() { return String(settings_().getRange('B2').getValue()).trim(); }

function readAll_() {
  const pages = {}, pics = {};
  const pv = pages_().getDataRange().getValues();
  for (let i = 1; i < pv.length; i++) if (pv[i][0] && pv[i][1]) { try { pages[pv[i][0]] = JSON.parse(joined_(pv[i])); } catch (x) {} }
  const iv = pics_().getDataRange().getValues();
  for (let i = 1; i < iv.length; i++) if (iv[i][0] && iv[i][2]) pics[iv[i][0]] = iv[i][2];
  return { ok: true, pages: pages, pics: pics, at: new Date().toISOString() };
}

/* a cell holds 50,000 characters, so long edits carry on in column D and after */
const CELL = 45000;
function joined_(row) { return String(row[1]) + row.slice(3).map(String).join(''); }

function savePage_(page, data) {
  if (!page) return { ok: false, error: 'No page' };
  const sh = pages_(), v = sh.getDataRange().getValues();
  let row = 0;
  for (let i = 1; i < v.length; i++) if (String(v[i][0]) === page) { row = i + 1; break; }
  const old = row ? joined_(v[row - 1]) : '';
  if (!data) { if (row) sh.deleteRow(row); logChange_(page, old ? 'Reset this page (all edits removed)' : ''); return { ok: true }; }
  const vals = [page, data.slice(0, CELL), new Date()];
  for (let i = CELL; i < data.length; i += CELL) vals.push(data.slice(i, i + CELL));
  if (!row) row = sh.getLastRow() + 1;
  const wide = Math.max(vals.length, sh.getLastColumn());
  if (wide > sh.getMaxColumns()) sh.insertColumnsAfter(sh.getMaxColumns(), wide - sh.getMaxColumns());
  while (vals.length < wide) vals.push('');
  if (wide > 3) sh.getRange(row, 4, 1, wide - 3).setNumberFormat('@');
  sh.getRange(row, 1, 1, wide).setValues([vals]);
  logChange_(page, diff_(old, data));
  return { ok: true };
}

/* ---------- Progress ---------- */
const prog_ = () => tab_('Progress', ['Finished', 'Kind', 'Finished on', 'Id (used by the site)'], [340, 120, 170, 200]);
/* the site sends what this device has finished; it gets back everything finished on any device */
function progress_(done) {
  const sh = prog_();
  const v = sh.getDataRange().getValues(), have = {}, add = [];
  for (let i = 1; i < v.length; i++) if (v[i][3]) have[String(v[i][3])] = 1;
  Object.keys(done).slice(0, 200).forEach(id => {
    if (have[id] || !/^[fg]:[a-z-]{1,40}$/.test(id)) return;
    have[id] = 1;
    add.push([String(done[id]).replace(/^[=+@-]+/, '').slice(0, 120), id[0] === 'f' ? 'Lesson' : 'Picture guide', new Date(), id]);
  });
  if (add.length) sh.getRange(sh.getLastRow() + 1, 1, add.length, 4).setValues(add);
  return { ok: true, done: have };
}

/* ---------- Change Log + save points ---------- */
const clog_ = () => tab_('Change Log', ['When', 'Page', 'What changed'], [160, 170, 620]);
function pageName_(k) {
  if (k === '_site') return 'Top bar (every page)';
  if (k === '_names') return 'Lesson and guide names';
  if (k === 'home') return 'Start';
  const m = /^(fix|guide)\/([a-z-]+)(?:\.(\d+))?$/.exec(k);
  if (m) return (m[1] === 'fix' ? 'Lesson: ' : 'Guide: ') + m[2].replace(/-/g, ' ') + ', step ' + (Number(m[3] || 0) + 1);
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
  if (JSON.stringify(o.names || {}) !== JSON.stringify(n.names || {})) out.push('renamed: ' + Object.keys(n.names || {}).filter(k => (o.names || {})[k] !== n.names[k]).map(k => n.names[k]).join(', '));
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
  const sh = pages_(), last = sh.getLastRow(), w = Math.max(3, src.getLastColumn());
  if (last > 1) sh.getRange(2, 1, last - 1, sh.getLastColumn()).clearContent();
  if (w > sh.getMaxColumns()) sh.insertColumnsAfter(sh.getMaxColumns(), w - sh.getMaxColumns());
  const n = src.getLastRow() - 1;
  if (n > 0) sh.getRange(2, 1, n, w).setValues(src.getRange(2, 1, n, w).getValues());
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

/* Run once from the editor (Run > setup) to make the tabs and the PIN. */
function setup() {
  prog_(); pages_(); pics_(); settings_(); folder_(); clog_();
  const ss = SpreadsheetApp.getActive(), first = ss.getSheetByName('Sheet1');
  if (first && first.getLastRow() === 0) ss.deleteSheet(first);
}
