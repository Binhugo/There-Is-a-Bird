const canvas=$('canvas'),ray=new T.Raycaster(),plane=new T.Plane(V(0,1,0),0),target=V(),center=V(),pointer=V(),birdPos=bird.pivot.position
let watch=false,zoom=1,yaw=0,pitch=.63,follow=false,paused=false,auto=false,twig=false,time=0,last=0,held=null,order=null,job=null,phase='idle',timer=0,beat=0,sound,muted=true,toast,hasLand=false
function notice(s){$('#note').textContent=s;$('#note').style.opacity=1;clearTimeout(toast);toast=setTimeout(()=>$('#note').style.opacity=0,2400)}
function tone(h,d=.16,vol=.045,end=h){
 if(!sound||muted||sound.state!=='running'||document.hidden)return
 vol*=Score.fxVolume()
 const o=sound.createOscillator(),g=sound.createGain(),t=sound.currentTime
 o.frequency.value=h;o.frequency.exponentialRampToValueAtTime(end,t+d);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(sound.destination);o.start();o.stop(t+d)
}
function pause(){paused=!paused;$('#pause i').innerHTML=icon(paused?'play':'pause');$('#pause').title=paused?'继续':'暂停';$('#pause').setAttribute('aria-label',$('#pause').title)}
$('#pause').onclick=pause
$('#help').onclick=()=>$('dialog').showModal();$('#dismiss').onclick=()=>$('dialog').close()
onkeydown=e=>{if(East.sailing)return;if(e.code==='Space'&&focusTake){e.preventDefault();$('#actFreeze').click();return}if(!replaying&&e.code==='Space'&&!document.querySelector('dialog[open]')){e.preventDefault();pause()}}
function resize(){
 resolution()
 PaintQuality.reset()
 renderer.setSize(innerWidth,innerHeight)
 reshapeSky()
}
onresize=resize;resize()
// Mouse drags pin the clicked surface. Touch orbits use the active subject or map center.
const framingOffset=new T.Vector2()
let framingActor=null,touchFraming=false
function camera(dt,pin=null){
 const aspect=innerWidth/innerHeight,h=max(topDown?8.05:6.08,6.95/aspect)*(1+(focusTake?.pull||0))/zoom
 cam.top=h;cam.bottom=-h;cam.right=h*aspect;cam.left=-cam.right
 let aim=focusTake?focusTake.point:watch?dragon.joints[zoom>3.22?5:17].position:follow?birdPos:endless&&arch?.chasing?arch.shipView():target
 const actor=focusTake||(follow?bird:watch?dragon:null)
 if(actor!==framingActor){framingActor=actor;framingOffset.set(0,0);touchFraming=false}
 if(actor&&!pin&&held?.drag)pin=held.pin
 if(pin)touchFraming=false
 if(touchFraming){
  framingOffset.multiplyScalar(exp(-14*dt))
  if(framingOffset.lengthSq()<1e-10){framingOffset.set(0,0);touchFraming=false}
 }
 // Follow the bird exactly during a drag. Retain the dragon's eased transitions
 // between its head and body as a spread gesture crosses the zoom threshold.
 if(focusTake||follow&&(pinch||held?.drag&&touching(held.e)))center.copy(aim)
 else center.lerp(aim,1-exp(-dt*(watch?14:6)))
 const viewYaw=focusTake?yaw+focusTake.track:watch?yaw+time*.32:yaw
 const s=sin(viewYaw),c=cos(viewYaw),sp=sin(pitch),cp=cos(pitch)
 if(pin){
  if(actor)pin.track?.()
  const {u,v,p}=pin,across=u*cam.right,up=v*h
  if(actor){
   // Tracking keeps control of the moving subject. Store a framing adjustment
   // in screen axes, independent from the saved map and the actor's path.
   const dx=p.x-center.x,dz=p.z-center.z
   framingOffset.set(clamp(dx*c-dz*s-across,-cam.right*.78,cam.right*.78),
    clamp((p.y-center.y)*cp-(dx*s+dz*c)*sp-up,-h*.78,h*.78))
  }else{
   const forward=((p.y-center.y)*cp-up)/sp
   const x=p.x-c*across-s*forward,z=p.z+s*across-c*forward
   if(pin.empty){
    // Empty sky has no surface. Keep the board in reach along its edges.
    const bound=endless?9:rimRadius-.2
    center.set(clamp(x,min(-bound,center.x),max(bound,center.x)),center.y,clamp(z,min(-bound,center.z),max(bound,center.z)))
   }else center.set(x,center.y,z)
   target.copy(center)
  }
 }
 cam.position.set(s*cp,sp,c*cp).multiplyScalar(27).add(center)
 cam.lookAt(center)
 if(actor){cam.translateX(framingOffset.x);cam.translateY(framingOffset.y)}
 cam.updateProjectionMatrix();cam.updateMatrixWorld()
 if(largeSea)EastDistance.draw()
}
function overviewZoom(){return Math.min(1,5.98/rimRadius)}
function setZoom(z){zoom=clamp(z,endless?.65:Math.min(.75,overviewZoom()*.85),5)}
$('#plus').onclick=()=>setZoom(zoom*1.25);$('#minus').onclick=()=>setZoom(zoom/1.25)
$('#watch').onclick=()=>{if(arch)arch.chasing=null;switchPlan(false);if(watch)return $('#home').click();watch=true;follow=false;$('#focus').classList.remove('on');$('#watch').classList.add('on');zoom=2.45;pitch=.345; yaw=.713}
$('#home').onclick=()=>{if(arch)arch.chasing=null;switchPlan(false);watch=false;$('#watch').classList.remove('on');zoom=overviewZoom();yaw=0;pitch=.63;follow=false;target.set(0,0,0);$('#focus').classList.remove('on')}
$('#focus').onclick=()=>{if(arch)arch.chasing=null;switchPlan(false);if(watch)yaw=0;watch=false;$('#watch').classList.remove('on');follow=!follow;$('#focus').classList.toggle('on',follow);zoom=follow?3.65:overviewZoom();pitch=follow?.365:.63}
function point(e){
 plane.constant=-sea.uniforms.surge.value
 ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam)
 const p=ray.ray.intersectPlane(plane,V());if(!p)return
 if(endless&&arch)return arch.hit(e,p)
 {let hit=ray.intersectObject(seabed)[0];if(hit&&hit.point.y>sea.uniforms.surge.value)return hit.point}
 return p
}
function continuous(v){clearWaiting();$('#tray').hidden=true;if(!v){let hadZone=!!zone;clearZone();if(hadZone)save();if(auto&&order===job)order=null}auto=v;canvas.style.cursor=v?'crosshair':'';$('#auto').classList.toggle('on',v);$('#auto span').textContent=v?'停止连投':'连续填海';$('#auto i').innerHTML=icon(v?'stop':'lasso')}
$('#auto').onclick=()=>{if(largeSea)East.cancelTool();if(!auto&&(watch||follow))$('#home').click();if(twig||building!==null)material(false);continuous(!auto);if(auto){order=null;meter.hidden=false;meter.textContent='拖动画圈，松开填海 · 单击定点';notice(storySea&&passage.cleared<6?'圈出要筑的堤岸 · 自动垫高到本湾潮线':'沿想填的海域画一圈')}}
function material(v,keep=false){if(largeSea)East.cancelTool();endLot();twig=v;if(auto||!keep){continuous(false);order=null}clearPreview();$('#rock').classList.toggle('on',!v);$('#twig').classList.toggle('on',v);ui()}
$('#rock').onclick=()=>material(false);$('#twig').onclick=()=>material(true)
const marker=ring(scene,new T.MeshBasicMaterial({color:0xffdf70}),.85,.06,1,.36,.026)
marker.renderOrder=3
const arrow=mesh(scene,new T.OctahedronGeometry(.096),new T.MeshBasicMaterial({color:0xffc13d}),0,0,0,1,1.6,1)
function mark(x,z){marker.position.set(x,max(.055+sea.uniforms.surge.value,H(x,z)+.05),z)}
function validTree(x,z){if(endless)return arch.canPlant(x,z);return openAt(x,z)&&H(x,z)>dryLine&&fill[index(x,z)]>0&&lotSpace(x,z)&&plants.every(([a,b])=>hypot(a-x,b-z)>.28)}
function command(e){
 if(paused)return notice("点击继续后再投放")
 if(endless)return arch?.command(e)
 const p=point(e);if(!p||hypot(p.x,p.z)>spec.radius)return notice('请在玉盘内侧选择落点')
 if(!openAt(p.x,p.z))return notice('云雾未散 · 完成本湾图志后开海')
 if(largeSea&&East.tool)return East.useTool(p.x,p.z)
 clearPreview()
 if(building!==null)return placeLot(p.x,p.z)
 let [x,z]=snap(p.x,p.z)
 if(twig&&plants.length>=spec.trees)return notice('林地已满')
 if(twig&&!validTree(x,z)){
 let nearest=.33,pt
 for(let i=0;i<len;i++)if(height[i]>dryLine&&fill[i]>0){
 let a=pos.getX(i),b=pos.getZ(i),d=hypot(x-a,z-b)
 if(d<nearest&&validTree(a,b)&&openAt(a,b)){nearest=d;pt=[a,b]}}
 if(pt)[x,z]=pt
 }
 if(twig&&!validTree(x,z))return notice('这里种不下了，切换石子把岛再填大些')
 if(!twig&&(!canBuild(index(x,z))||H(x,z)>.88))return notice('这里已足够高，试试旁边的浅海')
 if(!openAt(x,z))return notice('先完成当前海湾的工程')
 if(mode==='free'){
 if(mound)return notice('请稍等石子落稳');if(twig){plant(x,z);ui();save()}else build(x,z)
 mark(x,z);return
 }
 enqueue({x,z,twig,type:twig?treeType:stoneType});tone(530,.1)
}
bindInput()
const trees=[]
function plant(x,z,size=0,kind=treeType){
 if(!size){addEvent(x,z,0);scatter(x,z,kind)}plants.push([x,z]);species.push(kind);let g=tree(x,z,.77,kind);g.scale.setScalar(size);trees.push(g);if(!size)Ecology.seed();renderer.shadowMap.needsUpdate=true
}
if(saved)saved.plants.forEach(([x,z],i)=>plant(x,z,.77,saved.species[i]))
if(!endless)Ecology.start(saved)
const journal=initialJournal()
function ui(){
 if(endless)return arch?.refresh()
 hasLand=height.some((h,i)=>h>dryLine&&fill[i]>0&&base[i]<=0)
 $('#twig').disabled=!hasLand;refreshTools();if(!hasLand&&twig){twig=false;$('#twig').classList.remove('on');$('#rock').classList.add('on')}
 let n=plants.length,k=!hasLand?0:n<3?1:2
 $('#chapter').textContent=['第一愿 · 东海','第二愿 · 萌芽','自由造境'][k]
 $('#title').textContent=['沧海一粟','草木初生','百鸟来仪'][k]
 $('#goal').textContent=['让第一块岩石露出海面','在新岛上种下三棵树','伙伴正在协助搬运'][k]
 $('progress').value=k?min(1,n/3):min(.92,drops/3)
 $('#stats').textContent='衔石 '+drops+' 次　 ·　 树木 '+n+' 棵'
 $('#tip').textContent=twig?'点击新岛种树 · 树木之间留一点距离':hasLand?'继续填海，或选择树枝在新岛种树':'点击金圈附近的浅海 · 长按可连续投石'
 if(chart)updateIsland()
 else{
  updateStory();relics()
  if(storySea)FeatherPath.check()
 }
 if(typeof updateNature==='function')updateNature()
}
if(!endless)ui()
const ripples=[],spray=[]
for(let i=0;i<3;i++){let m=ring(scene,new T.MeshBasicMaterial({color:0xe8ffff,transparent:true,depthWrite:false}),0,0,0,1,.019);m.renderOrder=4;m.visible=false;ripples.push(m)}
for(let i=0;i<22;i++){let m=poly(scene,0xd2ffff,0,0,0,.04,.08,.04);m.visible=false;spray.push(m)}
let splash=9,sx,sz
function impact(x,z,kind=stoneType){
 sea.uniforms.grain.value=kind==='sand'?1:kind==='basalt'?-.7:0;
 sx=x;sz=z;splash=0;tone(510,.24,.077,106);tone(850,.12,.04,1550)
}
let drawNow=true,mound=null
function build(x,z,type=stoneType,step=passage.cleared){
 clearPreview()
 if(endless)return arch.startDrop(x,z,type)
 if(free&&H(x,z)<0)impact(x,z,type)
 scatter(x,z,type)
 let cells=[],power=liftPower(type),spread=oreTypes[type].r
 const col=Math.round((x+spec.half)*15),row=Math.round((z+spec.half)*15)
 for(let j=max(0,row-16);j<=min(N,row+16);j++)for(let k=max(0,col-16);k<=min(N,col+16);k++){
 let i=j*L+k
 let dist=hypot(pos.getX(i)-x,pos.getZ(i)-z)
 if(dist<1&&canBuild(i,step))cells.push([i,fill[i], power*exp(-dist*dist*spread)*strokeNoise(i),dist])
 }
 if(!cells.length)return
 if(storySea&&East.protect(cells))return
 mound={x,z,cells,t:0,power,spread,step};drops++
}
function evolve(dt){
 if(mound&&endless)arch.rise(dt)
 else if(mound){
 let m=mound;m.t=min(1,m.t+dt*2.4)
 for(let [i,v,d,r] of m.cells){
  const wave=m.t===1?1:clamp((m.t-r*.395)/(1-r*.395))
  fill[i]=min(1.2-base[i],v+d*(1-(1-wave)**3))
 }
 terrain(m.cells);if(m.t===1||drawNow&&!largeSea)decorate()
 for(let tree of trees)tree.position.y=H(tree.position.x,tree.position.z)-.03
 if(m.t===1){
 mound=null;addEvent(m.x,m.z,m.power,m.spread,0,m.step);charge();renderer.shadowMap.needsUpdate=true;let old=hasLand;ui();save()
 if(!old&&hasLand&&!chart){notice('东海之上，已有立足之地 · 树枝已解锁');tone(1220,.4,.035,1930)}
 if(H(m.x,m.z)>contourLine()&&auto&&meter.hidden&&!order&&!zone&&!pen){continuous(false);if(!old&&hasLand&&!chart)notice('陆地初成 · 切换树枝种树')}
 mound=null
 }
 }
 bloom(dt)
 for(let g of trees)if(g.scale.x<.77)g.scale.setScalar(min(.77,g.scale.x+dt*.48))
 splash+=dt
 if(splash<2){
 const grit=sea.uniforms.grain.value,energy=1-grit*.29,spread=1+grit*.28
 ripples.forEach((m,i)=>{let t=splash-i*.13;m.visible=t>0&&t<1.15;m.position.set(sx,sea.uniforms.surge.value+.042,sz);m.scale.setScalar(.12+t*1.13*spread);m.material.opacity=clamp(1-t/1.15)*(.72-.18*grit)})
 spray.forEach((m,i)=>{let a=i*2.4,r=splash*(.5+i%5*.31)*spread,y=energy*(1.6+i%7*.33)*splash-6*splash*splash;m.visible=y>0;m.position.set(sx+r*cos(a),y+sea.uniforms.surge.value,sz+r*sin(a));m.scale.setScalar((.023+i%4*.009)*sqrt(energy));m.scale.y*=1.36+.64*energy;m.rotation.set(.46*sin(a),0,-.46*cos(a))})
 }
}

