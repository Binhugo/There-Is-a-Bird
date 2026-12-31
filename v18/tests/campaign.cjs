// Full economic progression with no inventory grants. This uses the normal queue,
// flight, planting, construction and quest logic, with an accelerated virtual clock.
const run=require('./fixture.cjs')
run(async({open,ev,p,assert,shot})=>{
 p.setDefaultTimeout(60000)
 await open('endless')
 await ev(async()=>{
  await arch.save()
  // Stable climate order in this disposable browser only.
  if(!await TideStore.replace(new OR.Realm(167142,homeFloor)))throw Error('fixture')
 })
 await p.reload();await p.waitForFunction(()=>typeof last==='number'&&last>0&&arch?.inited)
 const initial=await ev(()=>arch.m.wallet.slice());assert.deepEqual(initial,[18,6])
 const stats=await ev(async()=>{
  const w=arch.world,m=w.m,been=[]
  if(!paused)pause()
  function afford(cost){
   for(let i=0;!w.funds(cost);i++){
    if(i===28)throw Error('cannot afford '+cost)
    arch.pulse(30)
   }
  }
  function trip(x,z,type,twig=false){
   const before=twig?m.grove:m.drops
   enqueue({x,z,type,twig})
   for(let i=0;i<350;i++){
    time+=.03;flight(.06);evolve(.06);arch.pulse(.03)
    if(!order&&phase==='idle'&&!mound)break
   }
   const after=twig?m.grove:m.drops
   if(after!==before+1)throw Error('trip failed '+JSON.stringify([x,z,type,phase,H(x,z),after,before]))
  }
  function find(test){
   for(let d=.0;d<1.31;d+=.15)for(const [x,z]of w.info(arch.origin).marks)
    for(let a=0;a<6.28;a+=.54){
     const px=x+d*cos(a),pz=z+d*sin(a)
     if(test(px,pz))return [px,pz]
    }
   throw Error('no site '+arch.origin.x+' '+test)
  }
  function buy(x,z){
   afford(w.price())
   const fail=w.unlock(x,z)
   if(fail)throw Error(fail)
   arch.setHome(x,z)
  }
  function found(force=false){
   const q=arch.origin,info=w.info(q),i=info.i
   if(!force&&w.jewels.has(i))return
   for(const [a,b]of info.marks){
    for(let n=0;n<7&&H(a,b)<.58;n++){
     if(m.breath>=w.dragonCost()&&!m.wind)arch.summon()
     trip(a,b,'sand')
    }
   }
   if(q.marks!==7)throw Error('missing mark '+i)
   const home=info.marks[2]
   const clear=(x,z)=>hypot(x-home[0],z-home[1])>1.29
   for(let j=0;j<2+i%3;j++){
    const [x,z]=find((x,z)=>clear(x,z)&&arch.canPlant(x,z))
    trip(x,z,OR.climates[i][2],true)
   }
   for(let k of [7,8]){
    afford(w.cost(k))
    arch.choose(k);arch.construct(...find((x,z)=>clear(x,z)&&!arch.space(x,z,k)))
   }
   if(!q.done)throw Error(info.name+' '+JSON.stringify(w.objectives(q)))
   afford(OR.wonderCost);arch.choose(-3);arch.erect(...find((x,z)=>!arch.checkWonder(x,z)))
   if(!w.jewels.has(i))throw Error('no wonder '+i)
   if(i===0)for(let i=0;i<2;i++){
    for(let n=2;n<=3;n++){
     afford(w.cost(7+i,n));if(!w.upgrade(q,i))throw Error('upgrade')
    }
   }
   been.push([info.name,m.score,m.drops,...m.wallet])
  }
  found()
  for(const [x,z]of OR.vec){buy(x,z);found()}
  for(let n=0;w.jewels.size<7&&n<50;n++){
   const options=new Map()
   for(const q of w.tiles.values())for(const [a,b]of OR.vec){
    const x=q.x+a,z=q.z+b
    if(w.adjacent(x,z))options.set(OR.key(x,z),[x,z])
   }
   const positions=[...options.values()].sort(([x,z],[a,b])=>hypot(x,z)-hypot(a,b))
   const pos=positions.find(([x,z])=>!w.jewels.has(OR.biome(x,z,m.seed)))||positions[0]
   buy(...pos);found()
  }
  for(let n=0;m.score<1710&&n<=55;n++){
   const x=max(...Array.from(w.tiles.values(),q=>q.z===0?q.x:0))+1
   buy(x,0)
  }
  arch.setHome(0,0);arch.refresh();await arch.save()
  window.growChain=()=>{
   // Add another five working shores. All use the same resource and construction rules.
   while(m.completed<12){
    const candidates=[]
    for(const q of w.tiles.values())if(q.done)for(const [a,b] of OR.vec){
     const x=q.x+a,z=q.z+b
     if(w.adjacent(x,z))candidates.push([x,z])
    }
    const pick=candidates.sort(([x,z],[a,b])=>hypot(x,z)-hypot(a,b))[0]
    if(!pick)throw Error('isolated')
    buy(...pick);found(true)
   }
   arch.setHome(0,0)
   afford(w.lampPrice(arch.origin))
  }
  return {been,score:m.score,fame:w.rank(),tiles:w.tiles.size,completed:m.completed,trees:m.grove,drops:m.drops,
   wallet:m.wallet,earned:m.earned,orders:m.orders,cycles:m.cycles,dragon:m.dragon,upgrades:m.upgrade,income:w.income()}
 })
 console.log('Campaign without credit',stats)
 assert(stats.been.length===7&&stats.completed===7&&stats.fame===5&&stats.score>=1700)
 assert(stats.upgrades===4&&stats.trees>=19&&stats.drops>20&&stats.orders>=2&&stats.dragon>=1)
 assert(stats.wallet.every(n=>n>=0))
 await ev(()=>arch.logbook());await shot('七海圆满')
 const before=await ev(()=>{
  panel.close()
  const w=arch.world
  if(w.ignite(w.tile(1,0)))throw Error('cannot skip departure')
  window.growChain()
  return [w.lit,arch.m.completed,w.lampPrice(arch.origin),arch.m.wallet]
 })
 assert.deepEqual(before.slice(0,3),[0,12,[48,12]])
 await p.click('#book');await p.click('.lampButton')
 assert(await p.locator('[data-tail="1"]').isDisabled())
 await p.click('#ignite')
 assert(await p.locator('[data-tail="1"]').isEnabled())
 assert(await p.locator('[data-tail="2"]').isDisabled())
 const lit=await ev(async()=>{
  panel.close()
  const w=arch.world
  if(w.lit!==1||w.ignite(arch.origin))throw Error('duplicate lamp')
  for(let i=1;i<12;i++){
   const next=[...w.tiles.values()].find(q=>q.done&&!q.lit&&OR.vec.some(([a,b])=>w.tile(q.x+a,q.z+b)?.lit))
   if(!next)throw Error('missing candidate')
   arch.setHome(next.x,next.z)
   for(let n=0;n<=30&&!w.funds(w.lampPrice(next));n++)arch.pulse(30)
   if(!w.ignite(next))throw Error(w.lampIssue(next))
  }
  arch.setHome(0,0);arch.syncLamps();arch.refresh()
  const breath=arch.m.breath
  arch.pulse(30)
  if(arch.m.breath!==min(12,breath+1))throw Error('no benefit')
  await arch.save()
  arch.lamps()
  return [w.lit,arch.litViews.length,arch.fireRoutes.length,arch.m.score,w.income(),w.m.wallet]
 })
 console.log('Twelve active shores',lit)
 assert(lit[0]===12&&lit[1]===9&&lit[2]===12)
 await p.click('[data-tail="4"]')
 await shot('万里灯路')
 await p.click('#lampNight')
 await ev(()=>{time=1.52;enterLens();$('#lensbar').hidden=true;pitch=.661;yaw=-.327;zoom=.65;target.set(-1.68,0,-1.62);center.copy(target);camera(1);clearTimeout(toast);$('#note').style.opacity=0})
 await shot('灯火连天',600)
 assert(await ev(()=>arch.lampThreads.visible&&arch.lampThreads.geometry.drawRange.count===1200))
 const trail=await ev(()=>[arch.m.gleam,arch.sparkFlight.count,arch.goldRoad.count])
 assert.deepEqual(trail,[4,40,600])
 await ev(()=>{changeTake('bird');focusTake.u=.465;focusTake.fixed=true})
 await shot('星河羽光',465)
 assert.equal(await ev(()=>arch.sparkFlight.count),36)
 await ev(()=>{leaveLens();arch.map()});await shot('远航归来')
 await ev(()=>{panel.close();return arch.save()})
 await p.reload();await p.waitForFunction(()=>typeof last==='number'&&last>0&&arch?.inited)
 assert.deepEqual(await ev(()=>[arch.world.rank(),arch.m.completed,arch.world.jewels.size,arch.m.score,arch.world.income(),arch.m.gleam,arch.world.lit]),[5,12,7,lit[3],lit[4],4,12])
 const ok=await ev(()=>{
  const src=structuredClone(arch.world.data())
  src.tiles.find(t=>t.x===0&&t.z===0).lit=false
  try{new OR.Realm(0,homeFloor,src);return false}catch{return true}
 })
 assert(ok)
 console.log('Seven wonders, top rank, recurring rewards, twelve real district objectives and persistent lights OK')
},1376,862)
