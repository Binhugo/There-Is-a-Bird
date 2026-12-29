// An instanced spray of grit, petals or leaves tracks the expanding shore.
const debris=new T.InstancedMesh(ico,new T.MeshStandardMaterial({roughness:.88}),120)
debris.instanceMatrix.setUsage(T.DynamicDrawUsage)
debris.frustumCulled=false;debris.count=0;debris.visible=false
scene.add(debris)
const motion=new T.Object3D(),paletteDust={
 rock:[0x765445,0xb9946a,0xffe9ac],basalt:[0x313d51,0x71858c,0xc9e2db],sand:[0xd69343,0xf8cc75,0xffedb3],
 pine:[0x338455,0x8cc868,0xffdf83],maple:[0xbe3418,0xf66932,0xffb434],cherry:[0xfd9297,0xffc6bd,0xffeee3]
}
let wisps=[]
function scatter(x,z,kind){
 if(prefs.calm)return
 if(wisps.length===3)wisps.shift()
 const leaf=Object.hasOwn(treeNames,kind)
 const dots=[],r=randFrom(601+drops*47+plants.length*11)
 for(let j=0;j<(leaf?17:kind==='sand'?40:26);j++){
  const rad=r()*tau
  const spread=leaf?.63:kind==='sand'?1.21:kind==='basalt'?.45:.81
  const d=spread*(.24+.7*r())
  dots.push({vx:d*cos(rad),vz:d*sin(rad),spin:rad*2,vy:(.18+.43*r())*(kind==='sand'?.65:kind==='basalt'?1.46:1),
   size:(.021+.046*r())*(kind==='sand'?.64:kind==='basalt'?1.22:1),delay:r()*.16,span:(leaf?.98:.53)+.3*r(),
   color:new T.Color(paletteDust[kind][floor(3*r())])})
 }
 wisps.push({x,z,leaf,dots,t:0})
}
function bloom(dt){
 let n=0
 if(prefs.calm)wisps=[]
 for(const w of wisps){
  w.t+=dt
  for(const p of w.dots){
   let u=(w.t-p.delay)/p.span
   if(u<0||u>=1)continue
   const v=1-(1-u)**2,r=p.size*(1-u**3)
   const x=w.x+p.vx*v,z=w.z+p.vz*v
   let h=H(x,z),y=h+.055+p.vy*4*u*(1-u)
   if(w.leaf)y+=.36*u+.067*sin(p.spin+u*10)
   if(y<-.08||!endless&&hypot(x,z)>5.94)continue
   motion.position.set(x,y,z)
   motion.rotation.set(p.spin+u*6,p.spin-u*7,3.9*u+p.spin*.36)
   motion.scale.set(r,w.leaf?.19*r:.87*r,.65*r)
   motion.updateMatrix()
   debris.setMatrixAt(n,motion.matrix);debris.setColorAt(n++,p.color)
  }
 }
 if(wisps.length)wisps=wisps.filter(w=>w.t<1.5)
 debris.count=n;debris.visible=n>0
 if(n){debris.instanceMatrix.needsUpdate=true;debris.instanceColor.needsUpdate=true}
}
function provision(entry){
 const kind=entry.type||(entry.twig?treeType:stoneType)
 if(entry.twig){
  const c=paletteByTree[kind]
  for(let i=1;i<=2;i++)branch.children[i].material=paint(c[i+1])
  return
 }
 for(const o of [stone,cargo,pebble]){
  applyMineral(o,kind)
  if(o===pebble)o.scale.multiplyScalar(1.37)
 }
}
function paint(hex){
 return mats[hex]??(mats[hex]=new T.MeshStandardMaterial({color:hex,roughness:.83}))
}

// Each mineral has its own silhouette in the bill and while falling. All
// instances reuse the same geometry and material, including the close-up lens.
const mineralKit={}
function mineral(kind){
 if(mineralKit[kind])return mineralKit[kind]
 const p=new T.Group()
 if(kind==='sand'){
  // A clump of wet sand on a folded reed leaf, scattered grains on top.
  ball(p,0xe2ad56,0,0,0,.972,.751,.843)
  const r=randFrom(881)
  for(let i=0;i<52;i++){
   const a=r()*tau,v=sqrt(r())*.94,h=sqrt(1-v*v)
   const k=.052+r()*.113
   poly(p,[0xffde86,0xffefb1,0xf5bb61,0xd9a458][i%4],v*cos(a),.693*h+.045,.863*v*sin(a),k,k*.79,k*.81)
  }
  for(let s of [-1,1]){
   const edge=ball(p,s===1?0xbe8936:0xc69845,0,-.31,s*.403,1.066,.156,.552)
   edge.rotation.x=-s*.61
   for(let j=-1;j<=1;j++)timber(p,0xffdb80,V(-.876,-.123,s*.57),V(.879,.016*j-.098,s*(.601+j*.121)),.024,.005)
  }
 }else if(kind==='basalt'){
  for(let i=0;i<4;i++){
   const z=[-.225,.273,-.393,.423][i],x=[-.28,.309,.38,-.304][i],h=[1.66,1.27,.918,.898][i],base=-.722
   const g=group(p,x,base,z);g.rotation.z=.102-.08*i;g.rotation.x=.17*(i%2?1:-1)
   cyl(g,i%2?0x354660:0x445c70,0,h*.493,0,.371,.444,h,6)
   cyl(g,i%2?0x6c9099:0x86a8a5,0,h,0,.23,.371,.139,6)
   cyl(g,0x78bbb7,0,h*.777,0,.397,.406,.048,6)
   cyl(g,0xb4d1b6,0,h*.73,0,.397,.406,.019,6)
  }
  poly(p,0x27394c,.012,-.374,0,.941,.631,.832)
 }else return mineralKit.rock={geo:stoneGeo,mat:orePaint(0xbb8a61),scale:[.129,.106,.117]}
 const geo=bakeParts(p)
 geo.computeVertexNormals()
 return mineralKit[kind]={geo,mat:orePaint(0xffffff),scale:kind==='basalt'?[.112,.157,.106]:[.147,.095,.119]}
}
function applyMineral(o,kind){
 const k=mineral(kind)
 o.geometry=k.geo;o.material=k.mat;o.scale.set(...k.scale)
}

