/* ============ app: buttons, wiring, boot ============ */
COLORS.forEach(function(c){
  var d=document.createElement("button");d.className="dot";d.setAttribute("aria-label",c||"auto colour");
  if(c){d.style.background="var(--g-"+c+")";}else{d.textContent="A";d.classList.add("auto");}
  d.onclick=function(){cur.color=c;paintEd();};$("cols").appendChild(d);
});
$("pin").onclick=function(){cur.pinned=!cur.pinned;paintEd();};
$("dl").onclick=function(){
  if($("dl").dataset.sure){
    var di=notes.findIndex(function(n){return n.id===cur.id;});
    if(di>-1)toTrash(notes[di]);
    $("dl").dataset.sure="";$("dl").textContent="Delete";closeEd(false);
  }
  else{$("dl").dataset.sure="1";$("dl").textContent="Tap again to delete";setTimeout(function(){$("dl").dataset.sure="";$("dl").textContent="Delete";},3000);}
};
$("ok").onclick=function(){closeEd(true);};
$("add").onclick=function(){showTrash=false;openEd(null);};
$("q").oninput=render;
$("sb").onclick=function(){
  var q=$("q");q.classList.toggle("on");
  if(q.classList.contains("on")){q.focus();}else{q.value="";render();}
  $("sb").className="ri"+(q.classList.contains("on")?" on":"");
};
function openMenu(){
  var rail=document.querySelector(".rail"),r=rail?rail.getBoundingClientRect():{bottom:60};
  $("mp").style.top=Math.round(r.bottom+8)+"px";
  $("mp").style.left="10px";
  $("mp").classList.add("on");
  $("menu").className="ri on";
}
function closeMenu(){$("mp").classList.remove("on");$("menu").className="ri";}
$("menu").onclick=function(){
  if($("mp").classList.contains("on"))closeMenu();else openMenu();
};
document.addEventListener("click",function(e){
  if(!$("mp").classList.contains("on"))return;
  if($("mp").contains(e.target)||$("menu").contains(e.target))return;
  closeMenu();
});
$("tr").onclick=function(){
  showTrash=!showTrash;$("mp").classList.remove("on");$("menu").className="ri";
  $("q").value="";$("q").classList.remove("on");$("sb").className="ri";render();
};
$("navHome").onclick=function(){
  showTrash=false;if(curFolder)goFolder("");$("mp").classList.remove("on");$("menu").className="ri";
  $("q").value="";$("q").classList.remove("on");$("sb").className="ri";render();
};
$("ab").onclick=function(){
  $("mp").classList.remove("on");$("menu").className="ri";$("abv").className="on";$("abperf").textContent=perfText();
};
$("abx").onclick=function(){$("abv").className="";};
$("abv").onclick=function(e){if(e.target===this)$("abv").className="";};
$("mver").textContent="UI "+APP_VERSION;$("aver").textContent=APP_VERSION;
$("bk").onclick=function(){
  $("mp").classList.remove("on");$("menu").className="ri";
  if(!notes.length&&!folders.length){toast("No notes to save yet.");return;}
  window.FX.play("backup",doBackup);
};
function doBackup(){
  try{
    var data=JSON.stringify({app:"notes",version:2,saved:new Date().toISOString(),notes:notes,folders:folders},null,1);
    var fname="notes-backup-"+new Date().toISOString().slice(0,10)+".json";/*NATIVE_BACKUP*/
    var C=window.Capacitor,P=C&&C.Plugins;
    if(C&&C.isNativePlatform&&C.isNativePlatform()&&P&&P.Filesystem&&P.Share){
      P.Filesystem.writeFile({path:fname,data:data,directory:"CACHE",encoding:"utf8"})
        .then(function(r){return P.Share.share({title:"Notes backup",dialogTitle:"Save your backup",files:[r.uri]});})
        .catch(function(e){if(!/cancel/i.test(String((e&&e.message)||e)))toast("Could not share the backup.");});
      return;
    }
    var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([data],{type:"application/json"}));
    a.download=fname;
    document.body.appendChild(a);a.click();a.remove();
    setTimeout(function(){URL.revokeObjectURL(a.href);},5000);
    toast("Backup file saved to Downloads.");
  }catch(e){toast("Could not save backup.");}
}
$("rs").onclick=function(){$("mp").classList.remove("on");$("menu").className="ri";
  window.FX.play("restore",function(){$("fi").value="";$("fi").click();});};
