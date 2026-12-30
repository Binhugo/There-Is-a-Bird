// Sample a full approach, touchdown and folded-arm pose on the 3D figure.
const run=require('./fixture.cjs'),url=require('url'),path=require('path')
run(async({ev,assert,open})=>{
 await open('story',url.pathToFileURL(path.resolve(__dirname,'../index.html')).href)
 const result=await ev(()=>{
  const kit=storyTools(new T.Group()),father=kit.figure(false)
  const low=father.hand.clone()
  const last=V(),v=V(),relative=new T.Matrix4(),inv=new T.Matrix4()
  const star=makeBird()
  father.person.position.set(-.53,.83,0)
  father.person.rotation.y=.97
  father.person.scale.setScalar(1.43)
  star.pivot.scale.setScalar(.49)
  const sleeve=father.person.getObjectByName('YandiCuff')
  let maxStep=0,clearance=10,minAt=0,tip=0,support=0,plant=1,free=1
  const E=(t,a,b)=>easeWing((t-a)/(b-a))
  for(let i=0;i<=153;i++){
   const t=13+i/12,land=E(t,13,17.96),wing=1-E(t,17,18.05)
   const reach=E(t,14.2,17.3)*(1-.15*E(t,21.7,25.8))
   father.pose(t,.09+.22*land,.018+.251*land+.132*E(t,20.8,25),E(t,21.67,24.91),reach)
   if(i)maxStep=max(maxStep,last.distanceTo(father.hand))
   last.copy(father.hand)
   if(!reach)free=min(free,.6-father.hand.y)
   if(t===18)tip=father.hand.y
   if(i===153)support=father.hand.y
   if(t<16)continue
   father.person.updateMatrixWorld(true)
   const hand=father.person.localToWorld(father.hand.clone())
   star.pivot.position.copy(hand).add(V((1-land)*3.31,1.06*(1-land)+.27*sin(PI*land),.31*(1-land)))
   star.pivot.rotation.set(0,PI+.19,0)
   star.pose(t,wing,10.72*t,.18*E(t,19.1,20.7),0,false,.37*wing)
   star.pivot.updateMatrixWorld(true)
   inv.copy(sleeve.matrixWorld).invert()
   let toe=2
   star.pivot.traverseVisible(m=>{
    if(!m.isMesh)return
    const p=m.geometry.attributes.position
    relative.multiplyMatrices(inv,m.matrixWorld)
    for(let j=0;j<p.count;j+=3){
     v.fromBufferAttribute(p,j).applyMatrix4(m.matrixWorld)
     toe=min(toe,v.y-hand.y)
     v.fromBufferAttribute(p,j).applyMatrix4(relative)
     // Bound the cuff conservatively by its widest elliptical section.
     const d=max((hypot(v.x/.172,v.y/.2)-1)*.17,v.z-.32)
     if(d<clearance){clearance=d;minAt=t}
    }
   })
   if(t>18)plant=min(plant,toe)
  }
  father.pose(4,.14,.23)
  const reset=father.hand.distanceTo(low)
  star.pivot.removeFromParent()
  return {maxStep,clearance,minAt,tip,support,plant,free,reset}
 })
 const {maxStep,clearance,tip,support,plant,free,reset}=result
 assert(free>0&&reset<.025,'arm hangs at the side in dialogue, also after a replay')
 assert(maxStep<.065&&tip>1.22&&support>1.1&&support<tip-.055,'gradual lift and return')
 assert(clearance>.01&&Math.abs(plant)<.005,'talons on the palm and plumage clear of the cuff')
 console.log('Yandi arm travel, palm support and sleeve clearance',result)
},840,525)
