const fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const [rules,trade]=Function(['frontier','treasure','league','trade'].map(n=>fs.readFileSync(path.join(__dirname,'..',n+'.js'),'utf8')).join('\n')+'\nreturn [OceanRules,SeaTrade]')()
const {Realm,key}=rules
const bed=(x,z)=>-.38,create=data=>new Realm(199,bed,data),r=create()
r.give(5000,2000)
const unlock=(w,x,z)=>{assert.equal(w.unlock(x,z),'');return w.tile(x,z)}
const a=r.tile(0,0),b=unlock(r,1,0),c=unlock(r,0,1),e=r.exchange
const raise=(w,x,z,k)=>{const p=w.brush(x,z,k);if(p)w.commit(p)}
const add=(x,z,k,h='rock')=>{
 for(let i=0;i<3&&r.at(x,z)<.05;i++)raise(r,x,z,h)
 assert(r.build(x,z,k,0))
}
add(2,0,7);add(10,0,7)
assert.equal(e.ports().length,2)
assert.deepEqual(a.port.stock,[4,0,0,0,0,0,0]);assert.deepEqual(b.port.stock,[0,4,0,0,0,0,0])
add(1,3,13,'sand');add(-2,1,16,'basalt');add(-1,0,17)
assert.equal(e.town(a).capacity,30)
assert.deepEqual(e.production(a),[4,0,0,2,0,0,0])
add(3,-3,14);add(-4,2,15)
r.plant(3.4,-3,'cherry');r.plant(-4,2.5,'pine')
assert.deepEqual(e.production(a),[4,2,2,2,0,0,0])
const first=r.m.wallet[0],cache=r.cache.size
assert.equal(e.commission(a,b,0,1,true,false),'')
const line=e.routes[0],path1=e.charts.get(line.id).path
assert.equal(r.cache.size,cache)
assert.equal(a.port.stock[0],2);assert.equal(r.m.wallet[0],first-6)
assert.equal(e.commission(a,b,0,1,true),'已有相同航向的商船')
assert(!e.issue(b,a))
assert(path1.length>3)
for(let i=0;i<300;i++){
 const [x,z]=trade.cursor(path1,i/299)
 assert(r.locate(x,z)&&r.at(x,z)<0,'ship crossed land')
}
const sec=e.seconds(line)
r.pulse(sec/2)
const data=structuredClone(r.data()),copy=create(data)
assert.equal(copy.m.trade.routes[0].progress,.5)
assert.equal(copy.exchange.charts.size,1)
assert.deepEqual(copy.tile(0,0).port.stock,a.port.stock)
for(const w of [r,copy]){
 const x=w.exchange,route=x.routes[0]
 w.pulse(sec/2)
 assert.equal(w.tile(1,0).port.stock[0],2)
 assert.equal(w.tile(1,0).port.stock[1],2)
 assert.equal(route.reverse,true)
 assert(x.order(w.tile(1,0)).ready===false)
 w.pulse(sec)
 assert.equal(route.trips,1);assert(route.paused);assert.equal(x.b.hauls,4)
 assert.equal(w.tile(0,0).port.stock[1],2)
}
assert.deepEqual(r.m.trade,copy.m.trade)
r.pulse(30-r.m.rot)
assert(e.order(b).ready)
assert(e.fulfill(b));assert(!e.fulfill(b));assert.equal(e.b.orders,1)
assert(e.close(line));assert(!e.close(line))
const stock=a.port.stock[0]
assert.equal(e.commission(a,b,0,1,false),'')
const t=e.routes[0],unit=e.price(b,0),cargo=t.qty
assert.equal(t.price,unit)
e.close(t);assert.equal(a.port.stock[0],stock)
assert.equal(e.commission(a,b,0,1,false),'')
const u=e.routes[0]
u.paused=true;r.pulse(1);assert.equal(u.progress,0)
u.paused=false;r.pulse(e.seconds(u))
assert.equal(u.revenue,unit*cargo);assert.equal(e.b.sales,unit*cargo)
assert(r.retire(b,0));r.pulse(2);assert(e.charts.get(u.id).msg);assert.equal(u.progress,0)
const onShip=u.qty
e.close(u)
assert(b.port.stock[1]>=onShip)
const before=b.port.stock[1]
add(10,0,7);assert.equal(b.port.stock[1],before,'pier may not farm starting goods')
add(2,-1,20);add(2,-2,18);add(-4,-2,19)
assert.equal(e.town(a).slots,2);assert.equal(e.town(a).range,3)
a.port.auto=true;a.port.keep=3
const sales=e.b.sales
r.pulse(90)
assert(e.b.sales>sales&&a.port.people>0)
for(const mutate of [d=>d.tiles[0].port.stock[1]=-10,d=>d.meta.trade.routes[0].out=7,d=>d.meta.trade.routes[0].b='7,4',d=>d.tiles[0].coat=rules.encode([7]),d=>d.meta.trade.routes[0].progress=-1]){
 const f=structuredClone(data);mutate(f);assert.throws(()=>create(f))
}
const old=structuredClone(data);delete old.meta.trade;for(const q of old.tiles){delete q.port;delete q.coat}
const legacy=create(old)
assert.equal(legacy.exchange.ports().length,2);assert.equal(legacy.exchange.routes.length,0)
assert.equal(legacy.tile(0,0).port.stock[0],4)
// A man-made breakwater across two sectors must actually suspend the route.
const wall=create();wall.give(2500,150);const start=wall.tile(0,0),end=unlock(wall,1,0)
wall.build(0,0,7,0);wall.build(11,0,7,0)
const sea=wall.exchange;assert(!sea.commission(start,end,0,1,false))
const trip=sea.routes[0],original=sea.charts.get(trip.id).path
for(let j=-6;j<=6;j+=.25)for(let n=0;n<3;n++)raise(wall,4,j,'basalt')
wall.pulse(.1)
assert(sea.charts.get(trip.id).msg)
assert.equal(trip.qty,2);assert.equal(trip.progress,0)
unlock(wall,0,1);unlock(wall,1,1);wall.pulse(.2)
assert(sea.charts.get(trip.id).path?.length>original.length)
assert(trip.progress>0)
console.log('7 goods · 14 commercial lots · stocks, orders, locked prices, ship holds, imports, detours and route suspension OK')
