const run=require('./fixture.cjs')
run(async({open,p,ev,shot,assert})=>{
 await open('endless')
 p.setDefaultTimeout(35000)
 const stats=await ev(async()=>{
  const w=arch.world
  await TideStore.finish()
  w.give(5000,1234)
  for(let x of [0,-1,...Array.from({length:8},(_,i)=>i+1)])for(let z of [0,-1,1]){
   if(!x&&!z)continue
   const err=w.unlock(x,z)
   if(err)throw Error(err)
  }
  arch.refill()
  const visible=arch.sectors.size
  const anchor=arch.sectors.get('1,0')
  arch.setHome(1,0)
  const reused=arch.sectors.get('1,0')===anchor
  arch.setHome(0,0)
  function select(ring){
   continuous(true)
   outline=ring.map(([x,z])=>V(x,0,z))
   arch.captureZone()
  }
  function drop(){
   const task=order
   if(!task)throw Error('no target')
   order=null
   arch.startDrop(task.x,task.z,'rock')
   if(!mound)throw Error('no changes')
   arch.rise(.55);nextZone()
  }
  select([[5.24,5.24],[6.85,5.24],[6.85,6.85],[5.24,6.85]])
  let pts=zone.cells.slice(),n=0
  while(zone&&n<300){drop();n++}
  const seams=pts.filter(([x,z])=>H(x,z)<=.025).length
  const core=[[0,0,120,120],[1,0,0,120],[0,1,120,0],[1,1,0,0]].map(([x,z,i,j])=>arch.sectors.get(x+','+z).h.getX(i+j*121))
  select([[-15.9,-15.9],[15.9,-15.9],[15.9,15.9],[-15.9,15.9]])
  const wide=zone.total,t0=performance.now()
  for(let j=0;j<24;j++)drop()
  const dt=performance.now()-t0
  const diff=zone.left-zone.cells.filter(([x,z])=>H(x,z)<=.025).length
  continuous(false)
  const active=w.cache.size
  await arch.save()
  return {core,visible,reused,n,seams,active,wide,dt:Math.round(dt),diff}
 })
 console.log('9 sectors',stats)
 assert(stats.visible===9&&stats.reused&&stats.wide>70000&&stats.n<300)
 assert.equal(stats.diff,0);assert.equal(stats.seams,0);assert.equal(new Set(stats.core).size,1)
 const mem=await ev(async()=>{
  const w=arch.world
  for(const q of w.tiles.values()){
   const v=w.view(q)
   for(let k=363;k<OR.COUNT-363&&q.trees.length<42;k+=17){
    if(v.base[k]<.02)continue
    q.trees.push([(k%121-60)/10,(floor(k/121)-60)/10,['pine','maple','cherry'][k%3]])
   }
   w.mark(q)
  }
  await arch.save()
  const samples=[]
  for(let x of [1,2,3,4,5,6,7,6,5,4,3,2,1,0,1,2,3,4,5,6,7,6,5,4,3,2,1,0]){
   arch.setHome(x,0)
   animateWorld();skyTime();camera(1);renderer.render(scene,cam)
   samples.push([renderer.info.memory.geometries,w.cache.size,trees.length,arch.canopySet.length])
  }
  await arch.save()
  return {samples:[samples[0],samples[6],samples[13],samples.at(-1)],biggest:Math.max(...samples.map(r=>r[1])),
   delta:samples.at(-1)[0]-samples[13][0],trees:trees.length,instance:arch.batched,calls:renderer.info.render.calls}
 })
 console.log('28 shifts, grove batches and geometry retention',mem)
 assert(mem.biggest<=9);assert(mem.delta<=3);assert(mem.trees>50&&mem.instance===mem.trees)
 await p.reload();await p.waitForFunction(()=>typeof last==='number'&&last&&arch?.inited)
 assert.equal(await ev(()=>trees.length),mem.trees)
 console.log('Large draw zones, seam corners, reuse and reload OK')
},962,685)