$("fi").onchange=function(){
  var f=$("fi").files[0];if(!f)return;
  var r=new FileReader();
  r.onload=function(){
    try{
      var d=JSON.parse(r.result),arr=Array.isArray(d)?d:d.notes;
      if(!Array.isArray(arr))throw 0;
      var added=0,updated=0,fAdded=0;
      var fa=(!Array.isArray(d)&&Array.isArray(d.folders))?d.folders:[];
      fa.forEach(function(x){
        if(!x||typeof x.id!=="string"||typeof x.name!=="string")return;
        var fo={id:x.id,name:String(x.name).slice(0,40),parent:typeof x.parent==="string"?x.parent:"",updated:Number(x.updated)||Date.now(),hue:(typeof x.hue==="number"?x.hue:null),icon:(typeof x.icon==="string"?x.icon:"")};
        var k=folders.findIndex(function(y){return y.id===fo.id;});
        if(k<0){folders.push(fo);fAdded++;}else if(fo.updated>folders[k].updated){folders[k]=fo;}
      });
      arr.forEach(function(n){
        if(!n||typeof n.id!=="string")return;
        var o={id:n.id,title:String(n.title||""),body:String(n.body||""),color:COLORS.indexOf(n.color||"")>-1?(n.color||""):"",pinned:!!n.pinned,folder:typeof n.folder==="string"?n.folder:"",updated:Number(n.updated)||Date.now()};
        var i=notes.findIndex(function(x){return x.id===o.id;});
        if(i<0){notes.push(o);added++;}
        else if(o.updated>notes[i].updated){notes[i]=o;updated++;}
      });
      fixFolders();saveFolders();save();render();window.FX.flash("restored");toast("Restored. New notes: "+added+", updated: "+updated+(fAdded?", folders: "+fAdded:"")+".");
    }catch(e){toast("This file is not a valid backup.");}
  };
  r.readAsText(f);
};
load();loadTrash();loadFolders();fixFolders();try{history.replaceState({f:""},"");}catch(e){}render();
/* hide the native launch screen only after the first frame is painted, so no black gap shows */
(function(){
  var done=false;
  function hide(){
    if(done)return;done=true;
    try{
      var SS=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.SplashScreen;
      if(SS&&SS.hide){var r=SS.hide();if(r&&r.catch)r.catch(function(){});}
    }catch(e){}
  }
  requestAnimationFrame(function(){requestAnimationFrame(function(){setTimeout(hide,40);});});
  setTimeout(hide,2500);
})();
/* entrance animation on the first paint only */

setInterval(function(){if(!cur)render();},60000);
/*BOOT_FAST*/
window.__tReady=performance.now();
var warmDone=false,warmTries=0;
function warmTheme(){
  if(warmDone)return;
  if(!document.startViewTransition){warmDone=true;return;}
  if(layerOpen()||vtCur||wipeEl||document.hidden){
    if(++warmTries<6)setTimeout(warmTheme,2500);
    return;
  }
  warmDone=true;
  var root=document.documentElement,tr;
  try{tr=document.startViewTransition(function(){root.classList.add("themeanim");});}catch(e){return;}
  vtCur=tr;
  var fin=function(){if(vtCur===tr)vtCur=null;root.classList.remove("themeanim");};
  tr.ready.then(function(){
    try{root.animate({clipPath:["circle(0px at 50% 50%)","circle(150% at 50% 50%)"]},{duration:1,pseudoElement:"::view-transition-new(root)",fill:"both"});}catch(e){}
  }).catch(function(){});
  tr.finished.then(fin,fin);
}
requestAnimationFrame(function(){requestAnimationFrame(function(){
  window.__tPaint=performance.now();
  setTimeout(function(){document.documentElement.classList.remove("boot");},350);
  setTimeout(warmTheme,1800);
});});
function perfText(){var a=window.__tReady,b=window.__tPaint;return a?("ready "+Math.round(a)+" ms"+(b?", shown "+Math.round(b)+" ms":"")):"-";}
var isNative=!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform());
if("serviceWorker" in navigator&&!isNative){window.addEventListener("load",function(){navigator.serviceWorker.register("sw.js").catch(function(){});});}

