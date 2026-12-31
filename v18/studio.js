const oreTypes={
 rock:{name:'石子',desc:'稳扎稳打',color:0xb4906c,r:3.65},
 sand:{name:'海沙',desc:'浅滩铺路',color:0xffce7c,r:1.62},
 basalt:{name:'玄石',desc:'深水垒峰',color:0x4b6476,r:8.6}
}
const earthTips={rock:'均衡筑基 · 货栈',sand:'浅水宽铺 · 晒盐',basalt:'深水垒峰 · 烧瓷'}
const shoots={pine:'四季常青',maple:'层林染红',cherry:'桃花如云'}
let stoneType=Object.hasOwn(oreTypes,saved?.stoneType)?saved.stoneType:'rock'
let treeType=Object.hasOwn(treeNames,saved?.treeType)?saved.treeType:'pine'
let blessState=Number.isInteger(saved?.bless)&&saved.bless>=-3&&saved.bless<=6?saved.bless:0
const waiting=[]
function clearWaiting(){waiting.length=0}
function liftPower(type=stoneType){
 if(endless&&arch)return arch.world.power(type)
 const basic=free?.82:chart?.335:unlocked[2]?.46:plants.length>=3?.29:.15
 return basic*({rock:1,sand:.64,basalt:1.83}[type])*(blessState<0?1.9:1)
}
function refreshTools(){
 const rock=oreTypes[stoneType]
 $('#rock i').innerHTML=icon(stoneType);$('#rock span').textContent=rock.name
 $('#twig i').innerHTML=icon(treeType==='pine'?'twig':treeType)
 $('#twig span').textContent=treeType==='pine'?'树枝':treeNames[treeType]
 const wind=$('#blessing')
 wind.hidden=!!chart||free||plants.length<3
 wind.disabled=blessState<6
 wind.title='每完成六次投石可唤风。消耗六点，下三次搬运加速并提高填筑量。'
 wind.classList.toggle('charged',blessState===6)
 $('#blessing span').textContent=blessState===6?'唤东风':blessState<0?'乘风 '+(-blessState):'风 '+blessState+'/6'
 $('#undo').disabled=journal.steps.length===0
}
function charge(){
 if(chart||free||plants.length<3)return
 if(blessState===5)notice('东风已至 · 点击「唤东风」强化三趟搬运')
 blessState=min(6,blessState+1)
}
function awaken(){
 if(blessState!==6||chart||free)return
 if(mound||phase==='drop'&&!landed)return notice('等这颗石子落稳再唤风')
 blessState=-3;refreshTools();save()
 notice('东风助力 · 下三次投石加速并加量');tone(520,.5,.041,1240)
}
function openTray(isTree){
 const tray=$('#tray')
 if(!tray.hidden){tray.hidden=true;return}
 if(isTree&&!hasLand)return
 const set=isTree?treeNames:oreTypes
 tray.innerHTML=Object.keys(set).map(k=>{
  let name=isTree?set[k]:set[k].name,desc=isTree?shoots[k]:endless?earthTips[k]:set[k].desc
  return '<button id="pick-'+k+'" class="'+(k===(isTree?treeType:stoneType)?'on':'')+'" onclick="pickTool(\''+k+'\','+isTree+')">'+badge(k)+'<span>'+name+'<small>'+desc+'</small></span></button>'
 }).join('')
 tray.hidden=false
}
function pickTool(k,isTree){
 if(isTree)treeType=k;else stoneType=k
 $('#tray').hidden=true
 material(isTree,true)
 notice(isTree?'种下'+treeNames[k]+' · '+shoots[k]:oreTypes[k].name+' · '+(endless?earthTips[k]:oreTypes[k].desc))
}
function chooseTool(tree){
 if(tree&&!hasLand)return
 if(building!==null)return material(tree)
 if(twig===tree&&!auto)openTray(tree)
 else{material(tree,true);$('#tray').hidden=true}
}
const queuedDots=Array.from({length:12},(_,i)=>{
 const pin=document.createElement('span')
 pin.textContent=i+1;pin.hidden=true;$('#pins').appendChild(pin)
 return pin
})
function showPins(){
 const hide=auto||!order||replaying||frameMode
 for(let i=0;i<queuedDots.length;i++){
  const pin=queuedDots[i],q=i===0?order:waiting[i-1]
  if(hide||!q){if(!pin.hidden)pin.hidden=true;continue}
  screen.set(q.x,max(.08,H(q.x,q.z)+.08),q.z).project(cam)
  const tx=(screen.x+1)*innerWidth/2,ty=(1-screen.y)*innerHeight/2
  if(pin.hidden)pin.hidden=false
  pin.className=q.twig?'tree':q.type
  pin.style.transform='translate('+Math.round(tx)+'px,'+Math.round(ty)+'px)'
 }
}
function popQueue(){
 if(auto)return
 if(waiting.length)waiting.pop()
 else order=null
 updateQueue();showPins();clearPreview()
}
function updateQueue(){
 if(!auto&&!pen&&!zone){
  const count=waiting.length+(order?1:0)
  meter.hidden=count===0
  if(!meter.hidden)meter.innerHTML='待搬运 '+count+' 处 <button onclick="popQueue()">撤回末次</button>'
 }
}
function enqueue(entry){
 if(!order){order=entry;mark(entry.x,entry.z)}
 else if(waiting.length<11)waiting.push(entry)
 else return notice('已排好十二趟，请等精卫返航')
 updateQueue()
}
function dequeue(){
 while(order&&(order.twig?!validTree(order.x,order.z)||(!endless&&plants.length>=spec.trees):H(order.x,order.z)>.88))order=waiting.shift()||null
 if(order){job=order;order=waiting.shift()||null;updateQueue();return true}
 updateQueue();return false
}
const previewRing=ring(scene,new T.MeshBasicMaterial({color:0xfdfce0,transparent:true,opacity:.8,depthWrite:false}),0,0,0,1,.019,64)
previewRing.visible=false;previewRing.renderOrder=5
function clearPreview(){contour.visible=false;previewRing.visible=false;$('#hover').hidden=true}
function preview(e){
 if(!e||e.pointerType==='touch'||held||pen||zone||paused||follow||watch||replaying||frameMode||panel.open||$('#manual').open)return clearPreview()
 if(endless)return arch?.preview(e)
 const p=seaPoint(e)
 if(!p||hypot(p.x,p.z)>spec.half-.1)return clearPreview()
 if(H(p.x,p.z)>.002||twig||chart||building!==null){
  const close=point(e)
  if(close)p.copy(close)
 }
 const [x,z]=building===null?snap(p.x,p.z):[p.x,p.z]
 if(!openAt(x,z)||!canBuild(index(x,z)))return clearPreview()
 let high=H(x,z),r=twig?.155:sqrt(.6/oreTypes[stoneType].r)
 let text=''
 if(largeSea&&East.tool){
  r=East.tool==='move'?.26:.54
  text=East.tool==='move'?'移栽林木 · 点树根或新址':'疏浚 · 移除圈内填土'
 }else if(building!==null){
  r=building<0?.35:plans[building][3]
  text=building<0?'点景物底座收起':lotTest(x,z)||'安放'+plans[building][0]
 }else if(twig)text=validTree(x,z)?'种下'+treeNames[treeType]:'请选新岛空地'
 else if(high>.88)text='已达峰顶'
 else{
  const power=liftPower(),n=max(1,Math.ceil((.026-high)/power))
  text=auto?'拖动画圈 · 单击定点':high<dryLine?(high<-.43?'深海':'浅滩')+' · 约 '+n+' 趟成陆':'陆地 · 可继续垒高'
 }
 previewRing.position.set(x,max(.045+sea.uniforms.surge.value,high+.042),z);previewRing.scale.setScalar(r)
 previewRing.visible=true;previewRing.material.color.setHex(building>=0&&building!==null&&lotTest(x,z)?0xff8055:0xfff2bd)
 if(!East.tool&&building===null&&!twig&&!auto&&high<=.88){const s=forecast(x,z);if(s)text=s}else contour.visible=false
 const hint=$('#hover');hint.hidden=false
 hint.textContent=text;hint.style.left=min(innerWidth-180,e.clientX+17)+'px';hint.style.top=max(10,e.clientY-51)+'px'
}
let frameMode=false
function enterLens(){
 frameMode=true
 if(endless&&building!==null)material(false)
 clearPreview();$('#tray').hidden=true
 document.body.classList.add('framing')
 $('#lensbar').hidden=false;lensUI()
}
function leaveLens(){
 stopTake();frameMode=false;lensUI();guide.visible=storySea&&passage.cleared<6&&!passage.pending;document.body.classList.remove('framing');$('#lensbar').hidden=true
}
function hideMarkers(){
 if(storySea)EastView.hide()
 if(endless&&arch?.pierRing)arch.pierRing.visible=false
 for(const m of [arrow,marker,guide,previewRing,contour,trailDots])m.visible=false
}
function photo(){
 if(largeSea)EastDistance.full()
 const targets=[arrow,marker,guide,previewRing,contour,trailDots],original=targets.map(o=>o.visible)
 const old=renderer.getPixelRatio()
 try{
  if(old<1.6)renderer.setPixelRatio(min(2,3200/innerWidth,2800/innerHeight))
  hideMarkers();if(endless)arch.toggleMarks(false);renderer.render(scene,cam)
  canvas.toBlob(blob=>{if(blob){download(blob,'有鸟焉-V1.8-'+(chart?.name||'东海')+'.png');notice('已生成无界面风景图')}else notice('未能生成图片，请降低画质再试')})
 }finally{
  if(endless)arch.toggleMarks(!frameMode);renderer.setPixelRatio(old);targets.forEach((o,i)=>o.visible=original[i]);renderer.render(scene,cam)
 }
}
function skyOptions(){
 let choices=(labels,attr,cur)=>'<div class="actions">'+['自然',...labels].map((name,i)=>'<button class="'+(cur===i-1?'on':'')+'" onclick="'+attr+'='+(i-1)+';skyOptions()">'+name+'</button>').join('')+'</div>'
 dialogView('观天候','时序', '<h3>时辰</h3>'+choices(moments,'timeLock',timeLock)+'<h3 style="margin-top:16px">季节</h3>'+choices(seasons,'seasonLock',seasonLock)+'<p class="hint">自然模式下，每 88 秒轮转一日一季。手动选择只改变眼前的景色。</p><div class="actions"><button class="on" onclick="panel.close()">回到海面</button></div>')
}
function studioUI(){
 $('#quality').textContent='画质 · '+({auto:'自动',low:'流畅',fine:'精细'})[prefs.quality]
 $('#motion').textContent=prefs.calm?'减少动态 · 开':'减少动态 · 关'
}
function quality(){
 PaintQuality.choose(({fine:'low',low:'auto',auto:'fine'})[prefs.quality])
 studioUI();storePrefs()
}
function initStudio(){
 $('#rock').onclick=()=>chooseTool(false)
 $('#twig').onclick=()=>chooseTool(true)
 $('#blessing').onclick=awaken
 $('#chart').onclick=openCharts;$('#plan').onclick=()=>switchPlan()
 $('#skyButton').onclick=skyOptions
 $('#lens').onclick=enterLens;$('#leaveLens').onclick=leaveLens
 $('#savePhoto').onclick=photo
 $('#lightChange').onclick=()=>{timeLock=(timeLock<0?0:(timeLock+1)%4);notice(moments[timeLock])}
 $('#seasonChange').onclick=()=>{seasonLock=(season+1)%4;notice(seasons[season])}
 $('#quality').onclick=quality
 $('#motion').onclick=()=>{prefs.calm=!prefs.calm;storePrefs();studioUI()}
 $('#reset').onclick=restartMap
 $('#undo').hidden=endless
 $('#undo').onclick=undo
 studioUI();refreshTools()
 canvas.addEventListener('pointerleave',clearPreview)
 canvas.addEventListener('pointermove',preview)
 document.addEventListener('pointerdown',e=>{
  if(e.target!==canvas)clearPreview()
  if(!e.target.closest('#tray,.tool'))$('#tray').hidden=true
 })
 document.addEventListener('keydown',e=>{
  if(replaying||document.querySelector('dialog[open]'))return
  if(e.key==='Escape'){
   if(frameMode)leaveLens()
   else{if(building!==null||East.tool)material(false);if(auto)continuous(false);clearWaiting();order=null;updateQueue();$('#tray').hidden=true}
  }
  if(e.code==='KeyF'&&!e.ctrlKey&&!e.metaKey)frameMode?leaveLens():enterLens()
  if(frameMode)return
  if(!endless&&e.code==='KeyZ'&&(e.ctrlKey||e.metaKey)){e.preventDefault();undo()}
  if(e.key==='1'||e.key==='2')chooseTool(e.key==='2')
 })
 if(chart)buildIsle()
}
