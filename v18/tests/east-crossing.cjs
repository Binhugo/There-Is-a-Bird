// Play six workshops on the real page, changing only time between actions.
// The route solver supplies legal positions, not a pre-completed map.
const setup=require('./fixture.cjs'),plan=require('./east-solve.cjs')
const path=require('node:path'),{pathToFileURL}=require('node:url')
const gallery=process.argv.includes('--gallery')
const chapters=plan({outer:process.argv.includes('--outer')})
setup(async({p,ev,assert,shot,open,pageUrl})=>{
 p.setDefaultTimeout(45000)
 const url=process.argv.includes('--source')?pathToFileURL(path.resolve(__dirname,'../index.html')).href:pageUrl
 assert.equal(chapters.length,6)
 await open('story',url)
 assert.deepEqual(await ev(()=>[storyRank(),passage.cleared,Prologue.pending]),[0,0,0])
 for(const j of chapters){
  assert(j.pass)
  const result=await ev(j=>{
   if(passage.cleared!==j.bay)throw Error('wrong chapter '+passage.cleared)
   let n=0
   for(const [x,z,m]of j.steps){
    if(!openAt(x,z))throw Error('out of bounds '+[x,z,m])
    if(m==='lamp'){
     building=0
     const fail=lotTest(x,z)
     if(fail)throw Error('lamp '+[x,z,fail])
     placeLot(x,z)
    }else if(oreTypes[m]){
     if(H(x,z)>.88||!canBuild(index(x,z)))throw Error('illegal drop '+[x,z,m])
     build(x,z,m)
     if(!mound)throw Error('drop blocked '+[x,z,m])
     evolve(.5)
    }else{
     if(!validTree(x,z))throw Error('tree '+[x,z,m,H(x,z)])
     plant(x,z,0,m);ui();save()
    }
    n++
    if(passage.pending)break
   }
   const out={n,drops,pending:passage.pending,main:East.report.done,miss:East.report.items.filter(o=>!o.done).map(o=>[o.label,o.detail]),span:localStorage.getItem(key)?.length}
   if(!out.main)return out
   if(storyRank()!==j.bay)throw Error('story early')
   if(j.bay===4&&dragon.root.visible)throw Error('early dragon')
   return out
  },j)
  console.log('construction',j.bay,result)
  assert.equal(result.pending,j.bay+1)
  if(j.bay===3){
   await p.waitForFunction(()=>East.sailing)
   assert(await ev(()=>Works.fledglingPath().every(p=>H(...p)>Works.tides[3])))
   await shot(gallery?'album-hatch':'east-rescue',220)
   await shot(gallery?'album-chick':'east-rescue-flight',2600)
   if(await ev(()=>East.sailing))await p.click('#returnShip')
  }
  if(j.bay===5){
   await p.waitForFunction(()=>East.sailing)
   await shot(gallery?'album-ship':'east-ship',920)
   await ev(()=>EastView.sailFrame(performance.now()+11000))
  }
  await p.waitForFunction(()=>Prologue.active)
  assert.equal(await ev(()=>+$('#prologue').dataset.film),j.bay+1)
  if(j.bay===0){
   await ev(()=>{passage.elapsed=3;save()})
   await p.reload();await p.waitForFunction(()=>typeof last==='number'&&last&&Prologue.active)
   assert.equal(await ev(()=>+$('#prologue').dataset.film),1)
  }
  await p.click('#skipPrologue')
  await p.waitForFunction(()=>!Prologue.active&&!Prologue.pending)
  assert.deepEqual(await ev(()=>[storyRank(),passage.cleared,passage.pending]),[j.bay+1,j.bay+1,0])
  if(j.bay===4)assert(await ev(()=>!$('#watch').hidden))
  if(j.bay===5)await ev(()=>panel.close())
  await ev(()=>{$('#home').click();center.copy(target);sea.uniforms.bayStep.value=passage.cleared;timeLock=1;camera(1)})
  if(gallery){
   await ev(()=>{$('#note').style.opacity=0;seasonLock=1})
   if(j.bay===0||j.bay===2||j.bay===4){
    await shot('album-bay'+j.bay,360)
    await p.click('#eastBook');await shot('album-chart'+j.bay,310)
    await ev(()=>panel.close())
   }
   if(j.bay===2){
    await ev(()=>{const [x,z]=Works.docks[1];target.set(x,.15,z);center.copy(target);pitch=.34;yaw=-.35;zoom=4.85;enterLens();camera(1)})
    await shot('album-adrift',450)
    await ev(()=>{leaveLens();$('#home').click();camera(4)})
   }
   if(j.bay===5){
    await shot('album-open',510)
    for(const [tag,q] of Object.entries({day:[.53,.18,.75,1,1],dawn:[.48,-.24,.82,0,0],dusk:[.52,.4,1.02,2,2],night:[.65,-.26,.89,3,1],map:[.91,.17,.59,1,1]})){
     await ev(([pitch0,yaw0,z,t,s])=>{
      pitch=pitch0;yaw=yaw0;zoom=z;timeLock=t;seasonLock=s;target.set(0,.76,0);center.copy(target);camera(1);skyTime()
     },q)
     await shot('album-'+tag,900)
    }
   }
  }
  if(!process.argv.includes('--quick'))await shot('east-final-'+(j.bay+1),700)
  if(j.bay===2||j.bay===5){
   const before=await ev(()=>[plants.length,passage.cleared,drops,lots.length,storyRank(),journal.steps.length])
   await p.reload()
   await p.waitForFunction(()=>typeof last==='number'&&last>0)
   assert.deepEqual(await ev(()=>[plants.length,passage.cleared,drops,lots.length,storyRank(),journal.steps.length]),before)
  }
 }
 assert(await ev(()=>stage===5&&storyRank()===6&&FeatherPath.exportRecord().wishes===5&&readLocal('jingwei.18.tutorial',false)))
 const collected=await ev(()=>{
  for(const [x,z,target] of [[-1.5,3.42,.24],[3.5,2.42,.48],[.24,-3.86,.62]]){
   for(let n=0;n<10&&H(x,z)<target;n++){build(x,z,'rock');evolve(.53)}
  }
  for(const [x,z]of [[3.5,2.42],[3.2,2.42],[3.8,2.42],[3.5,2.82]]){
   if(unlocked[1])break
   if(validTree(x,z)){plant(x,z,0,'pine');ui();save()}
  }
  return [unlocked,FeatherPath.exportRecord().wishes,FeatherPath.exportRecord().relics,FeatherPath.count(Wardrobe.current())]
 })
 assert.deepEqual(collected,[[true,true,true],5,3,7])
 await ev(()=>Annals.open())
 assert.equal(await p.locator('[data-reel]').count(),7)
 await ev(()=>Prologue.chapter(5))
 await p.click('#skipPrologue')
 assert.deepEqual(await ev(()=>[storyRank(),passage.cleared,Prologue.pending]),[6,6,0])
 await p.goto('about:blank');await open('',url)
 assert(await ev(()=>mode==='endless'&&storyRank()===6))
 console.log('Six distinct construction stages, end-of-stage movies, ship, old chapter replay, default endless and reload OK')
},gallery?1600:1200,gallery?900:760).catch(e=>{console.error(e);process.exitCode=1})
