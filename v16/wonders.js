// Seven regional blueprints. Geometry is shared by the map and the collection.
// Bases are static. A second mesh holds the bell, orbit, chimes, flame or pearl.
const landmarkMeshes=new Map()
function landmarkShape(i){
 if(landmarkMeshes.has(i))return landmarkMeshes.get(i)
 const base=new T.Group(),action=new T.Group(),bronze=0xbf7a32,sand=0xffde94,red=0xb64223
 const jade=0x236660,slate=0x1b4249,silver=0xc4d8cf,star=OR.wonders[i][3]
 let pivot=[0,.88,0],light=[0,.88,0,1.2],high=1.56
 // Stepped stone foundations and gilt railings.
 cyl(base,0x716f62,0,-.159,0,.56,.59,.42,10)
 cyl(base,0xced0ae,0,.047,0,.545,.597,.091,10)
 cyl(base,slate,0,.108,0,.524,.536,.064,10)
 cyl(base,gold,0,.156,0,.526,.519,.033,10)
 cyl(base,jade,0,.176,0,.483,.487,.039,10)
 for(let j=0;j<10;j++){
  const a=j*PI/5,x=.49*sin(a),z=.49*cos(a)
  poly(base,sand,x,.177,z,.037,.054,.037)
 }
 for(let j=0;j<3;j++)box(base,j===0?0xb2976d:0xdebe8c,0,j*.058+.033,.613-.069*j,.398-j*.03,.058,.12)
 function petal(to,a,r,y,len,wide,tilt,c,tip){
  const root=group(to,sin(a)*r,y,cos(a)*r);root.rotation.y=a-PI/2
  const leaf=plume(root,c,tip,'tuft',1,0,0,0,len,wide,1.41)
  leaf.rotation.z=tilt
  return root
 }
 function peak(root,y,w,c=slate){
  for(let j=0;j<4;j++)cyl(root,j%2?c:jade,0,y+.055*j,0,w*(1-j*.21)-w*.18,w*(1-j*.21),.063,8)
  cyl(root,gold,0,y-.037,0,w,w*.96,.022,8)
  for(let j=0;j<8;j++){
   const a=PI*j/4,g=group(root,0,y,0);g.rotation.y=a
   timber(g,c,V(0,.22,.1),V(0,.02,w*.88),.019,.026)
   timber(g,c,V(0,.02,w*.855),V(0,.095,w*1.107),.031,.016)
   poly(g,gold,0,.097,w*1.104,.021,.039,.021)
  }
  cyl(root,gold,0,y+.28,0,.004,.061,.21,8)
  poly(root,star,0,y+.278,0,.06,.079,.06)
 }
 if(i===0){
  // A sun disc between a pair of bronze and cinnabar wings.
  cyl(base,slate,0,.329,0,.154,.284,.272,10)
  for(let j=0;j<5;j++)cyl(base,j%2?gold:jade,0,.216+j*.05,0,.245-j*.016,.281-j*.016,.037,10)
  for(let s of [-1,1])for(let j=0;j<8;j++){
   let p=plume(base,j%2?jade:0x257c7a,j<3?red:gold,'wing',s,s*(.058+j*.011),.399,.034-j*.024,.904-.05*j,.102,1.2)
   p.rotation.set(PI/2,s>0?0:PI,1.072-j*.118,'YZX')
  }
  ring(base,gold,0,.891,0,.322,.026,64).rotation.x=0
  ring(base,bronze,0,.891,0,.376,.014,64).rotation.x=0
  mesh(action,gem,0xff9a31,0,0,0,.164,.164,.14)
  for(let j=0;j<14;j++){
   const a=PI*j/7
   poly(action,j%2?gold:0xf76723,.246*cos(a),.246*sin(a),0,.061,.029,.04).rotation.z=a
  }
  pivot=[0,.891,0];light=[0,.891,.062,1.46];high=1.31
 }else if(i===1){
  makePagoda(base,0,.17,-.079,.627,1)
  for(let s of [-1,1]){
   const trunk=group(base,s*.368,.18,.164)
   filament(trunk,[V(),V(s*.05,.17,0),V(s*-.026,.35,0),V(s*.123,.632,-.025)],0x553a2b,0x945431,.054,.014)
   for(let j=0;j<11;j++){
    const x=s*(.117+.129*cos(2.39*j)),y=.446+.142*sin(3.74*j),z=.182*sin(2.39*j)
    mesh(trunk,gem,[0xf8b6ad,0xe67976,0xffdbbd][j%3],x,y,z,.122,.102,.103)
    const a=j*2.334
    ball(action,j%2?0xffcaae:0xda6870,.492*sin(a),.143*sin(j*1.7),.465*cos(a),.034,.012,.021).rotation.z=j*.9
   }
  }
  pivot=[0,.644,0];light=[0,.42,.234,.999];high=1.34
 }else if(i===2){
  for(let j=0;j<6;j++){
   let a=j*PI/3+.5,x=.366*sin(a),z=.366*cos(a)
   cyl(base,red,x,.579,z,.032,.048,.768,8)
   cyl(base,gold,x,.282,z,.052,.06,.052)
   cyl(base,gold,x,.923,z,.066,.062,.061)
  }
  peak(base,1.015,.566)
  cyl(action,gold,0,-.09,0,.025,.015,.181)
  cyl(action,bronze,0,-.283,0,.139,.201,.337,12)
  cyl(action,0xbd8139,0,-.437,0,.199,.258,.075,12)
  ball(action,gold,0,-.494,0,.066,.089,.066)
  for(let k=0;k<3;k++)ring(action,sand,0,-.19-k*.084,0,.158+k*.015,.012,16)
  pivot=[0,1.016,0];light=[0,.57,0,.953];high=1.434
 }else if(i===3){
  cyl(base,0x702924,0,.43,0,.361,.258,.41,10)
  cyl(base,0xe2682c,0,.532,0,.301,.281,.26,10)
  for(let j=0;j<4;j++)ring(base,j%2?bronze:slate,0,.29+j*.112,0,.291+j*.024,.032,10)
  for(let j=0;j<10;j++){
   const g=group(base,0,0,0);g.rotation.y=j*PI*.2
   box(g,bronze,0,.473,.327,.052,.36,.061).rotation.x=.177
   poly(g,gold,0,.69,.359,.067,.114,.067)
   const f=petal(action,PI*j/5,.115,.014,.496+j%4*.073,.108,1.53-j%3*.195,j%2?0xdc3926:0xfc8f2a,sand)
   f.rotation.y+=.794
  }
  pivot=[0,.589,0];light=[0,.877,0,1.56];high=1.413
 }else if(i===4){
  for(let j=0;j<12;j++){
   petal(base,j*PI/6,.064,.2,.537,.156,.437,j%2?tealShell:jade,0x68dfbe)
   petal(base,j*PI/6+.26,.129,.25,.417,.125,.886,j%2?0xffad97:ivoryShell,0xffdfbb)
  }
  for(let j=-5;j<=5;j++){
   let a=.23*j,o=group(base,0,.284,-.164)
   o.rotation.z=a
   ball(o,j%2?0xff9e82:0xffcea0,0,.486,-.048,.14,.554,.098).rotation.x=-.22
   ball(o,ivoryShell,0,.474,-.009,.116,.501,.072).rotation.x=-.22
  }
  ball(action,0x96f7df,0,0,0,.22,.22,.22)
  ball(action,0xffffe3,.034,.08,.195,.046,.045,.031)
  ring(action,gold,0,0,0,.268,.011,36).rotation.x=.57
  pivot=[0,.811,.058];light=[0,.84,.13,1.37];high=1.398
 }else if(i===5){
  cyl(base,0xe6b363,0,.496,0,.127,.261,.618,8)
  for(let j=0;j<5;j++)cyl(base,j%2?bronze:slate,0,.269+j*.126,0,.255-.026*j,.272-.026*j,.04,8)
  cyl(base,red,0,.938,0,.049,.074,.462,7)
  ring(base,bronze,0,1.049,.036,.501,.025,64).rotation.x=0
  for(let j=0;j<8;j++){
   const g=group(action,0,0,0);g.rotation.z=j*PI/4
   timber(g,0x764023,V(),V(0,.556,0),.016,.012)
   for(let k=0;k<5;k++)box(g,k%3?0xffdea0:0xd2522b,.045+k*.014,.213+k*.062,.049*sin(k*.68),.091+k*.026,.064,.018).rotation.y=-.23
  }
  ball(action,red,0,0,.04,.096,.096,.061)
  ring(action,gold,0,0,.071,.082,.019,24).rotation.x=0
  pivot=[0,1.049,.161];light=[0,1.05,.205,.688];high=1.73
 }else{
  for(let j=0;j<3;j++){
   const y=.246+.287*j,w=.376-.07*j
   cyl(base,j%2?silver:0x699caa,0,y+.106,0,w*.71,w,.318,8)
   cyl(base,slate,0,y+.244,0,w*1.18,w*1.37,.086,8)
   cyl(base,silver,0,y+.276,0,w*.861,w*1.379,.048,8)
   for(let n=0;n<8;n++){
    const a=PI*n/4
    poly(base,sand,sin(a)*w*.86,y+.115,cos(a)*w*.86,.045,.124,.052)
   }
  }
  for(let j=0;j<8;j++){
   const a=j*PI/4
   poly(action,j%2?silver:0x5fb8d9,.217*cos(a),.217*sin(a),0,.131,.04,.051).rotation.z=a
  }
  ring(action,gold,0,0,0,.297,.012,40).rotation.x=0
  mesh(action,gem,0xbaedfc,0,0,0,.157,.182,.141)
  pivot=[0,1.412,0];light=[0,1.43,.056,1.22];high=1.827
 }
 const body=bakeParts(base),moving=bakeParts(action)
 const data={body,moving,pivot,light,high}
 landmarkMeshes.set(i,data);return data
}
const tealShell=0x449e99,ivoryShell=0xffebca
function createMonument(parent,i){
 const {body,moving,pivot,light,high}=landmarkShape(i)
 const model=mesh(parent,body,cutMat,0,0,0),turn=mesh(model,moving,cutMat,...pivot)
 const glow=glowSprite(model,...light,OR.wonders[i][3])
 model.castShadow=model.receiveShadow=turn.castShadow=true
 return {i,model,turn,glow,h:high}
}

