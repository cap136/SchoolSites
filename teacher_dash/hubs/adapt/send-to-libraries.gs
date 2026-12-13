/**
 * ADAPT → LIBRARIES (receiver)
 * Lets the 📤 Send button in Adapt Studio save an adapted worksheet as a PDF
 * in your Google Drive and add it to your Lesson Plan Library and your
 * Resource Library sheets, in one tap.
 *
 * SET UP ONCE
 * 1. Go to script.google.com → New project. Name it "Adapt Send".
 * 2. Delete what's there, paste this whole file, and click 💾 Save.
 * 3. Pick "setup" in the function menu at the top and click ▶ Run.
 *    Allow the permissions it asks for (Drive and Sheets, your account only).
 *    The log at the bottom shows your SEND KEY. Copy it.
 * 4. Deploy → New deployment → ⚙️ Web app.
 *    Execute as: Me.  Who has access: Anyone.  → Deploy. Copy the Web app URL.
 * 5. In Adapt Studio → ⚙️ Settings → 📤 Send to libraries, paste the
 *    Web app URL and the Send key. Paste your Lesson Plan Library and
 *    Resource Library sheet links there too (you can swap them any time).
 *
 * "Anyone" only means the Send button can reach this script. Nothing is
 * shared: every request must carry your Send key, and it only adds to the
 * sheets and folder you pick. Run "newKey" to change the key any time.
 */

var FOLDER_NAME = 'Adapted Resources';

function setup() {
  var p = PropertiesService.getScriptProperties();
  if (!p.getProperty('KEY')) p.setProperty('KEY', makeKey_());
  folder_();
  Logger.log('Your SEND KEY: ' + p.getProperty('KEY'));
  Logger.log('PDFs are saved in the Drive folder "' + FOLDER_NAME + '".');
}
function newKey() {
  PropertiesService.getScriptProperties().setProperty('KEY', makeKey_());
  Logger.log('Your NEW SEND KEY: ' + PropertiesService.getScriptProperties().getProperty('KEY'));
}
function makeKey_() { return Utilities.getUuid().replace(/-/g, '').slice(0, 20); }
function folder_(name) {
  name = name || FOLDER_NAME;
  var id = PropertiesService.getScriptProperties().getProperty('FOLDER_' + name);
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  var it = DriveApp.getFoldersByName(name), f = it.hasNext() ? it.next() : DriveApp.createFolder(name);
  PropertiesService.getScriptProperties().setProperty('FOLDER_' + name, f.getId());
  return f;
}
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function okKey_(k) { var real = PropertiesService.getScriptProperties().getProperty('KEY'); return real && k === real; }

/* GET: check the connection, or list the lessons in a Lesson Plan Library */
function doGet(e) {
  var q = e.parameter || {};
  if (!okKey_(q.key)) return out_({ ok: false, error: 'The Send key does not match. Copy it again from the script log.' });
  if (q.lpl) {
    try {
      var sh = SpreadsheetApp.openByUrl(q.lpl).getSheetByName('Lesson Plans');
      if (!sh) return out_({ ok: true, plans: [] });
      var v = sh.getDataRange().getDisplayValues(), h = v[0], iId = h.indexOf('Plan ID'), iT = h.indexOf('Title'), iD = h.indexOf('Date'), iS = h.indexOf('Status');
      var plans = v.slice(1).filter(function (r) { return r[iId]; }).map(function (r) { return { id: r[iId], title: r[iT], date: iD > -1 ? r[iD] : '', status: iS > -1 ? r[iS] : '' }; });
      return out_({ ok: true, plans: plans.reverse() });
    } catch (err) { return out_({ ok: false, error: 'Could not open the Lesson Plan Library: ' + err.message }); }
  }
  return out_({ ok: true, folder: folder_().getUrl(), name: FOLDER_NAME });
}

