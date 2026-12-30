// Sample the actual deformed vertices in source or the offline release (--packed).
// The fixture launches a fresh browser profile. No game data is written outside it.
const run=require('./fixture.cjs'),path=require('node:path'),{pathToFileURL}=require('node:url')
run(async({open,pageUrl,ev,assert})=>{
 await open('free',process.argv.includes('--packed')?pageUrl:pathToFileURL(path.resolve(__dirname,'../index.html')).href)
 const all=process.argv.includes('--all')
 const stats=await ev(all=>{
  if(!paused)pause()
  // Run the real encounter, including its camera-relative dragon transform.
  let movie,stageSet
  makeDawn(o=>stageSet=o)
  const direct=makeChronicle(stageSet,document.createElement('div')),factory=makeYinglong
  try{
   makeYinglong=parent=>(movie=factory(parent))
   direct.draw(5,0,false)
  }finally{makeYinglong=factory}
  const p=V(),q=V(),scenery=fixedScene.geometry.attributes.position
  const down=new T.Raycaster(V(),V(0,-1,0))
  fixedScene.updateMatrixWorld(true)
  const heightMap=new Float32Array(301*301)
  const at=(x,z)=>(150+Math.round(z*24))*301+150+Math.round(x*24)
  for(let i=0;i<scenery.count;i++){
   const k=at(scenery.getX(i),scenery.getZ(i))
   for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
    const j=k+a+301*b
    heightMap[j]=max(heightMap[j],scenery.getY(i))
   }
  }
  // Always exercise the shipped combination plus every alternate part.
  const results=[],looks=all?Array.from({length:16},(_,i)=>[i>>2,i%4]):[[3,0],[0,0],[1,1],[2,2],[3,3]]
  for(const [style,paw] of looks)for(const shot of ['flight','rain','chapter']){
   const chapter=shot==='chapter',actor=chapter?movie:dragon
   actor.setLook(style,paw)
   const {root,joints}=actor,centres=joints.map(()=>V()),radii=[]
   const trunk=root.children.find(m=>m.isMesh&&m.geometry.attributes.uv&&m.geometry.attributes.position.count%joints.length===0)
   const rings=trunk.geometry.attributes.position,stride=rings.count/joints.length
   const info={style:'ABCD'[style]+'+'+paw,shot,wing:0,claw:0}
   const test=(key,gap,limit,section)=>{
    let x=info[key]
    if(!x)x=info[key]={n:0,d:Infinity}
    if(gap<limit)x.n++
    if(gap<x.d){x.d=gap;x.t=t;x.part=part+(section!=null?' vs joint '+section:'');x.xyz=p.toArray().map(a=>+a.toFixed(3))}
   }
   let t,part
   // Cover a complete circuit, the director's call and every encounter shot.
   const n=chapter?168:shot==='rain'?54:148
   for(let k=0;k<=n;k++){
    const u=k/n
    if(chapter){
     t=(Reels[5].seconds-.001)*u
     direct.draw(5,t,false)
    }else{
     t=tau/.32*(shot==='rain'?.38+.218*u:u)
     actor.update(shot==='rain'?u:0,t)
    }
    if(!root.visible||actor.wing!==style||actor.claw!==paw)throw Error('Missing or mismatched actor in '+shot)
    // SkinnedMesh refreshes the attached bind inverse in updateMatrixWorld.
    root.parent.updateWorldMatrix(true,false)
    root.updateMatrixWorld(true)
    const scale=root.matrixWorld.getMaxScaleOnAxis()
    joints.forEach((joint,i)=>{
     centres[i].setFromMatrixPosition(joint.matrixWorld)
     if(!k)radii[i]=q.fromBufferAttribute(rings,i*stride).distanceTo(joint.position)*scale
    })
    let wings=0,feet=0
    root.traverseVisible(slot=>{
     const foot=slot.name==='YingClaw'
     if(!foot&&slot.name!=='YingWings')return
     if(foot)feet++
     slot.traverseVisible(m=>{
      if(!m.isMesh||(!foot&&!m.isSkinnedMesh))return
      if(m.isSkinnedMesh)m.skeleton.update()
      if(!foot)wings++
      const anchor=foot?(slot.userData.rear?39:14):joints.indexOf(slot.parent.parent)
      if(anchor<0)throw Error('Missing shoulder')
      part=foot?(slot.userData.rear?'hind':'fore')+slot.userData.side:'wing'+wings
      const count=m.geometry.attributes.position.count,step=foot?79:23
      // A changing stride offset samples both edge and centre vertices over time.
      for(let j=(k*7)%min(count,step);j<count;j+=step){
       m.getVertexPosition(j,p).applyMatrix4(m.matrixWorld)
       if(!Number.isFinite(p.x+p.y+p.z))throw Error('Invalid skin '+part+' @ '+t)
       info[foot?'claw':'wing']++
       const h=chapter||abs(p.x)>6||abs(p.z)>6?0:max(0,H(p.x,p.z))
       test('ground',p.y-h,-.001)
       if(!chapter&&abs(p.x)<6&&abs(p.z)<6){
        // The coarse map expands each summit by a cell. Confirm possible
        // intrusions against actual triangles at this exact sample.
        let top=heightMap[at(p.x,p.z)]
        if(p.y<top){
         down.ray.origin.set(p.x,10,p.z)
         top=down.intersectObject(fixedScene,false)[0]?.point.y??0
        }
        test('scene',p.y-top,-.002)
       }
       // The socket must overlap its own shoulder/hip. Further away compare
       // against the actual cross sections, tolerating the shallow scale rim.
       if(p.distanceToSquared(centres[anchor])<(.334*scale)**2)continue
       let nearest=Infinity,section
       for(let i=0;i<centres.length;i++){
        const r=radii[i],d=p.distanceToSquared(centres[i])
        if(d>(r+.25*scale)**2)continue
        const gap=Math.sqrt(d)-r
        if(gap<nearest){nearest=gap;section=i}
       }
       if(section!=null)test('body',nearest,-.012*scale,section)
      }
     })
    })
    if(wings!==2||feet!==4)throw Error('Expected two wings and four legs, found '+wings+'/'+feet)
   }
   for(const key of ['ground','scene','body']){
    const s=info[key]
    if(s){s.t=+s.t.toFixed(3);s.d=+s.d.toFixed(5)}
   }
   results.push(info)
  }
  return results
 },all)
 for(const s of stats)console.log(s.style,s.shot,...['body','ground','scene'].map(k=>{
  const hit=s[k]
  return !hit?'':k+' '+hit.d+' '+hit.part+' @ '+hit.t+(hit.n?' ('+hit.n+' samples, worst at '+hit.xyz+')':'')
 }))
 assert.equal(stats.length,all?48:15)
 for(const s of stats){
  assert(s.wing>0&&s.claw>0&&Number.isFinite(s.ground.d))
  assert.equal(s.ground.n,0,s.style+' '+s.shot+' sea/terrain intrusion')
  assert.equal(s.scene?.n??0,0,s.style+' '+s.shot+' landscape intrusion')
  assert.equal(s.body?.n??0,0,s.style+' '+s.shot+' trunk intrusion')
 }
},900,620)
