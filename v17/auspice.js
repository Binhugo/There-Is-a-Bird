// A strand of luminous drops follows the opening jaw. The halo where it falls
// is only a visual effect, never a second brush or an extra resource award.
function rainCharm(parent){
 const g=group(parent,0,0,0)
 const azure=0x8dfce4,pale=0xffebad
 const pearl=mesh(g,gem,new T.MeshBasicMaterial({color:0xfff2ca}),0,0,0)
 const aura=glowSprite(pearl,0,0,0,5.75,0x48ffd3)
 const pulse=Array.from({length:3},(_,i)=>ring(g,new T.MeshBasicMaterial({color:i%2?pale:azure,transparent:true,opacity:.6,depthWrite:false}),0,0,0,1,.015,56))
 const beads=new T.InstancedMesh(ico,new T.MeshBasicMaterial({transparent:true,depthWrite:false,opacity:.832}),186)
 beads.frustumCulled=false;beads.instanceMatrix.setUsage(T.DynamicDrawUsage)
 g.add(beads);g.visible=false
 const source=V(),tip=V(),lead=V(),fall=V(),pivot=new T.Object3D(),tint=new T.Color()
 for(let j=0;j<beads.count;j++)beads.setColorAt(j,tint.setHex([0x7cd9ff,0xfcffd7,azure,0xffd587,0x64efeb][j%5]))
 return (head,u)=>{
  g.visible=u>.085&&u<.923&&!prefs.calm
  if(!g.visible)return
  head.updateWorldMatrix(true,false)
  const k=easeWing((u-.085)/.226)*easeWing((.923-u)/.203)
  const charge=k*(.953+.053*sin(31*time))
  source.set(0,-.131,.547).applyMatrix4(head.matrixWorld)
  tip.set(0,-.157,.891).applyMatrix4(head.matrixWorld)
  pearl.position.copy(tip);pearl.scale.setScalar(charge*.128)
  aura.material.opacity=.859
  lead.set(0,.163,.871).applyMatrix4(head.matrixWorld)
  fall.set(tip.x*.784+.48*(tip.x-source.x),0,tip.z*.784+.48*(tip.z-source.z))
  fall.y=max(0,H(fall.x,fall.z))+.047
  const end=easeWing((u-.125)/.246)
  const root=easeWing((u-.72)/.19)
  for(let j=0;j<beads.count;j++){
   const t=(j*.61803+u*2.88)%1
   const a=8.64*t+j%3*tau/3-9.6*u
   const rad=charge*(.057+.153*t+.137*t*t)*(.74+.28*cos(j*1.786))
   const s=(.011+.014*(1+sin(41*j)))*charge*(j%3?.746:1.13)*easeWing((end-t)*10)*easeWing((t-root)*12)
   if(t<.16)pivot.position.lerpVectors(source,tip,t/.16)
   else{
    const d=(t-.16)/.84
    pivot.position.copy(tip).multiplyScalar((1-d)**2).addScaledVector(lead,2*d*(1-d)).addScaledVector(fall,d*d)
   }
   pivot.position.x+=cos(a)*rad;pivot.position.z+=sin(a)*rad
   pivot.rotation.set(a,t*PI,cos(j*8)*.443)
   pivot.scale.set(s,s*(1+t),s);pivot.updateMatrix()
   beads.setMatrixAt(j,pivot.matrix)
  }
  beads.instanceMatrix.needsUpdate=true
  pulse.forEach((p,j)=>{
   const t=(u*4.71+j/3)%1
   p.visible=end>.96
   p.position.copy(fall);p.scale.setScalar(.12+t*.982);p.material.opacity=.79*charge*(1-t)
  })
 }
}
