'use strict';
/* moon account inside a web game: the save goes up and comes down by itself, and a panel with the sign-in opens over the game.
   Load cloud.js first, then this file, then call Moon.start({
     id      name of the save in the account, the same as in the catalog of mStore
     title   how the game is called
     key     key of the save in localStorage
     lang    () => 'ru' | 'uk' | 'en'
     flush   () => {}            write the current state to localStorage right now
     load    state => {}         put a state from the cloud into the running game, null is a fresh start
     busy    () => bool          not now: a match is on. The state waits
     blank   state => bool       nothing worth keeping yet
     sign    state => any        what counts as a change, when a save also holds clocks and other noise
     merge   (base,here,there)   joins two saves. Without it the person is asked which one to keep
     tell    state => string     a few words about a save for that question
     back    () => bool          the back button did something inside the game
   }) */
(function(){
var C=self.Cloud0,store=C.store,HERE=document.currentScript.src.replace(/moon\/moon\.js.*$/,''),SITE=self.MOON_SITE||HERE; /* inside an APK the files are local and the pages are on the site */
var T={
ru:{lead:'один аккаунт на все игры и приложения moon. прогресс идёт следом на любой телефон и компьютер.',in:'вход',fresh:'новый аккаунт',mail:'почта',word:'пароль',word6:'пароль, от 6 символов',nick:'ник, как тебя называть',go:'sign in with moon',make:'создать аккаунт moon',as:'продолжить как ',other:'другой аккаунт',forgot:'забыл пароль',going:'входим…',making:'создаём…',
ok:'всё сохранено',busy:'синхронизация…',away:'нет связи',wrong:'не получилось',later:'новое сохранение ждёт',laterSub:'загрузится, когда закончится бой',now:'нажми, чтобы синхронизировать',keep:'прогресс цел, отправится позже',hub:'управлять аккаунтом',hubSub:'ник, устройства и данные, в hub',out:'выйти в этой игре',outSub:'прогресс останется здесь и в облаке',what:'что такое учётная запись moon?',close:'закрыть',
two:'какой прогресс оставить?',twoSub:'на этом устройстве и в облаке разные сохранения. второе заменится.',here:'на этом устройстве',there:'в облаке',empty:'пусто',got:'прогресс из аккаунта загружен',outed:'вышли. прогресс остался здесь',needMail:'впиши почту',needWord:'впиши пароль',needFor:'впиши почту и нажми ещё раз: туда придёт ссылка для нового пароля',sent:'отправили на ',spam:'. проверь и спам',again:'войди заново',
e0:'нет связи. попробуй ещё раз',exists:'на эту почту уже есть аккаунт. выбери «вход»',bad:'почта или пароль не подходят',weak:'пароль короткий: нужно хотя бы 6 символов',badMail:'проверь почту, что-то не так',many:'слишком много попыток. подожди пару минут',old:'этот браузер слишком старый для синхронизации. обнови его',odd:'не вышло: ',just:'только что',m:' мин назад',h:' ч назад',d:' дн назад'},
uk:{lead:'один акаунт на всі ігри та застосунки moon. прогрес іде слідом на будь-який телефон і комп’ютер.',in:'вхід',fresh:'новий акаунт',mail:'пошта',word:'пароль',word6:'пароль, від 6 символів',nick:'нік, як тебе називати',go:'sign in with moon',make:'створити акаунт moon',as:'продовжити як ',other:'інший акаунт',forgot:'забув пароль',going:'входимо…',making:'створюємо…',
ok:'усе збережено',busy:'синхронізація…',away:'немає зв’язку',wrong:'не вийшло',later:'нове збереження чекає',laterSub:'завантажиться, коли звільнишся',now:'натисни, щоб синхронізувати',keep:'прогрес цілий, відправиться пізніше',hub:'керувати акаунтом',hubSub:'нік, пристрої та дані, у hub',out:'вийти в цій грі',outSub:'прогрес лишиться тут і в хмарі',what:'що таке обліківка moon?',close:'закрити',
two:'який прогрес лишити?',twoSub:'на цьому пристрої та в хмарі різні збереження. друге заміниться.',here:'на цьому пристрої',there:'у хмарі',empty:'порожньо',got:'прогрес з акаунта завантажено',outed:'вихід виконано. прогрес лишився тут',needMail:'впиши пошту',needWord:'впиши пароль',needFor:'впиши пошту й натисни ще раз: туди прийде посилання для нового пароля',sent:'відправили на ',spam:'. перевір і спам',again:'увійди ще раз',
e0:'немає зв’язку. спробуй ще раз',exists:'на цю пошту вже є акаунт. обери «вхід»',bad:'пошта або пароль не підходять',weak:'пароль закороткий: треба щонайменше 6 символів',badMail:'перевір пошту, щось не так',many:'забагато спроб. зачекай кілька хвилин',old:'цей браузер застарий для синхронізації. онови його',odd:'не вийшло: ',just:'щойно',m:' хв тому',h:' год тому',d:' дн тому'},
en:{lead:'one account for every moon app and game. your progress follows you to any phone or computer.',in:'sign in',fresh:'new account',mail:'email',word:'password',word6:'password, 6 characters or more',nick:'nick, how to call you',go:'sign in with moon',make:'create moon account',as:'continue as ',other:'another account',forgot:'forgot password',going:'signing in…',making:'creating…',
ok:'everything is saved',busy:'syncing…',away:'no connection',wrong:'didn\'t sync',later:'a newer save is waiting',laterSub:'it loads when you finish',now:'tap to sync',keep:'your progress is safe and will go later',hub:'manage the account',hubSub:'nick, devices and data, in hub',out:'sign out in this game',outSub:'progress stays here and in the cloud',what:'what is moon account?',close:'close',
two:'which progress to keep?',twoSub:'this device and the cloud have different saves. the other one will be replaced.',here:'on this device',there:'in the cloud',empty:'empty',got:'progress from your account is here',outed:'signed out. progress stays here',needMail:'type your email',needWord:'type your password',needFor:'type your email and tap again: a link for a new password will come there',sent:'sent to ',spam:'. check spam too',again:'sign in again',
e0:'no connection. try again in a moment',exists:'this email already has an account. choose “sign in”',bad:'wrong email or password',weak:'the password needs at least 6 characters',badMail:'check the email, something is off',many:'too many tries. wait a few minutes',old:'this browser is too old to sync. update it',odd:'didn\'t work: ',just:'just now',m:' min ago',h:' h ago',d:' d ago'}};
var cfg=null,state='ok',said='',busy=false,dirty=false,timer=0,last=0,waiting=false,again=false,asked=null,host=null,root=null;
function lang(){var l='';try{l=cfg.lang&&cfg.lang()}catch(e){}return T[l]?l:'en'}
function t(k){return T[lang()][k]}
function words(e){
  var m=String(e&&e.message||e);
  return e&&e.code===0?t('e0'):/EMAIL_EXISTS/.test(m)?t('exists'):/INVALID_LOGIN|INVALID_PASSWORD|EMAIL_NOT_FOUND/.test(m)?t('bad'):/WEAK_PASSWORD/.test(m)?t('weak'):/INVALID_EMAIL|MISSING_EMAIL/.test(m)?t('badMail'):/TOO_MANY/.test(m)?t('many'):/OLD_BROWSER/.test(m)?t('old'):t('odd')+m.slice(0,80);
}
function ago(ms){if(!ms)return'';var s=(Date.now()-ms)/1000;return s<60?t('just'):s<3600?Math.floor(s/60)+t('m'):s<86400?Math.floor(s/3600)+t('h'):Math.floor(s/86400)+t('d')}

/* ---- the save */
var raw=Storage.prototype.setItem,cut=Storage.prototype.removeItem;
function read(){try{return JSON.parse(localStorage.getItem(cfg.key))}catch(e){return null}}
function write(s){try{s==null?cut.call(localStorage,cfg.key):raw.call(localStorage,cfg.key,JSON.stringify(s))}catch(e){}}
/* the same value whatever the order of keys */
function canon(v){return JSON.stringify(v,function(k,x){if(!x||typeof x!=='object'||Array.isArray(x))return x;var o={};Object.keys(x).sort().forEach(function(n){o[n]=x[n]});return o})}
function sign(s){return s==null?'':canon(cfg.sign?cfg.sign(s):s)}
function same(a,b){return sign(a)===sign(b)}
function blank(s){return s==null||!!(cfg.blank&&cfg.blank(s))}
function mark(){return store.json('moon.s.'+cfg.id)||{}}
function keep(o){var m=mark();for(var k in o)m[k]=o[k];store.put('moon.s.'+cfg.id,m)}
function base(){var m=mark(),a=C.acc();return a&&m.u===a.id?store.json('moon.b.'+cfg.id):undefined}
function on(){return C.linked(cfg.id)}
function status(s,what){state=s;said=what||'';draw();self.dispatchEvent(new Event('moon'))}

var wrote=0;
function touch(){
  var n=Date.now();if(n-wrote>5000){wrote=n;store.set('moon.t.'+cfg.id,n)}
  if(!on()) return;
  dirty=true;if(timer) return;
  timer=setTimeout(function(){timer=0;if(dirty)sync()},Math.max(12000,last+40000-Date.now()));
}
/* the game saves as it always did, this only notices it */
Storage.prototype.setItem=function(k){raw.apply(this,arguments);if(cfg&&k===cfg.key&&this===localStorage)touch()};
Storage.prototype.removeItem=function(k){cut.apply(this,arguments);if(cfg&&k===cfg.key&&this===localStorage)touch()};

function pull(){
  return C.get('games/'+cfg.id).then(null,C.missing).then(function(d){
    if(!d||!d.fields||!d.fields.d) return {at:d&&d.updateTime||'',none:true};
    return C.unpack(d.fields).then(function(s){return {at:d.updateTime,state:JSON.parse(s),by:C.text(d.fields,'w'),when:C.whole(d.fields,'t')}});
  });
}
function push(s,at,fast){
  return C.pack(JSON.stringify(s)).then(function(f){
    f.w=C.str(C.where());f.t=C.int(Date.now());
    return C.ask('PATCH','games/'+cfg.id+'?'+(at?'currentDocument.updateTime='+encodeURIComponent(at):'currentDocument.exists=false'),{fields:f},fast?{keepalive:true}:{});
  }).then(function(r){keep({u:C.acc().id,at:r.updateTime,t:Date.now()});store.put('moon.b.'+cfg.id,s)});
}
function clash(e){return [400,409,412].indexOf(e.code)>=0&&!C.gone(e)}
/* what the save must become: here, there or both together. undefined: not now */
function settle(r){
  if(cfg.flush) try{cfg.flush()}catch(e){console.error(e)}
  var H=read(),B=base(),known=B!==undefined&&mark().at;
  if(r.none) return Promise.resolve({to:H,put:H!=null});
  if(known&&known===r.at) return Promise.resolve({to:H,put:!same(H,B)});
  var R=r.state,mine=B!==undefined?!same(H,B):!blank(H),theirs=B!==undefined?!same(R,B):!blank(R);
  if(!theirs) return Promise.resolve({to:H,put:mine||H!=null&&!same(H,R)});
  if(mine&&same(H,R)) mine=false;
  if(cfg.busy&&cfg.busy()){waiting=true;return Promise.resolve(undefined)}
  if(!mine) return Promise.resolve({to:R,take:!same(H,R)});
  if(cfg.merge){var m=cfg.merge(B===undefined?null:B,H,R);return Promise.resolve({to:m,take:true,put:!same(m,R)})}
  return choose(H,r).then(function(mineWins){return mineWins?{to:read(),put:true}:{to:R,take:true}});
}
function sync(force){
  if(busy&&force) again=true; /* asked in the middle of another one: that one may have read the old copy already */
  if(!on()||busy||asked||!force&&!dirty) return Promise.resolve();
  again=false;
  if(navigator.onLine===false){status('away');return Promise.resolve()}
  busy=true;dirty=false;clearTimeout(timer);timer=0;status('busy');
  var turn=0;
  function round(){
    return pull().then(function(r){
      return settle(r).then(function(s){
        if(!s) return 'later';
        if(s.take){store.set('moon.old.'+cfg.id,localStorage.getItem(cfg.key)||'');write(s.to);cfg.load(s.to);note(t('got'))}
        if(!s.put){keep({u:C.acc().id,at:r.at,t:Date.now()});store.put('moon.b.'+cfg.id,r.none?null:r.state);return}
        return push(s.to,r.at).then(null,function(e){if(clash(e)&&++turn<3)return round();throw e});
      });
    });
  }
  return round().then(function(w){
    busy=false;last=Date.now();
    if(w==='later'){dirty=true;status('later');return}
    waiting=false;if(again){sync(true);return}
    status('ok');C.look(cfg.id).then(function(){draw();self.dispatchEvent(new Event('moon'))},function(){});
  },function(e){
    busy=false;dirty=true;last=Date.now();
    if(C.gone(e)||e.code===401){C.forget();status('wrong',t('again'));return}
    console.warn('moon',e);status(e.code===0?'away':'wrong',e.code===0?'':words(e));touch();
  });
}
/* leaving the page: no time to ask first, so only if nobody has written since */
function bye(){
  if(!on()||busy||asked||waiting||!mark().at) return;
  if(cfg.flush) try{cfg.flush()}catch(e){}
  var H=read();if(H==null||same(H,base())) return;
  busy=true;push(H,mark().at,true).then(function(){busy=false;dirty=false;last=Date.now();status('ok')},function(){busy=false;dirty=true});
}

/* ---- the panel. It lives in its own shadow, styles of the game do not reach it */
var X='<svg viewBox="0 0 24 24"><path d="M6.500 6.500l11 11M17.500 6.500l-11 11"/></svg>',ARROW='<svg viewBox="0 0 24 24"><path d="m9.500 6 6 6-6 6"/></svg>',SPIN='<svg viewBox="0 0 24 24"><path d="M5 10.500V8.500a3 3 0 0 1 3-3h9.500M15 2.500l3 3-3 3M19 13.500v2a3 3 0 0 1-3 3H6.500M9 21.500l-3-3 3-3"/></svg>';
function moon(size,cls){return '<svg class="moon '+(cls||'')+'" style="width:'+size+'px;height:'+size+'px" viewBox="-10 -10 20 20"><path transform="rotate(-34)" d="M5.400 -8.417A10 10 0 1 0 5.400 8.417A8.570 8.570 0 1 1 5.400 -8.417Z"/></svg>'}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';'})}
var CSS=':host{all:initial}*{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent}button,input{font:inherit;color:inherit;border:0;background:none;outline:0}button,a{cursor:pointer;color:inherit;text-decoration:none;-webkit-user-select:none;user-select:none}[hidden]{display:none!important}'+
'.veil{position:fixed;inset:0;background:rgba(0,0,0,.5);opacity:0;transition:opacity .25s;touch-action:none}.up .veil{opacity:1}'+
'.box{position:fixed;left:8px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom));max-width:440px;margin:0 auto;max-height:calc(100% - 24px - env(safe-area-inset-top));overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none;border-radius:34px;padding:10px 20px 20px;color:#fff;background:rgba(17,17,17,.84);-webkit-backdrop-filter:blur(26px) saturate(1.4);backdrop-filter:blur(26px) saturate(1.4);font:400 16px/1.4 MoonSans,"Nimbus Sans",Helvetica,Arial,sans-serif;text-align:left;box-shadow:0 18px 60px rgba(0,0,0,.5),inset 0 0 0 1px rgba(255,255,255,.07),inset 0 1px 0 rgba(255,255,255,.22),inset 0 -1px 0 rgba(255,255,255,.16);transform:translateY(calc(100% + 30px));transition:transform .5s cubic-bezier(.2,1.1,.3,1)}.up .box{transform:none}'+
'@media(min-width:620px) and (min-height:560px){.box{bottom:auto;top:50%;transform:translateY(calc(-50% + 40px)) scale(.94);opacity:0;transition:transform .45s cubic-bezier(.2,1.3,.3,1),opacity .2s}.up .box{transform:translateY(-50%);opacity:1}.grip{visibility:hidden}}'+
'@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}'+
'svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none;display:block}.moon{fill:currentColor;stroke:none}'+
'.grip{width:38px;height:4px;border-radius:2px;background:rgba(255,255,255,.3);margin:0 auto 8px}header{display:flex;align-items:center;gap:6px;min-height:46px}h2{font-size:19px;font-weight:700;letter-spacing:-.3px;flex:1}.ib{width:44px;height:44px;border-radius:22px;display:flex;align-items:center;justify-content:center;transition:background .2s,scale .3s}.ib.q{background:rgba(255,255,255,.1);font-weight:700;font-size:18px}.ib:last-child{margin-right:-10px}'+
'.orb{position:relative;height:126px;display:flex;align-items:center;justify-content:center}.orb i{position:absolute;border-radius:50%;background:#fff;animation:tw 3s ease-in-out infinite alternate}@keyframes tw{from{opacity:.15}to{opacity:1}}@media(max-height:560px){.orb{display:none}}'+
'p{color:#a0a0a0;font-size:15px;line-height:1.38}.lead{text-align:center;padding:0 8px 16px}'+
'.seg{display:flex;gap:3px;margin-bottom:10px}.seg button{flex:1;height:46px;background:#2b2b2b;border-radius:12px;font-weight:700;font-size:15px;transition:border-radius .4s cubic-bezier(.34,1.56,.64,1),background .2s,color .2s}.seg button:first-child{border-radius:23px 12px 12px 23px}.seg button:last-child{border-radius:12px 23px 23px 12px}.seg .on{background:#fff;color:#000;border-radius:23px!important}'+
'input{display:block;width:100%;height:54px;border-radius:27px;padding:0 20px;background:#242424;margin-bottom:8px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.08);font-size:16px;-webkit-appearance:none;appearance:none;user-select:text;-webkit-user-select:text}input::placeholder{color:#8f8f8f}input:focus{box-shadow:inset 0 0 0 2px #fff}'+
'.err{color:#fff;padding:4px 12px 10px;font-size:14px}.btn{display:flex;align-items:center;justify-content:center;gap:12px;width:100%;min-height:58px;border-radius:29px;background:#fff;color:#000;font-weight:700;font-size:16.500px;margin-top:6px;transition:scale .35s cubic-bezier(.34,1.56,.64,1),border-radius .35s}.btn img{width:30px;height:30px;border-radius:50%;object-fit:cover}.ghost{display:block;margin:8px auto 0;padding:12px 18px;color:#a0a0a0;font-size:15px}button:active,.row:active,.btn:active{scale:.97}'+
'.wait .moon{animation:wax 1.3s ease-in-out infinite alternate}@keyframes wax{from{transform:rotate(-16deg) scale(.86)}to{transform:rotate(14deg) scale(1.1)}}'+
'.who{display:flex;align-items:center;gap:16px;padding:6px 0 16px}.ava{width:68px;height:68px;border-radius:50%;object-fit:cover;flex:none;background:#242424;display:flex;align-items:center;justify-content:center}.who b{display:block;font-size:25px;line-height:1.1;letter-spacing:-.6px;overflow-wrap:anywhere}.mono{font:400 12px/1.4 MoonMono,ui-monospace,monospace;color:#a0a0a0;overflow-wrap:anywhere}'+
'.sync{display:flex;align-items:center;gap:12px;width:100%;text-align:left;background:#fff;color:#000;border-radius:26px;padding:13px 20px;min-height:70px;transition:scale .35s cubic-bezier(.34,1.56,.64,1)}.sync div{flex:1}.sync b{display:block;font-size:17px;line-height:1.25}.sync .mono{color:rgba(0,0,0,.62)}.turn svg{animation:sp 1.1s linear infinite}@keyframes sp{to{transform:rotate(360deg)}}'+
'.list{display:flex;flex-direction:column;gap:3px;margin-top:12px}.row{display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:13px 16px 13px 20px;background:#1b1b1b;border-radius:10px;box-shadow:inset 0 1px 0 rgba(255,255,255,.09),inset 0 0 0 1px rgba(255,255,255,.035);transition:scale .35s cubic-bezier(.34,1.56,.64,1),border-radius .35s}.row:first-child{border-top-left-radius:26px;border-top-right-radius:26px}.row:last-child{border-bottom-left-radius:26px;border-bottom-right-radius:26px}.row div{flex:1}.row b{display:block;font-size:16px;line-height:1.25}.row svg{width:20px;height:20px;color:#a0a0a0}'+
'.note{position:fixed;left:16px;right:16px;bottom:calc(24px + env(safe-area-inset-bottom));max-width:380px;margin:0 auto;padding:14px 20px;border-radius:26px;background:rgba(20,20,20,.88);color:#fff;text-align:center;font:400 15px/1.35 MoonSans,Helvetica,Arial,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.2);opacity:0;transform:translateY(20px);transition:opacity .25s,transform .4s cubic-bezier(.2,1.3,.4,1);pointer-events:none}.note.on{opacity:1;transform:none}';
function stage(){
  if(host) return;
  var f=document.createElement('style');
  f.textContent='@font-face{font-family:MoonSans;src:url('+HERE+'fonts/NimbusSans-Regular.woff2) format("woff2");font-weight:400;font-display:swap;ascent-override:96%;descent-override:23%;line-gap-override:0%}@font-face{font-family:MoonSans;src:url('+HERE+'fonts/NimbusSans-Bold.woff2) format("woff2");font-weight:700;font-display:swap;ascent-override:96%;descent-override:23%;line-gap-override:0%}@font-face{font-family:MoonMono;src:url('+HERE+'fonts/GeistMono-Regular.woff2) format("woff2");font-display:swap}';
  document.head.appendChild(f);
  host=document.createElement('div');host.id='moon-account';host.style.cssText='position:fixed;inset:0;z-index:2147483000;pointer-events:none';
  root=host.attachShadow({mode:'open'});root.innerHTML='<style>'+CSS+'</style><div class="all" hidden><div class="veil"></div><div class="box" role="dialog" aria-modal="true"></div></div><div class="note" role="status"></div>';
  document.body.appendChild(host);
  /* touches and keys of the panel are not for the game under it */
  ['keydown','keyup','keypress','pointerdown','pointerup','pointermove','mousedown','mouseup','mousemove','touchstart','touchmove','touchend','wheel','click','contextmenu'].forEach(function(n){host.addEventListener(n,function(e){if(n==='keydown'&&e.key==='Escape')close();e.stopPropagation()})});
  root.querySelector('.veil').onclick=close;
  /* the keyboard takes the lower half: bring the field being typed in into sight */
  root.querySelector('.box').addEventListener('focusin',function(e){var f=e.target;if(f.tagName==='INPUT')setTimeout(function(){f.scrollIntoView({block:'center'})},350)});
}
function all(){return root&&root.querySelector('.all')}
function opened(){var a=all();return !!a&&a.classList.contains('up')}
function open(){
  stage();var a=all();draw(true);
  if(!a.classList.contains('up')){a.hidden=false;host.style.pointerEvents='auto';if(document.exitPointerLock)try{document.exitPointerLock()}catch(e){}a.offsetWidth;a.classList.add('up')}
}
function close(){
  if(asked||!opened()) return;
  var a=all();a.classList.remove('up');host.style.pointerEvents='none';setTimeout(function(){if(!a.classList.contains('up')){a.hidden=true;root.querySelector('.box').innerHTML=''}},320);
}
function note(s){stage();var n=root.querySelector('.note');n.textContent=s;n.classList.add('on');clearTimeout(note.t);note.t=setTimeout(function(){n.classList.remove('on')},2600)}
function head(title){return '<div class="grip"></div><header><h2>'+esc(title)+'</h2><a class="ib q" href="'+SITE+'moon/" target="_blank" rel="noopener" aria-label="'+esc(t('what'))+'" title="'+esc(t('what'))+'">?</a><button class="ib x" aria-label="'+esc(t('close'))+'">'+X+'</button></header>'}
var form={fresh:false,other:false,mail:'',word:'',nick:'',err:'',busy:''};
function draw(fresh){
  if(!opened()&&!fresh) return;
  var box=root.querySelector('.box');
  if(asked){question(box);return}
  if(on()) inside(box,fresh); else if(fresh||!box.querySelector('form,.as')) outside(box);
  var x=box.querySelector('.x');if(x) x.onclick=close;
}
function face(){var a=C.me().a;return a?'<img class="ava" src="'+esc(a)+'" alt="">':'<div class="ava">'+moon(34)+'</div>'}
function inside(box,fresh){
  var b={ok:[t('ok'),(ago(mark().t)?ago(mark().t)+', ':'')+t('now')],busy:[t('busy'),' '],away:[t('away'),t('keep')],wrong:[t('wrong'),said],later:[t('later'),t('laterSub')]}[state];
  box.innerHTML=head('moon account')+'<div class="who">'+face()+'<div><b>'+esc(C.name())+'</b><span class="mono">'+esc(C.acc().mail)+'</span></div></div>'+
  '<button class="sync'+(state==='busy'?' turn':'')+'"><div><b>'+esc(b[0])+'</b><span class="mono">'+esc(b[1])+'</span></div>'+SPIN+'</button>'+
  '<div class="list"><a class="row" href="'+SITE+'hub/#/account" target="_blank" rel="noopener"><div><b>'+esc(t('hub'))+'</b><span class="mono">'+esc(t('hubSub'))+'</span></div>'+ARROW+'</a><button class="row out"><div><b>'+esc(t('out'))+'</b><span class="mono">'+esc(t('outSub'))+'</span></div>'+ARROW+'</button></div>';
  box.querySelector('.sync').onclick=function(){sync(true)};
  box.querySelector('.out').onclick=function(){leave();note(t('outed'));close()};
}
function outside(box){
  var a=C.acc(),s='';
  for(var i=0;i<7;i++)s+='<i style="width:'+[3,4,2,3,2,4,2][i]+'px;height:'+[3,4,2,3,2,4,2][i]+'px;left:'+[16,74,84,30,64,24,90][i]+'%;top:'+[22,18,58,70,86,46,30][i]+'%;animation-delay:-'+i*.9+'s"></i>';
  var h=head('moon account')+'<div class="orb">'+s+moon(84)+'</div><p class="lead">'+esc(t('lead'))+'</p>';
  if(a&&!form.other) h+='<div class="err" hidden></div><button class="btn as">'+(C.me().a?'<img src="'+esc(C.me().a)+'" alt="">':moon(21))+'<span>'+esc(t('as')+C.name())+'</span></button><button class="ghost o">'+esc(t('other'))+'</button>';
  else h+='<form novalidate><div class="seg"><button type="button" class="'+(form.fresh?'':'on')+'">'+esc(t('in'))+'</button><button type="button" class="'+(form.fresh?'on':'')+'">'+esc(t('fresh'))+'</button></div>'+
    '<input name="email" type="email" autocomplete="email" inputmode="email" autocapitalize="off" spellcheck="false" placeholder="'+esc(t('mail'))+'" aria-label="'+esc(t('mail'))+'" value="'+esc(form.mail)+'">'+
    '<input name="password" type="password" autocomplete="'+(form.fresh?'new':'current')+'-password" placeholder="'+esc(t(form.fresh?'word6':'word'))+'" aria-label="'+esc(t('word'))+'">'+
    (form.fresh?'<input name="nick" autocomplete="nickname" maxlength="24" placeholder="'+esc(t('nick'))+'" aria-label="'+esc(t('nick'))+'" value="'+esc(form.nick)+'">':'')+
    '<div class="err" role="alert" hidden></div><button class="btn go">'+moon(21)+'<span>'+esc(t(form.fresh?'make':'go'))+'</span></button>'+(form.fresh?'':'<button type="button" class="ghost f">'+esc(t('forgot'))+'</button>')+'</form>';
  box.innerHTML=h;
  var q=function(s){return box.querySelector(s)},say=function(s){var e=q('.err');e.textContent=s;e.hidden=!s};
  if(q('.as')){
    q('.as').onclick=function(){join()};
    q('.o').onclick=function(){form.other=true;draw(true)};
    return;
  }
  var fm=q('form'),mail=fm.elements.email,word=fm.elements.password,go=q('.go'),seg=box.querySelectorAll('.seg button');
  function hold(){form.mail=mail.value;form.word=word.value;if(fm.elements.nick)form.nick=fm.elements.nick.value}
  [].forEach.call(seg,function(b,i){b.onclick=function(){if(form.busy||form.fresh===!!i)return;hold();form.fresh=!!i;draw(true);root.querySelector('[name=password]').value=form.word}});
  fm.onsubmit=function(e){
    e.preventDefault();if(form.busy) return;hold();
    var m=mail.value.trim(),p=word.value;
    if(!m){say(t('needMail'));mail.focus();return}
    if(!p){say(t('needWord'));word.focus();return}
    say('');form.busy=1;go.classList.add('wait');go.querySelector('span').textContent=t(form.fresh?'making':'going');
    C.enter(m,p,form.fresh,form.fresh?form.nick.trim().slice(0,24):'').then(function(){form.busy='';form.word='';form.other=false;word.value='';join()},function(er){
      form.busy='';go.classList.remove('wait');go.querySelector('span').textContent=t(form.fresh?'make':'go');say(words(er));
    });
  };
  if(q('.f')) q('.f').onclick=function(){
    var m=mail.value.trim();if(!m){say(t('needFor'));mail.focus();return}
    C.forgot(m).then(function(){say(t('sent')+m+t('spam'))},function(er){say(words(er))});
  };
}
/* the two saves went different ways and can't be joined: the person decides */
function choose(H,r){
  return new Promise(function(done){
    asked={here:cfg.tell&&H!=null?cfg.tell(H):'',there:cfg.tell&&r.state!=null?cfg.tell(r.state):'',by:r.by,when:r.when,done:function(v){asked=null;done(v);draw(true)}};
    open();
  });
}
function question(box){
  box.innerHTML='<div class="grip"></div><header><h2>'+esc(t('two'))+'</h2></header><p style="padding-bottom:6px">'+esc(t('twoSub'))+'</p><div class="list"><button class="row a"><div><b>'+esc(t('here'))+'</b><span class="mono">'+esc(asked.here||t('empty'))+'</span></div>'+ARROW+'</button><button class="row b"><div><b>'+esc(t('there'))+'</b><span class="mono">'+esc([asked.there||t('empty'),asked.by,ago(asked.when)].filter(Boolean).join(' · '))+'</span></div>'+ARROW+'</button></div>';
  box.querySelector('.a').onclick=function(){asked.done(true)};box.querySelector('.b').onclick=function(){asked.done(false)};
}
function join(){C.link(cfg.id);last=0;status('busy');draw(true);return sync(true)}
function leave(){clearTimeout(timer);timer=0;dirty=false;waiting=false;C.unlink(cfg.id);store.del('moon.s.'+cfg.id);store.del('moon.b.'+cfg.id);state='ok';self.dispatchEvent(new Event('moon'))}

