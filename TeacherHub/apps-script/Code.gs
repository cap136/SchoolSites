/**
 * Teacher Hub — Apps Script backend (v2.6, 2026-12-09)
 * v2.5: per-post reaction sets, custom code on member pages, admin console actions (roles, bulk, replies).
 * Updating from an older version: paste this whole file over Code.gs, then Deploy → Manage deployments →
 * edit (pencil) → Version: New version → Deploy. The new sheet columns are added by themselves.
 * v2.6: 📚 Cookbooks (Books + Recipes tabs). Each book is 🔒 just me, 👯 me + people I pick, or 🌍 published to the hub.
 * Teacher Hub v1.0 (2026-12-11): built from Girls Hub v2.6. Adds Plans (shared lesson plans), PlanNotes and Sched (each teacher's plan calendar).
 * Bound to a Google Sheet. The GitHub page talks to this through the web app URL.
 *
 * SETUP
 * 1. Make a new Google Sheet named "Teacher Hub". Extensions → Apps Script. Paste this file as Code.gs.
 *    (If Apps Script won't open from the sheet because several Google accounts are signed in,
 *    make a standalone project at script.google.com and put the sheet's ID in SHEET_ID below.)
 * 2. Run setup() once (approve the permissions). It makes the tabs, default settings,
 *    a "Teacher Hub Photos" Drive folder, and an Owner member with PIN 1234. Change that PIN in the Members tab.
 * 3. Deploy → New deployment → Web app. Execute as: Me. Who has access: Anyone.
 * 4. Copy the web app URL into API_URL at the top of index.html on GitHub (or paste it on the site's setup screen).
 * 5. People tap "Ask to join" on the site. Approve them in Settings → People: the site shows a
 *    one-time PIN to send them, and they pick their own PIN the first time they sign in.
 *    You can also add people yourself there, or in the Members tab (Name, PIN, Role).
 *    Roles: owner, grownup (can approve and moderate), member.
 */

/* Leave blank when the script is bound to the sheet (Extensions → Apps Script).
   For a standalone script, put the Teacher Hub sheet's ID here (the long part of its URL). */
const SHEET_ID = '';
function book_() { return SHEET_ID ? SpreadsheetApp.openById(SHEET_ID) : SpreadsheetApp.getActive(); }

const TABS = {
  Settings: ['Key', 'Value'],
  Members: ['Id', 'Name', 'PIN', 'Role', 'Color', 'Pattern', 'Stickers', 'Mood', 'Bio', 'PhotoId', 'Token', 'Joined', 'Status', 'MustChange', 'Note', 'BannerId', 'Font', 'Faves', 'Prefs', 'Code'],
  Posts: ['Id', 'UserId', 'Kind', 'To', 'Title', 'Text', 'PhotoId', 'Ts', 'Status', 'Paper', 'PostStickers', 'MediaId', 'MediaType', 'MediaSec', 'Reacts'],
  Comments: ['Id', 'PostId', 'UserId', 'Text', 'Ts'],
  Reactions: ['Id', 'PostId', 'UserId', 'Reaction'],
  Books: ['Id', 'OwnerId', 'Title', 'Emoji', 'Intro', 'Privacy', 'Helpers', 'Sections', 'CoverId', 'Look', 'Status', 'Ts', 'Updated'],
  Plans: ['Id', 'OwnerId', 'Title', 'Subject', 'Band', 'Standards', 'Privacy', 'Helpers', 'Data', 'Note', 'Status', 'Ts', 'Updated', 'CopiedFrom'],
  PlanNotes: ['Id', 'PlanId', 'UserId', 'Text', 'Ts'],
  Sched: ['Id', 'UserId', 'PlanId', 'Runs', 'Color', 'Updated'],
  Recipes: ['Id', 'BookId', 'UserId', 'Name', 'Section', 'PhotoId', 'Servings', 'Prep', 'Cook', 'Ingredients', 'Steps', 'Notes', 'Source', 'Stickers', 'Ord', 'Ts']
};
const DEFAULTS = {
  title: 'Teacher Hub',
  tagline: 'Share plans, ideas and support with other teachers',
  version: 'friends',
  approval: 'false',
  features: JSON.stringify({ letters: true, photos: true, video: true, voice: true, pages: true, comments: true, reactions: true, books: false, plans: true, cal: true, toOne: true, postReacts: true, code: true, codeImgs: false }),
  photoFolderId: '',
  joinCode: '',
  look: ''
};
const STICKERS = ['heart', 'star', 'flower', 'sparkle', 'cloud', 'rainbow', 'moon', 'butterfly', 'camera', 'book', 'sun', 'music', 'crown', 'gift'];
const PAPERS = ['lined', 'dots', 'grid', 'plain', 'tinted'];
/* built-in stickers, or a hub picture sticker saved as 'c:' + its Drive file id */
function okSticker_(x) { return STICKERS.indexOf(x) >= 0 || /^c:[\w-]{4,80}$/.test(String(x)); }
const FONTS = ['', 'playful', 'handwritten', 'bubbly', 'clean', 'storybook'];

/* ---------- one-time setup ---------- */
function setup() {
  const ss = book_();
  Object.keys(TABS).forEach(name => {
    let sh = ss.getSheetByName(name);
    if (!sh) sh = ss.insertSheet(name);
    if (sh.getLastRow() === 0) {
      sh.appendRow(TABS[name]);
      sh.getRange(1, 1, 1, TABS[name].length).setFontWeight('bold').setBackground('#2f6f8f').setFontColor('#ffffff');
      sh.setFrozenRows(1);
    }
  });
  ensureCols_();
  const set = getSettings_();
  Object.keys(DEFAULTS).forEach(k => { if (set[k] === undefined) setSetting_(k, DEFAULTS[k]); });
  if (!getSettings_().photoFolderId) {
    const folder = DriveApp.createFolder('Teacher Hub Photos');
    setSetting_('photoFolderId', folder.getId());
  }
  if (table_('Members').length === 0) {
    append_('Members', { Id: id_(), Name: 'Owner', PIN: '1234', Role: 'owner', Color: '#2f6f8f', Pattern: 'hearts', Stickers: 'heart,sparkle', Joined: new Date() });
  }
  const roles = SpreadsheetApp.newDataValidation().requireValueInList(['owner', 'grownup', 'member'], true).build(); /* grownup = lead teacher */
  ss.getSheetByName('Members').getRange('D2:D500').setDataValidation(roles);
  const ver = SpreadsheetApp.newDataValidation().requireValueInList(['friends', 'kids', 'family'], true).build();
  const sRows = ss.getSheetByName('Settings').getDataRange().getValues();
  sRows.forEach((r, i) => { if (r[0] === 'version') ss.getSheetByName('Settings').getRange(i + 1, 2).setDataValidation(ver); });
  Logger.log('Teacher Hub is set up. Change the Owner PIN in the Members tab, then deploy as a web app.');
}