const birdShade=shadow(scene,0,0,0,.48,.24,shadeMat.clone())
const cargo=mesh(scene,stoneGeo,orePaint(0x977a60),0,0,0,.129,.106,.117),end=V(),start=V()
let duration=1,heading=0,fall=0,landed=false,waterHit=false
const helper=makeBird();helper.pivot.scale.setScalar(.51)
const pebble=poly(helper.grip,0xb08c71,0,0,0,.129,.106,.117)
function change(s,d){phase=s;timer=0;duration=d}
function releaseAt(o,y){
 const drift=clamp(1-fall/.196)**2
 o.position.set(job.x+(start.x-job.x)*drift,y,job.z+(start.z-job.z)*drift)
}
function easeWing(t){t=clamp(t);return t*t*(3-2*t)}
function angleBlend(a,b,t){return a+Math.atan2(sin(b-a),cos(b-a))*easeWing(t)}
// Stand on the open lip of the rock, facing across the cove. The old
// orientation put the tail fan inside the flowering tree behind the roost.
const mainPerch={x:.21,z:.16,yaw:.40},perchSites=new WeakMap()
function perchAt(out){
 const s=endless&&arch&&(arch.ox||arch.oz)?arch.sectors.get(OR.key(...arch.center)):null
 const seat=s?.rocks?islePerch(s.rocks.geometry):mainPerch
 if(storySea&&passage.roost&&EastView.perch(out))return .4
 if(out)out.set(nest.x+seat.x,nest.y+.028,nest.z+seat.z)
 return seat.yaw
}
// Outer islands can have a different tree or cliff beside each landing.
// Once per island, fit the folded wings, long tail and beak onto the planks.
function islePerch(geometry){
 let seat=perchSites.get(geometry)
 if(seat)return seat
 const grid=canopyGrid(geometry),cx=Math.round(nest.x*5)+32,cz=Math.round(nest.z*5)+32
 let best=Infinity
 for(const z of [.227,.115,0])for(const x of [0,-.106])for(const yaw of [.58,.8,.4,1.04,1.26,.1,1.5,-1.53,-1.84,-2.21,-2.67]){
  let score=.001*abs(.58-yaw)+.006*(abs(x)+abs(.227-z))
  if(score>=best)continue
  const c=cos(yaw),s=sin(yaw)
  for(let j=cz-9;j<=cz+9;j++)for(let k=cx-9;k<=cx+9;k++){
   const h=grid[j*65+k]-nest.y
   if(h<.16)continue
   const dx=(k-32)/5-nest.x-x,dz=(j-32)/5-nest.z-z
   const along=dx*c-dz*s,side=abs(dx*s+dz*c)
   if(along>1.14||along<-1.82||side>.56)continue
   score+=max(0,h-(along<-.5?.19:.06))*(.59-side)
  }
  if(score<best){best=score;seat={x,z,yaw}}
 }
 perchSites.set(geometry,seat)
 return seat
}
// Baked scenery includes trees which aren't in the player's grove. Cache a
// small skyline grid (5 samples per world unit) per mesh. Unloaded sectors can be garbage-collected.
const flightFields=new WeakMap()
function canopyGrid(geometry){
 let heights=flightFields.get(geometry)
 if(heights)return heights
 heights=new Float32Array(65*65)
 const p=geometry.attributes.position
 for(let i=0;i<p.count;i++){
  const y=p.getY(i)
  if(y<=0)continue
  const k=Math.round(p.getX(i)*5)+32+65*(Math.round(p.getZ(i)*5)+32)
  heights[k]=max(heights[k],y)
 }
 flightFields.set(geometry,heights)
 return heights
}
function canopyTop(data,x,z,radius,h){
 const u=x*5+32,v=z*5+32
 for(let j=max(0,floor(v-radius));j<=min(64,v+radius);j++)for(let k=max(0,floor(u-radius));k<=min(64,u+radius);k++){
  const y=data[j*65+k]
  if(y<=h)continue
  const d=(j-v)**2+(k-u)**2
  if(d<radius*radius)h=max(h,y*easeWing((radius-sqrt(d))/3))
 }
 return h
}
// A companion can be on the other side of a canopy from the main bird.
function clearCompanion(p){
 let y=max(p.y-.41,skyLane.above(p.x,p.z))
 function sample(mesh,x,z){
  if(mesh&&abs(p.x-x)<7.3&&abs(p.z-z)<7.3)y=canopyTop(canopyGrid(mesh.geometry),p.x-x,p.z-z,6,y)
 }
 if(fixedScene.visible)sample(fixedScene,fixedScene.position.x,fixedScene.position.z)
 if(endless)for(const s of arch.sectors.values())sample(s.rocks,s.lx,s.lz)
 p.y=max(p.y,y+.41)
}
const takeoff=V(),airway=new Float32Array(97)
let flightCourse=0,perchHeading=0,pathSteps=0
function planFlight(){
 skyLane.refresh()
 perchHeading=perchAt(takeoff)
 flightCourse=-Math.atan2(job.z-takeoff.z,job.x-takeoff.x)
 const reach=job.twig?.738:.86
 end.set(job.x-cos(flightCourse)*reach,skyLane.above(job.x,job.z)+.68,job.z+sin(flightCourse)*reach)
 const dx=end.x-takeoff.x,dz=end.z-takeoff.z
 const near=(x,z,m)=>x>=min(takeoff.x,end.x)-m&&x<=max(takeoff.x,end.x)+m&&z>=min(takeoff.z,end.z)-m&&z<=max(takeoff.z,end.z)+m
 const fields=[]
 function include(m,x,z){
  if(m&&near(x,z,9.2))fields.push({data:canopyGrid(m.geometry),x,z})
 }
 if(fixedScene.visible)include(fixedScene,fixedScene.position.x,fixedScene.position.z)
 if(endless)for(const s of arch.sectors.values())include(s.rocks,s.lx,s.lz)
 const peaks=skyLane.peaks.filter(p=>near(p.x,p.z,3.6))
 const bed=H(job.x,job.z)
 // Account for the new obstacle before the turn, not only on the next trip.
 peaks.push({x:job.x,z:job.z,y:job.twig?bed+1.02:min(1.2,bed+liftPower(job.type)),r:.31})
 function clearance(x,z){
  let h=max(sea.uniforms.surge.value,H(x,z))
  for(let j=0;j<8;j++)h=max(h,H(x+.86*cos(j*PI/4),z+.86*sin(j*PI/4)))
  for(const p of peaks){
   const a=p.x-x,b=p.z-z,d=a*a+b*b
   if(d<(p.r+1.85)**2)h=max(h,p.y*easeWing((p.r+1.85-sqrt(d))/.66))
  }
  for(const f of fields)h=canopyTop(f.data,x-f.x,z-f.z,9,h)
  return h+.54
 }
 end.y=max(end.y,clearance(end.x,end.z))
 // Sample the swept wings on both curves before launch. Dilate then smooth
 // the profile so the bird climbs before a roof and never snaps to its eave.
 pathSteps=clamp(Math.ceil(hypot(dx,dz)*5),30,96)
 const raw=new Float32Array(pathSteps+1)
 for(let i=0;i<=pathSteps;i++){
  const u=i/pathSteps,w=easeWing(u),x=takeoff.x+dx*w,z=takeoff.z+dz*w
  const r=sin(PI*u)**2*.22
  raw[i]=max(clearance(x+.16*r*dz,z-.16*r*dx),clearance(x-.26*r*dz,z+.26*r*dx))
 }
 for(let i=0;i<=pathSteps;i++){
  let h=0
  for(let j=max(0,i-3);j<=min(pathSteps,i+3);j++)h=max(h,raw[j])
  airway[i]=h
 }
 for(let i=0;i<=pathSteps;i++){
  let total=0
  for(let j=-3;j<=3;j++)total+=airway[clamp(i+j,0,pathSteps)]
  raw[i]=total/7
 }
 airway.set(raw)
 end.y=max(end.y,airway[pathSteps])
 if(stage>=4)skyLane.reserve()
}
function flightHeight(r){
 const t=r*pathSteps,i=min(pathSteps-1,floor(t)),a=sin(PI*r)*easeWing(min(r,1-r)/.15)
 const floorY=airway[i]+(airway[i+1]-airway[i])*(t-i)
 const y=takeoff.y+(end.y-takeoff.y)*easeWing(r)+a*1.08
 const extra=max(0,floorY-y)+.065*clamp(1-abs(floorY-y)/.26)**2
 return y+extra*easeWing(r/.344)*easeWing((1-r)/.14)
}
bird.pivot.rotation.order=helper.pivot.rotation.order='YZX'
function flight(dt){
 nextZone()
 if(!frameMode&&!auto&&building===null&&!free&&!East.tool&&held&&!held.drag&&!held.sent&&held.e.button===0&&performance.now()-held.t>320){held.sent=true;command(held.e)}
 timer+=dt*(endless?arch.speed():chart?1.64:blessState<0?1.94:unlocked[0]?1.65:plants.length>=3?1.27:1)
 let u=clamp(timer/duration),ease=u*u*(3-2*u),fly=0,bow=0,carry=0,glide=0,bank=0
 if(phase==='idle'){
 bird.pivot.rotation.z=0;bird.pivot.rotation.x=0;heading=perchAt(birdPos)
 if(order&&!mound&&dequeue()){clearPreview()
 provision(job)
 planFlight()
 change('pick',.38);u=0
 }
 }else if(phase==='pick'){
 bow=sin(PI*u)**2;carry=u>.48?1:0
 if(u===1){change('out',.58+takeoff.distanceTo(end)*.092);tone(870,.12,.016,1420)}
 }else if(phase==='out'||phase==='back'){
 let back=phase==='back'
 const r=back?1-u:u,arc=sin(u*PI)
 fly=easeWing((r-.098)/.236);carry=back?0:1
 birdPos.lerpVectors(back?end:takeoff,back?takeoff:end,ease)
 const offset=(back?-.26:.16)*arc*arc*.22
 birdPos.x+=(end.z-takeoff.z)*offset;birdPos.z-=(end.x-takeoff.x)*offset
 birdPos.y=flightHeight(r)
 glide=clamp((takeoff.distanceTo(end)-1.8)*.31)*easeWing((u-.17)*5)*easeWing((.864-u)*5)
 bank=fly*((back?.36:-.254)*sin(tau*u)-.088*arc)
 bird.pivot.rotation.z=fly*(.194*sin(tau*u)+.082*arc)
 bird.pivot.rotation.x=bank
 const turn=(r-.192)/.25
 heading=angleBlend(perchHeading,back?flightCourse+PI:flightCourse,turn)+(back?.244:-.17)*arc*easeWing(turn)
 if(u===1){
 if(back){
 if(building===null&&!autoAward&&!zone&&!pen&&!job.zone&&!order&&((auto&&meter.hidden)||held?.sent&&!held.drag)&&!job.twig&&H(job.x,job.z)<.88&&!twig)order=job
 change('idle',1)
 }else{change('drop',.74);landed=waterHit=false;fall=0}
 }
 }else{
 fly=1;bow=.24*sin(u*PI);fall+=dt
 let y=start.y-7.7*fall*fall,bed=H(job.x,job.z)
 if(waterHit)y=sea.uniforms.surge.value-2.7*(fall-waterHit)
 if(!job.twig){
 releaseAt(cargo,y);cargo.rotation.z+=dt*6
 if(y<=sea.uniforms.surge.value&&bed<sea.uniforms.surge.value&&!waterHit){impact(job.x,job.z,job.type);waterHit=fall}
 }
 if(y<=bed+.055&&!landed){
 landed=true
 if(job.twig){
 if(endless)arch.plant(job.x,job.z,job.type||treeType)
 else if(plants.length<spec.trees&&validTree(job.x,job.z)){plant(job.x,job.z,0,job.type||treeType);ui();save();tone(740,.4,.05,1480);if(plants.length===3&&!chart)notice('百鸟来仪 · 伙伴加入，搬运加速')}
 }else{build(job.x,job.z,job.type,job.step);if(bed>=0)tone(222,.14)}
 }
 const turn=easeWing((u-.37)/.63)
 heading=flightCourse+PI*turn
 bank=.43*sin(turn*PI)
 bird.pivot.rotation.x=bank;bird.pivot.rotation.z=.091*sin(turn*PI)
 birdPos.copy(end);birdPos.y+=.136*sin(turn*PI)
 if(u===1&&landed)change('back',duration+.16+takeoff.distanceTo(end)*.067)
 }
 if(phase==='drop')bow=max(bow,.37*sin(PI*clamp(fall/.2)))
 const angle=heading-bird.pivot.rotation.y
 bird.pivot.rotation.y+=Math.atan2(sin(angle),cos(angle))
 beat+=dt*(phase==='out'?13:phase==='back'?14:16)*(1-glide*.67)/sqrt(rate)
 const jaw=phase==='drop'?easeWing(1-fall/.109):phase==='pick'?easeWing((u-.321)/.169):carry
 bird.pose(time,fly,beat,bow,jaw,job?.twig,glide,bank)
 if(phase==='drop'&&!fall)bird.grip.getWorldPosition(start)
 const land=max(0,H(birdPos.x,birdPos.z))
 birdShade.position.set(birdPos.x,phase==='idle'||phase==='pick'?birdPos.y+.005:land+.04,birdPos.z)
 birdShade.material.opacity=.26/(1+max(0,birdPos.y-land)*.72)
 birdShade.rotation.z=bird.pivot.rotation.y
 birdShade.scale.y=.22+.43*fly
 stone.visible=!!carry&&!job?.twig
 branch.visible=!!job?.twig&&(!!carry||phase==='drop'&&!landed)
 if(phase==='drop'&&fall>0&&job.twig){
 if(branch.parent!==scene)scene.attach(branch)
 releaseAt(branch,start.y-7.7*fall*fall)
}else{
 if(branch.parent!==bird.grip){bird.grip.add(branch);branch.quaternion.identity()}
 branch.position.set(0,0,0)
}
 cargo.visible=phase==='drop'&&fall>0&&!job.twig&&!landed
 flightCompanion(time,fly,bank)
 if(travellingCourt.visible)clearCompanion(travellingCourt.position)
 if(helper.pivot.visible){
 const p=helper.pivot.position
 p.copy(birdPos);p.x-=.26+.52*fly;p.z+=.86+.81*fly
 p.y+=.44+.44*fly;clearCompanion(p)
 helper.pivot.rotation.copy(bird.pivot.rotation);helper.pose(time,fly,beat*1.27,bow,carry,false,glide,bank);pebble.visible=stone.visible
 }
 if(phase!=='idle'&&job)mark(job.x,job.z);else if(order)mark(order.x,order.z);else if(job)mark(job.x,job.z)
 marker.scale.setScalar(.95+.085*sin(time*4));arrow.position.copy(marker.position);arrow.position.y+=.31+.07*sin(time*4)
 marker.visible=arrow.visible=!!order||phase!=='idle'
}
function frame(now){
 if(!Prologue.active){if(storySea)East.dispatch(now);Prologue.dispatch()}
 PaintQuality.sample(now,!(paused||focusTake||Prologue.active||replaying||document.hidden||document.querySelector('dialog[open]')))
 if(storySea&&East.sailing){last=now;EastView.sailFrame(now);requestAnimationFrame(frame);return}
 if(Prologue.active){last=now;Prologue.frame(now);requestAnimationFrame(frame);return}
 if(focusTake){takeFrame(now);requestAnimationFrame(frame);return}

 if(replaying){film(now);animateLots();camera(.05);renderer.render(scene,cam);requestAnimationFrame(frame);return}
 const realDelta=clamp((now-last)/1000,0,.5);let dt=min(.075,realDelta);last=now
 if((paused||document.querySelector('dialog[open]'))&&!held&&!pinch&&Math.abs(last-(frame.idle||0))<120){requestAnimationFrame(frame);return}
 frame.idle=now
 if(!paused&&!document.querySelector('dialog[open]')){
 if(storySea&&passage.cleared<6&&(!document.hidden&&(order||phase!=='idle'||mound||held||pen||East.touch>0&&performance.now()-East.touch<30000)))passage.play+=realDelta
 time+=dt;age+=dt;if(endless)arch.pulse(dt);for(let n=0;n<rate;n++){drawNow=n===rate-1;flight(dt);evolve(dt);if(panel.open||(Prologue.pending||storySea&&passage.pending)&&phase==='idle')break}
 }
 skyTime();streamFlow(time);animateWorld();animateIsle();if(largeSea)EastView.frame(dt);drawTrace();animateNature();animateLots();details();camera(dt);drawZone();showPins();if(endless)arch.frame();if(frameMode)hideMarkers();if(autoAward&&phase==='idle'&&!mound&&!panel.open&&!frameMode){autoAward=false;if(result.main)islandReport(true)}renderer.render(scene,cam);requestAnimationFrame(frame)
}
async function launch(){
 $('#worldLink i').innerHTML=icon('chart')
 $('#quickHarbor').hidden=mode!=='story'
 $('#quickHarbor i').innerHTML=icon('junk')
 $('#quickHarbor').onclick=()=>goMap('harbor')
 $('#worldLink').hidden=endless
 $('#worldLink').onclick=()=>goMap('endless')
 initWorld();setupExtras();initStudio()
 if(endless)await prepareOcean()
 else setupLots()
 await Wardrobe.init()
 $('#wardrobe').onclick=openWardrobe
 skyTime();if(largeSea)East.init();else if(chart)zoom=overviewZoom();Prologue.init();Score.init()
 document.getElementById('boot').remove()
 if(islandReadError)warnMap()
 requestAnimationFrame(frame)
}
launch().catch(err=>{
 console.error(err)
 const el=$('#boot');if(el){el.id='failed';el.textContent='未能打开存档，原记录已保留。'+err.message}
})
