'use strict';
/* moonhub in the browser: the same screens as in the app */
(function(){
var under=document.getElementById('under'),barBox=document.getElementById('bar'),footBox=document.getElementById('foot'),hazeUp=document.querySelector('.haze.up'),hazeLow=document.querySelector('.haze.low');
var alone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
var ROOMS=['store','apps','account'],NAMES=['mStore','apps','account'],ICONS3=['shopping_bag','apps','person'];
var now=null,step=0,spots={},lastShop='';

/* ---- the look */
function look(){var o=store.json('moon.look')||{};return {style:o.style==='classic'?'classic':'plus',theme:o.theme||'system',glass:o.glass==null?1:o.glass,blur:o.blur==null?1:o.blur}}
function dress(){
  var o=look(),d=o.theme==='dark'||o.theme==='system'&&!matchMedia('(prefers-color-scheme: light)').matches,keep=['liquid','frost','opaque'].filter(function(c){return root.classList.contains(c)});
  root.className=[o.style,d?'dark':'light'].concat(keep).join(' ');root.dataset.g=o.glass;root.dataset.s=o.blur;
  document.querySelector('[name=theme-color]').content=d?'#000000':'#ffffff';
}
/* the lens arrives first, then the whole screen changes */
function restyle(key,v){var o=look();o[key]=v;o.t=Date.now();setTimeout(function(){store.put('moon.look',o);var y=under.firstElementChild&&under.firstElementChild.scrollTop;dress();show(0,y)},plus()?260:0)}
matchMedia('(prefers-color-scheme: light)').addEventListener('change',function(){if(look().theme==='system'){dress();show(0)}});
var STYLES=['classic','mOS+'],THEMES=['dark','light','system'],FORCE=['min','mid','max'];

/* ---- moving between screens */
function path(){return location.hash.replace(/^#\/?/,'').split('/')}
function go(to){location.hash='#/'+to}
function swapTo(to){history.replaceState(history.state,'','#/'+to);route()}
function back(){if(step>0&&history.state&&history.state.step)history.back();else swapTo('')}
function outside(url){if(!url)return;if(alone)location.href=url;else window.open(url,'_blank','noopener')}
addEventListener('hashchange',function(){while(layers.length)layers[layers.length-1].close();route()});
function route(){
  var fresh=!(history.state&&history.state.step!=null),was=step;
  if(fresh) history.replaceState({step:step=now?step+1:0},'');else step=history.state.step;
  var p=path(),from=now&&now.at,to=ROOMS.indexOf(p[0]),dir=!now?0:from>=0&&to>=0?(to>from?1:-1):step<was?-1:step>was?1:0;
  if(now&&now.page) spots[now.key]=now.page.scrollTop;
  show(dir,step<was?spots[location.hash]:0);
}
function show(dir,y){
  var p=path(),s=!store.get('moon.met')?first():p[0]==='store'?shop(p.slice(1).join('/')):p[0]==='apps'?apps():p[0]==='account'?person():p[0]==='settings'?settings():p[0]==='one'?one(decodeURIComponent(p[1]||'')):p[0]==='backup'?backup(p[1]):p[0]==='search'?search(p[1]):home();
  if(now&&now.gone) now.gone();
  s.key=location.hash;s.at=ROOMS.indexOf(p[0]);var same=now&&now.at>=0&&s.at>=0;now=s;
  document.title=s.title&&s.title!=='moonhub'?s.title+' · moonhub':'moonhub';
  swap(under,function(){under.innerHTML='';under.appendChild(s.page);if(y)s.page.scrollTop=y},dir||0,s.at>=0&&same?56:72);
  barBox.innerHTML='';put(barBox,s.bar||[]);footBox.innerHTML='';if(s.foot)put(footBox,s.foot);
  if(dir&&!same&&!calm.matches) [].forEach.call(barBox.children,function(n){n.animate([{opacity:0,transform:'translateX('+dir*18+'px)'},{opacity:1,transform:'none'}],{duration:320,easing:'cubic-bezier(.16,1,.3,1)'})});
  s.page.addEventListener('scroll',edge,{passive:true});edge();if(self.ResizeObserver)new ResizeObserver(edge).observe(s.body||s.page);
  if(self.glass) glass();if(s.shown) s.shown();
}
/* at the very top and bottom there is nothing to hide */
function edge(){var p=now&&now.page;if(!p)return;hazeUp.style.opacity=Math.max(0,Math.min(1,p.scrollTop/18))*(now.bar?1:0);hazeLow.style.opacity=Math.max(0,Math.min(1,(p.scrollHeight-p.clientHeight-p.scrollTop)/18))}
function page(cls){var p=el('<div class="page '+(cls||'')+'"><div class="body"></div></div>');return {page:p,body:p.firstChild}}
function plate(html,cls,click){var b=el('<'+(click?'button':'div')+' class="plate pane glass '+cls+(click?' squeeze':'')+'" data-glass="bar">'+html+'</'+(click?'button':'div')+'>');if(click)b.onclick=function(){click(b)};return b}
function backKey(){var b=plate(icon('back'),'ico',back);b.setAttribute('aria-label','back');return b}
/* in the three rooms the title is the way to the others */
function roomBar(i,right){
  return [plate('<span>'+NAMES[i]+'</span>'+icon('chevron_down'),'name',function(b){
    drop(b,NAMES.map(function(n,k){return [ICONS3[k],n,function(){if(k!==i)swapTo(ROOMS[k])},k===i]}).concat(['-',['settings','settings',function(){go('settings')}]]));
  }),el('<span class="room"></span>')].concat(right||[]);
}
function titled(t){return [backKey(),plate('<span>'+esc(t)+'</span>','name')]}
function keys(list){var k=el('<div class="keys pane glass" data-glass="bar"></div>');list.forEach(function(x){var b=el('<button class="squeeze" aria-label="'+x[1]+'">'+icon(x[0])+'<small>'+x[1]+'</small></button>');b.onclick=x[2];k.appendChild(b)});return k}

/* ---- account: what is known without the network lies in the browser */
var A={state:'ok',said:''};
function inside(){return !!C.acc()}
function known(){var o=store.json('moon.hub')||{},a=C.acc();return a&&o.id===a.id?o:{apps:[],devices:[],synced:0}}
function know(o){var k=known();for(var x in o)k[x]=o[x];k.id=C.acc().id;store.put('moon.hub',k)}
function state(s,t){A.state=s;A.said=t||'';if(now&&now.update)now.update()}
function words(e){
  var m=String(e&&e.message||e);if(e&&e.code===0) return 'no connection. try again in a moment';
  return /EMAIL_EXISTS/.test(m)?'this email already has an account. sign in instead':/INVALID_LOGIN|INVALID_PASSWORD|EMAIL_NOT_FOUND/.test(m)?'wrong email or password':/WEAK_PASSWORD/.test(m)?'the password needs at least 6 characters':/INVALID_EMAIL|MISSING_EMAIL/.test(m)?'check the email, something is off':/TOO_MANY/.test(m)?'too many tries. wait a few minutes':/USER_DISABLED/.test(m)?'this account is turned off':'didn\'t work: '+m.slice(0,80);
}
function stamped(s){return Date.parse(s)||0}
function sync(){
  if(!inside()||A.state==='busy') return Promise.resolve();
  state('busy');C.link('hub');
  return C.look('hub').then(function(f){
    var dev=C.map(f,'dev'),list=Object.keys(dev).map(function(id){var d=dev[id].mapValue&&dev[id].mapValue.fields||{};return {id:id,name:C.text(d,'n'),app:C.text(d,'a'),seen:C.whole(d,'t')}}),me=C.device();
    if(!list.some(function(d){return d.id===me})) list.push({id:me,name:C.where(),app:'hub',seen:Date.now()});
    list.sort(function(a,b){return a.id===me?-1:b.id===me?1:b.seen-a.seen});
    return C.list('games').then(function(docs){
      know({devices:list,synced:Date.now(),apps:docs.map(function(d){return {name:d.name.split('/').pop(),seen:stamped(d.updateTime),save:C.whole(d.fields,'z')===1}}).filter(function(x){return x.name!=='moon'}).sort(function(a,b){return b.seen-a.seen})});
      state('ok');
    });
  }).then(null,function(e){
    console.warn('hub',e);
    if(C.gone(e)||e.code===401){C.forget();state('wrong','sign in again')}
    else state(e.code===0?'away':'wrong',e.code===0?'':words(e));
  });
}
/* not more often than once a minute */
function fresh(){var m=C.me();if(inside()&&A.state!=='busy'&&(m.owes||m.owesA||Date.now()-known().synced>60000))sync()}
addEventListener('online',function(){if(A.state==='away')sync()});
addEventListener('storage',function(e){if(/^moon\.(acc|me|on)$/.test(e.key||''))if(now&&now.update)now.update()});

/* ---- main screen */
function home(){
  var s=page('bare mid'),hello=el('<h1></h1>');
  function greet(){hello.textContent=inside()?'welcome, '+C.name():'welcome'}
  var top=el('<div class="hello"></div>');top.appendChild(hello);top.appendChild(el('<p>this is moonhub, or mHub for short.<br>here you can:</p>'));s.body.appendChild(top);
  [['shopping_bag','browse mStore','','store'],['apps','manage and customize your moon apps','their data, look and behaviour','apps'],['person','manage your moon account','and the apps, games and devices connected to it','account']].forEach(function(w){
    var b=el('<button class="way pane squeeze">'+icon(w[0])+'<div><b>'+w[1]+'</b>'+(w[2]?'<p>'+w[2]+'</p>':'')+'</div>'+icon('fwd')+'</button>');b.onclick=function(){go(w[3])};s.body.appendChild(b);
  });
  greet();s.title='moonhub';s.update=greet;s.shown=fresh;return s;
}

/* ---- mStore: the site itself */
function shop(at){
  var s=page(),f=el('<iframe class="site" title="mStore"></iframe>'),w=el('<div class="wait">opening mStore…</div>');
  s.page=el('<div class="ghosted" style="pointer-events:auto"></div>');s.page.appendChild(w);s.page.appendChild(f);s.body=s.page;
  f.style.opacity=0;f.src='../'+(at?'#/'+at:lastShop||'#/');
  f.onload=function(){
    w.hidden=true;f.style.transition='opacity .25s';f.style.opacity=1;
    try{
      var d=f.contentDocument;
      f.contentWindow.addEventListener('hashchange',function(){lastShop=f.contentWindow.location.hash});
      d.addEventListener('click',function(e){
        var a=e.target.closest('a[href]');if(!a) return;var h=a.getAttribute('href');
        if(/^#/.test(h)||a.hasAttribute('download')) return;
        e.preventDefault();var u=new URL(h,d.baseURI).href;
        if(u===new URL('./',location.href).href){toast('you are already here');return}
        outside(u);
      },true);
    }catch(e){}
  };
  s.title='mStore';s.bar=roomBar(0);return s;
}

/* ---- apps in this browser */
function shade(i,n){return n<=1?1:1-i/(n-1)*.72}
function apps(){
  var s=page('footed');
  function draw(l){
    if(now!==s) return;s.body.innerHTML='';
    var here=l.filter(function(x){return x.size>0}).sort(function(a,b){return b.size-a.size}),rest=l.filter(function(x){return !x.size&&playOf(x.id)}),total=here.reduce(function(n,x){return n+x.size},0);
    var big=el('<div class="big"><b>'+size(total)+'</b><span class="cap">in '+many(here.length,'game')+' in this browser</span><div class="share">'+here.map(function(x,i){return '<i style="flex:'+x.size+';background:var(--fg);opacity:'+shade(i,here.length)+'"></i>'}).join('')+'</div></div>');
    if(navigator.storage&&navigator.storage.estimate) navigator.storage.estimate().then(function(e){if(e.quota)big.querySelector('.cap').textContent='in '+many(here.length,'game')+', '+size(e.quota-e.usage)+' free for this browser'}).catch(function(){});
    s.body.appendChild(big);
    if(here.length){s.body.appendChild(section('in this browser'));s.body.appendChild(group(here.map(function(x,i){return line(iconOf(x.id)||'apps',titleOf(x.id),[x.items.length?many(x.items.length,'picture'):'',size(x.size),ago(x.time)].filter(Boolean).join(' · '),'<i class="dot" style="background:var(--fg);opacity:'+shade(i,here.length)+'"></i>'+ARROW(),function(){go('one/'+x.id)})})))}
    else s.body.appendChild(empty('no games here yet','what you play in the browser shows up here','browse mStore',function(){swapTo('store')}));
    if(rest.length){s.body.appendChild(section('not opened here yet'));s.body.appendChild(group(rest.map(function(x){return line(iconOf(x.id)||'apps',titleOf(x.id),(find(x.id)||{}).short||'',ARROW(),function(){go('one/'+x.id)})})))}
    s.body.appendChild(section('on android'));s.body.appendChild(group([line('smartphone','apps for your phone','they live on the phone, hub for android manages them',ARROW(),function(){lastShop='#/c/moon';swapTo('store')})]));
  }
  s.shown=function(){library().then(function(l){draw(l);load().then(function(){draw(l)},function(){})})};
  s.title='apps';s.bar=roomBar(1);s.foot=keys([['search','search',function(){go('search')}],['archive','backup',function(){go('backup')}]]);return s;
}
function item(i,named){
  var r=line('image',i.title||'untitled',(named?titleOf(i.app)+' · ':'')+ago(i.time),'',function(){outside(playOf(i.app))}),w=WEB[i.app];
  if(w.db) picture(w.db,i.id).then(function(u){if(u){var m=el('<img alt="">');m.src=u;r.querySelector('.ic').replaceWith(m)}});
  return r;
}
function one(id){
  var s=page(),w=WEB[id];s.title=titleOf(id);s.bar=titled(s.title);
  if(!w){setTimeout(function(){swapTo('apps')},0);return s}
  function draw(x){
    if(now!==s) return;s.body.innerHTML='';var a=find(id)||{},cloud=known().apps.filter(function(c){return c.name===id})[0];
    s.body.appendChild(el('<div class="app"><img src="'+esc(iconOf(id))+'" alt=""><div><h1>'+esc(titleOf(id))+'</h1><span class="cap">'+(x.size?(a.version?'version '+esc(a.version):'in this browser'):'not opened here yet')+'</span></div></div>'));
    s.body.appendChild(put(el('<div class="keys2"></div>'),[button('open',true,function(){outside(playOf(id))})]));
    if(x.state){
      s.body.appendChild(section('inside'));
      s.body.appendChild(group([line('info',w.tell(x.state),x.time?'changed '+ago(x.time):'')].concat(x.items.slice(0,4).map(function(i){return item(i)}),x.items.length>4?[line('search','all '+x.items.length,'search by title',ARROW(),function(){go('search/'+id)})]:[])));
    }
    if(x.size||cloud){
      s.body.appendChild(section('data'));
      s.body.appendChild(group([x.size?line('archive','back up',size(x.size)+' in one zip',ARROW(),function(){go('backup/'+id)}):null,
        cloud&&inside()?line('cloud','copy in your account','saved '+ago(cloud.seen),ARROW(),function(r){drop(r,[['trash','delete it from the cloud',function(){dropApp(cloud)}]])}):inside()?line('cloud','not in your account yet','sign in with moon inside the game to keep it there'):line('cloud','not in an account','sign in, and the progress follows you',ARROW(),function(){go('account')})].filter(Boolean)));
    }
    s.body.appendChild(section('behaviour'));
    s.body.appendChild(group([a.id?line('shopping_bag','page in mStore','',ARROW(),function(){lastShop='#/app/'+a.id;go('store')}):null,
      x.size?line('trash','erase from this browser',cloud?'the copy in your account stays':'there is no other copy of it',ARROW(),function(){confirm2('erase '+titleOf(id),'the save of this game will be deleted from this browser.'+(cloud?' the copy in your account stays.':' there is no copy in your account, so it will be lost for good.'),'erase',function(){C.unlink(id);store.del('moon.s.'+id);store.del('moon.b.'+id);erase(id).then(function(){toast('erased');s.shown()})})}):null].filter(Boolean)));
  }
  s.shown=function(){library().then(function(l){var x=l.filter(function(q){return q.id===id})[0];draw(x);load().then(function(){draw(x)},function(){})})};
  s.update=function(){};return s;
}
function search(only){
  var s=page(),box=el('<div class="look"></div>'),q=field('a word from the title','search','autocomplete="off" enterkeyhint="search"'),out=el('<div></div>'),lib=null;
  box.appendChild(q);s.body.appendChild(box);s.body.appendChild(out);
  function find1(){
    if(!lib) return;var t=q.value.trim().toLowerCase(),r=[];out.innerHTML='';
    if(!t&&!only){out.appendChild(note('looks through your games and everything you made in them'));return}
    if(!only) Object.keys(WEB).forEach(function(id){var a=find(id);if(a&&(a.title+' '+a.short).toLowerCase().indexOf(t)>=0)r.push(line(iconOf(id),titleOf(id),a.short,ARROW(),function(){go('one/'+id)}))});
    lib.forEach(function(x){if(!only||x.id===only)x.items.forEach(function(i){if(r.length<60&&(!t||String(i.title).toLowerCase().indexOf(t)>=0))r.push(item(i,!only))})});
    out.appendChild(r.length?group(r):empty('nothing found'));
  }
  q.oninput=function(){clearTimeout(q.t);q.t=setTimeout(find1,180)};q.onkeydown=function(e){if(e.key==='Enter')q.blur()};
  s.shown=function(){library().then(function(l){lib=l;find1()});load().then(find1,function(){});if(!only)q.focus({preventScroll:true})};
  s.title=only?'search in '+titleOf(only):'search';s.bar=titled(s.title);return s;
}

/* ---- backup: one zip with the chosen games */
function save(blob,name){var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},60000)}
function backup(only){
  var s=page('footed'),pick=el('<input type="file" accept=".zip,application/zip" hidden>');
  function make(){
    library().then(function(l){
      l=l.filter(function(x){return x.size});if(!l.length){toast('nothing to back up yet');return}
      var n=l.map(function(x){return x.id});
      tick('create backup','',n,l.map(function(x){return size(x.size)}),only?[only]:n,'create',function(sel){
        var f={};Promise.all(sel.map(function(id){return take(id).then(function(o){f['browser/'+id+'.json']=JSON.stringify(o)})})).then(function(){return Zip.write(f)}).then(function(z){save(z,(sel.length===1?sel[0]:'moon')+'_'+stamp()+'.zip');toast('saved to your downloads')}).catch(function(e){console.error(e);toast('could not create the backup')});
      });
    });
  }
  function put1(list){return list.reduce(function(p,o){return p.then(function(){return give(o)})},Promise.resolve())}
  pick.onchange=function(){
    var f=pick.files[0];pick.value='';if(!f) return;
    Zip.read(f,function(n){return /^browser\/[a-z0-9-]+\.json$/.test(n)}).then(function(r){
      var all=Object.keys(r).map(function(n){return JSON.parse(new TextDecoder().decode(r[n]))}).filter(function(o){return WEB[o.app]&&o.keys});
      if(!all.length) throw 0;
      tick('restore','what the chosen games keep here will be replaced with this backup. what is there now is kept, so you can undo. close these games first.',all.map(function(o){return o.app}),all.map(function(o){return ago(o.saved)}),all.map(function(o){return o.app}),'restore',function(sel){
        Promise.all(sel.map(take)).then(function(was){
          was.forEach(function(o){delete o.pictures});
          if(!store.put('moon.before',was)){toast('no room to keep the previous data, nothing changed');return}
          return put1(all.filter(function(o){return sel.indexOf(o.app)>=0})).then(function(){toast('restored: '+sel.map(titleOf).join(', '));draw()});
        }).catch(function(e){console.error(e);toast('could not restore')});
      });
    }).catch(function(){confirm2('can\'t restore','this file is not a backup of hub in the browser. backups from the phone open in hub for android.','ok',function(){})});
  };
  function draw(){
    var w=store.json('moon.before');s.body.innerHTML='';s.body.appendChild(pick);
    if(w&&w.length) s.body.appendChild(group([line('undo','undo last restore','previous data of '+w.map(function(o){return titleOf(o.app)}).join(', ')+' is kept',ARROW(),function(r){drop(r,[['undo','put the previous data back',function(){confirm2('undo restore','what the games keep now will be replaced with what was there before the restore.','undo',function(){put1(w).then(function(){store.del('moon.before');toast('previous data is back');draw()})})}],['trash','delete the previous data',function(){store.del('moon.before');draw()}]])})]));
    s.body.appendChild(empty('your games in one file','one zip with everything from the chosen games, saved to your downloads','create',make));
  }
  draw();s.title='backup';s.bar=titled('backup');s.foot=keys([['folder_open','restore',function(){pick.click()}],['plus','create',make]]);
  s.shown=function(){load().catch(function(){});if(only)make()};return s;
}

/* ---- account */
function enter(done){
  var on=false,mail=field('email','email','name="email" autocomplete="email" autocapitalize="off" spellcheck="false"'),word=field('password','password','name="password" autocomplete="current-password"'),nick=field('nick, how to call you','text','name="nick" maxlength="24" autocomplete="nickname"'),says=el('<div class="says" role="alert" hidden></div>'),o;
  function say(t){says.textContent=t;says.hidden=!t}
  nick.hidden=true;
  var seg=segments(['sign in','new account'],0,function(i){
    on=i===1;nick.hidden=!on;lost.hidden=on;word.placeholder=on?'password, 6 characters or more':'password';word.autocomplete=on?'new-password':'current-password';say('');b.say(on?'create moon account':'sign in with moon');
  });
  var b=rise('sign in with moon',run),lost=el('<button class="ghost" type="button">forgot password</button>');
  function run(){
    var m=mail.value.trim(),p=word.value;if(!m){say('type your email');mail.focus();return}if(!p){say('type your password');word.focus();return}
    say('');b.busy(on?'creating…':'signing in…');
    C.enter(m,p,on,on?nick.value.trim():'').then(function(){C.link('hub');b.busy('');o.close();state('ok');done();sync()},function(e){b.busy('');say(words(e))});
  }
  lost.onclick=function(){var m=mail.value.trim();if(!m){say('type your email and tap again: a link for a new password will come there');mail.focus();return}C.forgot(m).then(function(){say('sent to '+m+'. check spam too')},function(e){say(words(e))})};
  var f=el('<form></form>');put(f,[seg,mail,word,nick,says,b,lost]);b.type='button';f.onsubmit=function(e){e.preventDefault();run()};
  [mail,word,nick].forEach(function(i){i.onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();run()}}});
  o=sheet('moon account',[f],'low');
}
function dropApp(x){
  var t=titleOf(x.name);
  confirm2(x.save?'delete the copy':'disconnect '+t,x.save?'the progress'+(x.name==='timeart'?' and pictures':'')+' of '+t+' will be deleted from the cloud. what is on your devices stays, and a device that is still signed in will upload it again. this can\'t be undone.':t+' will no longer know who you are. everything in it stays as it is.',x.save?'delete':'disconnect',function(){
    (x.name==='timeart'?C.list('pics').then(function(l){return l.reduce(function(p,d){return p.then(function(){return C.remove('pics/'+d.name.split('/').pop())})},Promise.resolve())}):Promise.resolve()).then(function(){return C.remove('games/'+x.name)}).then(function(){
      /* this browser should not send it right back */
      C.unlink(x.name);store.del('moon.s.'+x.name);store.del('moon.b.'+x.name);if(x.name==='timeart'){store.del('timeart.acc');store.del('timeart.up')}
      toast(x.save?'deleted from the cloud':'disconnected');return sync();
    }).then(function(){if(now.shown&&now.at<0)now.shown()},function(e){toast(words(e))});
  });
}
function square(file){
  return new Promise(function(ok,no){var i=new Image();i.onload=function(){var c=document.createElement('canvas'),d=Math.min(i.naturalWidth,i.naturalHeight);c.width=c.height=256;var g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,256,256);g.drawImage(i,(i.naturalWidth-d)/2,(i.naturalHeight-d)/2,d,d,0,0,256,256);URL.revokeObjectURL(i.src);ok(c.toDataURL('image/jpeg',.86))};i.onerror=no;i.src=URL.createObjectURL(file)});
}
function person(){
  var s=page(),drawn='',said,when,bar1;s.title='account';s.bar=roomBar(2,[helpKey()]);
  function facts(){var k=known(),m=C.me();return JSON.stringify([inside(),C.name(),inside()&&C.acc().mail,m.at,m.a?m.a.length:0,k.apps.map(function(x){return x.name+ago(x.seen)}),k.devices.map(function(x){return x.id+x.name+ago(x.seen)}),!!DB])}
  function status(){
    if(!bar1) return;var m=C.me(),owes=m.owes||m.owesA,t=ago(known().synced),x=A.state;
    bar1.classList.toggle('busy',x==='busy');
    said.textContent=x==='busy'?'syncing…':x==='away'?'no connection':x==='wrong'?'didn\'t sync':owes?'waiting to sync':'everything is synced';
    when.textContent=x==='wrong'?A.said:x==='away'&&owes?'your changes are kept and will go later':t?t+', tap to sync all':'tap to sync all';
  }
  s.update=function(){if(now!==s)return;if(facts()!==drawn)draw();else status()};
  function draw(){
    drawn=facts();s.body.innerHTML='';bar1=null;s.page.classList.toggle('mid',!inside());
    if(!inside()){
      var o=el('<div class="out">'+orb()+'<h1>moon account</h1><p>one account for every moon app and game. your progress follows you to any phone or computer.</p></div>');
      if(A.state==='wrong'&&A.said) o.appendChild(el('<div class="says">'+esc(A.said)+'</div>'));
      o.appendChild(rise('sign in with moon',function(){enter(s.update)}));s.body.appendChild(o);return;
    }
    var m=C.me(),k=known();
    var pick=el('<input type="file" accept="image/*" hidden>'),face=el('<button class="face squeeze" aria-label="change the picture">'+(m.a?'<img src="'+esc(m.a)+'" alt="">':moon(44))+'</button>'),name=el('<button class="nick" aria-label="change nick, '+esc(C.name())+'">'+esc(C.name())+icon('edit')+'</button>'),who=el('<div class="who"></div>'),t=el('<div></div>');
    pick.onchange=function(){if(pick.files[0])square(pick.files[0]).then(function(a){C.remember({a:a,at:Date.now(),owesA:1});s.update();sync()},function(){toast('could not read this picture')})};
    face.onclick=function(){drop(face,[['image','choose a picture',function(){pick.click()}],m.a?['moon','back to the moon',function(){C.remember({a:'',at:Date.now(),owesA:1});s.update();sync()}]:null])};
    name.onclick=function(){input('nick',C.name(),'how to call you','save',function(n){if(n){C.remember({n:n.slice(0,24),owes:1});s.update();sync()}})};
    put(t,[name,el('<span class="cap">'+esc(C.acc().mail)+'</span>')]);put(who,[face,t,pick]);s.body.appendChild(who);
    bar1=el('<button class="sync squeeze"><div><b></b><span class="cap"></span></div>'+icon('sync')+'</button>');said=bar1.querySelector('b');when=bar1.querySelector('.cap');bar1.onclick=function(){sync()};s.body.appendChild(bar1);status();

    s.body.appendChild(section('apps and games'));
    s.body.appendChild(group(k.apps.length?k.apps.map(function(x){return line(iconOf(x.name)||'apps',titleOf(x.name),(x.save?'saved ':'connected ')+ago(x.seen),'',function(r){
      var a=find(x.name),u=playOf(x.name);
      drop(r,[u?['open_in_new','open',function(){outside(u)}]:a?['shopping_bag','show in mStore',function(){lastShop='#/app/'+a.id;swapTo('store')}]:null,['trash',x.save?'delete its copy in the cloud':'disconnect',function(){dropApp(x)}]]);
    })}):[line('apps','nothing yet','sign in with moon in any app or game, and it shows up here')]));

    s.body.appendChild(section('devices'));
    s.body.appendChild(group(k.devices.length?k.devices.map(function(x){
      var here=x.id===C.device(),n=x.name.toLowerCase();
      return line(/^(pc|mac)/.test(n)?'monitor':/ipad|tab/.test(n)?'tablet':'smartphone',x.name,(x.app?titleOf(x.app)+' · ':'')+(here?'this device':ago(x.seen)),'',here?null:function(r){
        drop(r,[['trash','remove from the list',function(){C.patch('games/moon',{},['dev.'+x.id]).then(function(){toast('removed');return sync()},function(e){toast(words(e))})}],
          ['key','sign out everywhere',function(){confirm2('sign out everywhere','the way to do it is a new password: every device will have to sign in again. send a link for it to '+C.acc().mail+'?','send',function(){C.forgot(C.acc().mail).then(function(){toast('sent, check your mail')},function(e){toast(words(e))})})}]]);
      });
    }):[line('smartphone','this device','shows up after the first sync')]));

    s.body.appendChild(section('your data'));
    s.body.appendChild(group([line('file_export','export all data','account, progress and pictures, plus what the games keep in this browser',ARROW(),exportAll),
      line('logout','sign out','everything stays in this browser and in the cloud',ARROW(),function(){
        var m=C.me(),n=Object.keys(C.links()).filter(function(x){return x!=='hub'}).length+(store.get('timeart.acc')?1:0);
        confirm2('sign out','nothing is deleted: your progress waits in the cloud and on your devices.'+(m.owes||m.owesA?' the latest change of your nick or picture has not been sent yet and will be lost.':'')+(n?' games in this browser will sign out too.':''),'sign out',function(){C.forget();store.del('moon.hub');state('ok')});
      }),
      line('trash','delete account','with everything it keeps in the cloud',ARROW(),wipe)]));
  }
  s.shown=function(){load().then(s.update,function(){});fresh()};draw();return s;
}
function helpKey(){var a=el('<a class="plate pane glass ico ask squeeze" data-glass="bar" href="../moon/" target="_blank" rel="noopener" aria-label="what is moon account?" title="what is moon account?">?</a>');return a}
function wipe(){
  var f=field('password','password','autocomplete="current-password"');
  var o=sheet('delete account',[el('<p>your account, the progress of every game and all pictures will be deleted from the cloud for good. what is on your devices stays. type your password to confirm.</p>'),f,ends([button('cancel',false,function(){o.close()}),(function(){var b=button('delete',false,run);b.classList.add('bad');return b})()])]);
  function run(){
    var p=f.value;if(!p) return;o.close();toast('deleting…');
    var id=C.acc().id;
    C.auth('signInWithPassword',{email:C.acc().mail,password:p,returnSecureToken:true}).then(function(r){
      if(r.localId!==id) throw Error('INVALID_LOGIN');
      return ['pics','games'].reduce(function(q,part){return q.then(function(){return C.list(part)}).then(function(l){return l.reduce(function(w,d){return w.then(function(){return C.remove(part+'/'+d.name.split('/').pop())})},Promise.resolve())})},Promise.resolve()).then(function(){return C.auth('delete',{idToken:r.idToken})});
    }).then(function(){C.forget();store.del('moon.hub');state('ok');toast('the account is deleted')},function(e){toast(words(e))});
  }
}
function exportAll(){
  toast('exporting…');var f={},k=known();
  C.look('hub').then(function(m){
    f['account.json']=JSON.stringify({nick:C.name(),email:C.acc().mail,devices:k.devices.map(function(d){return {name:d.name,app:d.app,seen:d.seen}})},null,1);
    if(m.a&&m.a.bytesValue) f['avatar.jpg']=bytes(m.a.bytesValue);
    return Promise.all([C.list('games'),C.list('pics')]);
  }).then(function(l){
    return l[0].reduce(function(p,d){var id=d.name.split('/').pop();return id==='moon'?p:p.then(function(){return C.get('games/'+id)}).then(function(g){return C.unpack(g.fields)}).then(function(t){if(t!=null)f['games/'+id+'.json']=t})},Promise.resolve()).then(function(){
      return l[1].reduce(function(p,d){var id=d.name.split('/').pop();return p.then(function(){return C.get('pics/'+id)}).then(function(g){if(g.fields&&g.fields.j)f['pictures/'+id.replace(/[^\w-]/g,'_')+'.jpg']=bytes(g.fields.j.bytesValue)})},Promise.resolve());
    });
  }).then(library).then(function(l){return Promise.all(l.filter(function(x){return x.size}).map(function(x){return take(x.id).then(function(o){f['browser/'+x.id+'.json']=JSON.stringify(o)})}))}).then(function(){return Zip.write(f)}).then(function(z){save(z,'moon-account_'+stamp()+'.zip');toast('saved to your downloads')}).catch(function(e){console.error(e);toast('could not export. '+(e.code===0?'check the connection':words(e)))});
}
function bytes(t){return Uint8Array.from(atob(t),function(c){return c.charCodeAt(0)})}

