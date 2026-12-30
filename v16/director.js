// Independent time line for close-ups. The real flight, pending stones,
// growth, tide clock and saves are left at their exact position.
let focusTake=null,actorBird=null
function lensUI(){
 const bar=$('#flightDirector')
 bar.hidden=!frameMode
 if(!frameMode)return
 $('#takeDragon').hidden=stage<4
 for(const [id,person] of [['takeSea',''],['takeBird','bird'],['takeDragon','dragon']]){
  const button=$('#'+id)
  button.classList.toggle('on',person===(focusTake?.kind||''))
  button.onclick=()=>changeTake(person)
 }
 $('#actTools').hidden=!focusTake
 $('#actFreeze').textContent=focusTake?.fixed?'播放':'定格'
 $('#actSlow').classList.toggle('on',!!focusTake?.slow)
 $('#actSlow').onclick=()=>{focusTake.slow=!focusTake.slow;lensUI()}
 $('#actFreeze').onclick=()=>{focusTake.fixed=!focusTake.fixed;lensUI()}
 $('#actScrub').oninput=e=>{
  if(!focusTake)return
  focusTake.fixed=true;focusTake.u=Number(e.target.value)/1000;lensUI()
 }
}
function stopTake(){
 if(!focusTake)return
 const o=focusTake
 for(const [m,visible]of o.was)m.visible=visible
 actorBird.pivot.visible=false;actorBird.scatter.visible=false
 sea.uniforms.splashAt.value.set(sx||0,sz||0,splash)
 target.copy(o.aim);center.copy(o.center)
 ;[yaw,pitch,zoom,watch,follow,topDown]=o.cam
 focusTake=null
 dragon.update();camera(1);last=performance.now()
}
function changeTake(kind){
 stopTake()
 if(!kind){lensUI();return}
 if(!actorBird){
  actorBird=makeBird()
  actorBird.pivot.rotation.order='YZX'
  actorBird.stone=mesh(actorBird.grip,stoneGeo,orePaint(0xc49766),0,0,0,.128,.106,.116)
  const layer=actorBird.scatter=group(scene,0,0,0)
  layer.visible=false
  actorBird.falling=mesh(layer,stoneGeo,orePaint(0xc49766),0,0,0,.128,.106,.116)
  actorBird.spray=Array.from({length:22},(_,i)=>poly(layer,i%3?0xcefff8:0x87e9ea,0,0,0,.023,.1,.023))
  actorBird.rings=Array.from({length:3},()=>ring(layer,new T.MeshBasicMaterial({color:0xe7fffc,transparent:true,depthWrite:false}),0,0,0,1,.016,64))
 }
 const list=[bird.pivot,birdShade,helper.pivot,travellingCourt,cargo,branch,...tracks,debris,dragon.root,...spray,...ripples]
 focusTake={kind,cam:[yaw,pitch,zoom,watch,follow,topDown],aim:target.clone(),center:center.clone(),
  was:list.map(o=>[o,o.visible]),point:V(),track:0,fixed:!!prefs.calm,slow:true,u:kind==='bird'?.427:.233}
 for(const o of list)o.visible=false
 watch=follow=topDown=false
 actorBird.pivot.visible=kind==='bird'
 yaw=kind==='bird'?.52:.686;pitch=kind==='bird'?.323:.353
 zoom=kind==='bird'?3.92:innerWidth>=innerHeight?2.812:2.394
 clearPreview();skyLane.refresh()
 if(kind==='bird'){
  applyMineral(actorBird.stone,stoneType);applyMineral(actorBird.falling,stoneType)
  const o=focusTake
  // Sample a fixed release point once, so backwards scrubbing uses the same trajectory.
  takeBird(o,diveAt)
  o.from=actorBird.grip.getWorldPosition(V())
  o.to=o.from.clone().add(V(.709*cos(o.track),0,-.709*sin(o.track)))
  const floorY=H(o.to.x,o.to.z),waterY=sea.uniforms.surge.value
  o.wet=floorY<waterY;o.to.y=o.wet?waterY+.022:floorY+.126
  o.air=sqrt(max(.01,o.from.y-o.to.y)/7.7)
  actorBird.scatter.visible=true
 }
 lensUI()
}
const diveAt=.571
function takeDrop(o,u){
 const a=actorBird,t=(u-diveAt)*6.96,dt=t-o.air,v=clamp(t/o.air)
 const fall=a.falling
 fall.visible=t>=0&&dt<0
 if(fall.visible){
  fall.position.lerpVectors(o.from,o.to,v)
  fall.position.y=o.from.y-7.7*t*t
  fall.rotation.set(t*3.6,t*2.4,t*7.8)
 }
 const s=sea.uniforms.splashAt.value
 if(o.wet&&dt>=0)s.set(o.to.x,o.to.z,dt)
 for(let i=0;i<a.spray.length;i++){
  const m=a.spray[i],angle=i*2.39,d=dt*(.57+.24*(i%5)),rise=dt*(2.25+1.44*sin(3.43*i)-6*dt)
  m.visible=dt>0&&rise>0&&o.wet
  if(!m.visible)continue
  m.position.set(o.to.x+d*cos(angle),o.to.y+rise,o.to.z+d*sin(angle))
  m.rotation.set(.58*sin(angle),0,-.58*cos(angle));m.scale.y=.04+.057*sin((i%4+1)*.59)
 }
 for(const [i,m] of a.rings.entries()){
  const age=dt-i*.101
  m.visible=age>0&&age<.812&&o.wet
  if(m.visible){
   m.position.copy(o.to);m.position.y+=.012
   m.scale.setScalar(.138+age*1.32);m.material.opacity=1-age/.812
  }
 }
 // Tilt down briefly so both the beak and the point of impact stay legible.
 const look=easeWing((t+.118)/.582)*easeWing((.458-dt)/.42)
 o.pull=.402*look
 o.point.lerp(o.to,.526*look)
}
function takeBird(o,u){
 const a=actorBird,b=a.pivot,clock=u*6.96
 const fly=easeWing((u-.135)/.1)*(1-easeWing((u-.82)/.166))
 const go=easeWing((u-.13)/.84)-.109*easeWing((u-.56)/.157)*easeWing((.947-u)/.236),heading=go*tau
 const arc=sin(go*PI),radius=2.08
 // A side-on circuit from the roost, with distinct pickup and braking beats.
 const initial=perchAt(b.position),floorY=b.position.y
 b.position.x+=radius*(1-cos(heading));b.position.z+=radius*sin(heading)
 const bank=.379*arc+.154*sin(heading)
 const soar=easeWing((u-.31)/.081)*easeWing((.567-u)/.085)
 const dive=easeWing((u-.489)/.093)*easeWing((.776-u)/.105)
 const bow=u<.152?.924*sin(PI*u/.152):.189*dive
 b.position.y=max(floorY+1.15*arc+.424*fly-.5*dive,
  floorY+fly*max(0,skyLane.above(b.position.x,b.position.z)+.68-floorY))
 b.rotation.set(-bank,angleBlend(initial,-PI/2+heading,fly),.17*sin(heading)-.249*dive+.112*fly,'YZX')
 const beat=clock*11.7-6.4*easeWing((u-.3)/.29)
 a.stone.visible=u>.079&&u<diveAt
 const grip=easeWing((u-.059)/.021)*easeWing((diveAt+.024-u)/.024)
 a.pose(clock,fly,beat,bow,grip,false,soar,bank)
 dressBird(a,Wardrobe.current().wear,clock,fly,bank)
 o.track=b.rotation.y
 o.point.copy(b.position);o.point.y+=.551
 o.point.x-=.123*cos(o.track);o.point.z+=.123*sin(o.track)
 if(o.from)takeDrop(o,u)
 return u<.15?'俯身衔石':u<.34?'振翅起飞':u<.53?'顺风滑翔':u<.693?'俯冲投石':u<.83?'侧身回旋':'收翅归巢'
}
function takeFrame(now){
 const o=focusTake,dt=clamp((now-last)/1000,0,.083)
 last=now
 if(!o.fixed)o.u=(o.u+dt*(o.slow?.42:1)/(o.kind==='bird'?6.96:19.635))%1
 const was=time
 try{
  time=o.u*(o.kind==='bird'?6.96:tau/.32)
  skyTime();sea.uniforms.splashAt.value.z=10;streamFlow(time);animateNature();animateLots()
  if(endless){
   for(const s of arch.sectors.values())s.update()
   for(const m of mistDrops){m.position.x-=arch.ox;m.position.z-=arch.oz}
   arch.sail();arch.fleetFrame();arch.animateWonders()
   if(arch.mist)arch.mist.visible=false
  }
  for(const s of tracks)s.visible=false
  if(o.kind==='bird')$('#actName').textContent=takeBird(o,o.u)
  else{
   const call=clamp((o.u-.38)/.218)
   dragon.update(call)
   o.track=time*.32
   o.point.copy(dragon.joints[zoom>3.3?6:18].position)
   const cruise=dragon.wing===2?'乘风巡海':'乘云展翼'
   $('#actName').textContent=call>0&&call<1?'引雨入海':o.u<.38?cruise:'回首摆尾'
  }
  $('#actScrub').value=Math.round(o.u*1000)
  if(endless)arch.beaconFrame()
  hideMarkers();camera(1)
  sea.uniforms.pan.value=o.track+yaw
  renderer.render(scene,cam)
 }finally{time=was}
}
