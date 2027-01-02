'use strict';
/* pieces of the interface, the same as in the apps: rows, buttons, menus, sheets */
var root=document.documentElement,C=self.Cloud0,store=C.store;
var calm=matchMedia('(prefers-reduced-motion: reduce)');
function plus(){return root.classList.contains('plus')}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';'})}
function el(html){var t=document.createElement('template');t.innerHTML=html.trim();return t.content.firstChild}
function put(to,list){(Array.isArray(list)?list:[list]).forEach(function(n){if(n)to.appendChild(typeof n==='string'?el(n):n)});return to}
function icon(name,cls){
  var d=ICONS[name]||['',''],soft=plus()&&d[0];
  if(!soft) return '<svg class="ic '+(cls||'')+'" viewBox="0 0 24 24" aria-hidden="true"><path d="'+d[1]+'"/></svg>';
  var shut=d[0].split(/(?=M)/).filter(function(p){return /Z$/.test(p)}).join('');
  return '<svg class="ic '+(cls||'')+'" viewBox="0 0 24 24" aria-hidden="true">'+(shut?'<path class="in" d="'+shut+'"/>':'')+'<path d="'+d[0]+'"/></svg>';
}
var MOON='M5.400 -8.417A10 10 0 1 0 5.400 8.417A8.570 8.570 0 1 1 5.400 -8.417Z';
function moon(size){return '<svg class="moon" width="'+size+'" height="'+size+'" viewBox="-10 -10 20 20" aria-hidden="true"><path transform="rotate(-34)" d="'+MOON+'"/></svg>'}
function orb(){
  var s='',L=[[78,24,15],[89,47,9],[12,16,1.8],[93,78,1.8],[7,70,1.500],[55,5,1.500]];
  L.forEach(function(q,i){var x=q[0]*3,y=q[1]*3,r=q[2]*1.05,k=r*.16;
    s+=q[2]<5?'<circle class="s" style="animation-delay:-'+i*1.3+'s" cx="'+x+'" cy="'+y+'" r="'+r+'"/>':'<path class="s" style="animation-delay:-'+i*1.3+'s" d="M'+x+' '+(y-r)+'Q'+(x+k)+' '+(y-k)+' '+(x+r)+' '+y+'Q'+(x+k)+' '+(y+k)+' '+x+' '+(y+r)+'Q'+(x-k)+' '+(y+k)+' '+(x-r)+' '+y+'Q'+(x-k)+' '+(y-k)+' '+x+' '+(y-r)+'Z"/>'});
  return '<svg class="orb" viewBox="0 0 300 300" fill="currentColor" aria-hidden="true"><path transform="translate(138 150) rotate(-34) scale(9.600)" d="'+MOON+'"/>'+s+'</svg>';
}

/* ---- words */
function size(b){return b<1024?b+' b':b<1048576?(b/1024).toFixed(1)+' kb':b<1073741824?(b/1048576).toFixed(1)+' mb':(b/1073741824).toFixed(2)+' gb'}
function two(n){return (n<10?'0':'')+n}
function ago(t){
  if(!t) return '';var s=(Date.now()-t)/1000;
  if(s<60) return 'just now';if(s<3600) return Math.floor(s/60)+' min ago';if(s<86400) return Math.floor(s/3600)+' h ago';
  if(s<604800) return Math.floor(s/86400)+(s<172800?' day ago':' days ago');
  var d=new Date(t);return two(d.getDate())+'.'+two(d.getMonth()+1)+'.'+two(d.getFullYear()%100);
}
function many(n,w){return n+' '+w+(n===1?'':'s')}
function stamp(){var d=new Date();return d.getFullYear()+'-'+two(d.getMonth()+1)+'-'+two(d.getDate())+'_'+two(d.getHours())+'-'+two(d.getMinutes())+'-'+two(d.getSeconds())}

