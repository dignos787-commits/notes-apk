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
function section(label,arr,root){
  if(!arr.length)return;
  if(label){var h=document.createElement("h2");h.textContent=label;root.appendChild(h);}
  var g=document.createElement("div");g.className="grid ngrid";
  arr.forEach(function(n){g.appendChild(card(n));});root.appendChild(g);
}
function chrome(){
  var isT=showTrash,fo=folderById(curFolder),inF=!isT&&!!fo;
  document.querySelector("h1").textContent=isT?"Trash":(inF?fo.name:"My Notes");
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
function render(){
  if(curFolder&&!folderById(curFolder)){curFolder="";stack=[""];}
  var q=$("q").value.trim().toLowerCase(),root=$("list");root.textContent="";
  chrome();
  if(showTrash){
    var g=document.createElement("div");g.className="grid";
    trash.forEach(function(n){g.appendChild(trashCard(n));});
    if(trash.length)root.appendChild(g);
    var et=$("empty");
    if(!trash.length){et.textContent="Trash is empty.";et.hidden=false;}else et.hidden=true;
    return;
  }
  var base=q?notes:inNotes(curFolder);
  var f=base.filter(function(n){return !q||(n.title+" "+n.body).toLowerCase().indexOf(q)>-1;});
  f.sort(function(a,b){return b.updated-a.updated;});
  var fl=q?folders.filter(function(x){return x.name.toLowerCase().indexOf(q)>-1;}).sort(byName):kids(curFolder);
  if(fl.length){
    var hr=document.createElement("div");hr.className="sect";
    var h=document.createElement("h2");h.textContent="Folders";
    var mg=document.createElement("button");mg.className="sectlink";mg.textContent="Manage";mg.onclick=openFDash;
    hr.appendChild(h);hr.appendChild(mg);root.appendChild(hr);
    var fg=document.createElement("div");fg.className="fgrid";
    fl.forEach(function(x){fg.appendChild(folderCard(x,!!q));});root.appendChild(fg);
  }
  var pins=f.filter(function(n){return n.pinned;}),oth=f.filter(function(n){return !n.pinned;});
  section(pins.length?"Pinned":"",pins,root);
  section((pins.length&&oth.length)?"Others":((fl.length&&oth.length)?"Notes":""),oth,root);
  var e=$("empty");
  if(q&&!f.length&&!fl.length){e.textContent="No matching notes or folders.";e.hidden=false;}
  else if(!q&&!notes.length&&!folders.length){e.innerHTML="No notes yet.<br>Tap + to write one.";e.hidden=false;}
  else if(!q&&!f.length&&!fl.length){e.innerHTML="This folder is empty.<br>Tap + to write a note, or use the folder button.";e.hidden=false;}
  else e.hidden=true;
}
function paintEd(){
  $("sheet").dataset.c=cur.color||auto(cur.id);
  var mvf=cur.folder?folderById(cur.folder):null;$("mv").querySelector("span").textContent=mvf?mvf.name:"My Notes";$("mv").title=mvf?pathText(cur.folder):"My Notes";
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
    var movedTo=(i>-1&&(notes[i].folder||"")!==(cur.folder||""))?(cur.folder?(folderById(cur.folder)||{name:"My Notes"}).name:"My Notes"):null;
    var o={id:cur.id,title:t,body:b,color:cur.color,pinned:cur.pinned,folder:cur.folder||"",updated:changed?Date.now():notes[i].updated};
    if(i<0)notes.push(o);else notes[i]=o;
    if(movedTo)setTimeout(function(){toast("Moved to "+movedTo+".");},60);
  }else if(i>-1){notes.splice(i,1);}
  save();cur=null;$("ov").className="";render();
}
