// Views built in an isolated browser profile. Credits here are only a test fixture.
const run=require('./fixture.cjs')
run(async({p,ev,open,shot,assert})=>{
 await open('endless')
 await ev(()=>{timeLock=1;seasonLock=0;time=.3;camera(1)})
 await shot('航海起点',400)
 const names=await ev(()=>{
  const w=arch.world
  const reach=[[0,0]]
  for(let j=1;j<121&&reach.filter(Boolean).length<7;j++){
   for(const [x,z] of [[j,0],[0,j],[-j,0],[0,-j]]){
    w.give(...w.price())
    const e=w.unlock(x,z)
    if(e)throw Error(e)
    const i=OR.biome(x,z,w.m.seed)
    if(!reach[i])reach[i]=[x,z]
   }
  }
  window.reach=reach
  enterLens();$('#lensbar').hidden=true
  return OR.climates.map(c=>c[0])
 })
 assert.equal(names.length,7)
 for(let k=1;k<names.length;k++){
  const report=await ev(k=>{
   arch.setHome(...reach[k])
   timeLock=1;seasonLock=k===6?3:k===3?2:0;time=.79
   const s=arch.active(0,0),info=s.v.info
   const attr=s.water.attributes.dye
   let seam=0
   for(let j=0;j<OR.W;j++)for(const i of [j,j*OR.W,OR.SPAN*OR.W+j,(j+1)*OR.W-1])seam+=V().fromBufferAttribute(attr,i).length()
   target.set(info.x0+.65,1.05,info.z0+.44);center.copy(target);zoom=2.12;pitch=.469;yaw=-.358
   birdPos.copy(nest);camera(1);clearTimeout(toast);$('#note').style.opacity=0
   return [s.q.x,s.q.z,info.i,seam,renderer.info.memory.geometries]
  },k)
  assert.equal(report[2],k);assert.equal(report[3],0)
  await shot(names[k],440)
  console.log(names[k],report)
 }
 await ev(()=>{arch.setHome(0,0);clearTimeout(toast);$('#note').style.opacity=0;seasonLock=0;zoom=.65;pitch=.763;yaw=.45;camera(1)})
 await shot('四方开海',380)
 const result=await ev(()=>{
  leaveLens()
  target.set(7,0,.28);center.copy(target);camera(1)
  const a=V(6.83,0,.224).project(cam),p=V(6.83,0,.224)
  const grid=()=>arch.sectors.get('1,0').rocks.geometry
  seasonLock=0;skyTime();arch.frame()
  const t0=grid().attributes.color.array.slice()
  seasonLock=3;skyTime();arch.frame()
  const white=grid().attributes.color.array.slice()
  arch.panFinish()
  seasonLock=0;skyTime();arch.frame()
  const t1=grid().attributes.color.array
  const b=V(-5.17,0,.224).project(cam)
  const phase=sea.uniforms.shift.value
  return [arch.origin.x,Math.abs(-5.17+phase.x-p.x),a.distanceTo(b),t1.every((v,i)=>t0[i]===v),white.some((v,i)=>t1[i]!==v)]
 })
 console.log('Edge pan, wave phase and season roundtrip',result)
 assert.equal(result[0],1);assert(result[1]<1e-6&&result[2]<1e-6);assert(result[3]&&result[4])
},1360,820)
