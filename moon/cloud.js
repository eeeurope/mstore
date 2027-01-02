'use strict';
/* moon account in the browser: sign-in and documents in Firebase by plain requests, no libraries.
   One sign-in works for every page of this site; the password is never stored, only the sign-in key.
     users/<uid>/games/<id>    save of a game, or a mark that an app is connected
     users/<uid>/games/moon    the account itself: n nick, a picture, at its date, dev devices
     users/<uid>/pics/<id>     pictures of Timeart
   The key below is public by design: the data is closed by the rules of the database. */
(function(){
var at={auth:'https://identitytoolkit.googleapis.com/v1/',token:'https://securetoken.googleapis.com/v1/token',docs:'https://firestore.googleapis.com/v1/'};
if(self.FBTEST){at.auth=self.FBTEST.auth;at.token=self.FBTEST.tok;at.docs=self.FBTEST.fs}
var KEY='AIzaSyC4O2ve5W--tigQZsS2BWhOPtDolB_tHyk',BASE='projects/moon-49879/databases/(default)/documents/users/';

/* ---- what this browser remembers */
var store={
  get:function(k){try{return localStorage.getItem(k)}catch(e){return null}},
  set:function(k,v){try{localStorage.setItem(k,v);return true}catch(e){return false}},
  del:function(k){try{localStorage.removeItem(k)}catch(e){}},
  json:function(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},
  put:function(k,v){return store.set(k,JSON.stringify(v))}
};
/* {id,mail,rt,t,x}. Timeart was here before the shared account and keeps its own copy: the same person, no second password */
function acc(){
  var a=store.json('moon.acc');if(a&&a.rt) return a;
  a=store.json('timeart.acc');return a&&a.rt?{id:a.id,mail:a.mail,rt:a.rt,t:a.t,x:a.x}:null;
}
function me(){var m=store.json('moon.me')||{},a=acc();return a&&m.id===a.id?m:{}}
function remember(o){var a=acc();if(!a)return;var m=me();m.id=a.id;for(var k in o)m[k]=o[k];store.put('moon.me',m)}
function name(){var a=acc();return a?me().n||a.mail.split('@')[0]:''}

/* which pages use the account here: {catcatch:uid,hub:uid}. The last one to leave takes the key away */
function links(){return store.json('moon.on')||{}}
function linked(id){var a=acc();return !!a&&links()[id]===a.id}
function link(id){var a=acc(),l=links();if(!a)return;l[id]=a.id;store.put('moon.on',l);store.put('moon.acc',a)}
function unlink(id){var l=links();delete l[id];store.put('moon.on',l);if(!Object.keys(l).length){store.del('moon.acc');store.del('moon.me')}}
/* leave everywhere in this browser. Saves stay where they are */
function forget(){
  Object.keys(links()).forEach(function(id){store.del('moon.s.'+id);store.del('moon.b.'+id)});
  ['moon.acc','moon.me','moon.on','moon.dev.u','timeart.acc','timeart.up'].forEach(store.del);
}

/* ---- requests */
function Fail(code,what){var e=new Error(what);e.code=code;return e}
function call(url,o,ms){
  o=o||{};var stop=self.AbortController?new AbortController():null,t=stop&&setTimeout(function(){stop.abort()},ms||25000);
  if(stop) o.signal=stop.signal;
  return fetch(url,o).then(function(r){
    return r.text().then(function(s){
      var j={};try{j=s?JSON.parse(s):{}}catch(e){}
      if(r.ok) return j;
      var e=(Array.isArray(j)?j[0]:j)||{};throw Fail(r.status,e.error&&e.error.message||String(r.status));
    });
  },function(){throw Fail(0,'network')}).then(function(v){clearTimeout(t);return v},function(e){clearTimeout(t);throw e.code===undefined?Fail(0,'network'):e});
}
function auth(what,body){return call(at.auth+'accounts:'+what+'?key='+KEY,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})}
function gone(e){return /TOKEN_EXPIRED|USER_DISABLED|USER_NOT_FOUND|INVALID_REFRESH/.test(e&&e.message||'')}

var asking=null;
function token(){
  var a=acc();if(!a) return Promise.reject(Fail(401,'NO_USER'));
  if(a.t&&Date.now()<a.x) return Promise.resolve(a.t);
  return asking=asking||call(at.token+'?key='+KEY,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(a.rt)}).then(function(r){
    asking=null;var n=acc();
    if(!n||n.id!==a.id) throw Fail(401,'NO_USER');
    n.t=r.id_token;n.rt=r.refresh_token||n.rt;n.x=Date.now()+(+r.expires_in||3600)*1000-60000;
    if(store.json('moon.acc')) store.put('moon.acc',n);
    return n.t;
  },function(e){asking=null;throw e});
}
function doc(path){return at.docs+BASE+acc().id+'/'+path}
function ask(method,path,body,more){
  return token().then(function(t){
    var o={method:method,headers:{Authorization:'Bearer '+t}};
    if(body){o.headers['Content-Type']='application/json';o.body=JSON.stringify(body)}
    for(var k in more||{}) o[k]=more[k];
    return call(doc(path),o);
  });
}
function get(path){return ask('GET',path)}
/* only the fields of mask change; a field of mask that is not in fields is removed */
function patch(path,fields,mask){return ask('PATCH',path+(mask&&mask.length?'?'+mask.map(function(m){return 'updateMask.fieldPaths='+encodeURIComponent(m)}).join('&'):''),{fields:fields})}
function remove(path){return ask('DELETE',path).then(null,function(e){if(e.code!==404)throw e})}
function missing(e){if(e.code===404)return null;throw e}
/* documents without what is inside: names and dates */
function list(path){
  var out=[];
  return (function next(page){
    return get(path+'?pageSize=300&mask.fieldPaths=z'+(page?'&pageToken='+encodeURIComponent(page):'')).then(function(r){
      out=out.concat(r.documents||[]);return r.nextPageToken?next(r.nextPageToken):out;
    });
  })('');
}

