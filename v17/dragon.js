// A single articulated spine carries scales, belly shields, legs and paired wings.
// The texture wraps around the trunk and travels with it through every bend.
function enamelScales(){
 const canvas=document.createElement('canvas')
 canvas.width=1024;canvas.height=512
 const c=canvas.getContext('2d')
 c.fillStyle='#0b263b';c.fillRect(0,0,1024,512)
 for(let i=16;i>=-1;i--)for(let j=-1;j<17;j++){
  const x=i*64,y=j*32+(i%2?16:0),k=abs(y-256)
  const pair=k>197?['#102940','#216072']:k>143?['#133249','#277e81']:['#15636c','#47b0a1']
  const tint=c.createLinearGradient(x,y,x+89,y)
  tint.addColorStop(0,pair[0]);tint.addColorStop(.72,pair[1]);tint.addColorStop(1,'#153e50')
  c.fillStyle=tint
  c.beginPath();c.moveTo(x,y-18);c.bezierCurveTo(x+36,y-24,x+73,y-14,x+85,y)
  c.bezierCurveTo(x+73,y+14,x+36,y+24,x,y+18);c.closePath();c.fill()
  c.strokeStyle='#142e38';c.lineWidth=3.6;c.stroke()
  c.strokeStyle=k<134?'#a2cfb1':'#689b92';c.lineWidth=1.2;c.stroke()
  c.strokeStyle='rgba(218,236,197,.34)';c.lineWidth=1
  for(let j=-1;j<2;j++){
   c.beginPath();c.moveTo(x+41,y+j*5);c.quadraticCurveTo(x+56,y+7*j,x+66,y+5*j);c.stroke()
  }
  // Thin enamel rim and an offset inner crescent travel with the spine.
  c.strokeStyle=k<152?'#ffcd70':'#5db5ac';c.lineWidth=1.45
  c.beginPath();c.moveTo(x+34,y-12);c.quadraticCurveTo(x+63,y-11,x+75,y);c.quadraticCurveTo(x+63,y+11,x+34,y+12);c.stroke()
  c.fillStyle=k<121?'#f3bd63':'#368b93';c.beginPath();c.ellipse(x+68,y,6,2.8,0,0,tau);c.fill()
 }
 for(let i=16;i>=-1;i--){
  const x=i*64
  c.beginPath();c.moveTo(x,191);c.quadraticCurveTo(x+106,256,x,321);c.lineTo(x+68,321)
  c.quadraticCurveTo(x+168,256,x+68,191);c.closePath()
  const tint=c.createLinearGradient(0,191,0,321)
  tint.addColorStop(0,'#e8a75f');tint.addColorStop(.2,'#fae0a4');tint.addColorStop(.5,'#fff1cd');tint.addColorStop(.8,'#fae0a4');tint.addColorStop(1,'#e8a75f')
  c.fillStyle=tint;c.fill();c.strokeStyle='#cb8c47';c.lineWidth=2;c.stroke()
 }
 for(const y of [189,323]){
  c.fillStyle='#ffcc61';c.fillRect(0,y-3,1024,6)
  c.fillStyle='#482e2e';c.fillRect(0,y-1,1024,1.6)
 }
 const map=new T.CanvasTexture(canvas)
 map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.018,side:T.DoubleSide,roughness:.47,metalness:.095})
}
// Tapered, non-rigid filaments. No new geometry during flight.
function filament(parent,controls,base,tip,r0,r1=.001,n=16,k=7){
 const path=new T.CatmullRomCurve3(controls),geo=new T.BufferGeometry(),color=[],ids=[]
 const pos=new T.BufferAttribute(new Float32Array((n+1)*k*3),3)
 const a=new T.Color(base),b=new T.Color(tip),c=new T.Color()
 for(let i=0;i<=n;i++)for(let j=0;j<k;j++){
  const q=i*k+j,w=i*k+(j+1)%k
  c.copy(a).lerp(b,i/n);color.push(c.r,c.g,c.b)
  if(i<n)ids.push(q,w,q+k,q+k,w,w+k)
 }
 geo.setAttribute('position',pos);geo.setAttribute('color',new T.Float32BufferAttribute(color,3));geo.setIndex(ids)
 const axis=V(),u=V(),v=V(),w=V(),last=V(),p=V(),next=V()
 function reshape(){
  path.getPoint(0,p);last.copy(p);v.set(0,1,0)
  for(let i=0;i<=n;i++){
   const t=i/n
   path.getPoint(min(1,(i+1)/n),next)
   axis.copy(next).sub(last).normalize()
   if(abs(axis.dot(v))>.995)v.set(0,0,1)
   u.crossVectors(v,axis).normalize();v.crossVectors(axis,u).normalize()
   for(let j=0;j<k;j++){
    const r=r1+(r0-r1)*(1-t)**.78,ang=j*tau/k
    w.copy(p).addScaledVector(u,r*cos(ang)).addScaledVector(v,r*sin(ang))
    pos.setXYZ(i*k+j,w.x,w.y,w.z)
   }
   last.copy(p);p.copy(next)
  }
  pos.needsUpdate=true;geo.computeVertexNormals()
 }
 reshape()
 const m=mesh(parent,geo,silkMat,0,0,0)
 m.frustumCulled=false
 return reshape
}
// A soft height envelope leaves space for the wings above player-made
// towers and trees. Cache it per edit instead of colliding every feather.
const skyLane={
 dirty:true,key:'',ring:new Float32Array(96),peaks:[],
 refresh(){
  const k=[drops,plants.length,models.length,arch?.ox,arch?.oz].join('/')
  if(this.key===k&&!this.dirty)return
  this.key=k;this.dirty=false;this.peaks=[]
  const keep=(x,z,y,r)=>this.peaks.push({x,z,y,r})
  if(!endless){
   for(const p of naturalSkyline)keep(...p)
  }else if(arch){
   // Long flights can cross the home waterfall and the next island's cliffs.
   for(const {v,lx,lz} of arch.sectors.values()){
    const {i,x0,z0}=v.info
    if(!i){for(const [x,z,y,r] of naturalSkyline)keep(lx+x,lz+z,y,r)}
    else keep(lx+x0,lz+z0,[0,2.53,2.96,2.49,1.52,2.15,3.61][i],.874)
   }
  }
  for(let i=0;i<models.length;i++){
   const m=models[i],{x,z}=m.position
   if(!m.geometry.boundingBox)m.geometry.computeBoundingBox()
   keep(x,z,H(x,z)+m.geometry.boundingBox.max.y+.14,plans[m.userData.kind][3])
  }
  for(let [x,z] of plants)keep(x,z,H(x,z)+.948,.236)
  if(endless&&arch){
   for(const s of arch.litViews||[])keep(s.lx+s.flame.position.x,s.lz+s.flame.position.z,s.crown+.42,.368)
   for(const r of arch.roads||[]){
    const [x,z,u,v]=r.ends,{y}=bridgeProfile(x,z,u,v)
    for(let i=0;i<=4;i++)keep(x+(u-x)*i/4,z+(v-z)*i/4,y(i/4)+(i===0||i===4?.61:.263),.24)
   }
   for(const item of arch.landmarks||[])keep(item.x,item.z,H(item.x,item.z)+item.h,.6)
  }
  if(chart)for(const {x,z}of anchors)keep(x,z,H(x,z)+.84,.246)
  const near=this.peaks.filter(({x,z})=>abs(x)<7.6&&abs(z)<7.6)
  for(let i=0;i<this.ring.length;i++){
   const t=i*tau/this.ring.length,a=4.16*sin(t),b=4.16*cos(t)
   let h=0
   for(const {x,z,y,r} of near){
    const d=hypot(a-x,b-z)-r
    if(d<3.12)h=max(h,(y+1.105)*easeWing((3.12-d)/1.975))
   }
   for(let j=-2;j<=2;j++){
    let v=H(a+.394*j*sin(t),b+.394*j*cos(t))
    if(v>.48)h=max(h,v+.94)
   }
   this.ring[i]=h
  }
  // Circular low-pass passes prevent abrupt changes of tangent on tight curves.
  for(let j=0;j<7;j++){
   const a=this.ring.slice(),n=a.length
   for(let i=0;i<n;i++)this.ring[i]=(a[(i+1)%n]+a[(i+n-1)%n]+2*a[i])*.25
  }
 },
 // Reserve a smooth crossing above the outbound and return arcs while Jingwei
 // is carrying a load. Sample once at pickup, not once per bone per frame.
 crossing:new Float32Array(96),planned:new Float32Array(96),stamp:0,active:false,
 reserve(){
  const dx=end.x-takeoff.x,dz=end.z-takeoff.z,points=[]
  for(let i=0;i<=24;i++){
   const u=i/24,p=easeWing(u),x=takeoff.x+dx*p,z=takeoff.z+dz*p
   const h=flightHeight(u),bend=.22*sin(PI*u)**2
   if(abs(x)<9&&abs(z)<9)for(const side of [-.26,.16])
    points.push({x:x+dz*bend*side,z:z-dx*bend*side,h})
  }
  for(let i=0;i<this.planned.length;i++){
   const a=tau*i/this.planned.length,x=3.84*sin(a),z=3.84*cos(a)
   let height=0
   for(const p of points){
    const d=hypot(x-p.x,z-p.z)
    if(d<5.8)height=max(height,(p.h+2.23)*easeWing((5.8-d)/3.28))
   }
   this.planned[i]=height
  }
 },
 yieldLane(t){
  const dt=clamp(t-this.stamp,0,.085)
  this.stamp=t
  const climb=1-exp(-dt*4.2*sqrt(rate)),descent=1-exp(-dt*1.21)
  const passing=phase!=='idle'
  if(!passing&&!this.active)return
  let active=false
  for(let j=0;j<this.crossing.length;j++){
   const goal=passing?this.planned[j]:0,prev=this.crossing[j]
   const factor=goal>prev?climb:descent
   const h=prev+(goal-prev)*factor
   this.crossing[j]=h>.01?h:0
   if(h>.01)active=true
  }
  this.active=active
 },
 lift(t,h,avoid=false){
  const n=this.ring.length,a=((t/tau)%1+1)%1*n,i=floor(a),f=a-i
  let safe=this.ring[i%n]*(1-f)+this.ring[(i+1)%n]*f
  if(avoid&&this.active)safe=max(safe,this.crossing[i%n]*(1-f)+this.crossing[(i+1)%n]*f)
  // Smooth maximum without a kink in the neck.
  return max(h,safe)+.17*clamp(1-abs(h-safe)/.68)**2
 },
 above(x,z){
  let y=max(0,H(x,z))
  for(const p of this.peaks){
   const d=hypot(p.x-x,p.z-z)-p.r
   if(d<1.27)y=max(y,p.y*easeWing((1.27-d)/1.06))
  }
  return y
 }
}
// Shared across maps and cached cinematic actors. Trying on an item does not
// touch the saved look, the bird's outfit or the progress of the current map.
const DragonDress=(()=>{
 const key='jingwei.16.yinglong',saved=readLocal(key,null)
 const defaults={wing:3,claw:0}
 const valid=i=>Number.isInteger(i)&&i>=0&&i<4
 let wing=valid(saved?.wing)?saved.wing:defaults.wing
 let claw=valid(saved?.claw)?saved.claw:defaults.claw
 let revision=0
 return {defaults,get wing(){return wing},get claw(){return claw},get revision(){return revision},
  describeAscent(line){return wing===2?line.replace('振翼入云','乘风入云'):line},
  save(w,c){
   if(!valid(w)||!valid(c))return false
   if(w!==wing||c!==claw){wing=w;claw=c;revision++}
   return setLocal(key,{wing,claw})
  }
 }
})()
function makeYinglong(parent=scene){
 const {ink,blue,plume:teal,sea,red,flame,ivory,amber}=beastColors
 const root=group(parent,0,0,0),J=64,K=28
 const joints=Array.from({length:J+1},()=>group(root,0,0,0))
 const head=group(joints[0],0,0,0)
 const skin=new T.BufferGeometry(),vertices=new T.BufferAttribute(new Float32Array((J+1)*(K+1)*3),3),indices=[],uv=[]
 const eyes=[],tendrils=[],mane=[],tails=[]
 for(let i=0;i<=J;i++)for(let j=0;j<=K;j++){
  const a=i*(K+1)+j
  if(i<J&&j<K)indices.push(a,a+K+1,a+1,a+1,a+K+1,a+K+2)
  uv.push(2.37*(i/J)+.73*(i/J)**4,j/K)
 }
 skin.setIndex(indices);skin.setAttribute('position',vertices);skin.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const trunk=mesh(root,skin,enamelScales(),0,0,0)
 trunk.frustumCulled=false
 // Sculpt the snout and split lower jaw along local +X.
 const face=group(head,0,0,0),skull=new T.Group(),chin=new T.Group(),jaw=group(face,.084,-.076,0)
 face.rotation.y=-PI/2
 loft(skull,[[-.328,.012,.039,.041],[-.251,.019,.184,.185],[-.049,.01,.249,.27],[.084,.007,.242,.268],[.211,.012,.193,.207],[.271,.007,.133,.151],[.302,.02,.061,.107]],ink)
 loft(skull,[[-.083,-.074,.104,.185],[.06,-.082,.116,.238],[.174,-.063,.108,.207],[.287,-.066,.062,.166],[.406,-.054,.057,.15],[.496,-.049,.044,.119],[.51,-.042,.006,.066]],ivory)
 loft(skull,[[.14,.05,.127,.168],[.234,.023,.121,.171],[.304,.011,.095,.153],[.399,.001,.087,.154],[.461,.013,.104,.158],[.509,.007,.072,.132],[.552,-.009,.014,.054]],teal)
 loft(skull,[[.353,.041,.019,.138],[.438,.029,.077,.179],[.513,.019,.079,.16],[.574,.011,.043,.087],[.589,.01,.008,.013]],blue)
 loft(skull,[[.127,-.104,.022,.153],[.231,-.106,.036,.192],[.345,-.092,.015,.159],[.47,-.071,.014,.131],[.518,-.052,.004,.043]],0x451a26)
 loft(chin,[[-.052,-.052,.051,.142],[.078,-.072,.064,.19],[.234,-.059,.051,.162],[.383,-.03,.046,.146],[.437,-.008,.03,.113],[.458,.003,.01,.039]],ivory)
 loft(chin,[[.014,-.022,.011,.104],[.125,-.026,.022,.169],[.251,-.019,.023,.154],[.365,.008,.012,.122],[.405,.014,.006,.052]],0x782929)
 for(let s of [-1,1]){
  const P=(x,y,z)=>V(x,y,s*z)
  dragonScroll(skull,s)
  ball(skull,0x237e80,.511,.061,s*.089,.061,.041,.068).rotation.z=-.43
  ball(skull,ink,.533,.075,s*.093,.041,.027,.043).rotation.z=-.45
  silkStroke(skull,0x79ceb2,[P(.573,.063,.068),P(.541,.099,.091),P(.491,.108,.117),P(.466,.088,.145)],.008)
  const eyeBase=group(face,.166,.069,s*.211);eyeBase.rotation.y=s>0?.625:PI-.625
  const eye=jewelEye(eyeBase,1.23);eyes.push(eye)
  ball(skull,red,.091,.155,s*.196,.147,.057,.047).rotation.z=-.42
  filament(skull,[P(.262,.116,.115),P(.189,.171,.174),P(.103,.211,.21),P(.006,.214,.238),P(-.09,.276,.264)],flame,red,.032,.002)
  filament(skull,[P(.247,.142,.106),P(.154,.208,.173),P(.034,.232,.208),P(-.061,.251,.229)],0xffdc79,amber,.016,.002)
  silkStroke(skull,0xeab65c,[P(.243,.023,.179),P(.136,-.019,.245),P(.043,-.011,.265),P(-.077,.038,.258)],.012)
  silkStroke(skull,sea,[P(.172,-.056,.206),P(.075,-.062,.25),P(-.069,-.036,.257),P(-.156,.013,.24)],.01)
  // Branching deer antlers, dark roots and warm ivory tips.
  const start=P(-.041,.158,.131),fork=P(-.207,.365,.215)
  filament(skull,[start,P(-.114,.276,.179),fork,P(-.378,.414,.247),P(-.53,.473,.244),P(-.641,.538,.258)],0xb87430,0xffdf89,.061,.002,28,10)
  filament(skull,[P(-.165,.33,.204),P(-.213,.436,.231),P(-.218,.521,.218),P(-.18,.616,.221)],0xd99135,ivory,.038,.002)
  filament(skull,[P(-.385,.42,.247),P(-.474,.489,.272),P(-.513,.584,.262)],amber,ivory,.026,.002)
  filament(skull,[P(-.106,.264,.179),P(-.109,.334,.156),P(-.083,.416,.136)],amber,ivory,.026,.001)
  ball(skull,amber,-.084,.229,s*.158,.063,.032,.064).rotation.z=.48
  for(let i=0;i<2;i++){
   const ear=plume(skull,i?red:teal,i?flame:amber,'tuft',s,-.081,.09+i*.008,s*(.156+i*.022),i?.23:.325,i?.048:.083,1.18)
   ear.rotation.set(s*.84,-s*(PI-.782),.469,'YZX')
  }
  for(let i=0;i<7;i++){
   const f=plume(face,[red,blue,teal,ink,teal,blue,red][i],i===3?sea:amber,i===0?'flame':'cover',s,.003,.145-i*.048,s*(.182+.049*sin(i*PI/6)),.473+.06*sin(i*.81)-i*.012,.075,1.35)
   f.rotation.order='YZX';mane.push({f,i,s})
  }
  for(let i=0;i<2;i++){
   const x=.271+.124*i,z=.177-.034*i
   filament(skull,[P(x,-.062,z),P(x+.005,-.113,z+.006),P(x-.016,-.157-.027*i,z)],0xffdf96,0xfff8e9,.024,.001,10)
  }
  for(let i=0;i<3;i++){
   const f=plume(chin,i%2?red:amber,ivory,'flame',s,.311,-.052,s*(i*.051+.017),.281-i*.042,.034)
   f.rotation.set(s*.45,-s*(PI-.234),-.764+i*.12,'YZX')
  }
  for(let l=0;l<3;l++){
   const beard=[P(.204-.04*l,-.095,.186),P(.162-.063*l,-.139,.222),P(.026-.085*l,-.173,.249),P(-.093-.136*l,-.189+.032*l,.298),P(-.213-.18*l,-.162+.024*l,.356)]
   const shape=filament(face,beard,l%2?0xf0ae50:0x278e87,l%2?0xffedbd:0x90e8c4,.017-.002*l,.0017,19)
   tendrils.push({s,points:beard,update:shape,rest:beard.map(v=>v.clone()),trim:true})
  }
  const points=[P(.444,-.019,.153),P(.511,-.061,.255),P(.473,-.08,.386),P(.291,-.104,.468),P(-.084,-.12,.515),P(-.302,-.064,.572),P(-.386,.028,.643),P(-.322,.081,.674)]
  const update=filament(face,points,0xfcb646,0xffe9a9,.016,.0023,31)
  tendrils.push({s,points,update,rest:points.map(v=>v.clone())})
  ball(skull,amber,.458,-.027,s*.157,.033,.032,.027)
 }
 // Ruby crest and five streamers nest between the antlers.
 for(let i=-2;i<=2;i++){
  const f=plume(skull,i%2?flame:red,amber,'flame',i<0?-1:1,.155-.032*abs(i),.206-.017*abs(i),i*.055,.524-.058*abs(i),.051,1.58)
  f.rotation.set(0,PI+i*.14,.254-.016*abs(i),'YZX')
 }
 ball(skull,amber,.198,.169,0,.049,.065,.042).rotation.z=.57
 ball(skull,0xdf4527,.217,.184,0,.041,.055,.033).rotation.z=.57
 solidColorMesh(face,skull);solidColorMesh(jaw,chin)

 const collar=new T.Group(),holder=group(collar,0,0,0)
 collar.position.y=.019;collar.rotation.y=-PI/2
 holder.name='YingWings';holder.scale.setScalar(.483)
 let flap,paws,wing=-1,claw=-1,shoulder,revision=DragonDress.revision
 function setLook(w,c){
  if(wing!==w){
   const prior=flap
   wing=w;shoulder=w===3?16:w===0?14:15
   joints[shoulder].add(collar)
   flap=makeYingWings(w,holder,joints)
   prior?.dispose()
   holder.userData.style=w
  }
  if(claw!==c){
   paws?.dispose()
   paws=makeYingClaws(joints,c);claw=c
  }
  revision=DragonDress.revision
 }
 const radius=i=>.014+.151*(1-(i/J)**1.94)+.039*exp(-((i-13)**2)/51)+.013*exp(-((i-39)**2)/78)
 for(let i=3;i<J-2;i+=2){
  const r=radius(i),set=new T.Group()
  const dorsal=plume(set,i%4===1?teal:0xc84c2b,i%4===1?sea:amber,'flame',1,0,r*.82,0,r*1.62,r*.294,1.16)
  dorsal.rotation.set(0,PI/2,i<17?.571:.438,'YZX')
  if(i<=13)for(let s of [-1,1]){
   const entry=plume(set,i%4===1?0xcf4225:0xc27821,0xfece65,'flame',s,s*r*.391,r*.81,0,r*1.93,r*.263,1.24)
   entry.rotation.set(-.12*s,PI/2-s*.42,.477,'YZX')
  }
  if(i%4===1)for(let s of [-1,1]){
   const f=plume(set,teal,amber,'cover',s,r*.685*s,r*.601,0,r*1.33,r*.309,1.1)
   f.rotation.set(.08,-PI*1.5+s*.376,.151,'YZX')
  }
  solidColorMesh(joints[i],set)
 }
 const endFan=group(joints[J-2],0,0,0);endFan.rotation.y=-PI/2
 for(let i=-4;i<=4;i++){
  const s=i<0?-1:1,u=abs(i),f=group(endFan,0,0,.015*i),l=.841-u*.119
  const q=new T.Group()
  plume(q,u%2?teal:ink,u===0||u===4?red:amber,'tail',s,0,-.009*u,0,l,.076,1.25)
  plume(q,u%2?sea:blue,u%2?amber:sea,'cover',s,0,.013-.009*u,0,l*.613,.06)
  solidColorMesh(f,q);f.rotation.order='YZX';tails.push({i,f})
 }
 const P=V(),lead=V(),p=V(),normal=V(),charm=parent===scene?rainCharm(root):null
 const basis=new T.Matrix4(),up=V(0,1,0)
 const table=Array.from({length:K+1},(_,j)=>[sin(tau*j/K),cos(tau*j/K)])
 const radii=joints.map((_,i)=>radius(i))
 let call=0,avoid=false
 function path(a,i,v,time){
  const phase=a*6-time*2.74
  const r=4.173+.342*sin(phase)-call*1.13+.184*cos(a*3+.13*time)
  const lift=max(0,-sin(a))**2
  v.set(r*sin(a),1.61+.326*sin(5.23*a-time*2.93)+lift*(1.77+call*.6)+.13*cos(phase*.63)+call*.68,r*cos(a))
  // Shorter waves travel from the scapula to the tail.
  v.y+=.093*sin(6.4*time-.213*i)*min(1,i/22)+.15*sin(3.9*time-.132*i)*((i/J)**3)
  if(parent===scene)v.y=skyLane.lift(a,v.y,avoid)
  return v
 }
 // The fitting room has a straight flight path and uses the same skeleton,
 // materials, gesture curves and skinning as the sea and the story reels.
 function showPath(t,beat,glide){
  const phase=t*.654,cycle=phase*2.54
  joints[0].position.set(0,.046*sin(phase*3.3)+.029*sin(beat-1.09)*(1-glide)+call*.071,0)
  for(let i=1;i<=J;i++){
   const s=i/J,follow=clamp((s-.16)/.48)
   const pitch=-.469*cos(s*4.18*PI-.62-.69*sin(cycle-s*3))-.061+.087*follow-.212*call*(1-follow)+.188*follow*sin(cycle-s*5.35)
   const yaw=(.049+follow*.791)*sin(cycle-s*8.8+1.33)+.079*sin(phase*1.78)
   joints[i].position.copy(joints[i-1].position).addScaledVector(p.set(-cos(pitch)*cos(yaw),sin(pitch),cos(pitch)*sin(yaw)),.0674)
  }
 }
 function update(rehearsal=null,tick=time,actionTime=tick,display=null){
  const time=actionTime
  root.visible=parent!==scene||stage>=4
  if(!root.visible)return
  if(!flap||revision!==DragonDress.revision)setLook(DragonDress.wing,DragonDress.claw)
  avoid=parent===scene&&rehearsal===null
  if(parent===scene)skyLane.refresh()
  if(avoid)skyLane.yieldLane(tick)
  const during=rehearsal??(endless&&arch&&arch.waveAt!==undefined?clamp((time-arch.waveAt)/3.7):0)
  call=display?.call??sin(PI*during)**2
  const a=.32*tick+.37+.48*call,bank=display?.bank??(.157*cos(5*a-tick*2.92)+.284*call)
  const beat=[3.58,4.116,3.38,3.82][wing]*time+.84
  const glide=display?.glide??max(0,sin(time*.81-.82))**2
  const stepSize=.0674
  if(display)showPath(time,beat,wing===2?1:glide)
  else{
   // March by arc length so diving over a tower cannot stretch the trunk.
   let angle=a,step=.01528
   path(a,0,joints[0].position,tick)
   for(let i=1;i<=J;i++){
    const prev=joints[i-1].position,current=joints[i].position
    for(let j=0;j<3;j++){
     path(angle-step,i,current,tick)
     if(j<2)step=clamp(step*stepSize/max(.001,prev.distanceTo(current)),.004,.038)
    }
    angle-=step
   }
  }
  for(let i=0;i<=J;i++){
   const g=joints[i]
   lead.subVectors(joints[max(0,i-1)].position,joints[min(J,i+1)].position).add(g.position)
   // All positions are in root space, including when the reel or fitting
   // mirror has already rotated the parent. Object3D.lookAt expects world space.
   g.quaternion.setFromRotationMatrix(basis.lookAt(lead,g.position,up))
   g.rotateZ(display?.083*cos(time*1.962-i*.14)+bank*.46:.127*cos((a-i*.01528)*5-tick*2.92)+bank*.66)
   for(let j=0;j<=K;j++){
    const r=radii[i],[dx,dy]=table[j]
    p.set(r*dx,r*dy,0).applyQuaternion(g.quaternion).add(g.position)
    vertices.setXYZ(i*(K+1)+j,p.x,p.y,p.z)
   }
  }
  vertices.needsUpdate=true;skin.computeVertexNormals()
  const n=skin.attributes.normal
  for(let i=0;i<=J;i++){
   const k=i*(K+1)
   normal.fromBufferAttribute(n,k).add(P.fromBufferAttribute(n,k+K)).normalize()
   n.setXYZ(k,normal.x,normal.y,normal.z);n.setXYZ(k+K,normal.x,normal.y,normal.z)
  }
  const breath=sin(time*1.86),swoop=wing===2?0:sin(beat-.93)*(1-glide)
  if(display)head.rotation.set(Math.asin(lead.set(0,0,1).applyQuaternion(joints[0].quaternion).y)-.043*sin(time*1.923)-.184*call,.091*sin(time*1.583)+.016,-.09*cos(time*1.445))
  else head.rotation.set(.079*sin(time*2.12)+.286*call-.036*swoop,.143*sin(time*1.91)-.214*call+.032*breath,.074*sin(time*2.29)-.12*bank)
  head.position.y=.013*breath-.015*swoop
  face.scale.set(1+.006*breath,1+.012*breath,1+.013*breath)
  jaw.rotation.z=-.048-.064*max(0,sin(time*1.54))**3-.389*call
  for(let eye of eyes)eye.scale.y=1.23-1.153*max(0,cos(time*1.63-.7))**173
  const incline=Math.asin(clamp((joints[shoulder+1].position.y-joints[shoulder-1].position.y)/(2*stepSize),-1,1))
  holder.rotation.z=incline*.709-(wing===1||wing===3?.104:.024)
  flap(time,beat,glide,bank,call)
  paws.pose(time*.654,beat,glide,call)
  for(let {s,f,i} of mane){
   f.rotation.set(s*1.227,-s*(PI-.326-.042*sin(i+time*3.81)),.563-i*.175+.095*sin(time*4.93-.653*i)+.062*swoop+.062*call,'YZX')
  }
  for(let {points,rest,s,update,trim} of tendrils){
   for(let i=1;i<points.length;i++){
    const k=i/(points.length-1)*(trim?.49:1)
    points[i].copy(rest[i])
    points[i].y+=k*(.105*sin(4.18*time-k*4.3+.34*s)+.097*call)
    points[i].z+=k*(.067*s*cos(3.18*time-k*4.48)+.078*bank)
    points[i].x+=k*.046*sin(2.7*time-k*4.1)
   }
   update()
  }
  if(charm)charm(head,during)
  for(let {i,f}of tails){
   f.rotation.y=PI+i*(.152+.042*sin(time*3.071)+.052*call)+.257*sin(time*3.4-i*.077)
   f.rotation.z=.195*sin(time*4-i*.312)-.112
  }
 }
 return {update,head,root,joints,setLook,get wing(){return wing},get claw(){return claw}}
}
