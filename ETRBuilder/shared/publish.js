/* ETR Builder: publish page-editor changes to settings/site.js in this repository (admin devices with a GitHub key).
   Uses the same GitHub key as the IEP Goal Bank / Teacher Dash if it includes this repository. */
(function(){
  function raw(k){ try{ var v = localStorage.getItem(k); return v ? JSON.parse(v) : ""; }catch(e){ return localStorage.getItem(k)||""; } }
  function gh(){
    var tok = raw("etr:ghToken") || raw("igb:ghToken") || raw("td:ghToken");
    var host = /^([^.]+)\.github\.io$/i.exec(location.hostname), seg = location.pathname.split("/").filter(Boolean)[0];
    var repo = raw("etr:ghRepo") || (host && seg ? host[1]+"/"+seg : "");
    return {tok:tok, repo:repo, on:!!(tok && repo)};
  }
  var t = null, busy = false, again = false;
  function say(m){ document.querySelectorAll(".pe-bar .saved").forEach(function(s){ s.textContent = m; s.classList.add("show"); }); }
  function picIds(pe){ var ids = {}; for(var k in (pe&&pe.pages)||{}) (pe.pages[k].items||[]).forEach(function(it){ if(it.img) ids[it.img]=1; }); return Object.keys(ids); }
  async function publish(){
    var g = gh(); if(!g.on || !window.PageEditor) return;
    if(busy){ again = true; return; } busy = true; say("Publishing...");
    var H = {"Accept":"application/vnd.github+json","Authorization":"Bearer "+g.tok}, base = "https://api.github.com/repos/"+g.repo+"/contents/settings/";
    try{
      var pe = JSON.parse(JSON.stringify(window.PageEditor.data()));
      var up = Object.assign({}, (window.IGB_SITE||{}).pics||{}, raw("etr:picsUp")||{});
      for(var id of picIds(pe)){
        if(up[id]) continue; var d = window.PageEditor.img(id); var m = /^data:image\/(\w+);base64,/.exec(d||""); if(!m) continue;
        var file = id+"."+(m[1]==="jpeg"?"jpg":m[1]);
        var r0 = await fetch(base+"pics/"+file, {method:"PUT", headers:H, body:JSON.stringify({message:"Page picture", content:d.split(",")[1]})});
        if(r0.ok || r0.status===422){ up[id] = file; localStorage.setItem("etr:picsUp", JSON.stringify(up)); }
      }
      var pics = {}; picIds(pe).forEach(function(id){ if(up[id]) pics[id] = up[id]; });
      var body = "/* ETR Builder site settings (page editor). Made by the site; you don't need to edit this by hand. */\nwindow.IGB_SITE = " + JSON.stringify({pe:pe, pics:pics, _at:new Date().toISOString()}, null, 1) + ";\n";
      var sha; var cur = await fetch(base+"site.js?t="+Date.now(), {headers:H}); if(cur.ok) sha = (await cur.json()).sha;
      var r = await fetch(base+"site.js", {method:"PUT", headers:H, body:JSON.stringify(Object.assign({message:"Page editor: update", content:btoa(unescape(encodeURIComponent(body)))}, sha?{sha:sha}:{}))});
      say(r.ok ? "Published to every device" : "Saved here. Your GitHub key can't write to "+g.repo+" yet.");
    }catch(e){ say("Saved here (offline)."); }
    busy = false; if(again){ again = false; soon(); }
  }
  function soon(){ clearTimeout(t); t = setTimeout(publish, 2500); }
  window.IGB_PE_SAVED = function(){ if(gh().on){ soon(); return "Saving to every device..."; } return "Saved on this device"; };
  /* ?admin turns on Edit page for this device; ?admin=off turns it off */
  try{ var q = new URLSearchParams(location.search).get("admin"); if(q==="off") localStorage.removeItem("igb:admin"); else if(q!==null) localStorage.setItem("igb:admin","1"); }catch(e){}
})();