/* ---- settings: only the look */
function settings(){
  var s=page(),o=look();s.title='settings';s.bar=titled('settings');
  s.body.appendChild(section('look of hub'));
  s.body.appendChild(group([choose('palette','style',STYLES,o.style==='plus'?1:0,function(i){restyle('style',i?'plus':'classic')}),choose('contrast','theme',THEMES,THEMES.indexOf(o.theme),function(i){restyle('theme',THEMES[i])})].concat(plus()?[choose('layers','glass',FORCE,o.glass,function(i){restyle('glass',i)}),choose('drop','blur',FORCE,o.blur,function(i){restyle('blur',i)})]:[])));
  return s;
}

/* ---- first run */
var asked=null;addEventListener('beforeinstallprompt',function(e){e.preventDefault();asked=e;if(now&&now.needs)now.needs()});
function sample(on){
  var q='<g fill="currentColor">';
  if(on){q+='<rect x="0" y="2" width="64" height="18" rx="9" opacity=".13"/><rect x="110" y="2" width="18" height="18" rx="9" opacity=".13"/>';[0,1,2].forEach(function(i){var y=30+i*25;q+='<rect x="0" y="'+y+'" width="128" height="22" rx="'+(i===1?11:6)+'" opacity="'+(i===1?1:.13)+'"/><g '+(i===1?'fill="var(--bg)" opacity=".8"':'opacity=".45"')+'><rect x="6" y="'+(y+5)+'" width="12" height="12" rx="4"/><rect x="25" y="'+(y+9)+'" width="'+[54,64,41][i]+'" height="4" rx="2"/></g>'});q+='<rect x="26" y="111" width="76" height="18" rx="9" opacity=".13"/>'}
  else{q+='<rect x="0" y="6" width="51" height="6" opacity=".45"/><rect x="116.500" y="3.500" width="11" height="11" fill="none" stroke="currentColor" opacity=".45"/><rect y="22" width="128" height="1" opacity=".13"/>';[0,1,2].forEach(function(i){var y=30+i*23;q+=(i===1?'<rect y="'+y+'" width="128" height="22"/>':'<rect y="'+(y+22)+'" width="128" height="1" opacity=".13"/>')+'<g '+(i===1?'fill="var(--bg)" stroke="var(--bg)" opacity=".8"':'stroke="currentColor" opacity=".45"')+'><rect x="6.500" y="'+(y+5.5)+'" width="11" height="11" fill="none"/><rect x="25" y="'+(y+9)+'" width="'+[54,64,41][i]+'" height="4" stroke="none"/></g>'});[0,1,2].forEach(function(i){q+='<rect x="'+(i*42.600+.5)+'" y="111.500" width="42.600" height="17" fill="none" stroke="currentColor" opacity=".2"/>'})}
  var b=el('<button class="sample squeeze'+(plus()===on?' on':'')+'" aria-pressed="'+(plus()===on)+'"><svg viewBox="0 0 128 132" preserveAspectRatio="xMidYMid meet">'+q+'</g></svg><span>'+(on?'mOS+':'classic')+'</span></button>');
  b.onclick=function(){if(plus()!==on)restyle('style',on?'plus':'classic')};return b;
}
/* a figure that slowly flows into the next one */
function mark(){
  var s=el('<svg class="mark" viewBox="-52 -52 104 104" aria-hidden="true"><path fill="currentColor"/><g style="color:var(--bg)"></g></svg>'),p=s.firstChild;
  s.lastChild.innerHTML='<path fill="currentColor" transform="scale(1.900) rotate(-34)" d="'+MOON+'"/>';
  if(!plus()){p.setAttribute('d','M-44-44H44V44H-44Z');return s}
  function pts(k){var r=[];for(var i=0;i<96;i++){var t=i*Math.PI/48-Math.PI/2,q=t+Math.PI/2,x,y;if(k===2){var c=Math.cos(t),n=Math.sin(t);x=Math.sign(c)*Math.pow(Math.abs(c),2/4.2);y=Math.sign(n)*Math.pow(Math.abs(n),2/4.2)}else{var w=k===0?.92+.08*Math.cos(t*12):k===1?.84+.16*Math.cos(q*8):k===3?.77+.23*Math.cos(q*4):.93+.07*Math.cos(q*5);x=Math.cos(t)*w;y=Math.sin(t)*w}r.push([x*44,y*44])}return r}
  var P=[0,1,2,3,4].map(pts),born=performance.now();
  (function turn(t){
    var beat=Math.max(0,t-born)/2600,i=Math.floor(beat),k=Math.max(0,(beat%1-.5)*2);k=k*k*(3-2*k);var a=P[i%5],b=P[(i+1)%5];
    p.setAttribute('d','M'+a.map(function(q,n){return (q[0]+(b[n][0]-q[0])*k).toFixed(2)+' '+(q[1]+(b[n][1]-q[1])*k).toFixed(2)}).join('L')+'Z');p.setAttribute('transform','rotate('+(i+k)*45+')');
    if(s.isConnected||t-born<1000) if(!calm.matches) requestAnimationFrame(turn);
  })(born);
  return s;
}
function first(){
  var s=page('bare'),o=look(),b=s.body,hi=el('<div class="hi"></div>');s.page.style.paddingBottom='120px';
  put(hi,[mark(),el('<h1>hi, this is moonhub</h1>'),el('<p>one place for all moon apps and games: the store, your data and your account.</p>')]);b.appendChild(hi);
  function head(t,c){b.appendChild(el('<div class="head"><b>'+t+'</b><span class="cap">'+c+'</span></div>'))}
  head('pick a look','you can change it any time in settings');
  b.appendChild(put(el('<div class="two"></div>'),[sample(false),sample(true)]));
  b.appendChild(put(el('<div class="pad"></div>'),[segments(THEMES,THEMES.indexOf(o.theme),function(i){restyle('theme',THEMES[i])})]));
  head('moon account','optional, everything works the same without it');
  var who=el('<div></div>');b.appendChild(who);
  function asked(r){var h=help();h.classList.add('near');r.appendChild(h);return r}
  s.update=function(){
    who.innerHTML='';
    if(inside()) who.appendChild(group([asked(line('moon','signed in as '+C.name(),C.acc().mail))]));
    else{var r=line('moon','not signed in','one account for all moon apps and games. your progress follows you');r.querySelector('div').appendChild(rise('sign in with moon',function(){enter(s.update)}));who.appendChild(group([asked(r)]))}
  };
  var good=el('<div></div>');b.appendChild(good);
  s.needs=function(){
    var rows=[],ios=/iPhone|iPad/.test(navigator.userAgent)||/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1;
    function draw(safe){
      good.innerHTML='';var l=rows.slice();
      if(navigator.storage&&navigator.storage.persist) l.push(line('download','keep saves safe','ask the browser not to clear what your games keep here',safe?icon('check','full'):ARROW(),safe?null:function(){navigator.storage.persist().then(function(y){toast(y?'done':'the browser decides it later, when you use hub more');s.needs()})}));
      if(!l.length) return;
      good.appendChild(el('<div class="head"><b>good to have</b><span class="cap">optional, everything works without it too</span></div>'));good.appendChild(group(l));
    }
    if(!alone&&asked) rows.push(line('home','put hub on the home screen','it opens like an app, without the address bar',ARROW(),function(){asked.prompt();asked.userChoice.then(function(){asked=null;s.needs()})}));
    else if(!alone&&ios) rows.push(line('home','put hub on the home screen','tap share in the browser, then “add to home screen”'));
    draw(false);if(navigator.storage&&navigator.storage.persisted) navigator.storage.persisted().then(draw);
  };
  s.foot=put(el('<div class="start"></div>'),[button('start',true,function(){store.set('moon.met',Date.now());show(1)})]);
  s.title='moonhub';s.update();s.shown=s.needs;return s;
}

if(C.acc()) C.link('hub');
dress();load().catch(function(){});route();
})();
