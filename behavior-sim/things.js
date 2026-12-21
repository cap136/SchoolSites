/* Things bank (Dec 20 2026): pictures and links saved in this browser that become items you can place in a scene.
   Shared by the character builder (characters.html) and the scene builder (index.html). */
(function(){
const KEY='bsim.things';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function list(){try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){return []}}
function save(a){try{localStorage.setItem(KEY,JSON.stringify(a));return true}catch(e){return false}}
const FRAMES=[['plain','Just the picture'],['poster','Poster on the wall'],['tv','TV screen'],['tablet','Tablet'],['sign','Sign on a post']];
const ytId=u=>{const m=String(u||'').match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/);return m?m[1]:''};
const host=u=>{try{return new URL(u).hostname.replace(/^www\./,'')}catch(e){return ''}};
function wrapText(t,max){const w=String(t).split(/\s+/),out=[];let l='';w.forEach(x=>{if((l+' '+x).trim().length>max){if(l)out.push(l);l=x}else l=(l+' '+x).trim()});if(l)out.push(l);return out.slice(0,3)}
/* returns {w,h,y,l,d}: drawn with its bottom centre at 0,0, like the built-in props */
function art(t){const ar=t.ar||1.33,src=t.src||(ytId(t.url)?`https://img.youtube.com/vi/${ytId(t.url)}/hqdefault.jpg`:''),fr=t.frame||(t.kind==='pic'?'plain':'poster'),K='#18202b';
 const label=t.name||host(t.url)||'Link',lines=wrapText(label,16);
 const txt=(x,y,sz,fill)=>lines.map((ln,i)=>`<text x="${x}" y="${y+i*sz*1.15}" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="600" font-size="${sz}" fill="${fill}">${esc(ln)}</text>`).join('');
 let w,h,d,y=410,l='f';
 if(fr==='plain'){const m=150;w=ar>=1?m:m*ar;h=ar>=1?m/ar:m;d=`<image href="${esc(src)}" x="${-w/2}" y="${-h}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet"/>`;y=t.cut?425:415}
 else if(fr==='poster'){w=120;h=150;y=255;l='b';const iw=100,ih=src?Math.min(90,iw/ar):0;d=`<rect x="-62" y="-148" width="124" height="150" fill="#000" opacity=".12"/><rect x="-60" y="-150" width="120" height="150" rx="3" fill="#fff" stroke="#d5dbe2" stroke-width="2"/><rect x="-18" y="-158" width="36" height="14" fill="#ffd86b" opacity=".85" transform="rotate(-4 0 -151)"/>${src?`<image href="${esc(src)}" x="-50" y="-140" width="100" height="${ih}" preserveAspectRatio="xMidYMid slice"/>`:''}${txt(0,src?-140+ih+18:-110,src?12:17,K)}`}
 else if(fr==='tv'){w=200;h=150;y=300;l='b';d=`<rect x="-100" y="-150" width="200" height="122" rx="10" fill="${K}"/><rect x="-90" y="-141" width="180" height="104" rx="4" fill="#2b3440"/>${src?`<image href="${esc(src)}" x="-90" y="-141" width="180" height="104" preserveAspectRatio="xMidYMid slice"/>`:txt(0,-95,16,'#fff')}${ytId(t.url)?`<circle cx="0" cy="-89" r="18" fill="#e2463a"/><path d="M-6 -99l16 10-16 10z" fill="#fff"/>`:''}<path d="M-30 0l12-28h36l12 28z" fill="#5b6573"/>`}
 else if(fr==='tablet'){w=110;h=80;y=405;l='f';d=`<rect x="-55" y="-80" width="110" height="78" rx="9" fill="${K}"/><rect x="-48" y="-73" width="96" height="64" rx="3" fill="#fff"/>${src?`<image href="${esc(src)}" x="-48" y="-73" width="96" height="64" preserveAspectRatio="xMidYMid slice"/>`:txt(0,-46,11,K)}`}
 else {w=130;h=190;y=430;l='b';d=`<rect x="-5" y="-110" width="10" height="110" fill="#8a5a34"/><rect x="-65" y="-190" width="130" height="90" rx="8" fill="#fff" stroke="${K}" stroke-width="4"/>${src?`<image href="${esc(src)}" x="-58" y="-183" width="116" height="${lines.length?48:76}" preserveAspectRatio="xMidYMid slice"/>`:''}${txt(0,src?-120:-155,src?12:16,K)}`}
 if(t.url)d=`<a href="${esc(t.url)}" target="_blank" rel="noopener">${d}</a>`;
 return {w,h,y,l,d}}
/* add every saved thing to a PROPS table as "u_<id>" */
function addToProps(P){list().forEach(t=>{const a=art(t);P['u_'+t.id]={n:t.name||'My item',g:'My pictures and links',y:a.y,l:a.l,w:a.w,h:a.h,d:a.d}})}
window.BSThings={KEY,list,save,art,addToProps,FRAMES,ytId,host,esc};
})();
