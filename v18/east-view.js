// The chart and 3D survey marks read the same terrain and thresholds as Works.
const EastView=(()=>{
 let root,buoys,roost,barge,stamp=-1,water=false,outer=false,enabled=true,usable=false
 let chick,rescue=false
 let tideButton,boatView,previous,course,started=0,duration=0,foam=[]
 const marks=[],highs=[],colors=[0xf5cc72,0xe2837c,0xd4974e,0x70b49c,0x7dbeca,0xebc47c]
 const titlePins=[[.7,2.4],[4.65,6.85],[8.17,-2.24],[0,-8.42],[-8.07,-2.77],[-4.49,6.83]]
 const ink=c=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:.91,depthWrite:false})
 const pearl=ink(0xffe395),green=ink(0x84ffd4),blue=ink(0x63e5f0),pink=ink(0xffa698)
 let dots
 const current=()=>storySea&&passage.cleared<6
 function init(){
  if(free)return
  root=group(scene,0,0,0);buoys=group(root,0,0,0)
  const band=new T.BufferGeometry(),xyz=new Float32Array(1600*3),rgb=new Float32Array(xyz.length)
  band.setAttribute('position',new T.BufferAttribute(xyz,3))
  band.setAttribute('color',new T.BufferAttribute(rgb,3))
  dots=new T.Points(band,new T.PointsMaterial({size:4.2,vertexColors:true,depthTest:false,depthWrite:false,opacity:.92,transparent:true,sizeAttenuation:false}))
  dots.frustumCulled=false;dots.renderOrder=9;root.add(dots)
  roost=group(scene,0,0,0)
  cyl(roost,0x864b2b,0,0,0,.36,.42,.096,12)
  ring(roost,gold,0,.056,0,.323,.018,40)
  for(let i=0;i<8;i++)poly(roost,0xb89c6b,.315*cos(i*PI/4),.077,.315*sin(i*PI/4),.084,.036,.061)
  tideButton=document.createElement('button')
  tideButton.id='eastTide';tideButton.hidden=true;tideButton.className='glass'
  tideButton.textContent='落潮';tideButton.title='已预览高潮位，点击回到落潮';tideButton.onclick=lowTide;$('#route').append(tideButton)
  boatView=document.createElement('button');boatView.id='returnShip';boatView.hidden=true;boatView.className='glass'
  boatView.textContent='归帆入港　·　跳过试航';boatView.onclick=finishSail;document.body.append(boatView)
  document.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&East.sailing){finishSail();e.preventDefault()}
   else if(e.key==='Escape'&&water&&!panel.open)lowTide()
  })
  reset()
 }
 function perch(out){
  if(!usable)return false
  if(out)out.set(roost.position.x,roost.position.y+.092,roost.position.z)
  return true
 }
 function choosePerch(n){
  if(!Number.isInteger(n)||n<0||n>passage.cleared)return
  if(phase!=='idle'||mound||zone||order){panel.close();notice('请等精卫停稳后再换栖台');return}
  const before=passage.roost
  passage.roost=n
  placeRoost()
  if(n&&!usable){
   passage.roost=before;placeRoost();panel.close()
   notice('这里已无合适空地，请先补岸或收起附近景物')
   return
  }
  save();panel.close()
  notice(n?'精卫将从'+seaNames[n-1]+'取材':'已回发鸠山取材')
 }
 function landingOptions(){
  const names=['发鸠山',...seaNames.slice(0,passage.cleared)]
  const current=usable?passage.roost:0
  return '<details class="perches"><summary>取材栖台 · '+names[current]+'</summary><p>点已建成的海湾就近取材。移栽或疏浚后若无合适空地，精卫会回到发鸠山。</p><div class="actions">'+names.map((name,i)=>'<button class="'+(i===current?'on':'')+'" onclick="EastView.choosePerch('+i+')">'+name+'</button>').join('')+'</div></details>'
 }
 function placeRoost(){
  usable=false;roost.visible=false
  if(!passage.roost)return
  const j=passage.roost-1,home=projectSites[j][j===0?2:0]
  for(let k=0;k<240;k++){
   const r=sqrt(k)*.134,x=home[0]+r*cos(k*2.4),z=home[1]+r*sin(k*2.4)
   if(H(x,z)<.12||!openAt(x,z)||gulf(x,z)!==j)continue
   if(plants.some(p=>hypot(p[0]-x,p[1]-z)<1.17)||lots.some(([a,b,k])=>hypot(a-x,b-z)<plans[k][3]+.86))continue
   if(lightChain.some(([a,b])=>hypot(a-x,b-z)<.95))continue
   let y=H(x,z)
   for(let i=0;i<10;i++)y=max(y,H(x+.33*cos(i*.628),z+.33*sin(i*.628)))
   roost.position.set(x,y+.045,z)
   usable=roost.visible=true;return
  }
 }
 function pin(p,r,paint,h=0){
  const [x,z]=p,b=group(buoys,x,0,z)
  ring(b,paint,0,.032,0,r,r>.8?.018:.022,60).renderOrder=7
  if(r<=.61)ring(b,paint,0,.035,0,r*.78,.008,40).renderOrder=7
  marks.push(b)
  if(h){
   const goal=ring(buoys,pearl,x,h,z,.235,.017,44)
   highs.push([goal,h])
   goal.renderOrder=6
  }
 }
 let drawn=-1
 function reset(){
  const j=passage.cleared
  stamp=East.rev
  placeRoost()
  if(j===3&&!chick)chick=makeNestling()
  if(j>=3&&chick)skyLane.refresh()
  if(j!==drawn){
   drawn=j;outer=false
   buoys.traverse(m=>{if(m.isMesh)m.geometry.dispose()});buoys.clear();marks.length=highs.length=0
   if(j>=6)return
   const points=projectSites[j]
   for(let k=0;k<points.length;k++){
    if(j===3&&k===4)continue
    const orchard=j===1&&k!==0||j===3&&k===2||j===5&&k===0
    const size=orchard?(j===1?k===1?1.44:1.56:j===3?1.6:1.64):j===0&&k===2||j===5&&k===1?.53:j===4&&k===3?.45:.256
    const goal=j===1&&k===1?.48:j===2&&k!==1?.58:j===4&&k<2?.63:0
    pin(points[k],size,orchard?j===1&&k===2?pink:green:pearl,goal)
   }
   if(j>=2){
    const dock=Works.docks[j-2]
    const seal=ink(0xee7451)
    pin(dock,j===3?.32:j===4?1.43:1.26,j===4?green:seal)
    if(j===5)pin(points[1],1.26,seal)
   }
   for(const p of seaEyes.slice(0,max(0,j-2)))pin(p,.34,blue)
  }
  if(!current())return
  const b=dots.geometry,p=b.attributes.position,c=b.attributes.color
  let n=0
  const tint=new T.Color()
  function dot(x,z,wet=false){
   if(n>=p.count)return
   const y=H(x,z)
   p.setXYZ(n,x,max(Works.tides[j],y)+.042,z)
   const ok=j===4&&gulf(x,z)===4?Works.wide(index(x,z),Works.tides[j]):y>Works.tides[j]
   tint.setHex(wet?0x73f2fb:ok?0x7ff4b3:0xffcf69)
   c.setXYZ(n++,tint.r,tint.g,tint.b)
  }
  for(const [x,z]of Works.trace(j,outer))dot(x,z)
  for(const line of Works.branches(j,outer))for(const [x,z]of Works.trace(j,outer,line))dot(x,z)
  for(const path of East.report.paths)for(let k=0;k<path.length;k+=2)dot(...path[k],true)
  b.setDrawRange(0,n);p.needsUpdate=c.needsUpdate=true
 }
 function frame(dt){
  if(free)return
  if(stamp!==East.rev)reset()
  const j=passage.cleared
  const mask=sea.uniforms.bayStep
  mask.value=prefs.calm?j:min(j,mask.value+dt*.76)
  if(abs(j-mask.value)<.002)mask.value=j
  const u=sea.uniforms.surge,goal=water?Works.tides[j]-.025:0
  u.value=abs(u.value-goal)<.001?goal:u.value+(goal-u.value)*.16
  root.visible=current()&&enabled&&!frameMode&&!replaying
  roost.visible=usable&&!replaying
  if(chick){if(!replaying&&j>=3)chick.idle(j>3);else chick.display(false)}
  if(!root.visible)return
  for(const o of marks){
   const {x,z}=o.position
   o.position.y=max(u.value,H(x,z))+.023
  }
  for(const [m,h]of highs)m.visible=H(m.position.x,m.position.z)<h
  dots.material.size=clamp(4*zoom,2.65,7)*renderer.getPixelRatio()
  guide.position.y=max(u.value,H(guide.position.x,guide.position.z))+.085
 }
 function hide(){if(chick)chick.display(false);if(root)root.visible=false;if(roost)roost.visible=false}
 function lowTide(){water=false;if(tideButton)tideButton.hidden=true}
 function tide(){
  panel.close();if(water)return lowTide()
  if(!current())return
  water=true;tideButton.hidden=false
  if(!topDown)switchPlan(true)
  aim(passage.cleared);notice('涨潮预览 · 金点仍会被淹，青点可通行')
 }
 function aim(j,x,z){
  if(!Number.isInteger(j)||j<0||j>5||j>passage.cleared)return
  panel.close()
  if(follow||watch)$('#home').click()
  if(x==null)[x,z]=titlePins[j]
  target.set(x,0,z)
  zoom=topDown?1.46:1.29
  if(prefs.calm)center.copy(target)
 }
 function paint(canvas){
  const n=canvas.width,ctx=canvas.getContext('2d'),m=n/2,R=spec.half,u=n/(2*R)
  ctx.clearRect(0,0,n,n)
  const pixels=ctx.createImageData(n,n),data=pixels.data,tide=current()?Works.tides[passage.cleared]:.025
  for(let j=0;j<n;j++)for(let k=0;k<n;k++){
   const x=(k-m)/u,z=(j-m)/u,r=hypot(x,z)
   if(r>spec.radius+.5)continue
   const fog=storySea&&gulf(x,z)>passage.cleared,y=H(x,z)
   const edge=r>spec.radius,shade=clamp(-y/.72),noise=4*sin(k*12.5+j*.9)+3*cos(k+j*.79)
   const rgb=edge?[174,146,91]:fog?[185+9*cos(z*3),195+9*sin(x*2),177]:y>tide?y>.59?[65,101,73]:[134,162,96]:y>.022?[235,188,117]:y>-.044?[254,230,166]:[115-83*shade,202-95*shade,184-61*shade]
   const i=(j*n+k)*4
   for(let a=0;a<3;a++)data[i+a]=rgb[a]+noise
   data[i+3]=255
  }
  ctx.putImageData(pixels,0,0)
  ctx.save();ctx.translate(m,m);ctx.scale(u,u)
  const circle=(x,z,r,c)=>{ctx.beginPath();ctx.arc(x,z,r,0,tau);ctx.fillStyle=c;ctx.fill()}
  for(const [x,z]of plants)circle(x,z,.075,'#365442')
  for(const [x,z]of lots)circle(x,z,.125,'#9b4534')
  ctx.lineWidth=.042;ctx.strokeStyle='rgba(249,237,191,.75)'
  ctx.beginPath();ctx.arc(0,0,innerReach,0,tau);ctx.stroke()
  for(let i=0;i<5;i++){
   const a=PI/2-i*tau/5
   ctx.beginPath();ctx.moveTo(cos(a)*innerReach,sin(a)*innerReach);ctx.lineTo(cos(a)*spec.radius,sin(a)*spec.radius);ctx.stroke()
  }
  if(current()){
   for(const [x,z]of Works.trace(passage.cleared,outer))circle(x,z,.086,H(x,z)>tide?'#88ffc8':'#ffbf47')
   for(const line of Works.branches(passage.cleared,outer))for(const [x,z]of Works.trace(passage.cleared,outer,line))circle(x,z,.075,H(x,z)>tide?'#88ffc8':'#ffbf47')
   for(const path of East.report.paths)for(const [x,z]of path)circle(x,z,.106,'#7ae7fc')
   for(const [x,z]of projectSites[passage.cleared]){
    circle(x,z,.19,'#684027');circle(x,z,.13,'#fdea9c')
   }
  }
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold .59px "Microsoft YaHei",serif'
  for(const [k,[x,z]]of [[0,[-2.2,-4.2]],[1,[5.2,7.1]],[2,[8.7,-2.1]],[3,[0,-9.3]],[4,[-8.65,-2.4]],[5,[-4.9,7.16]]]){
   const locked=k>passage.cleared
   const w=ctx.measureText(seaNames[k]).width+.57
   ctx.fillStyle=k===passage.cleared?'#a94d2f':locked?'#63786dc0':'#174648dd'
   ctx.fillRect(x-w/2,z-.5,w,1)
   ctx.fillStyle='#fff5d4';ctx.fillText(seaNames[k],x,z+.04)
  }
  const [x,z]=current()?East.report.at:[target.x,target.z]
  circle(x,z,.24,'#fff3c1');circle(x,z,.16,'#c94530')
  ctx.restore()
  canvas.onclick=e=>{
   const b=canvas.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*2*R-R,z=(e.clientY-b.top)/b.height*2*R-R
   if(openAt(x,z))aim(gulf(x,z),x,z)
   else{const q=$('#bayNote');if(q)q.textContent=hypot(x,z)>spec.radius?'请在玉盘内选择落点':'墨雾未散，完成本湾图志后再来。'}
  }
 }
 function open(){
  const j=passage.cleared,r=East.report,goal=current()
  const list=goal?r.items.map((q,i)=>'<button class="workRow '+(q.done?'met':'')+'" onclick="East.locate('+i+')"><i>'+(q.done?'✓':'◇')+'</i><span>'+q.label+'<small>'+q.tip+'</small></span><b>'+q.detail+' ›</b></button>').join(''):''
  const choices=titlePins.map((p,i)=>'<button class="'+(j===i?'on':'')+'" '+(i>j?'disabled':'onclick="EastView.aim('+i+')"')+'>'+seaNames[i]+'</button>').join('')
  const actions=free?'<button onclick="East.snapshotBay()">保存岛形</button><button onclick="East.snapshotBay(true)">恢复留影</button>':
   (goal&&r.done&&!passage.pending?'<button onclick="East.inspect()">验收本湾</button>':'')+
   (goal?'<button class="on" onclick="EastView.tide()">'+(water?'回到落潮':'预览涨潮')+'</button><button onclick="EastView.toggle()">'+(enabled?'隐藏':'显示')+'引导线</button>':'')+
   (goal&&(j===2||j===3||j===5)?'<button onclick="EastView.swap()">换一条参考路线</button>':'')
  dialogView(free?'造境舆图':'东海图志',free?'无拘 · 六湾全开':goal?'第'+'一二三四五六'[j]+'湾 · '+seaNames[j]:'六湾已成',
   '<div class="eastFolio"><div class="bayPicture"><canvas id="bayPicture" width="520" height="520" aria-label="东海全图，点击已开海域前往"></canvas><div id="bayNote">轻点海图移至该处 · 上北下南</div><div class="bayNames">'+choices+'</div></div><div class="workPage"><h3>'+(goal?Works.titles[j]:free?'随心造岛':'灯路已通')+'</h3><p>'+(goal?Works.legends[j]:free?'六片海都能落笔。圈一片浅滩试筑新岸，移一株桃树到岛上。在动工前保存一份岛形留影，随时可回到这一刻。':'寻回三宝，或继续建造你的东海。')+'</p>'+list+
   (goal?'<p class="bayKey"><b>金点</b>待垫高　<b>青点</b>已出水　<b>蓝线</b>留航道<br>选一项工程即可寻址。全部完成后，精卫归巢时将自动播放《'+Works.chapter[j]+'》。</p>':'')+
   (!free&&j>0?landingOptions():'')+'<div class="actions">'+actions+'<button onclick="East.select(\'move\')">移栽</button><button onclick="East.select(\'dig\')">疏浚</button></div></div></div>',true)
  paint($('#bayPicture'))
 }
 function toggle(){enabled=!enabled;panel.close();notice(enabled?'已显示潮线与栖地':'已隐去引导线')}
 function swap(){outer=!outer;reset();open()}
 function makeSail(){
  const g=group(scene,0,0,0)
  g.scale.set(.72,.88,.65)
  const body=mesh(g,new T.CylinderGeometry(.145,.085,.14,10),0x783c21,0,.068,0,1,1,2.34)
  body.rotation.y=PI/10
  mesh(g,new T.CylinderGeometry(.149,.123,.034,10),0xd29049,0,.139,0,1,1,2.32)
  cyl(g,0x562d1a,0,.53,0,.014,.021,.95,8)
  for(let i=0;i<6;i++){
   const y=.255+i*.103,w=.404-i*.015
   const cloth=new T.PlaneGeometry(w,.105,6,1),p=cloth.attributes.position
   for(let k=0;k<p.count;k++)p.setZ(k,.092*cos(PI*p.getX(k)/w))
   cloth.computeVertexNormals()
   mesh(g,cloth,new T.MeshStandardMaterial({color:i===4?0xc8562c:0xffebb0,side:T.DoubleSide}),0,y,0)
   mesh(g,new T.BoxGeometry(w,.012,.014),0x91522e,0,y-.053,0)
  }
  poly(g,0xe85228,-.061,.99,0,.15,.054,.023)
  glowSprite(g,0,.21,.27,.29,0xffba39)
  for(const side of [-1,1]){
   const z=side*.23
   timber(g,0x933e1a,V(-.13,.12,z*.62),V(0,.21,z*1.57),.03,.012,6)
   timber(g,0x933e1a,V(.13,.12,z*.62),V(0,.21,z*1.57),.03,.012,6)
   mesh(g,gem,gold,0,.21,z*1.57,.026,.03,.026)
  }
  mesh(g,new T.BoxGeometry(.15,.087,.106),0x8e321e,0,.192,-.165)
  mesh(g,new T.BoxGeometry(.198,.022,.14),0x1d5b56,0,.245,-.165)
  return g
 }
 function startRescue(path,now){
  if(path.length<2)return East.land()
  if(!chick)chick=makeNestling()
  rescue=true;course=chick.start(path)
  started=now;duration=6800
  previous={yaw,pitch,zoom,target:target.clone(),center:center.clone(),follow,watch,topDown}
  follow=watch=topDown=false;lowTide();sea.uniforms.surge.value=0
  root.visible=false;guide.visible=marker.visible=arrow.visible=false
  boatView.textContent='雏鸟归林　·　跳过';boatView.hidden=false;boatView.last=now
  document.body.classList.add('eastSail')
  Score.cue(2,9)
 }
 function startSail(path,now){
  if(!path?.length||path.length<2)return East.land()
  course=new T.CatmullRomCurve3(path.filter((p,i)=>i%3===0||i===path.length-1).map(([x,z])=>V(x,0,z)))
  if(!barge){
   barge=makeSail()
   for(let i=0;i<9;i++)foam.push(ring(scene,ink(0xe9fff5),0,0,0,.15,.009,24))
  }
  started=now;duration=clamp(course.getLength()*2600,4800,8900)
  previous={yaw,pitch,zoom,target:target.clone(),center:center.clone(),follow,watch,topDown}
  follow=watch=topDown=false;lowTide();sea.uniforms.surge.value=0
  root.visible=false;guide.visible=marker.visible=arrow.visible=false
  boatView.textContent='归帆入港　·　跳过试航';boatView.last=now
  boatView.hidden=false;barge.visible=true
  document.body.classList.add('eastSail')
  Score.cue(3,11)
 }
 function sailFrame(now){
  if(!course)return
  if(document.hidden){started+=max(0,now-(boatView.last||now));boatView.last=now;return}
  boatView.last=now
  const f=clamp((now-started)/duration)
  if(rescue){
   const p=chick.fly(course,f)
   target.copy(p);target.y+=.18;center.copy(target)
   pitch=.46+.37*sin(PI*f);yaw=-.45+.99*easeWing(f);zoom=4.95-1.65*sin(f*PI)
   time+=.016;skyTime();camera(.05);renderer.render(scene,cam)
   if(f===1)finishSail()
   return
  }
  const u=easeWing(f),p=course.getPointAt(u)
  const d=course.getPointAt(min(1,u+.038)).sub(course.getPointAt(max(0,u-.038))).normalize()
  time+=.016;barge.position.copy(p);barge.position.y=.02*sin(f*31)
  barge.rotation.set(.033*sin(f*28),Math.atan2(d.x,d.z),.065*cos(f*22),'YXZ')
  foam.forEach((m,i)=>{
   const k=((f*4+i/9)%1),v=u-.21*k
   m.visible=v>=0
   m.position.copy(course.getPointAt(max(0,v)));m.position.y=.049;m.scale.setScalar(.75+k*1.62)
   m.material.opacity=.84*(1-k)
  })
  target.copy(p);target.y=.16;center.copy(target)
  // Look along the open approach and lift above the shore near tall trees.
  pitch=1.033+.136*sin(f*PI);yaw=-1.05+.47*u;zoom=2.92+.68*sin(f*PI)
  skyTime();camera(.05);renderer.render(scene,cam)
  if(f===1)finishSail()
 }
 function finishSail(){
  if(!course)return
  course=null;rescue=false;if(barge)barge.visible=false;foam.forEach(m=>m.visible=false);boatView.hidden=true
  document.body.classList.remove('eastSail')
  ;({yaw,pitch,zoom,follow,watch,topDown}=previous)
  target.copy(previous.target);center.copy(previous.center)
  East.land()
 }
 return {init,open,aim,frame,hide,tide,lowTide,toggle,swap,startRescue,startSail,sailFrame,perch,choosePerch}
})()
