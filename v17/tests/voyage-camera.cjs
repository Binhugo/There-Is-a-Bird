const run=require('./fixture.cjs')
run(async({open,ev,p,assert,shot})=>{
 await open('endless')
 const route=await ev(()=>{
  if(!paused)pause()
  const w=arch.world,e=w.exchange
  w.give(750,280)
  for(let i=1;i<6;i++)if(w.unlock(i,0))throw Error('failed opening sea')
  const a=arch.origin,b=w.tile(5,0)
  for(const x of [2,58]){
   for(let i=0;i<4&&w.at(x,2.1)<.18;i++)w.commit(w.brush(x,2.1,'sand'))
   w.build(x,2.1,7,0)
  }
  w.build(2,-1,19,0);w.upgrade(a,1);w.upgrade(a,1)
  arch.refill()
  const msg=e.commission(a,b,0,e.special(b),false)
  if(msg)throw Error(msg)
  const r=e.routes[0]
  arch.visitShip(r)
  return [r.id,e.seconds(r),e.charts.get(r.id).path.length]
 })
 const [id,seconds]=route
 const trip=await ev(seconds=>{
  const e=arch.world.exchange,r=e.routes[0],stops=new Set()
  let step=0,prev=V(),absPos=V(),lost=0,cached=0
  for(let k=0;k<20*seconds+4;k++){
   arch.pulse(.1);arch.fleetFrame();camera(.1)
   const boat=arch.fleet.get(r.id).root
   if(!boat.visible||!arch.chasing)lost++
   absPos.set(boat.position.x+arch.ox,0,boat.position.z+arch.oz)
   if(k)step=max(step,absPos.distanceTo(prev))
   prev.copy(absPos);stops.add(arch.origin.x)
   cached=max(cached,arch.world.cache.size)
  }
  return {step,stops:[...stops],cached,lost,home:arch.origin.x,trips:r.trips,sales:r.revenue}
 },seconds)
 console.log('Five-sector continuous follow',route,trip)
 assert.equal(trip.lost,0);assert.equal(trip.trips,1);assert.equal(trip.home,0);assert.equal(trip.stops.length,6)
 assert(trip.sales>0&&trip.step<.24&&trip.cached<=3)
 await p.click('#home')
 assert.equal(await ev(()=>arch.chasing),null)
})

