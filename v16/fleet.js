// Ocean-going junks use a different silhouette from the small bridge ferries.
// +X points ahead. Sheets bow out between spars and turn with the wind.
let seagoing=null
function junkParts(){
 if(seagoing)return seagoing
 const hull=new T.Group(),rig=new T.Group(),red=0xb53a23,wood=0x633024,ink=0x173b3f
 const rod=(g,c,a,b,r)=>timber(g,c,V(...a),V(...b),r,r,6)
 const rings=[[-.5,.15,.012,.093],[-.431,.096,.081,.152],[-.32,.057,.095,.17],[-.016,.024,.096,.188],[.258,.039,.091,.16],[.424,.088,.074,.093],[.536,.191,.012,.008]]
 loft(hull,rings,wood,12)
 for(let s of [-1,1]){
  for(let j=1;j<rings.length;j++){
   const [x,y,h,z]=rings[j-1],[u,v,p,w]=rings[j]
   for(const [up,c,r]of [[.051,red,.023],[.073,gold,.009],[-.028,0xdf9950,.009]])
    rod(hull,c,[x,y+up,s*z],[u,v+up,s*w],r)
  }
  for(let j=0;j<3;j++)cyl(hull,0xe7ab57,-.38+j*.126,.202,s*.146,.008,.012,.146,6)
  rod(hull,red,[-.488,.273,s*.158],[-.111,.232,s*.168],.013)
  ball(hull,0xffedc3,.403,.121,.112*s,.034,.034,.015)
  ball(hull,ink,.407,.124,.123*s,.022,.023,.014)
  ball(hull,0xffbc49,-.391,.262,.156*s,.032,.051,.032)
  cyl(hull,red,-.391,.209,.156*s,.011,.007,.062,6)
 }
 
 box(hull,0xd59954,-.013,.112,0,.741,.039,.28)
 box(hull,red,-.294,.196,0,.24,.13,.235)
 box(hull,0xffdb83,-.294,.207,0,.218,.091,.245)
 for(let j=-2;j<3;j++)box(hull,wood,-.294+j*.043,.206,0,.014,.12,.261)
 for(let i=0;i<4;i++)box(hull,i%2?0x28675e:ink,-.299,.271+i*.02,0,.32-i*.018,.024,.321-.071*i)
 for(let s of [-1,1])rod(hull,gold,[-.472,.287,.17*s],[-.117,.287,.17*s],.009)
 rod(hull,wood,[-.431,.23,0],[-.567,-.028,0],.019)
 rod(hull,wood,[.386,.166,0],[.638,.266,0],.015)
 function junkSail(x,y,size,tint){
  cyl(hull,wood,x,y+.337*size,0,.009,.019,.883*size,8)
  poly(hull,gold,x,y+.794*size,0,.023,.036,.023)
  for(let s of [-1,1])rod(hull,0x8e623c,[x,y+.642*size,0],[x+.126*size,.145,s*.163*size],.0041)
  const g=group(rig,x,y,0);g.scale.setScalar(size);g.rotation.y=-.88
  const edge=(u,t)=>V((t-.33)*(.464-.107*u)-.103*u*u,.092+.588*u+.079*t*u,.069*sin(PI*t)+.012*sin(PI*u))
  for(let j=0;j<7;j++){
   const a=j/7,b=(j+1)/7
   const points=[],indices=[]
   for(let t=0;t<=6;t++){
    for(const u of [a,b])points.push(...edge(u,t/6).toArray())
    if(t<6){const i=t*2;indices.push(i,i+2,i+1,i+1,i+2,i+3)}
   }
   const sheet=new T.BufferGeometry()
   sheet.setAttribute('position',new T.Float32BufferAttribute(points,3));sheet.setIndex(indices)
   mesh(g,sheet,j===0||j===5?0xffc461:j===6?red:tint,0,0,0)
   for(let h=0;h<3;h++)timber(g,wood,edge(a,h/3),edge(a,(h+1)/3),.005,.005,5)
  }
  rod(g,gold,edge(1,0).toArray(),edge(1,1).toArray(),.009)
  for(let s of [-1,1])poly(g,s===1?0xffefb0:0xf6c165,.029,.374,s*.019+.051,.062,.076,.019)
  for(let i=0;i<7;i++)box(g,i>4?red:0xe95428,-.019-i*.034,.79+.016*sin(i-.8),0,.038,.079-i*.007,.009)
 }
 junkSail(-.065,.139,1,0xdf522d);junkSail(.243,.142,.653,0xffe6a9)
 const crates=SeaTrade.hues.map(c=>{
  const p=new T.Group()
  for(let j of [-1,1]){
   box(p,c,.084,.185,j*.074,.135,.111,.116)
   for(let t of [-1,1])box(p,wood,.084+t*.041,.185,j*.074,.012,.12,.121)
  }
  return bakeParts(p)
 })
 const richSail=bakeParts(rig),paint=richSail.attributes.color
 for(let i=0;i<paint.count;i++){
  if(paint.getX(i)>.62&&paint.getY(i)<.17)paint.setXYZ(i,.016,.302,.29)
  else if(paint.getX(i)>.82&&paint.getY(i)>.5)paint.setXYZ(i,1,.69,.18)
 }
 const repainted=(low,light)=>{
  const g=richSail.clone(),a=g.attributes.color
  for(let i=0;i<a.count;i++){
   if(a.getY(i)>.28&&a.getX(i)<.028)a.setXYZ(i,...low)
   else if(a.getX(i)>.82&&a.getY(i)>.5)a.setXYZ(i,...light)
  }
  return g
 }
 const swift=repainted([.023,.35,.64],[.76,1,.87]),barge=repainted([.35,.086,.14],[1,.55,.086])
 // A carved bird prow sits above two lacquered strakes and a raised stern gallery.
 const flagship=new T.Group()
 mesh(flagship,bakeParts(hull),cutMat,0,0,0)
 for(let s of [-1,1]){
  for(let i=0;i<8;i++){
   const x=-.365+.092*i,z=s*(.221-.047*(i/4-1)**2)
   const p=plume(flagship,i%2?0x18736c:0x0e444b,gold,'cover',s,x,.142+.026*cos(i*.815),z,.123,.044,1.22)
   p.rotation.set(s*1.28,PI,-.26,'YZX')
  }
  for(let j=0;j<3;j++){
   const p=plume(flagship,0xe46b23,0xffdd67,'flame',s,.49,.31,s*.054,.304-j*.048,.033,1.527)
   p.rotation.set(s*.96,-s*(PI-.406),.527-j*.289,'YZX')
  }
  for(let j=0;j<3;j++){
   const x=-.427+.081*j
   cyl(flagship,red,x,.341,s*.141,.012,.013,.206,6)
   if(!j)ball(flagship,0xf56527,x,.385,s*.176,.038,.047,.038)
  }
  box(flagship,0x137e76,-.351,.456,s*.098,.295,.038,.214).rotation.x=s*.392
  box(flagship,gold,-.355,.411,s*.198,.311,.028,.018)
  for(let i=-3;i<=3;i++)timber(flagship,0x14404a,V(-.354+i*.044,.509,0),V(-.353+i*.05,.432,s*.191),.009)
 }
 box(flagship,gold,-.349,.514,0,.339,.033,.04)
 mesh(flagship,gem,0xe24827,-.35,.556,0,.043,.072,.043)
 loft(flagship,[[.386,.191,.053,.021],[.488,.235,.062,.075],[.533,.328,.079,.08],[.579,.345,.061,.052],[.675,.32,.005,.003]],gold,12)
 for(let s of [-1,1]){
  ball(flagship,ink,.548,.358,s*.074,.017,.022,.009)
  ball(flagship,0xfff0ae,.552,.367,s*.082,.008,.008,.006)
 }
 const gilded=repainted([.69,.149,.036],[1,.768,.224])
 const trim=new T.Group()
 mesh(trim,gilded,cutMat,0,0,0)
 const emblem=group(trim,-.054,.541,.062)
 emblem.rotation.y=-.88
 for(let s of [-1,1]){
  ball(emblem,0x1c6562,0,0,.024*s,.114,.115,.029)
  ring(emblem,gold,0,0,.048*s,.105,.012,30).rotation.x=0
  for(let i=0;i<7;i++){
   const a=i*tau/7
   ball(emblem,0xffdb7c,.054*cos(a),.054*sin(a),s*.056,.038,.014,.009).rotation.z=a
  }
  ball(emblem,gold,0,0,.057*s,.022,.024,.012)
 }
 const wake=new T.Group()
 for(let s of [-1,1])for(let j=0;j<25;j++){
  let t=j/25
  poly(wake,0xe1fff1,.429-1.63*t,0,s*(.066+.364*sqrt(t)+.019*sin(j*3)),.058*(1-t*.78),.008,.029*(1-t*.76))
 }
 return seagoing={hull:bakeParts(hull),rig:bakeParts(rig),richSail,swift,barge,flagship:bakeParts(flagship),gilded:bakeParts(trim),crates,wake:bakeParts(wake),foam:new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.69,depthWrite:false})}
}
function merchantJunk(){
 const p=junkParts(),root=group(scene,0,0,0),body=mesh(root,p.hull,cutMat,0,0,0),sail=mesh(body,p.rig,cutMat,0,0,0)
 const hold=mesh(body,p.crates[0],cutMat,0,0,0),wake=mesh(root,p.wake,p.foam,0,0,0)
 body.castShadow=sail.castShadow=true
 const light=glowSprite(body,-.36,.256,.179,.41,0xffaf42)
 return {root,body,sail,hold,wake,light}
}
Object.assign(Archipelago.prototype,{
 fleetFrame(){
  const e=this.world.exchange,fleet=this.fleet??=new Map()
  const uniforms=sea.uniforms;uniforms.boats.value=0
  for(const [k,ship]of fleet){
   if(!e.charts.has(k)){scene.remove(ship.root);ship.light.material.dispose();fleet.delete(k)}
   else ship.root.visible=false
  }
  for(const r of e.routes){
   const path=e.charts.get(r.id)?.path
   if(!path)continue
   const {u,helm}=SeaTrade.voyageAt(r,path),[x,z]=SeaTrade.cursor(path,u),a=x-this.ox,b=z-this.oz
   if(abs(a)>18||abs(b)>18||!this.active(a,b))continue
   if(!fleet.has(r.id))fleet.set(r.id,merchantJunk())
   const {root,body,sail,hold,wake,light}=fleet.get(r.id)
   const [fx,fz]=SeaTrade.cursor(path,min(1,u+.235/path.length)),[px,pz]=SeaTrade.cursor(path,max(0,u-.235/path.length))
   root.visible=true;root.position.set(a,.033,b);root.rotation.y=-Math.atan2(fz-pz,fx-px)+(r.reverse?PI:0)-helm*PI
   const pulse=time*2.32+r.id,v=prefs.calm?.23:1
   body.position.y=.017*sin(pulse)*v
   body.rotation.set(.058*cos(1.5*pulse)*v,0,.044*sin(pulse-.722)*v)
   body.geometry=r.ship===3?junkParts().flagship:junkParts().hull
   body.scale.set(r.ship===3?1.286:r.ship===2?1.17:1,r.ship===3?1.214:1,r.ship===3?1.31:r.ship===2?1.25:r.ship===1?.91:1)
   sail.scale.y=r.ship===1?1.12:r.ship===2?.94:1
   sail.geometry=r.ship===3?junkParts().gilded:r.ship===1?junkParts().swift:r.ship===2?junkParts().barge:e.get(r.a).port.rank===3?junkParts().richSail:junkParts().rig
   sail.rotation.y=.077*sin(pulse*1.3)*v
   wake.visible=r.sailing&&!r.paused&&helm<.15;wake.scale.z=.89+.15*cos(pulse*3)*v
   if(wake.visible&&uniforms.boats.value<3&&!prefs.low){
    uniforms.keels.value[uniforms.boats.value++].set(a,b,cos(root.rotation.y),-sin(root.rotation.y))
   }
   wake.position.y=.013+.008*sin(pulse)
   hold.visible=r.qty>0
   if(r.qty)hold.geometry=junkParts().crates[r.reverse?r.back:r.out]
   light.visible=frameLight<.92;light.material.opacity=.41+.23*sin(4*pulse)
  }
 },
 visitShip(r){
  const path=this.world.exchange.charts.get(r.id)?.path
  if(!path)return
  const [x,z]=SeaTrade.cursor(path,SeaTrade.voyageAt(r,path).u)
  if(phase!=='idle'||mound)return notice('请等精卫返航')
  const a=OR.sector(x),b=OR.sector(z)
  if(this.origin!==this.world.tile(a,b))this.setHome(a,b)
  else{panel.close();$('#home').click()}
  material(false);clearWaiting()
  this.chasing=r.id;zoom=3.95;pitch=.39;yaw=-.42
  center.set(x-this.ox,.22,z-this.oz)
  this.fleetFrame();camera(.1)
  notice('随船观海 · 拖动画面或点归位退出')
 },
 shipView(){
  const r=this.world.exchange.routes.find(t=>t.id===this.chasing),path=r&&this.world.exchange.charts.get(r.id)?.path
  if(!path||watch||follow||topDown||held||building!==null||order||phase!=='idle'){
   this.chasing=null;return target
  }
  const [x,z]=SeaTrade.cursor(path,SeaTrade.voyageAt(r,path).u)
  target.set(x-this.ox,0,z-this.oz)
  return (this.shipAim??=V()).set(target.x,.358,target.z)
 },
 followFreight(){
  if(!this.chasing||panel.open||frameMode)return
  const aim=this.shipView()
  if(!this.chasing||max(abs(aim.x),abs(aim.z))<6.18)return
  if(mound||auto||pen||zone||waiting.length){this.chasing=null;return}
  const q=this.get(aim.x,aim.z)
  if(!q||q===this.origin)return
  // Water displacement, ship coordinates and camera use the same moving origin.
  this.setHome(q.x,q.z,true)
  this.fleetFrame()
 },
 drawTradeLines(g,view,left,top,d){
  const e=this.world.exchange
  g.save()
  for(const r of e.routes){
   const path=e.charts.get(r.id)?.path
   if(!path)continue
   const screen=([x,z])=>[(x/12-left)*d,(z/12-top)*d]
   g.beginPath();for(const p of path.pts)g.lineTo(...screen(p))
   g.lineWidth=2;g.strokeStyle=r.paused?'#a9c8c6':r.store?'#81f5e2':'#ffda75';g.setLineDash([3,3]);g.stroke()
   g.setLineDash([]);g.fillStyle=r.paused?'#c9d4cd':'#fe793f';g.strokeStyle='#fff2c5';g.lineWidth=1.6
   g.beginPath();g.arc(...screen(SeaTrade.cursor(path,SeaTrade.voyageAt(r,path).u)),4.2,0,tau);g.fill();g.stroke()
  }
  g.restore()
 }
})

