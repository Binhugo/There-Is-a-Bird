// Artificial maximum-occupancy save, using the client's normal pack / validate /
// load path. Software rendering figures are diagnostic, not real device FPS.
const run=require('./fixture.cjs'),fs=require('node:fs'),path=require('node:path')
run(async({p,ev,open,assert,shot})=>{
 p.setDefaultTimeout(150000)
 await open('free')
 const size=await ev(()=>{
  const d=captureIsland(),places=[]
  for(let i=0;i<len;i++)if(canBuild(i)){
   d.fill[i]=.195-base[i]+.05*sin(i*.15)
  }
  d.journal.start=Array.from(d.fill)
  for(let j=0;j<45;j++)for(let i=0;i<45;i++){
   const x=(i-22)*.45,z=(j-22)*.45
   if(hypot(x,z)<10.19&&d.fill[index(x,z)])places.push([x,z])
  }
  const r=randFrom(71)
  for(let i=places.length-1;i>0;i--){const k=floor(r()*(i+1));[places[i],places[k]]=[places[k],places[i]]}
  d.plants=places.slice(0,600)
  d.species=d.plants.map((a,i)=>['pine','maple','cherry'][i%3])
  d.ecology={at:floor(Date.now()/1000),rows:d.plants.map(()=>[720,5400,1]),gone:[]}
  d.lots=places.slice(600,750).map(([x,z])=>[x,z,0,0])
  d.journal.trees=600;d.journal.startLots=d.lots.slice()
  d.drops=2401
  const raw=packedMap(d)
  if(!validate(upgradeMap(raw,mode)))throw Error('Invalid benchmark input')
  localStorage.setItem(key,JSON.stringify(raw))
  return [d.plants.length,d.lots.length,localStorage.getItem(key).length]
 })
 console.log('Fixed map benchmark, trees, buildings and full save bytes',size)
 assert.deepEqual(size.slice(0,2),[600,150])
 const start=Date.now()
 await p.reload()
 await p.waitForFunction(()=>typeof last==='number'&&last>0&&plants.length===600)
 console.log('Ready in',Date.now()-start,'ms')
 const frames=async()=>ev(async()=>{
  const start=performance.now();let count=0
  while(count<10){await new Promise(resolve=>requestAnimationFrame(resolve));count++}
  const ms=performance.now()-start
  const {calls,triangles}=renderer.info.render
  return {calls,triangles,geometries:renderer.info.memory.geometries,heapMB:Math.round(performance.memory?.usedJSHeapSize/1048576),ms:Math.round(ms/count),tier:PaintQuality.tier()}
 })
 console.log('Distant',await frames())
 await shot('east-load-distant')
 await ev(()=>{target.set(6,0,5);center.copy(target);zoom=4;camera(1)})
 console.log('Zoomed',await frames())
 await shot('east-load-near')
 const archive=await ev(()=>{
  save()
  const d=readMap(mode)
  East.snapshotBay()
  return [d.plants.length,d.lots.length,d.journal.start.length,JSON.parse(localStorage.getItem(key+'.landscape')).width,Ecology.capture().rows.length]
 })
 assert.deepEqual(archive,[600,150,130321,361,600])
 const src=fs.readFileSync(path.join(__dirname,'../tap-cloud.js'),'utf8')
 await p.addScriptTag({content:src.replace('return {available,inspect:', 'return {capture,available,inspect:')})
 const cloud=await ev(async()=>new Blob([JSON.stringify(await TapCloud.capture())]).size)
 console.log('Round-trip full grid including duplicate undo baseline, local snapshot and TapTap archive (bytes)',archive,cloud)
 assert(cloud<10000000)
},844,390,{isMobile:true,hasTouch:true}).catch(e=>{console.error(e);process.exitCode=1})
