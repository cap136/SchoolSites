/* =====================================================================
   My sounds (VSSounds): sounds for timers, transitions and rotations.
   - Built-in sounds are made in the browser (no files).
   - Record your own (up to 15 seconds), upload a sound file, or search
     free Creative Commons sounds (Openverse) and save one.
   - Your sounds stay in this browser (IndexedDB), like Talk recordings.
   VSSounds.play(id)                 play a sound by id ("chime", "none", "u…")
   VSSounds.name(id)                 its name
   VSSounds.pick(current, onPick, {title})  opens the sound picker
   ===================================================================== */
(function () {
  if (window.VSSounds) return;
  var DB = "vs-sounds", ST = "snd", META = "vs:sounds", ac = null, urls = {}, playing = null;
  var BUILT = [
    { id: "chime", name: "Chime" }, { id: "ding", name: "Ding" }, { id: "bell", name: "Bell" },
    { id: "soft", name: "Soft bloop" }, { id: "whistle", name: "Up whistle" }, { id: "drum", name: "Drum roll" },
    { id: "none", name: "No sound" }
  ];
  function A() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); } catch (e) {} return ac; }
  function tone(c, f, t, d, type, vol, f2) { var o = c.createOscillator(), g = c.createGain(); o.type = type || "sine"; o.frequency.setValueAtTime(f, c.currentTime + t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, c.currentTime + t + d); o.connect(g); g.connect(c.destination); g.gain.setValueAtTime(0.0001, c.currentTime + t); g.gain.exponentialRampToValueAtTime(vol || 0.22, c.currentTime + t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + t + d); o.start(c.currentTime + t); o.stop(c.currentTime + t + d + 0.05); }
  var SYN = {
    chime: function (c) { [660, 880, 990].forEach(function (f, i) { tone(c, f, i * 0.3, 0.5); }); },
    ding: function (c) { tone(c, 1046, 0, 0.45, "triangle", 0.2); tone(c, 1568, 0.08, 0.4, "triangle", 0.15); },
    bell: function (c) { tone(c, 523, 0, 1.6, "sine", 0.25); tone(c, 1046, 0, 1.1, "sine", 0.12); tone(c, 1568, 0, 0.7, "sine", 0.06); },
    soft: function (c) { tone(c, 392, 0, 0.35, "sine", 0.2, 523); tone(c, 523, 0.3, 0.45, "sine", 0.18, 659); },
    whistle: function (c) { tone(c, 500, 0, 0.6, "sine", 0.18, 1400); },
    drum: function (c) { for (var i = 0; i < 12; i++) tone(c, 120 + i * 4, i * 0.06, 0.08, "triangle", 0.25); tone(c, 90, 0.75, 0.5, "sine", 0.35); }
  };
  /* ---------- storage ---------- */
  var dbp = null;
  function db() { if (dbp) return dbp; dbp = new Promise(function (res, rej) { try { var r = indexedDB.open(DB, 1); r.onupgradeneeded = function () { r.result.createObjectStore(ST); }; r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); }; } catch (e) { rej(e); } }); return dbp; }
  function tx(mode, fn) { return db().then(function (d) { return new Promise(function (res, rej) { var t = d.transaction(ST, mode), s = t.objectStore(ST), out = fn(s); t.oncomplete = function () { res(out && out.result); }; t.onerror = function () { rej(t.error); }; }); }); }
  function meta() { try { return JSON.parse(localStorage.getItem(META) || "[]") || []; } catch (e) { return []; } }
  function setMeta(m) { try { localStorage.setItem(META, JSON.stringify(m)); } catch (e) {} }
  function add(o, blob) {
    var id = "u" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), m = meta();
    var item = { id: id, name: (o.name || "My sound").slice(0, 40), from: o.from || "rec", url: blob ? "" : (o.url || ""), credit: o.credit || "", link: o.link || "" };
    var done = function () { m.push(item); setMeta(m); return item; };
    return blob ? tx("readwrite", function (s) { return s.put(blob, id); }).then(done) : Promise.resolve(done());
  }
  function del(id) { setMeta(meta().filter(function (x) { return x.id !== id; })); if (urls[id]) { URL.revokeObjectURL(urls[id]); delete urls[id]; } return tx("readwrite", function (s) { return s.delete(id); }).catch(function () {}); }
  function rename(id, n) { var m = meta(); m.forEach(function (x) { if (x.id === id) x.name = n.slice(0, 40); }); setMeta(m); }
  function srcOf(id) {
    var it = meta().filter(function (x) { return x.id === id; })[0]; if (!it) return Promise.resolve("");
    if (it.url) return Promise.resolve(it.url);
    if (urls[id]) return Promise.resolve(urls[id]);
    return tx("readonly", function (s) { return s.get(id); }).then(function (b) { if (!b) return ""; urls[id] = URL.createObjectURL(b); return urls[id]; }).catch(function () { return ""; });
  }
  function stop() { if (playing) { try { playing.pause(); } catch (e) {} playing = null; } }
  function play(id) {
    id = id || "chime"; if (id === "none") return;
    if (SYN[id]) { var c = A(); if (c) try { SYN[id](c); } catch (e) {} return; }
    srcOf(id).then(function (u) { if (!u) { var c = A(); if (c) SYN.chime(c); return; } stop(); var a = new Audio(u); playing = a; a.play().catch(function () {}); });
  }
  function name(id) { id = id || "chime"; var b = BUILT.filter(function (x) { return x.id === id; })[0]; if (b) return b.name; var u = meta().filter(function (x) { return x.id === id; })[0]; return u ? u.name : "Chime"; }
  /* preload saved recordings so they can play right when a timer ends */
  setTimeout(function () { meta().forEach(function (x) { if (!x.url) srcOf(x.id); }); }, 1500);

  /* ---------- picker ---------- */
  var CSS = ".vsnd{position:fixed;inset:0;background:rgba(29,22,38,.45);z-index:90;display:flex;align-items:center;justify-content:center;padding:12px}" +
    ".vsnd .bx{background:#fff;color:#1d1626;border-radius:18px;width:min(560px,100%);max-height:90vh;overflow:auto;padding:16px;font:700 15px/1.35 Nunito,system-ui,sans-serif;box-shadow:0 12px 40px rgba(0,0,0,.25)}" +
    ".vsnd h2{margin:0;font:600 22px Fredoka,Nunito,sans-serif}.vsnd h4{margin:14px 0 6px;font-size:13px;color:#5d5269;text-transform:uppercase;letter-spacing:.04em}" +
    ".vsnd .top{display:flex;align-items:center;gap:8px;margin-bottom:6px}.vsnd .top .sp{flex:1}" +
    ".vsnd button{font:inherit;cursor:pointer}.vsnd .b{border:1px solid #d8cfe6;background:#fff;border-radius:10px;padding:4px 10px;min-height:34px;font-weight:800;color:#1d1626}.vsnd .b.pri{background:#5b3c88;border-color:#5b3c88;color:#fff}.vsnd .b.rec{background:#e2453c;border-color:#e2453c;color:#fff}" +
    ".vsnd .row{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.vsnd .it{display:flex;align-items:center;gap:6px;border:2px solid #d8cfe6;border-radius:12px;padding:4px 6px;margin-bottom:5px}.vsnd .it[aria-current=true]{border-color:#5b3c88;background:#efe6f8}" +
    ".vsnd .it .nm{flex:1;min-width:0;border:0;background:none;font-weight:800;text-align:left;padding:4px;border-radius:8px}.vsnd .it input.nm{border:1px solid transparent}.vsnd .it input.nm:focus{border-color:#5b3c88;outline:none;background:#fff}" +
    ".vsnd .it small{display:block;color:#5d5269;font-size:11px;font-weight:700}.vsnd .pl{width:34px;height:34px;border-radius:50%;border:1px solid #d8cfe6;background:#fff;font-weight:900}" +
    ".vsnd .x{border:0;background:none;color:#5d5269;font-size:18px;font-weight:900;padding:0 6px}.vsnd .x:hover{color:#e2453c}" +
    ".vsnd .seg{display:flex;border:1px solid #d8cfe6;border-radius:12px;overflow:hidden;margin-top:12px}.vsnd .seg button{flex:1;border:0;background:#fff;padding:8px;font-weight:900}.vsnd .seg button[aria-pressed=true]{background:#ffcf3f}" +
    ".vsnd input[type=text],.vsnd input[type=search]{border:2px solid #d8cfe6;border-radius:10px;min-height:38px;padding:4px 10px;font:inherit;flex:1;min-width:120px}" +
    ".vsnd .note{color:#5d5269;font-size:13px;font-weight:700;margin:6px 0}.vsnd .pane{border:2px dashed #d8cfe6;border-radius:12px;padding:10px;margin-top:8px}";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function fmtS(s) { s = Math.round(s || 0); return s < 60 ? s + " sec" : Math.floor(s / 60) + " min " + (s % 60) + " sec"; }
  function pick(current, onPick, o) {
    o = o || {}; if (!document.getElementById("vsndCss")) { var st = document.createElement("style"); st.id = "vsndCss"; st.textContent = CSS; document.head.appendChild(st); }
    var cur = current || "chime", tab = "", rec = null, found = [], q = "", msg = "";
    var M = document.createElement("div"); M.className = "vsnd"; document.body.appendChild(M);
    var close = function () { stop(); if (rec) try { rec.mr.stop(); } catch (e) {} M.remove(); document.removeEventListener("keydown", key); };
    var key = function (e) { if (e.key === "Escape") close(); }; document.addEventListener("keydown", key);
    M.addEventListener("click", function (e) { if (e.target === M) close(); });
    var choose = function (id) { cur = id; play(id); if (onPick) onPick(id); draw(); };
    function itemRow(x, mine) {
      return '<div class="it" aria-current="' + (x.id === cur) + '"><button class="pl" data-play="' + esc(x.id) + '" aria-label="Play ' + esc(x.name) + '">▶</button>' +
        (mine ? '<span style="flex:1;min-width:0"><input class="nm" type="text" data-ren="' + esc(x.id) + '" value="' + esc(x.name) + '" maxlength="40" aria-label="Sound name">' + (x.credit ? '<small>' + (x.link ? '<a href="' + esc(x.link) + '" target="_blank" rel="noopener">' + esc(x.credit) + '</a>' : esc(x.credit)) + '</small>' : "") + '</span>' : '<button class="nm" data-use="' + esc(x.id) + '">' + esc(x.name) + '</button>') +
        (x.id === cur ? '<b style="color:#5b3c88;padding:0 6px">Using</b>' : '<button class="b" data-use="' + esc(x.id) + '">Use</button>') +
        (mine ? '<button class="x" data-del="' + esc(x.id) + '" aria-label="Delete ' + esc(x.name) + '">×</button>' : "") + '</div>';
    }
    function draw() {
      var mine = meta(), canRec = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
      var pane = "";
      if (tab === "rec") pane = rec ? '<div class="row"><b>Recording… ' + rec.left + 's left</b><button class="b rec" data-stop>Stop</button></div>' :
        (canRec ? '<div class="row"><input type="text" id="vsRecN" placeholder="Name it, like Clean up song" maxlength="40"><button class="b rec" data-rec>Record</button></div><p class="note">Up to 15 seconds. Sing a clean-up song, say "Time to switch!", or record a student or parent.</p>' : '<p class="note">This browser can\'t record. Try Chrome or Safari, and open the page in its own tab.</p>');
      if (tab === "find") pane = '<form class="row" id="vsFind"><input type="search" id="vsQ" value="' + esc(q) + '" placeholder="Search, like bell, chime, applause, birds" aria-label="Search sounds"><button class="b pri">Search</button></form><p class="note">Free sounds from Openverse (Creative Commons). Short ones work best. The creator is saved with the sound.</p>' +
        found.map(function (f, i) { return '<div class="it"><button class="pl" data-fplay="' + i + '" aria-label="Play">▶</button><span style="flex:1;min-width:0"><b>' + esc(f.title || "Sound") + '</b><small>' + esc(f.creator || "Unknown") + ' · ' + esc((f.license || "").toUpperCase()) + (f.duration ? ' · ' + fmtS(f.duration / 1000) : "") + '</small></span><button class="b" data-fsave="' + i + '">Save</button></div>'; }).join("");
      if (tab === "file") pane = '<input type="file" id="vsFile" accept="audio/*"><p class="note">Pick a sound file from this device (mp3, m4a, wav). Short ones work best.</p>';
      M.innerHTML = '<div class="bx" role="dialog" aria-modal="true" aria-label="' + esc(o.title || "Pick a sound") + '"><div class="top"><h2>' + esc(o.title || "Pick a sound") + '</h2><span class="sp"></span><button class="b" data-close>Done</button></div>' +
        (mine.length ? '<h4>My sounds</h4>' + mine.map(function (x) { return itemRow(x, true); }).join("") : "") +
        '<h4>Built-in</h4>' + BUILT.map(function (x) { return itemRow(x, false); }).join("") +
        '<div class="seg"><button data-tab="rec" aria-pressed="' + (tab === "rec") + '">Record</button><button data-tab="find" aria-pressed="' + (tab === "find") + '">Search</button><button data-tab="file" aria-pressed="' + (tab === "file") + '">Upload</button></div>' +
        (tab ? '<div class="pane">' + pane + '</div>' : "") + '<p class="note" role="status">' + esc(msg) + '</p><p class="note">Your sounds stay in this browser on this device.</p></div>';
      var $$ = function (s) { return M.querySelectorAll(s); };
      $$("[data-close]").forEach(function (b) { b.onclick = close; });
      $$("[data-play]").forEach(function (b) { b.onclick = function () { play(b.dataset.play); }; });
      $$("[data-use]").forEach(function (b) { b.onclick = function () { choose(b.dataset.use); }; });
      $$("[data-del]").forEach(function (b) { b.onclick = function () { var id = b.dataset.del; if (!confirm('Delete "' + name(id) + '"?')) return; del(id).then(function () { if (cur === id) choose("chime"); else draw(); }); }; });
      $$("[data-ren]").forEach(function (i) { i.onkeydown = function (e) { if (e.key === "Enter") i.blur(); }; i.onblur = function () { var v = i.value.replace(/\s+/g, " ").trim(); if (v) rename(i.dataset.ren, v); else i.value = name(i.dataset.ren); }; });
      $$("[data-tab]").forEach(function (b) { b.onclick = function () { tab = tab === b.dataset.tab ? "" : b.dataset.tab; msg = ""; draw(); var f = M.querySelector("#vsQ,#vsRecN"); if (f) f.focus(); }; });
      var rb = M.querySelector("[data-rec]"); if (rb) rb.onclick = startRec;
      var sb = M.querySelector("[data-stop]"); if (sb) sb.onclick = function () { if (rec) rec.mr.stop(); };
      var fm = M.querySelector("#vsFind"); if (fm) fm.onsubmit = function (e) { e.preventDefault(); q = M.querySelector("#vsQ").value.trim(); if (q) search(); };
      $$("[data-fplay]").forEach(function (b) { b.onclick = function () { var f = found[+b.dataset.fplay]; stop(); var a = new Audio(f.url); playing = a; a.play().catch(function () { msg = "That one won't play here. Try another."; draw(); }); }; });
      $$("[data-fsave]").forEach(function (b) { b.onclick = function () { saveFound(found[+b.dataset.fsave]); }; });
      var fi = M.querySelector("#vsFile"); if (fi) fi.onchange = function () { var f = fi.files[0]; if (!f) return; if (f.size > 8e6) { msg = "That file is too big. Pick one under 8 MB."; draw(); return; } add({ name: f.name.replace(/\.[^.]+$/, ""), from: "file" }, f).then(function (it) { tab = ""; msg = "Saved."; choose(it.id); }).catch(function () { msg = "Couldn't save it in this browser (private browsing can block it)."; draw(); }); };
    }
    function startRec() {
      var nm = (M.querySelector("#vsRecN") || {}).value || "";
      navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }).then(function (st) {
        var mr = new MediaRecorder(st), parts = []; rec = { mr: mr, left: 15 };
        mr.ondataavailable = function (e) { if (e.data && e.data.size) parts.push(e.data); };
        mr.onstop = function () {
          st.getTracks().forEach(function (t) { t.stop(); }); clearInterval(rec && rec.tm); rec = null;
          var blob = new Blob(parts, { type: mr.mimeType || (parts[0] && parts[0].type) || "audio/webm" });
          if (blob.size < 800) { msg = "Nothing was heard. Try again a little closer to the mic."; draw(); return; }
          add({ name: nm.trim() || "My recording " + (meta().filter(function (x) { return x.from === "rec"; }).length + 1), from: "rec" }, blob).then(function (it) { tab = ""; msg = "Saved."; choose(it.id); }).catch(function () { msg = "Couldn't save the recording in this browser (private browsing can block it)."; draw(); });
        };
        mr.start(); rec.tm = setInterval(function () { if (!rec) return; rec.left--; if (rec.left <= 0) mr.stop(); else draw(); }, 1000); draw();
      }).catch(function () { msg = "The microphone is blocked. Allow the microphone for this site (the lock or ⓘ by the address), or open the page in its own tab, then try again."; draw(); });
    }
    function search() {
      msg = "Searching…"; found = []; draw();
      fetch("https://api.openverse.org/v1/audio/?page_size=20&q=" + encodeURIComponent(q)).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
        found = (d.results || []).filter(function (x) { return x.url; }); found.sort(function (a, b) { return (a.duration || 9e9) - (b.duration || 9e9); });
        msg = found.length ? "" : "Nothing found. Try another word."; draw(); var i = M.querySelector("#vsQ"); if (i) i.focus();
      }).catch(function () { msg = "Search isn't working right now. Check the internet, or record or upload a sound."; draw(); });
    }
    function saveFound(f) {
      var credit = (f.creator || "Unknown") + " · " + (f.license || "").toUpperCase() + " · " + (f.source || "Openverse"), base = { name: f.title || q, from: "web", credit: credit, link: f.foreign_landing_url || "" };
      msg = "Saving…"; draw();
      fetch(f.url).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) { if (b.size > 8e6) throw 0; return add(base, b); })
        .catch(function () { return add(Object.assign(base, { url: f.url })); })
        .then(function (it) { msg = "Saved to My sounds."; choose(it.id); });
    }
    draw();
  }
  window.VSSounds = { play: play, name: name, pick: pick, list: function () { return BUILT.concat(meta()); }, stop: stop };
})();
