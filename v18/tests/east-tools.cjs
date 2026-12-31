const run=require('./fixture.cjs')
run(async({p,ev,open,assert,shot})=>{
 p.setDefaultTimeout(45000)
 await open('free')
 await p.click('#eastBook')
 assert.equal(await p.locator('.bayNames button:enabled').count(),6)
 await p.locator('.bayNames button').nth(2).click()
 assert(await ev(()=>target.x>8&&!panel.open&&storyRank()===0))
 const test=await ev(()=>{
  const boost=(x,z)=>{for(let i=0;i<9&&H(x,z)<.38;i++){build(x,z,'sand');evolve(.53)}}
  const old=[9.63,1.14],next=[-.46,9.77],site=[-9.81,-1.02]
  for(const a of [old,next,site])boost(...a)
  if(!validTree(...old))throw Error('first landing spot')
  plant(...old,0,'cherry')
  const t=Date.now();Date.now=()=>t+7400*1000
  ui();save()
  const age=Ecology.capture().rows[0][0]
  East.select('move');East.useTool(...old);East.useTool(...next)
  const moved=[...plants[0]],newAge=Ecology.capture().rows[0][0]
  undo()
  const returned=[...plants[0]],history=journal.steps.length
  East.select('dig')
  const h=H(...site)
  East.useTool(...site)
  const bottom=H(...site)
  undo()
  const restored=H(...site)
  East.select('move');East.useTool(...old);East.useTool(...next)
  East.snapshotBay()
  build(6,0,'basalt');evolve(.57)
  return {age,newAge,moved,returned,h,bottom,restored,history,final:drops}
 })
 console.log('far edits',test)
 assert.equal(test.age,720);assert.equal(test.newAge,test.age)
 assert.deepEqual(test.moved,[-.46,9.77]);assert.deepEqual(test.returned,[9.63,1.14])
 assert(test.bottom<0&&test.h>.2&&Math.abs(test.h-test.restored)<.00001)
 p.once('dialog',d=>d.accept())
 await p.click('#eastBook');await p.getByText('恢复留影',{exact:true}).click()
 await p.waitForFunction(n=>typeof last==='number'&&last>0&&drops===n-1,test.final)
 assert.deepEqual(await ev(()=>[plants[0],Ecology.capture().rows[0][0],journal.steps.length]),[test.moved,720,test.history+1])
 await p.click('#undo')
 assert.deepEqual(await ev(()=>plants[0]),test.returned)
 // Draw across two sectors in one gesture. Count every deposit only once.
 await ev(()=>{switchPlan(true);target.set(0,0,8.3);center.copy(target);zoom=2.8;camera(1)})
 await p.click('#auto')
 const pts=await ev(()=>[[-.53,7.72],[.53,7.72],[.53,8.93],[-.53,8.93],[-.53,7.72]].map(([x,z])=>{
  const q=V(x,0,z).project(cam);return [(1+q.x)*innerWidth/2,(1-q.y)*innerHeight/2]
 }))
 await p.mouse.move(...pts[0]);await p.mouse.down()
 for(const xy of pts.slice(1))await p.mouse.move(...xy,{steps:3})
 await p.mouse.up()
 const result=await ev(()=>{
  const cells=zone.cells.slice(),opened=new Set(cells.map(i=>gulf(pos.getX(i),pos.getZ(i))))
  for(let i=0;i<200&&zone;i++){flight(.1);evolve(.5)}
  return [zone?.total??0,opened.size,cells.every(i=>height[i]>.025),drops,journal.steps.filter(s=>s[2]>0).length]
 })
 assert.equal(result[0],0);assert.equal(result[1],2);assert(result[2]);assert.equal(result[3],result[4])
 await p.reload();await p.waitForFunction(()=>typeof last==='number'&&last>0)
 assert.equal(await ev(()=>drops),result[3])
 // Free creation allows closing an eye. The story protects the same channel.
 const unrestricted=await ev(()=>{
  const eye=seaEyes[0]
  for(let n=0;n<5&&H(...eye)<.1;n++){build(...eye,'rock');evolve(.54)}
  return H(...eye)
 })
 assert(unrestricted>.025)
 await open('story')
 const paths=await ev(()=>{
  const a=height.slice()
  build(0,6.57,'sand');evolve(.5)
  const fog=height.some((h,i)=>h!==a[i]&&sectors[i]>0)
  passage.cleared=3;ui()
  const eye=seaEyes[0]
  if(!Works.channel(eye))throw Error('no water')
  const pre=drops
  for(let i=0;i<12&&!East.blocked;i++){build(...eye,'basalt');evolve(.51)}
  return [fog,East.blocked,!!Works.channel(eye),H(...eye)<0,!auto,drops-pre,journal.steps.length===drops]
 })
 assert.deepEqual(paths.slice(0,5),[false,true,true,true,true]);assert(paths[6])
 console.log('snapshot, transplant, undo after restore, real two-sector brush, fog mask and last channel verified',result,paths)
},1190,745).catch(e=>{console.error(e);process.exitCode=1})
