// Store boundaries on the sea plane so the selection follows the camera.
let outline=[],zone=null,pen=null
const overlay=$('#boundary'),shape=$('#shape'),meter=$('#meter'),screen=V()
function seaPoint(e){
 plane.constant=-sea.uniforms.surge.value
 ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam)
 return ray.ray.intersectPlane(plane,V())
}
function clearZone(){
 if(order?.zone)order=null
 zone=pen=null;outline=[];overlay.style.display='none';meter.hidden=true
}
// Clip the green brush to the bay in which it was drawn. The discarded part
// remains visible as a thin dashed outline. A suspended circle keeps this edge
// after crossing a chapter boundary and even after a reload.
function outlineMask(){
 const step=zone?.step??passage.cleared
 const edge=[],y=sea.uniforms.surge.value
 const point=(r,t)=>{
  screen.set(r*sin(t),y,r*cos(t)).project(cam)
  edge.push(((screen.x+1)*innerWidth*.5).toFixed(1)+','+((1-screen.y)*innerHeight*.5).toFixed(1))
 }
 const cut=storySea?min(5,step)*24:120
 if(cut)for(let i=0;i<=cut;i++)point(spec.radius,tau*i/120)
 if(cut<120)for(let i=cut;i<=120;i++)point(innerReach,tau*i/120)
 $('#openEdge').setAttribute('d','M'+edge.join('L')+'Z')
 shape.setAttribute('clip-path','url(#seaLimit)')
 $('#excludedInk').setAttribute('points',shape.getAttribute('points'))
}
function drawZone(){
 if(!outline.length)return
 overlay.style.display='block'
 shape.setAttribute('points',outline.map(p=>{
  screen.copy(p);if(largeSea)screen.y=sea.uniforms.surge.value;screen.project(cam)
  return ((screen.x+1)*innerWidth*.5).toFixed(1)+','+((1-screen.y)*innerHeight*.5).toFixed(1)
 }).join(' '))
 if(largeSea)outlineMask()
}
function inside(x,z){
 let hit=false
 for(let i=0,j=outline.length-1;i<outline.length;j=i++){
  const a=outline[i],b=outline[j]
  if((a.z>z)!==(b.z>z)&&x<(b.x-a.x)*(z-a.z)/(b.z-a.z)+a.x)hit=!hit
 }
 return hit
}
function regionDown(e){
 if(!auto||e.button!==0||largeSea&&East.tool)return false
 if(paused){notice('请先继续游戏');return true}
 if(watch||follow){notice('请退出跟随镜头，再圈选海面');return true}
 clearZone();order=null;clearTimeout(toast);$("#note").style.opacity=0
 pen={id:e.pointerId,x:e.clientX,y:e.clientY,draw:false}
 outline=[seaPoint(e)];return true
}
function regionMove(e){
 if(!pen||pen.id!==e.pointerId)return false
 if(hypot(e.clientX-pen.x,e.clientY-pen.y)<(pen.draw?3:6))return true
 pen.draw=true;pen.x=e.clientX;pen.y=e.clientY
 outline.push(seaPoint(e))
 if(outline.length>640)outline=outline.filter((_,i)=>i%2===0)
 return true
}
function contourLine(){
 return storySea&&passage.cleared<6?Works.tides[passage.cleared]+.015:dryLine
}
function regionUp(e){
 if(!pen||pen.id!==e.pointerId)return false
 regionMove(e)
 const drawn=pen.draw;pen=null
 if(!drawn){
  clearZone();save()
  if(free){
   const pt=point(e)
   if(pt&&openAt(pt.x,pt.z)&&canBuild(index(pt.x,pt.z))&&H(pt.x,pt.z)<=dryLine){
    zone={cells:[index(pt.x,pt.z)],total:1,point:true}
    nextZone();return true
   }
   continuous(false)
  }
  command(e);return true
 }
 if(endless)return arch.captureZone()
 const cells=[]
 for(let i=0;i<len;i++){
  if(height[i]>contourLine()||!canBuild(i))continue
  let x=pos.getX(i),z=pos.getZ(i)
  if(openAt(x,z)&&inside(x,z))cells.push(i)
 }
 if(!cells.length){clearZone();save();notice(storySea?'请在已开海域圈选低于潮线的海岸':'请围住一片尚未露出水面的海域');return true}
 zone={cells,total:cells.length,line:contourLine(),step:passage.cleared};save()
 meter.hidden=false;meter.textContent='圈选完成 · 准备填海'
 if(!mound&&phase==='idle')nextZone()
 return true
}
function nextZone(){
 if(!zone||pen||!auto||mound||phase!=='idle'||order)return
 if(endless)return arch.nextZone()
 let best=-1,score=-Infinity
 const pending=zone.cells.filter(i=>height[i]<=(zone.line??dryLine))
 if(!pending.length){continuous(false);notice('已填出新陆地');tone(1190,.38,.04,1660);return}
 // Prefer dense clusters of low terrain, then finish small gaps.
 let bins=new Map()
 for(let i of pending){
  let k=floor(i/L/7)*64+floor(i%L/7),b=bins.get(k)||[0,0,0]
  b[0]++;b[1]+=pos.getX(i);b[2]+=pos.getZ(i);bins.set(k,b)
 }
 for(let i of pending){
  let k=floor(i/L/7)*64+floor(i%L/7),b=bins.get(k)
  let x=pos.getX(i),z=pos.getZ(i)
  let value=b[0]*.04-hypot(x-b[1]/b[0],z-b[2]/b[0])+height[i]*.75
  if(value>score){score=value;best=i}
 }
 let x=pos.getX(best),z=pos.getZ(best)
 meter.hidden=false;meter.textContent=zone.point?'定点填海 · 成陆后自动停止':(storySea?'圈内越潮 ':'圈内成陆 ')+floor(100*(1-pending.length/zone.total))+'%　·　拖动可重画'
 mark(x,z)
 if(free)build(x,z)
 else order={x,z,twig:false,zone:true,type:stoneType,step:zone.step}
}
function cancelGesture(){
 held=null
 if(pen)clearZone()
}
