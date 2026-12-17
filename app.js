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
};
$("rs").onclick=function(){$("mp").classList.remove("on");$("menu").className="ri";$("fi").value="";$("fi").click();};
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
      fixFolders();saveFolders();save();render();toast("Restored. New notes: "+added+", updated: "+updated+(fAdded?", folders: "+fAdded:"")+".");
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