/* ---------- web app ---------- */
function doGet() { return json_({ ok: true, msg: 'Teacher Hub API is running.' }); }

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    ensureCols_();
    const b = JSON.parse(e.postData.contents || '{}');
    if (b.action === 'hello') {
      const s = getSettings_(), L = parse_(s.look, {}), pub = {};
      /* only the parts of the look the sign-in screen needs */
      ['theme', 'acc', 'bg', 'ink', 'hink', 'font', 'header', 'headerPhoto', 'wall', 'wallPhoto', 'logo', 'logoPhoto', 'gateMsg', 'shape', 'lines', 'size', 'headAlign', 'headSize'].forEach(k => { if (L[k] !== undefined) pub[k] = L[k]; });
      return json_({ ok: true, title: s.title || 'Teacher Hub', tagline: s.tagline || '', needsCode: !!String(s.joinCode || '').trim(), look: pub });
    }
    if (b.action === 'login') return json_(login_(b));
    if (b.action === 'join') return json_(join_(b));
    const me = memberByToken_(b.token);
    if (!me) return json_({ ok: false, error: 'Please sign in again.', signin: true });
    const admin = me.Role === 'owner' || me.Role === 'grownup';
    const fn = {
      load: () => load_(me, admin),
      post: () => newPost_(me, admin, b),
      react: () => react_(me, b),
      comment: () => comment_(me, b),
      remove: () => removePost_(me, admin, b),
      approve: () => { need_(admin); update_('Posts', b.postId, { Status: 'live' }); return { ok: true }; },
      profile: () => saveProfile_(me, b),
      settings: () => { need_(admin); return saveSettings_(b); },
      addMember: () => { need_(admin); return addMember_(b); },
      approveMember: () => { need_(admin); return approveMember_(b); },
      resetPin: () => { need_(admin); return resetPin_(b); },
      changePin: () => changePin_(me, b),
      media: () => media_(me, admin, b),
      prefs: () => { const j = JSON.stringify(b.prefs && typeof b.prefs === 'object' ? b.prefs : {}); if (j.length > 4000) return { ok: false, error: 'Those settings are too big to save.' }; update_('Members', me.Id, { Prefs: j }); return { ok: true }; },
      upload: () => { need_(admin); if (!b.photo) return { ok: false, error: 'Pick a picture.' }; return { ok: true, photoId: savePhoto_(b.photo, b.what === 'sticker' ? 'sticker' : 'hub look') }; },
      removeMember: () => { need_(admin); need_(b.id !== me.Id); purgeMember_(b.id); return { ok: true }; },
      leave: () => leave_(me),
      postReacts: () => postReacts_(me, admin, b),
      code: () => saveCode_(me, b),
      codeOff: () => { need_(admin); const m = table_('Members').find(r => r.Id === b.id); if (!m) return { ok: false, error: 'Person not found.' }; const c = parse_(m.Code, {}); c.on = false; update_('Members', m.Id, { Code: JSON.stringify(c) }); return { ok: true }; },
      setRole: () => { need_(admin); return setRole_(me, b); },
      removeComment: () => removeComment_(me, admin, b),
      bulk: () => { need_(admin); return bulk_(b); },
      books: () => books_(me, admin),
      bookSave: () => bookSave_(me, admin, b),
      bookDelete: () => bookDelete_(me, admin, b),
      bookCopy: () => bookCopy_(me, admin, b),
      bookApprove: () => { need_(admin); const bk = table_('Books').find(r => r.Id === b.id); if (bk) update_('Books', bk.Id, { Status: 'live' }); return books_(me, admin); },
      recipeSave: () => recipeSave_(me, admin, b),
      recipeDelete: () => recipeDelete_(me, admin, b),
      plans: () => plans_(me, admin),
      planSave: () => planSave_(me, admin, b),
      planDelete: () => planDelete_(me, admin, b),
      planCopy: () => planCopy_(me, admin, b),
      planNote: () => planNote_(me, admin, b),
      planNoteRm: () => planNoteRm_(me, admin, b),
      schedSave: () => schedSave_(me, admin, b)
    }[b.action];
    if (!fn) return json_({ ok: false, error: 'Unknown action' });
    const out = fn();
    if (out.left || out.raw) return json_(out);
    return json_(out.ok === false ? out : Object.assign(load_(me, admin), out, { ok: true }));
  } catch (err) {
    return json_({ ok: false, error: String(err.message || err) });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

/* ---------- actions ---------- */
function login_(b) {
  const name = String(b.name || '').trim().toLowerCase(), pin = String(b.pin || '').trim();
  const m = pin && table_('Members').find(r => String(r.Name).trim().toLowerCase() === name && r.Status !== 'pending' && String(r.PIN).trim() === pin);
  if (!m) {
    const p = table_('Members').find(r => String(r.Name).trim().toLowerCase() === name && r.Status === 'pending');
    return { ok: false, error: p ? 'Your request is waiting for the hub owner. You will get a PIN from them.' : 'That name and PIN did not match.' };
  }
  let token = m.Token;
  if (!token) { token = Utilities.getUuid(); update_('Members', m.Id, { Token: token }); }
  return { ok: true, token: token, mustChange: isTrue_(m.MustChange) };
}

function join_(b) {
  const s = getSettings_();
  const code = String(s.joinCode || '').trim();
  if (code && String(b.code || '').trim().toLowerCase() !== code.toLowerCase()) return { ok: false, error: 'That join code is not right. Ask the hub owner for it.' };
  const name = clip_(b.name, 30);
  if (name.length < 2) return { ok: false, error: 'Add your name.' };
  if (table_('Members').some(m => String(m.Name).trim().toLowerCase() === name.toLowerCase())) return { ok: false, error: 'That name is taken. Try adding your last initial.' };
  append_('Members', { Id: id_(), Name: name, PIN: '', Role: 'member', Color: '#2f6f8f', Pattern: 'plain', Joined: new Date(), Status: 'pending', Note: clip_(b.note, 140) });
  return { ok: true };
}

function approveMember_(b) {
  const m = table_('Members').find(r => r.Id === b.id);
  if (!m) return { ok: false, error: 'That request is gone.' };
  const pin = newPin_();
  update_('Members', m.Id, { Status: 'active', PIN: pin, MustChange: true, Token: '', Role: ['owner', 'grownup', 'member'].indexOf(b.role) >= 0 ? b.role : 'member' });
  return { ok: true, pinFor: { id: m.Id, name: m.Name, pin: pin } };
}

function resetPin_(b) {
  const m = table_('Members').find(r => r.Id === b.id);
  if (!m) return { ok: false, error: 'Person not found.' };
  const pin = newPin_();
  update_('Members', m.Id, { PIN: pin, MustChange: true, Token: '' });
  return { ok: true, pinFor: { id: m.Id, name: m.Name, pin: pin } };
}

function changePin_(me, b) {
  const pin = String(b.pin || '').trim();
  if (!/^\d{4,8}$/.test(pin)) return { ok: false, error: 'Use 4 to 8 numbers.' };
  if (!isTrue_(me.MustChange) && String(b.oldPin || '').trim() !== String(me.PIN).trim()) return { ok: false, error: 'Your current PIN is not right.' };
  update_('Members', me.Id, { PIN: pin, MustChange: false });
  return { ok: true, changed: true };
}

function load_(me, admin) {
  const s = getSettings_();
  let f = {}; try { f = JSON.parse(s.features || '{}'); } catch (x) {}
  const posts = table_('Posts')
    .filter(p => p.Status !== 'pending' || p.UserId === me.Id || admin)
    .map(p => ({ id: p.Id, uid: p.UserId, kind: p.Kind, to: p.To || 'all', title: p.Title, text: p.Text, photoId: p.PhotoId, ts: Number(p.Ts) || 0, status: p.Status || 'live', paper: p.Paper || '', media: !!p.MediaId, mediaType: p.MediaType || '', seconds: Number(p.MediaSec) || 0, stickers: String(p.PostStickers || '').split(',').filter(String), reacts: String(p.Reacts || '').split(',').filter(String) }))
    .sort((a, b) => b.ts - a.ts).slice(0, 300);
  const ids = new Set(posts.map(p => p.id));
  return {
    ok: true,
    settings: { title: s.title, tagline: s.tagline, version: s.version || 'friends', approval: String(s.approval) === 'true', f: f, look: parse_(s.look, {}), joinCode: admin ? String(s.joinCode || '') : undefined },
    me: { id: me.Id, name: me.Name, role: me.Role, mustChange: isTrue_(me.MustChange), prefs: parse_(me.Prefs, {}) },
    members: table_('Members').filter(m => admin || m.Status !== 'pending').map(m => ({
      id: m.Id, name: m.Name, role: m.Role, color: m.Color || '#2f6f8f', pattern: m.Pattern || 'plain',
      stickers: String(m.Stickers || '').split(',').filter(String), mood: m.Mood, bio: m.Bio, photoId: m.PhotoId,
      bannerId: m.BannerId, font: m.Font || '', faves: parse_(m.Faves, []),
      status: m.Status === 'pending' ? 'pending' : 'active', note: admin ? m.Note : undefined, code: parse_(m.Code, undefined), joined: admin ? (new Date(m.Joined).getTime() || 0) : undefined, mustChange: admin ? isTrue_(m.MustChange) : undefined
    })),
    posts: posts,
    comments: table_('Comments').filter(c => ids.has(c.PostId)).map(c => ({ id: c.Id, postId: c.PostId, uid: c.UserId, text: c.Text, ts: Number(c.Ts) || 0 })),
    reacts: table_('Reactions').filter(r => ids.has(r.PostId)).map(r => ({ id: r.Id, postId: r.PostId, uid: r.UserId, r: r.Reaction }))
  };
}

function newPost_(me, admin, b) {
  const s = getSettings_();
  const kind = ['photo', 'video', 'voice'].indexOf(b.kind) >= 0 ? b.kind : 'letter';
  let photoId = '', media = null;
  if (kind === 'photo') {
    if (!b.photo) return { ok: false, error: 'Pick a photo.' };
    photoId = savePhoto_(b.photo, me.Name);
  }
  if (kind === 'video' || kind === 'voice') {
    media = saveMedia_(b.media, kind, me.Name);
    if (media.error) return { ok: false, error: media.error };
  }
  append_('Posts', {
    Id: id_(), UserId: me.Id, Kind: kind, To: b.to || 'all',
    Title: clip_(b.title, 80), Text: clip_(b.text, 4000), PhotoId: photoId, Ts: Date.now(),
    Reacts: okReacts_(b.reacts), Paper: PAPERS.indexOf(b.paper) >= 0 ? b.paper : '', PostStickers: (b.stickers || []).filter(okSticker_).slice(0, 3).join(','),
    MediaId: media ? media.id : '', MediaType: media ? media.type : '', MediaSec: media ? Math.max(0, Math.min(600, Math.round(Number(b.seconds) || 0))) : '',
    Status: String(s.approval) === 'true' && !admin ? 'pending' : 'live'
  });
  return { ok: true };
}

function react_(me, b) {
  if (!okSticker_(b.r)) return { ok: false, error: 'That reaction is not available.' };
  const rid = b.postId + '__' + me.Id;
  const cur = table_('Reactions').find(r => r.Id === rid);
  if (cur && cur.Reaction === b.r) remove_('Reactions', rid);
  else if (cur) update_('Reactions', rid, { Reaction: b.r });
  else append_('Reactions', { Id: rid, PostId: b.postId, UserId: me.Id, Reaction: b.r });
  return { ok: true };
}

function comment_(me, b) {
  const t = clip_(b.text, 300);
  if (!t) return { ok: false, error: 'Write something first.' };
  append_('Comments', { Id: id_(), PostId: b.postId, UserId: me.Id, Text: t, Ts: Date.now() });
  return { ok: true };
}

function removePost_(me, admin, b) {
  const p = table_('Posts').find(r => r.Id === b.postId);
  if (!p) return { ok: true };
  need_(admin || p.UserId === me.Id);
  if (p.PhotoId) { try { DriveApp.getFileById(p.PhotoId).setTrashed(true); } catch (x) {} }
  if (p.MediaId) trashFile_(p.MediaId);
  remove_('Posts', p.Id);
  table_('Comments').filter(c => c.PostId === p.Id).forEach(c => remove_('Comments', c.Id));
  table_('Reactions').filter(r => r.PostId === p.Id).forEach(r => remove_('Reactions', r.Id));
  return { ok: true };
}

function saveProfile_(me, b) {
  const patch = {
    Color: String(b.color || '#2f6f8f').slice(0, 9), Pattern: String(b.pattern || 'plain').slice(0, 12),
    Stickers: (b.stickers || []).filter(okSticker_).slice(0, 6).join(','), Mood: clip_(b.mood, 30), Bio: clip_(b.bio, 240),
    Font: FONTS.indexOf(b.font) >= 0 ? b.font : '',
    Faves: JSON.stringify((Array.isArray(b.faves) ? b.faves : []).slice(0, 3).map(x => ({ label: clip_(x && x.label, 24), value: clip_(x && x.value, 60) })).filter(x => x.label || x.value))
  };
  if (b.banner) {
    if (me.BannerId) trashFile_(me.BannerId);
    patch.BannerId = savePhoto_(b.banner, me.Name + ' banner');
  }
  if (b.noBanner && me.BannerId) { trashFile_(me.BannerId); patch.BannerId = ''; }
  if (b.photo) {
    if (me.PhotoId) { try { DriveApp.getFileById(me.PhotoId).setTrashed(true); } catch (x) {} }
    patch.PhotoId = savePhoto_(b.photo, me.Name + ' profile');
  }
  update_('Members', me.Id, patch);
  return { ok: true };
}

function saveSettings_(b) {
  setSetting_('title', clip_(b.title, 40) || 'Teacher Hub');
  setSetting_('tagline', clip_(b.tagline, 80));
  setSetting_('version', ['friends', 'kids', 'family'].indexOf(b.version) >= 0 ? b.version : 'friends');
  setSetting_('approval', b.approval ? 'true' : 'false');
  setSetting_('features', JSON.stringify(b.f || {}));
  if (b.joinCode !== undefined) setSetting_('joinCode', clip_(b.joinCode, 20));
  if (b.look && typeof b.look === 'object') { const j = JSON.stringify(b.look); if (j.length > 40000) return { ok: false, error: 'That look is too big to save.' }; setSetting_('look', j); }
  return { ok: true };
}

function addMember_(b) {
  const name = clip_(b.name, 30);
  if (!name) return { ok: false, error: 'Add a name.' };
  if (table_('Members').some(m => String(m.Name).trim().toLowerCase() === name.toLowerCase())) return { ok: false, error: 'Someone already has that name.' };
  const id = id_(), pin = newPin_();
  append_('Members', { Id: id, Name: name, PIN: pin, Role: ['owner', 'grownup', 'member'].indexOf(b.role) >= 0 ? b.role : 'member', Color: '#2f6f8f', Pattern: 'plain', Joined: new Date(), Status: 'active', MustChange: true });
  return { ok: true, pinFor: { id: id, name: name, pin: pin } };
}

/* ---------- reactions per post, custom code, admin tools ---------- */
function okReacts_(list) { return (Array.isArray(list) ? list : []).filter(okSticker_).slice(0, 6).join(','); }
function postReacts_(me, admin, b) {
  const p = table_('Posts').find(r => r.Id === b.postId);
  if (!p) return { ok: false, error: 'That post is gone.' };
  need_(admin || p.UserId === me.Id);
  update_('Posts', p.Id, { Reacts: okReacts_(b.reacts) });
  return { ok: true };
}
const CODE_MAX = 30000;
function saveCode_(me, b) {
  const c = b.code || {};
  const code = { html: String(c.html || ''), css: String(c.css || ''), js: String(c.js || ''), on: !!c.on };
  if (code.html.length + code.css.length + code.js.length > CODE_MAX) return { ok: false, error: 'That is over ' + CODE_MAX + ' characters.' };
  update_('Members', me.Id, { Code: JSON.stringify(code) });
  return { ok: true };
}
function setRole_(me, b) {
  const roles = ['owner', 'grownup', 'member'];
  const m = table_('Members').find(r => r.Id === b.id);
  if (!m) return { ok: false, error: 'Person not found.' };
  if (m.Id === me.Id) return { ok: false, error: 'You cannot change your own role.' };
  if (roles.indexOf(b.role) < 0) return { ok: false, error: 'Pick a role.' };
  if ((b.role === 'owner' || m.Role === 'owner') && me.Role !== 'owner') return { ok: false, error: 'Only an owner can add or remove owners.' };
  update_('Members', m.Id, { Role: b.role });
  return { ok: true };
}
function removeComment_(me, admin, b) {
  const c = table_('Comments').find(r => r.Id === b.id);
  if (!c) return { ok: true };
  need_(admin || c.UserId === me.Id);
  remove_('Comments', c.Id);
  return { ok: true };
}
function bulk_(b) {
  const ids = new Set((Array.isArray(b.ids) ? b.ids : []).map(String));
  if (b.op === 'approve') { table_('Posts').filter(p => ids.has(String(p.Id)) && p.Status === 'pending').forEach(p => update_('Posts', p.Id, { Status: 'live' })); return { ok: true }; }
  if (b.op === 'remove') {
    table_('Posts').filter(p => ids.has(String(p.Id))).forEach(p => { if (p.PhotoId) trashFile_(p.PhotoId); if (p.MediaId) trashFile_(p.MediaId); });
    keepRows_('Posts', r => !ids.has(String(r.Id)));
    keepRows_('Comments', r => !ids.has(String(r.PostId)));
    keepRows_('Reactions', r => !ids.has(String(r.PostId)));
    return { ok: true };
  }
  return { ok: false, error: 'Unknown bulk action.' };
}

/* ---------- leaving / removing a person ---------- */
function leave_(me) {
  if (me.Role === 'owner' && !table_('Members').some(m => m.Id !== me.Id && m.Role === 'owner' && m.Status !== 'pending')) {
    return { ok: false, error: 'You are the only owner. Make someone else an owner first (in the Members tab), then you can leave.' };
  }
  purgeMember_(me.Id);
  return { ok: true, left: true };
}

/* Deletes a person and everything tied to them: their posts (and those posts' photos, comments and
   reactions), their comments and reactions on other posts, their profile picture, and their Members row.
   Photos go to the Drive trash of the account that runs this script. */
function purgeMember_(id) {
  const posts = table_('Posts').filter(p => p.UserId === id);
  const postIds = new Set(posts.map(p => p.Id));
  posts.forEach(p => { if (p.PhotoId) trashFile_(p.PhotoId); if (p.MediaId) trashFile_(p.MediaId); });
  const m = table_('Members').find(r => r.Id === id);
  if (m && m.PhotoId) trashFile_(m.PhotoId);
  if (m && m.BannerId) trashFile_(m.BannerId);
  keepRows_('Posts', r => r.UserId !== id);
  keepRows_('Comments', r => r.UserId !== id && !postIds.has(r.PostId));
  keepRows_('Reactions', r => r.UserId !== id && !postIds.has(r.PostId));
  keepRows_('Members', r => r.Id !== id);
  /* cookbooks: their own books (and every recipe in them), recipes they added to other books, and their spot as a helper */
  const mine = new Set(table_('Books').filter(bk => bk.OwnerId === id).map(bk => bk.Id));
  table_('Books').filter(bk => mine.has(bk.Id) && bk.CoverId).forEach(bk => trashFile_(bk.CoverId));
  table_('Recipes').filter(r => (mine.has(r.BookId) || r.UserId === id) && r.PhotoId).forEach(r => trashFile_(r.PhotoId));
  keepRows_('Recipes', r => !mine.has(r.BookId) && r.UserId !== id);
  keepRows_('Books', r => !mine.has(r.Id));
  table_('Books').filter(bk => String(bk.Helpers || '').split(',').indexOf(id) >= 0)
    .forEach(bk => update_('Books', bk.Id, { Helpers: String(bk.Helpers).split(',').filter(x => x && x !== id).join(',') }));
  /* plans: their own plans (with every note and calendar spot on them), their notes and calendar, their spot as a helper */
  const myPlans = new Set(table_('Plans').filter(p => p.OwnerId === id).map(p => p.Id));
  keepRows_('PlanNotes', r => r.UserId !== id && !myPlans.has(r.PlanId));
  keepRows_('Sched', r => r.UserId !== id && !myPlans.has(r.PlanId));
  keepRows_('Plans', r => !myPlans.has(r.Id));
  table_('Plans').filter(p => String(p.Helpers || '').split(',').indexOf(id) >= 0)
    .forEach(p => update_('Plans', p.Id, { Helpers: String(p.Helpers).split(',').filter(x => x && x !== id).join(',') }));
}
function trashFile_(fileId) { try { DriveApp.getFileById(fileId).setTrashed(true); } catch (x) {} }
/* rewrites a tab keeping only the rows that pass the test */
function keepRows_(name, test) {
  const sh = sheet_(name), v = sh.getDataRange().getValues();
  const h = v.shift() || [];
  const keep = v.filter(r => { if (r[0] === '') return false; const o = {}; h.forEach((k, i) => o[k] = r[i]); return test(o); });
  if (v.length) sh.getRange(2, 1, v.length, h.length).clearContent();
  if (keep.length) sh.getRange(2, 1, keep.length, h.length).setValues(keep);
}

/* ---------- videos and voice messages ----------
   Kept PRIVATE in the Drive folder (not shared by link). The site plays them through media_(),
   which only hands out files that belong to a post this person is allowed to see. */
const MEDIA_TYPES = { video: ['video/webm', 'video/mp4', 'video/quicktime'], voice: ['audio/webm', 'audio/mp4', 'audio/mpeg', 'audio/ogg', 'audio/x-m4a', 'audio/wav', 'video/webm'] };
function saveMedia_(dataUrl, kind, who) {
  const m = /^data:([\w\/.+-]+)(;[^,]*)?,/.exec(String(dataUrl || ''));
  if (!m) return { error: kind === 'video' ? 'Record or pick a video first.' : 'Record or pick a voice message first.' };
  const type = m[1].toLowerCase();
  if (MEDIA_TYPES[kind].indexOf(type) < 0) return { error: 'That kind of file cannot be posted here.' };
  const b64 = String(dataUrl).slice(String(dataUrl).indexOf(',') + 1);
  if (b64.length > 34000000) return { error: 'That is too long to send. Try something shorter.' };
  const ext = { 'video/webm': '.webm', 'video/mp4': '.mp4', 'video/quicktime': '.mov', 'audio/webm': '.webm', 'audio/mp4': '.m4a', 'audio/x-m4a': '.m4a', 'audio/mpeg': '.mp3', 'audio/ogg': '.ogg', 'audio/wav': '.wav' }[type] || '';
  const s = getSettings_();
  const folder = s.photoFolderId ? DriveApp.getFolderById(s.photoFolderId) : DriveApp.createFolder('Teacher Hub Photos');
  const file = folder.createFile(Utilities.newBlob(Utilities.base64Decode(b64), type, (who || 'someone') + ' ' + kind + ' ' + new Date().toISOString().slice(0, 10) + ext));
  return { id: file.getId(), type: type };
}
function media_(me, admin, b) {
  const p = table_('Posts').find(r => r.Id === b.postId && r.MediaId);
  if (!p) return { ok: false, error: 'That recording is gone.' };
  if (p.Status === 'pending' && !admin && p.UserId !== me.Id) return { ok: false, error: 'That recording is waiting for approval.' };
  const blob = DriveApp.getFileById(p.MediaId).getBlob();
  return { ok: true, raw: true, mime: p.MediaType || blob.getContentType(), data: Utilities.base64Encode(blob.getBytes()) };
}

/* ---------- photos ---------- */
function savePhoto_(dataUrl, who) {
  const s = getSettings_();
  const folder = s.photoFolderId ? DriveApp.getFolderById(s.photoFolderId) : DriveApp.createFolder('Teacher Hub Photos');
  const b64 = String(dataUrl).split(',').pop();
  const png = /^data:image\/png/.test(String(dataUrl));
  const blob = Utilities.newBlob(Utilities.base64Decode(b64), png ? 'image/png' : 'image/jpeg', (who || 'photo') + ' ' + new Date().toISOString().slice(0, 10) + (png ? '.png' : '.jpg'));
  const file = folder.createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return file.getId();
}

/* ---------- sheet helpers ---------- */
function sheet_(name) { return book_().getSheetByName(name); }
function table_(name) {
  const v = sheet_(name).getDataRange().getValues();
  const h = v.shift() || [];
  return v.filter(r => r[0] !== '').map(r => { const o = {}; h.forEach((k, i) => o[k] = r[i]); return o; });
}
function append_(name, obj) { sheet_(name).appendRow(TABS[name].map(k => obj[k] === undefined ? '' : obj[k])); }
function rowOf_(name, id) {
  const ids = sheet_(name).getRange(1, 1, sheet_(name).getLastRow(), 1).getValues();
  for (let i = 1; i < ids.length; i++) if (String(ids[i][0]) === String(id)) return i + 1;
  return 0;
}
function update_(name, id, patch) {
  const r = rowOf_(name, id); if (!r) return;
  const sh = sheet_(name);
  Object.keys(patch).forEach(k => { const c = TABS[name].indexOf(k); if (c >= 0) sh.getRange(r, c + 1).setValue(patch[k]); });
}
function remove_(name, id) { const r = rowOf_(name, id); if (r) sheet_(name).deleteRow(r); }
function getSettings_() { const o = {}; table_('Settings').forEach(r => o[r.Key] = r.Value); return o; }
function setSetting_(k, v) {
  const sh = sheet_('Settings'), r = rowOf_('Settings', k);
  if (r) sh.getRange(r, 2).setValue(v); else sh.appendRow([k, v]);
}
function memberByToken_(t) { return t ? table_('Members').find(m => m.Token && m.Token === t && m.Status !== 'pending') : null; }
function isTrue_(v) { return v === true || String(v).toUpperCase() === 'TRUE'; }
function newPin_() { return String(Math.floor(1000 + Math.random() * 9000)); }
/* adds any header columns the Members tab is missing (for hubs made with an older version) */
function ensureCols_() {
  ['Books', 'Recipes', 'Plans', 'PlanNotes', 'Sched'].forEach(name => {
    if (sheet_(name)) return;
    const sh = book_().insertSheet(name);
    sh.appendRow(TABS[name]);
    sh.getRange(1, 1, 1, TABS[name].length).setFontWeight('bold').setBackground('#2f6f8f').setFontColor('#ffffff');
    sh.setFrozenRows(1);
  });
  ['Members', 'Posts'].forEach(name => {
    const sh = sheet_(name); if (!sh) return;
    const have = sh.getRange(1, 1, 1, Math.max(1, sh.getLastColumn())).getValues()[0];
    TABS[name].forEach((h, i) => {
      if (have[i] !== h) { sh.getRange(1, i + 1).setValue(h).setFontWeight('bold').setBackground('#2f6f8f').setFontColor('#ffffff'); }
    });
  });
}
function parse_(v, d) { try { return v ? JSON.parse(v) : d; } catch (x) { return d; } }
function need_(ok) { if (!ok) throw new Error('Only a lead teacher or the owner can do that.'); }
function clip_(v, n) { return String(v || '').trim().slice(0, n); }
function id_() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }


