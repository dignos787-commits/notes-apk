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
var qTmr=0;
$("q").oninput=function(){
  clearTimeout(qTmr);
  qTmr=setTimeout(function(){qTmr=0;if(window.render)render();},70);
};
$("q").onkeydown=function(e){if(e.key==="Enter"){clearTimeout(qTmr);if(window.render)render();this.blur();}};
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
    var data=JSON.stringify({app:"notes",version:2,saved:new Date().toISOString(),notes:notes,folders:folders,links:(function(){try{var r=localStorage.getItem("links_v1");var o=r?JSON.parse(r):{};return(o&&typeof o==="object"&&!Array.isArray(o))?o:{};}catch(e){return{};}})()},null,1);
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
      var added=0,updated=0,fAdded=0,lkCount=0;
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
      try{
        var lk=d.links;
        if(lk&&typeof lk==="object"&&!Array.isArray(lk)&&window.lkLink){
          Object.keys(lk).forEach(function(k){
            var v=lk[k];if(!Array.isArray(v))return;
            v.forEach(function(t){if(typeof t==="string"){try{var had=(window.lkOf?window.lkOf(k):[]).indexOf(t)>-1;window.lkLink(k,t);if(!had)lkCount++;}catch(e){}}});
          });
        }
      }catch(e){}
      fixFolders();saveFolders();save();render();window.FX.flash("restored");toast("Restored. New notes: "+added+", updated: "+updated+(fAdded?", folders: "+fAdded:"")+(lkCount?", links: "+lkCount:"")+".");
    }catch(e){toast("This file is not a valid backup.");}
  };
  r.readAsText(f);
};
/* ================= storage: IndexedDB for notes/trash/folders (localStorage fallback) ================= */
(function(){
  var DB="inkless_db",VER=1,ST="kv",FLAG="idb_v1";
  var db=null,ok=false,opened=false,cache={notes:[],trash:[],folders:[]};
  var pend={},timer=null;

  function lsGet(k){try{var r=localStorage.getItem(k);return r?JSON.parse(r):null;}catch(e){return null;}}
  function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
  function finish(cb){if(opened)return;opened=true;cb();}

  function open(cb){
    var guard=setTimeout(function(){ok=false;finish(cb);},1500);
    try{
      var r=indexedDB.open(DB,VER);
      r.onupgradeneeded=function(e){var d=e.target.result;if(!d.objectStoreNames.contains(ST))d.createObjectStore(ST);};
      r.onsuccess=function(e){db=e.target.result;ok=true;clearTimeout(guard);finish(cb);};
      r.onerror=function(){ok=false;clearTimeout(guard);finish(cb);};
      r.onblocked=function(){ok=false;clearTimeout(guard);finish(cb);};
    }catch(e){ok=false;clearTimeout(guard);finish(cb);}
  }
  function flush(){
    if(timer){clearTimeout(timer);timer=null;}
    var keys=Object.keys(pend);if(!keys.length)return;
    var p=pend;pend={};
    if(!ok){keys.forEach(function(k){lsSet(k,p[k]);});return;}
    try{
      var os=db.transaction(ST,"readwrite").objectStore(ST);
      keys.forEach(function(k){os.put(p[k],k);});
    }catch(e){keys.forEach(function(k){lsSet(k,p[k]);});}
  }
  function write(k,v){
    pend[k]=v;
    if(timer)clearTimeout(timer);
    timer=setTimeout(flush,220);
  }
  function readAll(cb){
    if(!ok){
      cache.notes=lsGet("notes_v1")||[];cache.trash=lsGet("trash_v1")||[];cache.folders=lsGet("folders_v1")||[];
      if(!Array.isArray(cache.notes))cache.notes=[];
      if(!Array.isArray(cache.trash))cache.trash=[];
      if(!Array.isArray(cache.folders))cache.folders=[];
      return cb();
    }
    var keys=["notes","trash","folders"],left=keys.length,res={};
    function tick(){if(--left>0)return;fin();}
    function fin(){
      var migrated=false;
      if(localStorage.getItem(FLAG)!=="1"){
        if(res.notes===undefined){var a=lsGet("notes_v1");if(a){res.notes=a;migrated=true;}}
        if(res.trash===undefined){var b=lsGet("trash_v1");if(b){res.trash=b;migrated=true;}}
        if(res.folders===undefined){var c=lsGet("folders_v1");if(c){res.folders=c;migrated=true;}}
      }
      cache.notes=Array.isArray(res.notes)?res.notes:[];
      cache.trash=Array.isArray(res.trash)?res.trash:[];
      cache.folders=Array.isArray(res.folders)?res.folders:[];
      if(migrated){
        try{localStorage.setItem(FLAG,"1");}catch(e){}
        write("notes",cache.notes);write("trash",cache.trash);write("folders",cache.folders);flush();
      }
      cb();
    }
    try{
      var os=db.transaction(ST,"readonly").objectStore(ST);
      keys.forEach(function(k){
        var q=os.get(k);
        q.onsuccess=function(){if(q.result!==undefined)res[k]=q.result;tick();};
        q.onerror=function(){tick();};
      });
    }catch(e){left=0;fin();}
  }

  load=function(){notes=cache.notes;};
  loadTrash=function(){trash=cache.trash;};
  loadFolders=function(){folders=cache.folders;};
  save=function(){cache.notes=notes;write("notes",notes);};
  saveTrash=function(){cache.trash=trash;write("trash",trash);};
  saveFolders=function(){cache.folders=folders;write("folders",folders);};

  window.__flushStore=flush;
  window.__boot=function(){
    open(function(){
      readAll(function(){
        load();loadTrash();loadFolders();
        try{fixFolders();}catch(e){}
        try{history.replaceState({f:""},"");}catch(e){}
        try{render();}catch(e){}
        window.__bootReady=true;
        try{if(window.lkPrune)window.lkPrune();}catch(e){}
        window.__bootDone=true;
      });
    });
  };
  window.addEventListener("pagehide",flush);
  document.addEventListener("visibilitychange",function(){if(document.visibilityState==="hidden")flush();});
})();
__boot();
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
  function waitBoot(cb){if(window.__bootDone)return cb();var n=0,t=setInterval(function(){if(window.__bootDone||++n>90){clearInterval(t);cb();}},16);}
  waitBoot(function(){requestAnimationFrame(function(){requestAnimationFrame(function(){setTimeout(hide,40);});});});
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
#fx.fl .fxbar{display:none}
#fx.fl .fxcard{padding-bottom:24px}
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
    el.className="on bk ok fl"; art.className="fxart ok";
    later(close, RM?380:820);
  },
  close:close
};
})();

