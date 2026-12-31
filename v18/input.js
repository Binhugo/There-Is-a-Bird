// Screen gestures use pointer capture so releasing outside the sea never leaves a held action.
const fingers=new Map()
let pinch=null
// Pick only on the first frame of an orbit. Use the surface a player can see,
// including raised shores, roofs and plumage. Never target fog, hints or rings.
const orbitRay=new T.Raycaster(),orbitMark=$('#orbitMark')
let wheelBurst=null
function orbitPin(x,y){
 const u=x*2/innerWidth-1,v=1-y*2/innerHeight
 orbitRay.setFromCamera({x:u,y:v},cam)
 const water=sea.uniforms.surge.value
 const surface=orbitRay.ray.intersectPlane(new T.Plane(V(0,1,0),-water),V())
 const hits=[]
 orbitRay.far=surface?surface.distanceTo(orbitRay.ray.origin)+.0001:cam.far
 scene.traverseVisible(o=>{
  if(o.isMesh&&o.material?.isMeshStandardMaterial&&o.material.visible&&!o.material.transparent)
   o.raycast(orbitRay,hits)
 })
 let nearest
 for(const hit of hits)if(!nearest||hit.distance<nearest.distance)nearest=hit
 // In a tracked shot, empty space lies on the subject plane. This avoids a
 // large lever arm to the ocean below a flying bird.
 const background=V(u*cam.right,v*cam.top,0).applyQuaternion(cam.quaternion).add(cam.position)
  .addScaledVector(orbitRay.ray.direction,27)
 const wet=surface&&(endless?arch?.active(surface.x,surface.z):hypot(surface.x,surface.z)<=spec.half+.22)
 const p=nearest?.point||((!follow&&!watch&&!focusTake&&wet&&surface)||background)
 const pin={u,v,p,empty:p===background}
 // A moving subject may travel quite far during one slow drag. Store a local
 // anchor on its surface, leaving the terrain and ordinary map pins fixed.
 if(nearest&&(follow||watch||focusTake)){
  const obj=nearest.object
  const actor=follow?bird.pivot:focusTake?.kind==='bird'?actorBird.pivot:dragon.root
  for(let root=obj;root;root=root.parent)if(root===actor){
   const local=obj.worldToLocal(p.clone())
   pin.track=()=>obj.localToWorld(p.copy(local))
   break
  }
 }
 return pin
}
function showPin(pin){
 orbitMark.style.left=(pin.u+1)*50+'%'
 orbitMark.style.top=(1-pin.v)*50+'%'
 orbitMark.hidden=false
}
function isPan(e){
 return !focusTake&&!watch&&!follow&&(e.shiftKey||e.altKey||(topDown||endless)&&e.button===0)
}
function stopChasing(){
 if(arch?.chasing){arch.chasing=null;target.copy(center)}
}
function wheelView(e){
 if(pen||replaying||pinch||Prologue.active||East.sailing)return
 e.preventDefault()
 if(!e.deltaY)return
 clearPreview();stopChasing()
 const x=e.clientX,y=e.clientY,now=performance.now()
 // Multiple wheel events often arrive before a new frame. Keep their first
 // surface hit, but discard it as soon as the pointer or view changes.
 const w=wheelBurst
 const reuse=!watch&&!follow&&!focusTake&&w&&x===w.x&&y===w.y&&now-w.t<150&&
  w.zoom===zoom&&w.yaw===yaw&&w.pitch===pitch&&w.at.equals(center)
 const pin=held?.pin||(reuse?w.pin:orbitPin(x,y))
 const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1)
 setZoom(zoom*exp(-clamp(delta,-700,700)*.001))
 camera(0,pin)
 wheelBurst=held?null:{x,y,t:now,zoom,yaw,pitch,pin,at:center.clone()}
 frame.idle=0
}
function touching(e){return e.pointerType==='touch'}
// Touch points specify the change of angle and scale, never a point in the world.
// The normal map starts at the platter origin. Preserve deliberate pans in the
// planning and endless views, and leave the current subject to the tracking rig.
function startTouchOrbit(){
 orbitMark.hidden=true
 if(follow||watch||focusTake){
  if(follow){
   // Preserve the previous screen composition when a flight is moving faster
   // than the camera. Decay that offset as the drag brings the bird to center.
   const delta=center.clone().sub(birdPos).applyQuaternion(cam.quaternion.clone().invert())
   framingOffset.x+=delta.x;framingOffset.y+=delta.y
   center.copy(birdPos)
  }
  touchFraming=true
 }else if(!topDown&&!endless)target.set(0,0,0)
}
function beginPointer(e){
 if(replaying||Prologue.active||East.sailing||e.button===1)return
 stopChasing();wheelBurst=null
 canvas.setPointerCapture(e.pointerId);clearPreview()
 if(touching(e)){
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(fingers.size===2){
   const [a,b]=fingers.values()
   pinch={distance:max(5,hypot(a.x-b.x,a.y-b.y)),zoom,midX:(a.x+b.x)/2,midY:(a.y+b.y)/2,yaw,pitch}
   startTouchOrbit()
   held=null
   if(pen)clearZone()
   return
  }
  if(fingers.size>2)return
 }
 if(pen||held||pinch)return
 if(!frameMode&&regionDown(e))return
 const pan=isPan(e)
 held={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),drag:false,e,pan,
  pin:pan||touching(e)?null:orbitPin(e.clientX,e.clientY)}
}
function movePointer(e){
 if(touching(e)&&fingers.has(e.pointerId)){
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(pinch){
   if(fingers.size===2){
    const [a,b]=fingers.values()
    setZoom(pinch.zoom*hypot(a.x-b.x,a.y-b.y)/pinch.distance)
    yaw=pinch.yaw-((a.x+b.x)/2-pinch.midX)*.007
    if(!topDown)pitch=clamp(pinch.pitch+((a.y+b.y)/2-pinch.midY)*.006,.24,1.39)
    camera(0);frame.idle=0
   }
   return
  }
 }
 if(regionMove(e)||!held||held.id!==e.pointerId)return
 let dx=e.clientX-held.x,dy=e.clientY-held.y
 if(held.drag||hypot(dx,dy)>5){
  if(!held.drag&&!held.pan&&touching(e))startTouchOrbit()
  held.drag=true
  if(held.pan){
   const d=cam.top*2/innerHeight,limit=endless?9:rimRadius-.2
   // A low-angle orbit can put the view center outside the normal pan box.
   // Allow a smooth return instead of snapping on the next pixel of motion.
   const bound=(old,next)=>clamp(next,min(-limit,old),max(limit,old))
   target.x=bound(target.x,target.x-dx*d*cos(yaw)-dy*d*sin(yaw)/sin(pitch))
   target.z=bound(target.z,target.z+dx*d*sin(yaw)-dy*d*cos(yaw)/sin(pitch))
  }else{
   yaw-=dx*.007
   if(!topDown)pitch=clamp(pitch+dy*.006,.24,1.39)
   camera(0,held.pin)
   if(held.pin)showPin(held.pin)
  }
  held.x=e.clientX;held.y=e.clientY
 }
}
function releasePointer(e){
 if(touching(e))fingers.delete(e.pointerId)
 if(pinch){orbitMark.hidden=true;if(!fingers.size)pinch=null;return}
 if(!frameMode&&regionUp(e))return
 if(held?.id!==e.pointerId)return
 orbitMark.hidden=true
 if(endless&&held.pan&&held.drag)arch?.panFinish()
 if(!held.drag&&!held.sent&&e.button===0&&!frameMode)command(e)
 held=null
}
function resetGesture(){wheelBurst=null;fingers.clear();pinch=null;orbitMark.hidden=true;cancelGesture();clearPreview()}
function bindInput(){
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.onwheel=wheelView
 canvas.onlostpointercapture=e=>{if(held?.id===e.pointerId||fingers.has(e.pointerId)||pen?.id===e.pointerId)resetGesture()}
 canvas.onpointerdown=beginPointer;canvas.onpointermove=movePointer
 canvas.onpointerup=releasePointer;canvas.onpointercancel=resetGesture
 window.addEventListener('blur',resetGesture)
}
