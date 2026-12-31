// Full economy check with the standard 18 shells, six logs, no fixture supplies,
// ordinary building placement, and a simulated one-second active clock.
const run=require('./fixture.cjs')
run(async({p,open,ev,shot,assert})=>{
 await open('endless')
 const results=await ev(async()=>{
  if(!paused)pause()
  const w=arch.world,e=w.exchange,a=arch.origin
  if(w.m.wallet.join(',')!=='18,6')throw Error('Initial balance')
  const advance=()=>{time++;w.pulse(1)}
  const wait=check=>{for(let s=0;s<=1800;s++){if(check())return;advance()}throw Error('Production stalled '+JSON.stringify([w.m.wallet,a.port,e.routes]))}
  const afford=cost=>wait(()=>w.funds(cost))
  function lot(x,z,k,kind='sand'){
   const px=x-arch.ox,pz=z-arch.oz
   for(let n=0;n<9;n++){
    if(!arch.space(px,pz,k))break
    arch.startDrop(px,pz,kind);if(mound)arch.rise(.7)
   }
   const msg=arch.space(px,pz,k)
   if(msg)throw Error([x,z,k,msg])
   afford(w.cost(k))
   arch.choose(k);arch.construct(px,pz)
   if(building!==null)throw Error('Construction failed')
  }
  function sea(x){
   afford(w.price())
   const issue=w.unlock(x,0);if(issue)throw Error(issue)
   arch.setHome(x,0);return w.tile(x,0)
  }
  lot(3.12,1.38,7);lot(1.78,1.26,13)
  const b=sea(1);lot(8.41,1.48,7)
  const c=sea(-1);lot(-8.44,1.44,7)
  arch.setHome(0,0)
  lot(3.14,-.28,19);lot(1.86,-.21,16,'basalt');lot(.72,2.35,20)
  for(const q of [b,c]){
   afford(SeaTrade.cost)
   const msg=e.commission(a,q,0,e.special(q),false,true,true)
   if(msg)throw Error(msg)
  }
  // Use the island priority switch. Otherwise a busy fleet can take all the salt.
  arch.market(a,2)
  document.querySelector('#prioritizeOrder').click()
  panel.close()
  if(!a.port.priority)throw Error('Could not protect orders')
  const records=[]
  for(let i=0;i<4;i++){
   wait(()=>e.order(a).ready)
   if(!e.fulfill(a))throw Error('Order not paid')
   if(i!==2){
    wait(()=>e.project(a).ready)
    records.push({at:w.m.elapsed,level:a.port.rank,conditions:e.project(a).conditions})
    if(i<3&&!e.promote(a))throw Error('Promotion failed')
   }
  }
  arch.syncBuildings();arch.refresh();await arch.save()
  return {records,lev:a.port.rank,orders:a.port.orders,people:a.port.people,routes:e.routes.map(r=>r.trips),time:w.m.elapsed,earned:w.m.earned,shipSlots:e.town(a).slots,source:a.port.stock}
 })
 console.log('Three islands from ordinary income',JSON.stringify(results))
 assert.equal(results.lev,2);assert(results.routes.every(n=>n>0))
 assert(results.people>=4&&results.orders===4&&results.shipSlots>=3)
 await p.click('#tradeDesk')
 await p.locator('#promotePort').scrollIntoViewIfNeeded()
 await shot('有鸟焉-港口进阶')
 await p.click('#promotePort')
 await p.click('#panel .dialogHead button')
 assert.deepEqual(await ev(async()=>{
  arch.fleetFrame();await arch.save()
  const e=arch.world.exchange
  return [arch.origin.port.rank,e.project(arch.origin),arch.fleet.get(1).sail.geometry===junkParts().richSail]
 }),[3,null,true])
 await p.reload()
 await p.waitForFunction(()=>typeof arch==='object'&&arch?.inited&&last>0)
 assert.deepEqual(await ev(()=>[arch.origin.port.rank,arch.m.trade.routes.length,arch.origin.port.orders]),[3,2,4])
 await ev(()=>{if(!paused)pause();arch.visitShip(arch.m.trade.routes[0]);timeLock=2})
 await shot('有鸟焉-锦港帆船')
 console.log('From starting money to a silk harbour and two partners OK')
})

