/* =====================================================================
   TEACHER DASH VISUALS
   One picture library shared by the dash and every hub on this site.
   Pictures are saved in this browser only (key "td:visuals").
   Photos are shrunk before saving so lots of them fit.
   ===================================================================== */
(function () {
  var KEY = "td:visuals";

  /* Starter pictures. Teachers can hide or replace any of them. */
  var STARTER = [
    ["Morning meeting", "🪑"], ["Circle time", "⭕"], ["Reading", "📖"], ["Writing", "✏️"], ["Math", "🔢"],
    ["Science", "🔬"], ["Centers", "🧩"], ["Work time", "📝"], ["Computer", "💻"], ["iPad", "📱"],
    ["Snack", "🍎"], ["Lunch", "🍽️"], ["Recess", "🛝"], ["Gym", "🏀"], ["Art", "🎨"], ["Music", "🎵"],
    ["Library", "📚"], ["Bathroom", "🚽"], ["Wash hands", "🧼"], ["Break", "🧸"], ["Sensory break", "🌀"],
    ["Calm corner", "🫧"], ["Deep breaths", "🌬️"], ["Movement", "🤸"], ["Walk", "🚶"], ["Clean up", "🧹"],
    ["Pack up", "🎒"], ["Bus", "🚌"], ["Car rider", "🚗"], ["Home", "🏠"], ["Speech", "🗣️"], ["OT", "✂️"],
    ["Quiet", "🤫"], ["Listen", "👂"], ["Look", "👀"], ["Wait", "✋"], ["Help", "🙋"], ["All done", "✅"],
    ["Line up", "🚸"], ["Sit down", "🪑"], ["Play", "🎲"], ["Blocks", "🧱"], ["Puzzle", "🧩"], ["Bubbles", "🫧"],
    ["Music break", "🎧"], ["Video", "📺"], ["Sticker", "⭐"], ["Treat", "🍪"], ["Outside", "🌳"], ["Field trip", "🚌"]
  ];

  /* Word → emoji guesses, for "type a word" adding. */
  var WORDS = {
    apple:"🍎",snack:"🍎",lunch:"🍽️",eat:"🍽️",food:"🍽️",drink:"🥤",water:"💧",milk:"🥛",cookie:"🍪",pizza:"🍕",
    read:"📖",book:"📖",story:"📖",write:"✏️",pencil:"✏️",math:"🔢",count:"🔢",numbers:"🔢",science:"🔬",art:"🎨",
    paint:"🎨",color:"🖍️",music:"🎵",sing:"🎤",song:"🎵",dance:"💃",gym:"🏀",ball:"⚽",recess:"🛝",playground:"🛝",
    outside:"🌳",walk:"🚶",run:"🏃",swing:"🛝",bathroom:"🚽",potty:"🚽",toilet:"🚽",wash:"🧼",hands:"🧼",
    break:"🧸",calm:"🫧",breathe:"🌬️",quiet:"🤫",listen:"👂",look:"👀",wait:"✋",stop:"🛑",help:"🙋",done:"✅",
    finished:"✅",computer:"💻",ipad:"📱",tablet:"📱",video:"📺",tv:"📺",bus:"🚌",car:"🚗",home:"🏠",mom:"👩",
    dad:"👨",teacher:"🧑‍🏫",friend:"🧒",friends:"🧒",speech:"🗣️",talk:"🗣️",ot:"✂️",cut:"✂️",glue:"🧴",
    blocks:"🧱",legos:"🧱",lego:"🧱",puzzle:"🧩",cars:"🚗",train:"🚂",dino:"🦕",dinosaur:"🦕",bubbles:"🫧",
    sticker:"⭐",star:"⭐",treat:"🍪",prize:"🎁",reward:"🎁",clean:"🧹",pack:"🎒",backpack:"🎒",coat:"🧥",
    jacket:"🧥",shoes:"👟",sleep:"😴",rest:"😴",nap:"😴",happy:"😀",sad:"😢",mad:"😠",angry:"😠",tired:"😴",
    scared:"😨",sick:"🤒",hurt:"🤕",phone:"📱",game:"🎲",play:"🎲",circle:"⭕",meeting:"🪑",sit:"🪑",chair:"🪑",
    line:"🚸",library:"📚",field:"🚌",trip:"🚌",birthday:"🎂",party:"🎉",holiday:"🎉",cooking:"🍳",bake:"🧁",
    garden:"🌱",plant:"🌱",dog:"🐶",cat:"🐱",fish:"🐟",bug:"🐛",sensory:"🌀",swing2:"🛝",trampoline:"🤸",
    movement:"🤸",yoga:"🧘",stretch:"🧘",first:"1️⃣",then:"2️⃣",yes:"👍",no:"👎",more:"➕"
  };

  function read() {
    try { var v = localStorage.getItem(KEY); return v ? JSON.parse(v) : null; } catch (e) { return null; }
  }
  function write(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); return true; }
    catch (e) { return false; }
  }
  function uid() { return "v" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  function all() {
    var list = read();
    if (!list) {
      list = STARTER.map(function (s, i) { return { id: "s" + i, name: s[0], emoji: s[1], src: "", starter: true }; });
      write(list);
    }
    return list;
  }
  function save(list) { return write(list); }
  function add(item) {
    var list = all();
    item.id = item.id || uid();
    list.unshift(item);
    if (!write(list)) return null;
    return item;
  }
  function update(id, patch) {
    var list = all(), it = list.find(function (v) { return v.id === id; });
    if (!it) return false;
    Object.assign(it, patch);
    return write(list);
  }
  function remove(id) { return write(all().filter(function (v) { return v.id !== id; })); }
  function byId(id) { return all().find(function (v) { return v.id === id; }); }
  function byName(name) {
    var n = String(name || "").toLowerCase().trim();
    if (!n) return null;
    var list = all();
    return list.find(function (v) { return v.name.toLowerCase() === n; }) ||
      list.find(function (v) { return n.indexOf(v.name.toLowerCase()) > -1 || v.name.toLowerCase().indexOf(n) > -1; }) || null;
  }
  /* Best guess for a schedule item like "Reading centers" */
  function guess(text) {
    var hit = byName(text);
    if (hit) return hit;
    var ws = String(text || "").toLowerCase().split(/[^a-z0-9]+/);
    for (var i = 0; i < ws.length; i++) if (WORDS[ws[i]]) return { name: text, emoji: WORDS[ws[i]], src: "" };
    return null;
  }
  function emojiFor(word) {
    var ws = String(word || "").toLowerCase().split(/[^a-z0-9]+/);
    for (var i = 0; i < ws.length; i++) if (WORDS[ws[i]]) return WORDS[ws[i]];
    return "";
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  /* HTML for a picture: photo if there is one, else the emoji, else the first letter. */
  function pic(v, cls) {
    cls = cls || "vis-pic";
    if (!v) return '<span class="' + cls + '">❔</span>';
    if (v.src) return '<img class="' + cls + '" src="' + esc(v.src) + '" alt="' + esc(v.name) + '" loading="lazy">';
    return '<span class="' + cls + '" role="img" aria-label="' + esc(v.name) + '">' + esc(v.emoji || (v.name || "?").charAt(0).toUpperCase()) + "</span>";
  }

  /* Turn Google Drive share links into picture links. */
  function fixLink(u) {
    u = String(u || "").trim();
    var m = /drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]{20,})/.exec(u);
    if (m) return "https://lh3.googleusercontent.com/d/" + m[1] + "=w600";
    return u;
  }

  /* Shrink a photo file to a small JPEG data URL. */
  function shrink(file, max) {
    max = max || 480;
    return new Promise(function (res, rej) {
      var r = new FileReader();
      r.onerror = rej;
      r.onload = function () {
        var img = new Image();
        img.onerror = rej;
        img.onload = function () {
          var s = Math.min(1, max / Math.max(img.width, img.height));
          var c = document.createElement("canvas");
          c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
          var x = c.getContext("2d");
          x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height);
          x.drawImage(img, 0, 0, c.width, c.height);
          res(c.toDataURL("image/jpeg", 0.8));
        };
        img.src = r.result;
      };
      r.readAsDataURL(file);
    });
  }

  /* ---------- The "Add a picture" pop-up, used everywhere ---------- */
  var CSS = '.vis-dlg{border:3px solid #1d1626;border-radius:18px;padding:0;max-width:min(560px,94vw);width:560px;box-shadow:6px 6px 0 #1d1626;font-family:Nunito,system-ui,sans-serif;color:#1d1626;background:#fff}' +
    '.vis-dlg::backdrop{background:rgba(29,22,38,.45)}.vis-dlg form{padding:18px}.vis-dlg h3{margin:0 0 4px;font:600 22px Fredoka,Nunito,sans-serif}' +
    '.vis-dlg label{display:block;font-weight:900;font-size:14px;margin-top:10px}.vis-dlg input[type=text],.vis-dlg input[type=url]{width:100%;min-height:44px;border:2px solid #1d1626;border-radius:10px;padding:6px 10px;font:inherit;box-sizing:border-box}' +
    '.vis-ways{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px;margin-top:10px}' +
    '.vis-way{border:2px solid #1d1626;background:#f6f1fb;border-radius:12px;padding:10px 6px;font:800 14px Nunito,sans-serif;cursor:pointer;text-align:center;min-height:64px;color:#1d1626}' +
    '.vis-way b{display:block;font-size:24px}.vis-prev{display:flex;gap:12px;align-items:center;margin-top:12px;min-height:96px;border:2px dashed #b9a6e0;border-radius:12px;padding:8px}' +
    '.vis-prev .vis-big{width:88px;height:88px;object-fit:contain;font-size:64px;line-height:88px;text-align:center;display:block;border-radius:10px;background:#fff}' +
    '.vis-row{display:flex;gap:8px;justify-content:flex-end;margin-top:14px;flex-wrap:wrap}.vis-btn{border:3px solid #1d1626;background:#ff6b4a;color:#fff;border-radius:12px;padding:8px 14px;min-height:44px;font:900 15px Nunito,sans-serif;cursor:pointer}' +
    '.vis-btn.gh{background:#fff;color:#1d1626;border-color:#ccc}.vis-note{font-size:13px;color:#5d5269;font-weight:700;margin:6px 0 0}.vis-emo{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}' +
    '.vis-emo button{font-size:26px;width:44px;height:44px;border:2px solid #eee;border-radius:10px;background:#fff;cursor:pointer}' +
    '.vis-pic{display:inline-block}img.vis-pic{object-fit:contain}';
  function css() {
    if (document.getElementById("vis-css")) return;
    var s = document.createElement("style"); s.id = "vis-css"; s.textContent = CSS; document.head.appendChild(s);
  }
  var QUICK = ["😀","🙂","😐","😢","😠","😴","👍","👎","⭐","❤️","🎉","🏆","🧸","🚗","🦕","🐶","🐱","🦄","⚽","🎮","🍕","🍪","🎈","🌈"];

  /* open({name}) → Promise of the saved visual (or null if cancelled). */
  function open(opts) {
    opts = opts || {};
    css();
    return new Promise(function (done) {
      var d = document.createElement("dialog");
      d.className = "vis-dlg";
      d.innerHTML = '<form method="dialog"><h3>' + esc(opts.title || "Add a picture") + '</h3>' +
        '<p class="vis-note">Type what it is, then pick a picture any way you like. You can also paste a copied picture (Ctrl/⌘+V) or drop one here.</p>' +
        '<label>Name<input type="text" name="nm" value="' + esc(opts.name || "") + '" placeholder="e.g. Snack, Swing, Mrs. B" required></label>' +
        '<div class="vis-ways">' +
        '<button type="button" class="vis-way" data-w="photo"><b>🖼️</b>Upload a photo</button>' +
        '<button type="button" class="vis-way" data-w="cam"><b>📷</b>Take a photo</button>' +
        '<button type="button" class="vis-way" data-w="link"><b>🔗</b>Paste a link</button>' +
        '<button type="button" class="vis-way" data-w="emo"><b>😀</b>Pick an emoji</button></div>' +
        '<input type="file" accept="image/*" hidden data-f="photo"><input type="file" accept="image/*" capture="environment" hidden data-f="cam">' +
        '<div data-p="link" hidden><label>Picture link (Google Drive share links work)<input type="url" name="url" placeholder="https://..."></label></div>' +
        '<div data-p="emo" hidden><label>Emoji (type or tap one)<input type="text" name="emo" maxlength="8" placeholder="🙂"></label><div class="vis-emo"></div></div>' +
        '<div class="vis-prev"><span class="vis-big"></span><span class="vis-note" data-msg>No picture yet. If you skip it, the name\'s first letter or a matching emoji is used.</span></div>' +
        '<div class="vis-row"><button type="button" class="vis-btn gh" data-x>Cancel</button><button class="vis-btn" data-ok>Save picture</button></div></form>';
      document.body.appendChild(d);
      var f = d.querySelector("form"), st = { src: "", emoji: "" };
      var nm = f.nm, prev = d.querySelector(".vis-big"), msg = d.querySelector("[data-msg]");
      function show() {
        var v = { name: nm.value, src: st.src, emoji: st.emoji || emojiFor(nm.value) };
        prev.outerHTML = pic(v, "vis-big"); prev = d.querySelector(".vis-big");
        msg.textContent = st.src ? "Photo ready." : (st.emoji ? "Emoji ready." : (v.emoji ? "Using a matching emoji. Pick a photo to change it." : "No picture yet. If you skip it, the first letter is used."));
      }
      nm.oninput = show;
      d.querySelector(".vis-emo").innerHTML = QUICK.map(function (e) { return '<button type="button">' + e + "</button>"; }).join("");
      d.querySelector(".vis-emo").onclick = function (e) { if (e.target.tagName === "BUTTON") { f.emo.value = e.target.textContent; st.emoji = f.emo.value; st.src = ""; show(); } };
      f.emo.oninput = function () { st.emoji = f.emo.value.trim(); st.src = ""; show(); };
      f.url.oninput = function () { st.src = fixLink(f.url.value); st.emoji = ""; show(); };
      function useFile(file) {
        if (!file || !/^image\//.test(file.type)) return;
        msg.textContent = "Shrinking photo...";
        shrink(file).then(function (u) { st.src = u; st.emoji = ""; if (!nm.value) nm.value = (file.name || "").replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").slice(0, 40); show(); })
          .catch(function () { msg.textContent = "That photo couldn't be read. Try another."; });
      }
      d.querySelectorAll("[data-f]").forEach(function (i) { i.onchange = function () { useFile(i.files[0]); }; });
      d.querySelectorAll("[data-w]").forEach(function (b) {
        b.onclick = function () {
          var w = b.dataset.w;
          if (w === "photo" || w === "cam") { d.querySelector('[data-f="' + w + '"]').click(); return; }
          d.querySelectorAll("[data-p]").forEach(function (p) { p.hidden = p.dataset.p !== w; });
          (w === "link" ? f.url : f.emo).focus();
        };
      });
      d.addEventListener("paste", function (e) {
        var it = [].slice.call((e.clipboardData || {}).items || []).find(function (x) { return x.type.indexOf("image") === 0; });
        if (it) { e.preventDefault(); useFile(it.getAsFile()); }
      });
      d.addEventListener("dragover", function (e) { e.preventDefault(); });
      d.addEventListener("drop", function (e) { e.preventDefault(); useFile(e.dataTransfer.files[0]); });
      function close(v) { d.close(); d.remove(); done(v); }
      d.querySelector("[data-x]").onclick = function () { close(null); };
      d.addEventListener("cancel", function () { setTimeout(function () { if (d.isConnected) { d.remove(); done(null); } }); });
      f.onsubmit = function (e) {
        e.preventDefault();
        var name = nm.value.trim(); if (!name) { nm.focus(); return; }
        var item = { name: name, src: st.src, emoji: st.src ? "" : (st.emoji || emojiFor(name)) };
        var saved = opts.edit ? (update(opts.edit, item) ? Object.assign(byId(opts.edit) || {}, item) : null) : add(item);
        if (!saved) { msg.textContent = "This browser is out of room for photos. Delete a few photos or use links or emoji instead."; return; }
        close(saved);
      };
      if (opts.edit) { var ex = byId(opts.edit); if (ex) { nm.value = ex.name; st.src = ex.src || ""; st.emoji = ex.emoji || ""; if (/^https?:/.test(ex.src)) f.url.value = ex.src; } }
      show();
      d.showModal();
      nm.focus();
    });
  }

  /* pick({title}) → Promise of a chosen visual. Shows the library with search + "Add new". */
  function pick(opts) {
    opts = opts || {};
    css();
    return new Promise(function (done) {
      var d = document.createElement("dialog");
      d.className = "vis-dlg";
      d.style.width = "720px";
      d.innerHTML = '<form method="dialog"><h3>' + esc(opts.title || "Pick a picture") + '</h3>' +
        '<div style="display:flex;gap:8px;margin-top:8px"><input type="text" name="q" placeholder="Search pictures" style="flex:1;min-height:44px;border:2px solid #1d1626;border-radius:10px;padding:6px 10px;font:inherit">' +
        '<button type="button" class="vis-btn" data-new>+ New picture</button></div>' +
        '<div data-g style="display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px;margin-top:10px;max-height:52vh;overflow:auto"></div>' +
        '<div class="vis-row"><button type="button" class="vis-btn gh" data-x>Cancel</button></div></form>';
      document.body.appendChild(d);
      var g = d.querySelector("[data-g]"), q = d.querySelector("[name=q]");
      function draw() {
        var t = q.value.toLowerCase().trim();
        var list = all().filter(function (v) { return !v.hidden && (!t || v.name.toLowerCase().indexOf(t) > -1); });
        g.innerHTML = list.map(function (v) {
          return '<button type="button" data-id="' + esc(v.id) + '" style="border:2px solid #ddd;border-radius:12px;background:#fff;padding:6px;cursor:pointer;font:800 13px Nunito,sans-serif;color:#1d1626">' +
            pic(v, "vis-pic") + '<span style="display:block;margin-top:4px">' + esc(v.name) + "</span></button>";
        }).join("") || '<p class="vis-note">No match. Tap + New picture to add it.</p>';
        g.querySelectorAll(".vis-pic").forEach(function (p) { p.style.cssText = "width:64px;height:64px;font-size:46px;line-height:64px;display:block;margin:0 auto;object-fit:contain"; });
      }
      function close(v) { d.close(); d.remove(); done(v); }
      q.oninput = draw;
      g.onclick = function (e) { var b = e.target.closest("[data-id]"); if (b) close(byId(b.dataset.id)); };
      d.querySelector("[data-x]").onclick = function () { close(null); };
      d.querySelector("[data-new]").onclick = function () { d.close(); open({ name: q.value }).then(function (v) { d.remove(); done(v); }); };
      d.addEventListener("cancel", function () { setTimeout(function () { if (d.isConnected) { d.remove(); done(null); } }); });
      draw();
      d.showModal();
      q.focus();
    });
  }

  function used() {
    var n = 0; try { n = (localStorage.getItem(KEY) || "").length; } catch (e) {}
    return Math.round(n / 1024);
  }

  window.TDVisuals = { all: all, save: save, add: add, update: update, remove: remove, byId: byId, byName: byName,
    guess: guess, emojiFor: emojiFor, pic: pic, open: open, pick: pick, fixLink: fixLink, shrink: shrink, usedKB: used };
})();
