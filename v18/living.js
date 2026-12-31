function minnow(bronze){
 const g=new T.Group(),tail=new T.Group()
 const fin=bronze?0xc54824:0x145972,back=bronze?0xf38621:0x1d808d
 mesh(g,gem,back,0,0,0,.127,.058,.052)
 mesh(g,gem,0xffecb0,.022,-.018,0,.101,.035,.047)
 poly(g,fin,-.024,.05,0,.047,.031,.009).rotation.z=.67
 for(let a of [-1,1]){
  ball(g,0xf7d18b,.081,.015,.036*a,.019,.021,.011)
  ball(g,0x102932,.087,.017,.044*a,.012,.014,.008)
  ball(g,0xffffff,.093,.022,.049*a,.005,.005,.003)
  poly(g,fin,-.02,-.006,.053*a,.047,.01,.019).rotation.y=.53*a
  for(let i=0;i<5;i++)poly(g,0xffd580,.029-.019*i,.023,.046*a,.006,.006,.005)
  poly(tail,fin,-.044,.018*a,0,.063,.026,.016).rotation.z=-.45*a
 }
 return [bakeParts(g),bakeParts(tail)]
}
const scales=[minnow(false),minnow(true)],fish=[]
for(let i=0;i<17;i++){
 const g=group(scene,0,0,0),[body,tail]=scales[i%4===0?1:0]
 mesh(g,body,cutMat,0,0,0)
 mesh(g,tail,cutMat,-.11,0,0)
 fish.push(g)
}
const shoalLimit=largeSea?5300:1600,rushLimit=largeSea?3640:1000
const sprouts=new T.InstancedMesh(ico,new T.MeshStandardMaterial({color:0xffffff}),shoalLimit)
sprouts.instanceMatrix.setUsage(T.DynamicDrawUsage);sprouts.frustumCulled=false;scene.add(sprouts)
// Tapered ink strokes on newly raised earth. Batch them separately from
// the rounded pebbles so foreground plants still read at portrait zoom.
const shorelineRushes=(()=>{
 const g=new T.BufferGeometry(),vertices=[],colors=[]
 for(let i=0;i<4;i++){
  const a=i*2.4,x=cos(a),z=sin(a),h=.76+.28*cos(1.72*i)
  function blade(r,w,y,tint){
   vertices.push(r*x-w*z,y*h,r*z+w*x)
   colors.push(tint,tint,tint*.97)
  }
  blade(0,0,-.14,.27);blade(.24,-.35,.65,.63);blade(.19,.32,.61,.81)
  blade(.24,-.35,.65,.63);blade(.72,0,1,1);blade(.19,.32,.61,.81)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals()
 const m=new T.InstancedMesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),rushLimit)
 m.frustumCulled=false;m.count=0;scene.add(m);return m
})()
// A shuffled grid distributes a fixed decoration budget across every coast,
 // rather than exhausting it on the north side of a large island.
