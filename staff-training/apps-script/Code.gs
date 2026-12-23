/* Staff Training – Page Edits  (Code.gs v7, Dec 23 2026: baseline data, and names save only with a yes)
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
     Game Results, Game Questions – scores from live games played on phones (studio/ and live/)
     Baseline Data, Baseline Answers – before, after and quiz results from people who said yes (reading needs the PIN)
     Save point – … – frozen copies of the Pages tab (make or go back to them from the site: More > Save points) 
   Deploy: Deploy > New deployment > Web app, Execute as: Me, Who has access: Anyone. */

const PIC_FOLDER = 'Staff Training – Page Pictures';

function doGet(e) {
  const act = (e && e.parameter && e.parameter.action) || 'all';
  if (act === 'all') return out_(readAll_());
  if (act === 'g') return out_(gState_(e.parameter));
  return out_({ ok: false, error: 'Unknown action' });
}

function doPost(e) {
  let b = {};
  try { b = JSON.parse(e.postData.contents); } catch (x) { return out_({ ok: false, error: 'Bad request' }); }
  if (GAME_[b.action]) return out_(GAME_[b.action](b)); // people playing a live game don't have the PIN; opening a room checks it
  if (String(b.key || '') !== pin_()) return out_({ ok: false, error: 'PIN', msg: 'That PIN doesn’t match the Editor PIN in the Settings tab.' });
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    if (b.action === 'check') return out_({ ok: true });
    if (b.action === 'savePage') return out_(savePage_(String(b.page || ''), String(b.data || '')));
    if (b.action === 'savePic') return out_(savePic_(String(b.id || ''), String(b.data || '')));
    if (b.action === 'bAll') return out_(bAll_());
    if (b.action === 'bAdd') return out_(b.yes === true ? bPut_(b, '') : { ok: false, error: 'consent' });
    if (b.action === 'bDel') return out_(bCut_(r => String(r[9]) === String(b.set || '-')));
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

/* ---------- live games ----------
   A room lives in the script's short-term memory (CacheService) for up to 6 hours, never in the sheet:
     gr:CODE = {tok, n, title}   gs:CODE = what the phones show right now   gp:CODE:n = one person {n, name, r, a}
   Only the host screen has the room's token. Names, points and question totals are written to the sheet when a game ends. */
const G_TTL = 21600, G_MAX = 80;
const cache_ = () => CacheService.getScriptCache();
const gRoom_ = c => { const s = /^\d{5}$/.test(String(c)) && cache_().get('gr:' + c); return s ? JSON.parse(s) : null; };
const gHost_ = b => { const r = gRoom_(b.c); return r && b.tok && r.tok === String(b.tok) ? r : null; };
const cell_ = (v, n) => { const s = String(v == null ? '' : v).slice(0, n || 200); return /^[=+\-@\t\r]/.test(s) ? "'" + s : s; };
function gLock_(fn) { const l = LockService.getScriptLock(); l.waitLock(15000); try { return fn(); } finally { l.releaseLock(); } }

function gState_(p) { // "room", not "c": Google keeps c and sid for itself in web app links
  const c = String(p.room || ''), m = /^(\d+)\.(\w+)$/.exec(String(p.p || ''));
  if (!/^\d{5}$/.test(c)) return { ok: false, error: 'code' };
  const keys = ['gs:' + c]; if (m) keys.push('gp:' + c + ':' + m[1]);
  const v = cache_().getAll(keys);
  if (!v[keys[0]]) return { ok: false, error: 'gone' };
  const st = JSON.parse(v[keys[0]]), all = st.s || {}; delete st.s;
  if (m) {
    const me = v[keys[1]] ? JSON.parse(v[keys[1]]) : null;
    if (!me || me.r !== m[2]) return { ok: false, error: 'out' };
    st.name = me.name; st.me = all[me.n] || null; st.did = !!(me.a && me.a.i === st.i);
  }
  return { ok: true, s: st };
}
const GAME_ = {
  gOpen: b => {
    if (String(b.key || '') !== pin_()) return { ok: false, error: 'PIN' };
    return gLock_(() => {
      let c; do { c = String(Math.floor(10000 + Math.random() * 90000)); } while (gRoom_(c));
      const tok = Utilities.getUuid().replace(/-/g, '');
      cache_().put('gr:' + c, JSON.stringify({ tok: tok, n: 0, title: String(b.title || '').slice(0, 95) }), G_TTL);
      cache_().put('gs:' + c, JSON.stringify({ v: 0, ph: 'lobby', i: -1, t: String(b.title || '').slice(0, 95) }), G_TTL);
      return { ok: true, c: c, tok: tok, v: 7 };
    });
  },
  gJoin: b => {
    const name = String(b.name || '').replace(/[<>\s]+/g, ' ').trim().slice(0, 20);
    if (!name) return { ok: false, error: 'name' };
    if (!gRoom_(b.c)) return { ok: false, error: 'gone' };
    return gLock_(() => {
      const r = gRoom_(b.c); if (!r) return { ok: false, error: 'gone' };
      if (r.n >= G_MAX) return { ok: false, error: 'full' };
      r.n++; const key = Utilities.getUuid().replace(/-/g, '').slice(0, 12);
      cache_().put('gr:' + b.c, JSON.stringify(r), G_TTL);
      cache_().put('gp:' + b.c + ':' + r.n, JSON.stringify({ n: r.n, name: name, r: key, ok: b.ok === true ? 1 : 0 }), G_TTL);
      return { ok: true, p: r.n + '.' + key, title: r.title };
    });
  },
  gAns: b => {
    const m = /^(\d+)\.(\w+)$/.exec(String(b.p || '')); if (!m || !gRoom_(b.c)) return { ok: false, error: 'gone' };
    const k = 'gp:' + b.c + ':' + m[1], v = cache_().getAll([k, 'gs:' + b.c]);
    const me = v[k] ? JSON.parse(v[k]) : null, st = v['gs:' + b.c] ? JSON.parse(v['gs:' + b.c]) : null;
    if (!me || me.r !== m[2]) return { ok: false, error: 'out' };
    if (!st || st.ph !== 'q' || st.i !== Number(b.i)) return { ok: false, error: 'late' };
    if (me.a && me.a.i === st.i) return { ok: true };
    const a = Array.isArray(b.a) ? b.a.slice(0, 6).map(Number) : typeof b.a === 'number' ? b.a : /^~d1[\w.\-]*$/.test(String(b.a || '')) ? String(b.a).slice(0, 6200) : String(b.a || '').slice(0, 120); // ~d1 = a drawing
    me.a = { i: st.i, a: a, ms: Math.max(0, Math.min(6e5, Number(b.ms) || 0)) };
    cache_().put(k, JSON.stringify(me), G_TTL);
    return { ok: true };
  },
  gSet: b => {
    if (!gHost_(b)) return { ok: false, error: 'gone' };
    const s = String(b.state || ''); if (s.length > 90000) return { ok: false, error: 'big' };
    JSON.parse(s); cache_().put('gs:' + b.c, s, G_TTL); return { ok: true };
  },
  gPoll: b => {
    const r = gHost_(b); if (!r) return { ok: false, error: 'gone' };
    const keys = []; for (let i = 1; i <= r.n; i++) keys.push('gp:' + b.c + ':' + i);
    const v = keys.length ? cache_().getAll(keys) : {}, got = Array.isArray(b.got) ? b.got.map(Number) : []; // answers the host already has aren't sent again
    return { ok: true, p: keys.filter(k => v[k]).map(k => { const x = JSON.parse(v[k]); return { n: x.n, name: x.name, a: x.a && !(got.indexOf(x.n) > -1 && x.a.i === Number(b.i)) ? x.a : null }; }) };
  },
  gKick: b => { if (!gHost_(b)) return { ok: false, error: 'gone' }; cache_().remove('gp:' + b.c + ':' + Number(b.n)); return { ok: true }; },
  gSave: b => {
    if (!gHost_(b)) return { ok: false, error: 'gone' };
    return gLock_(() => {
      const now = new Date(), t = cell_(b.title, 95), add = (sh, rows) => { if (rows.length) sh.getRange(sh.getLastRow() + 1, 1, rows.length, rows[0].length).setValues(rows); };
      // names and scores are kept only for people who said yes when they joined
      const yes = (b.players || []).slice(0, G_MAX).filter(p => { const s = p[4] && cache_().get('gp:' + b.c + ':' + Number(p[4])); return s && JSON.parse(s).ok === 1; });
      add(gres_(), yes.map(p => [now, t, String(b.c), Number(p[0]), cell_(p[1], 20), Number(p[2]), Number(p[3]), Number(b.of) || 0]));
      add(gqs_(), (b.qs || []).slice(0, 200).map(q => [now, t, String(b.c), cell_(q[0], 500), q[1] === '' ? '' : Number(q[1]), Number(q[2])]));
      return { ok: true, kept: yes.length };
    });
  }
};
/* ---------- baseline data: only from people who said yes ---------- */
GAME_.bSave = b => {
  if (b.yes !== true) return { ok: false, error: 'consent' };
  if (!/^[a-z0-9]{12,40}$/.test(String(b.k || ''))) return { ok: false, error: 'key' };
  const m = 'bn:' + Math.floor(Date.now() / 60000), n = Number(cache_().get(m)) || 0;
  if (n > 200) return { ok: false, error: 'busy' };
  cache_().put(m, String(n + 1), 120);
  return gLock_(() => bPut_(b, String(b.k)));
};
GAME_.bForget = b => /^[a-z0-9]{12,40}$/.test(String(b.k || '')) ? gLock_(() => bCut_(r => String(r[10]) === String(b.k))) : { ok: false, error: 'key' };
const bd_ = () => tab_('Baseline Data', ['When', 'Username', 'Site', 'Training', 'Check', 'Right', 'Out of', 'Percent', 'Training id', 'Set id', 'Device key (don’t share)'], [150, 150, 140, 260, 90, 60, 70, 70, 90, 110, 170]);
const ban_ = () => tab_('Baseline Answers', ['When', 'Username', 'Training', 'Check', 'Question', 'Answer', 'Score (1 = right)', 'Set id'], [150, 150, 240, 90, 420, 320, 120, 110]);
const B_CHECKS = ['Before', 'After', 'Later', 'Practice', 'Live game', 'Quiz'];
function bPut_(b, key) {
  const u = String(b.u || '').replace(/[<>\s]+/g, ' ').trim().slice(0, 24);
  if (u.length < 3 || u.indexOf('@') > -1) return { ok: false, error: 'name' };
  if (B_CHECKS.indexOf(b.w) < 0) return { ok: false, error: 'check' };
  const set = /^[a-z0-9]{8,20}$/.test(String(b.set || '')) ? String(b.set) : Utilities.getUuid().replace(/-/g, '').slice(0, 12);
  const sh = bd_(), last = sh.getLastRow();
  if (last > 1 && sh.getRange(2, 10, last - 1, 1).getValues().some(r => String(r[0]) === set)) return { ok: true, set: set }; // already here (a second try)
  const now = new Date(), of = Math.max(0, Math.min(500, Number(b.of) || 0)), right = Math.max(0, Math.min(of, Number(b.right) || 0)), t = cell_(b.t, 95);
  const ans = (Array.isArray(b.ans) ? b.ans : []).slice(0, 100).filter(Array.isArray).map(a => [now, cell_(u), t, b.w, cell_(a[0], 500), cell_(a[1], 500), a[2] === '' || a[2] == null ? '' : Math.max(0, Math.min(1, Number(a[2]) || 0)), set]);
  if (ans.length) { const sa = ban_(); sa.getRange(sa.getLastRow() + 1, 1, ans.length, 8).setValues(ans); }
  sh.getRange(last + 1, 1, 1, 11).setValues([[now, cell_(u), cell_(b.site, 60), t, b.w, right, of, of ? Math.round(right / of * 100) : '', cell_(b.tid, 40), set, key]]);
  return { ok: true, set: set };
}
function bCut_(hit) {
  const sh = bd_(), v = sh.getDataRange().getValues(), sets = {}; let n = 0;
  for (let i = v.length - 1; i > 0; i--) if (hit(v[i])) { sets[String(v[i][9])] = 1; sh.deleteRow(i + 1); n++; }
  if (n) { const sa = ban_(), a = sa.getDataRange().getValues(); for (let i = a.length - 1; i > 0; i--) if (sets[String(a[i][7])]) sa.deleteRow(i + 1); }
  return { ok: true, n: n };
}
function bAll_() {
  const get = (sh, w) => { const last = sh.getLastRow(), from = Math.max(2, last - 9999); return last < 2 ? [] : sh.getRange(from, 1, last - from + 1, w).getValues().map(r => { r[0] = r[0] instanceof Date ? r[0].toISOString() : String(r[0]); return r; }); };
  return { ok: true, rows: get(bd_(), 10), ans: get(ban_(), 8) };
}
const gres_ = () => tab_('Game Results', ['When', 'Game', 'Code', 'Place', 'Name', 'Points', 'Right', 'Out of'], [150, 240, 70, 60, 160, 80, 60, 70]);
const gqs_ = () => tab_('Game Questions', ['When', 'Game', 'Code', 'Question', 'Got it right', 'Answered'], [150, 240, 70, 460, 100, 90]);

/* Run once from the editor (Run > setup) to make the tabs and the PIN. */
function setup() { pages_(); pics_(); settings_(); folder_(); bdata_(); bfiles_(); bfolder_(); clog_(); bd_(); ban_(); }
