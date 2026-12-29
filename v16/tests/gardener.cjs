const run=require('./fixture.cjs')
run(async({p,open,ev,assert})=>{
 await open('endless')
 const setup=await ev(()=>{
  arch.world.unlock(1,0);arch.refill();switchPlan(true);zoom=1.42;target.set(5.808,0,1);camera(1)
  for(const x of [5.47,6.49])for(let j=0;j<2;j++){
   arch.startDrop(x,1,'basalt');if(mound)arch.rise(.63)
  }
  arch.plant(5.47,1,'pine');return [arch.m.grove,arch.m.wallet[1],arch.m.score]
 })
 const tap=async(x,z)=>{
  const pt=await ev(([x,z])=>{const q=V(x,H(x,z),z).project(cam);return [(q.x+1)*innerWidth/2,(1-q.y)*innerHeight/2]},[x,z])
  await p.mouse.click(...pt)
 }
 await p.click('#build');await p.click('#manageWork');await tap(5.47,1)
 await p.click('[data-graft="cherry"]')
 const s=await ev(()=>[species[0],arch.m.grove,arch.m.wallet[1],arch.m.score])
 assert.deepEqual(s,['cherry',setup[0],setup[1]-1,setup[2]])
 await p.click('#build');await p.click('#manageWork');await tap(5.47,1)
 await p.click('#moveTree');await tap(6.49,1)
 let data=await ev(async()=>{
  await arch.save()
  return [arch.origin.trees.length,arch.world.tile(1,0).trees[0]?.[2],arch.m.grove,arch.m.wallet[1],arch.m.score]
 })
 assert.deepEqual(data,[0,...s])
 await p.reload();await p.waitForFunction(()=>typeof last==='number'&&last&&arch?.inited)
 assert.deepEqual(await ev(()=>[arch.origin.trees.length,arch.world.tile(1,0).trees.length,species[0]]),[0,1,'cherry'])
 console.log('Species change, cross-sector transplant, no duplicate earnings and reload OK')
})