/* ================= Dashboard + Backup & restore pages ================= */
(function(){
var CSS = `
#dashv,#brv{display:none;position:fixed;inset:0;z-index:32;margin:0;padding:0;background:var(--bg);
 flex-direction:column;overflow:hidden;padding-top:env(safe-area-inset-top,0px);
 padding-bottom:calc(24px + env(safe-area-inset-bottom,0px))}
#dashv.on,#brv.on{display:flex;animation:moreIn .22s cubic-bezier(.22,.61,.36,1)}
#dashv .dbh,#brv .dbh{padding:16px 16px 6px}
#dashv .dbody,#brv .dbody{padding:6px 16px 20px;overflow-y:auto;-webkit-overflow-scrolling:touch}
.dtiles{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:6px 0 4px}
.dtile{background:var(--card);border:1px solid var(--card-brd);border-radius:20px;padding:15px 8px 12px;
 display:flex;flex-direction:column;align-items:center;gap:3px;box-shadow:var(--sh-sm)}
.dtile b{font-size:23px;font-weight:700;letter-spacing:-.03em;color:var(--fg);line-height:1.1}
.dtile span{font-size:11px;font-weight:600;color:var(--muted);letter-spacing:.2px}
.dlist{margin-top:14px;background:var(--card);border:1px solid var(--card-brd);border-radius:20px;padding:2px 14px;box-shadow:var(--sh-sm)}
.drow{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:12px 0;font-size:13.5px}
.drow+.drow{border-top:1px solid var(--hair)}
.drow>span:first-child{color:var(--muted)}
.drow>span:last-child{font-weight:650;color:var(--fg)}
.dsec{margin:20px 2px 8px;font-size:11px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:var(--faint)}
.dcol{display:flex;align-items:center;gap:10px;padding:7px 0;--dotc:#b9c6d6}
.dcol i{width:12px;height:12px;border-radius:50%;flex:0 0 12px;background:var(--dotc)}
.dcol em{font-style:normal;font-size:12.5px;color:var(--muted);width:64px;flex:0 0 64px}
.dcol u{text-decoration:none;flex:1;height:7px;border-radius:99px;background:var(--line);overflow:hidden}
.dcol u b{display:block;height:100%;border-radius:99px;background:var(--dotc);width:0;transition:width .45s cubic-bezier(.2,.8,.3,1)}
.dcol s{text-decoration:none;font-size:12.5px;font-weight:650;color:var(--fg);width:56px;text-align:right;flex:0 0 56px}
.bcard{display:flex;align-items:center;gap:14px;width:100%;text-align:left;padding:18px 16px;margin-bottom:12px;
 background:var(--card);border:1px solid var(--card-brd);border-radius:22px;box-shadow:var(--sh-sm);
 font-family:inherit;color:var(--fg);transition:transform .2s cubic-bezier(.22,.61,.36,1),box-shadow .2s ease}
.bcard:active{transform:scale(.985)}
.bcard .bico{width:46px;height:46px;flex:0 0 46px;border-radius:16px;display:flex;align-items:center;justify-content:center;
 background:var(--accent-soft);color:#1E9CE8}
.bcard .bico svg{width:22px;height:22px}
.bcard b{display:block;font-size:15px;font-weight:650;letter-spacing:-.01em;margin-bottom:3px}
.bcard span{display:block;font-size:12.5px;line-height:1.45;color:var(--muted)}
.bnote{margin:4px 2px 0;font-size:12px;line-height:1.55;color:var(--faint)}
`;
var st=document.createElement("style"); st.id="moreui-style"; st.textContent=CSS; document.head.appendChild(st);

function $(i){return document.getElementById(i);}
function fmt(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,",");}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}

