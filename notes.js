/* ============ notes: cards, trash, home render, editor ============ */
function toTrash(n){
  if(!n)return;
  trash.unshift({id:n.id,title:n.title||"",body:n.body||"",color:n.color||"",pinned:!!n.pinned,folder:n.folder||"",updated:n.updated||Date.now(),deleted:Date.now()});
  saveTrash();
  notes=notes.filter(function(x){return x.id!==n.id;});
  save();render();toast("Moved to Trash.");
}
function restore(n){
  trash=trash.filter(function(x){return x.id!==n.id;});saveTrash();
  var i=notes.findIndex(function(x){return x.id===n.id;});
  var o={id:n.id,title:n.title||"",body:n.body||"",color:n.color||"",pinned:!!n.pinned,folder:folderOk(n.folder||"")?(n.folder||""):"",updated:n.updated||Date.now()};
  if(i<0)notes.push(o);else notes[i]=o;
  save();render();toast("Restored.");
}
function auto(id){var h=0;for(var i=0;i<id.length;i++)h+=id.charCodeAt(i);return AUTO[h%AUTO.length];}
function ago(t){
  var s=Math.floor((Date.now()-t)/1000);if(s<60)return"Just now";
  var m=Math.floor(s/60);if(m<60)return m+"m ago";
  var h=Math.floor(m/60);if(h<24)return h+"h ago";
  var d=Math.floor(h/24);if(d<7)return d+"d ago";
  return new Date(t).toLocaleDateString();
}
function toast(m){var t=$("toast");t.textContent=m;t.style.display="block";setTimeout(function(){t.style.display="none";},3500);}
function mk(icon,label,fn){
  var b=document.createElement("button");b.innerHTML=ICON[icon];b.setAttribute("aria-label",label);
  b.onclick=function(e){e.stopPropagation();fn(b);};return b;
}
function armSure(b,icon){
  b.dataset.s="1";b.classList.add("sure");b.textContent="Sure?";
  setTimeout(function(){if(!b.dataset.s)return;b.dataset.s="";b.classList.remove("sure");b.innerHTML=ICON[icon];},3000);
}
function trashCard(n){
  var d=document.createElement("div");d.className="card";d.dataset.c=n.color||auto(n.id);
  var a=document.createElement("div");a.className="ca";
  a.appendChild(mk("back","Restore",function(){restore(n);}));
  var del=mk("trash","Delete forever",function(b){
    if(b.dataset.s){trash=trash.filter(function(x){return x.id!==n.id;});saveTrash();render();}
    else{armSure(b,"trash");}
  });del.classList.add("del");a.appendChild(del);
  d.appendChild(a);
  if(n.title){var b=document.createElement("b");b.textContent=n.title;d.appendChild(b);}
  if(n.body){var p=document.createElement("p");p.textContent=n.body;d.appendChild(p);}
  var f=document.createElement("div");f.className="ft";f.textContent="Deleted "+ago(n.deleted||n.updated);d.appendChild(f);
  return d;
}
function card(n){
  var d=document.createElement("div");d.className="card";d.dataset.c=n.color||auto(n.id);
  var a=document.createElement("div");a.className="ca";
  var pb=mk("pin","Pin",function(){n.pinned=!n.pinned;save();render();});
  if(n.pinned)pb.className="on";
  var eb=mk("edit","Edit",function(){openEd(n);});
  var db=mk("trash","Delete",function(b){
    if(b.dataset.s){toTrash(n);}
    else{armSure(b,"trash");}
  });db.classList.add("del");
  a.appendChild(pb);a.appendChild(eb);a.appendChild(db);d.appendChild(a);
  if(n.title){var b=document.createElement("b");b.textContent=n.title;d.appendChild(b);}
  if(n.body){var p=document.createElement("p");p.textContent=n.body;d.appendChild(p);}
  var f=document.createElement("div");f.className="ft";f.textContent=ago(n.updated)+(($("q").value.trim()&&n.folder)?" \u00b7 "+pathText(n.folder):"");d.appendChild(f);
  d.onclick=function(){openEd(n);};return d;
}
/* ---------- windowed list: cards are built in small chunks so a 10k-note library opens instantly ---------- */
var LIST_FIRST=24,LIST_STEP=48;
var LQ={blocks:[],b:0,i:0,grid:null,gen:0,obs:null,sent:null,more:false,shown:0,scrollFn:null};

