const canvas=$('canvas'),ray=new T.Raycaster(),plane=new T.Plane(V(0,1,0),0),target=V(),center=V(),pointer=V(),birdPos=bird.pivot.position
let watch=false,zoom=1,yaw=0,pitch=.63,follow=false,paused=false,auto=false,twig=false,time=0,last=0,held=null,order=null,job=null,phase='idle',timer=0,beat=0,sound,muted=true,toast,hasLand=false
function notice(s){$('#note').textContent=s;$('#note').style.opacity=1;clearTimeout(toast);toast=setTimeout(()=>$('#note').style.opacity=0,2400)}
function tone(h,d=.16,vol=.045,end=h){
 if(!sound||muted||sound.state!=='running'||document.hidden)return
 vol*=Score.fxVolume()
 const o=sound.createOscillator(),g=sound.createGain(),t=sound.currentTime
 o.frequency.value=h;o.frequency.exponentialRampToValueAtTime(end,t+d);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(sound.destination);o.start();o.stop(t+d)
}
function pause(){paused=!paused;$('#pause i').innerHTML=icon(paused?'play':'pause');$('#pause').title=paused?'继续':'暂停';$('#pause').setAttribute('aria-label',$('#pause').title)}
$('#pause').onclick=pause
$('#help').onclick=()=>$('dialog').showModal();$('#dismiss').onclick=()=>$('dialog').close()
$('#reset').onclick=()=>{if(confirm('清除当前模式的进度并重新开始？')){try{localStorage.removeItem(key);location.reload()}catch{notice('存储不可用')}}}
onkeydown=e=>{if(e.code==='Space'&&focusTake){e.preventDefault();$('#actFreeze').click();return}if(!replaying&&e.code==='Space'&&!document.querySelector('dialog[open]')){e.preventDefault();pause()}}
function resize(){
 renderer.setSize(innerWidth,innerHeight)
 reshapeSky()
}
onresize=resize;resize()
function camera(dt){
 const aspect=innerWidth/innerHeight,h=max(topDown?8.05:6.08,6.95/aspect)*(1+(focusTake?.pull||0))/zoom
 cam.top=h;cam.bottom=-h;cam.right=h*aspect;cam.left=-cam.right
 let aim=focusTake?focusTake.point:watch?dragon.joints[zoom>3.22?5:17].position:follow?birdPos:endless&&arch?.chasing?arch.shipView():target
 if(focusTake)center.copy(aim);else center.lerp(aim,1-exp(-dt*(watch?14:6)))
 const viewYaw=focusTake?yaw+focusTake.track:watch?yaw+time*.32:yaw;cam.position.set(sin(viewYaw)*cos(pitch),sin(pitch),cos(viewYaw)*cos(pitch)).multiplyScalar(27).add(center)
 cam.lookAt(center);cam.updateProjectionMatrix();cam.updateMatrixWorld()
}
function setZoom(z){zoom=clamp(z,endless?.65:.75,5)}
$('#plus').onclick=()=>setZoom(zoom*1.25);$('#minus').onclick=()=>setZoom(zoom/1.25)
$('#watch').onclick=()=>{if(arch)arch.chasing=null;switchPlan(false);if(watch)return $('#home').click();watch=true;follow=false;$('#focus').classList.remove('on');$('#watch').classList.add('on');zoom=2.45;pitch=.345; yaw=.713}
$('#home').onclick=()=>{if(arch)arch.chasing=null;switchPlan(false);watch=false;$('#watch').classList.remove('on');zoom=1;yaw=0;pitch=.63;follow=false;target.set(0,0,0);$('#focus').classList.remove('on')}
$('#focus').onclick=()=>{if(arch)arch.chasing=null;switchPlan(false);if(watch)yaw=0;watch=false;$('#watch').classList.remove('on');follow=!follow;$('#focus').classList.toggle('on',follow);zoom=follow?3.65:1;pitch=follow?.365:.63}
canvas.onwheel=e=>{if(pen)return;clearPreview();setZoom(zoom*exp(-e.deltaY*.001));if(!focusTake&&!watch&&!follow){let p=point(e);if(p&&e.deltaY<0)target.lerp(p,.14);if(zoom<=1&&!endless)target.set(0,0,0)}}
function point(e){
 plane.constant=-sea.uniforms.surge.value
 ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam)
 const p=ray.ray.intersectPlane(plane,V());if(!p)return
 if(endless&&arch)return arch.hit(e,p)
 {let hit=ray.intersectObject(seabed)[0];if(hit&&hit.point.y>sea.uniforms.surge.value)return hit.point}
 return p
}
function continuous(v){clearWaiting();$('#tray').hidden=true;if(!v){let hadZone=!!zone;clearZone();if(hadZone)save();if(auto&&order===job)order=null}auto=v;canvas.style.cursor=v?'crosshair':'';$('#auto').classList.toggle('on',v);$('#auto span').textContent=v?'停止连投':'连续填海';$('#auto i').innerHTML=icon(v?'stop':'lasso')}
$('#auto').onclick=()=>{if(!auto&&(watch||follow))$('#home').click();if(twig||building!==null)material(false);continuous(!auto);if(auto){order=null;meter.hidden=false;meter.textContent='拖动画圈，松开填海 · 单击定点';notice('沿想填的海域画一圈')}}
function material(v,keep=false){endLot();twig=v;if(auto||!keep){continuous(false);order=null}clearPreview();$('#rock').classList.toggle('on',!v);$('#twig').classList.toggle('on',v);ui()}
$('#rock').onclick=()=>material(false);$('#twig').onclick=()=>material(true)
const marker=ring(scene,new T.MeshBasicMaterial({color:0xffdf70}),.85,.06,1,.36,.026)
marker.renderOrder=3
const arrow=mesh(scene,new T.OctahedronGeometry(.096),new T.MeshBasicMaterial({color:0xffc13d}),0,0,0,1,1.6,1)
function mark(x,z){marker.position.set(x,max(.055+sea.uniforms.surge.value,H(x,z)+.05),z)}
function validTree(x,z){if(endless)return arch.canPlant(x,z);return H(x,z)>dryLine&&fill[index(x,z)]>0&&lotSpace(x,z)&&plants.every(([a,b])=>hypot(a-x,b-z)>.28)}
function command(e){
 if(paused)return notice("点击继续后再投放")
 if(endless)return arch?.command(e)
 const p=point(e);if(!p||hypot(p.x,p.z)>5.65)return notice('请在玉盘内侧选择落点')
 clearPreview()
 if(building!==null)return placeLot(p.x,p.z)
 let [x,z]=snap(p.x,p.z)
 if(twig&&plants.length>=180)return notice('林地已满')
 if(twig&&!validTree(x,z)){
 let nearest=.33,pt
 for(let i=0;i<len;i++)if(height[i]>dryLine&&fill[i]>0){
 let a=pos.getX(i),b=pos.getZ(i),d=hypot(x-a,z-b)
 if(d<nearest&&validTree(a,b)&&hypot(a,b)<5.64){nearest=d;pt=[a,b]}}
 if(pt)[x,z]=pt
 }
 if(twig&&!validTree(x,z))return notice('这里种不下了，切换石子把岛再填大些')
 if(!twig&&(!canBuild(index(x,z))||H(x,z)>.88))return notice('这里已足够高，试试旁边的浅海')
 if(mode==='free'){
 if(mound)return notice('请稍等石子落稳');if(twig){plant(x,z);ui();save()}else build(x,z)
 mark(x,z);return
 }
 enqueue({x,z,twig,type:twig?treeType:stoneType});tone(530,.1)
}
bindInput()
const trees=[]
function plant(x,z,size=0,kind=treeType){
 if(!size){addEvent(x,z,0);scatter(x,z,kind)}plants.push([x,z]);species.push(kind);let g=tree(x,z,.77,kind);g.scale.setScalar(size);trees.push(g);renderer.shadowMap.needsUpdate=true
}
if(saved)saved.plants.forEach(([x,z],i)=>plant(x,z,.77,saved.species[i]))
const journal=initialJournal()
function ui(){
 if(endless)return arch?.refresh()
 hasLand=height.some((h,i)=>h>dryLine&&fill[i]>0&&base[i]<=0)
 $('#twig').disabled=!hasLand;refreshTools();if(!hasLand&&twig){twig=false;$('#twig').classList.remove('on');$('#rock').classList.add('on')}
 let n=plants.length,k=!hasLand?0:n<3?1:2
 $('#chapter').textContent=['第一愿 · 东海','第二愿 · 萌芽','自由造境'][k]
 $('#title').textContent=['沧海一粟','草木初生','百鸟来仪'][k]
 $('#goal').textContent=['让第一块岩石露出海面','在新岛上种下三棵树','伙伴正在协助搬运'][k]
 $('progress').value=k?min(1,n/3):min(.92,drops/3)
 $('#stats').textContent='衔石 '+drops+' 次　 ·　 树木 '+n+' 棵'
 $('#tip').textContent=twig?'点击新岛种树 · 树木之间留一点距离':hasLand?'继续填海，或选择树枝在新岛种树':'点击金圈附近的浅海 · 长按可连续投石'
 if(chart)updateIsland()
 else{
  const rank=storyRank()
  updateStory();relics()
  if(mode==='story'){
   FeatherPath.check()
   if(storyRank()>rank)Annals.reveal(storyRank())
  }
 }
 if(typeof updateNature==='function')updateNature()
}
if(!endless)ui()
const ripples=[],spray=[]
for(let i=0;i<3;i++){let m=ring(scene,new T.MeshBasicMaterial({color:0xe8ffff,transparent:true,depthWrite:false}),0,0,0,1,.019);m.renderOrder=4;m.visible=false;ripples.push(m)}
for(let i=0;i<22;i++){let m=poly(scene,0xd2ffff,0,0,0,.04,.08,.04);m.visible=false;spray.push(m)}
let splash=9,sx,sz
function impact(x,z,kind=stoneType){
 sea.uniforms.grain.value=kind==='sand'?1:kind==='basalt'?-.7:0;
 sx=x;sz=z;splash=0;tone(510,.24,.077,106);tone(850,.12,.04,1550)
}
let drawNow=true,mound=null
function build(x,z,type=stoneType){
 clearPreview()
 if(endless)return arch.startDrop(x,z,type)
 if(free&&H(x,z)<0)impact(x,z,type)
 scatter(x,z,type)
 let cells=[],power=liftPower(type),spread=oreTypes[type].r
 const col=Math.round((x+6)*15),row=Math.round((z+6)*15)
 for(let j=max(0,row-16);j<=min(N,row+16);j++)for(let k=max(0,col-16);k<=min(N,col+16);k++){
 let i=j*L+k
 let dist=hypot(pos.getX(i)-x,pos.getZ(i)-z)
 if(dist<1&&canBuild(i)&&hypot(pos.getX(i),pos.getZ(i))<5.96)cells.push([i,fill[i], power*exp(-dist*dist*spread)*(.98+.06*sin(i*1.2)),dist])
 }
 mound={x,z,cells,t:0,power,spread};drops++
}
function evolve(dt){
 if(mound&&endless)arch.rise(dt)
 else if(mound){
 let m=mound;m.t=min(1,m.t+dt*2.4)
 for(let [i,v,d,r] of m.cells){
  const wave=m.t===1?1:clamp((m.t-r*.395)/(1-r*.395))
  fill[i]=min(1.2-base[i],v+d*(1-(1-wave)**3))
 }
 terrain(m.cells);if(m.t===1||drawNow)decorate()
 for(let tree of trees)tree.position.y=H(tree.position.x,tree.position.z)-.03
 if(m.t===1){
 mound=null;addEvent(m.x,m.z,m.power,m.spread);charge();renderer.shadowMap.needsUpdate=true;let old=hasLand;ui();save()
 if(!old&&hasLand&&!chart){notice('东海之上，已有立足之地 · 树枝已解锁');tone(1220,.4,.035,1930)}
 if(H(m.x,m.z)>dryLine&&auto&&meter.hidden&&!order&&!zone&&!pen){continuous(false);if(!old&&hasLand&&!chart)notice('陆地初成 · 切换树枝种树')}
 mound=null
 }
 }
 bloom(dt)
 for(let g of trees)if(g.scale.x<.77)g.scale.setScalar(min(.77,g.scale.x+dt*.48))
 splash+=dt
 if(splash<2){
 const grit=sea.uniforms.grain.value,energy=1-grit*.29,spread=1+grit*.28
 ripples.forEach((m,i)=>{let t=splash-i*.13;m.visible=t>0&&t<1.15;m.position.set(sx,sea.uniforms.surge.value+.042,sz);m.scale.setScalar(.12+t*1.13*spread);m.material.opacity=clamp(1-t/1.15)*(.72-.18*grit)})
 spray.forEach((m,i)=>{let a=i*2.4,r=splash*(.5+i%5*.31)*spread,y=energy*(1.6+i%7*.33)*splash-6*splash*splash;m.visible=y>0;m.position.set(sx+r*cos(a),y+sea.uniforms.surge.value,sz+r*sin(a));m.scale.setScalar((.023+i%4*.009)*sqrt(energy));m.scale.y*=1.36+.64*energy;m.rotation.set(.46*sin(a),0,-.46*cos(a))})
 }
}

