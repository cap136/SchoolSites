/* Thrive Bank - Page Edits  (Code.gs v3, Dec 2026)
   The Thrive Bank site (cap136.github.io/thrive) loads its edits from this sheet and saves them
   here, so your phone and computer match.
   Tabs (made automatically the first time):
     Pages      - one row per edited page (data, don't type here). "_site" holds the header plus
                  every change to cards, names, tags and links
     Pictures   - pictures added in Edit page
     Library    - everything on the site's Manage page. "On site" TRUE = visitors can see it.
                  The rest stays private: it's only sent to someone with the PIN
     Settings   - Editor PIN (needed to save from the site; anyone can view the site)
     (The Connect page also sends ideas to, and reads them from, the separate Idea Log sheet. PIN needed.)
     Change Log - one line in plain words every time an edit saves (newest at the top)
     Save point ... - frozen copies of the Pages tab (on the site: More > Save points)
   Deploy: Deploy > New deployment > Web app, Execute as: Me, Who has access: Anyone. */

const PIC_FOLDER = 'Thrive Bank – Page Pictures';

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
    if (b.action === 'lib') return out_({ ok: true, items: libRead_(false) });
    if (b.action === 'libSave') return out_(libSave_(b.items || [], b.del || []));
    if (b.action === 'ideaList') return out_(ideaList_());
    if (b.action === 'ideaSave') return out_(ideaSave_(b.idea || {}));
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
  return { ok: true, pages: pages, pics: pics, lib: libRead_(true), at: new Date().toISOString() };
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