Object.assign(Archipelago.prototype,{
 syncWonders(){
  for(const g of this.landmarks||[]){scene.remove(g.model);g.glow.material.dispose()}
  this.landmarks=[]
  for(const s of this.sectors.values()){
   const q=s.q
   if(!q.wonder?.length)continue
   const [u,v,rot]=q.wonder,x=s.lx+u,z=s.lz+v
   const m=createMonument(scene,s.v.info.i)
   m.model.position.set(x,H(x,z)-.008,z);m.model.rotation.y=rot
   this.landmarks.push({...m,x,z,q})
  }
  skyLane.dirty=true;renderer.shadowMap.needsUpdate=true
 },
 animateWonders(){
  for(let {model,turn,glow,i,x,z}of this.landmarks){
   model.position.y=H(x,z)-.008
   const t=(prefs.calm?.18:1)*time
   if(i===2)turn.rotation.z=.21*sin(t*2.83)
   else if(i===5)turn.rotation.z=t*.962
   else if(i===0||i===6)turn.rotation.z=t*.317
   else if(i===4)turn.position.y=.841+sin(t*2.6)*.072
   else if(i===3){
    turn.rotation.y=t*1.437
    turn.scale.y=.78+.158*sin(5*t)+.038*cos(t*12)
   }else turn.rotation.y=t*.682
   glow.material.opacity=.323+.162*sin(3.1*t+i)+.24*(1-frameLight)
  }
  if(this.world.jewels.size===7){
   if(!this.lanternFleet){
    const camp=new T.Group()
    cyl(camp,0xfe8732,0,0,0,.093,.073,.181,6)
    cyl(camp,gold,0,.099,0,.061,.09,.028,6)
    cyl(camp,0xffeba2,0,-.064,0,.083,.069,.035,6)
    const body=bakeParts(camp)
    this.lanternFleet=Array.from({length:16},(_,j)=>{
     const m=mesh(scene,body,cutMat,0,0,0)
     glowSprite(m,0,-.027,0,.61,0xffb455)
     return m
    })
   }
   this.lanternFleet.forEach((m,i)=>{
    m.visible=!prefs.calm&&frameLight<.93
    if(!m.visible)return
    const v=(time*.047+i*.223)%1,k=clamp((.93-frameLight)*7)*min(1,v*5,(1-v)*5)
    m.position.set(5.58*sin(i*2.4)+sin(v*3+i)*.361,.483+v*5,4.97*cos(i*2.4)-.46*v)
    m.rotation.z=.073*cos(time+i);m.scale.setScalar(k)
   })
  }
 },
 wonderCard(){
  const q=this.origin,i=this.world.info(q).i,[name,power]=OR.wonders[i],has=!!q.wonder
  const active=q.done&&(has||this.world.funds(OR.wonderCost))
  return '<div class="monumentCard">'+portrait('wonder'+i)+'<span><b>'+name+' · '+(has?'已收藏':'本地奇观')+'</b><small>'+power+'</small><small>'+(q.done?has?'免费重置位置与朝向':moneyHtml(OR.wonderCost):'完成驻地三愿即可建造')+'</small></span><button id="pickWonder" class="on" '+(active?'onclick="arch.choose(-3)"':'disabled')+'>'+(has?'重新安放':!q.done?'未解锁':active?'建造':'资源不足')+'</button></div>'
 },
 checkWonder(x,z){
  const s=this.active(x,z)
  if(s?.q!==this.origin)return '请在当前驻地内选址'
  if(!s.q.done)return '请先完成三愿'
  if(H(x,z)<.031||!this.raised(s,x,z))return '请选择填出的陆地'
  if(plants.some(([a,b])=>hypot(x-a,z-b)<.668)||lots.some(([a,b,k])=>hypot(x-a,z-b)<plans[k][3]+.61)||this.roads.some(r=>segmentGap(x,z,...r.ends)<.708))return '请留出奇观周围的空间'
  if(this.landmarks.some(g=>g.q!==s.q&&hypot(x-g.x,z-g.z)<1.21))return '离其他奇观太近'
  for(let j=0;j<12;j++)if(H(x+.39*cos(j*PI/6),z+.39*sin(j*PI/6))<.01)return '再补些海沙，扩大地基'
  return ''
 },
 erect(x,z){
  if(mound||phase!=='idle')return notice('请稍候，等精卫返航')
  const msg=this.checkWonder(x,z)
  if(msg)return notice(msg)
  const q=this.origin
  if(!this.world.dedicate(q,x,z,yaw%tau))return notice('请先攒够建造材料')
  this.syncWonders();material(false);this.save()
  this.floatReward(x,z,OR.wonders[this.world.info(q).i][0]+' · 落成');tone(573,.326,.043,1455)
 },
 editWonder({q,i}){
  const [name,power,text]=OR.wonders[i]
  dialogView(name,'七海奇观 · '+OR.climates[i][0],
   '<div class="gift">'+portrait('wonder'+i)+'<span>'+text+'<br><small>'+power+'</small></span></div>'+
   '<p class="hint">同类奇观的加成只算一次。收起后仍保有收藏与加成，可在原海域免费重新安放。</p>'+
   '<div class="actions"><button id="wonderTurn">旋转 45°</button><button id="wonderPack">收起</button><button onclick="arch.logbook()">七海长卷</button><button class="on" onclick="panel.close();material(false)">完成</button></div>')
  const apply=()=>{this.world.mark(q);this.syncWonders();panel.close();material(false);this.save()}
  $('#wonderTurn').onclick=()=>{q.wonder[2]=(q.wonder[2]+PI/4)%tau;apply()}
  $('#wonderPack').onclick=()=>{q.wonder=[];apply()}
 },
 rankCard(){
  const m=this.m,r=this.world.rank(),titles=OR.titles,latest=titles.at(-1)[0]
  const start=r===5?latest+500*floor((m.score-latest)/500):titles[r][0],end=r===5?start+500:titles[r+1][0]
  const hint=r===5?'下一份远航礼 · 48 贝和 14 木':titles[r+1][1]+' · '+titles[r+1][2]
  return '<button id="rankCard" onclick="arch.logbook()"><div><span>'+titles[r][1]+'</span><small>声望 '+m.score+' / '+end+'　›</small></div><i style="--road:'+Math.floor(100*(m.score-start)/(end-start))+'%"></i><small>再得 '+(end-m.score)+' 声望　'+hint+'</small></button>'
 },
 logbook(){
  const w=this.world,m=this.m,r=w.rank()
  const seen=new Set([...w.tiles.values()].map(q=>OR.biome(q.x,q.z,m.seed)))
  const series=OR.wonders.map(([name,power,story],i)=>{
   const got=w.jewels.has(i)
   return '<article class="wonderTile '+(got?'earned':'')+'">'+portrait('wonder'+i)+'<div><b>'+name+'</b><small>'+OR.climates[i][0]+' · '+(got?'已收藏':seen.has(i)?'已抵达':'待寻访')+'</small><p>'+power+'</p>'+(got?'<small>'+story+'</small>':'')+'</div></article>'
  }).join('')
  const levels=OR.titles.map(([threshold,name,benefit],i)=>'<section class="'+(i<=r?'met':'')+'">'+(i<=r?'◆':'◇')+' '+threshold+' 声望　'+name+' · '+benefit+'</section>').join('')
  dialogView('七海长卷','行旅 · '+OR.titles[r][1]+'　'+m.score+' 声望',
   '<div class="isleTop"><h3>地域奇观</h3><span>收藏 '+w.jewels.size+' / 7</span></div>'+
   '<p class="hint">在每个驻地找齐海印、种下当地树木、营造两处景物。三愿圆满后，花费 32 潮贝和 9 灵木，在填出的岛上建造当地奇观。每种首次建造获得 80 声望，加成全海域共享。</p>'+
   '<div class="wonderWall">'+series+'<article class="wonderTile '+(w.jewels.size===7?'earned':'')+'">'+portrait('dragon')+'<div><b>天灯入云</b><small>七种奇观齐备</small><p>夜空放飞天灯，每潮再添 7 贝和 3 木</p></div></article></div>'+
   '<div class="isleTop"><h3>行旅声望</h3><span>'+OR.titles[r][1]+'</span></div><div class="rules">'+levels+'</div>'+
   '<p class="hint">投石、植树、营造、开海、完成委托与三愿都能积累声望，各阶能力叠加。山海匠之后每 500 声望可得 48 潮贝与 14 灵木。</p>'+
   '<div class="actions"><button onclick="arch.map()">开海舆图</button><button onclick="arch.manifest()">驻地三愿</button><button onclick="arch.plans()">营造</button><button class="on" onclick="panel.close()">回到海面</button></div>',true)
 }
})