/* ---- inject the two new rows into More, hide the old ones ---- */
var mp=$("mp");
if(mp){
  var bk=$("bk"),rs=$("rs"),fm=$("fm");
  if(bk)bk.style.display="none";
  if(rs)rs.style.display="none";
  var ICO_DASH='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="7.2" height="7.2" rx="2.2"/><rect x="13.3" y="3.5" width="7.2" height="7.2" rx="2.2"/><rect x="3.5" y="13.3" width="7.2" height="7.2" rx="2.2"/><rect x="13.3" y="13.3" width="7.2" height="7.2" rx="2.2"/></svg>';
  var ICO_BAK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 15.5v2.2A2.3 2.3 0 0 0 6.8 20h10.4a2.3 2.3 0 0 0 2.3-2.3v-2.2"/><path d="M12 3.6v9.6M8.4 9.6 12 13.2l3.6-3.6"/></svg>';
  var ref=fm||null;
  function mk(id,ico,label){
    var b=document.createElement("button");
    b.className="mrow";b.id=id;b.type="button";
    b.innerHTML=ico+"<span>"+label+"</span>";
    return b;
  }
  var dRow=mk("dash",ICO_DASH,"Dashboard");
  var bRow=mk("br",ICO_BAK,"Backup & restore");
  if(ref&&ref.parentNode){ref.parentNode.insertBefore(dRow,ref);ref.parentNode.insertBefore(bRow,ref);}
  else{var dl=mp.querySelector(".dblist");if(dl){dl.appendChild(dRow);dl.appendChild(bRow);}}
}

