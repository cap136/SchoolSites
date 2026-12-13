/* =====================================================================
   TEACHER DASH: YOUR OWN PDF HOME NOTE
   Upload the home note you already use (from Canva, TPT, Word…). Tap to
   place boxes once, then fill it in for each student, and print it,
   download it, or share it straight into an email.

   The blank PDF is kept in this browser, and (when GitHub is connected)
   published to your settings folder so every device has it. Filled-in
   notes stay on this device only.
   ===================================================================== */
(function () {
  if (window.TDHN) return;
  var BASE = (document.currentScript && document.currentScript.src || "").replace(/homenote-pdf\.js.*$/, "");
  var pdfjsP, libP;
  function loadScript(src) { return new Promise(function (res, rej) { var s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = function () { rej(new Error("Couldn't load the PDF tools. Check your internet and try again.")); }; document.head.appendChild(s); }); }
  function pdfjs() { return pdfjsP || (pdfjsP = loadScript(BASE + "lib/pdf.min.js").then(function () { pdfjsLib.GlobalWorkerOptions.workerSrc = BASE + "lib/pdf.worker.min.js"; return pdfjsLib; })); }
  function pdflib() { return libP || (libP = loadScript(BASE + "lib/pdf-lib.min.js").then(function () { return PDFLib; })); }

  /* ---------- keeping the blank PDF in this browser ---------- */
  function idb() { return new Promise(function (res, rej) { var r = indexedDB.open("td-files", 1); r.onupgradeneeded = function () { r.result.createObjectStore("f"); }; r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); }; }); }
  function idbGet(k) { return idb().then(function (db) { return new Promise(function (res) { var q = db.transaction("f").objectStore("f").get(k); q.onsuccess = function () { res(q.result || null); }; q.onerror = function () { res(null); }; }); }).catch(function () { return null; }); }
  function idbSet(k, v) { return idb().then(function (db) { return new Promise(function (res) { var t = db.transaction("f", "readwrite"); t.objectStore("f").put(v, k); t.oncomplete = function () { res(true); }; t.onerror = function () { res(false); }; }); }).catch(function () { return false; }); }
  function sig(b) { var h = 2166136261, step = Math.max(1, Math.floor(b.length / 4096)); for (var i = 0; i < b.length; i += step) { h ^= b[i]; h = Math.imul(h, 16777619) >>> 0; } return b.length + "-" + h.toString(36); }
  var cache = null; // {sig, bytes, pages:[{w,h,img}]}
  function bytesFor(P) {
    return idbGet("homenote").then(function (r) {
      if (r && r.bytes && (!P.sig || r.sig === P.sig)) return new Uint8Array(r.bytes);
      if (!P.file) return r && r.bytes ? new Uint8Array(r.bytes) : null;
      return fetch(P.file + "?v=" + (P.sig || "")).then(function (x) { if (!x.ok) throw 0; return x.arrayBuffer(); }).then(function (ab) {
        var b = new Uint8Array(ab); idbSet("homenote", { bytes: b, sig: sig(b), name: P.name }); return b;
      }).catch(function () { return r && r.bytes ? new Uint8Array(r.bytes) : null; });
    });
  }
  /* Draw each page once as a picture (used on screen and for printing). */
  function pages(bytes) {
    var s = sig(bytes); if (cache && cache.sig === s) return Promise.resolve(cache);
    return pdfjs().then(function (L) { return L.getDocument({ data: bytes.slice() }).promise; }).then(function (doc) {
      var out = [], chain = Promise.resolve();
      for (var i = 1; i <= doc.numPages; i++) (function (n) {
        chain = chain.then(function () { return doc.getPage(n); }).then(function (pg) {
          var v1 = pg.getViewport({ scale: 1 }), sc = Math.min(2.2, 1700 / v1.width), vp = pg.getViewport({ scale: sc });
          var c = document.createElement("canvas"); c.width = Math.round(vp.width); c.height = Math.round(vp.height);
          var cx = c.getContext("2d"); cx.fillStyle = "#fff"; cx.fillRect(0, 0, c.width, c.height);
          return pg.render({ canvasContext: cx, viewport: vp }).promise.then(function () { out.push({ w: v1.width, h: v1.height, img: c.toDataURL("image/jpeg", 0.9) }); });
        });
      })(i);
      return chain.then(function () { cache = { sig: s, bytes: bytes, pages: out }; return cache; });
    });
  }

  /* ---------- boxes ---------- */
  var TOOLS = [
    ["text", "✍️", "Text box"], ["check", "☑️", "Checkbox"], ["circle", "⭕", "Circle spot"],
    ["name", "👤", "Student name"], ["date", "📅", "Date"], ["family", "👪", "Family greeting"], ["teacher", "✒️", "Sign-off"]
  ];
  var SIZE = { text: [.34, .045], check: [.032, .025], circle: [.09, .06], name: [.28, .035], date: [.24, .035], family: [.28, .035], teacher: [.3, .035] };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function uid() { return "f" + Math.random().toString(36).slice(2, 8); }
  function autoVal(f, ctx) { return f.t === "name" ? ctx.name : f.t === "date" ? ctx.dateText : f.t === "family" ? (ctx.family ? "Hi " + ctx.family + "," : "") : f.t === "teacher" ? ctx.signOff : null; }
  function fsOf(f, pg) { return f.fs || Math.max(7, Math.min(14, f.h * pg.h * (f.t === "text" ? 0.5 : 0.62))); }
  function fieldHTML(f, pg, val, mode) {
    var st = "left:" + f.x * 100 + "%;top:" + f.y * 100 + "%;width:" + f.w * 100 + "%;height:" + f.h * 100 + "%;";
    var fz = "font-size:" + (fsOf(f, pg) / pg.w * 100).toFixed(3) + "cqw;";
    var a = autoVal(f, mode.ctx || {});
    var cls = "hnp-f hnp-" + f.t + (mode.setup ? " hnp-setup" + (mode.sel === f.id ? " sel" : "") : "");
    var inner = "";
    if (mode.setup) {
      inner = '<span class="hnp-tag">' + (TOOLS.find(function (t) { return t[0] === f.t; }) || ["", "▭"])[1] + (f.label ? " " + esc(f.label) : "") + "</span>" + (mode.sel === f.id ? '<span class="hnp-rs" data-rs></span>' : "");
      return '<div class="' + cls + '" data-fid="' + f.id + '" style="' + st + fz + '">' + inner + "</div>";
    }
    if (a !== null) inner = '<span class="hnp-txt">' + esc(a) + "</span>";
    else if (f.t === "text") inner = mode.print ? '<span class="hnp-txt">' + esc(val || "") + "</span>" : '<textarea data-fv="' + f.id + '" aria-label="' + esc(f.label || "Text box") + '">' + esc(val || "") + "</textarea>";
    else if (f.t === "check") inner = (mode.print ? "<span" : '<button type="button" data-fv="' + f.id + '" aria-pressed="' + !!val + '" aria-label="' + esc(f.label || "Checkbox") + '"') + ' class="hnp-mk" style="font-size:' + (f.h * pg.h * 0.95 / pg.w * 100).toFixed(3) + 'cqw">' + (val ? "✓" : "") + (mode.print ? "</span>" : "</button>");
    else if (f.t === "circle") inner = (mode.print ? "<span" : '<button type="button" data-fv="' + f.id + '" aria-pressed="' + !!val + '" aria-label="' + esc(f.label || "Circle") + '"') + ' class="hnp-ring' + (val ? " on" : "") + '">' + (mode.print ? "</span>" : "</button>");
    return '<div class="' + cls + (val ? " has" : "") + '" style="' + st + fz + '">' + inner + "</div>";
  }
  function pageHTML(pg, i, fields, vals, mode) {
    return '<div class="hnp-page" data-pg="' + i + '" style="aspect-ratio:' + pg.w + "/" + pg.h + '"><img src="' + pg.img + '" alt="Page ' + (i + 1) + '" draggable="false">' +
      fields.filter(function (f) { return f.p === i; }).map(function (f) { return fieldHTML(f, pg, vals[f.id], mode); }).join("") + "</div>";
  }
  var CSS = ".hnp-pages{display:flex;flex-direction:column;gap:14px}" +
    ".hnp-page{position:relative;container-type:inline-size;background:#fff;box-shadow:0 2px 12px rgba(0,0,0,.18);user-select:none;-webkit-user-select:none;touch-action:manipulation;width:100%;color:#111}" +
    ".hnp-page>img{position:absolute;inset:0;width:100%;height:100%;display:block}" +
    ".hnp-f{position:absolute;box-sizing:border-box;font-family:Helvetica,Arial,sans-serif;line-height:1.15}" +
    ".hnp-f textarea{width:100%;height:100%;border:none;background:rgba(255,207,63,.22);font:inherit;color:#111;padding:.15em .25em;resize:none;overflow:hidden;border-radius:3px;box-sizing:border-box}" +
    ".hnp-f textarea:focus{background:rgba(255,207,63,.4);outline:2px solid #ff6b4a}" +
    ".hnp-txt{display:block;width:100%;height:100%;padding:.15em .25em;white-space:pre-wrap;overflow:hidden;box-sizing:border-box}" +
    ".hnp-name .hnp-txt,.hnp-date .hnp-txt,.hnp-family .hnp-txt,.hnp-teacher .hnp-txt{white-space:nowrap}" +
    ".hnp-mk{width:100%;height:100%;border:none;background:rgba(255,207,63,.22);color:#111;display:grid;place-items:center;padding:0;line-height:1;font-weight:900;border-radius:3px;cursor:pointer}" +
    "span.hnp-mk{background:none}" +
    ".hnp-ring{width:100%;height:100%;border:max(2px,.25cqw) dashed rgba(255,107,74,.45);border-radius:50%;background:transparent;padding:0;cursor:pointer;display:block;box-sizing:border-box}" +
    ".hnp-ring.on{border:max(2px,.3cqw) solid #111}span.hnp-ring{border-color:transparent}span.hnp-ring.on{border-color:#111}" +
    ".hnp-setup{border:2px dashed #5b3c88;background:rgba(91,60,136,.12);cursor:move;touch-action:none}" +
    ".hnp-setup.sel{border-style:solid;border-color:#ff6b4a;background:rgba(255,107,74,.15)}" +
    ".hnp-tag{position:absolute;left:0;top:0;font:800 11px Nunito,sans-serif;background:#5b3c88;color:#fff;padding:1px 5px;border-radius:0 0 6px 0;white-space:nowrap;pointer-events:none;max-width:200px;overflow:hidden;text-overflow:ellipsis}" +
    ".hnp-rs{position:absolute;right:-8px;bottom:-8px;width:18px;height:18px;background:#ff6b4a;border:2px solid #fff;border-radius:50%;cursor:nwse-resize;touch-action:none}" +
    ".hnp-adding .hnp-page{cursor:crosshair;outline:3px dashed #ff6b4a}" +
    ".hnp-bar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:8px 0}" +
    ".hnp-bar .tl[aria-pressed=true]{background:#5b3c88;color:#fff;border-color:#5b3c88}" +
    "#printArea .hnp-page{box-shadow:none;break-after:page;page-break-after:always;margin:0 auto;width:100%}" +
    "@media print{#printArea .hnp-pages{display:block}}";
  function css() { if (!document.getElementById("hnp-css")) { var s = document.createElement("style"); s.id = "hnp-css"; s.textContent = CSS; document.head.appendChild(s); } }

  /* ---------- reading fill-in boxes that a PDF already has ---------- */
  function importFields(bytes) {
    var L; return pdflib().then(function (Lib) { L = Lib; return L.PDFDocument.load(bytes.slice(), { ignoreEncryption: true }); }).then(function (doc) {
      var out = [], pgs = doc.getPages(), form;
      try { form = doc.getForm(); } catch (e) { return out; }
      form.getFields().forEach(function (fd) {
        var t = fd instanceof L.PDFTextField ? "text" : (fd instanceof L.PDFCheckBox || fd instanceof L.PDFRadioGroup) ? "check" : null;
        if (!t) return;
        fd.acroField.getWidgets().forEach(function (w) {
          var r = w.getRectangle(), pi = 0;
          pgs.forEach(function (pg, i) { var an = pg.node.Annots && pg.node.Annots(); if (an && an.asArray().some(function (a) { return doc.context.lookup(a) === w.dict; })) pi = i; });
          var cb = pgs[pi].getCropBox();
          out.push({ id: uid(), p: pi, t: t, label: fd.getName().slice(0, 40), x: (r.x - cb.x) / cb.width, y: (cb.y + cb.height - r.y - r.height) / cb.height, w: r.width / cb.width, h: r.height / cb.height });
        });
      });
      return out;
    }).catch(function () { return []; });
  }

  /* ---------- making the filled-in PDF ---------- */
  function makePdf(bytes, fields, vals, ctx) {
    return pdflib().then(function (L) {
      return L.PDFDocument.load(bytes.slice(), { ignoreEncryption: true }).then(function (doc) {
        try { var fm = doc.getForm(); if (fm.getFields().length) fm.flatten(); } catch (e) {}
        return doc.embedFont(L.StandardFonts.Helvetica).then(function (font) {
          var ok = {};
          function clean(s) { return String(s || "").split("").map(function (ch) { if (ch === "\n") return ch; if (ok[ch] === undefined) { try { font.encodeText(ch); ok[ch] = true; } catch (e) { ok[ch] = false; } } return ok[ch] ? ch : ""; }).join(""); }
          function wrap(text, size, w) {
            var lines = [];
            clean(text).split("\n").forEach(function (para) {
              var cur = "";
              para.split(/(\s+)/).forEach(function (word) {
                var t = cur + word;
                if (font.widthOfTextAtSize(t, size) <= w || !cur.trim()) cur = t; else { lines.push(cur.trimEnd()); cur = word.trimStart(); }
              });
              lines.push(cur.trimEnd());
            });
            return lines;
          }
          var pgs = doc.getPages(), ink = L.rgb(0.07, 0.07, 0.07);
          fields.forEach(function (f) {
            var pg = pgs[f.p]; if (!pg) return;
            var cb = pg.getCropBox(), W = cb.width, H = cb.height;
            var x = cb.x + f.x * W, top = cb.y + H - f.y * H, w = f.w * W, h = f.h * H;
            var a = autoVal(f, ctx), v = a !== null ? a : vals[f.id];
            if (!v) return;
            if (f.t === "check") {
              var t = Math.max(1, h * 0.12);
              pg.drawLine({ start: { x: x + w * 0.18, y: top - h * 0.55 }, end: { x: x + w * 0.42, y: top - h * 0.82 }, thickness: t, color: ink });
              pg.drawLine({ start: { x: x + w * 0.42, y: top - h * 0.82 }, end: { x: x + w * 0.85, y: top - h * 0.15 }, thickness: t, color: ink });
              return;
            }
            if (f.t === "circle") { pg.drawEllipse({ x: x + w / 2, y: top - h / 2, xScale: w / 2, yScale: h / 2, borderWidth: Math.max(1.4, Math.min(w, h) * 0.05), borderColor: ink }); return; }
            var size = fsOf(f, { w: W, h: H }), pad = size * 0.25;
            var lines = f.t === "text" ? wrap(v, size, w - pad * 2) : [clean(v)];
            while (f.t === "text" && lines.length * size * 1.15 > h && size > 6) { size -= 0.5; lines = wrap(v, size, w - pad * 2); }
            lines.forEach(function (ln, i) { var y = top - pad - size * 0.85 - i * size * 1.15; if (y < top - h - size * 0.5) return; pg.drawText(ln, { x: x + pad, y: y, size: size, font: font, color: ink }); });
          });
          return doc.save();
        });
      });
    }).then(function (out) { return new Blob([out], { type: "application/pdf" }); });
  }

  /* ---------- the view on the Home notes tab ---------- */
  var setup = false, tool = "", sel = "", keyFn = null;
  document.addEventListener("keydown", function (e) { if (keyFn) keyFn(e); });
  function view(el, o) {
    css();
    var P = o.cfg() || {};
    if (!P.fields) {
      el.innerHTML = uploadHTML(o, false); wireUpload(el, o); return;
    }
    el.innerHTML = '<p class="note">Opening your PDF form…</p>';
    bytesFor(P).then(function (b) {
      if (!b) { el.innerHTML = '<p class="note">This device doesn\'t have your PDF form yet. ' + (P.file ? "It couldn't be downloaded from your site. Check your internet." : "It was set up on another computer before it was published. Upload it again here, or connect GitHub on that computer so it publishes.") + "</p>" + uploadHTML(o, true); wireUpload(el, o); return; }
      return pages(b).then(function (C) { draw(el, o, C); });
    }).catch(function (e) { el.innerHTML = '<p class="note">⚠️ ' + esc(e.message || "Couldn't open the PDF.") + "</p>"; });
  }
  function uploadHTML(o, again) {
    return '<div class="hnp-up"><h3 style="margin-top:0">' + (again ? "Upload your PDF form" : "📄 Use your own PDF home note") + "</h3>" +
      '<p class="note" style="margin-top:0">Upload the blank home note you already use (from Canva, TPT, Word saved as PDF…). If it already has fill-in boxes, they come in by themselves. If not, you tap to place boxes once.</p>' +
      '<label class="btn alt" style="cursor:pointer">⬆ Choose a PDF<input type="file" accept="application/pdf,.pdf" data-hnup hidden></label>' +
      '<p class="note">Only upload a <b>blank</b> form, with no student names on it: it is saved to your site so every device has it. Filled-in notes stay on this device.</p><p class="note" data-hnmsg></p></div>';
  }
  function wireUpload(el, o) {
    var inp = el.querySelector("[data-hnup]"), msg = el.querySelector("[data-hnmsg]");
    if (!inp) return;
    inp.onchange = function () {
      var file = inp.files[0]; if (!file) return;
      if (file.size > 15e6) { msg.textContent = "That PDF is too big (over 15 MB). Try saving a smaller copy."; return; }
      msg.textContent = "Reading your PDF…";
      file.arrayBuffer().then(function (ab) {
        var b = new Uint8Array(ab), s = sig(b);
        return pages(b).then(function (C) {
          return importFields(b).then(function (fields) {
            var old = o.cfg() || {};
            var P = { name: file.name, sig: s, pages: C.pages.length, fields: old.sig === s ? old.fields : fields, file: "" };
            return idbSet("homenote", { bytes: b, sig: s, name: file.name }).then(function () {
              o.save(P);
              setup = !fields.length; tool = setup ? "text" : ""; sel = "";
              if (o.publishPdf) o.publishPdf(b).then(function (path) { if (path) { var Q = o.cfg(); if (Q && Q.sig === s) { Q.file = path; o.save(Q); } } }).catch(function () {});
              view(el, o);
              o.toast(fields.length ? "Found " + fields.length + " fill-in boxes in your PDF. Set up boxes lets you add more." : "Now tap the kind of box you want, then tap the page where it goes.");
            });
          });
        });
      }).catch(function (e) { msg.textContent = "That file couldn't be opened as a PDF. " + (e && e.message ? e.message : ""); });
    };
  }
  function draw(el, o, C) {
    var P = o.cfg(), F = P.fields, ctx = o.ctx(), vals = o.vals();
    var mode = setup ? { setup: true, sel: sel, ctx: ctx } : { ctx: ctx };
    var sf = F.find(function (f) { return f.id === sel; });
    el.innerHTML =
      '<div class="hnp-bar"><button type="button" class="btn ' + (setup ? "gh" : "alt") + ' sm" data-hnm="fill">✍️ Fill in</button><button type="button" class="btn ' + (setup ? "alt" : "gh") + ' sm" data-hnm="setup">🛠 Set up boxes</button><span style="flex:1"></span><span class="note">' + esc(P.name || "") + "</span></div>" +
      (setup ? '<div class="hnp-bar">' + TOOLS.map(function (t) { return '<button type="button" class="chip tl" data-tool="' + t[0] + '" aria-pressed="' + (tool === t[0]) + '">' + t[1] + " " + t[2] + "</button>"; }).join("") + "</div>" +
        '<p class="note" style="margin:0 0 6px">' + (tool ? "Tap the page where the " + (TOOLS.find(function (t) { return t[0] === tool; })[2]).toLowerCase() + " goes. Tap the kind again to stop adding." : "Drag a box to move it. Drag its orange dot to resize it. Pick a kind above to add more.") + "</p>" +
        (sf ? '<div class="hnp-bar" style="background:var(--soft);padding:6px 8px;border-radius:10px"><b>Selected:</b><input type="text" data-flabel value="' + esc(sf.label || "") + '" placeholder="Label (optional)" style="width:170px;min-height:34px">' +
          (/text|name|date|family|teacher/.test(sf.t) ? '<button type="button" class="btn gh sm" data-fs="-1">A−</button><button type="button" class="btn gh sm" data-fs="1">A+</button>' : "") +
          '<button type="button" class="btn gh sm" data-fdup>⧉ Copy</button><button type="button" class="btn gh sm" data-fdel>🗑 Delete box</button></div>' : "") : "") +
      '<div class="hnp-pages' + (setup && tool ? " hnp-adding" : "") + '">' + C.pages.map(function (pg, i) { return pageHTML(pg, i, F, vals, mode); }).join("") + "</div>" +
      (setup ? '<div class="hnp-bar" style="margin-top:12px"><label class="btn gh sm" style="cursor:pointer">⬆ Replace the PDF<input type="file" accept="application/pdf,.pdf" data-hnup hidden></label><button type="button" class="btn gh sm" data-hnclear>Remove all boxes</button><button type="button" class="btn gh sm" data-hnoff>Stop using a PDF form</button></div><p class="note" data-hnmsg></p>' : "");
    el.querySelectorAll("[data-hnm]").forEach(function (b) { b.onclick = function () { setup = b.dataset.hnm === "setup"; tool = ""; sel = ""; draw(el, o, C); }; });
    if (!setup) { wireFill(el, o, C); return; }
    wireUpload(el, o);
    el.querySelectorAll("[data-tool]").forEach(function (b) { b.onclick = function () { tool = tool === b.dataset.tool ? "" : b.dataset.tool; sel = ""; draw(el, o, C); }; });
    var lab = el.querySelector("[data-flabel]"); if (lab) lab.onchange = function () { sf.label = lab.value.trim(); o.save(P); draw(el, o, C); };
    el.querySelectorAll("[data-fs]").forEach(function (b) { b.onclick = function () { sf.fs = Math.max(6, Math.min(40, Math.round(fsOf(sf, C.pages[sf.p])) + (+b.dataset.fs))); o.save(P); draw(el, o, C); }; });
    var dl = el.querySelector("[data-fdel]"); if (dl) dl.onclick = function () { P.fields = F.filter(function (f) { return f !== sf; }); sel = ""; o.save(P); draw(el, o, C); };
    var dp = el.querySelector("[data-fdup]"); if (dp) dp.onclick = function () { var c = JSON.parse(JSON.stringify(sf)); c.id = uid(); c.y = Math.min(1 - c.h, c.y + c.h + 0.01); F.push(c); sel = c.id; o.save(P); draw(el, o, C); };
    var cl = el.querySelector("[data-hnclear]"); if (cl) cl.onclick = function () { if (confirm("Remove every box from this form?")) { P.fields = []; sel = ""; o.save(P); draw(el, o, C); } };
    var off = el.querySelector("[data-hnoff]"); if (off) off.onclick = function () { if (confirm("Stop using this PDF form? Your boxes are removed. Notes already written keep their words.")) { o.save(null); setup = false; view(el, o); } };
    /* placing, moving and resizing boxes */
    el.querySelectorAll(".hnp-page").forEach(function (pe) {
      pe.addEventListener("pointerdown", function (e) {
        var i = +pe.dataset.pg, R = pe.getBoundingClientRect(), fx = (e.clientX - R.left) / R.width, fy = (e.clientY - R.top) / R.height;
        var fe = e.target.closest("[data-fid]");
        if (!fe && tool) {
          var sz = SIZE[tool], w = sz[0], h = sz[1] * (C.pages[i].w / C.pages[i].h) * 1.29;
          if (tool === "check") h = w * C.pages[i].w / C.pages[i].h;
          var f = { id: uid(), p: i, t: tool, x: Math.max(0, Math.min(1 - w, fx - (tool === "check" || tool === "circle" ? w / 2 : 0))), y: Math.max(0, Math.min(1 - h, fy - h / 2)), w: w, h: h };
          F.push(f); sel = f.id; o.save(P); draw(el, o, C); return;
        }
        if (!fe) { if (sel) { sel = ""; draw(el, o, C); } return; }
        var f2 = F.find(function (f) { return f.id === fe.dataset.fid; }); if (!f2) return;
        e.preventDefault();
        var rs = !!e.target.closest("[data-rs]"), sx = fx, sy = fy, o0 = { x: f2.x, y: f2.y, w: f2.w, h: f2.h }, moved = false;
        if (sel !== f2.id) { sel = f2.id; el.querySelectorAll(".hnp-setup.sel").forEach(function (x) { x.classList.remove("sel"); }); fe.classList.add("sel"); }
        pe.setPointerCapture(e.pointerId);
        function mv(ev) {
          var nx = (ev.clientX - R.left) / R.width, ny = (ev.clientY - R.top) / R.height, dx = nx - sx, dy = ny - sy;
          if (Math.abs(dx) + Math.abs(dy) > 0.002) moved = true;
          if (rs) { f2.w = Math.max(0.015, Math.min(1 - f2.x, o0.w + dx)); f2.h = Math.max(0.01, Math.min(1 - f2.y, o0.h + dy)); }
          else { f2.x = Math.max(0, Math.min(1 - f2.w, o0.x + dx)); f2.y = Math.max(0, Math.min(1 - f2.h, o0.y + dy)); }
          fe.style.left = f2.x * 100 + "%"; fe.style.top = f2.y * 100 + "%"; fe.style.width = f2.w * 100 + "%"; fe.style.height = f2.h * 100 + "%";
        }
        function up() { pe.removeEventListener("pointermove", mv); pe.removeEventListener("pointerup", up); pe.removeEventListener("pointercancel", up); o.save(P); draw(el, o, C); }
        pe.addEventListener("pointermove", mv); pe.addEventListener("pointerup", up); pe.addEventListener("pointercancel", up);
      });
    });
    keyFn = function (e) {
      if (!setup || !sel || /INPUT|TEXTAREA/.test(e.target.tagName) || !el.isConnected) return;
      var f = F.find(function (x) { return x.id === sel; }); if (!f) return;
      var st = e.shiftKey ? 0.01 : 0.002, k = { ArrowLeft: [-st, 0], ArrowRight: [st, 0], ArrowUp: [0, -st], ArrowDown: [0, st] }[e.key];
      if (k) { e.preventDefault(); f.x = Math.max(0, Math.min(1 - f.w, f.x + k[0])); f.y = Math.max(0, Math.min(1 - f.h, f.y + k[1])); o.save(P); draw(el, o, C); }
      else if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); P.fields = F.filter(function (x) { return x !== f; }); sel = ""; o.save(P); draw(el, o, C); }
    };
  }
  function wireFill(el, o, C) {
    el.querySelectorAll("textarea[data-fv]").forEach(function (t) { t.oninput = function () { o.set(t.dataset.fv, t.value); }; });
    el.querySelectorAll("button[data-fv]").forEach(function (b) {
      b.onclick = function () {
        var on = b.getAttribute("aria-pressed") !== "true"; o.set(b.dataset.fv, on); b.setAttribute("aria-pressed", on);
        if (b.classList.contains("hnp-mk")) b.textContent = on ? "✓" : ""; else b.classList.toggle("on", on);
      };
    });
  }

  /* ---------- print, download, share ---------- */
  function printList(list, P) {
    return bytesFor(P).then(function (b) { return pages(b); }).then(function (C) {
      css();
      return list.map(function (it) { return '<div class="hnp-pages">' + C.pages.map(function (pg, i) { return pageHTML(pg, i, P.fields, it.vals || {}, { print: true, ctx: it.ctx }); }).join("") + "</div>"; }).join("");
    });
  }
  function blob(P, vals, ctx) { return bytesFor(P).then(function (b) { return makePdf(b, P.fields, vals, ctx); }); }
  function download(bl, name) { var a = document.createElement("a"); a.href = URL.createObjectURL(bl); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800); }
  function share(bl, name, text, mailto) {
    var file;
    try { file = new File([bl], name, { type: "application/pdf" }); } catch (e) {}
    if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
      return navigator.share({ files: [file], title: name.replace(/\.pdf$/, ""), text: text }).then(function () { return "shared"; }).catch(function (e) { return e && e.name === "AbortError" ? "cancelled" : "failed"; });
    }
    download(bl, name); setTimeout(function () { location.href = mailto; }, 600);
    return Promise.resolve("mailto");
  }
  function base64(b) { var s = "", n = 0x8000; for (var i = 0; i < b.length; i += n) s += String.fromCharCode.apply(null, b.subarray(i, i + n)); return btoa(s); }
  function storedBytes() { return idbGet("homenote").then(function (r) { return r && r.bytes ? new Uint8Array(r.bytes) : null; }); }

  window.TDHN = { view: view, printList: printList, blob: blob, download: download, share: share, base64: base64, storedBytes: storedBytes };
})();
