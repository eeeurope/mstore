'use strict';
(function(){
var view=document.getElementById('view'),nav=document.getElementById('nav'),lens=nav.querySelector('.lens'),links=[].slice.call(nav.querySelectorAll('a')),back=document.getElementById('back');
var DB=null,tab='all',query='',spots={},step=0,moved=false;
var ANDROID={8:'2.2',9:'2.3',14:'4.0',16:'4.1',19:'4.4',21:'5.0',22:'5.1',23:'6.0',24:'7.0',26:'8.0',28:'9',29:'10',30:'11',31:'12',33:'13',34:'14'};
var ARROW='<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

var calm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)');
/* Replace what is inside box: the old content slides away and blurs out, the new one slides in out of a blur.
   dir: 1 from the right, -1 from the left, 0 from below. far: distance in px. */
function swap(box,draw,dir,far){
  if(!box.animate||(calm&&calm.matches)){draw();return}
  if(box.ghost) box.ghost.remove();
  box.getAnimations().forEach(function(a){a.cancel()});
  var old=null;
  if(box.firstChild){
    var r=box.getBoundingClientRect(),stuck=box.querySelector('.seek'),was=stuck&&stuck.getBoundingClientRect().top;
    var ghost=document.createElement('div'),inner=document.createElement('div');
    ghost.className='ghost';ghost.setAttribute('aria-hidden','true');
    inner.style.cssText='position:absolute;left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px';
    while(box.firstChild) inner.appendChild(box.firstChild);
    [].forEach.call(inner.querySelectorAll('[id]'),function(n){n.removeAttribute('id')});
    ghost.appendChild(inner);document.body.appendChild(ghost);box.ghost=ghost;
    if(stuck) stuck.style.transform='translateY('+(was-stuck.getBoundingClientRect().top)+'px)';
    old=ghost;
  }
  draw();
  var x=dir*far,y=dir?0:far;
  if(old) old.animate([{opacity:1,transform:'none',filter:'blur(0px)'},{opacity:0,transform:'translate('+(-x)+'px,'+(-y/2)+'px)',filter:'blur(14px)'}],
    {duration:300,easing:'cubic-bezier(.4,0,.6,1)',fill:'forwards'}).onfinish=function(){old.remove()};
  box.animate([{opacity:0,transform:'translate('+x+'px,'+y+'px)',filter:'blur(14px)'},{opacity:1,transform:'none',filter:'blur(0px)'}],
    {duration:480,delay:old?60:0,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'});
}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';'})}
function find(list,id){return list.filter(function(a){return a.id===id})[0]}
function app(id){return find(DB.apps,id)}
function author(id){return find(DB.authors,id)}
function inside(id){return DB.apps.filter(function(a){return a.collection===id})}
function ready(a){return !!(a.apk||a.play)}
function readyFirst(list){return list.filter(ready).concat(list.filter(function(a){return !ready(a)}).sort(function(x,y){return (y.out?1:0)-(x.out?1:0)||(x.release||'9').localeCompare(y.release||'9')}))}
function size(n){return n>=1048576?(n/1048576).toFixed(1)+' MB':Math.round(n/1024)+' KB'}
function count(n,w){return n+' '+w+(n===1?'':'s')}
function pic(a){return a.icon?'<img src="'+esc(a.icon)+'" alt="">':'<span class="ph of-'+esc(a.collection)+'">'+esc(a.title.charAt(0))+'</span>'}
var MONTHS='January February March April May June July August September October November December'.split(' ');
function due(a){ /* announced release day, while it is still ahead */
  if(ready(a)||!a.release) return null;
  var p=a.release.split('-'),d=new Date(+p[0],p[1]-1,+p[2]),now=new Date();
  return d>=new Date(now.getFullYear(),now.getMonth(),now.getDate())?{day:+p[2],month:MONTHS[p[1]-1]}:null;
}
function outside(url){return /^https?:/.test(url)?' target="_blank" rel="noopener"':''}
function toast(t){var e=document.getElementById('toast');e.textContent=t;glass();e.classList.remove('off');clearTimeout(toast.t);toast.t=setTimeout(function(){e.classList.add('off')},2600)}

