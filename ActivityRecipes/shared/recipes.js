/* =====================================================================
   Activity Recipes connector
   Lets any of Caitlin's sites on cap136.pages.dev (Lesson Planner,
   Teacher Dash, PATHS Extended...) list, link and pick visual recipes
   made in Activity Recipes, without copying them.

   Add to a page:
     <script src="https://cap136.pages.dev/ActivityRecipes/shared/recipes.js"></script>

   Then:
     ActivityRecipes.list()            -> all recipes saved on this device
     ActivityRecipes.get(id)           -> one recipe
     ActivityRecipes.url(id)           -> link that opens the recipe
     ActivityRecipes.embedUrl(id)      -> link for an <iframe> (card only)
     ActivityRecipes.shareUrl(id)      -> link that works on ANY device
     ActivityRecipes.forTag("PATHS Unit 3") -> recipes tagged "Use with"
     ActivityRecipes.mount(el, function (recipe, link) {...})
                                       -> search + tap-to-pick box
   Recipes are kept in this browser (all cap136.pages.dev sites share it).
   ===================================================================== */
(function () {
  if (window.ActivityRecipes) return;
  var KEY = "ar:data", BASE = "https://cap136.pages.dev/ActivityRecipes/";
  function data() { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { return {}; } }
  function list() { return (data().recipes || []).slice(); }
  function get(id) { return list().find(function (r) { return r.id === id; }) || null; }
  function url(id) { return BASE + "#r=" + encodeURIComponent(id); }
  function embedUrl(id) { return BASE + "?embed=1#r=" + encodeURIComponent(id); }
  function pack(r) { return btoa(unescape(encodeURIComponent(JSON.stringify(r)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
  function shareUrl(id) { var r = get(id); return r ? BASE + "#share=" + pack(r) : ""; }
  function forTag(t) { t = String(t || "").toLowerCase(); return list().filter(function (r) { return (r.uses || []).concat(r.tags || []).some(function (x) { return String(x).toLowerCase() === t; }); }); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function mount(el, onPick) {
    var Q = "";
    function draw() {
      var all = list(), q = Q.toLowerCase();
      var show = all.filter(function (r) { return !q || (r.title + " " + (r.types || [r.type || ""]).join(" ") + " " + (r.tags || []).join(" ") + " " + (r.uses || []).join(" ")).toLowerCase().indexOf(q) >= 0; });
      el.innerHTML = '<div style="font-family:inherit"><input type="search" placeholder="Search activity recipes" value="' + esc(Q) + '" style="width:100%;min-height:38px;border:2px solid #222;border-radius:10px;padding:4px 10px;font:inherit">' +
        (all.length ? '<div style="display:grid;gap:6px;margin-top:8px;max-height:46vh;overflow:auto">' + show.map(function (r) {
          return '<button data-id="' + esc(r.id) + '" style="text-align:left;border:2px solid #ddd;background:#fff;border-radius:10px;padding:8px;cursor:pointer;font:inherit"><b>' + esc(r.title) + '</b><br><small>' + esc((r.types && r.types.length ? r.types : [r.type || ""]).join(", ")) + (r.steps ? " · " + r.steps.length + " steps" : "") + '</small></button>';
        }).join("") + '</div>' : '<p>No recipes on this device yet. <a href="' + BASE + '" target="_blank" rel="noopener">Open Activity Recipes</a></p>') + '</div>';
      var s = el.querySelector("input"); s.oninput = function () { Q = s.value; var p = s.selectionStart; draw(); var n = el.querySelector("input"); n.focus(); n.setSelectionRange(p, p); };
      el.querySelectorAll("[data-id]").forEach(function (b) { b.onclick = function () { var r = get(b.dataset.id); if (r && onPick) onPick(r, url(r.id)); }; });
    }
    draw();
  }
  window.ActivityRecipes = { list: list, get: get, url: url, embedUrl: embedUrl, shareUrl: shareUrl, forTag: forTag, mount: mount, base: BASE };
})();