/* ---------- Library (the Manage page) ---------- */
const LIBF_ = ['id', 'on', 'title', 'type', 'url', 'note', 'kind', 'std', 'strat', 'ef', 'aud', 'grp', 'src', 'cost', 'mine', 'guess', 'pick', 'at'];
const LIBH_ = ['ID', 'On site', 'Name', 'Type', 'Link', 'Short description', 'Show with', 'Standards', 'Strategies', 'EF skills', 'Who it is for', 'My group', 'Where it is', 'Cost', 'My file', 'Likely area', 'Top pick', 'Added'];
const LIST_ = { std: 1, strat: 1, ef: 1, aud: 1 }, BOOL_ = { on: 1, pick: 1 };
const lib_ = () => tab_('Library', LIBH_, [120, 70, 320, 100, 200, 320]);
function yes_(v) { return v === true || String(v).toUpperCase() === 'TRUE'; }
function libRead_(publicOnly) {
  const v = lib_().getDataRange().getValues(), out = [];
  for (let i = 1; i < v.length; i++) {
    if (!v[i][0] || !v[i][2] || (publicOnly && !yes_(v[i][1]))) continue;
    const r = {};
    LIBF_.forEach((f, j) => { const x = v[i][j]; r[f] = BOOL_[f] ? yes_(x) : LIST_[f] ? String(x || '').split(',').map(s => s.trim()).filter(String) : x instanceof Date ? x.toISOString() : String(x == null ? '' : x).trim(); });
    if (publicOnly) { delete r.mine; delete r.guess; delete r.pick; delete r.at; if (/dropbox\.com\/(preview|home)\//i.test(r.url)) r.url = ''; }
    out.push(r);
  }
  return out;
}
/* a name that starts like a formula gets a space in front so it stays text */
function cell_(f, x) { return BOOL_[f] ? !!x : LIST_[f] ? (x || []).join(', ') : String(x == null ? '' : x); }
const row_ = r => LIBF_.map((f, j) => typeof r[j] === 'string' && /^[=+]/.test(r[j]) ? ' ' + r[j] : r[j]);
function libSave_(items, del) {
  const sh = lib_(), v = sh.getDataRange().getValues(), at = {}, log = { shown: [], hidden: [], added: [], changed: [] };
  for (let i = 1; i < v.length; i++) if (v[i][0]) at[String(v[i][0])] = i;
  const touched = {}, fresh = [];
  items.forEach(p => {
    const id = String(p.id || ''); if (!id) return;
    let i = at[id], isNew = i === undefined;
    if (isNew) { if (!p.title) return; i = v.length; v.push(LIBF_.map(() => '')); v[i][0] = id; v[i][1] = false; v[i][16] = false; at[id] = i; fresh.push(i); }
    const was = yes_(v[i][1]);
    LIBF_.forEach((f, j) => { if (j && f in p) v[i][j] = cell_(f, p[f]); });
    if (!isNew) touched[i] = 1;
    const now = yes_(v[i][1]), nm = String(p.title || v[i][2]);
    (isNew ? log.added : now && !was ? log.shown : !now && was ? log.hidden : log.changed).push(nm);
  });
  const w = LIBF_.length, rows = Object.keys(touched).map(Number).filter(i => fresh.indexOf(i) < 0).sort((a, b) => a - b);
  for (let a = 0; a < rows.length;) { let b = a; while (b + 1 < rows.length && rows[b + 1] === rows[b] + 1) b++; sh.getRange(rows[a] + 1, 1, b - a + 1, w).setValues(rows.slice(a, b + 1).map(i => row_(v[i]))); a = b + 1; }
  if (fresh.length) { const need = fresh[fresh.length - 1] + 1; if (need > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), need - sh.getMaxRows() + 50); sh.getRange(fresh[0] + 1, 1, fresh.length, w).setValues(fresh.map(i => row_(v[i]))); }
  const gone = del.map(String).filter(id => at[id] !== undefined).map(id => at[id]).sort((a, b) => b - a);
  const names = gone.map(i => String(v[i][2])); gone.forEach(i => sh.deleteRow(i + 1));
  const L = (t, a) => a.length ? t + ' ' + (a.length > 6 ? a.length + ' things' : a.map(n => '"' + n + '"').join(', ')) : '';
  logChange_('manage', [L('Added', log.added), L('Showed on the site:', log.shown), L('Hid from the site:', log.hidden), L('Changed', log.changed), L('Deleted', names)].filter(String).join('; '));
  return { ok: true };
}

/* ---------- Idea Log (Send back / Bring in on the Connect page) ----------
   Uses the Idea Log tab as it is: A = ID (already filled in), B to J = what she types, K to O = formulas, never touched.
   One column is added at the end, "Thrive Bank spot", so an idea knows where on the page it belongs. */
const IDEA_BOOK_ = '1mmTXocsZHYNe5RL89y8BIWXfagrg8dyvKlARS0s47DE', IDEA_SPOT_ = 'Thrive Bank spot';
function ideaTab_() {
  const ss = SpreadsheetApp.openById(IDEA_BOOK_), sh = ss.getSheetByName('Idea Log');
  if (!sh) throw new Error('The Idea Log tab was not found.');
  const head = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
  let spot = head.indexOf(IDEA_SPOT_) + 1;
  if (!spot) {
    spot = head.length + 1;
    if (spot > sh.getMaxColumns()) sh.insertColumnAfter(sh.getMaxColumns());
    sh.getRange(1, 1).copyFormatToRange(sh, spot, spot, 1, 1);
    sh.getRange(1, spot).setValue(IDEA_SPOT_); sh.setColumnWidth(spot, 300);
  }
  return { ss: ss, sh: sh, spot: spot, v: sh.getDataRange().getValues() };
}
function ideaList_() {
  const t = ideaTab_(), s = x => String(x == null ? '' : x).trim(), out = [];
  for (let i = 1; i < t.v.length; i++) {
    const r = t.v[i]; if (!s(r[0]) || !s(r[2]) || s(r[3]) === 'Quote') continue;
    out.push({ id: s(r[0]), title: s(r[2]), type: s(r[3]), notes: s(r[4]), tags: s(r[5]), projects: s(r[6]), source: s(r[8]), status: s(r[9]), spot: s(r[t.spot - 1]) });
  }
  return { ok: true, items: out.reverse() };
}
function ideaStatus_(ss, word) {   /* her own wording from the Lists tab */
  const l = ss.getSheetByName('Lists'); if (!l) return word;
  const hit = l.getRange('B2:B20').getValues().map(r => String(r[0])).filter(x => x.indexOf(word) >= 0)[0];
  return hit || word;
}
function ideaSave_(p) {
  const t = ideaTab_(), v = t.v, txt = (x, n) => { x = String(x == null ? '' : x).slice(0, n || 5000); return /^[=+]/.test(x) ? ' ' + x : x; };
  let row = 0;
  if (p.id) { for (let i = 1; i < v.length; i++) if (String(v[i][0]).trim() === String(p.id)) { row = i + 1; break; } if (row && !String(v[row - 1][2]).trim()) row = 0; }
  if (!row && p.ref) for (let i = 1; i < v.length; i++) if (String(v[i][2]).trim() && String(v[i][t.spot - 1]).slice(-(String(p.ref).length + 2)) === '[' + p.ref + ']') { row = i + 1; break; }
  const status = ideaStatus_(t.ss, String(p.status || 'Simple'));
  if (row) {                       /* already in the log: move it, and keep her own notes and tags */
    if (p.title) t.sh.getRange(row, 3).setValue(txt(p.title, 500));
    if (p.own && p.notes && /^(Why it works|Resource): /.test(String(v[row - 1][4]) || 'Why it works: ')) t.sh.getRange(row, 5).setValue(txt(p.notes));
    t.sh.getRange(row, 10).setValue(status);
    t.sh.getRange(row, t.spot).setValue(txt(p.spot, 500));
  } else {
    if (!p.title) return { ok: false, error: 'That idea is no longer in the Idea Log.' };
    for (let i = 1; i < v.length; i++) if (String(v[i][0]).trim() && !v[i].slice(1, 10).some(x => String(x).trim())) { row = i + 1; break; }
    if (!row) return { ok: false, error: 'The Idea Log is out of numbered rows.' };
    t.sh.getRange(row, 2, 1, 9).setValues([[new Date(), txt(p.title, 500), txt(p.type || 'Idea', 40), txt(p.notes), 'sel', 'Thrive Bank', '', txt(p.source, 1000), status]]);
    t.sh.getRange(row, t.spot).setValue(txt(p.spot, 500));
  }
  const name = String(p.title || v[row - 1][2]).slice(0, 80);
  logChange_('connect', (/^On the page/.test(p.spot) ? 'Brought in from' : 'Sent to') + ' the Idea Log: "' + name + '"');
  return { ok: true, id: String(v[row - 1][0]).trim() };
}

/* ---------- Change Log + save points ---------- */
const clog_ = () => tab_('Change Log', ['When', 'Page', 'What changed'], [160, 170, 620]);
function pageName_(k) {
  if (k === '_site') return 'Whole bank (header, cards, tags)';
  if (k === 'home') return 'Standards';
  if (k === 'start') return 'Home';
  if (k === 'manage') return 'Manage page';
  if (k === 'connect') return 'Connect to ____';
  const m = /^(standard|strategy)-(.+)$/.exec(k); if (m) return (m[1] === 'standard' ? 'Standard ' : 'Strategy: ') + m[2];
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
  const ob = (o.bank || {}).items || {}, nb = (n.bank || {}).items || {};
  Object.keys(nb).concat(Object.keys(ob).filter(k => !nb[k])).forEach(k => {
    const a = ob[k], b = nb[k], nm = (b && (b.title || b.name)) || (a && (a.title || a.name)) || k;
    if (JSON.stringify(a) === JSON.stringify(b)) return;
    if (!a && b.isNew) out.push('added "' + nm + '"'); else if (!b) out.push('put back "' + nm + '" how it was');
    else if (b.gone && !(a || {}).gone) out.push('removed "' + nm + '"'); else if (a && a.gone && !b.gone) out.push('brought back "' + nm + '"');
    else out.push('changed "' + nm + '" (' + Object.keys(b).filter(f => JSON.stringify(b[f]) !== JSON.stringify((a || {})[f])).join(', ') + ')');
  });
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
function setup() { pages_(); pics_(); settings_(); folder_(); clog_(); }
