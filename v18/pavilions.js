// Architectural rewards are cosmetic and never change the score or the height grid.
const plans=[
 ['引潮灯','岸边亮起暖色灯火',0,.13,'lamp'],
 ['听潮亭','可在海边观潮的六角亭',3,.28,'hut'],
 ['望月门','花园里的月洞门',6,.26,'gate'],
 ['回风车','乘着海风转动的木风车',9,.24,'wheel'],
 ['祈愿树','枝头挂满朱红祈愿笺',12,.32,'wish'],
 ['凌霄阁','层檐飞翘的三重楼阁',15,.33,'tower'],
 ['璇玑台','星环与明珠随天光流转',18,.29,'orb']
]
;(OceanRules.works).forEach(([n,c,w,desc,tag],i)=>plans.push([n,desc,21+i*3,.43,tag]))
const planIcons=[
 '<path d="M5 5h14M12 2v3M8 5C2 8 2 16 8 18h8c6-2 6-10 0-13M7 18h10M12 18v4M9 6q-4 6 0 11m6-11q4 6 0 11"/>',
 '<path d="M12 2Q8 9 2 8l2 3h16l2-3Q16 9 12 2ZM6 11v9m12-9v9M3 21h18M8 17h8"/>',
 '<path d="M2 8q10-8 20 0M4 8v13h16V8M2 8h20"/><circle cx="12" cy="14" r="5"/>',
 '<path d="M9 22l3-10 3 10M12 12 4 8l3-4 5 8 4-9 4 3-8 6 8 4-3 4-5-8-5 8-4-3z"/>',
 '<path d="M12 5v16m0-7-5-4m5 7 5-5M3 12q-3-6 4-6 5-9 10 0 7 0 4 6m-16 2v4m14-4v4m-10 3h6"/>',
 '<path d="M12 2 5 7h14zM8 7v3l-5 2h18l-5-2V7M7 12v3l-5 2h20l-5-2v-3M6 17v4m12-4v4M4 21h16"/>',
 '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="10" transform="rotate(35 12 12)"/><circle cx="12" cy="12" r="2"/>'
]
planIcons.forEach((a,i)=>symbols[plans[i][4]]=a)
const starSum=()=>rewardRecords().reduce((a,b)=>a+b,0)
function validLot(p){
 return Array.isArray(p)&&p.length===4&&p.every(Number.isFinite)&&hypot(p[0],p[1])<spec.radius+.04&&Number.isInteger(p[2])&&plans[p[2]]&&abs(p[3])<=tau+.01
}
const lots=[],models=[],blueprints=[]
function structure(kind){
 if(blueprints[kind])return blueprints[kind]
 if(kind>=13)return blueprints[kind]=townLot(kind)
 if(kind>=7)return blueprints[kind]=workshop(kind)
 let root=new T.Group(),pivot=new T.Group(),post=0x9d3925,jade=0x15544f,stone=0x9a9b87,lit=0xf7bf4f,red=0xe0391f
 const baseWidth=plans[kind][3]
 cyl(root,stone,0,-.073,0,baseWidth,baseWidth+.056,.218,8)
 cyl(root,0xd5c798,0,.051,0,baseWidth+.025,baseWidth,.048,8)
 let bulb=[0,.45,0,.68]
 if(kind===0){
  cyl(root,post,0,.19,0,.036,.052,.276,7)
  cyl(root,jade,0,.312,0,.114,.096,.053,8)
  mesh(root,gem,red,0,.432,0,.106,.117,.106)
  cyl(root,gold,0,.509,0,.084,.096,.04,8)
  cyl(root,jade,0,.584,0,.005,.171,.15,6)
  poly(root,gold,0,.655,0,.029,.047,.029)
 }else if(kind===1){
  for(let j=0;j<6;j++){
   let a=tau*j/6,x=.204*sin(a),z=.204*cos(a)
   cyl(root,post,x,.303,z,.019,.026,.441,8)
   timber(root,jade,V(x,.539,z),V(1.82*x,.619,1.82*z),.032,.012)
   poly(root,gold,x*1.59,.494,z*1.59,.032,.045,.032)
  }
  cyl(root,jade,0,.601,0,.045,.372,.212,6)
  cyl(root,0x43826f,0,.648,0,.072,.24,.117,6)
  cyl(root,gold,0,.75,0,.006,.038,.17,7)
  mesh(root,gem,red,0,.384,0,.099,.124,.099)
 }else if(kind===2){
  for(let i of [-1,1]){
   box(root,0xe5d7b2,.228*i,.264,0,.10,.413,.128)
   box(root,post,.256*i,.26,0,.032,.51,.157)
   poly(root,red,.291*i,.411,.051,.034,.067,.034)
  }
  ring(root,0xe9dfc3,0,.285,0,.214,.043,48).rotation.x=0
  ring(root,gold,0,.285,.042,.212,.01,48).rotation.x=0
  box(root,jade,0,.549,0,.68,.051,.23)
  box(root,0x285351,0,.58,0,.592,.043,.16)
  bulb=[.29,.414,.048,.33]
 }else if(kind===3){
  for(let i of [-1,1])timber(root,0x733925,V(.15*i,.051,0),V(0,.693,0),.04,.026)
  cyl(root,gold,0,.633,.072,.062,.063,.24,8).rotation.x=PI/2
  poly(pivot,gold,0,0,.028,.058,.058,.04)
  for(let j=0;j<6;j++){
   let f=group(pivot,0,0,0);f.rotation.z=j*PI/3
   box(f,post,0,.203,0,.021,.413,.022)
   box(f,j%2?0xe89842:0xffefd0,.053,.268,0,.109,.258,.028).rotation.x=.12
  }
  bulb=null
 }else if(kind===4){
  const crown=mesh(root,woodShapes['cherry0']||makeCanopy('cherry',0),cutMat,0,.046,0,.87,.87,.87)
  for(let j=0;j<8;j++){
   let x=.339*cos(j*2.4),z=.339*sin(j*2.4),y=.48+.20*sin(j*5.3)
   cyl(crown,gold,x,y+.176,z,.004,.004,.279,5)
   box(crown,red,x,y,z,.064,.164,.014).rotation.y=j*.79
   poly(crown,gold,x,y-.091,z,.025,.029,.025)
  }
  bulb=[0,.57,0,.94]
 }else if(kind===5){
  makePagoda(root,0,.071,0,.555,3)
  bulb=[0,.878,.12,.97]
 }else{
  cyl(root,jade,0,.163,0,.12,.255,.17)
  cyl(root,gold,0,.22,0,.162,.145,.062)
  ball(root,0xffcb74,0,.555,0,.108,.108,.108)
  for(let j=0;j<3;j++){
   let r=ring(pivot,j===1?0x34bfa5:gold,0,0,0,.308+j*.035,.018,40)
   r.rotation.set(j*1.36,j*.83,.94)
   poly(pivot,0xffdb84,.318*cos(j*2),.263*sin(j*2),0,.036,.036,.038)
  }
  bulb=[0,.555,0,1.22]
 }
 return blueprints[kind]={body:bakeParts(root),moving:pivot.children.length?bakeParts(pivot):null,bulb}
}
function createLot(v){
 const [x,z,k,a,level=1]=v,{body,moving,bulb,pivot}=stageArchitecture(k,level)
 let m=mesh(scene,body,cutMat,x,H(x,z)-.015,z);m.rotation.y=a;m.castShadow=m.receiveShadow=true
 if(moving)m.userData.turn=mesh(m,moving,cutMat,...(pivot||[0,k===3?.633:.555,k===3?.163:0]))
 m.userData.level=level
 if(k===7&&v[5])mesh(m,standardModel(v[5]),cutMat,0,0,.11)
 if(bulb)m.userData.glow=glowSprite(m,...bulb,0xffaf35)
 return m
}
function mutateLots(arr,event){
 let [x,z,action,k,a]=event
 if(action===-1)arr.push([x,z,k,a])
 if(action===-2){
  const i=arr.findIndex(u=>u[0]===x&&u[1]===z&&u[2]===k)
  if(i!==-1)arr.splice(i,1)
 }
}
function displayLots(arr){
 skyLane.dirty=true
 for(let i=models.length-1;i>=0;i--){
  const m=models[i]
  if(m&&m.userData.id!==arr[i]?.join(',')){
   scene.remove(m);m.userData.glow?.material.dispose();models[i]=null
  }
 }
 models.length=arr.length
 arr.forEach((v,i)=>{
  if(!models[i]){
   models[i]=createLot(v);models[i].userData.id=v.join(',');models[i].userData.kind=v[2]
  }
  models[i].position.y=H(v[0],v[1])-.015
 })
 renderer.shadowMap.needsUpdate=true
}
function animateLots(){
 for(const m of models){
  const {kind,turn,glow}=m.userData
  if(turn&&!prefs.calm){
   if(kind>=21)newIndustryMotion(kind,turn,time)
   else if(kind>=13)townAnimate(kind,turn,m)
   else if(kind===3||kind===8)turn.rotation.z=time*(kind===3?1.27:.84)
   else if(kind===9)turn.rotation.y=sin(time*.48)*.91
   else if(kind===10)turn.rotation.y=-.42+sin(time*3)*.19
   else if(kind===11||kind===12){turn.rotation.y=time*.86;turn.position.y=structure(kind).pivot[1]+.037*sin(2.48*time)}
   else turn.rotation.set(.49*sin(time),time*.86,time*.3)
  }
  if(glow){glow.visible=kind===6||frameLight<.935;glow.material.opacity=.31+.39*(1-frameLight)+.066*sin(time*5)}
  m.position.y=H(m.position.x,m.position.z)-.015
 }
}
function plansText(){
 let n=starSum(),k=plans.findIndex(a=>a[2]>n)
 return k<0?'全部十三件景物已解锁':'再收集 '+(plans[k][2]-n)+' 星可解锁'+plans[k][0]
}
let building=null
function architecture(){
 const n=starSum()
 const cards=plans.slice(0,13).map(([name,caption,stars,r,tag],i)=>{
  let allowed=n>=stars
  return '<button class="drawing" '+(allowed?'onclick="pickLot('+i+')"':'disabled')+'>'+portrait(tag)+'<span><b>'+name+'</b><small>'+(allowed?caption:stars+' 星解锁')+'</small></span></button>'
 })
 cards.push('<button class="drawing" onclick="pickLot(-1)">'+badge('undo')+'<span><b>收起景物</b><small>点选已放置的景物</small></span></button>')
 if(largeSea)cards.unshift('<button class="drawing" onclick="East.select(\'move\')">'+badge('sprig')+'<span><b>移栽林木</b><small>原树龄迁往新址</small></span></button><button class="drawing" onclick="East.select(\'dig\')">'+badge('lasso')+'<span><b>疏浚水道</b><small>挖去局部填土</small></span></button>')
 dialogView('岛上营造',n+' 星 · '+lots.length+' / '+spec.props+' 件','<p class="summary">'+plansText()+'。在固定海图收集星星，景物可反复使用。工坊的生产和升级功能在无尽模式开放。</p><div class="wildGrid">'+cards.join('')+'</div><div class="actions"><button onclick="openCharts()">前往试炼</button><button onclick="panel.close()">返回山海</button></div>',true)
}
function pickLot(k){
 panel.close();material(false)
 building=k
 $('#build').classList.add('on');$('#rock').classList.remove('on')
 $('#tip').textContent=building<0?'点击景物底部收起 · 选择石子退出':'点一处新陆地安放'+plans[k][0]+' · 建筑正面朝向你'
}
function endLot(){
 if(largeSea)East.cancelTool()
 if(endless&&arch){arch.moving=arch.movingTree=null;arch.clearLink()}
 building=null
 $('#build').classList.remove('on')
}
function lotTest(x,z){
 if(lots.length>=spec.props)return '景物已满，先收起一件'
 if(H(x,z)<.036||fill[index(x,z)]<.001)return '请选择已填出的陆地'
 const r=plans[building][3]
 if(plants.some(([a,b])=>hypot(a-x,b-z)<r+.13))return '离树太近了'
 if(lots.some(([a,b,k])=>hypot(a-x,b-z)<r+plans[k][3]))return '请给景物留出空间'
 for(let i=0;i<10;i++)if(H(x+.72*r*sin(i*tau/10),z+.72*r*cos(i*tau/10))<.006)return '岛面太小，再补一颗石子'
 return ''
}
function placeLot(x,z){
 if(mound||phase!=='idle')return notice('等精卫落稳后再布置')
 if(building<0){
  let d=.53,n=-1
  lots.forEach(([a,b],i)=>{let v=hypot(x-a,z-b);if(v<d){d=v;n=i}})
  if(n===-1)return notice('请点景物底部')
  let [a,b,k,rot]=lots[n];lots.splice(n,1)
  addEvent(a,b,-2,k,rot);notice('已收起'+plans[k][0])
 }else{
  const msg=lotTest(x,z);if(msg)return notice(msg)
  let rot=yaw%tau
  lots.push([x,z,building,rot]);addEvent(x,z,-1,building,rot)
  Score.cue(1,14);notice('已安放'+plans[building][0]);tone(740,.19,.04,1410)
 }
 displayLots(lots);material(false);ui();save()
}
function lotSpace(x,z){return !lots.some(([a,b,k])=>hypot(a-x,b-z)<plans[k][3]+.12)}
function setupLots(){
 $('#build i').innerHTML=icon('hut')
 if(!chart&&Array.isArray(saved?.lots)&&saved.lots.length<=spec.props&&saved.lots.every(validLot))lots.push(...saved.lots)
 displayLots(lots)
 if(lots.length)updateNature()
 $('#build').hidden=!!chart
 $('#build').onclick=()=>building!==null||East.tool?material(false):architecture()
}