/* ---------- 📚 cookbooks (v2.4) ----------
   Privacy, picked by the book's owner:
     private  🔒 only the owner sees it (hub owners and grown-ups don't see it either)
     helpers  👯 the owner and the people they pick; those helpers can add and change recipes
     hub      🌍 published: everyone signed in can read it; picked helpers can still edit
   When the hub has "approve posts first" on, a member's published book waits for a grown-up
   (the owner and helpers still see it meanwhile). Only the owner can change privacy, helpers or delete. */
const BOOK_PRIVACY = ['private', 'helpers', 'hub'];
function helpers_(bk) { return String(bk.Helpers || '').split(',').filter(String); }
function canSeeBook_(me, admin, bk) {
  if (bk.OwnerId === me.Id) return true;
  const p = bk.Privacy || 'private';
  if (p === 'private') return false;
  if (helpers_(bk).indexOf(me.Id) >= 0) return true;
  return p === 'hub' && (bk.Status !== 'pending' || admin);
}
function canEditBook_(me, bk) { return bk.OwnerId === me.Id || ((bk.Privacy || 'private') !== 'private' && helpers_(bk).indexOf(me.Id) >= 0); }
function books_(me, admin) {
  const bks = table_('Books').filter(bk => canSeeBook_(me, admin, bk));
  const ids = new Set(bks.map(bk => bk.Id));
  return {
    ok: true, raw: true,
    books: bks.map(bk => ({
      id: bk.Id, owner: bk.OwnerId, title: bk.Title, emoji: bk.Emoji, intro: bk.Intro, privacy: bk.Privacy || 'private',
      helpers: helpers_(bk), sections: String(bk.Sections || ''), coverId: bk.CoverId, look: parse_(bk.Look, {}),
      status: bk.Status || 'live', ts: Number(bk.Ts) || 0, updated: Number(bk.Updated) || 0, canEdit: canEditBook_(me, bk)
    })).sort((a, b) => b.updated - a.updated),
    recipes: table_('Recipes').filter(r => ids.has(r.BookId)).map(r => ({
      id: r.Id, bookId: r.BookId, uid: r.UserId, name: r.Name, section: r.Section, photoId: r.PhotoId, servings: r.Servings,
      prep: r.Prep, cook: r.Cook, ingredients: r.Ingredients, steps: r.Steps, notes: r.Notes, source: r.Source,
      stickers: String(r.Stickers || '').split(',').filter(String), ord: Number(r.Ord) || 0, ts: Number(r.Ts) || 0
    }))
  };
}
function bookLook_(l) {
  l = l && typeof l === 'object' ? l : {};
  const o = {}, str = (k, n) => { if (l[k] != null) o[k] = clip_(l[k], n); };
  ['theme', 'paper', 'font', 'head'].forEach(k => str(k, 30));
  ['accent', 'bg', 'ink', 'tint'].forEach(k => { if (/^#[0-9a-f]{3,8}$/i.test(String(l[k] || ''))) o[k] = l[k]; });
  if (Array.isArray(l.stickers)) o.stickers = l.stickers.filter(okSticker_).slice(0, 6);
  if (l.hubLook) o.hubLook = true;
  return o;
}
function bookSave_(me, admin, b) {
  const d = b.book || {}, all = table_('Books');
  let bk = d.id ? all.find(r => r.Id === d.id) : null;
  if (d.id && !bk) return { ok: false, error: 'That cookbook is gone.' };
  if (bk && !canEditBook_(me, bk)) return { ok: false, error: 'Only the people working on this cookbook can change it.' };
  const owner = !bk || bk.OwnerId === me.Id;
  const patch = { Title: clip_(d.title, 60) || 'My cookbook', Emoji: clip_(d.emoji, 8) || '📖', Intro: clip_(d.intro, 2000), Sections: clip_(d.sections, 600), Look: JSON.stringify(bookLook_(d.look)), Updated: Date.now() };
  if (d.cover) patch.CoverId = savePhoto_(d.cover, me.Name + ' cookbook cover');
  else if (d.coverId === '') patch.CoverId = '';
  if (owner) {
    const privacy = BOOK_PRIVACY.indexOf(d.privacy) >= 0 ? d.privacy : 'private';
    const ok = new Set(table_('Members').filter(m => m.Status !== 'pending' && m.Id !== me.Id).map(m => m.Id));
    patch.Privacy = privacy;
    patch.Helpers = (Array.isArray(d.helpers) ? d.helpers : []).filter(x => ok.has(x)).slice(0, 30).join(',');
    const approval = String(getSettings_().approval) === 'true';
    const wasLive = bk && (bk.Privacy === 'hub') && bk.Status !== 'pending';
    patch.Status = privacy === 'hub' && approval && !admin && !wasLive ? 'pending' : 'live';
  }
  if (bk) {
    if (patch.CoverId !== undefined && bk.CoverId && patch.CoverId !== bk.CoverId) trashFile_(bk.CoverId);
    update_('Books', bk.Id, patch);
  } else {
    append_('Books', Object.assign({ Id: id_(), OwnerId: me.Id, Ts: Date.now() }, patch));
  }
  const out = books_(me, admin);
  out.savedId = bk ? bk.Id : table_('Books').filter(r => r.OwnerId === me.Id).sort((a, c) => Number(c.Ts) - Number(a.Ts))[0].Id;
  return out;
}
function bookDelete_(me, admin, b) {
  const bk = table_('Books').find(r => r.Id === b.id);
  if (!bk) return books_(me, admin);
  if (bk.OwnerId !== me.Id) return { ok: false, error: 'Only the person who made this cookbook can delete it.' };
  if (bk.CoverId) trashFile_(bk.CoverId);
  table_('Recipes').filter(r => r.BookId === bk.Id && r.PhotoId).forEach(r => trashFile_(r.PhotoId));
  keepRows_('Recipes', r => r.BookId !== bk.Id);
  remove_('Books', bk.Id);
  return books_(me, admin);
}
/* "Make my own copy": a new 🔒 private book for me with copies of the recipes (and their pictures) */
function copyPic_(id, who) {
  if (!id) return '';
  try { const f = DriveApp.getFileById(id).makeCopy(who + ' copy ' + new Date().toISOString().slice(0, 10)); f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); return f.getId(); } catch (x) { return ''; }
}
function bookCopy_(me, admin, b) {
  const bk = table_('Books').find(r => r.Id === b.id);
  if (!bk || !canSeeBook_(me, admin, bk)) return { ok: false, error: 'That cookbook is gone.' };
  const nid = id_(), t = Date.now();
  append_('Books', { Id: nid, OwnerId: me.Id, Title: clip_('My ' + bk.Title, 60), Emoji: bk.Emoji, Intro: bk.Intro, Privacy: 'private', Helpers: '', Sections: bk.Sections, CoverId: copyPic_(bk.CoverId, me.Name), Look: bk.Look, Status: 'live', Ts: t, Updated: t });
  const rows = table_('Recipes').filter(r => r.BookId === bk.Id).map(r => {
    const o = Object.assign({}, r, { Id: id_() + Math.random().toString(36).slice(2, 5), BookId: nid, UserId: me.Id, PhotoId: copyPic_(r.PhotoId, me.Name), Ts: t });
    return TABS.Recipes.map(k => o[k] === undefined ? '' : o[k]);
  });
  if (rows.length) sheet_('Recipes').getRange(sheet_('Recipes').getLastRow() + 1, 1, rows.length, TABS.Recipes.length).setValues(rows);
  const out = books_(me, admin); out.savedId = nid; return out;
}
function recipeSave_(me, admin, b) {
  const d = b.recipe || {};
  const rec = d.id ? table_('Recipes').find(r => r.Id === d.id) : null;
  const bk = table_('Books').find(r => r.Id === (rec ? rec.BookId : d.bookId));
  if (!bk || !canEditBook_(me, bk)) return { ok: false, error: 'Only the people working on this cookbook can add recipes.' };
  if (!clip_(d.name, 80)) return { ok: false, error: 'Give the recipe a name.' };
  const num = v => { const n = Number(v); return isFinite(n) && n > 0 ? Math.round(n) : ''; };
  const patch = {
    Name: clip_(d.name, 80), Section: clip_(d.section, 60), Servings: clip_(d.servings, 20), Prep: num(d.prep), Cook: num(d.cook),
    Ingredients: clip_(d.ingredients, 4000), Steps: clip_(d.steps, 8000), Notes: clip_(d.notes, 2000),
    Source: /^https?:\/\//.test(String(d.source || '')) ? clip_(d.source, 500) : '', Stickers: (d.stickers || []).filter(okSticker_).slice(0, 4).join(',')
  };
  if (d.photo) patch.PhotoId = savePhoto_(d.photo, me.Name + ' recipe');
  else if (d.photoId === '') patch.PhotoId = '';
  if (rec) {
    if (patch.PhotoId !== undefined && rec.PhotoId && patch.PhotoId !== rec.PhotoId) trashFile_(rec.PhotoId);
    update_('Recipes', rec.Id, patch);
  } else append_('Recipes', Object.assign({ Id: id_(), BookId: bk.Id, UserId: me.Id, Ord: Date.now(), Ts: Date.now() }, patch));
  update_('Books', bk.Id, { Updated: Date.now() });
  return books_(me, admin);
}
function recipeDelete_(me, admin, b) {
  const rec = table_('Recipes').find(r => r.Id === b.id);
  if (!rec) return books_(me, admin);
  const bk = table_('Books').find(r => r.Id === rec.BookId);
  if (!bk || !canEditBook_(me, bk)) return { ok: false, error: 'Only the people working on this cookbook can remove recipes.' };
  if (rec.PhotoId) trashFile_(rec.PhotoId);
  remove_('Recipes', rec.Id);
  return books_(me, admin);
}


/* ---------- lesson plans (Teacher Hub v1.0) ----------
   Privacy, picked by the plan's owner (same idea as cookbooks):
     private  only the owner sees it
     helpers  the owner and the teachers they pick; those teachers can edit it too
     hub      everyone signed in can read it; picked teachers can still edit
   Data holds the plan itself: { fields: {Objective, Materials, ...}, links: [{name, link, part, note}] }.
   Sched holds each teacher's own calendar: one row per teacher per plan, Runs = [{s:'2026-12-14', e:'2026-12-16'}, ...]
   (a plan can stop and pick back up, so it can have several runs). Teachers see each other's calendar spots
   only for plans they can already see that aren't private. */
const PLAN_PRIVACY = ['private', 'helpers', 'hub'];
function planHelpers_(p) { return String(p.Helpers || '').split(',').filter(String); }
function canSeePlan_(me, admin, p) {
  if (p.OwnerId === me.Id) return true;
  const v = p.Privacy || 'private';
  if (v === 'private') return false;
  return planHelpers_(p).indexOf(me.Id) >= 0 || v === 'hub';
}
function canEditPlan_(me, p) { return p.OwnerId === me.Id || ((p.Privacy || 'private') !== 'private' && planHelpers_(p).indexOf(me.Id) >= 0); }
function runs_(v) {
  const ok = d => /^\d{4}-\d\d-\d\d$/.test(String(d || ''));
  return (Array.isArray(v) ? v : []).filter(r => r && ok(r.s) && ok(r.e)).map(r => (r.s <= r.e ? { s: r.s, e: r.e } : { s: r.e, e: r.s })).slice(0, 40);
}
function plans_(me, admin) {
  const ps = table_('Plans').filter(p => canSeePlan_(me, admin, p));
  const ids = new Set(ps.map(p => p.Id)), shared = new Set(ps.filter(p => (p.Privacy || 'private') !== 'private').map(p => p.Id));
  return {
    ok: true, raw: true,
    plans: ps.map(p => ({
      id: p.Id, owner: p.OwnerId, title: p.Title, subject: p.Subject, band: p.Band, standards: p.Standards, privacy: p.Privacy || 'private',
      helpers: planHelpers_(p), data: parse_(p.Data, { fields: {}, links: [] }), note: p.Note, ts: Number(p.Ts) || 0, updated: Number(p.Updated) || 0,
      copiedFrom: p.CopiedFrom || '', canEdit: canEditPlan_(me, p)
    })).sort((a, b) => b.updated - a.updated),
    notes: table_('PlanNotes').filter(n => ids.has(n.PlanId)).map(n => ({ id: n.Id, planId: n.PlanId, uid: n.UserId, text: n.Text, ts: Number(n.Ts) || 0 })),
    sched: table_('Sched').filter(r => r.UserId === me.Id ? ids.has(r.PlanId) : shared.has(r.PlanId))
      .map(r => ({ id: r.Id, uid: r.UserId, planId: r.PlanId, runs: runs_(parse_(r.Runs, [])), color: r.Color || '' }))
  };
}
function planSave_(me, admin, b) {
  const d = b.plan || {}, all = table_('Plans');
  let p = d.id ? all.find(r => r.Id === d.id) : null;
  if (d.id && !p) return { ok: false, error: 'That plan is gone.' };
  if (p && !canEditPlan_(me, p)) return { ok: false, error: 'Only the teachers working on this plan can change it.' };
  const data = d.data && typeof d.data === 'object' ? d.data : { fields: {}, links: [] };
  const fields = {}, links = [];
  Object.keys(data.fields || {}).slice(0, 40).forEach(k => { fields[clip_(k, 40)] = clip_(data.fields[k], 6000); });
  (Array.isArray(data.links) ? data.links : []).slice(0, 60).forEach(l => {
    if (!l || !/^https?:\/\//.test(String(l.link || ''))) return;
    links.push({ name: clip_(l.name, 120) || 'Link', link: clip_(l.link, 800), part: clip_(l.part, 40), note: clip_(l.note, 300) });
  });
  const json = JSON.stringify({ fields: fields, links: links });
  if (json.length > 45000) return { ok: false, error: 'This plan is too long to save in one piece. Try shortening a section.' };
  const patch = { Title: clip_(d.title, 120) || 'Untitled plan', Subject: clip_(d.subject, 60), Band: clip_(d.band, 20), Standards: clip_(d.standards, 1500), Data: json, Note: clip_(d.note, 1000), Updated: Date.now() };
  if (!p || p.OwnerId === me.Id) {
    const ok = new Set(table_('Members').filter(m => m.Status !== 'pending' && m.Id !== me.Id).map(m => m.Id));
    patch.Privacy = PLAN_PRIVACY.indexOf(d.privacy) >= 0 ? d.privacy : 'private';
    patch.Helpers = (Array.isArray(d.helpers) ? d.helpers : []).filter(x => ok.has(x)).slice(0, 40).join(',');
  }
  let id;
  if (p) { update_('Plans', p.Id, patch); id = p.Id; }
  else { id = id_(); append_('Plans', Object.assign({ Id: id, OwnerId: me.Id, Status: 'live', Ts: Date.now() }, patch)); }
  if (Array.isArray(d.runs)) schedSave_(me, admin, { planId: id, runs: d.runs, color: d.color, quiet: true });
  const out = plans_(me, admin); out.savedId = id; return out;
}
function planDelete_(me, admin, b) {
  const p = table_('Plans').find(r => r.Id === b.id);
  if (!p) return plans_(me, admin);
  if (p.OwnerId !== me.Id && !admin) return { ok: false, error: 'Only the teacher who made this plan can delete it.' };
  keepRows_('PlanNotes', r => r.PlanId !== p.Id);
  keepRows_('Sched', r => r.PlanId !== p.Id);
  remove_('Plans', p.Id);
  return plans_(me, admin);
}
function planCopy_(me, admin, b) {
  const p = table_('Plans').find(r => r.Id === b.id);
  if (!p || !canSeePlan_(me, admin, p)) return { ok: false, error: 'That plan is gone.' };
  const nid = id_(), t = Date.now();
  append_('Plans', { Id: nid, OwnerId: me.Id, Title: clip_(p.Title, 110) + ' (my copy)', Subject: p.Subject, Band: p.Band, Standards: p.Standards, Privacy: 'private', Helpers: '', Data: p.Data, Note: '', Status: 'live', Ts: t, Updated: t, CopiedFrom: p.Id });
  const out = plans_(me, admin); out.savedId = nid; return out;
}
function planNote_(me, admin, b) {
  const p = table_('Plans').find(r => r.Id === b.id);
  if (!p || !canSeePlan_(me, admin, p)) return { ok: false, error: 'That plan is gone.' };
  const text = clip_(b.text, 2000); if (!text) return { ok: false, error: 'Write something first.' };
  append_('PlanNotes', { Id: id_(), PlanId: p.Id, UserId: me.Id, Text: text, Ts: Date.now() });
  return plans_(me, admin);
}
function planNoteRm_(me, admin, b) {
  const n = table_('PlanNotes').find(r => r.Id === b.id);
  if (n && (n.UserId === me.Id || admin)) remove_('PlanNotes', n.Id);
  return plans_(me, admin);
}
function schedSave_(me, admin, b) {
  const p = table_('Plans').find(r => r.Id === b.planId);
  if (!p || !canSeePlan_(me, admin, p)) return { ok: false, error: 'That plan is gone.' };
  const runs = runs_(b.runs), color = /^[a-z]{2,10}$/.test(String(b.color || '')) ? b.color : '';
  const row = table_('Sched').find(r => r.UserId === me.Id && r.PlanId === p.Id);
  if (!runs.length) { if (row) remove_('Sched', row.Id); }
  else if (row) update_('Sched', row.Id, { Runs: JSON.stringify(runs), Color: color, Updated: Date.now() });
  else append_('Sched', { Id: id_(), UserId: me.Id, PlanId: p.Id, Runs: JSON.stringify(runs), Color: color, Updated: Date.now() });
  return b.quiet ? { ok: true } : plans_(me, admin);
}
