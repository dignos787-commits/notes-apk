/* ============ folders: model, cards, dialogs, Manage screen ============ */
/*FOLDERS*/
var FKEY="folders_v1",folders=[],curFolder="",stack=[""],fmode=null;
ICON.folderPocket='<svg class="fpk" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 55C0 46 6 40 15 40L40 40C46 40 48 41.5 51 45.5L61 52L100 52L100 100L0 100Z"/></svg>';
ICON.folder='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 7.5A2 2 0 0 1 5.5 5.5h3.6l2 2.2h7.4a2 2 0 0 1 2 2v7.8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2V7.5z"/></svg>';
function loadFolders(){
  try{var r=localStorage.getItem(FKEY);folders=r?JSON.parse(r):[];if(!Array.isArray(folders))folders=[];}catch(e){folders=[];}
  folders=folders.filter(function(f){return f&&typeof f.id==="string"&&typeof f.name==="string";}).map(function(f){
    return {id:f.id,name:f.name,parent:typeof f.parent==="string"?f.parent:"",updated:Number(f.updated)||Date.now(),hue:(typeof f.hue==="number"?f.hue:null),icon:(typeof f.icon==="string"?f.icon:"")};
  });
}
function saveFolders(){try{localStorage.setItem(FKEY,JSON.stringify(folders));}catch(e){}}
function folderById(id){for(var i=0;i<folders.length;i++)if(folders[i].id===id)return folders[i];return null;}
function folderOk(id){return !id||!!folderById(id);}
function pathOf(id){var p=[],g=0;while(id&&g++<60){var f=folderById(id);if(!f)break;p.unshift(f);id=f.parent;}return p;}
function pathText(id){return pathOf(id).map(function(f){return f.name;}).join(" \u203a ");}
function byName(a,b){return a.name.toLowerCase()<b.name.toLowerCase()?-1:(a.name.toLowerCase()>b.name.toLowerCase()?1:0);}
function kids(p){return folders.filter(function(f){return f.parent===p;}).sort(byName);}
function inNotes(p){return notes.filter(function(n){return (n.folder||"")===p;});}
function nameTaken(parent,name,exceptId){
  var l=name.toLowerCase();
  return folders.some(function(f){return f.parent===parent&&f.id!==exceptId&&f.name.toLowerCase()===l;});
}
function fixFolders(){
  var changed=false;
  folders.forEach(function(f){
    var seen={},id=f.parent,g=0,bad=false;seen[f.id]=1;
    while(id){if(seen[id]||g++>60){bad=true;break;}seen[id]=1;var p=folderById(id);if(!p){bad=true;break;}id=p.parent;}
    if(bad){f.parent="";changed=true;}
  });
  notes.forEach(function(n){if(n.folder&&!folderById(n.folder)){n.folder="";changed=true;}});
  if(changed){saveFolders();save();}
}
function folderSub(fo){
  var n=inNotes(fo.id).length,k=kids(fo.id).length,a=[n+(n===1?" note":" notes")];
  if(k)a.push(k+(k===1?" folder":" folders"));
  return a.join(" \u00b7 ");
}
function goFolder(id){
  if(id===curFolder)return;
  var i=stack.lastIndexOf(id);
  if(i>=0&&i<stack.length-1){try{history.go(i-(stack.length-1));return;}catch(e){}}
  stack.push(id);try{history.pushState({f:id},"");}catch(e){}
  curFolder=id;render();
}
function drawPath(){
  var P=$("path");P.textContent="";
  var chain=pathOf(curFolder);
  function seg(id,label,here){
    var b=document.createElement("button");b.textContent=label;if(here)b.className="here";
    b.onclick=function(){goFolder(id);};P.appendChild(b);
  }
  seg("","My Notes",!curFolder);
  chain.forEach(function(f,i){
    var s=document.createElement("i");s.textContent="\u203a";P.appendChild(s);
    seg(f.id,f.name,i===chain.length-1);
  });
  P.scrollLeft=P.scrollWidth;
}
function clearSearch(){var q=$("q");q.value="";q.classList.remove("on");$("sb").className="ri";}
var FHUE=[178,245,300,32,150,340,200,75];
function fhue(id){var h=0;for(var i=0;i<id.length;i++)h=(h*31+id.charCodeAt(i))%997;return FHUE[h%FHUE.length];}
function fhueOf(f){return (f&&typeof f.hue==="number")?f.hue:fhue(f.id);}
var FPALH=[262,214,186,152,40,18,344,300];
var FEMOJI=["","\ud83d\udcc1","\ud83d\udcdd","\ud83d\udca1","\ud83d\udcb0","\ud83c\udfe0","\ud83d\uded2","\u2708\ufe0f","\ud83c\udf7d\ufe0f","\ud83c\udfb5","\ud83c\udfac","\ud83d\udcda","\ud83d\udcbc","\ud83c\udfaf","\u2764\ufe0f","\u2b50","\ud83d\udd27","\ud83e\ude7a","\ud83d\udc3e","\ud83c\udf31","\ud83c\udfa8","\ud83c\udfcb\ufe0f","\ud83e\uddfe","\ud83d\udcf7","\ud83c\udf93","\ud83c\udf81","\u23f0","\ud83d\udd12","\ud83c\udf40","\u2615","\ud83d\ude97","\ud83e\uddf3","\ud83d\udc55","\ud83c\udfae","\ud83c\udf0d","\u2728","\ud83d\udd25","\u2705","\ud83e\udde0","\ud83d\udee0\ufe0f"];
function folderCard(fo,flat){
  var d=document.createElement("div");d.className="fcard";d.style.setProperty("--fh",fhueOf(fo));
  var ic=document.createElement("div");ic.className="fico";ic.innerHTML=ICON.folderPocket;
  if(fo.icon){var em=document.createElement("span");em.className="femo";em.textContent=fo.icon;ic.appendChild(em);}
  var m=document.createElement("div");m.className="fmeta";
  var nm=document.createElement("div");nm.className="fname";nm.textContent=fo.name;nm.title=fo.name;
  var sb=document.createElement("div");sb.className="fsub";
  var cnt=dbCount(fo.id);
  sb.textContent=flat?(fo.parent?pathText(fo.parent):"My Notes"):(cnt+(cnt===1?" note":" notes"));
  m.appendChild(nm);m.appendChild(sb);
  var more=document.createElement("button");more.className="fmore";more.type="button";more.setAttribute("aria-label","Folder options");
  more.innerHTML='<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg>';
  more.onclick=function(e){e.stopPropagation();openFA(fo);};
  d.appendChild(ic);d.appendChild(m);ic.appendChild(more);
  d.onclick=function(){if(flat)clearSearch();goFolder(fo.id);};
  return d;
}
function deleteFolder(fo){
  var up=fo.parent||"";
  notes.forEach(function(n){if((n.folder||"")===fo.id)n.folder=up;});
  folders.forEach(function(f){if(f.parent===fo.id)f.parent=up;});
  folders=folders.filter(function(f){return f.id!==fo.id;});
  saveFolders();save();render();
  toast("Folder deleted. Its items moved up.");
}
function buildFCols(){
  var w=$("fcols");w.textContent="";
  FPALH.forEach(function(h){
    var b=document.createElement("button");b.type="button";b.className="sw"+(fmode.hue===h?" sel":"");
    b.style.setProperty("--h",h);b.setAttribute("aria-label","Folder colour");
    b.onclick=function(){fmode.hue=h;buildFCols();};
    w.appendChild(b);
  });
}
function buildFIcons(){
  var w=$("ficos");w.textContent="";
  FEMOJI.forEach(function(e){
    var b=document.createElement("button");b.type="button";b.className=(fmode.icon===e?"sel":"")+(e?"":" none");
    b.textContent=e||"None";b.setAttribute("aria-label",e?"Folder icon":"No icon");
    b.onclick=function(){fmode.icon=e;buildFIcons();};
    w.appendChild(b);
  });
}
function openFDlg(mode,fo){
  fmode={t:mode,id:fo?fo.id:"",hue:fo?fhueOf(fo):FPALH[folders.length%FPALH.length],icon:fo?(fo.icon||""):""};
  $("fh").textContent=mode==="new"?"New folder":"Edit folder";
  $("fn").value=fo?fo.name:"";
  buildFCols();buildFIcons();
  $("fv").className="on";
  setTimeout(function(){$("fn").focus();try{$("fn").select();}catch(e){}},60);
}
function closeFDlg(){$("fv").className="";fmode=null;}
function saveFDlg(){
  if(!fmode)return;
  var name=$("fn").value.replace(/\s+/g," ").trim().slice(0,40);
  if(!name){toast("Please type a folder name.");return;}
  if(fmode.t==="new"){
    if(nameTaken(curFolder,name,"")){toast("This folder name already exists here.");return;}
    folders.push({id:"f"+Date.now()+"-"+Math.floor(Math.random()*1e6),name:name,parent:curFolder,updated:Date.now(),hue:fmode.hue,icon:fmode.icon||""});
    toast("Folder created.");
  }else{
    var fo=folderById(fmode.id);
    if(fo){
      if(nameTaken(fo.parent,name,fo.id)){toast("This folder name already exists here.");return;}
      fo.name=name;fo.hue=fmode.hue;fo.icon=fmode.icon||"";fo.updated=Date.now();
    }
  }
  saveFolders();closeFDlg();render();
}
function buildPicker(){
  var L=$("plist");L.textContent="";
  function item(id,label,depth){
    var b=document.createElement("button");b.className="pitem"+(((cur.folder||"")===id)?" sel":"");
    b.style.paddingLeft=(10+depth*18)+"px";b.innerHTML=ICON.folder;
    var s=document.createElement("span");s.textContent=label;b.appendChild(s);
    b.onclick=function(){cur.folder=id;paintEd();$("pk").className="";};
    L.appendChild(b);
  }
  item("","My Notes (top level)",0);
  (function walk(parent,depth){
    if(depth>40)return;
    kids(parent).forEach(function(f){item(f.id,f.name,depth);walk(f.id,depth+1);});
  })("",1);
}
function layerOpen(){return !!cur||($("graphv")&&$("graphv").className==="on")||($("mp")&&$("mp").className==="on")||$("abv").className==="on"||$("fv").className==="on"||$("pk").className==="on"||$("fa").className==="on"||$("fdb").className==="on";}
function closeLayers(){
  if($("mp")&&$("mp").className==="on"){closeMenu();return;}
  if($("graphv")&&$("graphv").className==="on"){closeGraph();return;}
  if($("fdb").className==="on"){closeFDash();return;}
  if($("fa").className==="on"){closeFA();return;}
  if($("pk").className==="on"){$("pk").className="";return;}
  if($("fv").className==="on"){closeFDlg();return;}
  if($("abv").className==="on"){$("abv").className="";return;}
  if(cur)closeEd(true);
}
window.addEventListener("popstate",function(e){
  if(layerOpen()){closeLayers();try{history.pushState({f:curFolder},"");}catch(x){}return;}
  var f=(e.state&&typeof e.state.f==="string")?e.state.f:"";
  if(!folderOk(f))f="";
  var i=stack.lastIndexOf(f);
  if(i>=0)stack.length=i+1;else stack=[f];
  curFolder=f;render();
});

