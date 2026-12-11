(function(){
var $=function(s){return document.querySelector(s)};
var COUL={realisation:"var(--lime)",montage:"var(--lilac)"};
var D={projets:[],profil:{}},ST={v:"",s:"youtube"},CUR=[];
var view=$("#view"),grid=$("#grid"),seg=$("#seg"),vtitle=$("#vtitle"),vsub=$("#vsub"),veil=$("#veil"),lb=$("#lb"),frame=$("#frame");
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function get(u){return fetch(u).then(function(r){return r.ok?r.json():null}).catch(function(){return null})}
function ytId(u){var m=/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/))([\w-]{11})/.exec(u||"");return m&&m[1]}
function embed(u){var y=ytId(u);if(y)return "https://www.youtube-nocookie.com/embed/"+y+"?autoplay=1&rel=0";
  var m=/vimeo\.com\/(?:video\/)?(\d+)(?:\/(\w+))?/.exec(u||"");if(m)return "https://player.vimeo.com/video/"+m[1]+"?autoplay=1&dnt=1"+(m[2]?"&h="+m[2]:"");return ""}
function fmt(d){var m=/^(\d{4})-(\d{2})/.exec(d||"");return m?m[2]+"/"+m[1]:""}
function thumb(p){var s=p.miniature||(ytId(p.video)?"https://i.ytimg.com/vi/"+ytId(p.video)+"/hqdefault.jpg":"");return s?'<img src="'+esc(s)+'" alt="" loading="lazy">':"Miniature à venir"}
function list(){var c=ST.v==="realisation"?"realisation":ST.s;
  return D.projets.filter(function(p){return p.categorie===c}).sort(function(a,b){return (b.date||"").localeCompare(a.date||"")})}
function render(){
  if(!ST.v){view.classList.remove("on");document.title="Alexis Le Grand — Réalisateur et monteur";return}
  vtitle.textContent=ST.v==="montage"?"Montage":"Réalisation";
  view.style.background=COUL[ST.v];view.classList.add("on");
  document.title=vtitle.textContent+" — Alexis Le Grand";
  seg.hidden=ST.v!=="montage";vsub.hidden=ST.v!=="montage";
  [].forEach.call(seg.querySelectorAll("button"),function(b){b.setAttribute("aria-pressed",String(b.dataset.sub===ST.s))});
  CUR=list();
  grid.innerHTML=CUR.length?CUR.map(function(p,i){
    var inner='<div class="thumb">'+thumb(p)+'</div><h3>'+esc(p.titre)+'</h3>'+(p.description?'<p>'+esc(p.description)+'</p>':"");
    return p.video?'<button class="card" type="button" data-i="'+i+'">'+inner+'</button>':'<article class="card">'+inner+'</article>'}).join(""):'<p class="empty">Bientôt de nouveaux projets</p>';
}
function route(){var h=location.hash.replace(/^#\/?/,"").split("/");
  ST.v=(h[0]==="realisation"||h[0]==="montage")?h[0]:"";ST.s=h[1]==="tv"?"tv":"youtube";render();if(ST.v)view.scrollTop=0}
function closeAll(){[].forEach.call(document.querySelectorAll(".sheet"),function(p){p.classList.remove("on")});veil.classList.remove("on")}
function closeLb(){lb.hidden=true;frame.innerHTML=""}
function openVideo(p){var e=embed(p.video);if(!e){window.open(p.video,"_blank","noopener");return}
  frame.innerHTML='<iframe src="'+esc(e)+'" title="'+esc(p.titre)+'" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>';lb.hidden=false}
function fill(){var p=D.profil||{};
  if(p.nom){$("#h-nom").innerHTML=esc(p.nom).replace(/\s/,"<br>");$("#a-nom").innerHTML=esc(p.nom).replace(/\s/,"<br>")}
  if(p.titre){$("#h-titre").textContent=p.titre;$("#a-titre").textContent=p.titre}
  $("#a-texte").innerHTML=(p.texte||"").split(/\n\s*\n/).filter(Boolean).map(function(t){return "<p>"+esc(t)+"</p>"}).join("");
  if(p.photo){var ph=$("#a-photo");ph.innerHTML='<img src="'+esc(p.photo)+'" alt="'+esc(p.nom||"Portrait")+'">';ph.hidden=false}
  var l=[];if(p.instagram)l.push('<a href="'+esc(p.instagram)+'" target="_blank" rel="noopener">Instagram ↗</a>');
  if(p.linkedin)l.push('<a href="'+esc(p.linkedin)+'" target="_blank" rel="noopener">LinkedIn ↗</a>');$("#a-links").innerHTML=l.join("");}
[].forEach.call(seg.querySelectorAll("button"),function(b){b.onclick=function(){location.hash="#/montage/"+b.dataset.sub}});
grid.addEventListener("click",function(e){var c=e.target.closest(".card[data-i]");if(c)openVideo(CUR[+c.dataset.i])});
[].forEach.call(document.querySelectorAll("[data-open]"),function(b){b.onclick=function(){closeAll();$("#"+b.dataset.open).classList.add("on");veil.classList.add("on")}});
[].forEach.call(document.querySelectorAll(".sheet .close"),function(b){b.onclick=closeAll});
lb.querySelector(".close").onclick=closeLb;lb.addEventListener("click",function(e){if(e.target===lb)closeLb()});
veil.onclick=closeAll;
var cf=$("#cf"),cm=$("#cf-msg");
function say(t,err){cm.textContent=t;cm.className="msg"+(err?" err":"");cm.hidden=false}
cf.addEventListener("submit",function(e){e.preventDefault();var b=cf.querySelector(".send");b.disabled=true;cm.hidden=true;
  fetch("/",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams(new FormData(cf)).toString()})
  .then(function(r){if(!r.ok)throw 0;cf.reset();say("Merci, votre message est bien parti. Je vous réponds très vite.")})
  .catch(function(){say("L'envoi a échoué. Merci de réessayer dans un instant.",1)})
  .then(function(){b.disabled=false})});
document.addEventListener("keydown",function(e){if(e.key==="Escape"){if(!lb.hidden)closeLb();else closeAll()}});
window.addEventListener("hashchange",route);
function hero(u){var h=$("#hv");if(!h||!u)return;h.addEventListener("error",function(){h.remove()});h.src=u;var r=h.play();if(r&&r.catch)r.catch(function(){})}
Promise.all([get("data/projets.json"),get("data/profil.json")]).then(function(r){
  D.projets=(r[0]&&r[0].projets)||[];D.profil=r[1]||{};fill();route();hero(D.profil.video_accueil||"images/hero.mp4")});
route();
})();
