'use strict';
(function(){
var g=self.__ws,b=document.getElementById('bMoon');
/* what was earned on both devices adds up: each one's change since they last agreed */
function sum(b,h,t){return b==null?Math.max(h,t):Math.max(0,h+t-b)}
Moon.start({
  id:'winter-stone',title:'My Winter Stone',key:'winterStone.v1',
  lang:function(){return {ru:'ru',be:'ru',uk:'uk',crh:'uk'}[g.lang]||'en'},
  flush:g.save,load:g.load,back:g.back,
  blank:function(s){return !s.total&&!s.clicks},
  merge:function(b,h,t){
    var o=Object.assign({},h);
    ['flakes','total','clicks'].forEach(function(k){o[k]=sum(b&&b[k],h[k]||0,t[k]||0)});
    o.u={};Object.keys(Object.assign({},h.u,t.u)).forEach(function(k){o.u[k]=Math.max(h.u[k]||0,t.u[k]||0)});
    o.coll=(h.coll||[]).map(function(n,i){return sum(b&&b.coll&&b.coll[i],n,(t.coll||[])[i]||0)});
    if(b&&b.eq===h.eq) o.eq=t.eq;
    o.promoEnd=Math.max(h.promoEnd||0,t.promoEnd||0);
    return o;
  }
});
function label(){b.querySelector('span').textContent=Moon.name()||'moon account'}
b.onclick=function(){Moon.open()};addEventListener('moon',label);label();
})();
