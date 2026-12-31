const run=require('./fixture.cjs')
run(async({open,ev,assert,p})=>{
 await open('endless')
 const before=await ev(()=>{
  if(!paused)pause()
  arch.startDrop(5.94,.26,'basalt');arch.rise(.163)
  arch.map(1,0)
  return [mound.t,arch.world.tiles.size,arch.m.wallet]
 })
 assert(before[0]>0&&before[0]<1)
 await p.click('#openSector')
 const state=await ev(async()=>{
  if(!mound||!arch.pendingRelocate)throw Error('pending flight')
  arch.rise(.61);arch.frame()
  const s=arch.sectors.get('0,0'),t=arch.sectors.get('1,0')
  await arch.save()
  return [arch.center,arch.m.drops,s.h.getX(63*121+120),t.h.getX(63*121),
   Array.from({length:121},(_,i)=>s.h.getX(i*121+120)===t.h.getX(i*121)).every(Boolean)]
 })
 console.log('Opening before a stone settles',before,state)
 assert.deepEqual(state.slice(0,2),[[1,0],1])
 assert(state[2]===state[3]&&state[2]>.025&&state[4])
 await p.reload();await p.waitForFunction(()=>typeof last==='number'&&last>0&&arch?.inited)
 assert(await ev(()=>arch.origin.x===1&&arch.m.drops===1&&H(-6,.3)>.025))
 console.log('Purchase during animated shoal, deferred relocation and border reload OK')
})