/* ---- pieces */
function section(s){return el('<h2 class="sec">'+esc(s)+'</h2>')}
function note(s){return el('<div class="note cap">'+esc(s)+'</div>')}
function group(rows){return put(el('<div class="group"></div>'),rows)}
var ARROW=function(){return icon('fwd')};
/* lead: name of an icon, or a picture. tail: html on the right */
function line(lead,title,sub,tail,click){
  var pic=lead&&/[/:]/.test(lead)?'<img src="'+esc(lead)+'" alt="">':lead==='moon'?moon(24):lead?icon(lead):'';
  var r=el('<'+(click?'button':'div')+' class="row pane'+(click?' go squeeze':'')+'">'+pic+'<div><b>'+esc(title)+'</b>'+(sub?'<span class="cap">'+esc(sub)+'</span>':'')+'</div>'+(tail?'<span class="tail">'+tail+'</span>':'')+'</'+(click?'button':'div')+'>');
  if(click) r.onclick=function(){click(r)};return r;
}
function button(s,main,click){var b=el('<button class="btn pane squeeze'+(main?' on':'')+'">'+esc(s)+'</button>');b.onclick=click;return b}
function rise(s,click){
  var b=el('<button class="rise squeeze">'+moon(21)+'<span>'+esc(s)+'</span></button>'),now=s;
  b.onclick=function(){if(!b.classList.contains('busy'))click()};
  b.say=function(t){now=t;if(!b.classList.contains('busy'))b.lastElementChild.textContent=t};
  b.busy=function(t){b.classList.toggle('busy',!!t);b.lastElementChild.textContent=t||now};
  return b;
}
function segments(items,at,pick){
  var s=el('<div class="seg" role="group">'+items.map(function(t){return '<button type="button"><span>'+esc(t)+'</span></button>'}).join('')+'<i class="lens"></i></div>'),lens=s.lastChild,keys=s.querySelectorAll('button');
  function place(still){
    [].forEach.call(keys,function(k,i){k.classList.toggle('on',i===at);k.setAttribute('aria-pressed',i===at)});
    var k=keys[at];lens.hidden=!k;if(!k) return;
    if(still) lens.style.transition='none';
    lens.style.width=k.offsetWidth+'px';lens.style.transform='translateX('+k.offsetLeft+'px)';
    if(still){lens.offsetWidth;lens.style.transition=''}
  }
  [].forEach.call(keys,function(k,i){k.onclick=function(){if(i===at)return;at=i;place();pick(i)}});
  if(self.ResizeObserver) new ResizeObserver(function(){place(true)}).observe(s);else setTimeout(function(){place(true)},0);
  return s;
}
function choose(ic,title,items,at,pick){var r=line(ic,title);r.querySelector('div').appendChild(segments(items,at,pick));return r}
function field(hint,type,more){return el('<input class="field" type="'+(type||'text')+'" placeholder="'+esc(hint)+'" aria-label="'+esc(hint)+'" '+(more||'')+'>')}
function empty(title,sub,action,click){var b=el('<div class="void"><b>'+esc(title)+'</b>'+(sub?'<span class="cap">'+esc(sub)+'</span>':'')+'</div>');if(action)b.appendChild(button(action,plus(),click));return b}

/* ---- over the screen. Browser «back» closes what is open */
var layers=[];
function over(node,cls){
  var o=el('<div class="over"><div class="veil"></div></div>');node.classList.add('pane','glass');node.setAttribute('data-glass','panel');o.appendChild(node);
  document.getElementById('over').appendChild(o);
  var me={el:o,close:function(){
    if(me.gone) return;me.gone=true;layers=layers.filter(function(x){return x!==me});o.classList.remove('up');o.style.pointerEvents='none';setTimeout(function(){o.remove()},plus()?320:120);if(me.onclose)me.onclose();
  }};
  o.firstChild.onclick=function(){me.close()};layers.push(me);
  if(self.glass) glass(o);o.offsetWidth;requestAnimationFrame(function(){o.classList.add('up')});
  return me;
}
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&layers.length)layers[layers.length-1].close()});
/* items: [icon,title,run,on] or '-' or {head:text} */
function drop(from,items){
  var d=el('<div class="drop" role="menu"></div>'),o;
  items.filter(Boolean).forEach(function(x){
    if(x==='-'){d.appendChild(document.createElement('hr'));return}
    if(x.head){d.appendChild(el('<span class="cap">'+esc(x.head)+'</span>'));return}
    var b=el('<button role="menuitem" class="squeeze'+(x[3]?' on':'')+'">'+(x[0]==='moon'?moon(24):icon(x[0]))+esc(x[1])+'</button>');
    b.onclick=function(){o.close();if(x[2])x[2]()};d.appendChild(b);
  });
  o=over(d);
  var r=from.getBoundingClientRect(),w=d.offsetWidth,h=d.offsetHeight,box=document.body.getBoundingClientRect(),x=Math.min(Math.max(r.left,box.left+8),box.right-w-8),y=r.bottom+6,up=y+h>innerHeight-12;
  if(from.classList.contains('row')) x=Math.min(Math.max(finger.x-40,box.left+10),box.right-w-10),y=Math.min(finger.y+8,r.bottom+4),up=y+h>innerHeight-12;
  if(up) y=Math.max(12,Math.min(r.top,finger.y||r.top)-h-6);
  d.style.left=x+'px';d.style.top=y+'px';d.style.transformOrigin=(up?'20% 100%':'20% 0');
  return o;
}
function sheet(title,kids,how){
  var s=el('<div class="sheet'+(how==='low'?'':' mid')+'" role="dialog" aria-modal="true"></div>'),o;
  if(how==='low') s.appendChild(el('<div class="grip"></div>'));
  if(title&&how){var t=el('<div class="top"><h3>'+esc(title)+'</h3></div>');if(how==='low')t.appendChild(help());var x=el('<button aria-label="close">'+icon('close')+'</button>');x.onclick=function(){o.close()};t.appendChild(x);s.appendChild(t)}
  else if(title) s.appendChild(el('<h3>'+esc(title)+'</h3>'));
  put(s,kids);o=over(s);o.node=s;return o;
}
function ends(list){return put(el('<div class="ends"></div>'),list)}
function confirm2(title,text,ok,run){
  var o=sheet(title,[el('<p>'+esc(text)+'</p>'),ends([button('cancel',false,function(){o.close()}),button(ok,true,function(){o.close();run()})])]);return o;
}
function input(title,was,hint,ok,run){
  var f=field(hint);f.value=was;f.maxLength=24;
  function go(){o.close();run(f.value.trim())}
  f.onkeydown=function(e){if(e.key==='Enter')go()};
  var o=sheet(title,[f,ends([button('cancel',false,function(){o.close()}),button(ok,true,go)])]);f.focus({preventScroll:true});f.select();
}
/* choose some from a list */
function tick(title,text,names,metas,on,ok,run){
  var set={};on.forEach(function(n){set[n]=1});
  var rows=names.map(function(n,i){var b=el('<button class="pick'+(set[n]?' on':'')+'" role="checkbox" aria-checked="'+!!set[n]+'"><i>'+icon('check')+'</i>'+esc(titleOf(n))+' <span>'+esc(metas[i])+'</span></button>');b.onclick=function(){set[n]=!set[n];b.classList.toggle('on',set[n]);b.setAttribute('aria-checked',!!set[n])};return b});
  var o=sheet(title,[text?el('<p>'+esc(text)+'</p>'):null].concat(rows,[ends([button('cancel',false,function(){o.close()}),button(ok,true,function(){var l=names.filter(function(n){return set[n]});if(!l.length){toast('choose at least one');return}o.close();run(l)})])]),'x');
}
function toast(s){var t=document.getElementById('toast');t.textContent=s;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(function(){t.classList.remove('on')},2600)}
/* «?»: what a moon account is. Every app that works with the account leads there */
function help(){var a=el('<a class="ask" href="../moon/" target="_blank" rel="noopener" aria-label="what is moon account?" title="what is moon account?" style="width:44px;height:44px;display:flex;align-items:center;justify-content:center">?</a>');return a}

