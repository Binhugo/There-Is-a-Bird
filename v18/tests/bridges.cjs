const run=require('./fixture.cjs')
run(async({p,open,ev,shot,assert})=>{
 await open('endless')
 await ev(()=>{
  switchPlan(true);target.set(2.2,0,1);zoom=1.84;camera(1);timeLock=1;seasonLock=0
  window.riseAt=(x,z,n=3)=>{
   for(let j=0;j<n&&H(x,z)<.73;j++){arch.startDrop(x,z,'sand');if(mound)arch.rise(.61)}
  }
  for(let k=0;k<22;k++)arch.pulse(30)
  for(const pt of [[.59,1.44],[.96,.7],[1.31,1.03],[3.94,1.03],[4.29,.7],[4.52,1.5]])riseAt(...pt,4)
  arch.refresh()
 })
 const pixel=(x,z,y)=>ev(([x,z,y])=>{const v=V(x,y??H(x,z),z).project(cam);return [(1+v.x)*innerWidth/2,(1-v.y)*innerHeight/2]},[x,z,y])
 const tap=async(...coords)=>p.mouse.click(...await pixel(...coords))
 for(let [k,x,z]of [[7,.6,1.45],[8,4.23,.76]]){
  await p.click('#build');await p.click('[data-work="'+k+'"]')
  await tap(x,z)
  console.log('Lot',await ev(()=>[arch.origin.lots,building,$('#note').textContent]))
  assert.equal(await ev(()=>building),null)
 }
 const base=await ev(()=>arch.world.income())
 await p.click('#build');await p.click('#startLink')
 await tap(1.34,1.02)
 assert(await ev(()=>!!arch.firstPier))
 await p.mouse.move(...await pixel(3.86,1.01),{steps:4})
 console.log('Quote',await ev(()=>[$('#hover').textContent,arch.firstPier]))
 await tap(3.86,1.01);await p.click('#finishLink')
 const data=await ev(()=>[arch.world.markets.size,arch.roads.length,arch.ships.length,arch.world.income(),arch.origin.links])
 console.log('Port',data);assert.deepEqual(data.slice(0,3),[1,1,1]);assert.deepEqual(data[3],[base[0]+2,base[1]+1])
 await ev(()=>{
  switchPlan(false);target.set(2.44,.4,1.22);zoom=2.41;yaw=-.31;pitch=.534;camera(1)
  $('#note').style.opacity=0
 })
 await shot('飞虹商埠',510)
 const check=await ev(()=>{
  const v=V(),r=arch.ships[0].path
  let land=0
  for(let i=0;i<200;i++){r.getPointAt(i/200,v);if(H(v.x,v.z)>.026)land++}
  const old=arch.roads[0].model
  riseAt(.75,1,1)
  riseAt(1.32,1.02,1)
  riseAt(2.51,1,3)
  return [land,arch.roads[0].model!==old,arch.ships.length]
 })
 assert.deepEqual(check,[0,true,1])
 const res=await ev(()=>{
  const w=arch.world;let why=w.unlock(1,0)
  if(why)throw Error(why)
  arch.refill()
  for(const x of [5.3,6.7])for(let i=0;i<2;i++){
   arch.startDrop(x,-.28,'basalt');if(mound)arch.rise(.57)
  }
  const result=w.connect(5.3,-.3,6.7,-.3)
  arch.syncCrossings()
  const before=arch.roads.length;arch.setHome(1,0)
  return [result,before,arch.roads.length,arch.ships.length]
 })
 console.log('Cross-sector bridge',res);assert.deepEqual(res,[true,2,2,1])
 await ev(()=>arch.save());await p.reload();await p.waitForFunction(()=>typeof last==='number'&&last>0&&arch?.inited)
 assert.deepEqual(await ev(()=>[arch.roads.length,arch.ships.length,arch.world.markets.size]),[2,1,1])
 await ev(()=>{arch.setHome(0,0);switchPlan(true);target.set(2,0,1);zoom=1.57;camera(1)})
 await p.click('#build');await p.click('#manageWork')
 await tap(2.52,1,1.1)
 p.once('dialog',d=>d.accept());await p.click('#removeLink')
 assert.equal(await ev(()=>arch.roads.length),1)
 await ev(()=>{arch.manageLink(arch.roads[0])})
 p.once('dialog',d=>d.accept());await p.click('#removeLink')
 assert.deepEqual(await ev(()=>[arch.roads.length,arch.ships.length,arch.world.markets.size]),[0,0,0])
 console.log('Port, ship path, bridge, rebuild, transfer and salvage OK')
},1500,900)