/* ================= Backup / Restore animation ================= */
(function(){
var CSS = `
#fx{position:fixed;inset:0;z-index:90;display:none;align-items:center;justify-content:center;
 background:rgba(10,16,24,.30);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);
 opacity:0;transition:opacity .22s ease}
#fx.on{opacity:1}
#fx .fxcard{width:226px;padding:26px 22px 20px;border-radius:28px;background:var(--card);
 border:1px solid var(--card-brd);box-shadow:0 22px 58px rgba(12,22,38,.28);
 display:flex;flex-direction:column;align-items:center;gap:16px;
 transform:scale(.93);transition:transform .28s cubic-bezier(.2,.85,.3,1)}
#fx.on .fxcard{transform:scale(1)}
#fx .fxart{position:relative;width:98px;height:98px}
#fx .fxart:before{content:"";position:absolute;inset:-16px;border-radius:50%;
 background:radial-gradient(circle,rgba(30,156,232,.20),rgba(30,156,232,0) 70%);
 opacity:0;transform:scale(.78);transition:opacity .35s ease,transform .5s cubic-bezier(.2,.8,.3,1)}
#fx.on .fxart:before{opacity:1;transform:scale(1)}
#fx.ok .fxart:before{background:radial-gradient(circle,rgba(47,191,113,.22),rgba(47,191,113,0) 70%)}
#fx .fxart svg{position:relative;width:100%;height:100%;display:block;overflow:visible}
#fx .fxtitle{font-size:14.5px;font-weight:650;color:var(--fg);letter-spacing:.2px}
#fx .fxbar{width:100%;height:5px;border-radius:99px;background:var(--line);overflow:hidden}
#fx .fxbar i{display:block;height:100%;width:0;border-radius:99px;
 background:linear-gradient(90deg,#63b0f2,#1E9CE8)}
#fx.on .fxbar i{animation:fxFill 1.05s cubic-bezier(.35,0,.15,1) .14s forwards}
@keyframes fxFill{from{width:0}to{width:100%}}
#fx .fxdoc{fill:none;stroke:#1E9CE8;stroke-width:4.6;stroke-linecap:round;stroke-linejoin:round;
 stroke-dasharray:250;stroke-dashoffset:250}
#fx.on .fxdoc{animation:fxDraw .6s cubic-bezier(.4,0,.2,1) .04s forwards}
@keyframes fxDraw{to{stroke-dashoffset:0}}
#fx .fxarrow path{fill:none;stroke:#1E9CE8;stroke-width:4.8;stroke-linecap:round;stroke-linejoin:round}
#fx .fxarrow{opacity:0}
#fx.on.bk .fxarrow{animation:fxDown .82s cubic-bezier(.4,0,.2,1) .32s}
@keyframes fxDown{0%{opacity:0;transform:translateY(-11px)}22%{opacity:1}
 70%{opacity:1;transform:translateY(8px)}100%{opacity:0;transform:translateY(15px)}}
#fx.on.rs .fxarrow{animation:fxUp .82s cubic-bezier(.4,0,.2,1) .32s}
@keyframes fxUp{0%{opacity:0;transform:translateY(11px)}22%{opacity:1}
 70%{opacity:1;transform:translateY(-8px)}100%{opacity:0;transform:translateY(-15px)}}
#fx .fxtilt{transform-origin:60px 60px}
#fx.on.rs .fxtilt{animation:fxTilt 1.2s cubic-bezier(.4,0,.2,1) .24s}
@keyframes fxTilt{0%,100%{transform:rotate(0)}42%{transform:rotate(-7deg)}}
#fx .fxcheck{fill:none;stroke:#2fbf71;stroke-width:5;stroke-linecap:round;stroke-linejoin:round;
 stroke-dasharray:40;stroke-dashoffset:40;opacity:0}
#fx.ok .fxcheck{opacity:1;animation:fxCheck .42s cubic-bezier(.4,0,.2,1) forwards}
@keyframes fxCheck{to{stroke-dashoffset:0}}
#fx.ok .fxarrow{display:none}
#fx.ok .fxdoc{stroke:#2fbf71}
`;
var ART = {
  backup:'<svg viewBox="0 0 120 120">'+
    '<rect class="fxdoc" x="32" y="20" width="56" height="74" rx="16"/>'+
    '<g class="fxarrow"><path d="M60 38v24"/><path d="M49 53l11 11 11-11"/></g>'+
    '<path class="fxcheck" d="M48 57l9 10 16-19"/></svg>',
  restore:'<svg viewBox="0 0 120 120">'+
    '<g class="fxtilt"><rect class="fxdoc" x="32" y="26" width="56" height="72" rx="16"/></g>'+
    '<g class="fxarrow"><path d="M60 70V46"/><path d="M49 55l11-11 11 11"/></g>'+
    '<path class="fxcheck" d="M48 57l9 10 16-19"/></svg>'
};
var RM = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
var el,art,title,fill,tmr=[];
function build(){
  if(el) return;
  var st=document.createElement("style"); st.id="fx-style"; st.textContent=CSS;
  document.head.appendChild(st);
  el=document.createElement("div"); el.id="fx";
  el.innerHTML='<div class="fxcard"><div class="fxart"></div><div class="fxtitle"></div><div class="fxbar"><i></i></div></div>';
  document.body.appendChild(el);
  art=el.querySelector(".fxart"); title=el.querySelector(".fxtitle"); fill=el.querySelector(".fxbar i");
}
function wipe(){ for(var i=0;i<tmr.length;i++)clearTimeout(tmr[i]); tmr=[]; }
function later(fn,ms){ tmr.push(setTimeout(fn,ms)); }
function close(){ wipe(); if(el){ el.className=""; el.style.display="none"; } }
function open(kind){
  build(); wipe();
  el.className=""; el.style.display="flex";
  art.className="fxart"; art.innerHTML=ART[kind]||ART.backup;
  title.textContent = kind==="backup" ? "Backing up…" : "Reading backup…";
  fill.style.animation="none"; void fill.offsetWidth; fill.style.animation="";
  void el.offsetWidth;
  el.className="on "+(kind==="backup"?"bk":"rs");
}
window.FX={
  play:function(kind,done){
    open(kind);
    var mid = RM ? 240 : 1300, end = RM ? 500 : 1860;
    later(function(){
      if(!el)return;
      el.className="on "+(kind==="backup"?"bk":"rs")+" ok";
      art.className="fxart ok";
      title.textContent = kind==="backup" ? "Ready to save" : "Choose a file";
    },mid);
    later(function(){ close(); if(done)done(); },end);
  },
  flash:function(){
    build(); wipe();
    el.className=""; el.style.display="flex";
    art.className="fxart"; art.innerHTML=ART.backup;
    title.textContent="Restored";
    void el.offsetWidth;
    el.className="on bk ok"; art.className="fxart ok";
    later(close, RM?380:820);
  },
  close:close
};
})();
