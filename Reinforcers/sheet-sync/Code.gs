/**
 * Reinforcers site – Sheet Sync
 * Paste this into Extensions > Apps Script of a NEW, blank Google Sheet,
 * then Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).
 * The site saves your boards, your own tokens and your settings into a tab called "Site Data".
 */
var TAB = 'Site Data';
var CHUNK = 45000; // a cell holds up to 50,000 characters, so long data is split across rows

function doGet(e) {
  return json_(read_());
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var incoming = JSON.parse(e.postData.contents || '{}');
    var current = read_();
    // Keep whichever copy is newer, so an old phone can't overwrite newer changes.
    if (current.data && current.updatedAt && incoming.updatedAt && current.updatedAt > incoming.updatedAt) {
      return json_({ ok: true, kept: 'sheet', updatedAt: current.updatedAt, data: current.data });
    }
    write_(incoming);
    return json_({ ok: true, kept: 'site', updatedAt: incoming.updatedAt });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(TAB);
  if (!sh) {
    sh = ss.insertSheet(TAB);
    sh.getRange('A1:B1').setValues([['Saved', 'Data (do not edit — the Reinforcers site writes here)']]).setFontWeight('bold');
    sh.setColumnWidth(2, 600);
  }
  return sh;
}

function read_() {
  var sh = sheet_();
  var last = sh.getLastRow();
  if (last < 2) return { ok: true, data: null, updatedAt: 0 };
  var rows = sh.getRange(2, 1, last - 1, 2).getValues();
  var text = rows.map(function (r) { return r[1]; }).join('');
  if (!text) return { ok: true, data: null, updatedAt: 0 };
  var obj = JSON.parse(text);
  return { ok: true, data: obj.data, updatedAt: obj.updatedAt || 0 };
}

function write_(obj) {
  var sh = sheet_();
  var text = JSON.stringify(obj);
  var parts = [];
  for (var i = 0; i < text.length; i += CHUNK) parts.push(text.slice(i, i + CHUNK));
  var last = sh.getLastRow();
  if (last >= 2) sh.getRange(2, 1, last - 1, 2).clearContent();
  var stamp = new Date();
  sh.getRange(2, 1, parts.length, 2).setValues(parts.map(function (p, i) { return [i === 0 ? stamp : '', p]; }));
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
