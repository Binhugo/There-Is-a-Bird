// Screen gestures use pointer capture so releasing outside the sea never leaves a held action.
const fingers=new Map()
let pinch=null
function touching(e){return e.pointerType==='touch'}
function beginPointer(e){
 if(replaying||e.button===1)return
 if(arch?.chasing)arch.chasing=null
 canvas.setPointerCapture(e.pointerId);clearPreview()
 if(touching(e)){
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(fingers.size===2){
   const [a,b]=fingers.values()
   pinch={distance:max(5,hypot(a.x-b.x,a.y-b.y)),zoom,midX:(a.x+b.x)/2,midY:(a.y+b.y)/2,yaw,pitch}
   held=null
   if(pen)clearZone()
   return
  }
  if(fingers.size>2)return
 }
 if(pen||held||pinch)return
 if(!frameMode&&regionDown(e))return
 held={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),drag:false,e}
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
   }
   return
  }
 }
 if(regionMove(e)||!held||held.id!==e.pointerId)return
 let dx=e.clientX-held.x,dy=e.clientY-held.y
 if(held.drag||hypot(dx,dy)>5){
  held.drag=true
  if(!focusTake&&(e.shiftKey||e.altKey||topDown||endless&&held.e.button===0)&&!watch&&!follow){
   const d=cam.top*2/innerHeight
   target.x=clamp(target.x-dx*d*cos(yaw)-dy*d*sin(yaw)/sin(pitch),endless?-9: -5.8,endless?9:5.8)
   target.z=clamp(target.z+dx*d*sin(yaw)-dy*d*cos(yaw)/sin(pitch),endless?-9: -5.8,endless?9:5.8)
  }else{yaw-=dx*.007;pitch=clamp(pitch+dy*.006,.24,1.39)}
  held.x=e.clientX;held.y=e.clientY
 }
}
function releasePointer(e){
 if(touching(e))fingers.delete(e.pointerId)
 if(pinch){if(!fingers.size)pinch=null;return}
 if(!frameMode&&regionUp(e))return
 if(held?.id!==e.pointerId)return
 if(endless&&held.drag)arch?.panFinish()
 if(!held.drag&&!held.sent&&e.button===0&&!frameMode)command(e)
 held=null
}
function resetGesture(){fingers.clear();pinch=null;cancelGesture();clearPreview()}
function bindInput(){
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.onpointerdown=beginPointer;canvas.onpointermove=movePointer
 canvas.onpointerup=releasePointer;canvas.onpointercancel=resetGesture
 window.addEventListener('blur',resetGesture)
}

