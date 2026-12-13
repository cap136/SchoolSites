/* =====================================================================
   Activity Recipes – Google Sheet saving
   Keeps every recipe, set and setting from cap136.github.io/ActivityRecipes
   in the "Activity Recipes" tab of the Craft & Activity Planner sheet,
   so phone and computer show the same recipes.

   Deploy: Deploy > New deployment > Web app
           Execute as: Me    Who has access: Anyone
   Then paste the web app URL and the KEY below into the site's
   Settings > Keep in Google Sheet.
   ===================================================================== */
var SHEET_ID = "1SyN41LphifbpE2-Qhae98UjGw03HaOubdRO3QuTzO1I";
var TAB = "Activity Recipes";
var KEY = "PASTE-YOUR-OWN-KEY-HERE";
var HEAD = ["ID", "Title", "Type", "Use with", "Steps", "Updated", "Data"];
var CHUNK = 45000;

function doGet(e) { return handle(e.parameter || {}); }
function doPost(e) { var p = {}; try { p = JSON.parse(e.postData.contents); } catch (err) {} return handle(p); }

function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function tab() {
  var ss = SpreadsheetApp.openById(SHEET_ID), sh = ss.getSheetByName(TAB);
  if (!sh) {
    sh = ss.insertSheet(TAB);
    sh.getRange(1, 1, 1, HEAD.length).setValues([HEAD]).setFontWeight("bold");
    sh.setFrozenRows(1);
    sh.setColumnWidth(2, 240); sh.setColumnWidth(4, 200); sh.setColumnWidth(7, 120);
  }
  return sh;
}

function readAll(sh) {
  var last = sh.getLastRow(); if (last < 2) return [];
  var w = sh.getLastColumn(), vals = sh.getRange(2, 1, last - 1, w).getValues(), list = [];
  vals.forEach(function (row, i) {
    if (!row[0]) return;
    var json = row.slice(6).join("");
    try { list.push({ row: i + 2, id: String(row[0]), updated: Number(row[5]) || 0, data: JSON.parse(json) }); } catch (err) {}
  });
  return list;
}

function handle(p) {
  if (p.key !== KEY) return out({ error: "This key doesn't match. Check Settings > Keep in Google Sheet." });
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var sh = tab(), all = readAll(sh);
    if (p.action === "get") return out({ ok: true, items: all.map(function (x) { return { id: x.id, updated: x.updated, data: x.data }; }) });
    if (p.action === "put") {
      var byId = {}; all.forEach(function (x) { byId[x.id] = x; });
      (p.items || []).forEach(function (it) {
        var json = JSON.stringify(it.data), parts = [];
        for (var i = 0; i < json.length; i += CHUNK) parts.push("'" + json.slice(i, i + CHUNK));
        var d = it.data || {}, row = [it.id, d.title || (it.id === "_settings" ? "(settings, sets and supplies you have)" : ""), d.type || "", (d.uses || []).join(", "), (d.steps || []).length || "", it.updated || Date.now()].concat(parts);
        var r = byId[it.id] ? byId[it.id].row : sh.getLastRow() + 1;
        var old = sh.getLastColumn(); if (old > row.length) sh.getRange(r, row.length + 1, 1, old - row.length).clearContent();
        sh.getRange(r, 1, 1, row.length).setValues([row]);
        if (!byId[it.id]) byId[it.id] = { row: r };
      });
      var del = (p.del || []).map(String);
      if (del.length) readAll(sh).filter(function (x) { return del.indexOf(x.id) >= 0; }).sort(function (a, b) { return b.row - a.row; }).forEach(function (x) { sh.deleteRow(x.row); });
      return out({ ok: true });
    }
    return out({ error: "unknown action" });
  } finally { lock.releaseLock(); }
}