/* ---- pages ---- */
var dashv=document.createElement("div"); dashv.id="dashv";
dashv.innerHTML='<div class="dbh"><h3>Dashboard</h3><button class="dbx" id="dashx" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>'+
 '<div class="dbody">'+
 '<div class="dtiles">'+
  '<div class="dtile"><b id="dNotes">0</b><span>Notes</span></div>'+
  '<div class="dtile"><b id="dFolders">0</b><span>Folders</span></div>'+
  '<div class="dtile"><b id="dLinks">0</b><span>Links</span></div>'+
 '</div>'+
 '<div class="dlist">'+
  '<div class="drow"><span>Linked notes</span><span id="dLinked">0</span></div>'+
  '<div class="drow"><span>Pinned</span><span id="dPinned">0</span></div>'+
  '<div class="drow"><span>Inside folders</span><span id="dInFolders">0</span></div>'+
  '<div class="drow"><span>Without a folder</span><span id="dNoFolder">0</span></div>'+
  '<div class="drow"><span>In trash</span><span id="dTrash">0</span></div>'+
  '<div class="drow"><span>Empty notes</span><span id="dEmpty">0</span></div>'+
 '</div>'+
 '<div class="dsec">Colours</div><div id="dColors"></div>'+
 '</div>';
document.body.appendChild(dashv);

var brv=document.createElement("div"); brv.id="brv";
brv.innerHTML='<div class="dbh"><h3>Backup &amp; restore</h3><button class="dbx" id="brx" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>'+
 '<div class="dbody">'+
 '<button class="bcard" id="brSave" type="button"><div class="bico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5v11M8 11l4 4 4-4M4.5 17.5v1A2 2 0 0 0 6.5 20.5h11a2 2 0 0 0 2-2v-1"/></svg></div><div><b>Save backup file</b><span>Writes every note, folder and link to a JSON file you can keep</span></div></button>'+
 '<button class="bcard" id="brRestore" type="button"><div class="bico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 10.5A7.5 7.5 0 1 1 6.7 16M4.5 4.8v5.7h5.7"/></svg></div><div><b>Restore from backup</b><span>Pick a backup file and add its notes, folders and links here</span></div></button>'+
 '<p class="bnote">Restore only adds to what you already have. It never deletes a note.</p>'+
 '</div>';
document.body.appendChild(brv);

function openDash(){
  if(mp)mp.className="";
  var LK={};try{LK=JSON.parse(localStorage.getItem("links_v1")||"{}")||{};}catch(e){LK={};}
  var total=0,linked=0;
  for(var k in LK){if(!Object.prototype.hasOwnProperty.call(LK,k))continue;var a=LK[k];if(Array.isArray(a)){total+=a.length;if(a.length)linked++;}}
  var pinned=0,inF=0,empty=0;
  for(var i=0;i<notes.length;i++){var n=notes[i];
    if(n.pinned)pinned++;
    if(n.folder)inF++;
    if(!String(n.title||"").trim()&&!String(n.body||"").trim())empty++;
  }
  $("dNotes").textContent=fmt(notes.length);
  $("dFolders").textContent=fmt(folders.length);
  $("dLinks").textContent=fmt(Math.round(total/2));
  $("dLinked").textContent=fmt(linked);
  $("dPinned").textContent=fmt(pinned);
  $("dInFolders").textContent=fmt(inF);
  $("dNoFolder").textContent=fmt(notes.length-inF);
  $("dTrash").textContent=fmt((window.trash||[]).length);
  $("dEmpty").textContent=fmt(empty);

  var COLS=[["",  "#b9c6d6","None"],["red","#e8735f","Red"],["yellow","#e6b64c","Yellow"],
            ["green","#5fbf8a","Green"],["blue","#5b9fe0","Blue"],["purple","#a186e0","Purple"],["pink","#e085ad","Pink"]];
  var counts={};for(var j=0;j<notes.length;j++){var c=notes[j].color||"";counts[c]=(counts[c]||0)+1;}
  var max=1;for(var c2 in counts){if(counts[c2]>max)max=counts[c2];}
  var wrap=$("dColors");wrap.innerHTML="";
  COLS.forEach(function(row){
    var n=counts[row[0]]||0;
    var d=document.createElement("div");d.className="dcol";
    d.style.setProperty("--dotc",row[1]);
    d.innerHTML='<i></i><em>'+esc(row[2])+'</em><u><b></b></u><s>'+fmt(n)+'</s>';
    wrap.appendChild(d);
    requestAnimationFrame(function(){var bar=d.querySelector("u b");if(bar)bar.style.width=Math.round(n/max*100)+"%";});
  });
  dashv.className="on";
}
function openBR(){ if(mp)mp.className=""; brv.className="on"; }
function closeAll(){ dashv.className=""; brv.className=""; }