/* POST: save the PDF and add the rows */
function doPost(e) {
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var d = JSON.parse(e.postData.contents);
    if (!okKey_(d.key)) return out_({ ok: false, error: 'The Send key does not match.' });
    var res = { ok: true, done: [] }, link = d.link || '';
    if (d.pdf) {
      var bytes = Utilities.base64Decode(String(d.pdf).replace(/^data:[^,]*base64,/, ''));
      var name = (d.fileName || d.title || 'Adapted worksheet').replace(/[\\\/:*?"<>|]+/g, ' ').trim() + '.pdf';
      var f = folder_(d.folder || FOLDER_NAME).createFile(Utilities.newBlob(bytes, 'application/pdf', name));
      if (d.description) f.setDescription(d.description);
      if (d.shareAnyone) f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      link = f.getUrl(); res.pdf = link; res.done.push('Drive');
    }
    if (d.lpl) { var r1 = addResource_(d.lpl, d, link); res.lpl = r1; res.done.push('Lesson Plan Library');
      if (d.planId) { addToPlan_(d.lpl, d, r1.id, link); res.done.push('Lesson ' + d.planId); } }
    if (d.res && d.res !== d.lpl) { res.res = addResource_(d.res, d, link); res.done.push('Resource Library'); }
    return out_(res);
  } catch (err) {
    return out_({ ok: false, error: err.message });
  } finally { lock.releaseLock(); }
}

/* add one row to "All Resources", matching columns by their header names */
function addResource_(url, d, link) {
  var ss = SpreadsheetApp.openByUrl(url), sh = ss.getSheetByName('All Resources') || ss.getSheets()[0];
  var h = sh.getRange(1, 1, 1, sh.getLastColumn()).getDisplayValues()[0];
  var idCol = h.indexOf('ID'), next = 'R0001';
  if (idCol > -1 && sh.getLastRow() > 1) {
    var ids = sh.getRange(2, idCol + 1, sh.getLastRow() - 1, 1).getDisplayValues().map(function (r) { return r[0]; });
    var n = ids.reduce(function (m, x) { var k = /^R(\d+)$/.exec(x); return k ? Math.max(m, +k[1]) : m; }, 0);
    next = 'R' + ('000' + (n + 1)).slice(-4);
  }
  var val = {
    'ID': next, 'Resource Name': d.title || 'Adapted worksheet', 'Name': d.title || 'Adapted worksheet',
    'Source': 'Adapt Studio', 'Link': link, 'Category': d.category || d.subject || 'Adapted', 'Type': 'Adapted worksheet',
    'Subcategory': d.subcategory || 'Adapted', 'Topic': d.subject || '', 'Grade Level': d.grade || '', 'Cost': 'Free',
    'Season/Theme': d.theme || '', 'Description': d.description || '', 'Grade Bands': d.gradeBands || '', 'Subject': d.subject || '',
    'Skill': d.skill || '', 'Ohio Standards': d.standards || '', 'Extended Standards': d.extStandards || '', 'SEL Standards': d.sel || '',
    'Alignment': d.alignment || 'Adapted', 'Show on Site': d.showOnSite === false ? 'FALSE' : 'TRUE',
    'Date Added': Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd'), 'Tags': (d.tags || []).join(', ')
  };
  sh.appendRow(h.map(function (c) { return val.hasOwnProperty(c) ? val[c] : ''; }));
  return { id: next, sheet: ss.getName() };
}
function addToPlan_(url, d, resId, link) {
  var ss = SpreadsheetApp.openByUrl(url), sh = ss.getSheetByName('Plan Resources');
  if (!sh) return;
  var h = sh.getRange(1, 1, 1, sh.getLastColumn()).getDisplayValues()[0];
  var order = sh.getDataRange().getDisplayValues().filter(function (r) { return r[0] === d.planId; }).length + 1;
  var val = { 'Plan ID': d.planId, 'Resource ID': resId, 'Resource Name': d.title || 'Adapted worksheet', 'Link': link,
    'Lesson Part': d.lessonPart || 'Independent Practice', 'Order': order, 'Note': d.note || 'Adapted in Adapt Studio' };
  sh.appendRow(h.map(function (c) { return val.hasOwnProperty(c) ? val[c] : ''; }));
}
