// Camera-local view of a persistent sea. The current sector and its neighbours
// use identical edge vertices, even when bought in a different order.
const OR=OceanRules
const originalNest=nest.clone()
const homeFloor=(x,z)=>base[index(x,z)]??-.38
if(openShelf)homeFloor.continental=(x,z)=>openShelf[index(x,z)]??-.38
const landMat=seabed.material
const markerRock=new T.OctahedronGeometry(1)
const outposts=new Map()
const starHues=[0xffcb53,0x6fffd4,0xffa99e]
function tileShore(mask){
 if(outposts.has(mask))return outposts.get(mask)
 const shell=new T.Group(),bronze=0xcd9043,jade=0x134e49
 box(shell,0x1b4a48,0,-.76,0,12,.41,12)
 for(let i=0;i<4;i++)if(mask&(1<<i)){
  let side=group(shell,0,0,0)
  side.rotation.y=PI/2-i*PI/2
  box(side,jade,0,-.425,5.997,12,.795,.129)
  for(const [y,h,z,w,c] of [[-.004,.078,5.997,.176,gold],[-.105,.031,6.081,.016,bronze],[-.618,.043,6.072,.018,bronze],[-.798,.083,6.015,.09,gold],[-.916,.14,5.855,.22,0x145452]])box(side,c,0,y,z,12.045,h,w)
  for(let j=0;j<26;j++){
   let x=(j-12.5)*12/26
   mesh(side,markerRock,j%2?0x6ebfa6:gold,x,-.36,6.066,.084,j%2?.086:.126,.043)
   for(let s of [-1,1]){
    let l=box(side,j%2?0x3c8676:0xdcae66,x+s*.132,-.36,6.068,.29,.02,.017)
    l.rotation.z=s*(j%2?-1:1)*.66
   }
  }
 }
 const g=bakeParts(shell)
 outposts.set(mask,g);return g
}
function districtScenery(v){
 const {q,info,base:land}=v
 if(!info.i)return null
 const g=new T.Group(),r=OR.random(OR.mix(q.x,q.z,873)),hue=OR.climates[info.i][2],snow=info.i===6
 const stones=[0x476868,0x728c7f,0x9c9176,0x81695a,0x7b9794,0xd2af70,0x839298]
 const x0=info.x0,z0=info.z0
 let crest=0
 for(let i=0;i<14;i++){
  const a=i*2.4,d=i===0?0:.19+.69*r(),x=x0+d*cos(a),z=z0+d*sin(a)
  const kind=info.i,wide=kind===4||kind===5
  const w=.175+r()*.197
  // Each province has its own silhouette, with low terraces in front of the landmark.
  const ridge=[0,1.36,1.87,1.548,.78,.89,2.37][kind]
  const y=!i?ridge+(.5-r())*.22:
   max(.105,ridge*(1-d*.79)*(.57+r()*.59)*(z>z0?.747:1))
  if(!i)crest=y
  const st=wide?mesh(g,gem,kind===5?(i%2?0xd9a25a:0xefbd73):0x79aca2,x,(y-.19)/2,z,w*1.49,(y+.25)/2,w*1.34):
   mesh(g,columnGeo,stones[kind],x,(y-.19)/2,z,w,y+.19,w)
  st.rotation.y=a
  poly(g,snow?0xe5f6f1:kind===4?0xfed8b4:kind===5?0xffd185:i%2?0x598646:0x8caa52,x,y,z,w*.85,.13,w*.88)
  if(!wide&&i>0&&i%2===0&&!(kind===2&&x>x0+.1)){
   const t=tree(x,z,.32+.268*r(),hue,g);t.position.y=y
  }
 }
 for(let i=0;i<420;i++){
  const n=floor(r()*OR.COUNT),x=n%OR.W/10-6,z=floor(n/OR.W)/10-6,y=land[n]
  if(y<-.07||hypot(x-x0,z-z0)<1.14||hypot(x+2.66,z+1.82)<.883)continue
  if(y>.069&&r()>.25){
   const t=tree(x,z,.31+.49*r(),r()>.24?hue:'pine',g);t.position.y=y-.016
  }else{
   const w=.062+r()*.131
   poly(g,info.i===4?[0xe49673,0xf0c77c,0xdd8579][i%3]:stones[info.i],x,y+.024,z,w,w*(.6+r()),w*1.12)
  }
 }
 provinceLandmarks(g,v,crest)
 // A small roost in every province keeps transport local.
 const rx=-2.66,rz=-1.82
 const landing=max(.24,land[42*OR.W+33]+.21)
 mesh(g,gem,0x857969,rx,landing-.31,rz,.63,.332,.45)
 cyl(g,0x9b6439,rx,landing-.046,rz,.49,.48,.085,9)
 for(let i=0;i<7;i++)box(g,i%2?0xe7b968:0xd99d51,rx,landing-.011,rz+.108*(i-3),.94-.069*abs(i-3),.041,.097)
 const roost=group(g,rx,landing,rz)
 for(let side of [-1,1]){
  for(let end of [-1,1]){
   const px=.362*side,pz=.25*end
   cyl(roost,0x64341d,px,-.134,pz,.038,.051,.362,8)
   cyl(roost,gold,px,.057,pz,.042,.047,.032,8)
  }
  timber(roost,0x482e22,V(-.365,-.106,side*.29),V(.364,-.106,side*.29),.029)
 }
 for(let j=0;j<11;j++){
  const d=.034+.044*r()
  poly(roost,[0xb29162,0xf5d092,0xad8660][j%3],.239+r()*.169,.017+.04*r(),r()*.337-.177,d,d*.846,d)
 }
 return {geometry:bakeParts(g),nest:V(rx,landing+.012,rz)}
}
function medallion(p,i,x,z){
 let g=group(p,x,.069,z)
 const mat=new T.MeshBasicMaterial({color:starHues[i]})
 ring(g,mat,0,0,0,.308,.018,48)
 ring(g,mat,0,0,0,.382,.007,48)
 const m=group(g,0,.298,0)
 mesh(m,markerRock,mat,0,0,0,.124,.208,.124)
 ring(m,gold,0,0,0,.181,.012,36).rotation.x=PI*.22
 const halo=glowSprite(m,0,0,0,.88,starHues[i])
 return {g,m,halo,mat}
}
function oceanTint(h,seed,out){
 let j=1,y=h+.009*sin(seed*1.55)
 while(j<landPalette.length-1&&y>landPalette[j][0])j++
 const [a,lo]=landPalette[j-1],[b,hi]=landPalette[j]
 out.copy(lo).lerp(hi,clamp((y-a)/(b-a))).multiplyScalar(.951+.047*sin(seed*8721))
}
const shorePaint=[null,0xbd8b56,0xffd986,0x536880].map(hex=>hex?new T.Color(hex):null)
class SectorView{
 constructor(arch,v,lx,lz,mask){
  this.v=v;this.q=v.q;this.lx=lx;this.lz=lz;this.root=group(scene,lx,0,lz)
  const g=this.geo=new T.PlaneGeometry(12,12,OR.SPAN,OR.SPAN);g.rotateX(-PI/2)
  const w=this.water=g.clone()
  coastalWater(w,v.info)
  this.y=g.attributes.position
  this.c=new T.BufferAttribute(new Float32Array(OR.COUNT*3),3)
  this.h=new T.BufferAttribute(new Float32Array(OR.COUNT),1)
  g.setAttribute('color',this.c);w.setAttribute('level',this.h)
  for(let i=0;i<OR.COUNT;i++)this.set(i,v.values[i])
  this.land=mesh(this.root,g,landMat,0,0,0);this.land.receiveShadow=true
  this.ocean=mesh(this.root,w,sea,0,0,0);this.ocean.renderOrder=1
  this.edge=mesh(this.root,tileShore(mask),cutMat,0,0,0)
  const scenery=districtScenery(v)
  if(scenery){
   this.rocks=mesh(this.root,scenery.geometry,cutMat,0,0,0);this.rocks.castShadow=this.rocks.receiveShadow=true
   this.nest=scenery.nest
  }else this.nest=originalNest
  this.keys=v.info.marks.map(([x,z],i)=>medallion(this.root,i,x,z))
  this.refreshIslet()
 }
 set(k,val){
  const y=this.v.base[k]+val/OR.SCALE
  this.h.setX(k,y);this.y.setY(k,y)
  oceanTint(y,k%OR.W+this.q.x*120+121*(floor(k/OR.W)+this.q.z*120),landColor)
  const coat=this.v.coats[k]
  if(coat&&y>-.1){
   const amount=(coat===3?.69:coat===2?.68:.27)*clamp((y+.1)*8)*(.94+.06*sin(k*15))
   landColor.lerp(shorePaint[coat],amount)
   if(coat===3)landColor.multiplyScalar(.92+.12*sin(y*43))
  }
  this.c.setXYZ(k,landColor.r,landColor.g,landColor.b)
 }
 redraw(){
  this.h.needsUpdate=this.c.needsUpdate=this.y.needsUpdate=true
  this.geo.boundingSphere=null
 }
 refreshIslet(){
  if(this.meadow){this.root.remove(this.meadow);this.meadow.geometry.dispose()}
  const g=new T.Group(),v=this.v
  for(let k=0;k<OR.COUNT;k++){
   const y=this.h.getX(k)
   if(!v.values[k]||y<.01)continue
   const j=OR.mix(k,this.q.z,this.q.x)>>>0
   if(j%10>=2)continue
   const x=(k%OR.W)/10-6,z=floor(k/OR.W)/10-6
   const r=.041+.041*((j>>5)&31)/31
   poly(g,y<.107?0xbfa47c:(j%13===0?0xffb940:j%2?0x608736:0x9bbc51),x,y-.012,z,r*.74,r*(y<.107?.88:1.6),r)
  }
  if(g.children.length)this.meadow=mesh(this.root,bakeParts(g),cutMat,0,0,0)
  else this.meadow=null
 }
 update(){
  if(this.rocks&&this.tint!==season){tintCanopy(this.rocks.geometry,season);this.tint=season}
  this.keys.forEach(({g,m,halo},i)=>{
   g.visible=!frameMode&&!(this.q.marks&(1<<i))
   if(!g.visible)return
   m.position.y=.313+.056*sin(time*2.4+i)
   m.rotation.y=time*1.51+i
   halo.material.opacity=.46+.18*sin(time*3.1+i)
  })
 }
 dispose(){
  this.flameLight?.material.dispose();this.flameCore?.material.dispose()
  scene.remove(this.root);this.geo.dispose();this.water.dispose();this.rocks?.geometry.dispose();this.meadow?.geometry.dispose()
  for(let {g,m,mat,halo} of this.keys){
   for(const o of [g.children[0],g.children[1],m.children[1]])o.geometry.dispose()
   mat.dispose();halo.material.dispose()
  }
 }
}
class Archipelago{
 constructor(world){
  this.world=world;this.sectors=new Map();this.m=world.m
  Ecology.enter(world)
  world.exchange.onDelivery=(...args)=>this.unload(...args)
  this.center=this.m.home.slice();this.ox=this.center[0]*12;this.oz=this.center[1]*12
  this.origin=world.tile(...this.center);this.seaPins=[];this.buildRefs=[]
  this.lastSecond=-1;this.pauseSave=false;this.pendingRelocate=null
 }
 save(){
  const m=this.m
  if(!this.inited||this.pauseSave)return TideStore.finish()
  m.home=this.center.slice()
  m.lastMaterial=stoneType;m.lastTree=treeType
  m.zone=zone&&outline.length>2?outline.map(p=>[p.x,p.z]):null
  return TideStore.persist(this.world)
 }
 height(x,z){
  const q=this.get(x,z)
  if(!q)return -.8
  const view=this.sectors.get(OR.key(q.x,q.z))
  if(!view)return this.world.at(x+this.ox,z+this.oz)
  let k=roundLocal(z-view.lz)*OR.W+roundLocal(x-view.lx)
  return view.h.getX(k)??-.8
 }
 get(x,z){return this.world.locate(this.ox+x,this.oz+z)}
 active(x,z){return this.sectors.get(OR.key(this.center[0]+OR.sector(x),this.center[1]+OR.sector(z)))}
 hit(e,p){
  let result
  for(const item of this.sectors.values()){
   if(abs(p.x-item.lx)>12||abs(p.z-item.lz)>12)continue
   const hit=ray.intersectObject(item.land,false)[0]
   if(hit&&hit.point.y>0&&(!result||hit.distance<result.distance))result=hit
  }
  return result?result.point:p
 }
 nearby(){
  let list=[]
  for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++){
   const q=this.world.tile(x+this.center[0],z+this.center[1])
   if(q)list.push([q,x*12,z*12])
  }
  return list
 }
 refill(){
  const previous=this.sectors
  this.sectors=new Map()
  const keep=new Set()
  for(const [q,x,z]of this.nearby()){
   const id=OR.key(q.x,q.z),v=this.world.view(q)
   let mask=0
   OR.vec.forEach(([u,w],i)=>{if(!this.world.tile(q.x+u,q.z+w))mask|=1<<i})
   let s=previous.get(id)
   if(s){
    s.lx=x;s.lz=z;s.root.position.set(x,0,z);s.edge.geometry=tileShore(mask)
   }else s=new SectorView(this,v,x,z,mask)
   this.sectors.set(id,s);keep.add(id)
   if(!x&&!z)nest.copy(s.nest)
  }
  for(const [id,s]of previous)if(!keep.has(id))s.dispose()
  this.world.evict(keep)
  fixedScene.visible=abs(this.ox)<=12&&abs(this.oz)<=12
  fixedScene.position.set(-this.ox,0,-this.oz)
  waterfall.visible=fixedScene.visible;waterfall.position.copy(fixedScene.position)
  for(let o of mistDrops)o.visible=fixedScene.visible
  for(let o of windows){
   if(!o.userData.anchor)o.userData.anchor=o.position.clone()
   o.position.copy(o.userData.anchor).add(fixedScene.position)
  }
  this.syncTrees();this.syncBuildings();this.gates();this.syncLamps()
  renderer.shadowMap.needsUpdate=true
 }
 syncTrees(){
  this.releaseGrove();this.treeRefs=[]
  for(const t of trees)scene.remove(t)
  plants.length=species.length=trees.length=0
  for(const {q,lx,lz} of this.sectors.values())for(const [i,[x,z,k]]of q.trees.entries()){
   this.treeRefs.push({q,i})
   const g=tree(lx+x,lz+z,.77,k)
   plants.push([lx+x,lz+z]);species.push(k);trees.push(g)
  }
  this.batchGrove()
 }
 releaseGrove(){
  for(const {batch}of this.canopySet||[]){scene.remove(batch);batch.dispose()}
  this.canopySet=[];this.batched=0
 }
 batchGrove(){
  this.releaseGrove()
  if(trees.length<20)return
  const copies=new Map()
  for(const tree of trees){
   if(tree.scale.x<.769)continue
   tree.visible=false;this.batched++
   const key=OR.key(OR.sector(tree.position.x),OR.sector(tree.position.z))+'|'+tree.geometry.id
   if(!copies.has(key))copies.set(key,[])
   copies.get(key).push(tree)
  }
  for(const rows of copies.values()){
   const batch=new T.InstancedMesh(rows[0].geometry,cutMat,rows.length)
   batch.castShadow=batch.receiveShadow=true;scene.add(batch)
   this.canopySet.push({batch,rows})
  }
  this.alignGrove()
 }
 alignGrove(){
  for(const {batch,rows}of this.canopySet){
   rows.forEach((t,i)=>{t.updateMatrix();batch.setMatrixAt(i,t.matrix)})
   batch.instanceMatrix.needsUpdate=true;batch.boundingSphere=null
  }
 }
 syncBuildings(){
  lots.length=this.buildRefs.length=0
  for(const {q,lx,lz}of this.sectors.values())q.lots.forEach(([x,z,k,a,t],i)=>{
   lots.push([x+lx,z+lz,k,a,t,k===7?q.port?.rank||0:0])
   this.buildRefs.push({q,i})
  })
  displayLots(lots);this.syncWonders();this.syncCrossings()
 }
 setHome(x,z,pan=false){
  if(!this.world.tile(x,z))return
  if(phase!=='idle'||mound){this.pendingRelocate=[x,z];order=null;continuous(false);notice('精卫返航后前往新海域');panel.close();return}
  const oldX=this.ox,oldZ=this.oz
  order=null;clearWaiting();auto=false;zone=pen=null;clearZone()
  this.center=[x,z];this.ox=x*12;this.oz=z*12;this.origin=this.world.tile(x,z)
  const drift=sea.uniforms.shift.value
  // Keep wave crests in the same place under the pointer as the camera origin changes.
  if(pan){drift.x+=this.ox-oldX;drift.y+=this.oz-oldZ}
  if(!pan||abs(drift.x)>24000||abs(drift.y)>24000)drift.set(0,0)
  this.refill()
  job=null;birdPos.copy(nest);clearPreview();wisps.length=0;splash=10
  for(const obj of [...ripples,...spray,debris])obj.visible=false
  if(!pan){
   $('#home').click();center.set(0,0,0);yaw=-.18;zoom=.93
  }else{
   target.x+=oldX-this.ox;target.z+=oldZ-this.oz
   center.x+=oldX-this.ox;center.z+=oldZ-this.oz
  }
  material(false);this.save()
  panel.close();notice(this.world.name(this.origin)+' · '+this.coord(x,z));camera(1)
 }
 moveto(x,z){
  if(!this.get(x,z))return false
  return !!this.active(x,z)
 }
 panFinish(){
  if(follow||watch||mound||order||phase!=='idle'||zone||pen||frameMode)return
  const q=this.get(target.x,target.z)
  if(q&&q!==this.origin&&(abs(target.x)>6.29||abs(target.z)>6.29))this.setHome(q.x,q.z,true)
 }
 startDrop(x,z,type){
  const b=this.world.brush(x+this.ox,z+this.oz,type)
  if(!b){if(auto&&!zone)continuous(false);return}
  scatter(x,z,type);mound={b,t:0,x,z};drops++
 }
 rise(dt){
  // The chart can be opened during the half second of a rising shoal.
  // Re-evaluate once if new neighbours acquired ownership of the boundary.
  const pending=mound.b
  if(pending.count!==this.world.tiles.size){
   mound.b=this.world.brush(pending.x,pending.z,pending.type)||pending
  }
  const {b}=mound
  const t=mound.t=min(1,mound.t+dt*2.4)
  for(const [v,changes]of b.changes){
   const item=this.sectors.get(OR.key(v.q.x,v.q.z))
   if(!item)continue
   for(const [k,a,c,r]of changes){
    const step=t===1?1:clamp((t-r*.395)/(1-r*.395))
    item.set(k,a+(c-a)*(1-(1-step)**3))
   }
   item.redraw()
  }
  for(const t of trees)t.position.y=H(t.position.x,t.position.z)-.03
  if(this.canopySet.length)this.alignGrove()
  if(t===1){
   const {x,z}=mound
   const award=this.world.commit(b);mound=null;drops=this.m.drops
   for(const [v,changes]of b.changes){
    const item=this.sectors.get(OR.key(v.q.x,v.q.z))
    if(item){for(const [k]of changes)item.set(k,v.values[k]);item.redraw();item.refreshIslet()}
   }
   if(zone?.bins)this.recountZone(x,z)
   if(this.roads?.length)this.syncCrossings(x,z)
   this.floatReward(x,z,'+'+award+' 贝')
   if(auto&&!zone&&!pen&&meter.hidden&&H(x,z)>.025)continuous(false)
   renderer.shadowMap.needsUpdate=true
   this.refresh();this.save()
  }
 }
 canPlant(x,z){
  const item=this.active(x,z)
  if(!item||(item.q.trees.length>=180&&item.q!==this.movingTree?.q)||this.height(x,z)<=.025||!this.raised(item,x,z))return false
  return !this.landmarks.some(l=>hypot(x-l.x,z-l.z)<.68)&&!this.roads.some(r=>segmentGap(x,z,...r.ends)<.24)&&lotSpace(x,z)&&plants.every(([a,b],i)=>this.treeRefs[i]===this.movingTree||hypot(x-a,z-b)>.287)
 }
 raised(item,x,z){return item.v.values[roundLocal(z-item.lz)*OR.W+roundLocal(x-item.lx)]>0}
 plant(x,z,kind){
  if(!this.canPlant(x,z)||!this.world.plant(this.ox+x,this.oz+z,kind))return
  const g=tree(x,z,.77,kind);g.scale.setScalar(.05)
  plants.push([x,z]);species.push(kind);trees.push(g)
  const q=this.get(x,z);this.treeRefs.push({q,i:q.trees.length-1})
  if(trees.length-this.batched>=24)this.batchGrove()
  scatter(x,z,kind);renderer.shadowMap.needsUpdate=true
  this.floatReward(x,z,'+'+this.world.timberYield(this.get(x,z),kind)+' 木')
  this.refresh();this.save();tone(775,.31,.032,1440)
 }
}
const roundLocal=n=>clamp(Math.round((n+6)*OR.RES),0,OR.SPAN)

