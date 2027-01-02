'use strict';
(function(){
var g=self.__farm,b=document.getElementById('moonBtn');
Moon.start({
  id:'sorrel-nightfarm',title:'tviy neznayu night duoremikse',key:'tnzndr1',
  lang:function(){return 'uk'},
  flush:g.save,load:g.load,busy:g.busy,back:function(){return document.getElementById('title').hidden&&g.back()},
  blank:function(s){return s.lvl===1&&!s.xp&&!s.know},
  /* rain, fish and the clock change a farm by themselves, that is not a move of the player */
  sign:function(s){
    var t={};for(var k in s.tiles){var o=s.tiles[k];t[k]=[o.k,o.c,Math.round((o.t||0)/6e4)]}
    return [s.coins,s.know,s.seeds,s.xp,s.lvl,s.size,s.cap,s.inv,s.ach,s.res,s.mast,s.box,s.sold,t];
  },
  tell:function(s){return 'рівень '+s.lvl+' · монет '+Math.floor(s.coins)+' · зірок '+Math.floor(s.know)}
});
function label(){b.querySelector('span').textContent=Moon.name()||'sign in with moon'}
b.onclick=function(){Moon.open()};addEventListener('moon',label);label();
})();
