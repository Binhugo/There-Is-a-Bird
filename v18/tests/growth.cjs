// Disposable browser profile. Override wall time only, never the simulation clock.
const run=require('./fixture.cjs'),path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url')
const source=pathToFileURL(path.resolve(__dirname,'../index.html')).href
run(async({p,open,ev,assert,pageUrl})=>{
 p.setDefaultTimeout(45000)
 const visit=async(mode,offset=0)=>{
  await p.goto('about:blank')
  await p.addInitScript(t=>{globalThis.wall=t;Date.now=()=>globalThis.wall},1800000000000+offset*1000)
  await open(mode,process.argv.includes('--packed')?pageUrl:source)
  await ev(()=>{if(!paused)pause()})
 }
 await visit('free')
 const first=await ev(()=>{
  build(.85,1,'rock');evolve(.7)
  plant(.85,1,0,'cherry');plant(1.2,1,0,'cherry');save()
  const fresh=Ecology.view()
  wall+=6*60000
  const young=Ecology.view()
  save()
  return [fresh[0].age,fresh[0].forest,young[0].age,young[1].forest]
 })
 assert.deepEqual(first.slice(0,2),[0,0])
 assert(first[2]>0&&first[2]<1&&first[3]>0&&first[3]<1)
 const cloud=fs.readFileSync(path.resolve(__dirname,'../tap-cloud.js'),'utf8')
 await p.addScriptTag({content:cloud.replace('return {available,inspect:', 'return {capture,merge,validateSave,available,inspect:')})
 assert.deepEqual(await ev(async()=>{
  const a=await TapCloud.capture(),b=structuredClone(a)
  b.maps.free.drops++
  b.maps.free.ecology.rows[0][0]=12
  const merged=TapCloud.merge(a,TapCloud.validateSave(b))
  const invalid=structuredClone(merged)
  invalid.maps.free.ecology.rows.pop()
  let rejected=false
  try{TapCloud.validateSave(invalid)}catch{rejected=true}
  return [merged.maps.free.ecology.rows[0][0],rejected]
 }),[12,true])
 await visit('free',8*3600)
 assert.deepEqual(await ev(()=>Ecology.view().map(t=>[t.age,t.forest])),[[1,1],[1,1]])
 assert.deepEqual(await ev(()=>{
  undo()
  const saved=JSON.parse(snapshot())
  const e=saved.ecology
  delete saved.ecology
  storeMap(saved)
  return [e.rows.length,e.rows[0][2],saved.plants.length]
 }),[1,0,1])
 // A legacy tree stays fully grown. Its report starts on first visit.
 await visit('free',9*3600)
 assert.deepEqual(await ev(()=>[Ecology.view()[0].age,Ecology.view()[0].forest,!!readLocal(key,null).ecology]),[1,0,true])
 await visit('story')
 assert.deepEqual(await ev(()=>{
  plant(.85,1,0,'cherry');plant(1.2,1,0,'cherry')
  wall+=600000
  const f=Ecology.view()[0].forest
  wall-=700000
  save()
  const d=JSON.parse(snapshot())
  d.ecology.rows[0][0]=-1
  return [f===Ecology.view()[0].forest,validate(d)===null]
 }),[true,true])
 await visit('isle-1')
 assert.deepEqual(await ev(()=>{plant(.85,1,0,'cherry');return [Ecology.view(),!!captureIsland().ecology]}),[[],false])
 await visit('endless')
 const check=await ev(async()=>{
  const w=arch.world
  w.unlock(1,0);arch.refill()
  const a=arch.origin,b=w.tile(1,0)
  for(const x of [5.5,6.5,10])w.plant(x,1,'cherry')
  arch.syncTrees()
  const funds=w.m.wallet.slice(),born=w.m.grove
  wall+=8*3600000
  const maturity=Ecology.view().map(t=>[t.wx,t.age,t.forest])
  Ecology.move(w,a,0,b,-1.4,1)
  arch.syncTrees()
  const moved=Ecology.view().map(t=>[t.wx,t.age,t.forest,t.i])
  await arch.save()
  const d=structuredClone(w.data()),round=new OR.Realm(0,homeFloor,d)
  const exact=JSON.stringify(round.tile(1,0).ecology)===JSON.stringify(b.ecology)
  const legacy=structuredClone(d)
  delete legacy.meta.ecoTime
  for(const sector of legacy.tiles)delete sector.ecology
  const old=new OR.Realm(0,homeFloor,legacy)
  Ecology.enter(old)
  const migrated=old.tile(1,0).ecology.rows
  d.tiles.find(t=>t.x===1).ecology.rows[0].pop()
  let rejected=false
  try{new OR.Realm(0,homeFloor,d)}catch{rejected=true}
  return {maturity,moved,exact,migrated,rejected,funds,after:w.m.wallet,born,now:w.m.grove}
 })
 assert.deepEqual(check.maturity,[[5.5,1,1],[6.5,1,1],[10,1,0]])
 assert.deepEqual(check.moved,[[6.5,1,1,0],[10,1,0,1],[10.6,1,0,2],[5.5,0,1,-1]])
 assert(check.exact&&check.rejected)
 assert.deepEqual(check.migrated,[[720,0,0],[720,0,1],[720,0,1]])
 assert.deepEqual(check.after,check.funds);assert.equal(check.born,check.now)
 await visit('endless',16*3600)
 assert.deepEqual(await ev(()=>Ecology.view().map(t=>[t.wx,t.age,t.forest])),[[6.5,1,0],[10,1,1],[10.6,1,1]])
 assert.deepEqual(await ev(()=>{
  const q=arch.world.tile(1,0)
  Ecology.graft(arch.world,q,1,'pine')
  arch.syncTrees()
  const result=Ecology.view()[1]
  return [result.k,result.age,result.forest,arch.m.wallet]
 }),['pine',0,1,check.funds])
 console.log('Ecology OK: old saves, offline growth, undo, clock rollback, trials, cross-sector forests, transplant, fade and graft')
},940,572).catch(e=>{console.error(e);process.exitCode=1})
