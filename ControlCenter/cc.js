/* Control Center helper (cap136/ControlCenter). Each site loads this first, in <head>.
   1) ?cc=visitor shows the page the way a visitor sees it, for this one look only:
      admin keys, GitHub keys and sign-ins are hidden from the page, and anything done in that look isn't saved.
   2) Sites you put ON HOLD in Control Center show a notice to visitors. Your admin devices still see the site.
   3) LOCK EDITING hides the edit buttons from visitors. */
(function(){
  try{
    var seg = (location.pathname.split("/")[1] || "").toLowerCase();
    var P = new URLSearchParams(location.search), mode = P.get("cc") || "";
    var S = Storage.prototype, get = S.getItem, set = S.setItem, rem = S.removeItem;
    var SECRET = /(^|[:_-])(admin|ghToken|gh_token|sh_token|token|pin)$|(^|[:_-])pe-on$|-pe-pin$/i;
    function realAdmin(){
      try{ var ls = window.localStorage; for(var i=0;i<ls.length;i++){ var k = S.key.call(ls,i)||""; if(/ghToken$/.test(k) && get.call(ls,k)) return true; if(/^igb:admin$/.test(k) && get.call(ls,k)==="1") return true; } }catch(e){}
      return false;
    }
    var ADMIN = realAdmin();
    if(mode === "visitor"){
      /* nothing done in a visitor look is saved: changes stay in memory until the page closes */
      var mem = {}, gone = {};
      S.getItem = function(k){ k = String(k); if(k in mem) return mem[k]; if(gone[k] || SECRET.test(k)) return null; return get.call(this, k); };
      S.setItem = function(k, v){ k = String(k); mem[k] = String(v); delete gone[k]; };
      S.removeItem = function(k){ k = String(k); delete mem[k]; gone[k] = 1; };
      ADMIN = false;
      document.documentElement.classList.add("cc-visitor");
    }
    window.CC = {site: seg, mode: mode, admin: ADMIN};
    /* status from Control Center */
    document.write('<script src="https://cap136.pages.dev/ControlCenter/status.js?v=' + Math.floor(Date.now()/60000) + '" onerror="this.remove()"><\/script>');
    document.write('<script>(' + function(){
      var st = (window.CC_STATUS || {})[window.CC.site] || {};
      window.CC.status = st;
      if(st.lock && !window.CC.admin){
        var css = document.createElement("style");
        css.textContent = "#editToggle,#adminToggle,.pe-toggle,.ych-pill,.edit-toggle,[data-cc-edit]{display:none!important}";
        document.head.appendChild(css);
      }
      if(st.hold && !window.CC.admin){
        var paint = function(){
          if(document.getElementById("cc-hold")) return;
          var d = document.createElement("div"); d.id = "cc-hold";
          d.setAttribute("role","dialog"); d.setAttribute("aria-label","This site is on hold");
          d.style.cssText = "position:fixed;inset:0;z-index:2147483647;background:#f5f7f6;color:#1d2b27;display:grid;place-items:center;padding:24px;font:17px/1.5 system-ui,-apple-system,Segoe UI,sans-serif;text-align:center";
          var msg = String(st.notice || "This site is taking a short break. Please check back soon.").replace(/[&<>]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;"}[c]; });
          d.innerHTML = '<div style="max-width:520px"><div style="font:600 1.6rem/1.2 system-ui,sans-serif;margin-bottom:10px">' + (st.title ? String(st.title).replace(/[&<>]/g,"") : "Back soon") + '</div><p style="margin:0;color:#5a6b66">' + msg + '</p></div>';
          (document.body || document.documentElement).appendChild(d);
        };
        if(document.body) paint(); else document.addEventListener("DOMContentLoaded", paint);
      }
    } + ')();<\/script>');
  }catch(e){}
})();