/* lowercase haystack cached on the note, invalidated by its own updated stamp */
function hay(n){
  if(n._su!==n.updated){n._s=((n.title||"")+" "+(n.body||"")).toLowerCase();n._su=n.updated;}
  return n._s;
}
function listReset(){
  LQ.gen++;
  LQ.blocks=[];LQ.b=0;LQ.i=0;LQ.grid=null;LQ.more=false;
  if(LQ.obs){LQ.obs.disconnect();LQ.obs=null;}
  if(LQ.scrollFn){window.removeEventListener("scroll",LQ.scrollFn);LQ.scrollFn=null;}
  if(LQ.sent&&LQ.sent.parentNode)LQ.sent.parentNode.removeChild(LQ.sent);
  LQ.sent=null;
}
function listSentinel(){
  var root=$("list");
  var s=document.createElement("div");s.className="lsent";s.setAttribute("aria-hidden","true");
  s.style.cssText="height:1px;width:100%;pointer-events:none";
  root.appendChild(s);LQ.sent=s;
  if(window.IntersectionObserver){
    LQ.obs=new IntersectionObserver(function(es){
      for(var i=0;i<es.length;i++){if(es[i].isIntersecting){listMore();break;}}
    },{rootMargin:"1000px 0px"});
    LQ.obs.observe(s);
  }else{
    LQ.scrollFn=function(){
      var r=s.getBoundingClientRect();
      if(r.top-window.innerHeight<600)listMore();
    };
    window.addEventListener("scroll",LQ.scrollFn,{passive:true});
  }
}
function listDropSentinel(){
  if(LQ.obs){LQ.obs.disconnect();LQ.obs=null;}
  if(LQ.scrollFn){window.removeEventListener("scroll",LQ.scrollFn);LQ.scrollFn=null;}
  if(LQ.sent&&LQ.sent.parentNode)LQ.sent.parentNode.removeChild(LQ.sent);
  LQ.sent=null;LQ.more=false;
}
function listBlock(label,arr,make){
  if(arr&&arr.length)LQ.blocks.push({label:label,arr:arr,make:make||card});
}
function listPump(limit){
  var root=$("list"),n=0;
  while(LQ.b<LQ.blocks.length&&n<limit){
    var blk=LQ.blocks[LQ.b];
    if(!LQ.grid){
      if(blk.label){var h=document.createElement("h2");h.textContent=blk.label;root.insertBefore(h,LQ.sent);}
      LQ.grid=document.createElement("div");LQ.grid.className="grid ngrid";root.insertBefore(LQ.grid,LQ.sent);
    }
    var frag=document.createDocumentFragment();
    while(LQ.i<blk.arr.length&&n<limit){frag.appendChild(blk.make(blk.arr[LQ.i++]));n++;}
    LQ.grid.appendChild(frag);
    if(LQ.i>=blk.arr.length){LQ.b++;LQ.i=0;LQ.grid=null;}
  }
  LQ.shown+=n;
  LQ.more=LQ.b<LQ.blocks.length;
  return LQ.more;
}
function listMore(){
  if(!LQ.more)return;
  if(!listPump(LIST_STEP))listDropSentinel();
}
function chromeBar(){
  var isT=showTrash,fo=folderById(curFolder),inF=!isT&&!!fo;
  document.querySelector("h1").textContent=isT?"Trash":(inF?fo.name:"Inkless");
  $("hico").className="hico "+(isT?"trash":"notes");
  $("hico").innerHTML=isT?ICO_HEAD.trash:(inF?ICON.folder:ICO_HEAD.notes);
  $("sub").textContent=isT?"Deleted items":(inF?"Folder":"Library");
  $("navHome").className="ri"+(isT?"":" on");
  $("tr").className="ri"+(isT?" on":"");
  var searching=$("q").value.trim()!=="";
  $("pathbar").style.display=(isT||searching||!inF)?"none":"flex";
  $("srow").style.display=isT?"none":"flex";
  $("vt").style.display=isT?"none":"flex";
  $("nf").style.display=isT?"none":"flex";
  $("add").style.display=isT?"none":"flex";
  if(isT&&$("srow").classList.contains("exp")){$("srow").classList.remove("exp");$("q").value="";}
  if(!isT&&!searching){drawPath();$("path").style.display=inF?"flex":"none";}
}

