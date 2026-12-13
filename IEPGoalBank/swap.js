/* =====================================================================
   TEACHER DASH: CHANGE PICTURES EVERYWHERE
   Every page on this site loads this one file. Tap the 🖼️ button in the
   corner, tap any picture or icon, and pick a new one. The change shows
   on every page that uses the same picture.

   Your swaps are saved on this device right away, and published to every
   device in settings/YOUR-GITHUB-NAME-pictures.js when GitHub is connected
   (Teacher Dash → Settings → Make your changes permanent).
   Copies of the template have no pictures file, so they start with none.
   ===================================================================== */
(function () {
  if (window.TDSwap) return;
  var me = document.currentScript && document.currentScript.src || "";
  var BASE = me.replace(/swap\.js(\?.*)?$/, "");
  var HOST = /^([^.]+)\.github\.io$/i.exec(location.hostname);
  var NAME = HOST ? HOST[1].toLowerCase() : "";
  var FILE = "settings/" + (NAME || "my") + "-pictures.js";
  var LKEY = "td:picSwaps";

  /* Published swaps for this site (load before the page builds itself). */
  if (NAME && document.readyState === "loading") {
    document.write('<script src="' + BASE + FILE + "?v=" + Math.floor(Date.now() / 60000) + '" onerror="this.remove()"><\/script>');
  }

  /* ---------- the swap list ---------- */
  function jget(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function map() { var l = jget(LKEY, null); return l && typeof l === "object" ? l : (window.TD_PIC_SWAPS || {}); }
  function setMap(m) { try { localStorage.setItem(LKEY, JSON.stringify(m)); } catch (e) { toast("This browser is full. Use a picture link instead of a photo."); } }
  function norm(k) { return /^(https?:|data:|\.|\/)/i.test(k) ? k : String(k).replace(/️/g, ""); }
  function isImg(p) { return /^(https?:|data:image|\.\.?\/|\/)/i.test(p || ""); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  var EMO;
  try { EMO = new RegExp("(?:[0-9#*]\\uFE0F?\\u20E3)|(?:\\p{Regional_Indicator}{2})|(?:\\p{Extended_Pictographic}[\\uFE0F\\u{1F3FB}-\\u{1F3FF}]?(?:\\u200D\\p{Extended_Pictographic}[\\uFE0F\\u{1F3FB}-\\u{1F3FF}]?)*)", "gu"); }
  catch (e) { EMO = /[\uD83C-\uDBFF][\uDC00-\uDFFF]️?/g; }

  var SKIP = /^(SCRIPT|STYLE|TEXTAREA|INPUT|NOSCRIPT|CODE|PRE|SELECT)$/;
  function skipEl(el) { return !el || SKIP.test(el.tagName) || el.isContentEditable || (el.closest && el.closest(".tdswap-ui,.tdpk-back,[data-noswap]")); }

  var editing = false, busy = false;

  /* Text emoji → <span class="tdsw" data-o="emoji"> (only where needed). */
  function fillSpan(sp, m) {
    var o = sp.getAttribute("data-o"), r = m[norm(o)], v = r || o;
    sp.classList.toggle("tdsw-on", !!r);
    if (isImg(v)) sp.innerHTML = '<img class="tdsw-in" src="' + esc(v) + '" alt="" style="height:1em;width:1em;object-fit:contain;vertical-align:-0.12em;display:inline-block">';
    else sp.textContent = v;
  }
  function doText(node, m) {
    var p = node.parentNode; if (!p || skipEl(p)) return;
    if (p.classList && p.classList.contains("tdsw")) return;
    var t = node.nodeValue; EMO.lastIndex = 0; if (!EMO.test(t)) return;
    EMO.lastIndex = 0;
    var plainOnly = /^(OPTION|TITLE)$/.test(p.tagName) || (p.closest && p.closest("svg"));
    var parts = [], last = 0, hit = false, x;
    while ((x = EMO.exec(t))) {
      var g = x[0], r = m[norm(g)];
      if (!r && !editing) continue;
      if (plainOnly) { if (r && !isImg(r)) { parts.push(t.slice(last, x.index), r); last = x.index + g.length; hit = true; } continue; }
      parts.push(t.slice(last, x.index), { g: g }); last = x.index + g.length; hit = true;
    }
    if (!hit) return;
    parts.push(t.slice(last));
    if (plainOnly) { node.nodeValue = parts.join(""); return; }
    var f = document.createDocumentFragment();
    parts.forEach(function (q) {
      if (typeof q === "string") { if (q) f.appendChild(document.createTextNode(q)); return; }
      var s = document.createElement("span"); s.className = "tdsw"; s.setAttribute("data-o", q.g); fillSpan(s, m); f.appendChild(s);
    });
    p.replaceChild(f, node);
  }
  /* <img> pictures */
  function doImg(img, m) {
    if (skipEl(img) || img.classList.contains("tdsw-in")) return;
    var o = img.getAttribute("data-swap-o") || img.getAttribute("src"); if (!o) return;
    var r = m[norm(o)], nx = img.nextSibling, ie = nx && nx.classList && nx.classList.contains("tdsw-ie") ? nx : null;
    if (!r) {
      if (img.getAttribute("data-swap-o")) { img.setAttribute("src", o); img.removeAttribute("data-swap-o"); img.style.display = img.getAttribute("data-swap-d") || ""; img.classList.remove("tdsw-on"); }
      if (ie) ie.remove();
      return;
    }
    img.setAttribute("data-swap-o", o); img.classList.add("tdsw-on");
    if (isImg(r)) { if (img.getAttribute("src") !== r) img.setAttribute("src", r); if (ie) ie.remove(); if (img.style.display === "none") img.style.display = img.getAttribute("data-swap-d") || ""; return; }
    var h = img.getBoundingClientRect().height || img.height || 40;
    if (img.style.display !== "none") { img.setAttribute("data-swap-d", img.style.display || ""); }
    if (!ie) { ie = document.createElement("span"); ie.className = "tdsw-ie " + (img.className || "").replace(/\btdsw-on\b/, ""); img.parentNode.insertBefore(ie, img.nextSibling); }
    ie.setAttribute("data-o", o); ie.textContent = r;
    ie.style.cssText = "display:inline-grid;place-items:center;line-height:1;font-size:" + Math.round(h * 0.85) + "px;width:" + Math.round(h) + "px;height:" + Math.round(h) + "px";
    img.style.display = "none";
  }
  var mo;
  function apply(root) {
    var m = map(); if (!editing && !Object.keys(m).length && !document.querySelector(".tdsw,[data-swap-o]")) return;
    root = root || document.body; if (!root) return;
    busy = true;
    try {
      if (root.nodeType === 3) { doText(root, m); return; }
      if (root.nodeType !== 1 || skipEl(root)) return;
      root.querySelectorAll(".tdsw").forEach(function (s) { fillSpan(s, m); });
      if (root.tagName === "IMG") doImg(root, m);
      root.querySelectorAll("img").forEach(function (i) { doImg(i, m); });
      var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), list = [], n;
      while ((n = w.nextNode())) list.push(n);
      list.forEach(function (t) { doText(t, m); });
    } finally { mo.takeRecords(); busy = false; }
  }

  /* Keep up with pages that redraw themselves. */
  var pending = [], raf = 0;
  mo = new MutationObserver(function (muts) {
    if (busy) return;
    muts.forEach(function (mu) {
      if (mu.type === "characterData") pending.push(mu.target);
      else if (mu.type === "attributes") pending.push(mu.target);
      else mu.addedNodes.forEach(function (a) { pending.push(a); });
    });
    if (!raf) raf = requestAnimationFrame(function () {
      raf = 0; var q = pending; pending = [];
      q.forEach(function (n) { if (n.isConnected) apply(n); });
    });
  });

  /* ---------- the button, the bar and the list ---------- */
  var CSS = ".tdswap-btn{position:fixed;left:10px;bottom:10px;z-index:9998;width:42px;height:42px;border-radius:50%;border:2px solid #1d1626;background:#fff;font-size:21px;cursor:pointer;opacity:.6;box-shadow:0 3px 10px rgba(0,0,0,.2);display:grid;place-items:center;padding:0}" +
    ".tdswap-btn:hover{opacity:1}" +
    ".tdswap-bar{position:fixed;left:0;right:0;top:0;z-index:9999;background:#ff6b4a;color:#fff;font:800 16px/1.3 Nunito,system-ui,sans-serif;padding:10px 14px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;box-shadow:0 4px 14px rgba(0,0,0,.25)}" +
    ".tdswap-bar span{flex:1;min-width:200px}" +
    ".tdswap-ui button.b{border:2px solid #fff;background:rgba(255,255,255,.18);color:#fff;border-radius:10px;padding:6px 12px;font:800 15px Nunito,system-ui,sans-serif;cursor:pointer}" +
    ".tdswap-ui button.b.w{background:#fff;color:#1d1626}" +
    "body.td-swap-edit{padding-top:54px!important}" +
    "body.td-swap-edit .tdsw,body.td-swap-edit img:not(.tdswap-ui img):not(.tdpk-back img),body.td-swap-edit .tdsw-ie{outline:3px dashed #ff6b4a!important;outline-offset:2px;cursor:pointer!important;border-radius:6px}" +
    "body.td-swap-edit .tdsw:hover,body.td-swap-edit img:hover,body.td-swap-edit .tdsw-ie:hover{background:rgba(255,107,74,.25)}" +
    ".tdswap-toast{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:10001;background:#1d1626;color:#fff;border-radius:12px;padding:10px 16px;font:800 15px Nunito,system-ui,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.3);max-width:90vw;text-align:center}" +
    ".tdswap-back{position:fixed;inset:0;z-index:10000;background:rgba(20,14,30,.55);display:grid;place-items:center;padding:12px}" +
    ".tdswap-box{background:#fff;color:#1d1626;border-radius:18px;border:3px solid #1d1626;width:min(560px,100%);max-height:88vh;overflow:auto;padding:18px;font:16px/1.45 Nunito,system-ui,sans-serif}" +
    ".tdswap-box h2{font:600 24px Fredoka,Nunito,sans-serif;margin:0 0 6px}" +
    ".tdswap-box .r{display:flex;align-items:center;gap:12px;padding:8px 0;border-bottom:1px dashed #d8cde6}" +
    ".tdswap-box .pv{width:46px;height:46px;display:grid;place-items:center;font-size:36px;flex:none}" +
    ".tdswap-box .pv img{width:46px;height:46px;object-fit:contain}" +
    ".tdswap-box .r b{flex:1}" +
    ".tdswap-box button.k{border:2px solid #1d1626;background:#fff;border-radius:10px;padding:5px 12px;font:800 14px Nunito,sans-serif;cursor:pointer}" +
    ".tdswap-box button.k.p{background:#5b3c88;border-color:#5b3c88;color:#fff}" +
    ".tdswap-box .n{color:#5d5269;font-size:14px}" +
    "@media print{.tdswap-btn,.tdswap-bar,.tdswap-toast{display:none!important}}";
  var btn, bar;
  function addUi() {
    var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    btn = document.createElement("button"); btn.className = "tdswap-btn tdswap-ui"; btn.type = "button";
    btn.title = "Change pictures"; btn.setAttribute("aria-label", "Change pictures everywhere"); btn.textContent = "🖼️";
    btn.onclick = function () { edit(!editing); };
    document.body.appendChild(btn);
    if (document.getElementById("td-back")) btn.style.bottom = "62px";
    setInterval(function () {
      var hide = !!document.fullscreenElement || document.body.classList.contains("present") || !!document.querySelector("#pres.on.clean");
      btn.style.display = hide && !editing ? "none" : "";
    }, 800);
  }
  function edit(on) {
    editing = on; document.body.classList.toggle("td-swap-edit", on);
    if (on) {
      bar = document.createElement("div"); bar.className = "tdswap-bar tdswap-ui";
      bar.innerHTML = "<span>🖼️ Tap any picture with a dashed outline to change it on every page.</span>" +
        '<button class="b" type="button" data-l>My picture swaps (' + Object.keys(map()).length + ')</button><button class="b w" type="button" data-d>✓ Done</button>';
      document.body.appendChild(bar);
      bar.querySelector("[data-d]").onclick = function () { edit(false); };
      bar.querySelector("[data-l]").onclick = listBox;
      apply(document.body);
    } else if (bar) { bar.remove(); bar = null; }
  }
  function refreshBar() { var b = bar && bar.querySelector("[data-l]"); if (b) b.textContent = "My picture swaps (" + Object.keys(map()).length + ")"; }

  /* Clicks while changing pictures: pick the picture, block everything else. */
  document.addEventListener("click", function (e) {
    if (!editing) return;
    var t = e.target;
    if (t.closest(".tdswap-ui,.tdpk-back,.tdswap-back,.tdswap-toast")) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    var el = t.closest(".tdsw,.tdsw-ie") || (t.tagName === "IMG" ? t : null);
    if (!el) { toast("Tap a picture with a dashed outline. Tap ✓ Done when you're finished."); return; }
    var o = el.getAttribute("data-o") || el.getAttribute("data-swap-o") || el.getAttribute("src");
    if (!o) return;
    choose(o, el.getAttribute("alt") || (el.closest("[title]") && el.closest("[title]").getAttribute("title")) || "");
  }, true);
  ["pointerdown", "mousedown", "touchstart", "submit"].forEach(function (ev) {
    document.addEventListener(ev, function (e) {
      if (editing && !e.target.closest(".tdswap-ui,.tdpk-back,.tdswap-back,.tdswap-toast")) { e.stopPropagation(); if (ev === "submit") e.preventDefault(); }
    }, true);
  });

  function withPicker(cb) {
    if (window.TDPics) return cb();
    var s = document.createElement("script"); s.src = BASE + "pics.js"; s.onload = cb;
    s.onerror = function () { toast("The picture picker didn't load. Check your internet and try again."); };
    document.head.appendChild(s);
  }
  function choose(o, word) {
    withPicker(function () {
      TDPics.open({ title: "Change this picture everywhere", query: word, onPick: function (p) {
        var m = Object.assign({}, map()), k = norm(o);
        if (!p || p === o) delete m[k]; else m[k] = p;
        setMap(m); apply(document.body); refreshBar();
        toast(p && p !== o ? "Changed on every page. " + pubNote() : "Back to the original picture. " + pubNote());
        publishSoon();
      } });
    });
  }
  function prev(p) { return isImg(p) ? '<img src="' + esc(p) + '" alt="">' : esc(p); }
  function listBox() {
    var m = map(), keys = Object.keys(m);
    var bk = document.createElement("div"); bk.className = "tdswap-back tdswap-ui";
    bk.innerHTML = '<div class="tdswap-box" role="dialog" aria-modal="true" aria-label="My picture swaps"><h2>🖼️ My picture swaps</h2>' +
      '<p class="n" style="margin-top:0">Each swap changes that picture on every page of your site.</p>' +
      (keys.length ? keys.map(function (k) {
        return '<div class="r"><span class="pv">' + prev(k) + '</span>→<span class="pv">' + prev(m[k]) + '</span><b></b><button class="k" type="button" data-ch="' + esc(k) + '">Change</button><button class="k" type="button" data-un="' + esc(k) + '">Undo</button></div>';
      }).join("") : '<p class="n">No swaps yet. Tap any picture with a dashed outline to change it.</p>') +
      '<p class="n" style="margin-top:12px">' + pubNote(true) + "</p>" +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">' +
      (keys.length ? '<button class="k" type="button" data-all>Undo all</button>' : "") +
      (gh().on ? '<button class="k" type="button" data-pub>Publish now</button>' : '<button class="k" type="button" data-dl>⬇ Download pictures file</button>') +
      '<span style="flex:1"></span><button class="k p" type="button" data-x>Close</button></div></div>';
    document.body.appendChild(bk);
    function close() { bk.remove(); }
    bk.addEventListener("click", function (e) {
      var t = e.target;
      if (t === bk || t.closest("[data-x]")) return close();
      var u = t.closest("[data-un]"), c = t.closest("[data-ch]");
      if (u) { var mm = Object.assign({}, map()); delete mm[u.getAttribute("data-un")]; setMap(mm); apply(document.body); refreshBar(); publishSoon(); close(); listBox(); }
      else if (c) { close(); choose(c.getAttribute("data-ch"), ""); }
      else if (t.closest("[data-all]")) { if (confirm("Undo every picture swap?")) { setMap({}); apply(document.body); refreshBar(); publishSoon(); close(); listBox(); } }
      else if (t.closest("[data-pub]")) { publish(); close(); }
      else if (t.closest("[data-dl]")) { download(); }
    });
  }

  /* ---------- putting swaps on every device ---------- */
  function gh() {
    var tok = jget("td:ghToken", ""), repo = jget("td:ghRepo", "");
    if (!repo && NAME) { var p = location.pathname.split("/").filter(Boolean)[0]; if (p) repo = NAME + "/" + p; }
    return { tok: tok, repo: repo, auto: jget("td:ghAuto", true), on: !!(tok && repo) };
  }
  function pubNote(long) {
    if (gh().on) return long ? "GitHub is connected, so your swaps publish to every device by themselves (give it a minute or two)." : "Publishing to every device…";
    return long ? "Saved on this device. To show them on every device, connect GitHub once in Teacher Dash → Settings → Make your changes permanent, or download the pictures file and upload it into the settings folder of your repository."
      : "Saved on this device. See My picture swaps to put it on every device.";
  }
  function fileText() {
    return "/* MY PICTURE SWAPS (" + (NAME || "my") + ")\n   Made with Teacher Dash on " + new Date().toLocaleDateString() + ".\n" +
      "   Each line changes one picture on every page of this site. Change them with the 🖼️ button\n   in the corner of any page. */\n\nwindow.TD_PIC_SWAPS = " + JSON.stringify(map(), null, 2) + ";\n";
  }
  function download() {
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([fileText()], { type: "text/javascript" }));
    a.download = (NAME || "my") + "-pictures.js"; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 500);
  }
  var pt;
  function publishSoon() { var g = gh(); if (g.on && g.auto !== false) { clearTimeout(pt); pt = setTimeout(publish, 1500); } }
  function publish() {
    var g = gh(); if (!g.on) return;
    var url = "https://api.github.com/repos/" + g.repo + "/contents/" + FILE;
    var H = { "Accept": "application/vnd.github+json", "Authorization": "Bearer " + g.tok };
    fetch(url, { headers: H }).then(function (r) { return r.status === 404 ? {} : r.json(); }).then(function (j) {
      return fetch(url, { method: "PUT", headers: H, body: JSON.stringify({ message: "Update picture swaps from Teacher Dash", content: btoa(unescape(encodeURIComponent(fileText()))), sha: j.sha }) });
    }).then(function (r) {
      toast(r.ok ? "✅ Picture swaps published. Every device gets them in a minute or two." : "⚠️ Couldn't publish picture swaps (" + r.status + "). Check GitHub in Teacher Dash → Settings.");
    }).catch(function () { toast("⚠️ Couldn't reach GitHub. Your swaps are still saved on this device."); });
  }

  var tt;
  function toast(msg) {
    var el = document.querySelector(".tdswap-toast");
    if (!el) { el = document.createElement("div"); el.className = "tdswap-toast tdswap-ui"; document.body.appendChild(el); }
    el.textContent = msg; clearTimeout(tt); tt = setTimeout(function () { el.remove(); }, 4200);
  }

  function start() {
    addUi(); apply(document.body);
    mo.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["src"] });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();

  window.TDSwap = { map: map, apply: apply, edit: edit };
})();
