let rate=1,replaying=false
function speed(){
 rate=rate===1?2:rate===2?4:1
 $('#speed').textContent=rate+'×'
}
function zoneData(){
 if(!zone||zone.point)return null
 return outline.map(p=>[p.x,p.z])
}
function recoverZone(){
 if(!Array.isArray(saved?.boundary)||saved.boundary.length<3||saved.boundary.length>650||
 !saved.boundary.every(a=>Array.isArray(a)&&a.length===2&&a.every(v=>Number.isFinite(v)&&abs(v)<100)))return
 outline=saved.boundary.map(([x,z])=>V(x,0,z))
 const step=Number.isInteger(saved.zoneBay)&&saved.zoneBay>=0&&saved.zoneBay<=passage.cleared?saved.zoneBay:passage.cleared
 let cells=[]
 for(let i=0;i<len;i++){
 let x=pos.getX(i),z=pos.getZ(i)
 if(canBuild(i,step)&&openAt(x,z,step)&&inside(x,z))cells.push(i)
 }
 const line=Number.isFinite(saved?.zoneLine)&&saved.zoneLine>=.025&&saved.zoneLine<.3?saved.zoneLine:contourLine()
 if(!cells.some(i=>height[i]<=line)){outline=[];return}
 zone={cells,total:cells.length,line,step};continuous(true);pause()
 meter.hidden=false;meter.textContent='上次圈选已恢复 · 点继续开工'
}
function initialJournal(){
 const j=saved?.journal
 const original=!chart&&Array.isArray(saved?.lots)&&saved.lots.length<=spec.props&&saved.lots.every(validLot)?saved.lots:[]
 const fallback={start:Array.from(fill),trees:plants.length,steps:[],startLots:original.slice()}
 if(!j||!Array.isArray(j.start)||j.start.length!==len||!j.start.every(v=>Number.isFinite(v)&&v>=0&&v<2.15)
 ||!Array.isArray(j.steps)||j.steps.length>600||!Number.isInteger(j.trees)||j.trees<0)return fallback
 j.startLots??=[]
 if(!Array.isArray(j.startLots)||j.startLots.length>spec.props||!j.startLots.every(validLot))return fallback
 let check=j.startLots.slice(),count=j.trees
 for(const p of j.steps){
  if(!Array.isArray(p)||!p.every(Number.isFinite)||hypot(p[0],p[1])>spec.radius+.06)return fallback
  const [a,b,power,k,r]=p
  if(power===-3){
   if(!largeSea||p.length!==3)return fallback
  }else if(power===-4){
   if(!largeSea||p.length!==6||!Number.isInteger(k)||k<0||k>=count||hypot(r,p[5])>spec.radius+.02)return fallback
  }else if(power<0){
   if(chart||p.length!==5||![-1,-2].includes(power)||!validLot([a,b,k,r]))return fallback
   mutateLots(check,p)
   if(check.length>spec.props)return fallback
  }else{
   if(!(p.length===3||(p.length===4||p.length===5&&Number.isInteger(r)&&r>=0&&r<=6)&&[1.62,3.65,8.6].includes(k))||power>2.05)return fallback
   if(!power)count++
  }
 }
 if(count!==plants.length||JSON.stringify(check)!==JSON.stringify(original))return fallback
 return j
}
function addEvent(x,z,power,spread=3.65,angle=0,step=passage.cleared){
 journal.steps.push(Array.isArray(power)?power:power<0?[x,z,power,spread,angle]:[x,z,power,spread,step])
 if(journal.steps.length>600){
  const step=journal.steps.shift(),[a,b,d,r]=step
  if(d===-3)cutChannel(journal.start,a,b)
  else if(d===-4)return
  else if(d<0)mutateLots(journal.startLots,step)
  else if(!d)journal.trees++
  else raise(journal.start,a,b,d,r,step[4])
 }
}
function raise(array,x,z,power,spread=3.65,step){
 const col=Math.round((x+spec.half)*15),row=Math.round((z+spec.half)*15)
 for(let j=max(0,row-16);j<=min(N,row+16);j++)for(let k=max(0,col-16);k<=min(N,col+16);k++){
  let i=j*L+k,a=pos.getX(i),b=pos.getZ(i),d=hypot(a-x,b-z)
  const old=step==null&&largeSea&&!!saved?.legacyBed
  if(d<1&&(old?hypot(a,b)<5.96&&base[i]<0:canBuild(i,step)))array[i]=min(1.2-base[i],array[i]+power*exp(-d*d*spread)*strokeNoise(i,old))
 }
}
function cutChannel(array,x,z){
 const start=index(x,z),cx=start%L,cz=floor(start/L)
 let count=0
 for(let j=max(0,cz-9);j<=min(N,cz+9);j++)for(let k=max(0,cx-9);k<=min(N,cx+9);k++){
  const i=j*L+k,dist=hypot(pos.getX(i)-x,pos.getZ(i)-z)
  if(dist>=.55||!array[i])continue
  array[i]*=clamp((dist-.34)/.21);count++
 }
 return count
}
function positionTrees(n){
 const sites=plants.slice()
 for(let i=journal.steps.length-1;i>=n;i--){
  const row=journal.steps[i]
  if(row[2]===-4)sites[row[3]]=[row[4],row[5]]
 }
 trees.forEach((g,i)=>{const [x,z]=sites[i];g.visible=i<playCount;g.position.set(x,H(x,z)-.03,z)})
}
let playLots=[],restoreTerrain=null,playIndex=0,playCount=0,playing=false,playAt=0
function rebuild(n){
 if(n<playIndex||n===0){fill.set(journal.start);playLots=journal.startLots.slice();playIndex=0;playCount=journal.trees}
 for(;playIndex<n;playIndex++){
 let [x,z,d,r]=journal.steps[playIndex]
 if(d===-3)cutChannel(fill,x,z)
  else if(d===-4)continue
  else if(d<0)mutateLots(playLots,journal.steps[playIndex]);else if(d)raise(fill,x,z,d,r,journal.steps[playIndex][4]);else playCount++
 }
 terrain();decorate();displayLots(playLots);renderer.shadowMap.needsUpdate=true
 positionTrees(n)
 $('#timeline').value=n;$('#elapsed').textContent=n+' / '+journal.steps.length
}
function replay(){
 if(mound){panel.close();notice('请等当前石子落稳后再回放');return}
 if(!journal.steps.length)return alert('先投下一颗石子，再来回看。')
 panel.close();$('#home').click();clearPreview()
 if(storySea){EastView.hide();EastView.lowTide()}
 replaying=true;restoreTerrain=fill.slice();playing=true;playAt=performance.now()+500
 $('#timeline').max=journal.steps.length;$('#go').textContent='暂停'
 document.body.classList.add('film');rebuild(0)
}
function film(now){
 if(playing&&now>=playAt){
  rebuild(min(journal.steps.length,playIndex+max(1,Math.ceil(journal.steps.length/100))))
  playAt=now+clamp(13000/journal.steps.length,110,700)
  if(playIndex===journal.steps.length){playing=false;$('#go').textContent='重播'}
 }
 for(const o of [debris,trailDots,wildRoot,...tracks,bird.pivot,birdShade,marker,arrow,guide,helper.pivot,cargo,dragon.root,...lights,...visitors,...pearls,...spray,...ripples,...anchors.flatMap(a=>[a.tower,a.halo,a.signal].filter(Boolean)),...treasureSites.map(a=>a.site),...sanctuaries.map(s=>s.beacon)])o.visible=false
}
function exitFilm(){
 replaying=false;wildRoot.visible=true;bird.pivot.visible=true;birdShade.visible=true;document.body.classList.remove('film')
 fill.set(restoreTerrain);restoreTerrain=null
 terrain();decorate();displayLots(lots);playCount=plants.length;positionTrees(journal.steps.length)
 anchors.forEach(a=>{a.tower.visible=true;if(a.signal)a.signal.visible=true});treasureSites.forEach(a=>a.site.visible=true);sanctuaries.forEach(a=>a.beacon.visible=true);renderer.shadowMap.needsUpdate=true;ui();last=performance.now()
}
function undo(){
 if(endless||!journal.steps.length)return notice('暂无可撤销的操作')
 if(mound||!['idle','back'].includes(phase))return notice('等精卫返航再撤销')
 if(building!==null)material(false);continuous(false);order=null;held=null;clearPreview();wisps=[];debris.visible=false
 skyLane.dirty=true
 const ev=journal.steps.pop()
 if(ev[2]===-4)Ecology.shiftTree(ev[3],ev[4],ev[5])
 else if(ev[2]>0)drops--
 else if(ev[2]===0){plants.pop();species.pop();scene.remove(trees.pop())}
 playIndex=0;playLots=journal.startLots.slice();playCount=journal.trees;fill.set(journal.start);rebuild(journal.steps.length);lots.splice(0,lots.length,...playLots);renderer.shadowMap.needsUpdate=true;Ecology.seed();ui();save()
 notice('已撤销上一步')
}
function setupExtras(){
 $('#speed').onclick=speed
 $('#undo').hidden=!free;$('#undo').onclick=undo
 $('#quit').onclick=exitFilm
 $('#timeline').oninput=e=>{playing=false;$('#go').textContent='播放';rebuild(+e.target.value)}
 $('#go').onclick=()=>{if(playIndex===journal.steps.length)rebuild(0);playing=!playing;playAt=performance.now();$('#go').textContent=playing?'暂停':'播放'}
 addEventListener('keydown',e=>{if(replaying&&e.key==='Escape')exitFilm()})
 recoverZone()
}
