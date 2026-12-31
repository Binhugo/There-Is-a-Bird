// Stage completion belongs to this particular island. The library and wardrobe
// keep their own best records, so resculpting or replaying never relocks a story.
const East=(()=>{
 let report=null,tool='',moving=-1,updated=0,touch=0,sailing=false
 let queuedAt=-1,resume=false,protectedDrop=false,skipSave=false
 const recorded=()=>readLocal(mapKey('story'),null)?.voyage
 function card(){
  const n=storySea?passage.cleared:recorded()?.cleared
  return n===6?'全海已开 · 寻珍':seaNames[Number.isInteger(n)&&n>=0&&n<6?n:0]+' · '+(Number.isInteger(n)&&n>=0&&n<6?n:0)+'/6'
 }
 function init(){
  document.body.classList.add('eastSea')
  if(storySea)document.body.classList.add('annalsSea')
  $('#quickHarbor').hidden=true
  if(storySea&&passage.cleared>0)setLocal('jingwei.18.tutorial',true)
  if(storySea&&passage.cleared>readLocal('jingwei.18.tales',0))setLocal('jingwei.18.tales',passage.cleared)
  EastView.init()
  const f=passage.focus
  if(f&&openAt(...f)){target.set(f[0],0,f[1]);center.copy(target)}
  else if(storySea&&passage.cleared>0&&passage.cleared<6){
   const [x,z]=report.at;target.set(x*.84,0,z*.84);center.copy(target)
  }
  zoom=free||passage.cleared===6?overviewZoom():.94
  if(storySea&&passage.pending&&!report?.done)passage.pending=passage.elapsed=0
  if(storySea&&passage.pending){queuedAt=drops;resume=!!zone}
  for(const k of ['pointerdown','keydown','wheel'])document.addEventListener(k,()=>touch=performance.now(),{passive:true})
  const persist=()=>{if(!skipSave&&!replaying&&storySea)save()}
  document.addEventListener('visibilitychange',()=>{if(document.hidden)persist()})
  addEventListener('pagehide',persist)
  if(saved&&saved.legacyBed&&!readLocal(key,null))save()
  if(storySea&&passage.cleared<6&&report?.done&&!passage.pending&&saved?.voyage?.pending===0){
   // A legacy island can already satisfy a stage. Offer inspection without
   // auto-playing a backlog just for loading an older save.
   $('#goal').textContent='新湾已成 · 进图志验收'
  }
 }
 function update(){
  const j=passage.cleared
  stage=free||j>=6?5:j>=5?4:j>=3?3:j
  $('#watch').hidden=stage<4
  guide.visible=false
  const routeBox=$('#route')
  routeBox.hidden=false
  if(!routeBox.firstChild)routeBox.innerHTML='<button id="eastBook" class="on" onclick="EastView.open()">东海图志</button><button id="eastLocate" onclick="East.locate()">寻址</button>'
  $('#eastLocate').hidden=free||j===6
  $('#eastBook').textContent=free?'造境舆图':j===6?'东海全图':'图志'
  if(free||j===6){
   if(storySea){reached=8;updated++;report=Works.inspect()}
   $('#chapter').textContent=free?'无拘 · 东海':'终章 · 东海全开'
   $('#title').textContent=free?'自由造境':'山海相逢'
   $('#goal').textContent=free?'六湾尽开，随心造景':'八灯长明，万舟归来'
   $('progress').value=1;$('#stats').textContent='造地 '+drops+' 次 · 林木 '+plants.length+' 棵'
   $('#tip').textContent=free?'点击即刻造岛 · 营造可移树、疏浚 · 俯视可平移':'回到山海册，重温东海六卷'
   return
  }
  report=Works.inspect()
  const q=report.next
  reached=report.lamps
  $('#chapter').textContent='第'+'一二三四五六'[j]+'湾 · '+seaNames[j]
  $('#title').textContent=Works.titles[j]
  $('#goal').textContent=q?q.label+'　'+q.detail:'本湾已成 · '+Works.chapter[j]
  $('progress').value=report.ratio
  $('#stats').textContent='工程 '+report.items.filter(v=>v.done).length+' / '+report.items.length+'  ·  '+(j>=2?'海灯 '+reached+' / 8':'树木 '+plants.length+' 棵')
  $('#tip').textContent=twig?'在新岸种树 · 再点树枝更换树种':q?['沿金点在两礁间筑岸，海沙铺得宽 · 点「图志」查看潮位','把三处新岸连起来 · 桃花栽在粉圈，青松栽在青圈','两条深槽用玄石垒高，再用沙石连起来','蓝圈与蓝线留水 · 沿东堤为雏鸟挡浪','点「图志」预览大潮，检查六灯之间的低地','接通最后两灯 · 给三处蓝色水眼留出水道'][j]:'待精卫归来，山海开卷'
  if(q){
   const [x,z]=q.at
   guide.visible=!frameMode
   guide.position.set(x,max(.068+sea.uniforms.surge.value,H(x,z)+.065),z)
  }
  if(!report.done&&passage.pending){queuedAt=-1;passage.pending=passage.elapsed=0}
  if(ready&&report.done&&!passage.pending&&!replaying){
   passage.pending=j+1;queuedAt=drops
  }
  updated++
 }
 function dispatch(now){
  if(!passage.pending||sailing||Prologue.active||Prologue.pending||phase!=='idle'||mound||held||pen||replaying||frameMode||document.hidden||document.querySelector('dialog[open]'))return
  if(zone||order){
   if(!paused&&!resume&&(!auto||drops-queuedAt<3))return
   // Suspend a long automatic brush between flights. The outstanding polygon
   // is still serialized and is left paused until the player resumes.
   if(zone)resume=true
   if(!zone&&order&&!auto)return
   if(auto&&!zone){order=null;continuous(false)}
  }
  if(paused&&!resume)return
  const latest=Works.inspect()
  if(!latest.done){update();save();return}
  report=latest
  if(passage.pending===4&&!passage.elapsed&&!prefs.calm){
   sailing=true
   EastView.startRescue(Works.fledglingPath(),now)
  }else if(passage.pending===6&&!passage.elapsed&&!prefs.calm){
   sailing=true
   EastView.startSail(report.paths.at(-1),now)
  }else Prologue.advance(passage.cleared,passage.pending)
 }
 function inspect(){
  if(!ready||!storySea||passage.cleared>=6)return
  panel.close();update();save()
 }
 function land(){
  sailing=false;passage.elapsed=.01;save()
  Prologue.advance(passage.cleared,passage.pending)
 }
 function complete(id){
  if(!storySea||id!==passage.pending||id!==passage.cleared+1)return
  const old=storyRank()
  passage.splits[id-1]=max(0,passage.play-passage.splits.reduce((sum,n)=>sum+n,0))
  passage.cleared=id;passage.pending=0;passage.elapsed=0;queuedAt=-1
  setLocal('jingwei.18.tutorial',true)
  setLocal('jingwei.18.tales',max(old,id))
  if(id>old)Annals.reveal(id)
  if(resume&&zone&&!paused)pause()
  resume=false;EastView.lowTide()
  if(watch||follow)$('#home').click()
  ui()
  if(id<6){
   const [x,z]=report.at
   if(!zone){target.set(.86*x,0,.86*z);zoom=topDown?.95:1.02}
   notice('墨雾散去 · '+seaNames[id]+'已开'+(zone?' · 点继续完成原圈选':''))
  }else $('#home').click()
  save()
 }
 function locate(i=-1){
  if(panel.open)panel.close()
  if(follow||watch)$('#home').click()
  const q=report?.items[i]||report?.next
  if(!q)return
  const [x,z]=q.at
  if(!topDown)switchPlan(true)
  target.set(x,0,z);zoom=1.82
  if(prefs.calm)center.copy(target)
  guide.visible=true;guide.position.set(x,max(.07+sea.uniforms.surge.value,H(x,z)+.075),z)
  notice(q.label+' · '+q.detail)
 }
 // The candidate brush must be checked before applying any of it. Its fringe
 // can close a channel even when the centre is on the other side of a wall.
 function protect(cells){
  const n=passage.cleared-2
  if(n<1||n>3)return false
  sampleLevel.set(height)
  for(const [i,v,d]of cells)sampleLevel[i]=min(1.2,base[i]+v+d)
  for(const eye of seaEyes.slice(0,n)){
   if(!Works.channel(eye,sampleLevel)&&Works.channel(eye)){
    protectedDrop=true;held=null;order=null;continuous(false);updateQueue()
    notice('将封住最后的航道，已停投 · 沿蓝线留水');save();return true
   }
  }
  return false
 }
 function duration(seconds){
  return seconds<60?Math.round(seconds)+' 秒':floor(seconds/60)+' 分 '+floor(seconds%60)+' 秒'
 }
 function leaf(){
  return '<p>本图有效建造时长　'+duration(passage.play)+' · 暂停、过场与长时间静置不计</p>'+seaNames.map((s,i)=>'<section class="'+(passage.cleared<i?'locked':'')+'"><strong>'+s+' · '+(i<passage.cleared?'已成':i===passage.cleared?'当前':'未至')+(passage.splits[i]?' · '+duration(passage.splits[i]):'')+'</strong>'+Works.legends[i]+'</section>').join('')+
    '<button onclick="EastView.open()">查看东海图志</button>'
 }
 function cancelTool(){
  tool='';moving=-1;$('#build').classList.remove('eastTool')
 }
 function select(name){
  panel.close();material(false);tool=name
  $('#build').classList.add('eastTool');$('#rock').classList.remove('on')
  notice($('#tip').textContent=tool==='move'?'点一棵树，再点新位置 · 保留树龄':'点已填海岸疏浚 · 点击石子退出')
 }
 function useTool(x,z){
  if(phase!=='idle'||mound)return notice('等精卫返航再调整岛岸')
  if(tool==='move'){
   if(moving<0){
    let dist=.58
    plants.forEach(([a,b],i)=>{const d=hypot(x-a,z-b);if(d<dist){moving=i;dist=d}})
    return notice(moving<0?'请点树根附近':'已选'+treeNames[species[moving]]+' · 点新岛空地移栽')
   }
   if(!validTree(x,z))return notice('请在新岸上选一处空地')
   const [a,b]=plants[moving]
   addEvent(x,z,[x,z,-4,moving,a,b]);Ecology.shiftTree(moving,x,z)
   material(false);notice('已移栽 · 树龄保留，林下草木将慢慢生长')
  }else{
   if(plants.some(([a,b])=>hypot(a-x,b-z)<.62)||lots.some(([a,b,k])=>hypot(a-x,b-z)<.58+plans[k][3]))return notice('靠近树木或建筑 · 可先移栽或收起景物')
   if(!cutChannel(fill,x,z))return notice('这里没有填筑的沙石')
   addEvent(x,z,[x,z,-3]);skyLane.dirty=true;terrain();decorate()
   notice('水道已疏浚 · 点石子退出')
  }
  renderer.shadowMap.needsUpdate=true;ui();save()
 }
 function snapshotBay(load=false){
  const name=key+'.landscape'
  if(load){
   try{
    const value=readLocal(name,null)
    if(!value||!validate(upgradeMap(value,mode)))throw Error()
    if(!confirm('回到上次留影时的岛形？留影后的造景将被替换。'))return
    localStorage.setItem(key,JSON.stringify(value));skipSave=true;reloadCurrentMap()
   }catch{notice('没有可恢复的留影，当前岛形已保留')}
  }else{
   if(mound||auto||replaying)return notice('先完成当前填筑，再保存岛形')
   if(readLocal(name,null)&&!confirm('替换上次保存的岛形留影？'))return
   try{localStorage.setItem(name,JSON.stringify(packedMap(captureIsland())));panel.close();notice('已为本机保存岛形留影')}
   catch{panel.close();notice('空间不足 · 请从山海册导出进度')}
  }
 }
 return {init,dispatch,complete,inspect,land,update,card,locate,protect,leaf,select,useTool,cancelTool,snapshotBay,
  get report(){return report},get tool(){return tool},get rev(){return updated},get touch(){return touch},
  get sailing(){return sailing},get suspend(){return resume},discard(){skipSave=true},get blocked(){return protectedDrop}}
})()