var dRowEl=$("dash"),bRowEl=$("br");
if(dRowEl)dRowEl.onclick=openDash;
if(bRowEl)bRowEl.onclick=openBR;
$("dashx").onclick=closeAll;
$("brx").onclick=closeAll;
$("brSave").onclick=function(){
  closeAll();
  if(!notes.length&&!folders.length){if(window.toast)toast("No notes to save yet.");return;}
  if(window.FX&&window.doBackup)window.FX.play("backup",window.doBackup);
  else if(window.doBackup)window.doBackup();
};
$("brRestore").onclick=function(){
  closeAll();
  var go=function(){var f=$("fi");if(f){f.value="";f.click();}};
  if(window.FX)window.FX.play("restore",go); else go();
};
window.openDash=openDash; window.openBR=openBR;
})();

/* ================= motion: option selection, ripple, view menu ================= */
(function(){
var RM=!!(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
var CSS=[
'.gseg{position:relative}',
'.gseg>.gpill{position:absolute;left:0;top:3px;bottom:3px;border-radius:12px;background:var(--accent-soft);pointer-events:none;z-index:0;',
' transition:transform .42s cubic-bezier(.22,1.2,.36,1),width .42s cubic-bezier(.22,1.2,.36,1)}',
'.gseg>.gs{position:relative;z-index:1;transition:color .22s ease,transform .18s ease}',
'.gseg>.gs.on{background:transparent!important}',
'.gseg>.gs:active{transform:scale(.96)}',
'@keyframes optPop{0%{transform:scale(1)}28%{transform:scale(1.13)}52%{transform:scale(.965)}76%{transform:scale(1.03)}100%{transform:scale(1)}}',
'@keyframes ringPulse{0%{transform:scale(.82);opacity:.9}100%{transform:scale(1.75);opacity:0}}',
'@keyframes checkDraw{0%{transform:translate(-50%,-58%) rotate(-45deg) scale(.2);opacity:0}55%{transform:translate(-50%,-58%) rotate(-45deg) scale(1.12);opacity:1}100%{transform:translate(-50%,-58%) rotate(-45deg) scale(1);opacity:1}}',
'@keyframes rpGo{0%{transform:scale(0);opacity:.22}100%{transform:scale(2.6);opacity:0}}',
'@keyframes listIn{0%{opacity:.4;transform:translateY(5px)}100%{opacity:1;transform:none}}',
'@keyframes vpopIn{0%{opacity:0;transform:scale(.84) translateY(-8px)}100%{opacity:1;transform:scale(1) translateY(0)}}',
'.dot{position:relative}',
'.dot.sel{animation:optPop .5s cubic-bezier(.22,1.2,.36,1)}',
'.dot.sel:before{content:"";position:absolute;left:0;top:0;right:0;bottom:0;border-radius:50%;box-shadow:0 0 0 2px var(--ink);animation:ringPulse .6s ease-out;pointer-events:none}',
'.dot.sel:after{content:"";position:absolute;left:50%;top:50%;width:9px;height:5px;border-left:2px solid #fff;border-bottom:2px solid #fff;',
' filter:drop-shadow(0 1px 1px rgba(0,0,0,.35));animation:checkDraw .38s cubic-bezier(.22,1.2,.36,1) .05s both}',
'.dot.auto.sel:after{display:none}',
'.sw{position:relative}',
'.sw.sel{animation:optPop .5s cubic-bezier(.22,1.2,.36,1)}',
'.rpw{position:relative;overflow:hidden}',
'.rp{position:absolute;border-radius:50%;background:currentColor;opacity:.2;pointer-events:none;animation:rpGo .55s cubic-bezier(.2,.7,.3,1) forwards}',
'.vpop{position:fixed;z-index:74;min-width:194px;background:var(--pop);border:1px solid var(--card-brd);border-radius:18px;padding:6px;',
' box-shadow:0 20px 48px rgba(8,20,40,.26);display:none;flex-direction:column;gap:2px;transform-origin:top right}',
'.vpop.on{display:flex;animation:vpopIn .28s cubic-bezier(.22,1.2,.36,1)}',
'.vopt{display:flex;align-items:center;gap:10px;width:100%;padding:10px 12px;border:0;border-radius:13px;background:transparent;color:var(--fg);',
' font-family:inherit;font-size:13.5px;font-weight:560;text-align:left;position:relative;overflow:hidden;transition:background-color .2s ease,color .2s ease}',
'.vopt .vio{display:flex;width:18px;height:18px;flex:0 0 18px;color:var(--muted);transition:color .2s ease}',
'.vopt .vio svg{width:18px;height:18px}',
'.vopt .vck{margin-left:auto;width:15px;height:15px;opacity:0;transform:scale(.4);color:var(--accent);transition:opacity .18s ease,transform .32s cubic-bezier(.22,1.2,.36,1)}',
'.vopt .vck svg{width:15px;height:15px}',
'.vopt[aria-checked="true"]{background:var(--accent-soft);color:var(--accent);animation:optPop .5s cubic-bezier(.22,1.2,.36,1)}',
'.vopt[aria-checked="true"] .vio{color:var(--accent)}',
'.vopt[aria-checked="true"] .vck{opacity:1;transform:scale(1)}',
'#list.lm-anim,#list.gm-anim{animation:listIn .3s cubic-bezier(.22,.61,.36,1)}',
'@media (prefers-reduced-motion: reduce){.dot.sel,.sw.sel,.vopt[aria-checked="true"],.dot.sel:before,.dot.sel:after{animation:none}.rp{display:none}.gseg>.gpill{transition:none}.vpop.on{animation:none}}'
].join("\n");
var st=document.createElement("style");st.id="motion-style";st.textContent=CSS;document.head.appendChild(st);
var tv=document.createElement("style");tv.id="motion-vars";
tv.textContent=':root{--pop:#fbfdff}[data-theme="dark"]{--pop:#151e2b}';
document.head.appendChild(tv);

/* ---- sliding pill inside every segmented control (graph Show / Style) ---- */
function pillFor(seg){
  var p=seg.firstElementChild;
  if(!p||p.className!=="gpill"){p=document.createElement("span");p.className="gpill";seg.insertBefore(p,seg.firstChild);}
  return p;
}
function placePill(seg){
  if(!seg)return;
  var on=seg.querySelector(".gs.on"),p=pillFor(seg);
  if(!on||!seg.offsetWidth){p.style.opacity="0";return;}
  p.style.opacity="1";
  p.style.width=on.offsetWidth+"px";
  p.style.transform="translateX("+on.offsetLeft+"px)";
}
function wireSeg(seg){
  if(!seg||seg.getAttribute("data-pill")==="1")return;
  seg.setAttribute("data-pill","1");
  pillFor(seg);placePill(seg);
  if(window.MutationObserver){
    new MutationObserver(function(){requestAnimationFrame(function(){placePill(seg);});})
      .observe(seg,{attributes:true,subtree:true,attributeFilter:["class"]});
  }
  window.addEventListener("resize",function(){placePill(seg);});
}
function wireAllSegs(){
  wireSeg(document.getElementById("gseg"));
  wireSeg(document.getElementById("gsst"));
}
wireAllSegs();
setTimeout(wireAllSegs,400);
var go=document.getElementById("gopt");
if(go)go.addEventListener("click",function(){setTimeout(wireAllSegs,60);setTimeout(function(){placePill(document.getElementById("gseg"));placePill(document.getElementById("gsst"));},260);});

/* ---- ripple under the finger on every option row ---- */
var RSEL=".vopt,.gs,.drow,.abrow,.plist button,.bcard,.btn";
document.addEventListener("pointerdown",function(e){
  if(RM)return;
  var el=e.target&&e.target.closest?e.target.closest(RSEL):null;
  if(!el||el.disabled)return;
  if(!el.classList.contains("rpw"))el.classList.add("rpw");
  var r=el.getBoundingClientRect(),d=Math.max(r.width,r.height)||40;
  var s=document.createElement("span");s.className="rp";
  s.style.width=s.style.height=d+"px";
  s.style.left=((e.clientX||r.left+r.width/2)-r.left-d/2)+"px";
  s.style.top=((e.clientY||r.top+r.height/2)-r.top-d/2)+"px";
  el.appendChild(s);
  setTimeout(function(){if(s.parentNode)s.parentNode.removeChild(s);},580);
},{passive:true});

/* ---- view picker: tap the view icon, choose with an animated selection ---- */
var vb=document.getElementById("vt");
if(vb&&window.ICO_VIEW&&window.VIEW_NAME){
  var CK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12.5l4.6 4.6L19.5 6.8"/></svg>';
  var pop=document.createElement("div");pop.className="vpop";pop.id="vpop";pop.setAttribute("role","menu");
  ["cards","tiles","list"].forEach(function(m){
    var b2=document.createElement("button");b2.type="button";b2.className="vopt";b2.setAttribute("role","menuitemradio");b2.setAttribute("data-v",m);
    b2.innerHTML='<span class="vio">'+ICO_VIEW[m]+'</span><span class="vlab">'+VIEW_NAME[m]+'</span><span class="vck">'+CK+'</span>';
    b2.addEventListener("click",function(ev){ev.stopPropagation();pick(m);});
    pop.appendChild(b2);
  });
  document.body.appendChild(pop);
  var vOpen=false;
  function markView(){
    var bs=pop.children;
    for(var i=0;i<bs.length;i++)bs[i].setAttribute("aria-checked",bs[i].getAttribute("data-v")===viewMode?"true":"false");
  }
  function anchorRect(){
    var c=document.querySelector("#qkc button");
    if(c){var r=c.getBoundingClientRect();if(r.width>0)return r;}
    var m=vb.getBoundingClientRect();
    if(m.width>0)return m;
    return {left:window.innerWidth-56,right:window.innerWidth-16,top:8,bottom:56,width:40,height:40};
  }
  function placePop(){
    var r=anchorRect(),h=pop.offsetHeight||140;
    var top=r.bottom+8;
    if(top+h>window.innerHeight-10)top=Math.max(10,r.top-h-8);
    pop.style.top=top+"px";
    pop.style.right=Math.max(10,window.innerWidth-r.right)+"px";
  }
  function openView(){markView();placePop();pop.classList.add("on");vOpen=true;vb.setAttribute("aria-expanded","true");}
  function closeView(){pop.classList.remove("on");vOpen=false;vb.setAttribute("aria-expanded","false");}
  function pick(m){
    if(m!==viewMode){
      viewMode=m;
      try{localStorage.setItem(VKEY,m);}catch(e){}
      if(typeof applyView==="function")applyView();
      var vc=document.querySelector("#qkc button");
      if(vc){vc.innerHTML=ICO_VIEW[m];vc.setAttribute("aria-label",VIEW_NAME[m]+" - tap to change");vc.title=VIEW_NAME[m];}
      var L=document.getElementById("list");
      if(L){L.classList.remove("lm-anim","gm-anim");void L.offsetWidth;L.classList.add(m==="list"?"lm-anim":"gm-anim");}
      if(typeof toast==="function")toast(VIEW_NAME[m]);
    }
    markView();
    setTimeout(closeView,170);
  }
  vb.onclick=null;
  vb.addEventListener("click",function(e){e.stopPropagation();if(vOpen)closeView();else openView();});
  document.addEventListener("pointerdown",function(e){
    if(!vOpen)return;
    if(pop.contains(e.target)||e.target===vb||vb.contains(e.target))return;
    closeView();
  },true);
  window.addEventListener("resize",function(){if(vOpen)placePop();});
}
})();
