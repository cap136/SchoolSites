/* Same-size cards (Dec 21 2026). Every card and folder starts at one size. More than fits scrolls inside it, like a little window.
   Expand opens it up right there (remembered on this device); New tab opens just that one. */
(function(){
"use strict";
const KEY="mmm-open",V=document.getElementById("view");let OPEN;try{OPEN=new Set(JSON.parse(localStorage.getItem(KEY)||"[]"))}catch(e){OPEN=new Set()}
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify([...OPEN].slice(-300)))}catch(e){}};
const SEL="#view .mm-c,#view .tr-c,#view .dz-col";
const page=()=>location.origin+location.pathname;
const id=c=>c.dataset.col!==undefined?"col-"+c.dataset.col:(c.classList.contains("dz-m")?"m-":"")+(c.dataset.i||(c.querySelector("h4")||{}).textContent||"");
function url(c){if(c.dataset.col!==undefined)return page()+"#drop-"+(c.dataset.col||"tosort");if(c.classList.contains("dz-c"))return page()+"#drop-"+c.dataset.i;if(c.classList.contains("mm-c")&&c.dataset.i)return page()+"#x-"+encodeURIComponent(c.dataset.i);const a=c.querySelector('a[target="_blank"][href^="http"]');return a?a.href:""}
const box=c=>c.dataset.col!==undefined?c.querySelector(".dz-cl"):c;
function fit(c){const b=c.querySelector(":scope>.cz>[data-cz]");if(!b)return;const on=c.classList.contains("cz-on"),x=box(c),more=on||x.scrollHeight>x.clientHeight+6;b.hidden=!more;c.classList.toggle("cz-more",more&&!on)}
function dress(){document.querySelectorAll(SEL).forEach(c=>{if(c.querySelector(":scope>.cz"))return;const on=OPEN.has(id(c)),u=url(c),d=document.createElement("div");d.className="cz noprint pe-free";c.classList.toggle("cz-on",on);
  d.innerHTML=`<button type="button" data-cz aria-expanded="${on}">${on?"Shrink":"Expand"}</button>`;if(u){const a=document.createElement("a");a.href=u;a.target="_blank";a.rel="noopener";a.textContent="New tab";d.appendChild(a)}c.appendChild(d);fit(c)})}
let raf=0;new MutationObserver(()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;dress()})}).observe(V,{childList:true,subtree:true});
/* pictures and folded parts change what fits */
V.addEventListener("load",e=>{const c=e.target.closest&&e.target.closest(SEL);if(c)fit(c)},true);V.addEventListener("toggle",e=>{const c=e.target.closest&&e.target.closest(SEL);if(c)fit(c)},true);
let RT;addEventListener("resize",()=>{clearTimeout(RT);RT=setTimeout(()=>document.querySelectorAll(SEL).forEach(fit),200)});
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#view [data-cz]");if(!b)return;e.preventDefault();e.stopPropagation();const c=b.closest(".mm-c,.tr-c,.dz-col"),k=id(c),on=!c.classList.contains("cz-on");c.classList.toggle("cz-on",on);on?OPEN.add(k):OPEN.delete(k);keep();b.textContent=on?"Shrink":"Expand";b.setAttribute("aria-expanded",on);box(c).scrollTop=0;fit(c);if(!on&&c.getBoundingClientRect().top<0)c.scrollIntoView({block:"start"})},true);
const st=document.createElement("style");st.textContent=`
@media screen{
#view .mm-c:not(.cz-on){height:430px;overflow:auto;box-sizing:border-box;scrollbar-width:thin}#view .tr-c:not(.cz-on){height:400px;overflow:auto;box-sizing:border-box;scrollbar-width:thin}
#view .dz-m:not(.cz-on){height:268px}#view .dz-m .dz-cv{aspect-ratio:auto;height:138px}#view .dz-m:not(.cz-on) h4:not(:focus){display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}#view .mm-grid,#view .tr-grid{align-items:start}#view .mm-c>*,#view .tr-c>*{flex-shrink:0}#view .mm-c{padding-bottom:0;box-sizing:border-box}#view .tr-c{padding-bottom:0!important}
#view .dz-col{display:flex;flex-direction:column}#view .dz-col:not(.cz-on){height:640px}#view .dz-col>*{flex:none}#view .dz-col>.dz-cl{flex:1 1 0;min-height:0;overflow:auto;align-content:start;scrollbar-width:thin}#view .dz-col.cz-on>.dz-cl{flex:none;overflow:visible}
}
.cz{position:sticky;bottom:0;z-index:2;display:flex;gap:16px;justify-content:space-between;margin-top:auto;padding:4px 0 6px;background:var(--card,#fff);border-top:1px solid #8886}.cz button,.cz a{border:0;background:none;color:inherit;font:800 14px Nunito,system-ui,sans-serif;text-decoration:underline;padding:4px 2px;min-height:34px;display:inline-flex;align-items:center;cursor:pointer}.cz [hidden]{display:none}.cz a{margin-left:auto}
.dz-col>.cz{position:static;padding:2px 12px 6px;margin:0}.dz-m>.cz{padding:0}.dz-m>.cz button,.dz-m>.cz a{min-height:28px;font-size:13px}.cz-more>.cz{box-shadow:0 -10px 10px -8px #0003}.dz-col>footer{padding-top:4px!important}`;
document.head.appendChild(st);dress();
})();