const shoalOrder=(()=>{
 const order=Uint32Array.from({length:len},(_,i)=>i)
 if(!largeSea)return order
 const r=randFrom(96597)
 for(let i=len-1;i;i--){const j=floor(r()*(i+1)),x=order[i];order[i]=order[j];order[j]=x}
 return order
})()
function decorate(){
 let n=0,b=0,o=new T.Object3D()
 for(let at=0;!endless&&at<len&&n+b<shoalLimit;at++){
 const i=shoalOrder[at]
 if(!fill[i]||base[i]>0||height[i]<-.55)continue
 let h=height[i],grass=h>.165,stone=h<.06
 let h1=(Math.imul(i+47,1597334677)>>>0)/4294967296
 let h2=sin(i*72.137)*45921.324;h2-=floor(h2)
 let cluster=.53+.17*sin(pos.getX(i)*11)+.19*cos(pos.getZ(i)*14)
 if(h2>(grass?cluster*.65:.09))continue
 let v=h1
 o.position.set(pos.getX(i)+.045*cos(i*78),h-.018,pos.getZ(i)+.04*sin(i*92))
 o.rotation.set(.24*v,i*.79,.31*cos(i))
 if(largeSea&&grass&&v<.18){
  const radius=.023+v*.39
  const bud=v<.038
  o.position.y=h+(bud?.038:-.023)
  o.scale.set(radius*(bud?1.7:1.34),radius*(bud?1.3:1.41),radius)
  o.updateMatrix();sprouts.setMatrixAt(n,o.matrix)
  sprouts.setColorAt(n++,new T.Color(bud?(v<.018?0xffce56:0xfff9cb):v<.09?0x346d56:0x71a33c));continue
 }
 if(grass){
  if(b===rushLimit)continue
  o.position.set(pos.getX(i),h-.014,pos.getZ(i))
  o.scale.set(.063,.049+.084*v,.067)
  o.updateMatrix();shorelineRushes.setMatrixAt(b,o.matrix)
  shorelineRushes.setColorAt(b++,new T.Color(v>.9?0xdbc671:v>.4?0x739351:0x97ab61))
  continue
 }
 o.scale.set(.047+v*.059,.039+.048*v,.063+v*.059)
 o.updateMatrix();sprouts.setMatrixAt(n,o.matrix)
 sprouts.setColorAt(n++,new T.Color(stone?(v>.53?0x697e78:0x96a39a):0xd3b77d))
 }
 sprouts.count=n;sprouts.instanceMatrix.needsUpdate=true;if(n)sprouts.instanceColor.needsUpdate=true
 shorelineRushes.count=b;shorelineRushes.visible=b>0
 if(b){shorelineRushes.instanceMatrix.needsUpdate=true;shorelineRushes.instanceColor.needsUpdate=true}
}
decorate()
function details(){
 fish.forEach((f,i)=>{
 let a=time*.36+i*.23+floor(i/6)*2.7,r=1.31+.16*sin(i*921),x=2.39+cos(a)*r,z=.45+sin(a)*r*1.62
 f.children[1].rotation.y=.46*sin(i+time*11);f.position.set(x,-.104,z);f.visible=H(x,z)<-.17;f.rotation.y=-Math.atan2(1.62*cos(a),-sin(a))+.23*sin(time*8+i)
 })
}