function row(a){return '<a class="row" href="#/app/'+esc(a.id)+'">'+pic(a)+'<div><b>'+esc(a.title)+'</b><div class="sub">'+esc(ready(a)?a.short:author(a.author).name)+'</div></div><span class="mono">'+(ready(a)?esc(a.version):due(a)?due(a).day+' '+due(a).month.slice(0,3):a.out?'out':'soon')+'</span></a>'}
function rows(list){return '<div class="list">'+list.map(row).join('')+'</div>'}
function art(c){return '<i class="shape"></i>'+c.faces.map(app).filter(Boolean).slice(0,5).map(function(a,n){return '<span class="face f'+n+'">'+pic(a)+'</span>'}).join('')}
function plate(c,go){
  var n=inside(c.id).length;
  return '<div class="plate glass" data-glass="panel"><div><b>'+esc(c.title)+'</b><span class="mono">'+count(n,'project')+'</span></div>'+(go?'<span class="go">'+ARROW+'</span>':'')+'</div>';
}

function home(){
  view.innerHTML='<div class="top"><h1>mStore</h1></div><div class="leads">'+DB.collections.map(function(c){
    return '<a class="lead '+esc(c.id)+'" href="#/c/'+esc(c.id)+'">'+art(c)+plate(c,true)+'</a>'}).join('')+'</div>';
}
function shelf(c){
  view.innerHTML='<div class="cover '+esc(c.id)+'">'+art(c)+plate(c)+'</div><p class="lede">'+esc(c.about)+'</p>'+rows(readyFirst(inside(c.id)));
}
function all(){
  var list=DB.apps.filter(function(a){return tab==='all'||a.kind===tab});
  view.innerHTML='<div class="top"><h1>All</h1></div><div class="group">'+[['all','All'],['app','Apps'],['game','Games']].map(function(t){return '<button data-tab="'+t[0]+'" aria-pressed="'+(tab===t[0])+'"'+(tab===t[0]?' class="on"':'')+'>'+t[1]+'</button>'}).join('')+'</div><div id="res">'+rows(readyFirst(list))+'</div>';
}
function retab(dir){
  var list=DB.apps.filter(function(a){return tab==='all'||a.kind===tab});
  [].forEach.call(view.querySelectorAll('[data-tab]'),function(b){var on=b.dataset.tab===tab;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  var box=document.getElementById('res');
  swap(box,function(){box.innerHTML=rows(readyFirst(list))},dir,70);
}
function donate(url){return url?'<a class="btn glass" data-glass="bar" href="'+esc(url)+'"'+outside(url)+'>Donate</a>':''}
function page(a){
  var au=author(a.author);
  var like=readyFirst(DB.apps.filter(function(b){return b!==a&&b.collection===a.collection}).sort(function(x,y){return (y.category===a.category)-(x.category===a.category)})).slice(0,4);
  var info=[['Version',a.version],['Updated',a.updated],['Size',a.size?size(a.size):''],['Requires',a.minSdk?'Android '+(ANDROID[a.minSdk]||'API '+a.minSdk)+'+':''],['Category',a.category],['Package',a.package]].filter(function(r){return r[1]});
  view.innerHTML='<div class="stage '+esc(a.collection)+'"><i class="shape"></i>'+pic(a)+'<h1>'+esc(a.title)+'</h1><a class="by" href="#/author/'+esc(au.id)+'">'+esc(au.name)+'</a><div class="acts">'+
  (a.play?'<a class="btn main" href="'+esc(a.play)+'" data-file>Play in browser</a>':'')+
  (a.apk?'<a class="btn '+(a.play?'glass" data-glass="bar':'main')+'" href="'+esc(a.apk)+'" download data-file>Download APK <span class="mono">'+size(a.size)+'</span></a>':'')+
  (ready(a)?'':'<div class="soon">'+(a.out?'Out now · download not added yet':due(a)?'Coming '+due(a).day+' '+due(a).month:'Coming soon')+'</div>')+donate(a.donate||au.donate)+'</div></div>'+
  (a.screens.length?'<h2>Screenshots</h2><div class="shots">'+a.screens.map(function(s){return '<img src="'+esc(s)+'" alt="Screenshot of '+esc(a.title)+'" loading="lazy">'}).join('')+'</div>':'')+
  (a.description?'<h2>About</h2><p class="text">'+esc(a.description)+'</p>':'')+
  '<h2>Information</h2><dl>'+info.map(function(r){return '<div><dt>'+r[0]+'</dt><dd>'+esc(r[1])+'</dd></div>'}).join('')+(a.sha256?'<div><dt>SHA-256</dt><dd class="hash">'+esc(a.sha256)+'</dd></div>':'')+'</dl>'+
  (DB.site.giscus?'<h2>Comments</h2><div class="talk"></div>':'')+
  (like.length?'<h2>Similar</h2>'+rows(like):'');
  talk(a);
}
function talk(a){ /* GitHub Discussions through giscus.app; settings live in catalog.json, site.giscus */
  var g=DB.site.giscus,box=view.querySelector('.talk');
  if(!g||!box||window.PREVIEW) return;
  var s=document.createElement('script'),set={repo:g.repo,'repo-id':g.repoId,category:g.category,'category-id':g.categoryId,mapping:'specific',term:a.id,'reactions-enabled':'1','input-position':'top',theme:'transparent_dark',lang:'en'};
  for(var k in set) s.setAttribute('data-'+k,set[k]);
  s.src='https://giscus.app/client.js';s.async=true;s.crossOrigin='anonymous';box.appendChild(s);
}
function person(u){
  var list=DB.apps.filter(function(a){return a.author===u.id});
  view.innerHTML='<div class="stage '+esc(list.length?list[0].collection:'moon')+'"><i class="shape"></i>'+
  (u.avatar?'<img class="ava" src="'+esc(u.avatar)+'" alt="">':'<div class="ava">'+esc(u.name.charAt(0))+'</div>')+
  '<h1>'+esc(u.name)+'</h1><p>'+esc(u.about)+'</p><div class="acts">'+(u.github?'<a class="btn glass" data-glass="bar" href="'+esc(u.github)+'"'+outside(u.github)+'>GitHub</a>':'')+donate(u.donate)+'</div></div><h2>'+count(list.length,'project')+'</h2>'+rows(readyFirst(list));
}
function results(){
  var q=query.trim().toLowerCase();
  var list=DB.apps.filter(function(a){return !q||[a.title,a.short,a.category,a.kind,a.package,author(a.author).name,find(DB.collections,a.collection).title].join(' ').toLowerCase().indexOf(q)>=0});
  var box=document.getElementById('res'),key=list.map(function(a){return a.id}).join(' ');
  if(box.key===key) return;
  function draw(){box.innerHTML=list.length?rows(readyFirst(list)):'<div class="empty">Nothing found</div>'}
  if(box.key===undefined) draw(); else swap(box,draw,0,18);
  box.key=key;
}
function search(fresh){
  view.innerHTML='<div class="seek glass" data-glass="field"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6"/><path d="m15.500 15.500 4.500 4.500"/></svg><input id="q" type="search" placeholder="Apps, games, authors" aria-label="Search" autocomplete="off" enterkeyhint="search"></div><div id="res"></div>';
  var i=document.getElementById('q');i.value=query;i.oninput=function(){query=i.value;results()};
  i.onkeydown=function(e){if(e.key==='Enter')i.blur()};
  results();if(fresh)i.focus({preventScroll:true});
}

function route(){
  var fresh=!(history.state&&history.state.step),before=route.now,tabAt=route.at;
  if(fresh) try{history.replaceState({step:++step},'')}catch(e){}
  else step=history.state.step;
  route.now=step;
  var p=location.hash.replace(/^#\/?/,'').split('/'),x,at=p[0]==='all'?1:p[0]==='search'?2:(p[0]==='app'||p[0]==='author'||p[0]==='c')?-1:0;
  /* tabs move sideways by their order; going deeper comes from the right, going back from the left */
  var dir=!before?0:(at>=0&&tabAt>=0)?(at>=tabAt?1:-1):(!fresh&&step<before)?-1:1;
  route.at=at;
  swap(view,function(){
  if(p[0]==='app'&&(x=app(p[1]))) page(x);
  else if(p[0]==='author'&&(x=author(p[1]))) person(x);
  else if(p[0]==='c'&&(x=find(DB.collections,p[1]))) shelf(x);
  else if(p[0]==='all') all();
  else if(p[0]==='search') search(fresh);
  else {at=route.at=0;home()}
  window.scrollTo(0,fresh?0:spots[step]||0);
  glass();
  },dir,before?72:28);
  document.title=x?(x.title||x.name)+' · mStore':'mStore';
  back.classList.toggle('off',at>=0);
  links.forEach(function(n,i){n.classList.toggle('on',i===at);if(i===at)n.setAttribute('aria-current','page');else n.removeAttribute('aria-current')});
  lens.classList.toggle('none',at<0);
  if(at>=0) place(at*94);
}
window.addEventListener('scroll',function(){if(route.now)spots[route.now]=window.scrollY},{passive:true});
back.onclick=function(){if(step>1)history.back();else location.hash='#/'};

/* The selection in the bar lifts into a lens when it is held and dragged */
function place(x){lens.style.setProperty('--x',x+'px')}
var hold=null;
nav.addEventListener('pointerdown',function(e){hold={x:e.clientX,id:e.pointerId,on:false};moved=false});
nav.addEventListener('pointermove',function(e){
  if(!hold||e.pointerId!==hold.id) return;
  if(!hold.on){
    if(Math.abs(e.clientX-hold.x)<8) return;
    hold.on=moved=true;nav.classList.add('held');try{nav.setPointerCapture(e.pointerId)}catch(x){}
  }
  var b=nav.getBoundingClientRect(),x=Math.max(-2,Math.min(190,(e.clientX-b.left)*294/b.width-53));
  hold.at=Math.max(0,Math.min(2,Math.round(x/94)));
  lens.style.transitionDuration='.12s,.2s,.2s';place(x);
});
function drop(e){
  if(!hold) return;
  var h=hold;hold=null;if(!h.on) return;
  nav.classList.remove('held');lens.style.transitionDuration='';
  var on=links.findIndex(function(n){return n.classList.contains('on')});
  if(e.type==='pointerup'&&h.at!==on){place(h.at*94);location.hash=links[h.at].getAttribute('href')}
  else if(on>=0) place(on*94);
  setTimeout(function(){moved=false},50);
}
nav.addEventListener('pointerup',drop);nav.addEventListener('pointercancel',drop);
nav.addEventListener('dragstart',function(e){e.preventDefault()});
nav.addEventListener('click',function(e){if(moved){e.preventDefault();moved=false}},true);

document.addEventListener('touchstart',function(){},{passive:true});
document.addEventListener('click',function(e){
  var t=e.target.closest('[data-tab],[data-file]');if(!t)return;
  if(t.dataset.tab){var kinds=['all','app','game'],d=kinds.indexOf(t.dataset.tab)-kinds.indexOf(tab);if(d){tab=t.dataset.tab;retab(d>0?1:-1)}}
  else if(window.PREVIEW){e.preventDefault();toast('Works on the published site, not in the preview')}
});
function start(d){DB=d;DB.site=DB.site||{};window.addEventListener('hashchange',route);route()}
if('scrollRestoration' in history) history.scrollRestoration='manual';
if(window.PREVIEW) start(window.PREVIEW);
else fetch('catalog.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(start).catch(function(e){console.error(e);view.innerHTML='<div class="empty">Could not load the catalog. Reload the page.</div>'});
})();
