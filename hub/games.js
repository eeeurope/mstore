'use strict';
/* games that live in this browser: where each keeps its save and what to say about it */
function num(n){n=Math.floor(n||0);return n<1e4?String(n):n<1e6?(n/1e3).toFixed(1)+'k':(n/1e6).toFixed(1)+'m'}
var WEB={
  timeart:{main:'timeart.v2',keys:['timeart.v2'],db:'timeart2',tell:function(s){return many((s.pics||[]).length,'picture')}},
  'winter-stone':{main:'winterStone.v1',keys:['winterStone.v1','winterStone.lang'],tell:function(s){return num(s.total)+' snowflakes collected, '+num(s.flakes)+' in hand'}},
  catcatch:{main:'hvostoboi1',keys:['hvostoboi1'],tell:function(s){var t=0;for(var k in s.br||{})t+=s.br[k].tr||0;return many(t,'trophy').replace('trophys','trophies')+', '+many(s.st&&s.st.w||0,'win')+', '+many(s.coins||0,'coin')}},
  'sorrel-nightfarm':{main:'tnzndr1',keys:['tnzndr1'],tell:function(s){return 'level '+s.lvl+', '+many(Math.floor(s.coins),'coin')}},
  zhilets:{main:'zhilec-night3',keys:['zhilec-night3','zhilec-opt'],tell:function(s){return 'chapter '+(s.ph||1)+', '+many(s.f||0,'fuse')}}
};
var DB=null; /* catalog of mStore */
function load(){return DB?Promise.resolve(DB):fetch('../catalog.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){DB=d;store.put('moon.shelf',d.apps.map(function(a){return {id:a.id,title:a.title,icon:a.icon,play:a.play,apk:a.apk,kind:a.kind,short:a.short,version:a.version,package:a.package}}));return d})}
function shelf(){return DB?DB.apps:store.json('moon.shelf')||[]}
/* an app is known by its id in the catalog or by the end of its package */
function find(n){return shelf().filter(function(a){return a.id===n||a.package==='com.moon.'+n})[0]}
function titleOf(n){var a=find(n);return (a?a.title:n).toLowerCase()}
function iconOf(n){var a=find(n);return a&&a.icon?'../'+a.icon:''}
function playOf(n){var a=find(n);return a&&a.play&&a.id!=='hub'?/^https?:/.test(a.play)?a.play:'../'+a.play:''}

/* pictures of Timeart lie in the browser's database */
function base(name,mode,run){
  return new Promise(function(ok,no){
    var q=indexedDB.open(name),fresh=false;q.onupgradeneeded=function(){fresh=true};q.onerror=function(){no(q.error)};
    q.onsuccess=function(){
      var d=q.result;if(fresh||!d.objectStoreNames.contains('f')){d.close();if(fresh)indexedDB.deleteDatabase(name);ok(null);return}
      var t=d.transaction('f',mode),out=run(t.objectStore('f'));t.oncomplete=function(){d.close();ok(out&&out.result!==undefined?out.result:out)};t.onerror=function(){d.close();no(t.error)};
    };
  });
}
function weigh(v){return typeof v==='string'?v.length:v&&v.size||0}
function pictures(name){
  var out={};
  return base(name,'readonly',function(s){var q=s.openCursor();q.onsuccess=function(){var c=q.result;if(c){if(/^p/.test(String(c.key)))out[String(c.key).slice(1)]=c.value;c.continue()}};return out}).then(function(r){return r||{}},function(){return {}});
}
function picture(name,id){return base(name,'readonly',function(s){return s.get('p'+id)}).then(function(v){return v&&!(v instanceof IDBRequest)?typeof v==='string'?v:URL.createObjectURL(v):''},function(){return ''})}

/* what every game keeps here: [{id,size,time,state,items}] */
function library(){
  return Promise.all(Object.keys(WEB).map(function(id){
    var w=WEB[id],x={id:id,size:0,time:+store.get('moon.t.'+id)||0,items:[]},s=store.json(w.main);
    w.keys.forEach(function(k){var v=store.get(k);if(v)x.size+=v.length});
    x.state=s;
    if(s&&id==='timeart'){x.items=(s.pics||[]).map(function(p){return {app:id,id:p.id,title:p.t,time:p.d}});x.time=Math.max(x.time,x.items[0]?x.items[0].time:0)}
    return w.db&&s?pictures(w.db).then(function(p){for(var k in p)x.size+=weigh(p[k]);return x}):x;
  }));
}
function text(v){return typeof v==='string'?Promise.resolve(v):new Promise(function(ok,no){var r=new FileReader();r.onload=function(){ok(r.result)};r.onerror=no;r.readAsDataURL(v)})}
/* everything of one game as one json */
function take(id){
  var w=WEB[id],o={app:id,saved:Date.now(),keys:{}};
  w.keys.forEach(function(k){var v=store.get(k);if(v!=null)o.keys[k]=v});
  if(!w.db) return Promise.resolve(o);
  return pictures(w.db).then(function(p){o.pictures={};return Promise.all(Object.keys(p).map(function(k){return text(p[k]).then(function(v){o.pictures[k]=v})}))}).then(function(){return o});
}
function give(o){
  var w=WEB[o.app];if(!w) return Promise.resolve();
  w.keys.forEach(function(k){if(o.keys[k]!=null)store.set(k,o.keys[k]);else store.del(k)});store.set('moon.t.'+o.app,Date.now());
  if(!w.db||!o.pictures) return Promise.resolve();
  return new Promise(function(ok,no){
    var q=indexedDB.open(w.db,1);q.onupgradeneeded=function(){q.result.createObjectStore('f')};q.onerror=function(){no(q.error)};
    q.onsuccess=function(){var t=q.result.transaction('f','readwrite'),s=t.objectStore('f');for(var k in o.pictures)s.put(o.pictures[k],'p'+k);t.oncomplete=function(){q.result.close();ok()};t.onerror=function(){no(t.error)}};
  });
}
function erase(id){
  var w=WEB[id];w.keys.concat(['moon.t.'+id,'moon.old.'+id]).forEach(store.del);
  return w.db?base(w.db,'readwrite',function(s){s.clear()}).catch(function(){}):Promise.resolve();
}
