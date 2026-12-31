// 岸芷与归鸟 — scene decoration only. Ecology owns time, habitat and migration.
const ShoreGrove=(()=>{
 const root=group(wildRoot,0,0,0)
 root.name='林下花信'
 const stamp=new T.Object3D(),ink=new T.Color(),up=V(0,1,0)
 const foliage=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 function batch(name,shape,cap,material=foliage){
  const m=new T.InstancedMesh(shape,material,cap)
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false
  m.name=name;m.visible=false;m.count=0;root.add(m)
  m.place=(tint=0xffffff,obj=stamp)=>{
   if(m.count===cap)return
   obj.updateMatrix()
   m.setMatrixAt(m.count,obj.matrix);m.setColorAt(m.count++,ink.setHex(tint))
  }
  m.flush=()=>{
   m.visible=m.count>0
   if(m.visible){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}
  }
  return m
 }
 // Tapered, folded strokes. Gradients run along each blade or petal; the
 // slight cup catches grazing light even when the camera turns sideways.
 function strokes(draw){
  const pos=[],cols=[],idx=[]
  const point=(x,y,z,c)=>{pos.push(x,y,z);cols.push(...ink.setHex(c).toArray());return pos.length/3-1}
  function blade(a,r,w,h,tip,middle,base,notch=0){
   function pt(d,y,u,c){return point(d*cos(a)-u*sin(a),y,d*sin(a)+u*cos(a),c)}
   const i=pt(0,0,0,base)
   pt(.53*r,.53*h,.72*w,middle);pt(.89*r,.97*h,.61*w,tip)
   pt(r-notch,h*.97,0,tip);pt(.93*r,h,-.6*w,tip);pt(.54*r,h*.45,-.74*w,middle)
   pt(.61*r,.26*h,0,middle)
   for(let j=0;j<6;j++)idx.push(i+j,i+(j+1)%6,i+6)
  }
  draw(blade,point,idx)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(cols,3));g.setIndex(idx);g.computeVertexNormals()
  return g
 }
 const blades=strokes(b=>{
  for(let j=0;j<6;j++)b(j*2.4,.47+.09*(j%3),.143,.85+.36*sin(j*5),0xffffff,0xcbe8cd,0x545f51)
 })
 const corolla=strokes((b,p,idx)=>{
  for(let j=0;j<5;j++){
   const a=j*tau/5
   b(a,1+.049*sin(j*4),.59,.24+.095*cos(j*1.3),0xfffffa,0xffdcd7,0xce423d,.125)
   let i=p(0,.12,0,0x99332d)
   p(.31*cos(a+.36),.36,.31*sin(a+.36),0xffb244)
   p(.31*cos(a-.36),.36,.31*sin(a-.36),0xffe383)
   idx.push(i,i+1,i+2)
  }
 })
 const tuft=batch('香草',blades,900),flowers=batch('桃花',corolla,1000)
 const petal=batch('落英',strokes(b=>b(0,1,.52,.15,0xfff8eb,0xffc7bd,0xde6673,.11)),32)
 const rings=batch('花漪',new T.RingGeometry(.91,1,32),30,
  new T.MeshBasicMaterial({transparent:true,side:T.DoubleSide,opacity:.59,depthWrite:false}))
 rings.renderOrder=3
 const print=batch('蟹迹',new T.CircleGeometry(1,6),40,new T.MeshBasicMaterial({side:T.DoubleSide}))
 // A single character is shared by the flock. The banded flight feathers
 // pivot at the shoulders and close against the body at rest.
 function reedFinch(){
  const g=new T.Group(),w=new T.Group()
  mesh(g,gem,0x754140,-.012,.004,0,.105,.075,.069)
  mesh(g,gem,0xffdfac,.005,-.012,0,.093,.067,.069)
  mesh(g,gem,0xb15634,.063,.059,0,.065,.061,.060)
  mesh(g,gem,0xffedca,.075,.046,0,.057,.047,.061)
  poly(g,0xe59232,.132,.052,0,.043,.018,.018)
  for(const s of [-1,1]){
   mesh(g,gem,0x3c3035,.075,.066,s*.049,.016,.018,.012)
   poly(g,0xfffcda,.081,.073,s*.059,.005,.005,.004)
   poly(g,0x453941,-.129,.006,.028*s,.103,.012,.025).rotation.z=-.16
   timber(g,0x955130,V(.02,-.042,.034*s),V(.014,-.101,s*.035),.006,.004,4)
   timber(g,0x955130,V(.014,-.099,s*.035),V(.049,-.099,s*.035),.005,.003,4)
   mesh(g,gem,0x844540,-.04,.022,.052*s,.082,.044,.020)
  }
  for(let i=0;i<5;i++){
   let f=poly(w,i<3?0x40393d:0x603831,-.067+.021*i,.001,.082+.004*i,.027,.012,.083+i*.012)
   f.rotation.y=-.58+.12*i
   poly(w,0xffe9c4,-.05+i*.019,.008,.102,.021,.008,.015)
  }
  mesh(w,gem,0xca6a43,-.015,0,.042,.067,.026,.087)
  return [bakeParts(g),bakeParts(w)]
 }
 const [finchBody,finchWing]=reedFinch()
 const flock=batch('归雀',finchBody,9,cutMat),wings=batch('展羽',finchWing,18,cutMat)
 const sprigs=new WeakMap()
 // Position flowers on real canopy support points so each tree variant,
 // seasonal tint and instanced tree remains aligned after a sector shift.
 function crown(geo){
  if(sprigs.has(geo))return sprigs.get(geo)
  const pos=geo.attributes.position,out=[]
  for(let j=0;j<24;j++){
   const a=2.39996*j,h=j===0?1:(j%6)*.219-.15,r=sqrt(1-h*h)
   const normal=V(r*cos(a),h,r*sin(a))
   let best=-Infinity,at=0
   for(let i=0;i<pos.count;i++){
    if(pos.getY(i)<.45)continue
    const d=normal.x*pos.getX(i)+normal.y*pos.getY(i)+normal.z*pos.getZ(i)
    if(d>best){best=d;at=i}
   }
   const p=V().fromBufferAttribute(pos,at)
   if(out.every(a=>a.p.distanceToSquared(p)>.007))out.push({p,normal})
  }
  sprigs.set(geo,out);return out
 }
 const winds=[],perches=[],tmp=V(),axis=V()
 const colors=[
  [0x86b765,0x6f9f6a,0xb0be74,0x659365],[0x56956e,0x428777,0x92b756,0x69a569],
  [0xcf9351,0x9f7738,0xd8bb7c,0x8c994c],[0x9cbdad,0x899d9b,0xeaf1eb,0x709190]]
 const blossoms=[
  [0xffb6c7,0xfffffa,0xffdae0],[0xffedd0,0xfffce4,0xffcdc4],
  [0xffc17a,0xffdcac,0xffc9a9],[0xeef3ff,0xfff3f6,0xffddde]]
 function plot(o,n){
  const {x,z,wx,wz,k,i}=o
  const tree=i>=0?trees[i]:null
  const seed=Math.imul(Math.round(wx*1024),38320129)^Math.imul(Math.round(wz*1024),12245879)
  const r=randFrom(seed),bird=randFrom(seed+917),bloom=randFrom(seed+227),wind=randFrom(seed+359)
  const f=o.forest,age=sqrt(o.age)
  const lean=prefs.low||n>55||PaintQuality.tier()===1&&(o.range>12||n>22)
  const density=tree?clamp(.33+.21*age+.56*f):f
  for(let j=0;j<Math.ceil((lean?5:16)*density);j++){
   const a=r()*tau,d=.13+r()*(j<6?.32:.8),u=x+d*cos(a),v=z+d*sin(a),h=H(u,v)
   const size=(.047+.088*r())*(.66+.34*density),show=r()*.83
   if(h<.05||abs(h-H(u+.047,v+.03))>.09||!lotSpace(u,v))continue
   stamp.position.set(u,h-.013,v);stamp.rotation.set(.15,a,.12);stamp.scale.setScalar(size)
   tuft.place(colors[season][j%4])
   if(j%3!==2&&f>show){
    stamp.position.y=h+.78*size
    stamp.rotation.set(.45*cos(a),a,.47*sin(a));stamp.scale.setScalar(size*.48)
    flowers.place(k==='cherry'?blossoms[season][j%3]:j%2?0xffd871:0xfffcec)
   }
  }
  const phase=bird()*tau,threshold=.13+.58*bird()
  function host(peak,away){
   if(f>threshold&&perches.length<(prefs.low?3:9)&&perches.every(p=>hypot(p.peak.x-peak.x,p.peak.z-peak.z)>.68)){
    perches.push({peak,phase,rich:f,away,radius:.67,position:V()})
   }
  }
  if(!tree){
   // At a vacant spot the last visitors can circle, but never perch midair.
   if(lotSpace(x,z))host(V(x,H(x,z)+.85,z),true)
   return
  }
  if(tree.scale.x<.74)return
  const tips=crown(tree.geometry)
  tree.updateMatrix()
  const peak=tips[0].p.clone().applyMatrix4(tree.matrix)
  host(peak,false)
  if(k!=='cherry'||!age)return
  const blossomScale=clamp(.35+age*.67)
  for(let j=0;j<Math.ceil(tips.length*age*(lean?.38:1));j++){
   const tip=tips[j]
   tmp.copy(tip.p).applyMatrix4(tree.matrix)
   axis.copy(tip.normal).applyQuaternion(tree.quaternion)
   stamp.position.copy(tmp).addScaledVector(axis,-.008)
   stamp.quaternion.setFromUnitVectors(up,axis)
   stamp.rotateY(1.482*j);stamp.rotateX(.45*cos(j))
   stamp.scale.setScalar((.046+bloom()*.037)*blossomScale)
   flowers.place(blossoms[season][j%3])
  }
  if(age>(lean?.34:.14)){
   const amount=lean?1:Math.ceil(1+age*3+f*2),cap=[32,18,8][PaintQuality.tier()]
   for(let j=0;j<amount&&winds.length<cap;j++){
    const start=tips[Math.floor(wind()*tips.length)].p.clone().applyMatrix4(tree.matrix)
    const a=wind()*tau,travel=.41+wind()*.76
    let dest
    for(let step=0;step<5;step++){
     let b=a+step*1.2566,dx=cos(b)*travel,dz=sin(b)*travel
     const u=start.x+dx,v=start.z+dz
     if(endless?!arch.active(u,v):hypot(u,v)>spec.radius+.14)continue
     const h=H(u,v)
     if(h>=start.y-.26)continue
     if(!dest||h<dest.h)dest={dx,dz,h}
     if(h<-.045)break
    }
    if(dest)winds.push({start,...dest,offset:wind(),span:4.1+2.3*wind(),phase:wind()*tau})
   }
  }
 }
 function rebuild(){
  tuft.count=flowers.count=0
  perches.length=winds.length=0
  const sites=Ecology.view()
  const x0=center.x,z0=center.z
  sites.forEach(o=>{o.range=(x0-o.x)**2+(z0-o.z)**2})
  sites.sort((a,b)=>a.range-b.range)
  const limit=min(sites.length,prefs.low?56:108)
  for(let i=0;i<limit;i++)plot(sites[i],i)
  // Keep the turning circles disjoint even when several neighbours launch
  // together. Dense groves leave less horizontal room for each sparrow.
  for(const p of perches)for(const q of perches){
   if(p!==q)p.radius=min(p.radius,(hypot(p.peak.x-q.peak.x,p.peak.z-q.peak.z)-.52)*.5)
  }
  tuft.flush();flowers.flush()
 }
 // Match the three wave trains and depth damping in the ocean vertex shader.
 function surface(x,z,h){
  const u=sea.uniforms,s=u.surge.value,d=clamp((s-h-.01)/.26)
  x+=u.shift.value.x;z+=u.shift.value.y
  const t=u.t.value
  return s+.009+d*d*(3-2*d)*(.023*sin(x*2.15+z*1.2+t*1.36)+.012*sin(-x*1.14+z*5.41-t*1.82)+.008*sin(4.24*x+3.41*z+2.1*t))
 }
 function drifting(t){
  petal.count=rings.count=0
  if(!prefs.calm)for(const o of winds){
   const {start,dx,dz,phase:a}=o
   const u=(t/o.span+o.offset)%1
   const w=clamp(u/.63),fall=w*(2-w),float=max(0,u-.63),gust=sin(PI*w)
   const x=start.x+dx*fall+.1*gust*sin(9*w+a)+.15*float
   const z=start.z+dz*fall+.08*gust*cos(9*w+a)+.058*float
   const h=H(x,z),water=h<sea.uniforms.surge.value
   const y=water?surface(x,z,h):h+.009
   const v=max(y,start.y*(1-w)+y*w+.067*gust*sin(16*w+a))
   stamp.position.set(x,v,z);stamp.rotation.set(1.35*gust*sin(11*w+a),a+fall*6.4+.94*float,1.6*gust)
   const size=.076*clamp(u*10)*clamp((1-u)*6)
   stamp.scale.setScalar(size);petal.place(blossoms[season][petal.count%3])
   if(float>0&&water&&float<.18){
    stamp.rotation.set(-PI/2,0,0)
    const radius=.034+.71*float
    stamp.scale.set(radius,radius*.96,1)
    rings.place(0xf0fcef)
   }
  }
  petal.flush();rings.flush()
 }
 const wingPose=new T.Object3D()
 function returning(t){
  flock.count=wings.count=0
  for(const p of perches){
   const {peak,phase:a,rich,away}=p
   if(away&&prefs.calm)continue
   const u=(t/(8+2*sin(a))+a/tau)%1
   const v=away?u:prefs.calm?0:clamp((u-.52)/.48)
   const flight=away?.93:sin(PI*v),lift=clamp(5*flight),angle=a+v*tau-PI/2
   const radius=p.radius*flight**2
   const x=peak.x+radius*cos(angle),z=peak.z+radius*sin(angle)
   // Rise vertically above the branch before sweeping out over the grove.
   const size=.67+.4*rich
   const altitude=max(peak.y+.099*size+flight*(.55+.39*p.radius+.046*sin(t*10+a)),H(x,z)+.21*flight)
   stamp.position.set(x,altitude,z)
   p.position.copy(stamp.position)
   stamp.rotation.set(.29*flight,-a-tau*v+.27*cos(t*1.7+a)*(1-lift),.19*flight*cos(PI*v)-.069*(1-lift)*sin(a+t*2.3),'YXZ')
   stamp.scale.setScalar(size)
   flock.place()
   if(lift>.06){
    for(const s of [-1,1]){
     wingPose.position.set(-.016,.037,.05*s).multiplyScalar(size).applyQuaternion(stamp.quaternion).add(stamp.position)
     wingPose.quaternion.copy(stamp.quaternion)
     wingPose.rotateX((s<0?PI:0)+s*(.18+.83*sin(t*19+a)))
     wingPose.scale.setScalar(size*lift);wings.place(0xffffff,wingPose)
    }
   }
  }
  flock.flush();wings.flush()
 }
 // The butterflies are placed before this pass. Let their paths arc over
 // the taller corners of a neighbouring crown instead of passing inside.
 function guideButterflies(){
  if(focusTake)return
  for(const [i,b] of visitors.entries()){
   if(!b.visible)continue
   // As the flock arrives, let a few butterflies recede from view.
   // animateWorld restores visibility from planted-tree count each frame.
   if(i>=max(3,(prefs.low?5:9)-perches.length)){b.visible=false;continue}
   b.scale.setScalar(.71)
   const point=b.position
   for(const tree of trees){
    const dx=tree.position.x-point.x,dz=tree.position.z-point.z
    if(abs(dx)>.72||abs(dz)>.72)continue
    const weight=easeWing((.72-hypot(dx,dz))/.44)
    point.y=max(point.y,tree.position.y+tree.scale.x*(.5+1.08*weight))
   }
   for(const perch of perches){
    const p=perch.position
    if(perch.away&&prefs.calm||abs(p.y-point.y)>.44)continue
    const d=hypot(p.x-point.x,p.z-point.z)
    if(d<.42)point.y+=easeWing((.42-d)/.3)*(.48-abs(p.y-point.y))
   }
  }
 }
 let crabAnchor='',crabTrail=[]
 function tracksInSand(t){
  print.count=0
  const {crab:c}=creatures
  if(c.g.visible&&!prefs.calm){
   const key=c.x+','+c.z
   if(key!==crabAnchor){crabTrail=[];crabAnchor=key}
   const old=crabTrail.at(-1),{x,z}=c.g.position
   if(!old||t<old.t||hypot(old.x-x,old.z-z)>.042){
    if(old&&t<old.t)crabTrail=[]
    crabTrail.push({x,z,t,a:c.g.rotation.y})
    if(crabTrail.length>8)crabTrail.shift()
   }
   for(const point of crabTrail){
    const life=clamp(1-(t-point.t)/3.9)
    if(!life)continue
    for(const sign of [-1,1]){
     const u=point.x+.068*sign*sin(point.a),v=point.z+.068*sign*cos(point.a)
     const y=H(u,v)
     if(y<sea.uniforms.surge.value+.016||y>.15)continue
     stamp.position.set(u,y+.006,v)
     stamp.rotation.set(-PI/2,point.a,0,'YXZ');stamp.scale.set(.012*life,.024*life,1)
     print.place(0xa28558)
    }
   }
  }else crabTrail=[]
  print.flush()
 }
 let dirty=true,until=0,signature='',cx=0,cz=0
 function update(){
  if(chart||trialHarbor||endless&&!arch?.inited){root.visible=false;return}
  root.visible=true
  const sig=[season,PaintQuality.tier(),plants.length,trees[0]?.id,arch?.ox,arch?.oz].join('/')
  if(dirty||performance.now()>until||signature!==sig||abs(center.x-cx)+abs(center.z-cz)>3){
   rebuild()
   signature=sig;cx=center.x;cz=center.z
   until=performance.now()+(trees.length&&trees[trees.length-1].scale.x<.77?450:4500)
   dirty=false
  }
  drifting(time);returning(prefs.calm?0:time);guideButterflies();tracksInSand(time)
 }
 return {update,invalidate(){dirty=true}}
})()
