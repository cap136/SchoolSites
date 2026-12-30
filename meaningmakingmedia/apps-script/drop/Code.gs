/**
 * Meaning Making Media: My bank. Apps Script backend (v1.3, 2026-12-24)
 * Keeps the board in a private Google Sheet, and files loaded from the computer in one private Drive folder,
 * and gets the cover and description for a web link.
 *
 * SETUP
 * 1. script.google.com > New project. Paste this file over Code.gs, and appsscript.json over the manifest. Save.
 * 2. Pick "setup" at the top, tap Run, approve the permissions. It makes the sheet and the folder.
 * 3. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone. Copy the link.
 * 4. On the site: My bank > Settings. Paste the link and the key (the key is in the sheet's Settings tab).
 *
 * It also keeps the media timelines people submit (my-media.html) in their own sheet, "Media Timelines - Results".
 * People can only save, open or delete their own, with their private code. Reading everyone's needs the page key.
 *
 * It also reads her private "Screenshot Reference Library" sheet and its pictures for My Thoughts > Saved posts.
 * Those need the page key too.
 *
 * WHAT IT CAN REACH: with the drive.file permission it only sees Drive files it made itself. It can't search or open
 * anything else in Drive. The key opens the board's list, so don't share it. To make a new one, run newKey().
 */
const HEAD = ['Id', 'Saved', 'Deleted', 'Name', 'Description', 'Type', 'Folder', 'Tags', 'Link', 'From', 'Json', 'Cover'];
const P = () => PropertiesService.getScriptProperties();

function setup() {
  const p = P();
  if (!p.getProperty('sheet')) {
    const ss = SpreadsheetApp.create('Meaning Making Media - My bank');
    const sh = ss.getSheets()[0].setName('Items');
    sh.appendRow(HEAD); sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEAD.length).setFontWeight('bold').setBackground('#8b238f').setFontColor('#ffffff');
    const st = ss.insertSheet('Settings');
    st.appendRow(['Key', 'Value']); st.getRange('A1:B1').setFontWeight('bold');
    p.setProperty('sheet', ss.getId());
  }
  if (!p.getProperty('folder')) p.setProperty('folder', Drive.Files.create({ name: 'Meaning Making Media - My bank files', mimeType: 'application/vnd.google-apps.folder' }).id);
  if (!p.getProperty('key')) newKey();
  Logger.log('Ready. Your sheet: ' + book_().getUrl() + '  The key is in its Settings tab.');
}
function newKey() {
  const k = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '');
  P().setProperty('key', k);
  const st = book_().getSheetByName('Settings');
  st.getRange(2, 1, 1, 2).setValues([['Page key (keep private)', k]]);
}
const book_ = () => SpreadsheetApp.openById(P().getProperty('sheet'));
const items_ = () => book_().getSheetByName('Items');
const out_ = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);

function doGet() { return out_({ ok: true, msg: 'My bank is running.' }); }
function doPost(e) {
  try {
    const b = JSON.parse(e.postData.contents || '{}'), key = P().getProperty('key');
    const open = { mt_form: mtForm_, mt_save: mtSave_, mt_get: mtGet_, mt_forget: mtForget_, mt_peek: mtPeek_ }[b.action];
    if (open) { mtBusy_(); if (e.postData.contents.length > 90000) throw new Error('That is too much for one timeline.'); return out_(Object.assign({ ok: true }, open(b))); }
    if (!key || String(b.key || '') !== key) { Utilities.sleep(1500); return out_({ ok: false, error: 'That key is not right. Copy it again from the Settings tab of the sheet.', badKey: true }); }
    const fn = { hello: hello_, load: load_, save: save_, upload: upload_, peek: peek_, dropbox: dropbox_, mt_all: mtAll_, mt_admin: mtAdmin_, lib: lib_, lib_small: libSmall_, lib_full: libFull_, lib_save: libSave_ }[b.action];
    if (!fn) return out_({ ok: false, error: 'Unknown action' });
    return out_(Object.assign({ ok: true }, fn(b)));
  } catch (err) { return out_({ ok: false, error: String(err.message || err), locked: !!err.locked }); }
}

