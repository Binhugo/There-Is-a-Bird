// The night route grows one adjacent shore at a time. The lit flag belongs to
// the permanent district, so relocating a workshop never destroys a route.
let lampBody=null
function flameModel(){
 if(lampBody)return lampBody
 const g=new T.Group()
 const bronze=0xa9582b,jade=0x174d4b,scarlet=0xc33624
 for(const [y,r,s,h,c]of [[-.21,.157,.08,.117,gold],[-.141,.196,.195,.042,jade],[-.101,.133,.18,.05,bronze],[.157,.181,.213,.05,gold],[.226,.037,.246,.11,jade]]){
  cyl(g,c,0,y,0,r,s,h,8)
 }
 cyl(g,gold,0,.308,0,.008,.057,.097,8)
 ball(g,scarlet,0,.266,0,.048,.045,.048)
 ball(g,0xffbb43,0,.018,0,.153,.154,.153)
 for(let j=0;j<8;j++){
  const p=group(g,0,0,0);p.rotation.y=j*PI/4
  box(p,bronze,.144,.02,0,.015,.24,.014)
  const leaf=mesh(p,gem,j%2?gold:0xf36d32,.224,-.073,0,.136,.045,.067)
  leaf.rotation.z=.524
  poly(p,0xffe88f,.319,-.008,0,.028,.034,.027)
  if(j%2===0){
   cyl(p,scarlet,.162,-.234,0,.02,.02,.158,6)
   poly(p,gold,.162,-.339,0,.036,.062,.036)
  }
 }
 return lampBody=bakeParts(g)
}
function lightDust(n,color){
 const batch=new T.InstancedMesh(ico,new T.MeshBasicMaterial({color,transparent:true,depthWrite:false}),n)
 batch.renderOrder=5
 batch.instanceMatrix.setUsage(T.DynamicDrawUsage);batch.visible=false;batch.count=0;batch.frustumCulled=false
 scene.add(batch)
 return batch
}
Object.assign(Archipelago.prototype,{
 lampCard(){
  return '<button class="discover lampButton" onclick="arch.lamps()">'+badge('compass')+
   '万里灯路　'+this.world.lit+' 盏　'+(this.origin.lit?'羽光':'点灯')+'　›</button>'
 },
 lamps(){
  const w=this.world,q=this.origin,problem=w.lampIssue(q),cost=w.lampPrice(q)
  const opts=OR.gleams.map(([name,n,col],i)=>'<button class="livery '+(this.m.gleam===i?'on':'')+'" data-tail="'+i+'" '+(w.lit<n?'disabled':'')+'><i style="background:#'+(col||0x27564f).toString(16).padStart(6,'0')+'"></i>'+name+(w.lit<n?' · '+n+' 灯':'')+'</button>').join('')
  const steps=[[q.done,'完成驻地三愿'],[!!q.wonder||!!OR.business(q),'建一座奇观或开通商埠'],[(!q.x&&!q.z)||OR.vec.some(([a,b])=>w.tile(q.x+a,q.z+b)?.lit),'发鸠山起点或与已有灯路相邻']]
  const quest=q.lit?'<p>这片海域已接入灯路。驻守此地每潮回复 1 龙息，上限 12。灯路长存，可以继续向四邻拓展。</p>':
   '<div class="rules">'+steps.map(([ok,s])=>'<section class="'+(ok?'met':'')+'">'+(ok?'◆ ':'◇ ')+s+'</section>').join('')+'</div>'+
   '<div class="valueStrip"><span>点灯所需　'+moneyHtml(cost)+'</span><button class="on" id="ignite" '+(problem?'disabled':'')+'>点亮此地</button></div><p class="hint">'+(problem||'本次花费换取一座长明灯与 36 声望，点亮后无法回收。')+'</p>'
  dialogView('万里灯路','驻地 · '+w.name(q)+'　已点亮 '+w.lit+' 片海域',
   '<div class="valueStrip">'+moneyHtml(this.m.wallet)+'<span>每盏灯 +36 声望</span></div>'+
   '<p>先点亮发鸠山，再沿东南西北相邻的海域铺设灯路。每片海域可点一盏长明灯。月夜能看到相邻灯火间的流光。</p>'+quest+
   '<h3>精卫与应龙的羽光</h3><div class="actions gleamChoices">'+opts+'</div><p class="hint">'+(prefs.calm?'已减弱动态效果。切回完整动态可看飞行光迹。':'点亮更多海域，解锁飞行时的羽光。「原羽」关闭羽光。')+'</p>'+
   '<div class="actions"><button onclick="arch.manifest()">海域志</button><button onclick="arch.plans()">营造</button><button onclick="arch.map()">开海舆图</button><button id="lampNight">赏灯</button><button class="on" onclick="panel.close()">返回</button></div>')
  const b=$('#ignite')
  if(b)b.onclick=()=>{
   if(!w.ignite(q))return this.lamps()
   this.syncLamps();this.refresh();this.save();this.lamps();tone(590,.34,.03,970)
  }
  $('#lampNight').onclick=()=>{panel.close();timeLock=3;$('#home').click();zoom=.84;pitch=.68;camera(1);notice('已切换到月夜 · 顶部时辰可恢复自然昼夜')}
  for(const b of panel.querySelectorAll('[data-tail]'))b.onclick=()=>{
   const i=Number(b.dataset.tail)
   if(w.lit>=OR.gleams[i][1]){this.m.gleam=i;this.save();this.lamps()}
  }
 },
 paintLamp(g,q,x,z,d){
  const a=x+d*.5,b=z+d*.233
  g.strokeStyle='#ffda70';g.lineWidth=d>=45?1.86:1.22
  g.shadowColor='#ed7528';g.shadowBlur=4
  for(let [u,v]of OR.vec)if(this.world.tile(q.x+u,q.z+v)?.lit){
   g.beginPath();g.moveTo(a,b)
   g.lineTo(a+.5*u*d,b+d*v*(v<0?.233:.767));g.stroke()
  }
  g.beginPath();g.arc(a,b,clamp(d*.066,2,6),0,tau);g.fillStyle='#fff4c2';g.fill();g.stroke()
 },
 syncLamps(){
  this.fireRoutes=[];this.litViews=[]
  const rows=new Map()
  for(const [key,s] of this.sectors){
   if(!s.q.lit)continue
   const {i,x0,z0}=s.v.info
   if(!s.flame){
    const m=s.flame=mesh(s.root,flameModel(),cutMat,i?x0:-3.17,0,i?z0:-2.05)
    s.flameLight=glowSprite(m,0,.028,0,1.49,0xffae43)
    s.flameCore=mesh(m,sphere,new T.MeshBasicMaterial({color:0xffe994}),0,.017,0,.155,.151,.155)
   }
   s.crown=[4.878,2.867,3.202,2.674,1.882,2.288,3.966][i]
   s.flame.position.y=s.crown
   const {x,z}=s.flame.position
   rows.set(key,V(x+s.lx,s.crown,z+s.lz));this.litViews.push(s)
  }
  for(const {q} of this.litViews)for(const [a,b]of [[1,0],[0,1]]){
   const p=rows.get(OR.key(q.x,q.z)),d=rows.get(OR.key(q.x+a,q.z+b))
   if(d)this.fireRoutes.push([p,d])
  }
  if(this.world.lit&&!this.sparkFlight){
   this.sparkFlight=lightDust(78,0xffc651)
   this.goldRoad=lightDust(12*50,0xffdc71)
   this.sparkPose=new T.Object3D()
   const lines=new T.BufferGeometry()
   lines.setAttribute('position',new T.BufferAttribute(new Float32Array(12*50*6),3).setUsage(T.DynamicDrawUsage))
   const glow=new T.LineBasicMaterial({color:0xffba63,transparent:true,opacity:.29,blending:T.AdditiveBlending,depthWrite:false})
   const cord=this.lampThreads=new T.LineSegments(lines,glow)
   cord.visible=false;cord.frustumCulled=false;cord.renderOrder=4;scene.add(cord)
  }
  skyLane.dirty=true
 },
 beaconFrame(){
  if(!this.sparkFlight)return
  const dim=clamp((1-frameLight)*2.74),t=prefs.calm?0:time
  for(const s of this.litViews){
   const index=s.q.x*3+s.q.z
   s.flame.position.y=s.crown+.062*sin(t*1.68+index)
   s.flame.rotation.y=.34*t+.37*index
   s.flameLight.material.opacity=.26+.53*dim+.162*sin(t*3.16+index)
  }
  const g=this.goldRoad,f=this.sparkFlight,pose=this.sparkPose,v=pose.position
  g.count=f.count=0
  const wire=this.lampThreads,P=wire.geometry.attributes.position
  let k=0
  if(dim>.026&&!prefs.calm){
   g.material.opacity=.904*dim
   wire.material.opacity=.325*dim
   for(const [a,b]of this.fireRoutes)for(let j=0;j<50;j++){
    for(let h=0;h<2;h++){
     const u=(j+h)/50,arc=sin(u*PI)
     v.lerpVectors(a,b,u);v.y-=arc*(.81+.186*sin(t*1.72+u*6));v.z+=.152*sin(2.25*t+u*6)*arc
     P.setXYZ(k++,v.x,v.y,v.z)
    }
    const u=(j/50+t*.076)%1,arc=sin(u*PI)
    v.lerpVectors(a,b,u);v.y-=arc*(.81+.186*sin(t*1.72+u*6));v.z+=.152*sin(2.25*t+u*6)*arc
    const size=(j%10===0?.067:.025+.016*sin(j+t))*(.51+.49*arc)
    pose.scale.set(size,size*1.27,size);pose.updateMatrix();g.setMatrixAt(g.count++,pose.matrix)
   }
  }
  wire.visible=k>0
  if(k){P.needsUpdate=true;wire.geometry.setDrawRange(0,k)}
  const col=OR.gleams[this.m.gleam]
  if(col?.[2]&&!prefs.calm){
   f.material.color.setHex(col[2]);f.material.opacity=.87
   const put=(u,vv)=>{
    pose.scale.set(u,vv,u);pose.updateMatrix();f.setMatrixAt(f.count++,pose.matrix)
   }
   const actor=focusTake?.kind==='bird'?actorBird.pivot:bird.pivot
   const airborne=actor===bird.pivot?(phase==='out'||phase==='back'||phase==='drop'):focusTake.u>.164&&focusTake.u<.927
   if(actor.visible&&airborne){
    actor.updateWorldMatrix(true,false)
    for(let i=0;i<36;i++){
     const k=(i*.391+t*.874)%1,side=(i%2?1:-1)
     v.set(-.68-1.37*k,.64-.127*k+.096*k*sin(i+t*3),side*(.09+.163*k+.088*sin(i*8+t)))
     v.applyMatrix4(actor.matrixWorld)
     const r=(.012+(i%3)*.006)*sin(k*PI)
     put(r,r*(i%4===0?2.62:1.28))
    }
   }
   if(dragon.root.visible){
    for(let j=0;j<40;j++){
     const k=(.671*j+t*.751)%1
     const a=dragon.joints[dragon.joints.length-1],b=dragon.joints[dragon.joints.length-6]
     v.lerpVectors(a.position,b.position,-k*4.1)
     v.y+=.19*sin(j*3.51+t)*k;v.x+=.259*sin(j*.81+t)*k;v.z+=.15*cos(j+t)*k
     const r=(.016+(j%3)*.007)*sin(k*PI);put(r,r*(j%3?1.21:2.64))
    }
   }
  }
  for(const batch of [g,f]){
   batch.visible=batch.count>0
   if(batch.visible)batch.instanceMatrix.needsUpdate=true
  }
 }
})
