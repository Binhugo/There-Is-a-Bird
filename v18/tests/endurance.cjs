// Independent large IndexedDB round trip with normal costs and simulated tides.
const run=require('./fixture.cjs')
run(async({p,ev,assert,open,shot})=>{
 p.setDefaultTimeout(95000)
 await open('endless')
 const start=await ev(async()=>{
  const w=arch.world
  if(!paused)pause()
  await arch.save()
  const t=performance.now()
  const warm=new Set(['0,0'])
  for(let x=1;x<1005;x++){
   const price=w.price()
   let n=0
   while(!w.funds(price)&&n++<28)w.pulse(30)
   const why=w.unlock(x,0)
   if(why)throw Error(x+' '+why)
   if(x%29===0){
    const info=w.info(w.tile(x,0))
    for(const [a,b]of info.marks)w.commit(w.brush(x*12+a,b,'basalt'))
   }
   if(x%8===0)w.evict(warm)
  }
  arch.setHome(1004,0)
  const v=w.info(arch.origin).marks[0]
  arch.startDrop(...v,'basalt');arch.rise(.75)
  arch.origin.alias='千帆港';arch.origin.starred=true;w.mark(arch.origin)
  if(!await arch.save())throw Error('save failed')
  return {tiles:w.tiles.size,score:w.m.score,balance:w.m.wallet,drops:w.m.drops,elapsed:Math.round(performance.now()-t),backend:TideStore.backend(),size:JSON.stringify(w.data()).length,marks:arch.origin.marks}
 })
 console.log('1005 districts written',start)
 assert.equal(start.tiles,1005);assert.equal(start.backend,'IndexedDB')
 await p.reload({timeout:95000});await p.waitForFunction(()=>typeof last==='number'&&last>0&&arch?.inited,null,{timeout:95000})
 const res=await ev(()=>{
  const w=arch.world
  return [w.tiles.size,w.m.score,w.m.wallet,w.m.drops,arch.origin.x,arch.origin.alias,arch.origin.starred,arch.origin.marks,w.cache.size,arch.sectors.size]
 })
 console.log('Thousandth port restored',res)
 assert.deepEqual(res,[1005,start.score,start.balance,start.drops,1004,'千帆港',true,start.marks,2,2])
 await p.click('#expand');await p.click('#jumpIndex')
 await p.fill('#findPort','1004,0')
 assert.equal(await p.locator('.portLine').count(),1)
 await p.click('.portMap')
 await shot('千帆港')
 await p.click('#mapBase')
 await p.click('#openSector')
 assert.equal(await ev(()=>arch.origin.x),0)
 await ev(()=>arch.save())
 console.log('Large browser world, real storage, index and return OK')
},1192,786)