const birdShade=shadow(scene,0,0,0,.48,.24,shadeMat.clone())
const cargo=mesh(scene,stoneGeo,orePaint(0x977a60),0,0,0,.129,.106,.117),end=V(),start=V()
let duration=1,heading=0,fall=0,landed=false,waterHit=false
const helper=makeBird();helper.pivot.scale.setScalar(.51)
const pebble=poly(helper.grip,0xb08c71,0,0,0,.17,.14,.16)
function change(s,d){phase=s;timer=0;duration=d}
function releaseAt(o,y){
 const drift=clamp(1-fall/.196)**2
 o.position.set(job.x+(start.x-job.x)*drift,y,job.z+(start.z-job.z)*drift)
}
function easeWing(t){t=clamp(t);return t*t*(3-2*t)}
function angleBlend(a,b,t){return a+Math.atan2(sin(b-a),cos(b-a))*easeWing(t)}
bird.pivot.rotation.order=helper.pivot.rotation.order='YZX'
function flight(dt){
 nextZone()
 if(!frameMode&&!auto&&building===null&&!free&&held&&!held.drag&&!held.sent&&held.e.button===0&&performance.now()-held.t>320){held.sent=true;command(held.e)}
 timer+=dt*(endless?arch.speed():chart?1.64:blessState<0?1.94:unlocked[0]?1.65:plants.length>=3?1.27:1)
 let u=clamp(timer/duration),ease=u*u*(3-2*u),fly=0,bow=0,carry=0,glide=0,bank=0
 if(phase==='idle'){
 bird.pivot.rotation.z=0;bird.pivot.rotation.x=0;birdPos.copy(nest);heading=-.46
 if(order&&!mound&&dequeue()){clearPreview();
 provision(job)
 skyLane.refresh()
 end.set(job.x,skyLane.above(job.x,job.z)+.68,job.z)
 heading=-Math.atan2(end.z-nest.z,end.x-nest.x)
 const reach=job.twig?.718:.813
 end.x-=cos(heading)*reach;end.z+=sin(heading)*reach
 end.y=max(end.y,skyLane.above(end.x,end.z)+.54)
 change('pick',.38)
 }
 }else if(phase==='pick'){
 bow=sin(PI*u);carry=u>.48?1:0;fly=easeWing((u-.58)/.42)
 if(u===1){change('out',.58+nest.distanceTo(end)*.092);tone(870,.12,.016,1420)}
 }else if(phase==='out'||phase==='back'){
 let back=phase==='back'
 fly=back?easeWing((1-u)*5.3):1;carry=back?0:1
 birdPos.lerpVectors(back?end:nest,back?nest:end,ease)
 const arc=sin(u*PI)
 const overRidge=job.x<-2.1||job.z<-2.1&&job.x<-.24
 birdPos.y+=arc*(.91+(overRidge?2.89:.17))
 const offset=(back?-.26:.16)*arc
 birdPos.x+=(end.z-nest.z)*offset*.22;birdPos.z-=(end.x-nest.x)*offset*.22
 const course=-Math.atan2(end.z-nest.z,end.x-nest.x)
 glide=clamp((nest.distanceTo(end)-1.8)*.31)*easeWing((u-.17)*5)*easeWing((.864-u)*5)
 bank=(back?.36:-.254)*sin(tau*u)-.088*arc
 birdPos.y+=max(0,skyLane.above(birdPos.x,birdPos.z)+.398-birdPos.y)*easeWing(arc*4.12)
 bird.pivot.rotation.z=.194*sin(tau*u)+.082*arc
 bird.pivot.rotation.x=bank
 heading=back?angleBlend(course+PI+.244*arc,-.46,(u-.783)/.217):course-.17*arc
 if(u===1){
 if(back){
 if(building===null&&!autoAward&&!zone&&!pen&&!job.zone&&!order&&((auto&&meter.hidden)||held?.sent&&!held.drag)&&!job.twig&&H(job.x,job.z)<.88&&!twig)order=job
 change('idle',1)
 }else{change('drop',.74);landed=waterHit=false;fall=0;bird.grip.getWorldPosition(start)}
 }
 }else{
 fly=1;bow=.24*sin(u*PI);fall+=dt
 let y=start.y-7.7*fall*fall,bed=H(job.x,job.z)
 if(waterHit)y=sea.uniforms.surge.value-2.7*(fall-waterHit)
 if(!job.twig){
 releaseAt(cargo,y);cargo.rotation.z+=dt*6
 if(y<=sea.uniforms.surge.value&&bed<sea.uniforms.surge.value&&!waterHit){impact(job.x,job.z,job.type);waterHit=fall}
 }else branch.position.y=-7.7*fall*fall
 if(y<=bed+.055&&!landed){
 landed=true
 if(job.twig){
 if(endless)arch.plant(job.x,job.z,job.type||treeType)
 else if(plants.length<180&&validTree(job.x,job.z)){plant(job.x,job.z,0,job.type||treeType);ui();save();tone(740,.4,.05,1480);if(plants.length===3&&!chart)notice('百鸟来仪 · 伙伴加入，搬运加速')}
 }else{build(job.x,job.z,job.type);if(bed>=0)tone(222,.14)}
 }
 const turn=easeWing((u-.37)/.63)
 heading=-Math.atan2(end.z-nest.z,end.x-nest.x)+PI*turn
 bank=.43*sin(turn*PI)
 bird.pivot.rotation.x=bank;bird.pivot.rotation.z=.091*sin(turn*PI)
 birdPos.copy(end);birdPos.y+=.136*sin(turn*PI)
 if(u===1&&landed)change('back',duration+.16+nest.distanceTo(end)*.067)
 }
 if(phase==='drop'&&fall<.2)bow=.37*sin(PI*fall/.2)
 const angle=heading-bird.pivot.rotation.y
 bird.pivot.rotation.y+=Math.atan2(sin(angle),cos(angle))*min(1,dt*13)
 beat+=dt*(phase==='out'?13:phase==='back'?14:16)*(1-glide*.67)/sqrt(rate)
 const jaw=phase==='drop'?easeWing(1-fall/.109):phase==='pick'?easeWing((u-.321)/.169):carry
 bird.pose(time,fly,beat,bow,jaw,job?.twig,glide,bank)
 const land=max(0,H(birdPos.x,birdPos.z))
 birdShade.position.set(birdPos.x,phase==='idle'||phase==='pick'?nest.y+.034:land+.04,birdPos.z)
 birdShade.material.opacity=.26/(1+max(0,birdPos.y-land)*.72)
 birdShade.rotation.z=bird.pivot.rotation.y
 birdShade.scale.y=.22+.43*fly
 stone.visible=!!carry&&!job?.twig
 branch.visible=!!job?.twig&&(!!carry||phase==='drop'&&!landed)
 if(phase==='drop'&&job.twig){
 if(branch.parent!==scene)scene.add(branch)
 releaseAt(branch,start.y-7.7*fall*fall)
}else{
 if(branch.parent!==bird.grip)bird.grip.add(branch)
 branch.position.set(0,0,0)
}
 cargo.visible=phase==='drop'&&!job.twig&&!landed
 flightCompanion(time,fly,bank)
 if(helper.pivot.visible){
 helper.pivot.position.copy(birdPos).add(V(-.53,.37,-.53));helper.pivot.rotation.copy(bird.pivot.rotation);helper.pose(time,fly,beat*1.27,bow,carry,false,glide,bank);pebble.visible=stone.visible
 }
 if(phase!=='idle'&&job)mark(job.x,job.z);else if(order)mark(order.x,order.z);else if(job)mark(job.x,job.z)
 marker.scale.setScalar(.95+.085*sin(time*4));arrow.position.copy(marker.position);arrow.position.y+=.31+.07*sin(time*4)
 marker.visible=arrow.visible=!!order||phase!=='idle'||(!twig&&!free&&!chart&&stage<2&&building===null)
}
function frame(now){
 if(Prologue.active){last=now;Prologue.frame(now);requestAnimationFrame(frame);return}
 if(focusTake){takeFrame(now);requestAnimationFrame(frame);return}

 if(replaying){film(now);animateLots();camera(.05);renderer.render(scene,cam);requestAnimationFrame(frame);return}
 let dt=min(.075,(now-last)/1000);last=now
 if((paused||document.querySelector('dialog[open]'))&&!held&&Math.abs(last-(frame.idle||0))<120){requestAnimationFrame(frame);return}
 frame.idle=now
 if(!paused&&!document.querySelector('dialog[open]')){
 time+=dt;age+=dt;if(endless)arch.pulse(dt);for(let n=0;n<rate;n++){drawNow=n===rate-1;flight(dt);evolve(dt);if(panel.open)break}
 }
 skyTime();streamFlow(time);animateWorld();animateIsle();drawTrace();animateNature();animateLots();details();camera(dt);drawZone();showPins();if(endless)arch.frame();if(frameMode)hideMarkers();if(autoAward&&phase==='idle'&&!mound&&!panel.open&&!frameMode){autoAward=false;if(result.main)islandReport(true)}renderer.render(scene,cam);requestAnimationFrame(frame)
}
async function launch(){
 $('#worldLink i').innerHTML=icon('chart')
 $('#quickHarbor').hidden=mode!=='story'
 $('#quickHarbor i').innerHTML=icon('junk')
 $('#quickHarbor').onclick=()=>goMap('harbor')
 $('#worldLink').hidden=endless
 $('#worldLink').onclick=()=>goMap('endless')
 initWorld();setupExtras();initStudio()
 if(endless)await prepareOcean()
 else setupLots()
 await Wardrobe.init()
 $('#wardrobe').onclick=openWardrobe
 skyTime();Prologue.init();Score.init()
 document.getElementById('boot').remove()
 requestAnimationFrame(frame)
}
launch().catch(err=>{
 console.error(err)
 const el=$('#boot');if(el){el.id='failed';el.textContent='未能打开存档，原记录已保留。'+err.message}
})





