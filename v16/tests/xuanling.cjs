// The same cinematic double and cached clothing are reused on every replay.
const run=require('./fixture.cjs')
const {pathToFileURL}=require('node:url'),path=require('node:path')
run(async({ev,open,assert})=>{
 await open('story',pathToFileURL(path.resolve(__dirname,'../index.html')).href)
 const result=await ev(()=>{
  if(!paused)pause()
  let stage
  const film=makeDawn(s=>stage=s),reels=makeChronicle(stage,{style:{}})
  const {star,stone,ledge}=stage
  const guild=Wardrobe.current(),saved=guild.wear,owner=bird.dressed,original=renderer.render
  const shapes=star.upper.geometry===xuanling.upper&&star.lower.geometry===xuanling.lower&&
   star.upper.geometry===bird.upper.geometry&&star.pivot!==bird.pivot
  const v=V(),toStone=new T.Matrix4(),relative=new T.Matrix4(),frames=new Set()
  let eyes=0,checks=0,grip=Infinity,floor=Infinity,wet=Infinity,hand=Infinity
  const probe=(n,t)=>{
   if(n===-1){reels.clear();film(t,false)}else film(t,false,x=>reels.draw(n,x,false))
   frames.add(n)
   if(n===1){
    if(star.pivot.visible)throw Error('Unexpected bird in 女娃游海')
    return
   }
   if(!star.pivot.visible)throw Error('Missing actor '+n+' '+t)
   for(let i=0;i<3;i++){
    const part=star.activeFinery[i]
    if(star.finery.get(i*6+guild.wear[i])!==part||!part.root.visible)throw Error('Stale outfit')
   }
   if([...star.finery.values()].filter(p=>p.root.visible).length!==3)throw Error('Duplicate outfit')
   if(star.eyes.some(e=>e.iris.visible))eyes++
   checks++
   if(stone.visible)toStone.copy(stone.matrixWorld).invert()
   for(const part of star.activeFinery)part.root.traverseVisible(m=>{
    if(!m.isMesh)return
    const positions=m.geometry.attributes.position
    if(stone.visible)relative.multiplyMatrices(toStone,m.matrixWorld)
    for(let j=0;j<positions.count;j+=4){
     m.getVertexPosition(j,v).applyMatrix4(m.matrixWorld)
     if(n===0)wet=min(wet,v.y)
     if(n===-1&&t<=22.13)floor=min(floor,v.y-ledge)
     if(n===2&&t>=18.1)hand=min(hand,v.y-star.pivot.position.y)
     if(stone.visible)grip=min(grip,m.getVertexPosition(j,v).applyMatrix4(relative).length())
    }
   })
  }
  try{
   // Exercise the real shaders once for each shot, then sample the articulated
   // vertices of the same meshes between frames without waiting for the GPU.
   guild.wear=[5,4,2]
   for(const [n,t]of [[0,11],[1,20],[2,8.5],[2,19],[3,3.2],[4,14],[5,16],[6,23],[-1,21.29]])probe(n,t)
   renderer.render=s=>s.updateMatrixWorld(true)
   for(const k of [1,2,3,4,5,0]){
    guild.wear=[k,k,k]
    for(const t of [1,8,13,15.2,16,17.7,19.9])probe(0,t)
    for(const t of [6,8.5,11.8,18.2,20.3,23.1,25.5])probe(2,t)
    for(const t of [3.1,3.28,4.6,7.4,8.5,16,21.4])probe(3,t)
    for(const t of [8.2,11.1,14.55,25])probe(4,t)
    probe(5,17);probe(6,22)
    for(const t of [19.8,20.68,21.04,21.25,21.44,21.83,22,23.1,25.99])probe(-1,t)
   }
   return {shapes,frames:frames.size,checks,eyes,grip,floor,wet,hand,restored:star.dressed===0&&bird.dressed===owner}
  }finally{
   guild.wear=saved
   renderer.render=original
  }
 })
 console.log('玄翎 film poses, outfit swaps and clearance',result)
 assert(result.shapes&&result.restored&&result.frames===8)
 assert(result.checks>200&&result.eyes>0&&result.eyes<result.checks)
 assert(result.grip>1.1&&result.floor>0&&result.wet>0&&result.hand>0)
},640,400)
