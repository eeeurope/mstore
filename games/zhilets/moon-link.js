'use strict';
/* the game builds itself after its models have loaded */
(function wait(){
if(!self.__g||!self.__g.moon){setTimeout(wait,200);return}
var g=self.__g.moon,b=document.createElement('button');
b.className='pn';b.id='bmoon';document.getElementById('sections').appendChild(b);
Moon.start({
  id:'zhilets',title:'Жилец напротив',key:'zhilec-night3',
  lang:function(){return 'ru'},
  load:g.load,busy:g.busy,back:g.back,
  blank:function(s){return !(s.mat||s.well||s.front)},
  sign:function(s){var o=Object.assign({},s);delete o.t;return o},
  tell:function(s){return s.mat||s.well||s.front?'глава '+(s.ph||1)+' · предохранителей '+(s.f||0):'начало ночи'}
});
function label(){b.textContent=Moon.name()||'Аккаунт'}
b.onclick=function(){Moon.open()};addEventListener('moon',label);label();
})();
