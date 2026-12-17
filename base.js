/* ============ base: constants, icons, storage, theme, view modes ============ */
var KEY="notes_v1",TKEY="trash_v1",THEME_KEY="theme_v1",notes=[],trash=[],cur=null,showTrash=false;
var COLORS=["","red","yellow","green","blue","purple","pink"];
var AUTO=["red","yellow","purple","green","pink","blue"];
var $=function(i){return document.getElementById(i)};
var ICON={
  pin:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4h6l-1.1 5.9 3.1 3.1v1.5H7v-1.5l3.1-3.1L9 4z"/><path d="M12 14.5V20"/></svg>',
  edit:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4.6 19.4h4L20 8l-3.5-3.5L5 16v3.4z"/><path d="M14.6 6.5l3.5 3.5"/></svg>',
  trash:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 7h15M9.5 7V5.6A1.6 1.6 0 0 1 11.1 4h1.8a1.6 1.6 0 0 1 1.6 1.6V7"/><path d="M6.8 7l.7 11.3A2 2 0 0 0 9.5 20.2h5a2 2 0 0 0 2-1.9L17.2 7"/></svg>',
  back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4.6 10.6A7.5 7.5 0 1 1 6.8 16M4.6 4.9v5.7H10.3"/></svg>'
};
var ICO_HEAD={
  notes:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4.5" width="17" height="15" rx="4.5"/><path d="M7.5 9.5h9M7.5 13.5h6"/></svg>',
  trash:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 7h15M9.5 7V5.6A1.6 1.6 0 0 1 11.1 4h1.8a1.6 1.6 0 0 1 1.6 1.6V7"/><path d="M6.8 7l.7 11.3A2 2 0 0 0 9.5 20.2h5a2 2 0 0 0 2-1.9L17.2 7"/></svg>'
};
function load(){try{var r=localStorage.getItem(KEY);notes=r?JSON.parse(r):[];if(!Array.isArray(notes))notes=[];}catch(e){notes=[];}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(notes));}catch(e){}}
function loadTrash(){try{var r=localStorage.getItem(TKEY);trash=r?JSON.parse(r):[];if(!Array.isArray(trash))trash=[];}catch(e){trash=[];}}
function saveTrash(){try{localStorage.setItem(TKEY,JSON.stringify(trash));}catch(e){}}
/* ---------- theme: system default, manual choice persists, circular reveal ---------- */
var mq=window.matchMedia?window.matchMedia("(prefers-color-scheme: dark)"):null;
function storedTheme(){try{var v=localStorage.getItem(THEME_KEY);return(v==="dark"||v==="light")?v:null;}catch(e){return null;}}
function nowTheme(){return document.documentElement.getAttribute("data-theme")==="dark"?"dark":"light";}
function syncMeta(){
  var m=document.querySelector('meta[name="theme-color"]:not([media])');
  if(m)m.setAttribute("content",nowTheme()==="dark"?"#0a0e14":"#e7eef6");
  var b=$("theme");if(b)b.setAttribute("aria-label",nowTheme()==="dark"?"Switch to day mode":"Switch to night mode");
}
function applyTheme(t){document.documentElement.setAttribute("data-theme",t);syncMeta();}
var vtCur=null,vtAnim=null,lastToggleAt=0;
var wipeEl=null,wipeNext=null;
function wipeStop(){
  if(wipeEl){try{wipeEl.remove();}catch(e){}wipeEl=null;}
  wipeNext=null;
  document.documentElement.classList.remove("themeanim");
}
function toggleTheme(x,y){
  var base=(wipeEl&&wipeNext)?wipeNext:nowTheme();
  var next=base==="dark"?"light":"dark",root=document.documentElement;
  try{localStorage.setItem(THEME_KEY,next);}catch(e){}
  var t=(window.performance&&performance.now)?performance.now():Date.now();
  var tooSoon=(t-lastToggleAt)<400;
  lastToggleAt=t;
  /* quick repeat taps, or a change still running: flip straight away */
  if(tooSoon||vtCur||wipeEl){
    if(vtCur){try{vtCur.skipTransition();}catch(e){} vtCur=null;vtAnim=null;}
    if(wipeEl)wipeStop();
    applyTheme(next);
    return;
  }
  var w=window.innerWidth,h=window.innerHeight;
  var r=Math.hypot(Math.max(x,w-x),Math.max(y,h-y));
  var EASE="cubic-bezier(.2,.8,.2,1)";
  var from="circle(0px at "+x+"px "+y+"px)",to="circle("+r+"px at "+x+"px "+y+"px)";
  if(document.startViewTransition){
    var my;
    try{my=document.startViewTransition(function(){root.classList.add("themeanim");applyTheme(next);});}
    catch(e){root.classList.remove("themeanim");applyTheme(next);return;}
    vtCur=my;
    var done=function(){if(vtCur===my){vtCur=null;vtAnim=null;}root.classList.remove("themeanim");};
    my.ready.then(function(){
      if(vtCur!==my)return;
      vtAnim=root.animate({clipPath:[from,to]},{duration:520,easing:EASE,pseudoElement:"::view-transition-new(root)",fill:"both"});
    }).catch(function(){});
    my.finished.then(done,done);
    return;
  }
  /* older WebView without View Transitions: circle wipe from the tap point, then fade */
  root.classList.add("themeanim");
  var o=document.createElement("div");
  o.style.cssText="position:fixed;left:0;top:0;width:100%;height:100%;z-index:99999;pointer-events:none;clip-path:"+from+";background:"+(next==="dark"?"#0a0e14":"#e7eef6");
  document.body.appendChild(o);wipeEl=o;wipeNext=next;
  o.animate({clipPath:[from,to]},{duration:380,easing:EASE,fill:"forwards"}).finished.then(function(){
    if(wipeEl!==o)return;
    applyTheme(next);
    o.animate({opacity:[1,0]},{duration:240,easing:"ease-out",fill:"forwards"}).finished.then(function(){
      if(wipeEl===o)wipeStop();
    }).catch(function(){});
  }).catch(function(){});
}
applyTheme(storedTheme()||(mq&&mq.matches?"dark":"light"));
if(mq&&mq.addEventListener)mq.addEventListener("change",function(e){if(!storedTheme())applyTheme(e.matches?"dark":"light");});
$("theme").onclick=function(e){
  var r=this.getBoundingClientRect();
  var x=e.clientX||(r.left+r.width/2),y=e.clientY||(r.top+r.height/2);
  toggleTheme(x,y);
};
/* ---------- view mode: cards / tiles / list (three options) ---------- */
var VKEY="view_v1",MODES=["cards","tiles","list"],viewMode="cards";
try{
  var sv=localStorage.getItem(VKEY);
  if(sv==="list")viewMode="list";else if(sv==="tiles")viewMode="tiles";else viewMode="cards";
}catch(e){}
var ICO_VIEW={
  cards:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.6" y="4.6" width="16.8" height="6.4" rx="2.2"/><rect x="3.6" y="13.4" width="16.8" height="6" rx="2.2"/></svg>',
  tiles:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="7" height="7" rx="2.2"/><rect x="13" y="4" width="7" height="7" rx="2.2"/><rect x="4" y="13" width="7" height="7" rx="2.2"/><rect x="13" y="13" width="7" height="7" rx="2.2"/></svg>',
  list:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4.5 7.2h15M4.5 12h15M4.5 16.8h15"/></svg>'
};
var VIEW_NAME={cards:"Card view",tiles:"Tile view",list:"List view"};
function applyView(){
  var L=$("list");
  if(L){L.classList.toggle("lm",viewMode==="list");L.classList.toggle("gm",viewMode==="tiles");}
  var b=$("vt");
  if(b){b.innerHTML=ICO_VIEW[viewMode];b.setAttribute("aria-label",VIEW_NAME[viewMode]+" - tap to change");b.title=VIEW_NAME[viewMode];}
}
applyView();
$("vt").onclick=function(){
  var i=MODES.indexOf(viewMode);
  viewMode=MODES[(i+1)%MODES.length];
  try{localStorage.setItem(VKEY,viewMode);}catch(e){}
  applyView();
  if(typeof toast==="function")toast(VIEW_NAME[viewMode]);
};