/* ---- values */
function b64(u){var s='';for(var i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)}
function ub64(t){return Uint8Array.from(atob(t),function(c){return c.charCodeAt(0)})}
function pipe(u,T){return new Response(new Blob([u]).stream().pipeThrough(T)).arrayBuffer().then(function(b){return new Uint8Array(b)})}
/* a save goes up deflated: text → {d,z} and back */
function pack(text){
  var raw=new TextEncoder().encode(text);
  if(!self.CompressionStream) return Promise.resolve({d:{bytesValue:b64(raw)},z:{integerValue:'0'}});
  return pipe(raw,new CompressionStream('deflate-raw')).then(function(u){return {d:{bytesValue:b64(u)},z:{integerValue:'1'}}});
}
function unpack(f){
  if(!f||!f.d) return Promise.resolve(null);
  var u=ub64(f.d.bytesValue||''),z=f.z&&f.z.integerValue==='1';
  if(z&&!self.DecompressionStream) return Promise.reject(Fail(1,'OLD_BROWSER'));
  return (z?pipe(u,new DecompressionStream('deflate-raw')):Promise.resolve(u)).then(function(r){return new TextDecoder().decode(r)});
}
function text(f,k){return f&&f[k]&&f[k].stringValue||''}
function whole(f,k){return +(f&&f[k]&&f[k].integerValue||0)}
function map(f,k){return f&&f[k]&&f[k].mapValue&&f[k].mapValue.fields||{}}
function str(s){return {stringValue:s}}
function int(n){return {integerValue:String(Math.round(n))}}

/* ---- who and where */
function enter(mail,word,fresh,nick){
  return auth(fresh?'signUp':'signInWithPassword',{email:mail,password:word,returnSecureToken:true}).then(function(r){
    var was=acc();if(was&&was.id!==r.localId) forget();
    store.put('moon.acc',{id:r.localId,mail:r.email||mail,rt:r.refreshToken,t:r.idToken,x:Date.now()+(+r.expiresIn||3600)*1000-60000});
    if(nick) remember({n:nick,owes:1});
  });
}
function forgot(mail){return auth('sendOobCode',{requestType:'PASSWORD_RESET',email:mail})}
/* nick and picture, and this browser in the list of devices. What was changed here and not sent yet goes first */
function look(app){
  return get('games/moon').then(null,missing).then(function(d){
    var f=d&&d.fields||{},m=me(),seen=whole(f,'at'),send={},mask=[],o={};
    if(m.owes){send.n=str(m.n||'');mask.push('n')} else o.n=text(f,'n');
    if(m.owesA){if(m.a)send.a={bytesValue:m.a.split(',')[1]};send.at=int(m.at||0);mask.push('a','at')}
    else if(seen!==(m.at||0)){o.at=seen;o.a=f.a&&f.a.bytesValue?'data:image/jpeg;base64,'+f.a.bytesValue:''}
    remember(o);
    if(!d){send.z=int(0);mask.push('z')}
    return (mask.length?patch('games/moon',send,mask).then(function(){
      /* while it was going, it could change again */
      var n=me(),done={};if(mask.indexOf('n')>=0&&n.n===m.n)done.owes=0;if(mask.indexOf('at')>=0&&n.at===m.at)done.owesA=0;remember(done);
    }):Promise.resolve()).then(function(){return here(app)}).then(function(){return f});
  });
}
function device(){
  var d=store.get('moon.dev');
  if(!/^d[a-z0-9]{6,}$/.test(d||'')) store.set('moon.dev',d='d'+Math.random().toString(36).slice(2,10)+Date.now().toString(36));
  return d;
}
function where(){
  var u=navigator.userAgent,m=/Android[^;]*; ([^;)]+)/.exec(u);
  var os=/iPhone/.test(u)?'iPhone':/iPad/.test(u)?'iPad':/Android/.test(u)?(m&&m[1]!=='K'&&!/^(wv|Mobile)$/.test(m[1])?m[1].replace(/ Build.*/,''):'Android phone'):/Macintosh/.test(u)?(navigator.maxTouchPoints>1?'iPad':'Mac'):'PC';
  var b=/Edg\//.test(u)?'Edge':/OPR\//.test(u)?'Opera':/Firefox\//.test(u)?'Firefox':/SamsungBrowser/.test(u)?'Samsung Internet':/Chrome\//.test(u)?'Chrome':/Safari\//.test(u)?'Safari':'';
  return os+(b?', '+b:'');
}
function here(app,now){
  var a=acc(),t=Date.now(),id=device();
  if(!a||!now&&t-(+store.get('moon.dev.t')||0)<216e5&&store.get('moon.dev.u')===a.id) return Promise.resolve();
  var v={};v[id]={mapValue:{fields:{n:str(where()),t:int(t),a:str(app)}}};
  return patch('games/moon',{dev:{mapValue:{fields:v}}},['dev.'+id]).then(function(){store.set('moon.dev.t',t);store.set('moon.dev.u',a.id)},function(){});
}

self.Cloud0={store:store,acc:acc,me:me,remember:remember,name:name,links:links,linked:linked,link:link,unlink:unlink,forget:forget,gone:gone,missing:missing,
  auth:auth,get:get,patch:patch,remove:remove,list:list,ask:ask,pack:pack,unpack:unpack,text:text,whole:whole,map:map,str:str,int:int,
  enter:enter,forgot:forgot,look:look,device:device,where:where,here:here};
})();