/* two rows of folders, then Show more / Show less */
var foldOpen=false;
function foldClamp(fg,fm){
  var k=fg.children,n=k.length;
  if(!n){fm.style.display="none";return;}
  var top0=k[0].offsetTop,h0=k[0].offsetHeight,cols=0;
  for(var i=0;i<n;i++){if(k[i].offsetTop===top0)cols++;else break;}
  if(!cols)cols=4;
  var rows=Math.ceil(n/cols);
  if(rows<=2){fm.style.display="none";fg.style.maxHeight="none";return;}
  var clampH=Math.round(2*(h0+10)-10);
  fm.style.display="flex";
  function paint(){
    if(foldOpen){fg.style.maxHeight=(fg.scrollHeight+4)+"px";fm.firstChild.textContent="Show less";fm.classList.add("up");}
    else{fg.style.maxHeight=clampH+"px";fm.firstChild.textContent="Show more";fm.classList.remove("up");}
  }
  fm.onclick=function(){foldOpen=!foldOpen;paint();};
  fg.style.transition="none";paint();void fg.offsetHeight;fg.style.transition="";
}
function render(){
  if(curFolder&&!folderById(curFolder)){curFolder="";stack=[""];}
  var q=$("q").value.trim().toLowerCase(),root=$("list");
  var keep=q?LIST_FIRST:Math.max(LIST_FIRST,Math.min(LQ.shown||LIST_FIRST,600));
  listReset();root.textContent="";LQ.shown=0;
  chromeBar();
  if(showTrash){
    if(trash.length){listSentinel();listBlock("",trash,trashCard);listPump(keep);if(!LQ.more)listDropSentinel();}
    var et=$("empty");
    if(!trash.length){et.textContent="Trash is empty.";et.hidden=false;}else et.hidden=true;
    return;
  }
  var base=q?notes:inNotes(curFolder);
  var f=base.filter(function(n){return !q||hay(n).indexOf(q)>-1;});
  var sm=window.sortMode||"custom";
  if(sm==="created")f.sort(function(a,b){return (b.created||b.updated)-(a.created||a.updated);});
  else if(sm==="modified")f.sort(function(a,b){return b.updated-a.updated;});
  var fl=q?folders.filter(function(x){return x.name.toLowerCase().indexOf(q)>-1;}).sort(byName):kids(curFolder);
  if(fl.length){
    var hr=document.createElement("div");hr.className="sect";
    var h=document.createElement("h2");h.textContent="Folders";
    var mg=document.createElement("button");mg.className="sectlink";mg.textContent="Manage";mg.onclick=openFDash;
    hr.appendChild(h);hr.appendChild(mg);root.appendChild(hr);
    var fw=document.createElement("div");fw.className="fwrap";
    var fg=document.createElement("div");fg.className="fgrid";
    var fr=document.createDocumentFragment();
    fl.forEach(function(x){fr.appendChild(folderCard(x,!!q));});
    fg.appendChild(fr);fw.appendChild(fg);
    var fm=document.createElement("button");fm.className="foldtoggle";fm.type="button";
    fm.innerHTML='<span>Show more</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9.5l6 6 6-6"/></svg>';
    fw.appendChild(fm);root.appendChild(fw);
    foldClamp(fg,fm);
  }
  var pins=f.filter(function(n){return n.pinned;}),oth=f.filter(function(n){return !n.pinned;});
  listSentinel();
  listBlock(pins.length?"Pinned":"",pins,card);
  listBlock((pins.length&&oth.length)?"Others":((fl.length&&oth.length)?"Notes":""),oth,card);
  listPump(keep);
  if(!LQ.more)listDropSentinel();
  var e=$("empty");
  if(q&&!f.length&&!fl.length){e.textContent="No matching notes or folders.";e.hidden=false;}
  else if(!q&&!notes.length&&!folders.length){e.innerHTML="No notes yet.<br>Tap + to write one.";e.hidden=false;}
  else if(!q&&!f.length&&!fl.length){e.innerHTML="This folder is empty.<br>Tap + to write a note, or use the folder button.";e.hidden=false;}
  else e.hidden=true;
}
function paintEd(){
  $("sheet").dataset.c=cur.color||auto(cur.id);
  var mvf=cur.folder?folderById(cur.folder):null;$("mv").querySelector("span").textContent=mvf?mvf.name:"Home";$("mv").title=mvf?pathText(cur.folder):"Home";
  $("pin").className="btn"+(cur.pinned?" on":"");
  $("pin").querySelector("span").textContent=cur.pinned?"Pinned":"Pin";
  Array.prototype.forEach.call($("cols").children,function(d,i){d.className="dot"+(COLORS[i]===(cur.color||"")?" sel":"");});
}
function openEd(n){
  cur=n?{id:n.id,color:n.color,pinned:n.pinned,folder:folderOk(n.folder||"")?(n.folder||""):"",isNew:false}:{id:Date.now()+"-"+Math.floor(Math.random()*1e6),color:"",pinned:false,folder:curFolder,isNew:true};
  $("t").value=n?n.title:"";$("b").value=n?n.body:"";paintEd();$("ov").className="on";
  if(cur.isNew)$("b").focus();
}
function closeEd(keep){
  if(!cur)return;
  var t=$("t").value.trim(),b=$("b").value;
  var i=notes.findIndex(function(n){return n.id===cur.id;});
  if(keep&&(t||b.trim())){
    var changed=i<0||notes[i].title!==t||notes[i].body!==b||notes[i].color!==cur.color||notes[i].pinned!==cur.pinned||(notes[i].folder||"")!==(cur.folder||"");
    var movedTo=(i>-1&&(notes[i].folder||"")!==(cur.folder||""))?(cur.folder?(folderById(cur.folder)||{name:"Home"}).name:"Home"):null;
    var o={id:cur.id,title:t,body:b,color:cur.color,pinned:cur.pinned,folder:cur.folder||"",updated:changed?Date.now():notes[i].updated,created:(i>-1&&notes[i].created)?notes[i].created:Date.now()};
    if(i<0)notes.push(o);else notes[i]=o;
    if(movedTo)setTimeout(function(){toast("Moved to "+movedTo+".");},60);
  }else if(i>-1){notes.splice(i,1);}
  save();cur=null;$("ov").className="";render();
}