/*ANDROID_BACK*/
(function(){
  var C=window.Capacitor,AP=C&&C.Plugins&&C.Plugins.App;
  if(!C||!C.isNativePlatform||!C.isNativePlatform()||!AP||!AP.addListener)return;
  AP.addListener("backButton",function(){
    if(layerOpen()){closeLayers();return;}
    if($("mp").classList.contains("on")){$("mp").classList.remove("on");$("menu").className="ri";return;}
    if($("q").classList.contains("on")||$("q").value.trim()){$("q").value="";$("q").classList.remove("on");$("sb").className="ri";render();return;}
    if(showTrash){showTrash=false;render();return;}
    if(curFolder){
      var p=folderById(curFolder),f=p?(p.parent||""):"";
      var i=stack.lastIndexOf(f);
      if(i>=0)stack.length=i+1;else stack=[f];
      curFolder=f;render();return;
    }
    try{AP.minimizeApp();}catch(e){}
  });
})();
$("nf").onclick=function(){openFDlg("new",null);};
$("fcancel").onclick=closeFDlg;
$("fsave").onclick=saveFDlg;
$("fn").onkeydown=function(e){if(e.key==="Enter"){e.preventDefault();saveFDlg();}};
$("fv").onclick=function(e){if(e.target===this)closeFDlg();};
$("mv").onclick=function(){buildPicker();$("pk").className="on";};
$("pcancel").onclick=function(){$("pk").className="";};
$("pk").onclick=function(e){if(e.target===this)$("pk").className="";};
var faFo=null;
function openFA(fo){faFo=fo;$("fah").textContent=fo.name;$("fa").className="on";}
function closeFA(){$("fa").className="";faFo=null;}
$("facancel").onclick=closeFA;
$("fa").onclick=function(e){if(e.target===this)closeFA();};
$("farename").onclick=function(){var f=faFo;closeFA();if(f)openFDlg("rename",f);};
$("fadel").onclick=function(){var f=faFo;closeFA();if(f)deleteFolder(f);};
/*FOLDER_DASHBOARD*/
var dbClosed={};
function dbCount(id){var n=inNotes(id).length;kids(id).forEach(function(k){n+=dbCount(k.id);});return n;}
function renderFDash(){
  var L=$("dblist");L.textContent="";
  var tf=folders.length,tn=notes.length;
  $("dbsum").textContent=tf+(tf===1?" folder":" folders")+" \u00b7 "+tn+(tn===1?" note":" notes");
  var any=false;
  (function walk(parent,depth){
    kids(parent).forEach(function(f){
      any=true;
      var row=document.createElement("div");row.className="drow"+(depth>0?" nest":"");row.style.paddingLeft=(10+depth*20)+"px";if(depth>0)row.style.setProperty("--ln",(10+depth*20-9)+"px");
      var has=kids(f.id).length>0;
      var ch=document.createElement("button");ch.className="dchev"+(has?"":" none")+(dbClosed[f.id]?" closed":"");
      ch.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>';
      if(has)ch.onclick=function(e){e.stopPropagation();dbClosed[f.id]=!dbClosed[f.id];renderFDash();};
      var ic=document.createElement("span");ic.className="dico";ic.style.setProperty("--fh",fhueOf(f));
      ic.innerHTML=ICON.folderPocket;
      if(f.icon){var di=document.createElement("span");di.className="dicoic";di.textContent=f.icon;ic.appendChild(di);}
      var nm=document.createElement("span");nm.className="dname";nm.textContent=f.name;nm.title=f.name;
      var cn=document.createElement("span");cn.className="dcnt";cn.textContent=dbCount(f.id);
      row.appendChild(ch);row.appendChild(ic);row.appendChild(nm);row.appendChild(cn);
      row.onclick=function(){closeFDash();clearSearch();showTrash=false;goFolder(f.id);};
      L.appendChild(row);
      if(!dbClosed[f.id])walk(f.id,depth+1);
    });
  })("",0);
  if(!any){var e=document.createElement("div");e.className="dempty";e.textContent="No folders yet. Create one below.";L.appendChild(e);}
}
function openFDash(){$("mp").classList.remove("on");$("menu").className="ri";renderFDash();$("fdb").className="on";if(window.setNav)setNav(1);}
function closeFDash(){$("fdb").className="";if(window.setNav)setNav(0);}
$("fdbx").onclick=closeFDash;
$("fdb").onclick=function(e){if(e.target===this)closeFDash();};
$("fdbnew").onclick=function(){closeFDash();openFDlg("new",null);};
$("fm").onclick=openFDash;
