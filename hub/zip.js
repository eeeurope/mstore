'use strict';
/* a small zip: writes and reads ordinary archives, the work is done by the browser's own deflate */
var Zip=(function(){
var table=null;
function crc(u){
  if(!table){table=new Uint32Array(256);for(var n=0;n<256;n++){var c=n;for(var k=0;k<8;k++)c=c&1?c>>>1^0xEDB88320:c>>>1;table[n]=c}}
  var r=-1;for(var i=0;i<u.length;i++)r=table[(r^u[i])&255]^r>>>8;return (r^-1)>>>0;
}
function pipe(u,T){return new Response(new Blob([u]).stream().pipeThrough(T)).arrayBuffer().then(function(b){return new Uint8Array(b)})}
function num(a){ /* [value, bytes] little-endian */
  var n=a.reduce(function(s,x){return s+x[1]},0),u=new Uint8Array(n),v=new DataView(u.buffer),p=0;
  a.forEach(function(x){if(x[1]===2)v.setUint16(p,x[0],true);else v.setUint32(p,x[0]>>>0,true);p+=x[1]});return u;
}
/* files: {name: text or Uint8Array} → Blob */
function write(files){
  var names=Object.keys(files),parts=[],dir=[],at=0,d=new Date(),day=(d.getFullYear()-1980)<<9|(d.getMonth()+1)<<5|d.getDate(),time=d.getHours()<<11|d.getMinutes()<<5|d.getSeconds()>>1;
  return names.reduce(function(p,name){return p.then(function(){
    var raw=typeof files[name]==='string'?new TextEncoder().encode(files[name]):files[name],n=new TextEncoder().encode(name),sum=crc(raw),flat=/\.jpg$/.test(name)||!self.CompressionStream;
    return (flat?Promise.resolve(raw):pipe(raw,new CompressionStream('deflate-raw'))).then(function(u){
      var head=[[20,2],[0x800,2],[flat?0:8,2],[time,2],[day,2],[sum,4],[u.length,4],[raw.length,4],[n.length,2],[0,2]];
      parts.push(num([[0x04034b50,4]].concat(head)),n,u);
      dir.push(num([[0x02014b50,4],[20,2]].concat(head,[[0,2],[0,2],[0,2],[0,4],[at,4]])),n);
      at+=30+n.length+u.length;
    });
  })},Promise.resolve()).then(function(){
    var size=dir.reduce(function(s,x){return s+x.length},0);
    return new Blob(parts.concat(dir,[num([[0x06054b50,4],[0,2],[0,2],[names.length,2],[names.length,2],[size,4],[at,4],[0,2]])]),{type:'application/zip'});
  });
}
/* Blob → {name: Uint8Array}. only: which names are needed */
function read(blob,only){
  return blob.arrayBuffer().then(function(b){
    var v=new DataView(b),e=b.byteLength-22,out={},jobs=[];
    while(e>=0&&v.getUint32(e,true)!==0x06054b50)e--;
    if(e<0) throw Error('not a zip');
    var n=v.getUint16(e+10,true),p=v.getUint32(e+16,true);
    for(var i=0;i<n;i++){
      if(v.getUint32(p,true)!==0x02014b50) throw Error('broken zip');
      var how=v.getUint16(p+10,true),size=v.getUint32(p+20,true),len=v.getUint16(p+28,true),skip=v.getUint16(p+30,true)+v.getUint16(p+32,true),at=v.getUint32(p+42,true),name=new TextDecoder().decode(new Uint8Array(b,p+46,len));
      p+=46+len+skip;
      if(only&&!only(name)||/\/$/.test(name)) continue;
      (function(name,how,u){jobs.push((how===8?pipe(u,new DecompressionStream('deflate-raw')):Promise.resolve(u)).then(function(r){out[name]=r}))})(name,how,new Uint8Array(b,at+30+v.getUint16(at+26,true)+v.getUint16(at+28,true),size));
    }
    return Promise.all(jobs).then(function(){return out});
  });
}
return {write:write,read:read};
})();
