const run=require('./fixture.cjs')
run(async({p,open,ev,assert,shot})=>{
 await open('endless')
 const values=await ev(()=>{
  if(!paused)pause()
  timeLock=1;seasonLock=0
  const w=arch.world,q=arch.origin
  const terms=['rock','sand','basalt']
  const deep=terms.map(t=>w.power(t)*w.relief(t,-.5)),shoal=terms.map(t=>w.power(t)*w.relief(t,-.19))
  const tests=terms.map(k=>w.brush(.85,1,k))
  const area=tests.map(b=>b.changes.values().next().value.length)
  const ores=terms.map(kind=>{provision({type:kind});return [stone.geometry.uuid,stone.geometry.attributes.position.count]})
  const bed=terms.map((kind,i)=>{
   const x=i*2+.42,z=2.38
   for(let j=0;j<5&&w.at(x,z)<.101;j++){arch.startDrop(x,z,kind);if(mound)arch.rise(.59)}
   return w.exchange.ground(q,x,z)
  })
  const baked=JSON.parse(JSON.stringify(w.data()))
  const x=new OR.Realm(0,homeFloor,baked)
  return {deep,shoal,area,ores,bed,saved:terms.map((k,i)=>x.exchange.ground(x.tile(0,0),i*2+.42,2.38))}
 })
 const {deep,shoal,area,ores,bed,saved}=values
 console.log('Material effects',JSON.stringify({deep,shoal,area,bed,saved}))
 assert(deep[2]>shoal[2]&&deep[2]>2*deep[0]&&shoal[1]>deep[1]&&deep[0]===shoal[0])
 assert(area[1]>area[0]&&area[0]>area[2])
 assert.equal(new Set(ores.map(r=>r[0])).size,3)
 assert.deepEqual(bed,[1,2,3]);assert.deepEqual(bed,saved)
 for(const [key,label]of [['rock','石子'],['sand','海沙'],['basalt','玄石']]){
  await ev(k=>{
   if(frameMode)leaveLens()
   pickTool(k,false);enterLens();$('#lensbar').hidden=true
   changeTake('bird');focusTake.fixed=true;focusTake.u=.383
  },key)
  await p.waitForTimeout(400)
  assert(await ev(k=>actorBird.stone.geometry===mineral(k).geo&&actorBird.falling.geometry===mineral(k).geo,key))
  await shot('精卫衔'+label,200)
 }
 await ev(()=>leaveLens())
 console.log('Three distinct mineral meshes and material-specific shoreline data OK')
},1310,810)