function hello_() { return { dbx: P().getProperty('dbx') || '', sheet: book_().getUrl(), folder: 'https://drive.google.com/drive/folders/' + P().getProperty('folder') }; }
function dropbox_(b) { P().setProperty('dbx', String(b.dbx || '').replace(/[^a-z0-9]/gi, '').slice(0, 40)); return hello_(); }

/* ---------- the list ---------- */
function load_(b) {
  const now = Date.now(), sh = items_(), n = sh.getLastRow() - 1;
  if (n < 1) return { now: now, items: [], more: false };
  const since = Number(b.since) || 0, saved = sh.getRange(2, 2, n, 1).getValues();
  const rows = []; saved.forEach((r, i) => { if (Number(r[0]) > since) rows.push([Number(r[0]), i + 2]); });
  rows.sort((x, y) => x[0] - y[0]);
  /* covers are big, so send up to 120 at a time (never splitting ones saved together) */
  let cut = Math.min(120, rows.length); while (cut < rows.length && rows[cut][0] === rows[cut - 1][0]) cut++;
  const items = rows.slice(0, cut).map(r => { const v = sh.getRange(r[1], 11, 1, 2).getValues()[0], o = JSON.parse(v[0]); o.cover = v[1] || ''; return o; });
  const more = cut < rows.length;
  return { now: more ? rows[cut - 1][0] : (rows.length ? rows[rows.length - 1][0] : since), items: items, more: more };
}
const txt_ = v => { v = String(v == null ? '' : v).slice(0, 8000); return /^[=+\-@']/.test(v) ? "'" + v : v; };
function save_(b) {
  const lock = LockService.getScriptLock(); lock.waitLock(25000);
  try {
    const sh = items_(), last = sh.getLastRow(), at = {}, now = Date.now(), old = [];
    if (last > 1) sh.getRange(2, 1, last - 1, 1).getValues().forEach((r, i) => at[r[0]] = i + 2);
    const fresh = [];
    (b.items || []).slice(0, 60).forEach(o => {
      if (!/^[\w-]{1,40}$/.test(o.id || '')) return;
      const row = at[o.id];
      if (row) { const was = JSON.parse(sh.getRange(row, 11).getValue() || '{}'); if ((was.up || 0) > (o.up || 0)) { old.push(o.id); return; } }
      const cover = String(o.cover || '').slice(0, 49000), j = Object.assign({}, o); delete j.cover;
      const r = [o.id, now, o.del ? 'yes' : '', txt_(o.t), txt_(o.d), txt_(o.k), txt_(b.names && b.names[o.f] || ''), txt_((o.tags || []).join(', ')), txt_(o.url), txt_(o.src), JSON.stringify(j), cover];
      if (o.fid && o.own) trash_(o.fid, !!o.del);
      if (row) sh.getRange(row, 1, 1, HEAD.length).setValues([r]); else fresh.push(r);
    });
    if (fresh.length) sh.getRange(sh.getLastRow() + 1, 1, fresh.length, HEAD.length).setValues(fresh);
    SpreadsheetApp.flush();
    return { now: now, old: old };
  } finally { lock.releaseLock(); }
}
/* only touches files in this page's own folder */
function trash_(fid, yes) {
  try { const f = Drive.Files.get(fid, { fields: 'parents,trashed' });
    if ((f.parents || []).indexOf(P().getProperty('folder')) >= 0 && !!f.trashed !== yes) Drive.Files.update({ trashed: yes }, fid);
  } catch (x) {}
}
function upload_(b) {
  const f = Drive.Files.create({ name: String(b.name || 'file').slice(0, 200), parents: [P().getProperty('folder')] }, Utilities.newBlob(Utilities.base64Decode(b.data), b.mime || 'application/octet-stream'), { fields: 'id,webViewLink' });
  return { fid: f.id, url: f.webViewLink };
}

function blob_(url, opt) {
  try { const r = UrlFetchApp.fetch(url, Object.assign({ muteHttpExceptions: true }, opt || {})), b = r.getBlob(), n = b.getBytes().length;
    if (r.getResponseCode() !== 200 || !/^image\/(png|jpe?g|gif|webp|avif)/.test(b.getContentType() || '') || n < 200 || n > 6e6) return '';
    return 'data:' + b.getContentType() + ';base64,' + Utilities.base64Encode(b.getBytes());
  } catch (x) { return ''; }
}
/* ---------- any link ---------- */
function peek_(b) {
  const url = String(b.url || '');
  if (!/^https?:\/\//i.test(url)) return {};
  if (b.img) return { cover: blob_(url) };
  const r = UrlFetchApp.fetch(url, { muteHttpExceptions: true, followRedirects: true, headers: { 'User-Agent': 'Mozilla/5.0 (compatible; LinkPreview)' } });
  const type = String(r.getHeaders()['Content-Type'] || '');
  if (/^image\//.test(type)) return { cover: blob_(url) };
  if (r.getResponseCode() !== 200 || !/html/.test(type)) return {};
  const h = r.getContentText().slice(0, 600000), meta = {};
  (h.match(/<meta\b[^>]*>/gi) || []).forEach(t => {
    const n = /(?:property|name)\s*=\s*["']([^"']+)["']/i.exec(t), c = /content\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(t);
    if (n && c && !meta[n[1].toLowerCase()]) meta[n[1].toLowerCase()] = un_(c[1] || c[2] || '');
  });
  let img = meta['og:image'] || meta['og:image:url'] || meta['twitter:image'] || '';
  const o = /^(https?:)\/\/[^\/]+/i.exec(url);
  if (/^\/\//.test(img)) img = o[1] + img; else if (/^\//.test(img)) img = o[0] + img;
  return { t: meta['og:title'] || un_((/<title[^>]*>([^<]*)/i.exec(h) || [])[1] || ''), d: meta['og:description'] || meta.description || '', cover: /^https?:/i.test(img) ? blob_(img) : '' };
}
function un_(s) { return String(s).replace(/&#(\d+);/g, (m, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (m, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&quot;/g, '"').replace(/&#?apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').trim(); }


/* ---------- media timelines from participants ---------- */
const MTH = ['Id', 'Status', 'Started', 'Last saved', 'Submitted', 'Entered by', 'Titles', 'Json', 'Code check'];
const MMH = ['Participant', 'Submitted', 'Year they had it', 'About how old', 'Title', 'Kind', 'Year it came out', 'Made by', 'How it was', 'Why it stuck', 'Added by', 'Link'];
function mtBook_() {
  const p = P();
  if (!p.getProperty('mt')) {
    const ss = SpreadsheetApp.create('Media Timelines - Results'), a = ss.getSheets()[0].setName('Participants'), m = ss.insertSheet('Media');
    [[a, MTH], [m, MMH]].forEach(x => { x[0].appendRow(x[1]); x[0].setFrozenRows(1); x[0].getRange(1, 1, 1, 60).setFontWeight('bold').setBackground('#8b238f').setFontColor('#ffffff'); });
    a.hideColumns(8, 2);
    const s = ss.insertSheet('Most named');
    s.getRange('A1').setFormula('=IFERROR(QUERY(Media!A:L,"select E, F, count(A) where E is not null group by E, F order by count(A) desc label E \'Title\', F \'Kind\', count(A) \'People\'",1),"Nothing submitted yet")');
    p.setProperty('mt', ss.getId());
  }
  return SpreadsheetApp.openById(p.getProperty('mt'));
}
/* keeps a flood of requests from filling the sheet */
function mtBusy_() { const c = CacheService.getScriptCache(), k = 'mt' + Math.floor(Date.now() / 60000), n = Number(c.get(k) || 0) + 1; c.put(k, String(n), 120); if (n > 150) throw new Error('This is busy right now. Try again in a minute.'); }
const mtHash_ = s => Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(s), Utilities.Charset.UTF_8));
const mtLock_ = fn => { const l = LockService.getScriptLock(); l.waitLock(25000); try { return fn(); } finally { SpreadsheetApp.flush(); l.releaseLock(); } };
const mtSetting_ = () => { const v = P().getProperty('mtform'); return v ? JSON.parse(v) : null; };
function mtFind_(sh, id) { const n = sh.getLastRow() - 1; if (n < 1) return 0; const i = sh.getRange(2, 1, n, 1).getValues().findIndex(r => String(r[0]) === id); return i < 0 ? 0 : i + 2; }
function mtMine_(b) {
  const id = String(b.id || ''), code = String(b.code || '');
  if (!/^[a-z0-9]{6,16}$/.test(id) || !/^[a-z0-9]{16,40}$/.test(code)) throw new Error('That link is not right. Copy the whole link and try again.');
  const sh = mtBook_().getSheetByName('Participants'), row = mtFind_(sh, id), v = row ? sh.getRange(row, 1, 1, MTH.length).getValues()[0] : null;
  if (v && v[8] !== mtHash_(code)) throw new Error('That link is not right. Copy the whole link and try again.');
  return { sh: sh, id: id, code: code, row: row, v: v };
}
function mtForm_() {
  const c = CacheService.getScriptCache(); let L = c.get('mtlogged');
  if (!L) {
    /* titles only, with nothing about who added them. Typed-in ones stay out, since they can hold anything. */
    const seen = {}, out = [], m = P().getProperty('mt') ? mtBook_().getSheetByName('Participants') : null, n = m ? m.getLastRow() - 1 : 0;
    if (n > 0) m.getRange(2, 1, n, 8).getValues().forEach(r => { if (r[1] !== 'Submitted') return; (JSON.parse(r[7] || '{}').items || []).forEach(i => { const k = i.t + '|' + i.w; if (i.src === 'hand' || seen[k] || out.length > 350) return; seen[k] = 1; out.push([i.t, i.g, i.w, i.by, i.cover, i.url]); }); });
    L = JSON.stringify(out); if (L.length < 95000) c.put('mtlogged', L, 300);
  }
  return { form: mtSetting_(), logged: JSON.parse(L) };
}
const cut_ = (v, n) => String(v == null ? '' : v).slice(0, n);
function mtClean_(d) {
  const ans = {}; Object.keys(d.ans || {}).slice(0, 40).forEach(k => { const v = d.ans[k]; ans[cut_(k, 20)] = Array.isArray(v) ? v.slice(0, 30).map(x => cut_(x, 120)) : cut_(v, 120); });
  const link = u => /^https:\/\/[^\s"'<>]+$/.test(u || '') ? cut_(u, 400) : '';
  return { ans: ans, agree: d.agree ? 1 : 0, by: d.by === 'Logged for them' ? d.by : 'Themselves', at: Number(d.at) || Date.now(),
    items: (d.items || []).slice(0, 120).map(i => ({ id: cut_(i.id, 12), y: /^(19|20)\d\d$/.test(i.y) ? i.y : '', s: cut_(i.s, 20), t: cut_(i.t, 140), g: cut_(i.g, 30), w: cut_(i.w, 9), by: cut_(i.by, 100), cover: link(i.cover), url: link(i.url), f: (i.f || []).slice(0, 20).map(x => cut_(x, 40)), why: cut_(i.why, 600), src: /^(search|logged)$/.test(i.src) ? i.src : 'hand' })) };
}
function mtSave_(b) {
  return mtLock_(() => {
    const me = mtMine_(b), d = mtClean_(b.draft || {}), form = mtSetting_(), now = new Date();
    if (!d.agree) throw new Error('Check the box on the first page before saving.');
    if (me.v && me.v[1] === 'Submitted') return mtLocked_();
    if (!me.v && form && !form.open && d.by !== 'Logged for them') throw new Error('New timelines are not being taken right now.');
    if (!me.v && me.sh.getLastRow() > 5000) throw new Error('This is full. Tell the person who sent you the link.');
    if (b.submit && !d.items.length) throw new Error('Add at least one thing first.');
    const json = JSON.stringify(d); if (json.length > 49000) throw new Error('That is too much for one timeline. Shorten a few notes.');
    const row = me.row || me.sh.getLastRow() + 1;
    me.sh.getRange(row, 1, 1, MTH.length).setValues([[me.id, b.submit ? 'Submitted' : 'In progress', me.v ? me.v[2] : now, now, b.submit ? now : '', d.by, d.items.length, json, mtHash_(me.code)]]);
    if (b.submit) { mtSpread_(me.id, row, d, now); CacheService.getScriptCache().remove('mtlogged'); }
    return { saved: true };
  });
}
function mtLocked_() { const e = new Error('This one was already submitted, so it is locked.'); e.locked = true; throw e; }
/* the readable columns: one for each question, and one Media row for each title */
function mtSpread_(id, row, d, now) {
  const ss = mtBook_(), sh = ss.getSheetByName('Participants'), form = b_form_(), W = sh.getLastColumn(), head = sh.getRange(1, 1, 1, W).getValues()[0];
  form.qs.forEach(q => { let c = head.indexOf(q.t); if (c < MTH.length) { c = head.length; head.push(q.t); sh.getRange(1, c + 1).setValue(txt_(q.t)); } const v = d.ans[q.id]; sh.getRange(row, c + 1).setValue(txt_(Array.isArray(v) ? v.join(', ') : v || '')); });
  mtDropMedia_(id);
  const m = ss.getSheetByName('Media'), st = {}; form.stages.forEach(s => st[s.id] = s.t);
  if (d.items.length) m.getRange(m.getLastRow() + 1, 1, d.items.length, MMH.length).setValues(d.items.map(i => [id, now, i.y, txt_(st[i.s] || ''), txt_(i.t), txt_(i.g), txt_(i.w), txt_(i.by), txt_(i.f.join(', ')), txt_(i.why), { search: 'Search', logged: 'Picked from the list', hand: 'Typed in' }[i.src], i.url]));
}
/* same as data/mt-form.js, until the questions are changed on the Examples tab */
const MTDEF = {"qs": [{"id": "age", "t": "Age now"}, {"id": "gender", "t": "Gender"}, {"id": "race", "t": "Race and ethnicity"}, {"id": "place", "t": "Where you mostly grew up"}, {"id": "country", "t": "State or country you grew up in"}, {"id": "tech", "t": "What you had at home growing up"}, {"id": "work", "t": "What you do now"}], "stages": [{"id": "s1", "t": "Ages 0 to 5"}, {"id": "s2", "t": "Ages 6 to 10"}, {"id": "s3", "t": "Ages 11 to 13"}, {"id": "s4", "t": "Ages 14 to 18"}, {"id": "s5", "t": "Ages 19 to 29"}, {"id": "s6", "t": "Ages 30 to 49"}, {"id": "s7", "t": "Age 50 and up"}]};
const b_form_ = () => mtSetting_() || MTDEF;
function mtDropMedia_(id) { const m = mtBook_().getSheetByName('Media'), n = m.getLastRow() - 1; if (n < 1) return; const V = m.getRange(2, 1, n, 1).getValues(); for (let i = n - 1; i >= 0; i--) if (String(V[i][0]) === id) { let j = i; while (j > 0 && String(V[j - 1][0]) === id) j--; m.deleteRows(j + 2, i - j + 1); i = j; } }
function mtGet_(b) { const me = mtMine_(b); if (!me.v) throw new Error('Nothing is saved for that link yet.'); return { status: me.v[1], draft: JSON.parse(me.v[7] || '{}') }; }
function mtForget_(b) { return mtLock_(() => { const me = mtMine_(b); if (!me.v) return {}; if (me.v[1] === 'Submitted') return mtLocked_(); me.sh.deleteRow(me.row); return {}; }); }
/* the title and picture from a review page. Only these sites, so it can't be used to open anything else. */
function mtPeek_(b) {
  const u = String(b.url || ''); if (!/^https:\/\/([\w-]+\.)*(rottentomatoes\.com|imdb\.com|goodreads\.com|commonsensemedia\.org|letterboxd\.com|metacritic\.com|tvmaze\.com|wikipedia\.org|openlibrary\.org|youtube\.com|youtu\.be|spotify\.com)\//i.test(u)) return {};
  const r = UrlFetchApp.fetch(u, { muteHttpExceptions: true, headers: { 'User-Agent': 'Mozilla/5.0 (compatible; LinkPreview)' } }); if (r.getResponseCode() !== 200) return {};
  const h = r.getContentText().slice(0, 400000), g = n => { const m = new RegExp('<meta\\b[^>]*(?:property|name)=["\']' + n + '["\'][^>]*>', 'i').exec(h), c = m && /content=(?:"([^"]*)"|'([^']*)')/i.exec(m[0]); return c ? un_(c[1] || c[2] || '') : ''; };
  const raw = g('og:title') || un_((/<title[^>]*>([^<]*)/i.exec(h) || [])[1] || ''), y = /\b(1[89]\d\d|20\d\d)\b/.exec(raw), i = g('og:image');
  return { t: raw.split(/\s+[|\u2013\u2014-]\s+/)[0].replace(/\s*\([^)]*\d{4}[^)]*\)\s*.*$/, '').replace(/\s*[\u2b50\u2605].*$/, '').trim().slice(0, 140), w: y ? y[1] : '', cover: /^https:/.test(i) && i.length < 400 ? i : '' };
}
function mtAll_() {
  if (!P().getProperty('mt')) return { form: mtSetting_(), people: [], sheet: '' };
  const ss = mtBook_(), sh = ss.getSheetByName('Participants'), n = sh.getLastRow() - 1;
  const people = n < 1 ? [] : sh.getRange(2, 1, n, 8).getValues().map(r => { const d = JSON.parse(r[7] || '{}'), done = r[1] === 'Submitted'; return { id: String(r[0]), status: r[1], started: +new Date(r[2]), saved: +new Date(r[3]), submitted: r[4] ? +new Date(r[4]) : 0, by: r[5], n: Number(r[6]) || 0, ans: done ? d.ans : {}, items: done ? d.items : [] }; });
  return { form: mtSetting_(), people: people, sheet: ss.getUrl() };
}
function mtAdmin_(b) {
  return mtLock_(() => {
    if (b.op === 'form') { const s = JSON.stringify(b.form || null); if (s.length > 8800) throw new Error('That is too many words for the questions. Shorten a few.'); P().setProperty('mtform', s); return {}; }
    if (b.op === 'start') return { sheet: mtBook_().getUrl() };
    const sh = mtBook_().getSheetByName('Participants'), row = mtFind_(sh, String(b.id || '')); if (!row) throw new Error('That one is not in the sheet any more.');
    mtDropMedia_(String(b.id)); CacheService.getScriptCache().remove('mtlogged');
    if (b.op === 'reopen') { sh.getRange(row, 2).setValue('In progress'); sh.getRange(row, 5).setValue(''); }
    else if (b.op === 'delete') sh.deleteRow(row); else throw new Error('Unknown change');
    return {};
  });
}

/* ---------- Saved posts: the Screenshot Reference Library ---------- */
const LIB = '1_OALYbT1en8hi82W4g5pOiCW7kY_Hk7jHmnU_4qDQdU';
const PICS = ['1C5o9q52u4oC5MfoSTf0e-cEEi_2B3K5VIUq1bHgoihQ', '1tXXoTMWrj9FTeaSidCwvPq4XrJWgwZEkdhhFwdle3l0', '1Zr4e9Tw9fhwv2CTJDSVhF_aHrlKK0y3TMoJiGpQMo0k', '1un3VuI3brMtH1PS2qEwUHfzuuyd7FLA-DBNWWAesq_8'];
const LIBCOL = { tags: 6, con: 7, proj: 8, my: 12 };
const libCol_ = (ss, tab, c) => { const sh = ss.getSheetByName(tab), n = sh.getLastRow() - 1; return n < 1 ? [] : sh.getRange(2, c, n, 1).getDisplayValues().map(r => r[0]).filter(String); };
function lib_() {
  const ss = SpreadsheetApp.openById(LIB), sh = ss.getSheetByName('Library'), n = sh.getLastRow() - 1;
  const rows = n < 1 ? [] : sh.getRange(2, 1, n, 12).getDisplayValues().filter(r => r[0]);
  return { rows: rows, tags: libCol_(ss, 'Tags', 1), con: libCol_(ss, 'Concepts', 1), proj: libCol_(ss, 'Projects', 1), sheet: ss.getUrl() };
}
/* the small pictures, up to 60 at a time from one file: at = [file, row] */
function libSmall_(b) {
  const f = Math.max(0, Number((b.at || [])[0]) || 0), row = Math.max(2, Number((b.at || [])[1]) || 2);
  if (f >= PICS.length) return { pics: [], next: null };
  const sh = SpreadsheetApp.openById(PICS[f]).getSheets()[0], last = sh.getLastRow(), n = Math.min(60, last - row + 1);
  const pics = n < 1 ? [] : sh.getRange(row, 1, n, 3).getValues().filter(r => r[0]);
  return { pics: pics, next: row + n <= last ? [f, row + n] : f + 1 < PICS.length ? [f + 1, 2] : null };
}
function libFull_(b) {
  const id = String(b.id || ''); if (!/^IMG_\d{4}$/.test(id)) throw new Error('That picture is not in the library.');
  const c = CacheService.getScriptCache(); let ix = c.get('libix');
  if (!ix) { const o = {}; PICS.forEach((p, f) => { const sh = SpreadsheetApp.openById(p).getSheets()[0]; sh.getRange(1, 1, sh.getLastRow(), 1).getValues().forEach((r, i) => { if (i) o[r[0]] = [f, i + 1]; }); }); ix = JSON.stringify(o); c.put('libix', ix, 21600); }
  const at = JSON.parse(ix)[id]; if (!at) throw new Error('That picture is not in the library.');
  return { pic: SpreadsheetApp.openById(PICS[at[0]]).getSheets()[0].getRange(at[1], 4, 1, 5).getValues()[0].join('') };
}
/* saves one box. If it was changed somewhere else first, it sends that back and changes nothing. */
function libSave_(b) {
  const col = LIBCOL[b.col], id = String(b.id || ''); if (!Object.prototype.hasOwnProperty.call(LIBCOL, b.col)) throw new Error('Unknown change');
  const lock = LockService.getScriptLock(); lock.waitLock(25000);
  try {
    const sh = SpreadsheetApp.openById(LIB).getSheetByName('Library'), i = sh.getRange(1, 1, sh.getLastRow(), 1).getDisplayValues().findIndex((r, k) => k && r[0] === id);
    if (i < 0) throw new Error('That one is not in the sheet any more.');
    const c = sh.getRange(i + 1, col), now = c.getDisplayValue();
    if (now !== String(b.was || '') && now !== String(b.v || '')) return { changed: true, now: now };
    c.setValue(txt_(b.v)); SpreadsheetApp.flush();
    return { now: c.getDisplayValue() };
  } finally { lock.releaseLock(); }
}