// Goods follow the mooring line to the nearest pier. Physical balances are
// already committed by Exchange, and this short visual effect is never saved.
const landingParcels=[]
function freightBox(g){
 if(landingParcels[g])return landingParcels[g]
 const root=new T.Group()
 box(root,SeaTrade.hues[g],0,0,0,.155,.134,.148)
 for(let s of [-1,1]){
  box(root,0x683c2b,.048*s,0,0,.013,.138,.153)
  box(root,0xe9bb70,0,0,.042*s,.159,.139,.013)
 }
 poly(root,0xffdb84,0,.078,0,.042,.018,.04)
 return landingParcels[g]=bakeParts(root)
}
Object.assign(Archipelago.prototype,{
 unload(r,q,g,n,cash,wood){
  const e=this.world.exchange,path=e.charts.get(r.id)?.path
  if(!path||!this.sectors.has(SeaTrade.id(q))||!this.inited)return
  const [x,z]=SeaTrade.cursor(path,SeaTrade.voyageAt(r,path).u)
  const near=q.lots.filter(b=>b[2]===7).map(([u,v])=>[u+12*q.x,v+12*q.z]).sort(([a,b],[c,d])=>hypot(a-x,b-z)-hypot(c-x,d-z))[0]
  if(!near)return
  const [a,b]=near,from=V(x,.243,z),to=V(a,H(a-this.ox,b-this.oz)+.38,b)
  const text=cash?'+'+cash+' 贝':SeaTrade.goods[g]+' +'+n
  if(!frameMode)this.floatReward(a-this.ox,b-this.oz,text+(wood?'  +2 木':''))
  if(prefs.calm||prefs.low)return
  const list=this.discharges??=[]
  for(let j=0;j<min(3,n)&&list.length<12;j++){
   const model=mesh(scene,freightBox(g),cutMat,0,0,0)
   model.visible=false
   list.push({model,from,to,at:time+j*.145,angle:Math.atan2(x-a,z-b)})
  }
 },
 unloadFrame(){
  if(!this.discharges?.length)return
  for(let i=this.discharges.length-1;i>=0;i--){
   const {model,from,to,at,angle}=this.discharges[i],u=(time-at)/.89
   if(u>=1||prefs.calm||prefs.low){
    scene.remove(model);this.discharges.splice(i,1);continue
   }
   if(u<0)continue
   model.visible=true
   model.position.lerpVectors(from,to,u)
   model.position.x-=this.ox;model.position.z-=this.oz
   model.position.y+=4*u*(1-u)*(.52+.126*from.distanceTo(to))
   model.rotation.set(.23*sin(u*PI*2),angle+.21*sin(PI*u),.087*sin(u*PI*4))
   model.scale.setScalar(min(1,6*u,6*(1-u)))
  }
 }
})
