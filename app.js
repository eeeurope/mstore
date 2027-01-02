'use strict';
(function(){
var view=document.getElementById('view'),nav=document.getElementById('nav'),lens=nav.querySelector('.lens'),links=[].slice.call(nav.querySelectorAll('a')),back=document.getElementById('back');
var DB=null,tab='all',query='',spots={},step=0,moved=false;
var ANDROID={8:'2.2',9:'2.3',14:'4.0',16:'4.1',19:'4.4',21:'5.0',22:'5.1',23:'6.0',24:'7.0',26:'8.0',28:'9',29:'10',30:'11',31:'12',33:'13',34:'14'};
var ARROW='<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

var calm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)');
/* A damped spring as a CSS easing. stiff: 200 soft, 900 sharp; ratio: 1 has no bounce */
var curves=!!(window.CSS&&CSS.supports&&CSS.supports('transition-timing-function','linear(0,1)'));
function spring(stiff,ratio){
  var w=Math.sqrt(stiff),time=Math.min(1,6.5/(ratio*w)),x=0,v=0,n=40,out=[0],d=time/n/12;
  for(var i=1;i<=n;i++){for(var k=0;k<12;k++){v+=(stiff*(1-x)-2*ratio*w*v)*d;x+=v*d}out.push(i===n?1:+x.toFixed(4))}
  return {duration:Math.round(time*1000),easing:curves?'linear('+out.join(',')+')':ratio<.8?'cubic-bezier(.34,1.56,.64,1)':'cubic-bezier(.2,.9,.25,1)'};
}
var FLY=spring(250,.94),LAND=spring(300,.94),FLOW=spring(320,.86),POP=spring(300,.6),CORNER=spring(420,.62),PRESS=spring(560,.55);
[['--spring','--time',CORNER],['--press-ease','--press-time',PRESS]].forEach(function(p){
  document.documentElement.style.setProperty(p[0],p[2].easing);document.documentElement.style.setProperty(p[1],p[2].duration+'ms');
});
function still(){return !document.body.animate||(calm&&calm.matches)}
function play(el,frames,how,more){
  var o={duration:how.duration,easing:how.easing,fill:'both'};for(var k in more) o[k]=more[k];
  var a=el.animate(frames,o);a.onfinish=function(){if(!o.keep)a.cancel()};return a;
}
function box4(el){return el.getBoundingClientRect()}
function seen(r){return r.width>0&&r.bottom>0&&r.top<innerHeight}
function pick(root,hash){ /* the row or card that leads to this address */
  return hash?[].filter.call(root.querySelectorAll('a.row,a.lead'),function(a){return a.getAttribute('href')===hash})[0]:null;
}
function icon(el){return el.querySelector(':scope>img,:scope>.ph')}
function faces(el){ /* where the pictures lie on a cover, from its own corner */
  var b=box4(el);
  return [].map.call(el.querySelectorAll('.face'),function(f){var r=box4(f);return [r.left+r.width/2-b.left,r.top+r.height/2-b.top]});
}
function around(el){return [].filter.call(el.parentNode.children,function(n){return n!==el})}
function inset(r,b,round){return 'inset(0px '+r+'px '+b+'px 0px round '+round+'px)'}

/* A card of a collection becomes the cover of its page, and back: same pictures, same plate, only the place changes */
function carry(el,from,was){
  var to=box4(el),now=faces(el);
  glass.hold=true;el.style.zIndex=1;
  play(el,[{transform:'translate('+(from.left-to.left)+'px,'+(from.top-to.top)+'px)',height:from.height+'px',width:from.width+'px'},{transform:'none',height:to.height+'px',width:to.width+'px'}],FLY).addEventListener('finish',function(){el.style.zIndex='';landed()});
  [].forEach.call(el.querySelectorAll('.face'),function(f,i){
    if(was[i]) play(f,[{translate:(was[i][0]-now[i][0])+'px '+(was[i][1]-now[i][1])+'px'},{translate:'0px 0px'}],FLY);
  });
  rise(around(el));
}
function rise(list){list.forEach(function(n,i){play(n,[{opacity:0,transform:'translateY(26px)'},{opacity:1,transform:'none'}],FLOW,{delay:70+Math.min(i,5)*35})})}
/* stage and picture sitting exactly on the row */
function seat(stage,pic,row,rowPic){
  var k=rowPic.width/pic.width;
  return {stage:{transform:'translate('+(row.left-stage.left)+'px,'+(row.top-stage.top)+'px)',clipPath:inset(stage.width-row.width,stage.height-row.height,26)},
    pic:{transform:'translate('+((rowPic.left+rowPic.width/2-row.left)-(pic.left+pic.width/2-stage.left))+'px,'+((rowPic.top+rowPic.height/2-row.top)-(pic.top+pic.height/2-stage.top))+'px) scale('+k+')'}};
}
/* A row opens: its picture grows into the page while the field around it unrolls */
function grow(stage,row,rowPic){
  var pic=icon(stage),s=seat(box4(stage),box4(pic),row,rowPic);
  stage.style.zIndex=1;
  play(stage,[s.stage,{transform:'none',clipPath:inset(0,0,36)}],FLY).addEventListener('finish',function(){stage.style.zIndex='';landed()});
  play(stage,[{opacity:0},{opacity:1}],{duration:90,easing:'linear'});
  play(pic,[s.pic,{transform:'none'}],FLY);
  [].forEach.call(stage.children,function(n){if(n!==pic&&!n.classList.contains('shape'))play(n,[{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],FLOW,{delay:110})});
  rise(around(stage));
}
/* ...and sits back down. hero holds the pose it was caught in, so going back halfway does not jump */
function land(hero,row,rowPic,ghost){
  var s=seat(hero.box,hero.picBox,row,rowPic),pic=icon(hero.el);
  hero.el.style.zIndex=1;
  play(hero.el,[hero.pose,s.stage],LAND,{keep:true}).addEventListener('finish',function(){ghost.remove();landed()});
  play(hero.el,[{opacity:1},{opacity:1,offset:.5},{opacity:0}],{duration:LAND.duration,easing:'linear'},{keep:true});
  play(pic,[hero.picPose,s.pic],LAND,{keep:true});
  [].forEach.call(hero.el.children,function(n){if(n!==pic&&!n.classList.contains('shape'))play(n,[{opacity:0}],{duration:130,easing:'ease-out'},{keep:true})});
  around(hero.el).forEach(function(n){play(n,[{opacity:0}],{duration:160,easing:'ease-out'},{keep:true})});
  view.style.transformOrigin='50% '+(window.scrollY+innerHeight/2)+'px';
  play(view,[{transform:'scale(.95)',opacity:.3},{transform:'none',opacity:1}],LAND);
}
function landed(){glass.hold=false;document.documentElement.classList.remove('fly');glass()}
/* Change the screen. If one side has a row or a card of the other, it flies; otherwise the screens slide */
function travel(draw,dir,far,hash,last){
  if(still()||!view.firstChild){swap(view,draw,dir,far);return}
  landed();
  var src=pick(view,hash),from=src&&box4(src),pic=src&&icon(src),picBox=pic&&box4(pic),was=src&&faces(src);
  if(src&&!seen(from)) src=null;
  var big=view.querySelector(':scope>.stage,:scope>.cover'),hero=null;
  if(big){
    var p=icon(big),cs=getComputedStyle(big),pose={transform:cs.transform,clipPath:cs.clipPath==='none'?inset(0,0,36):cs.clipPath},picPose=p&&{transform:getComputedStyle(p).transform};
    var coverBox=box4(big),coverFaces=faces(big);
    if(big.classList.contains('stage')&&p){
      var kids=[big,p];kids.forEach(function(n){n.getAnimations().forEach(function(a){a.cancel()})});
    }
    hero={el:big,pose:pose,picPose:picPose,box:box4(big),picBox:p&&box4(p),cover:coverBox,faces:coverFaces};
  }
  var ghost=lift(view);draw();
  var now=view.querySelector(':scope>.stage,:scope>.cover');
  if(src&&now&&(src.classList.contains('lead')?now.classList.contains('cover'):icon(now)&&picBox)){
    document.documentElement.classList.add('fly');ghost.classList.add('under');
    src.style.visibility=src.classList.contains('lead')?'hidden':'';
    play(ghost,[{transform:'none',opacity:1},{transform:'scale(.95)',opacity:0}],FLY,{keep:true}).addEventListener('finish',function(){ghost.remove()});
    if(src.classList.contains('lead')) carry(now,from,was); else grow(now,from,picBox);
    return;
  }
  var back=hero&&pick(view,last),to=back&&box4(back);
  if(back&&seen(to)){
    if(back.classList.contains('lead')&&hero.el.classList.contains('cover')&&innerWidth<640){
      document.documentElement.classList.add('fly');ghost.classList.add('under');hero.el.style.visibility='hidden';
      play(ghost,[{opacity:1},{opacity:0}],{duration:160,easing:'ease-out'},{keep:true}).addEventListener('finish',function(){ghost.remove()});
      carry(back,hero.cover,hero.faces);return;
    }
    if(back.classList.contains('row')&&hero.picBox){land(hero,to,box4(icon(back)),ghost);return}
  }
  slide(view,ghost,dir,far);
}

/* Replace what is inside box: the old content slides away and blurs out, the new one slides in out of a blur.
   dir: 1 from the right, -1 from the left, 0 from below. far: distance in px. */
function swap(box,draw,dir,far){
  if(still()){draw();return}
  var old=lift(box);draw();slide(box,old,dir,far);
}
/* takes what is inside box out into a layer that stays exactly where it was */
function lift(box){
  if(box.ghost) box.ghost.remove();
  box.getAnimations().forEach(function(a){a.cancel()});
  if(!box.firstChild) return null;
  var r=box.getBoundingClientRect(),stuck=box.querySelector('.seek'),was=stuck&&stuck.getBoundingClientRect().top;
  var ghost=document.createElement('div'),inner=document.createElement('div');
  ghost.className='ghost';ghost.setAttribute('aria-hidden','true');
  inner.style.cssText='position:absolute;left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px';
  while(box.firstChild) inner.appendChild(box.firstChild);
  [].forEach.call(inner.querySelectorAll('[id]'),function(n){n.removeAttribute('id')});
  ghost.appendChild(inner);document.body.appendChild(ghost);box.ghost=ghost;
  if(stuck) stuck.style.transform='translateY('+(was-stuck.getBoundingClientRect().top)+'px)';
  return ghost;
}
function slide(box,old,dir,far){
  var x=dir*far,y=dir?0:far;
  if(old) old.animate([{opacity:1,transform:'none',filter:'blur(0px)'},{opacity:0,transform:'translate('+(-x)+'px,'+(-y/2)+'px)',filter:'blur(14px)'}],
    {duration:300,easing:'cubic-bezier(.4,0,.6,1)',fill:'forwards'}).onfinish=function(){old.remove()};
  box.animate([{opacity:0,transform:'translate('+x+'px,'+y+'px)',filter:'blur(14px)'},{opacity:1,transform:'none',filter:'blur(0px)'}],
    {duration:480,delay:old?60:0,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'});
}
/* Filter a list in place: rows that stay travel to their new places, the rest melt away or come up */
function flow(box,list){
  var old=box.querySelector('.list');
  if(still()||!old||!list.length){swap(box,function(){box.innerHTML=list.length?rows(list):'<div class="empty">Nothing found</div>'},0,18);return}
  if(box.ghost) box.ghost.remove();
  [].forEach.call(old.querySelectorAll('.gone'),function(n){n.remove()});
  var base=old.offsetTop,have={},was={};
  [].forEach.call(old.children,function(n){var k=n.getAttribute('href');have[k]=n;was[k]=box4(n)});
  var next=document.createElement('div');next.innerHTML=rows(list);
  var want=[].map.call(next.firstChild.children,function(n){return have[n.getAttribute('href')]||n}),top=box4(box).top,left=box4(box).left;
  Object.keys(have).forEach(function(k){
    var n=have[k];if(want.indexOf(n)>=0) return;
    n.getAnimations().forEach(function(a){if(!a.transitionProperty)a.cancel()});
    n.classList.add('gone');n.style.cssText='left:'+(was[k].left-left)+'px;top:'+(was[k].top-top)+'px;width:'+was[k].width+'px';
    box.appendChild(n);
    play(n,[{opacity:1,transform:'none',filter:'blur(0px)'},{opacity:0,transform:'scale(.94)',filter:'blur(8px)'}],{duration:220,easing:'ease-out'},{keep:true}).addEventListener('finish',function(){n.remove()});
  });
  want.forEach(function(n,i){if(old.children[i]!==n) old.insertBefore(n,old.children[i]||null)});
  want.forEach(function(n){n.getAnimations().forEach(function(a){if(!a.transitionProperty)a.cancel()})});
  want.forEach(function(n){
    var w=was[n.getAttribute('href')],r=box4(n);
    if(!w) play(n,[{opacity:0,transform:'scale(.94)',filter:'blur(8px)'},{opacity:1,transform:'none',filter:'blur(0px)'}],FLOW,{delay:60});
    else if(Math.abs(w.top-r.top)>1) play(n,[{transform:'translateY('+(w.top-r.top)+'px)'},{transform:'none'}],FLOW);
  });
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

function status(a){var d=due(a);return a.apk?'APK':a.play?'Web':d?d.day+' '+d.month.slice(0,3):a.out?'Out':'Soon'}
function row(a){return '<a class="row" href="#/app/'+esc(a.id)+'">'+pic(a)+'<div><b>'+esc(a.title)+'</b><div class="sub">'+esc(ready(a)?a.short:a.category)+'</div><div class="sub by-line">'+esc(author(a.author).name)+'</div></div><span class="mono">'+esc(status(a))+'</span></a>'}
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
function notice(x){ /* a warning about a collection or an app; the texts are in catalog.json, notices */
  var n=x.notice&&DB.notices&&DB.notices[x.notice];
  return n?'<div class="alert" role="note"><i aria-hidden="true">!</i><div><b>'+esc(n.title)+'</b>'+n.text.map(function(t){return '<p>'+esc(t)+'</p>'}).join('')+'</div></div>':'';
}
function shelf(c){
  view.innerHTML='<div class="cover '+esc(c.id)+'">'+art(c)+plate(c)+'</div>'+notice(c)+'<p class="lede">'+esc(c.about)+'</p>'+rows(readyFirst(inside(c.id)));
}
function all(){
  var list=DB.apps.filter(function(a){return tab==='all'||a.kind===tab});
  view.innerHTML='<div class="top"><h1>All</h1></div><div class="group">'+[['all','All'],['app','Apps'],['game','Games']].map(function(t){return '<button data-tab="'+t[0]+'" aria-pressed="'+(tab===t[0])+'"'+(tab===t[0]?' class="on"':'')+'>'+t[1]+'</button>'}).join('')+'</div><div id="res">'+rows(readyFirst(list))+'</div>';
}
function retab(){
  var list=DB.apps.filter(function(a){return tab==='all'||a.kind===tab});
  [].forEach.call(view.querySelectorAll('[data-tab]'),function(b){var on=b.dataset.tab===tab;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  flow(document.getElementById('res'),readyFirst(list));
}
function donate(url){return url?'<a class="btn glass" data-glass="bar" href="'+esc(url)+'"'+outside(url)+'>Donate</a>':''}
function page(a){
  var au=author(a.author);
  var like=readyFirst(DB.apps.filter(function(b){return b!==a&&b.collection===a.collection}).sort(function(x,y){return (y.category===a.category)-(x.category===a.category)})).slice(0,4);
  var info=[['Author',au.name],['Version',a.version],['Updated',a.updated],['Size',a.size?size(a.size):''],['Requires',a.minSdk?'Android '+(ANDROID[a.minSdk]||'API '+a.minSdk)+'+':''],['Category',a.category],['Package',a.package]].map(function(r){return [r[0],r[1]||'—']});
  view.innerHTML='<div class="stage '+esc(a.collection)+'"><i class="shape"></i>'+pic(a)+'<h1>'+esc(a.title)+'</h1><a class="by" href="#/author/'+esc(au.id)+'">'+esc(au.name)+'</a><div class="acts">'+
  (a.play?'<a class="btn main" href="'+esc(a.play)+'" data-file>'+(a.kind==='game'?'Play':'Open')+' in browser</a>':'')+
  (a.apk?'<a class="btn '+(a.play?'glass" data-glass="bar':'main')+'" href="'+esc(a.apk)+'" download data-file>Download APK <span class="mono">'+size(a.size)+'</span></a>':'')+
  (ready(a)?'':'<div class="soon">'+(a.out?'Out now · download not added yet':due(a)?'Coming '+due(a).day+' '+due(a).month:'Coming soon')+'</div>')+donate(a.donate||au.donate)+'</div></div>'+notice(a)+
  (a.video||a.screens.length?'<h2>'+(a.video?'Video and screenshots':'Screenshots')+'</h2><div class="shots">'+(a.video?'<video src="'+esc(a.video)+'#t=0.001" controls playsinline preload="metadata" aria-label="Video of '+esc(a.title)+'"></video>':'')+a.screens.map(function(s){return '<img src="'+esc(s)+'" alt="Screenshot of '+esc(a.title)+'" loading="lazy">'}).join('')+'</div>':'')+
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
  if(box.key===undefined) draw(); else flow(box,readyFirst(list));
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
  var last=route.hash;route.hash=location.hash;
  route.at=at;
  travel(function(){
  if(p[0]==='app'&&(x=app(p[1]))) page(x);
  else if(p[0]==='author'&&(x=author(p[1]))) person(x);
  else if(p[0]==='c'&&(x=find(DB.collections,p[1]))) shelf(x);
  else if(p[0]==='all') all();
  else if(p[0]==='search') search(fresh);
  else {at=route.at=0;home()}
  window.scrollTo(0,fresh?0:spots[step]||0);
  glass();
  },dir,before?72:28,location.hash,last);
  if(!before&&at===0) deal();
  edge();
  document.title=x?(x.title||x.name)+' · mStore':'mStore';
  back.classList.toggle('off',at>=0);
  links.forEach(function(n,i){n.classList.toggle('on',i===at);if(i===at)n.setAttribute('aria-current','page');else n.removeAttribute('aria-current')});
  lens.classList.toggle('none',at<0);
  if(at>=0) place(at*94);
}
/* first visit: the pictures are dealt onto the cards */
function deal(){
  if(still()) return;
  [].forEach.call(view.querySelectorAll('.face'),function(f,i){play(f,[{scale:.4,opacity:0,translate:'0px 40px'},{scale:1,opacity:1,translate:'0px 0px'}],POP,{delay:120+i*45})});
}
/* at the very top there is nothing to hide, so the upper haze comes in with the scroll */
var haze=document.querySelector('.haze.up');
function edge(){haze.style.opacity=Math.max(0,Math.min(1,window.scrollY/18))}
window.addEventListener('scroll',function(){if(route.now)spots[route.now]=window.scrollY;edge()},{passive:true});

/* Press: squeezes towards the finger, a circle of light runs from it. A flick of the list is not a press */
var finger=null;
function press(f){
  var el=f.el,r=box4(el);f.on=true;
  if(still()){el.classList.add('down');return}
  if(!el.classList.contains('press')||Math.abs(r.width/el.offsetWidth-1)<.004) el.style.transformOrigin=(f.x-r.left)+'px '+(f.y-r.top)+'px';
  el.classList.add('press','down');el.classList.toggle('small',r.width<=200);
  var rip=document.createElement('span'),dot=document.createElement('i'),far=Math.hypot(r.width,r.height);
  rip.className='rip';dot.style.cssText='width:'+far*2+'px;height:'+far*2+'px;left:'+(f.x-r.left-far)+'px;top:'+(f.y-r.top-far)+'px';
  rip.appendChild(dot);el.appendChild(rip);
  dot.animate([{transform:'scale(.05)',opacity:.42},{transform:'scale(1)',opacity:0}],{duration:520,easing:'cubic-bezier(.3,0,.5,1)',fill:'forwards'}).onfinish=function(){rip.remove()};
}
function release(e){
  var f=finger;if(!f||(e&&e.pointerId!==f.id)) return;
  finger=null;clearTimeout(f.wait);
  if(!f.on){if(!e||e.type!=='pointerup') return;press(f);setTimeout(function(){f.el.classList.remove('down')},110);return}
  f.el.classList.remove('down');
}
document.addEventListener('pointerdown',function(e){
  var el=e.target.closest('.row,.lead,.btn,.round,.group button');if(!el||e.button) return;
  release();
  var f=finger={el:el,x:e.clientX,y:e.clientY,id:e.pointerId};
  if(e.pointerType==='touch') f.wait=setTimeout(function(){press(f)},60); else press(f);
});
document.addEventListener('pointerup',release);document.addEventListener('pointercancel',release);
document.addEventListener('dragstart',function(){release()});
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

document.addEventListener('click',function(e){
  var t=e.target.closest('[data-tab],[data-file]');if(!t)return;
  if(t.dataset.tab){var kinds=['all','app','game'],d=kinds.indexOf(t.dataset.tab)-kinds.indexOf(tab);if(d){tab=t.dataset.tab;retab()}}
  else if(window.PREVIEW){e.preventDefault();toast('Works on the published site, not in the preview')}
});
function start(d){DB=d;DB.site=DB.site||{};window.addEventListener('hashchange',route);route()}
if('scrollRestoration' in history) history.scrollRestoration='manual';
if(window.PREVIEW) start(window.PREVIEW);
else fetch('catalog.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(start).catch(function(e){console.error(e);view.innerHTML='<div class="empty">Could not load the catalog. Reload the page.</div>'});
})();