/* ---- a press squeezes towards the finger and lights up in a circle from it */
var finger={x:0,y:0};
document.addEventListener('pointerdown',function(e){
  finger={x:e.clientX,y:e.clientY};
  var n=e.target.closest('.squeeze');if(!n||e.button||!plus()) return;
  var wait=e.pointerType==='touch'?60:0,t=setTimeout(press,wait);
  function press(){
    t=0;if(calm.matches) return;
    var r=n.getBoundingClientRect(),far=Math.hypot(r.width,r.height);
    n.style.transformOrigin=(e.clientX-r.left)+'px '+(e.clientY-r.top)+'px';n.classList.toggle('small',r.width<=200);n.classList.add('down');
    var rip=el('<span class="rip"><i style="width:'+far*2+'px;height:'+far*2+'px;left:'+(e.clientX-r.left-far)+'px;top:'+(e.clientY-r.top-far)+'px"></i></span>');
    n.appendChild(rip);rip.firstChild.animate([{transform:'scale(.05)',opacity:1},{transform:'scale(1)',opacity:0}],{duration:520,easing:'cubic-bezier(.3,0,.5,1)',fill:'forwards'}).onfinish=function(){rip.remove()};
  }
  function up(u){removeEventListener('pointerup',up);removeEventListener('pointercancel',up);if(t){clearTimeout(t);if(u.type==='pointerup'){press();setTimeout(function(){n.classList.remove('down')},110)}return}n.classList.remove('down')}
  addEventListener('pointerup',up);addEventListener('pointercancel',up);
});

/* ---- change what is in a box: the old slides away and blurs, the new one arrives. dir: 1 from the right, -1 from the left, 0 in place */
function swap(box,draw,dir,far){
  if(calm.matches||!box.firstElementChild||!box.animate){draw();return}
  var old=el('<div class="ghosted" aria-hidden="true"></div>'),y=[].map.call(box.children,function(n){return n.scrollTop});
  box.parentNode.insertBefore(old,box);while(box.firstChild)old.appendChild(box.firstChild);
  [].forEach.call(old.children,function(n,i){n.scrollTop=y[i]});
  draw();var x=dir*(far||56),soft=plus()?'blur(12px)':'none',none=plus()?'blur(0px)':'none',k=plus()?1:.5;
  old.animate([{opacity:1,transform:'none',filter:none},{opacity:0,transform:'translateX('+-x+'px)',filter:soft}],{duration:260*k,easing:'cubic-bezier(.4,0,.6,1)',fill:'forwards'}).onfinish=function(){old.remove()};
  box.animate([{opacity:0,transform:'translateX('+x+'px)',filter:soft},{opacity:1,transform:'none',filter:none}],{duration:440*k,delay:50*k,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'});
}
