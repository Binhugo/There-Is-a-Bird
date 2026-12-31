// Bridges are stored once, in the sector of their first abutment.
// Recompute only the visible bridges; a new layer of sand can change deck height.
function segmentGap(x,z,a,b,c,d){
 const dx=c-a,dz=d-b
 const t=clamp(((x-a)*dx+(z-b)*dz)/max(.00001,dx*dx+dz*dz))
 return hypot(x-a-dx*t,z-b-dz*t)
}
function bridgeProfile(a,b,c,d){
 const l=hypot(c-a,d-b),y1=H(a,b)+.053,y2=H(c,d)+.053
 let lift=.125+.065*l
 for(let i=1;i<24;i++){
  let t=i/24,s=4*t*(1-t)
  const land=H(a+(c-a)*t,b+(d-b)*t)
  lift=max(lift,(land+.031-y1*(1-t)-y2*t)/max(.28,s))
 }
 return {l,y:t=>y1*(1-t)+y2*t+4*t*(1-t)*min(1.33,lift)}
}
function archedBridge(a,b,c,d){
 const {l,y}=bridgeProfile(a,b,c,d),g=new T.Group()
 const red=0xad3b24,ochre=0xcc8548,oak=0x73462e,slate=0x1f5755
 const n=Math.ceil(l/.099),m=Math.ceil(l/.465)
 function beam(color,x1,y1,x2,y2,z,h,w){
  const p=box(g,color,(x1+x2)/2,(y1+y2)/2,z,hypot(x2-x1,y2-y1)+.006,h,w)
  p.rotation.z=Math.atan2(y2-y1,x2-x1)
 }
 for(let j=0;j<n;j++){
  let t=j/n,u=(j+1)/n
  beam(j%3?0xe1ab68:0xd09456,t*l,y(t),u*l,y(u),0,.052,.359)
 }
 for(let s of [-1,1]){
  for(let i=0;i<=m;i++){
   const t=i/m,u=(i+1)/m,x=t*l,h=y(t),post=i===0||i===m,base=h-(post?.27:.118)
   if(i<m){
    beam(oak,x,h-.04,u*l,y(u)-.04,.139*s,.091,.057)
    beam(red,x,h+.161,u*l,y(u)+.161,.152*s,.033,.039)
    beam(ochre,x,h+.084,u*l,y(u)+.084,.152*s,.018,.023)
   }
   box(g,red,x,h+.084,s*.154,.042,.264,.044)
   cyl(g,gold,x,h+.216,s*.154,.032,.029,.024,7)
   poly(g,post?amberBridge:slate,x,h+.247,s*.154,.035,.035,.035)
   if(post||i%2===1){
    box(g,oak,x,(base-.41)*.5,s*.124,.062,base+.41,.064)
    box(g,post?slate:oak,x,h-.09,s*.12,.1,.09,.158)
    if(post)box(g,slate,x,h-.17,.112*s,.169,.213,.184)
   }
   if(post&&((!i&&s===1)||(i&&s<0))){
    box(g,red,x,h+.277,.154*s,.024,.217,.024)
    cyl(g,slate,x,h+.391,s*.155,.054,.072,.04,6)
    ball(g,0xff6531,x,h+.453,s*.155,.071,.074,.071)
    cyl(g,0xffce70,x,h+.472,s*.155,.072,.072,.012,8)
    cyl(g,slate,x,h+.548,s*.155,.019,.105,.064,6)
    poly(g,gold,x,h+.591,.155*s,.024,.046,.024)
   }
  }
 }
 const bridge=mesh(scene,bakeParts(g),cutMat,a,0,b)
 bridge.rotation.y=-Math.atan2(d-b,c-a)
 bridge.castShadow=bridge.receiveShadow=true
 return bridge
}
const amberBridge=0xe4b658
// The merchant seeks an actual stretch of water from the closest cells by
// the port. Rebuild the route whenever the navigable coast of that sector changes.
function tradePath(s,roads){
 const pier=s.q.lots.find(b=>b[2]===7)
 if(!pier)return
 const n=31,step=.36,origin=5.4,water=new Uint8Array(n*n)
 const x=i=>i%n*step-origin+s.lx,z=i=>floor(i/n)*step-origin+s.lz
 let start=-1,best=Infinity
 for(let i=0;i<n*n;i++){
  const a=x(i),b=z(i),d=hypot(a-pier[0]-s.lx,b-pier[1]-s.lz)
  if(H(a,b)>-.071||roads.some(r=>segmentGap(a,b,...r.ends)<.44))continue
  let clear=true
  for(let j=0;j<8&&clear;j++)if(H(a+.237*cos(j*PI/4),b+.237*sin(j*PI/4))>-.033)clear=false
  if(!clear)continue
  water[i]=1
  if(d<best){start=i;best=d}
 }
 if(start<0)return
 const ancestors=new Int32Array(water.length).fill(-2),fifo=[start]
 ancestors[start]=-1
 let goal=start,score=-1
 for(let k=0;k<fifo.length;k++){
  const i=fifo[k],d=hypot(x(i)-x(start),z(i)-z(start))
  if(d>=7.25){goal=i;break}
  if(d>score){score=d;goal=i}
  for(let j of [i-1,i-n,i+1,i+n]){
   if(water[j]&&ancestors[j]===-2&&abs(i%n-j%n)<2){ancestors[j]=i;fifo.push(j)}
  }
 }
 const path=[]
 for(let i=goal;i!==-1;i=ancestors[i])path.push(V(x(i),0,z(i)))
 if(path.length<4)return
 return new T.CatmullRomCurve3(path,false,'catmullrom',.44)
}
let merchantGeo
function merchantShip(){
 if(!merchantGeo){
  const hull=new T.Group(),sail=group(hull,.03,.032,0)
  loft(hull,[[-.293,.058,.012,.009],[-.228,.028,.064,.083],[-.016,.014,.053,.108],[.17,.028,.049,.087],[.26,.061,.037,.044],[.314,.094,.004,.002]],0x773e2b,10)
  box(hull,0xd9924f,0,.064,0,.418,.023,.143)
  for(let s of [-1,1])box(hull,0xc34926,-.03,.077,s*.085,.355,.026,.019)
  box(hull,0x305955,-.133,.125,0,.117,.079,.109)
  box(hull,0xe7b04d,-.133,.169,0,.142,.024,.132)
  cyl(sail,0x613826,0,.247,0,.011,.015,.449,7)
  for(let i=0;i<7;i++){
   let y=.12+i*.044,w=.163-.009*i
   const z=.03*sin(i*PI/6)
   const sheet=box(sail,i===1||i===5?0xca4829:0xfde8b5,w*.73,y,z,2*w,.047,.014);sheet.rotation.z=.082
   box(sail,0xa36c36,w*.73,y-.022,z,2*w+.019,.008,.021).rotation.z=.082
  }
  mesh(sail,gem,0xc7391b,-.068,.477,0,.088,.036,.012)
  sail.rotation.y=-.733
  merchantGeo=bakeParts(hull)
 }
 const vessel=mesh(scene,merchantGeo,cutMat,0,0,0)
 vessel.castShadow=true
 return vessel
}
Object.assign(Archipelago.prototype,{
 syncCrossings(x,z){
  skyLane.dirty=true
  if(x!==undefined){
   for(const r of this.roads){
    if(segmentGap(x,z,...r.ends)>1.84)continue
    scene.remove(r.model);r.model.geometry.dispose();r.model=archedBridge(...r.ends)
   }
   for(const s of this.sectors.values()){
    if(!OR.business(s.q)||abs(s.lx-x)>7.6||abs(s.lz-z)>7.6)continue
    const old=this.ships.find(v=>v.q===s.q)
    if(old&&old.path.points.every(p=>hypot(p.x-x,p.z-z)>1.98))continue
    const path=tradePath(s,this.roads)
    if(!path&&old){scene.remove(old.model);this.ships.splice(this.ships.indexOf(old),1)}
    else if(path&&old){old.path=path;old.dist=path.getLength()}
    else if(path)this.ships.push({q:s.q,path,model:merchantShip(),dist:path.getLength(),v:V(),to:V(),offset:s.v.info.a})
   }
   return
  }
  for(const r of this.roads||[]){scene.remove(r.model);r.model.geometry.dispose()}
  this.roads=[]
  for(const s of this.sectors.values())s.q.links.forEach(([a,b,c,d],i)=>{
   const ends=[s.lx+a,s.lz+b,s.lx+c,s.lz+d]
   if(!this.active(ends[2],ends[3]))return
   const model=archedBridge(...ends)
   this.roads.push({q:s.q,i,ends,model})
  })
  for(const v of this.ships||[])scene.remove(v.model)
  this.ships=[]
  for(const s of this.sectors.values()){
   if(!OR.business(s.q))continue
   const path=tradePath(s,this.roads)
   if(path)this.ships.push({q:s.q,path,model:merchantShip(),dist:path.getLength(),v:V(),to:V(),offset:s.v.info.a})
  }
  renderer.shadowMap.needsUpdate=true
 },
 sail(){
  for(let {path,model,dist,v,to,offset} of this.ships){
   let a=time*.724/max(2,dist)+offset,u=.5-.498*cos(a)
   path.getPointAt(u,v);path.getTangentAt(u,to)
   model.position.copy(v);model.position.y=.037+.019*sin(2.48*time+offset)
   const turn=PI*(1-Math.tanh(10*sin(a)))*.5
   model.rotation.set(.058*sin(3.74*time),-Math.atan2(to.z,to.x)+turn,.053*cos(2.48*time),'YZX')
  }
 },
 clearLink(){
  this.firstPier=null
  if(this.pierRing)this.pierRing.visible=false
 },
 bridgeLabel(){return this.firstPier?'再选对岸 · 距离 0.8 至 5.6 · 点起点重选':'飞虹栈桥 · 先点一侧岸边，再点对岸'},
 selectLink(){
  if(phase!=='idle'||mound)return notice('请等精卫落稳后架桥')
  this.choose(-2)
  if(!this.pierRing)this.pierRing=ring(scene,new T.MeshBasicMaterial({color:0xffe175}),0,0,0,.204,.024,32)
  this.pierRing.visible=false
 },
 findPier(x,z){
  let best=.352,r=null
  for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
   const a=Math.round(x*10+i)/10,b=Math.round(z*10+j)/10,d=hypot(x-a,z-b)
   if(d>=best||!this.active(a,b)||H(a,b)<.03||!lotSpace(a,b))continue
   if(plants.some(([u,v])=>hypot(u-a,v-b)<.2))continue
   if(this.landmarks.some(l=>hypot(l.x-a,l.z-b)<.69)||this.roads.some(r=>segmentGap(a,b,...r.ends)<.357))continue
   best=d;r=[a,b]
  }
  return r
 },
 linkProposal(x,z){
  const pier=this.findPier(x,z)
  if(!pier)return {error:'点选岸边的空地，避开建筑和树'}
  const [c,d]=pier
  if(!this.firstPier){
   if(this.get(c,d).links.length>=16)return {error:'此区已建 16 座桥，可改从另一岸开始'}
   return {pier}
  }
  const [a,b]=this.firstPier,dist=hypot(a-c,b-d),cost=OR.bridgeFare(dist)
  if(dist<.36)return {restart:true}
  if(dist<.8||dist>5.6)return {error:'桥长需在 0.8 至 5.6 之间'}
  let water=false
  for(let i=1;i<32;i++){
   const x=a+(c-a)*i/32,z=b+(d-b)*i/32
   if(!this.active(x,z))return {error:'桥下仍有未开辟的海域'}
   if(H(x,z)<.01)water=true
   if(this.roads.some(r=>segmentGap(x,z,...r.ends)<.328))return {error:'请避开其他栈桥'}
  }
  if(!water)return {error:'请在有水相隔的两岸架桥'}
  if(this.landmarks.some(l=>segmentGap(l.x,l.z,a,b,c,d)<.719)||lots.some(([x,z,k])=>segmentGap(x,z,a,b,c,d)<plans[k][3]+.12)||plants.some(([x,z])=>segmentGap(x,z,a,b,c,d)<.226))return {error:'桥面会穿过树木或建筑'}
  if(!this.world.funds(cost))return {error:'还需准备 '+moneyWords(cost)}
  return {pier,cost}
 },
 linkPreview(x,z){
  const {pier,cost,error,restart}=this.linkProposal(x,z)
  if(!pier)return [error||'重新选起点',!!error]
  if(!this.firstPier)return ['选作起点',false]
  const [a,b]=this.firstPier,[u,v]=pier,{y}=bridgeProfile(a,b,u,v)
  for(let j=0;j<=42;j++){
   const t=j/42;shoreP.setXYZ(j,a+(u-a)*t,y(t)+.03,b+(v-b)*t)
  }
  shoreP.needsUpdate=true;shorePreview.setDrawRange(0,43)
  contour.material.color.setHex(0xffdfa0);contour.visible=true
  return ['架桥 · '+moneyWords(cost),false]
 },
 linkClick(x,z){
  const {pier,cost,error,restart}=this.linkProposal(x,z)
  if(error)return notice(error)
  if(restart){this.clearLink();$('#tip').textContent=this.bridgeLabel();return}
  const [c,d]=pier
  if(!this.firstPier){
   this.firstPier=pier
   this.pierRing.position.set(c,H(c,d)+.044,d);this.pierRing.visible=true
   $('#tip').textContent=this.bridgeLabel()
   return notice('已选起点，再点对岸查看造价')
  }
  const [a,b]=this.firstPier
  const q=this.get(a,b),market=OR.business(q)
  dialogView('飞虹栈桥','跨海营造',
   '<p>两岸相距 '+hypot(c-a,d-b).toFixed(1)+'，建造花费 '+moneyHtml(cost)+'。</p>'+
   '<p class="hint">栈桥归起点海域。当地同时拥有渔灯埠和另一种工坊时，商船会在海面往返，每潮额外获得 2 潮贝和 1 灵木。</p>'+
   '<div class="actions"><button class="on" id="finishLink">确认架桥</button><button onclick="panel.close()">重选对岸</button><button onclick="panel.close();material(false)">取消</button></div>')
  $('#finishLink').onclick=()=>{
   if(!this.world.connect(a+this.ox,b+this.oz,c+this.ox,d+this.oz))return notice('架桥条件发生变化，请重新选址')
   panel.close();this.syncCrossings();material(false);this.save();tone(830,.25,.032,1270)
   this.floatReward(a,b,!market&&OR.business(q)?'商埠开航':'飞虹栈桥建成')
  }
 },
 manageLink({q,i,ends:[a,b,c,d]}){
  const pay=OR.bridgeFare(hypot(c-a,d-b)).map(v=>floor(v/2))
  dialogView('飞虹栈桥',this.world.info(q).name+' · 营造管理',
   '<p>桥长 '+hypot(a-c,b-d).toFixed(1)+'　'+(OR.business(q)?'商埠已开航':'配合渔灯埠与另一种工坊开通商埠')+'</p>'+
   '<div class="actions"><button id="removeLink">回收栈桥 '+moneyHtml(pay)+'</button><button class="on" onclick="panel.close();material(false)">完成</button></div>')
  $('#removeLink').onclick=()=>{
   if(!confirm('回收这座栈桥，返还 '+moneyWords(pay)+'？'))return
   this.world.unbridge(q,i);panel.close();this.syncCrossings();material(false);this.save()
  }
 }
})
