// Keep the original plant objects and the precise canopy geometry for ecology,
// collision and close-ups. At overview scale draw a small set of batched ink
// silhouettes. No substitutions in photographs, replays or actor shots.
const EastDistance=(()=>{
 const pools=new Map(),hidden=new Set()
 function silhouette(kind){
  const model=new T.Group()
  if(kind==='lamp'){
   cyl(model,0x8e5b39,0,.15,0,.047,.078,.34,6)
   cyl(model,0xf9b74a,0,.37,0,.105,.098,.158,6)
   cyl(model,0x1a5653,0,.49,0,.021,.161,.105,8)
   poly(model,0xe8983e,0,.56,0,.025,.06,.025)
  }else{
   const pine=kind==='pine',palette=paletteByTree[kind]
   timber(model,0x59382f,V(0,0,0),V(.041,.61,-.035),.067,.026,5)
   for(let i=0;i<7;i++){
    const a=i*2.4,r=pine?.216-i*.032:i===6?0:.267
    const y=pine?.53+.111*i:.58+.049*i
    const w=pine?.289-i*.018:.256
    const x=r*cos(a),z=r*sin(a)
    const l=mesh(model,leafBrush[i%5],palette[i<3?i:i===6?3:2],x,y,z,w,pine?.134:.212,w*.96)
    l.rotation.set(.17*sin(a),a,.11*cos(a))
    if(kind==='cherry')poly(model,0xffdfc0,x-.063,y+.129,z+.004,.116,.068,.082)
   }
  }
  return bakeParts(model)
 }
 function add(object,kind){
  let batch=pools.get(kind)
  if(!batch){
   batch=new T.InstancedMesh(silhouette(kind),cutMat,kind==='lamp'?spec.props:spec.trees)
   batch.count=0;batch.instanceMatrix.setUsage(T.DynamicDrawUsage)
   batch.frustumCulled=false;batch.castShadow=batch.receiveShadow=true
   pools.set(kind,batch);scene.add(batch)
  }
  if(!object.visible)return
  object.updateMatrix()
  batch.setMatrixAt(batch.count++,object.matrix)
  object.layers.disable(0);hidden.add(object)
 }
 function full(){
  if(!hidden.size)return
  for(const o of hidden)o.layers.enable(0)
  hidden.clear()
  for(const p of pools.values()){p.visible=false;p.count=0}
  renderer.shadowMap.needsUpdate=true
 }
 function draw(){
  const pixels=innerHeight*renderer.getPixelRatio()/(2*cam.top)
  const compact=trees.length+models.length>64&&pixels<(hidden.size?57:49)+PaintQuality.tier()*7
  if(!compact||frameMode||replaying||East.sailing||focusTake||watch||follow)return full()
  if(!hidden.size)renderer.shadowMap.needsUpdate=true
  for(const p of pools.values())p.count=0
  for(const t of trees)add(t,t.userData.kind)
  if(models.length>24)for(const o of models)if(o.userData.kind===0)add(o,'lamp')
  // Reset layers when buildings are removed and the lamp batch no longer applies.
  if(models.length<=24)for(const m of models)if(hidden.delete(m))m.layers.enable(0)
  for(const o of hidden)if(!o.parent)hidden.delete(o)
  for(const p of pools.values()){
   p.visible=p.count>0
   if(p.visible)p.instanceMatrix.needsUpdate=true
  }
 }
 return {draw,full}
})()