// Glows use a radial falloff rather than a flat plane.
const glowTex=(()=>{
 const c=document.createElement('canvas');c.width=c.height=96
 let ctx=c.getContext('2d'),g=ctx.createRadialGradient(48,48,0,48,48,48)
 g.addColorStop(0,'#ffffffed');g.addColorStop(.18,'#ffffff92');g.addColorStop(.45,'#ffffff44');g.addColorStop(1,'#ffffff00')
 ctx.fillStyle=g;ctx.fillRect(0,0,96,96);return new T.CanvasTexture(c)
})()
function glowSprite(p,x,y,z,r,c){
 let o=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:c,transparent:true,opacity:.69,blending:T.AdditiveBlending,depthWrite:false}))
 o.scale.setScalar(r);o.renderOrder=4;return put(p,o,x,y,z)
}
function tinyTurtle(p){
 let g=group(p,0,0,0)
 mesh(g,gem,0x508664,0,.046,0,.177,.107,.136)
 mesh(g,gem,0x9fbf6b,0,.071,0,.141,.096,.109)
 ball(g,0x60a27d,.174,.046,0,.075,.061,.061)
 for(let s of [-1,1]){
  ball(g,0x102e32,.209,.064,s*.046,.012,.012,.012)
  for(let i of [-1,1])poly(g,0x387561,.091*i,.025,.123*s,.051,.028,.087).rotation.y=-s*.54
 }
 return g
}
const bestiary=[
 ['bird','精卫','主岛东侧是她衔石的地方。','白喙赤足，日复一日往返山海。'],
 ['fish','青鳞鱼','找找东面浅海的鱼影。','追逐水中细碎的日光。'],
 ['crab','招潮蟹','填出一段新沙滩。','挥着一大一小两只螯。'],
 ['butterfly','金粉蝶','在新岛上种一棵树。','它会守在新叶旁。'],
 ['sparrow','赤羽雀','在一张海图种三棵树。','小小的伙伴也能衔石。'],
 ['turtle','青背龟','去灵龟洄湾或月牙藏海找它。','沿着水眼缓慢游弋。'],
 ['fox','赤狐','种两棵丹枫，树边留出一点空地。','喜欢躲在火红的叶片间。'],
 ['fawn','梅花鹿','种两棵青松和一棵碧桃，给林旁留一片草地。','春来啃食抽芽的嫩枝。'],
 ['glow','流萤','种两株碧桃，在月夜观察花丛。','风静时，一点一点照亮林下。'],
 ['dragon','应龙','点亮六盏海灯，或去自由造境。','振翅巡海，金角衔云。']
]
const natureKey='jingwei.16.nature'
const known=readLocal(natureKey,{})
const discovered=Object.fromEntries(bestiary.map(([id])=>[id,!!known?.[id]]))
const seenCount=()=>Object.values(discovered).filter(Boolean).length
let hasWildlife=false
function learn(id){
 if(!discovered[id]){
  discovered[id]=true;setLocal(natureKey,discovered)
  if(hasWildlife&&!['bird','fish','dragon','turtle','sparrow','butterfly'].includes(id)){
   const name=bestiary.find(e=>e[0]===id)[1]
   $('#book').classList.add('unread');$('#book').title='新发现 · '+name
  }
 }
}
const wildRoot=group(scene,0,0,0)
function makeCrab(){
 let g=group(wildRoot,0,0,0)
 mesh(g,gem,0xee653c,0,.067,0,.114,.069,.078)
 let pincers=[]
 for(let s of [-1,1]){
  ball(g,0x34202b,s*.047,.127,.037,.018,.026,.017)
  for(let i=0;i<3;i++)timber(g,0xc94321,V(.068*s,.061,(i-1)*.034),V(.148*s,.008,(i-1)*.078),.017,.006,5)
  let claw=group(g,.088*s,.061,.055);pincers.push(claw)
  timber(claw,0xdd6131,V(),V(.035*s,.049,.041),.014,.013)
  poly(claw,0xf57c41,s*.037,.066,.056,.046,.049,.036)
  poly(claw,0xffcea0,s*.021,.103,.049,.018,.027,.019)
  if(s===1)claw.scale.setScalar(.76)
 }
 return {g,pincers}
}
function mammal(deer){
 const g=group(wildRoot,0,0,0),rust=deer?0xba7741:0xb94022,light=0xffe1b1,brown=0x512b2e,y=deer?.277:.19
 let head=group(g,.19,y+.049,0),tail=group(g,-.162,y,0),legs=[]
 mesh(g,gem,rust,0,y,0,.232,.12,.108)
 mesh(g,gem,light,.033,y-.036,0,.181,.09,.106)
 if(deer){
  timber(head,rust,V(-.06,-.027,0),V(.061,.143,0),.084,.059)
  for(let i=0;i<9;i++)poly(g,0xffe3ac,-.161+i*.031,y+.05+.019*sin(i*3),.08*(i%2?1:-1),.022,.019,.014)
 }
 const face=group(head,deer?.07:.02,deer?.154:.029,0)
 mesh(face,gem,rust,0,0,0,.114,.104,.104)
 mesh(face,gem,light,.067,-.04,0,.091,.055,.086)
 poly(face,brown,.15,-.032,0,.028,.024,.033)
 for(let s of [-1,1]){
  ball(face,0x181718,.063,.016,.079*s,.019,.022,.015)
  ball(face,0xffffff,.071,.022,.091*s,.005,.005,.005)
  let ear=poly(face,rust,-.026,.078,s*.068,.043,.108,.044)
  ear.rotation.x=s*(deer?.91:.36);ear.rotation.z=.2
  poly(face,0xecab88,.001,.105,.086*s,.02,.044,.024).rotation.x=s*.55
  if(deer){
   timber(face,brown,V(-.029,.046,s*.034),V(-.093,.218,s*.085),.018,.007,5)
   timber(face,brown,V(-.067,.15,s*.063),V(.009,.201,s*.07),.012,.005,5)
  }
  for(let i of [-1,1]){
   let leg=group(g,i*.114,y-.05,s*.05);legs.push(leg)
   timber(leg,rust,V(),V(0,-y*.49,0),.039,.028)
   timber(leg,brown,V(0,-y*.49,0),V(.01,-y+.05,0),.025,.017)
  }
 }
 if(deer)poly(tail,light,-.019,.003,0,.057,.052,.041)
 else{
  mesh(tail,gem,rust,-.153,.037,0,.202,.093,.087).rotation.z=-.27
  poly(tail,light,-.307,.094,0,.102,.061,.06).rotation.z=-.46
 }
 return {g,head,tail,legs}
}
const creatures={fox:mammal(false),fawn:mammal(true),crab:makeCrab()}
const insects=Array.from({length:24},(_,i)=>{
 let g=group(wildRoot,0,0,0)
 const pearl=poly(g,new T.MeshBasicMaterial({color:0xfff493}),0,0,0,.018,.018,.018)
 const aura=glowSprite(g,0,0,0,.29,0xffda49)
 return {g,pearl,aura}
})
const windows=[]
for(let i=0;i<2;i++){
 const light=glowSprite(scene,-3.17,3.42+.436*i,-1.85,.96,0xff9828)
 windows.push(light)
 const pane=box(scene,new T.MeshBasicMaterial({color:0xffcf61}),-3.17,3.43+.423*i,-2.05,.354-i*.031,.159,.354-i*.031)
 pane.rotation.y=.28;windows.push(pane)
}
const tracks=[]
for(let j=0;j<26;j++){
 const spark=glowSprite(scene,0,0,0,.167,0xffcd60)
 tracks.push(spark)
}
let flowering=[]
function updateNature(){
 ShoreGrove.invalidate()
 const main=endless&&arch?.sectors.get(OR.key(...arch.center))
 const bed=main?main.v.base:base,brush=main?main.v.values:fill,level=main?main.h.array:height
 const grid=main?OR.W:L,groundPos=main?main.y:pos
 const sites=[],beach=[]
 for(let j=0;j<level.length;j+=2){
  if(bed[j]>=0||brush[j]<=0||level[j]<.03||level[j]>.91)continue
  let x=groundPos.getX(j),z=groundPos.getZ(j)
  if(plantBlocked(x,z)||!lotSpace(x,z)||chart?.pins.some(([a,b])=>abs(a-x)<.3&&abs(b-z)<.3))continue
  if(level[j]<.106)beach.push(j)
  if(level[j]>.08&&level[j]<.79&&abs(level[j+2]-level[j-2])<.22&&abs(level[j+grid*2]-level[j-grid*2])<.22)sites.push(j)
 }
 let counts={maple:0,pine:0,cherry:0}
 flowering=[]
 for(let i=0;i<plants.length;i++){counts[species[i]]++;if(species[i]==='cherry')flowering.push(i)}
 function plantBlocked(x,z){return plants.some(([a,b])=>abs(a-x)<.245&&abs(b-z)<.245)}
 let reserved=[]
 for(let [id,allowed] of [['crab',true],['fox',counts.maple>=2],['fawn',counts.pine>=2&&counts.cherry>0]]){
  const o=creatures[id],pool=id==='crab'?beach:sites
  o.g.visible=!!(allowed&&pool.length)
  if(!o.g.visible)continue
  let i=pool[floor(pool.length*.47)],best=-1
  for(let step=0;step<min(pool.length,110);step++){
   const n=pool[floor(pool.length*step/min(pool.length,110))],x=groundPos.getX(n),z=groundPos.getZ(n)
   const [a,b]=plants[species.indexOf(id==='fox'?'maple':'pine')]||[x,z]
   const value=(reserved.every(([r,s])=>hypot(x-r,z-s)>.56)?10:0)+2/(1+hypot(x-a,z-b))+(z-b)*.07
   if(value>best){i=n;best=value}
  }
  o.x=groundPos.getX(i);o.z=groundPos.getZ(i);reserved.push([o.x,o.z]);learn(id)
 }
 learn('bird');learn('fish')
 if(plants.length)learn('butterfly')
 if(plants.length>=3)learn('sparrow')
 if(stage>=4)learn('dragon')
 if(chart?.refuges?.length)learn('turtle')
 hasWildlife=true
}
function canVisit(id){
 if(id==='bird'||id==='fish')return true
 if(id==='dragon')return stage>=4
 if(id==='sparrow')return plants.length>=3
 if(id==='glow')return flowering.length>=2
 if(id==='butterfly')return plants.length>0
 if(id==='turtle')return !!chart?.refuges?.length
 return !!creatures[id]?.g.visible
}
function visit(id){
 panel.close();$('#home').click()
 if(id==='dragon')return $('#watch').click()
 if(id==='bird'||id==='sparrow')return $('#focus').click()
 if(id==='glow')timeLock=3
 const [x,z]=id==='turtle'?chart.refuges[0]:id==='glow'?plants[flowering[0]]:id==='butterfly'?plants[0]:id==='fish'?[2.39,.45]:[creatures[id].x,creatures[id].z]
 target.set(x,max(0,H(x,z))+.25,z);pitch=.52;zoom=id==='fish'?2.45:4.25
}
function animateNature(){
 const night=skyUniform.uDark.value
 for(let i=0;i<windows.length;i++){
  windows[i].visible=night>.25||skyUniform.uFire.value>.52
  if(i%2===0)windows[i].material.opacity=.51+.15*sin(time*3.6)
 }
 for(let [id,o]of Object.entries(creatures)){
  if(!o.g.visible)continue
  const t=time*(id==='fox'?.9:.6)
  let x=o.x+.052*cos(t),z=o.z+.024*sin(t)
  if(id==='crab'){
   // A crab can sidestep along the waterline, but should turn back at a
   // cliff, building or tree instead of walking on top of it.
   const stride=prefs.calm?0:.235*sin(t*2.5+.4*sin(t*3))
   x=o.x;z=o.z
   for(let j=1;j<=6;j++){
    const u=o.x+stride*j/6,v=o.z+.32*(u-o.x),h=H(u,v)
    if(h<.02||h>.135||!lotSpace(u,v)||plants.some(([a,b])=>abs(u-a)<.16&&abs(v-b)<.16))break
    x=u;z=v
   }
  }
  o.g.position.set(x,max(.023,H(x,z)),z)
  if(id==='crab'){
   o.pincers[0].rotation.z=.64+(prefs.calm?0:.48*sin(time*4))
   o.g.rotation.y=-.31+(prefs.calm?0:.17*sin(t))
  }else{
   o.g.rotation.y=-.39+.53*sin(t)
   o.head.rotation.z=-.48*max(0,sin(t*1.9))+.052*sin(t*3)
   o.head.rotation.y=.4*sin(t*1.38)
   o.tail.rotation.y=.49*sin(t*3)
   o.legs.forEach((leg,i)=>leg.rotation.z=.073*sin(t*6+(i===1||i===2?PI:0)))
  }
 }
 ShoreGrove.update()
 const lit=flowering.length>=2&&night>.21
 if(lit)learn('glow')
 insects.forEach(({g,pearl,aura},i)=>{
  g.visible=lit
  if(!lit)return
  let [x,z]=plants[flowering[i%flowering.length]]
  let a=time*.61+i*1.83
  g.position.set(x+.65*cos(a),H(x,z)+.47+.34*sin(time*1.47+i),z+.63*sin(a*1.07))
  aura.material.opacity=.48+.41*sin(2.9*time+i*.42)
 })
 const windy=blessState<0&&phase!=='idle'&&!prefs.calm
 tracks.forEach((s,i)=>{
  s.visible=windy
  if(!windy)return
  let k=(time*1.57+i/26)%1
  s.position.copy(birdPos)
  s.position.x-=cos(bird.pivot.rotation.y)*k*1.35
  s.position.y+=.47+.2*sin(i*73.34+time)
  s.position.z+=sin(bird.pivot.rotation.y)*k*1.35+.32*sin(i*2.4)
  s.material.opacity=.83*(1-k)
 })
}
