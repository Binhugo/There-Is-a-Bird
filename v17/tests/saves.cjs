const run=require('./fixture.cjs')
run(async({p,ev,open,b,pageUrl,assert})=>{
 await open('endless')
 await ev(()=>arch.save())
 const second=await p.context().newPage()
 await second.goto(pageUrl+'#endless')
 await second.waitForFunction(()=>typeof last==='number'&&last&&arch?.inited)
 const ok=await ev(async()=>{
  arch.startDrop(.85,1,'rock');arch.rise(.7)
  return [await arch.save(),arch.m.drops,arch.m.wallet]
 })
 assert(ok[0]&&ok[1]===1)
 const stale=await second.evaluate(async()=>{
  arch.startDrop(2.5,1,'sand');arch.rise(.7)
  const success=await arch.save()
  return [success,!$('#vaultFlag').hidden,arch.world.dirty.size]
 })
 console.log('Stale window save',stale);assert.deepEqual(stale,[false,true,1])
 await second.close();await p.reload()
 await p.waitForFunction(()=>typeof last==='number'&&last&&arch?.inited)
 assert.equal(await ev(()=>arch.origin.marks),1)
 assert.deepEqual(await ev(()=>arch.m.wallet),ok[2])
 const invalid=await ev(()=>{
  const orig=arch.world.data(),reject=fn=>{
   const d=structuredClone(orig);fn(d)
   try{new OR.Realm(0,homeFloor,d);return false}catch{return true}
  }
  return [d=>d.meta.wallet=[-1,4],d=>d.tiles[0].delta='=',d=>d.tiles.push(d.tiles[0]),
   d=>d.meta.home=[1,3],d=>d.tiles[0].wonder=[1,2,3],d=>d.tiles[0].links=[[1,1,100,100]],
   d=>d.tiles[0].lots=[[0,0,-1,0,1]],d=>d.tiles[0].trees=[[0,0,'oak']]].every(reject)
 })
 assert(invalid)
 const alt=await b.newContext()
 await alt.addInitScript(()=>Object.defineProperty(window,'indexedDB',{value:undefined}))
 const altPage=await alt.newPage()
 await altPage.goto(pageUrl+'#endless')
 await altPage.waitForFunction(()=>typeof last==='number'&&last>0&&arch?.inited)
 const fallback=await altPage.evaluate(async()=>{
  arch.startDrop(.85,1,'rock');arch.rise(.66)
  return [TideStore.backend(),await arch.save()]
 })
 assert.deepEqual(fallback,['本地紧凑存储',true])
 await altPage.reload();await altPage.waitForFunction(()=>typeof last==='number'&&last>0&&arch?.inited)
 assert.equal(await altPage.evaluate(()=>arch.origin.marks),1)
 const limited=await altPage.evaluate(async()=>{
  const put=Storage.prototype.setItem
  Storage.prototype.setItem=()=>{throw Error('quota fixture')}
  arch.startDrop(1,1,'rock');if(mound)arch.rise(1)
  const failed=await arch.save(),warn=!$('#vaultFlag').hidden
  Storage.prototype.setItem=put
  const saved=await arch.save()
  return [failed,warn,saved,$('#vaultFlag').hidden]
 })
 console.log('Quota warning and recovery',limited);assert.deepEqual(limited,[false,true,true,true])
 await alt.close()
 console.log('Stale-tab guard, invalid imports and no-IndexedDB fallback OK')
})
