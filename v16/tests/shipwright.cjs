// A normal endless world with no grants or seeded inventory. The one-second
// clock omits travel animations. All coast, building, cargo and cost rules apply.
const run=require('./fixture.cjs')
run(async({open,p,ev,shot,assert})=>{
 p.setDefaultTimeout(45000)
 await open('endless')
 const record=await ev(async()=>{
  if(!paused)pause()
  const w=arch.world,e=w.exchange,s=e.guild,a=arch.origin,check=(b,msg)=>{if(!b)throw Error(msg)}
  check(w.m.wallet.join()==='18,6','Wrong starting supplies')
  const wait=(ready,what)=>{
   for(let i=0;i<=1800;i++){
    if(ready())return
    w.pulse(1)
   }
   throw Error(what+' '+JSON.stringify([w.m.wallet,s.active,e.routes,e.ports().map(q=>q.port.stock)]))
  }
  const afford=c=>wait(()=>w.funds(c),'insufficient funds')
  const lot=(x,z,k,material='sand')=>{
   x-=arch.ox;z-=arch.oz
   for(let j=0;j<10&&arch.space(x,z,k);j++){
    arch.startDrop(x,z,material)
    if(mound)arch.rise(.81)
   }
   if(arch.space(x,z,k))throw Error([x,z,k,arch.space(x,z,k)])
   afford(w.cost(k));arch.choose(k);arch.construct(x,z);check(building===null,'placement')
  }
  function island(x){
   afford(w.price());check(!w.unlock(x,0),'expansion')
   arch.setHome(x,0)
   const t=x*12,u=-Math.sign(x)
   lot(t+3.51*u,1.48,7)
   lot(t+4.62*u,2.93,x>0?21:22)
   return arch.origin
  }
  lot(3.12,1.38,7);lot(1.78,1.26,13)
  const b=island(1),c=island(-1)
  arch.setHome(0,0)
  lot(3.14,-.28,19);lot(1.86,-.21,16,'basalt')
  lot(.72,2.35,23);lot(2.13,2.71,17,'rock')
  lot(3.55,2.84,26);lot(4.31,1.36,24)
  check(Guild.equip(e,1,[1,0,1]),'rabbit')
  const journey=[]
  const start=(src,dest,out,back,store=false,ship=0)=>{
   afford(SeaTrade.cost)
   const err=e.commission(src,dest,out,back,store,true,false,ship)
   check(!err,err)
  }
  function job(type){
   const ports=type===3?[b,a,c]:[a,b]
   check(Guild.accept(e,type,ports.map(SeaTrade.id)),'accept')
   if(type===3){
    start(b,a,4,6,true,2)
    start(c,a,5,-1,true,2)
   }else if(type===2){
    start(a,b,6,1,false,0)
    start(b,a,4,-1,true,2)
    start(c,a,5,-1,true,2)
   }else start(a,b,0,1,false,0)
   wait(()=>!s.active,'contract '+type)
   for(const r of e.routes.slice())e.close(r)
   journey.push([type,s.seals,w.m.cycles])
  }
  job(0);job(1);job(3);job(2);job(3)
  check(!Guild.equip(e,4,[4,3,2]),'future cosmetics should stay locked')
  check(Guild.equip(e,4,[3,2,1]),'fox')
  job(0);job(2)
  check(Guild.equip(e,4,[4,3,2]),'sunset set')
  start(b,a,4,-1,true,2);start(c,a,5,-1,true,2)
  for(let i=0;i<3;i++){
   wait(()=>{
    for(const q of [a,b,c])Treasure.donate(e,q)
    return Treasure.quote(e,a).rows.every(o=>o.paid===o.n)
   },'donations '+i)
   afford(Treasure.stages[i].cost)
   check(Treasure.finish(e,a),'cannot build ship stage '+i)
  }
  for(const r of e.routes.slice())e.close(r)
  start(a,b,0,1,false,3)
  wait(()=>s.yard.charts===3,'travel seal')
  arch.syncBuildings();arch.refresh();arch.frame()
  await arch.save()
  return {journey,drops:w.m.drops,seconds:w.m.elapsed,crafted:s.crafted,charts:s.yard.charts,ship:e.routes[0].ship,rank:s.yard.level,wallet:w.m.wallet}
 })
 console.log('Ordinary endless economy to working flagship',JSON.stringify(record))
 assert.equal(record.rank,3);assert.equal(record.charts,3);assert.equal(record.ship,3)
 assert(record.crafted>=10);assert.equal(record.journey.length,7)
 await p.reload();await p.waitForFunction(()=>typeof arch==='object'&&arch?.inited&&last)
 await ev(()=>{if(!paused)pause();arch.shipyard()})
 assert.deepEqual(await ev(()=>[arch.m.trade.guild.yard.level,arch.m.trade.guild.yard.charts,arch.m.trade.guild.friend]),[3,3,4])
 await shot('七海航印')
})