/* ---- back: the panel, then what the game does with it, and only then away */
function guard(){
  if(!cfg.back||guard.on) return;guard.on=true;
  history.pushState({moon:1},'');
  addEventListener('popstate',function(){
    var used=false;
    if(opened()){close();used=true}else try{used=!!cfg.back()}catch(e){}
    if(used) history.pushState({moon:1},''); else history.back();
  });
}

self.Moon={
  start:function(c){
    cfg=c;stage();
    addEventListener('pointerdown',guard,{once:true,capture:true});
    document.addEventListener('visibilitychange',function(){if(document.hidden)setTimeout(bye,0);else if(Date.now()-last>15000)sync(true)});
    addEventListener('online',function(){if(state==='away')sync(true)});
    setInterval(function(){if(waiting&&!busy&&!cfg.busy())sync(true)},2000);
    /* signed out in another tab or in hub */
    addEventListener('storage',function(e){if(/^moon\.(acc|on|me)$/.test(e.key||'')||!e.key){draw(true&&opened());self.dispatchEvent(new Event('moon'))}});
    self.dispatchEvent(new Event('moon'));
    if(on()) sync(true);
  },
  open:open,close:close,sync:sync,moon:moon,
  /* for the Android wrappers: the app is going away, and the back button over the panel */
  away:bye,
  dismiss:function(){if(!opened())return false;close();return true},
  /* nick in the account, '' when this game is not connected */
  name:function(){return cfg&&on()?C.name():''},
  get state(){return state}
};
})();
