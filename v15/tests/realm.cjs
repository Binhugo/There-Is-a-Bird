const fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const code=fs.readFileSync(path.join(__dirname,'../frontier.js'),'utf8')
const rules=Function(code+'\nreturn OceanRules')(),{Realm,key,SPAN,W}=rules
// The three survey rings must be in fillable water even after reserving the roost.
for(let i=1;i<=10000;i++){
 const info=rules.schema(i,i-7,i)
 for(const [a,b]of info.marks){
  const x=Math.round(a*10)/10,z=Math.round(b*10)/10
  assert(rules.seaFloor(info,x,z)<.025)
 }
 assert(rules.seaFloor(info,-2.7,-1.8)>.025)
}
const sea=new Realm(418,(x,z)=>-.29)
assert(!sea.adjacent(2,0));assert(sea.unlock(2,0));assert.equal(sea.tiles.size,1)
const edge=sea.brush(5.9,.01,'basalt')
assert(sea.commit(edge));assert(!sea.commit(edge))
const h=sea.at(6,0)
assert(h>0)
assert(!sea.unlock(1,0));assert.equal(sea.at(6,0),h)
const u=sea.view(sea.tile(0,0)),v=sea.view(sea.tile(1,0))
assert.equal(u.values[60*W+SPAN],v.values[60*W])
assert(sea.commit(sea.brush(6.08,-2,'sand')))
assert(u.values[40*W+SPAN]>0&&v.values[40*W]===u.values[40*W+SPAN])
assert(sea.unlock(2,0))
for(let i=0;i<9;i++)sea.pulse(30)
assert(!sea.unlock(2,0));assert.equal(sea.tiles.size,3)
assert(sea.m.wallet.every(n=>n>=0))
const value=sea.at(5.9,-2)
for(let n=3;n<1005;n++){
 const cost=sea.price()
 let waits=0
 while(!sea.funds(cost)&&waits++<27)sea.pulse(30)
 assert(sea.funds(cost))
 assert.equal(sea.unlock(n,0),'')
 if(n%35===0)assert(sea.commit(sea.brush(n*12,2,'sand')))
 sea.evict(new Set([key(n,0)]))
}
assert.equal(sea.cache.size,1)
const old=JSON.stringify(sea.data())
const other=new Realm(null,(x,z)=>-.29,JSON.parse(old))
assert.equal(other.at(5.9,-2),value)
assert.equal(other.tiles.size,1005)
assert.deepEqual(other.m.wallet,sea.m.wallet)
assert.throws(()=>new Realm(null,null,{...JSON.parse(old),tiles:[{x:0,z:0}]}))
console.log('World growth, seam ownership, compressed reload, costs and resource floor OK',other.tiles.size,old.length)
