// Stress physical cargo accounting with production and local sales switched off.
// Fixture capital establishes 24 ports. There are no gifts after the first sailing.
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const [R,trade]=Function(['frontier','treasure','league','trade'].map(n=>fs.readFileSync(path.join(__dirname,'..',n+'.js'),'utf8')).join('\n')+'\nreturn [OceanRules,SeaTrade]')()
const newRealm=data=>new R.Realm(71246,()=>-.43,data)
let w=newRealm()
w.give(6000,4500)
for(let x=0;x<24;x++){
 if(x)assert.equal(w.unlock(x,0),'')
 const q=w.tile(x,0)
 for(const offset of [-3.61,3.61]){
  const u=12*x+offset,v=2.51
  for(let j=0;j<3&&w.at(u,v)<.08;j++)w.commit(w.brush(u,v,'sand'))
  assert(w.build(u,v,7,0))
 }
 w.build(12*x+1.3,-2.5,19,0)
 q.port.stock=[6,6,6,6,6,6,6]
 w.evict(new Set())
}
const count=()=>[0,1,2,3,4,5,6].map(g=>[...w.tiles.values()].reduce((n,q)=>n+q.port.stock[g],0)+w.exchange.routes.reduce((n,r)=>n+(w.exchange.ends(r)[2]===g?r.qty:0),0))
const initial=count()
for(let x=1;x<24;x++){
 const a=w.tile(x-1,0),b=w.tile(x,0)
 assert.equal(w.exchange.commission(a,b,0,1,true),'')
 assert.equal(w.exchange.commission(b,a,2,3,true),'')
}
assert.equal(w.cache.size,0)
assert.deepEqual(count(),initial)
for(let i=0;i<4900;i++){
 const e=w.exchange
 if(i%97===11)for(const r of e.routes)e.amend(r,(r.id+i)%7,(r.id+i+2)%7,true,true,true)
 if(i%19===4){
  const r=e.routes[(i*13)%e.routes.length]
  r.paused=!r.paused
 }
 e.step(0,.91)
 if(i%35===0)assert.deepEqual(count(),initial)
 if(i===500||i===3400){
  const stored=JSON.parse(JSON.stringify(w.data()))
  w=newRealm(stored)
  assert.equal(w.cache.size,0)
  assert.deepEqual(count(),initial)
  assert.equal(w.exchange.charts.size,46)
 }
}
const tally=w.m.trade
assert(tally.voyages>500&&tally.hauls>1200)
assert.equal(tally.sales,0)
assert(tally.ledger.length<=12)
for(const r of [...w.exchange.routes])assert(w.exchange.close(r))
assert.deepEqual(count(),initial)
assert.equal(w.exchange.routes.length,0);assert.equal(w.exchange.charts.size,0)
console.log('24 ports, 46 routes, two reloads, schedule changes and full recall',JSON.stringify({voyages:tally.voyages,hauls:tally.hauls,initial,final:count()}))
