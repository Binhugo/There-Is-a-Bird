// Generate old-format islands using the actual V1.7 client in a disposable
// profile. Also exercise the manual export path for file:// origins that are
// isolated by the browser. These tests never open a player's real web storage.
const run=require('./fixture.cjs'),path=require('node:path'),{pathToFileURL}=require('node:url')
const oldUrl=pathToFileURL(path.resolve(__dirname,'../../v17/index.html')).href
run(async({p,ev,open,assert,pageUrl})=>{
 p.setDefaultTimeout(55000)
 for(const id of ['free','story','isle-1']){
  await p.goto('about:blank')
  await open(id,oldUrl)
  const old=await ev(()=>{
   if(version!==17)throw Error('wrong old source')
   const raiseAt=(x,z)=>{for(let i=0;i<6&&H(x,z)<.32;i++){build(x,z,'rock');evolve(.53)}}
   if(!chart){
    for(const [x,z,k]of [[.85,1,'cherry'],[1.88,1,'pine'],[3,1,'maple']]){
     raiseAt(x,z)
     if(!validTree(x,z))throw Error('old tree '+x)
     plant(x,z,0,k)
    }
    raiseAt(1.9,2.2)
    building=0
    if(lotTest(1.9,2.2))throw Error(lotTest(1.9,2.2))
    placeLot(1.9,2.2)
    const now=Date.now();Date.now=()=>now+5400000
   }else{
    raiseAt(2.15,1)
    stamps['isle-1']={stars:3,stones:5}
    setLocal(profileKey,stamps)
   }
   ui();save()
   const raw=localStorage.getItem(key)
   return {raw,progress:snapshot(),key,profile:localStorage.getItem(profileKey),feathers:localStorage.getItem(featherPathKey),
    points:fill.reduce((a,v,i)=>{if(v)a.push([i,v,height[i]]);return a},[]),
    rank:chart?0:storyRank(),lots,plants,species,drops,events:journal.steps.length}
  })
  const target=id==='isle-1'?'classic-1':id
  await p.goto('about:blank')
  const seed=async d=>{
   if(location.hash!=='#'+d.target)return
   localStorage.setItem(d.key,d.raw)
   if(d.profile)localStorage.setItem('jingwei.16.chart',d.profile)
   if(d.feathers)localStorage.setItem('jingwei.16.featherPath',d.feathers)
  }
  await p.addInitScript(seed,{target,raw:old.raw,key:old.key,profile:old.profile,feathers:old.feathers})
  await open(target,pageUrl)
  const next=await ev(d=>{
   if(!saved)throw Error('no migration for '+mode)
   const manual=validate(upgradeMap(JSON.parse(d.progress),mode,true))
   if(!manual)throw Error('manual import lost')
   const migrated=upgradeMap(JSON.parse(d.raw),mode,true)
   let maxError=0
   for(const [i,v,y]of d.points){
    const k=(Math.floor(i/181)+(L-181)/2)*L+(i%181)+(L-181)/2
    if(fill[k]!==v||migrated.fill[k]!==v||manual.fill[k]!==v)throw Error('fill at '+i)
    maxError=max(maxError,Math.abs(height[k]-y))
   }
   const badInput=[{...d,grid:'pages2',width:L,fill:['AA==']},{...d,grid:'runs1',fill:'AQABAA=='},{...packedMap(captureIsland()),width:L+2}]
   for(const d of badInput){let ok=false;try{ok=!!validate(upgradeMap(d,mode))}catch{}if(ok)throw Error('bad page accepted')}
   save()
   return {key,mode,L,plants,species,lots,drops,elapsed:passage.elapsed,pending:passage.pending,cleared:passage.cleared,
    encoded:JSON.parse(localStorage.getItem(key)).grid,oldKept:localStorage.getItem(d.key)===d.raw,
    events:journal.steps.length,ages:chart?[]:Ecology.capture().rows.map(a=>a[0]),maxError,
    stars:[chartRecords('classic-')[0],chartRecords()[0],rewardRecords()[0]],playing:Prologue.active}
  },old)
  console.log('V1.7',id,'rank',old.rank,'→',next)
  assert(next.oldKept&&next.encoded==='pages2'&&!next.playing&&!next.pending&&next.maxError<1e-5)
  for(const k of ['drops','plants','lots','species','events'])assert.deepEqual(next[k],old[k])
  if(id==='story')assert.equal(next.cleared,old.rank+1) // old rank 0 already had two films
  if(id!=='isle-1')assert.deepEqual(next.ages,[720,720,720])
  else assert.deepEqual(next.stars,[3,0,3])
  await p.reload()
  await p.waitForFunction(()=>typeof last==='number'&&last>0)
  assert.deepEqual(await ev(()=>[drops,lots.length,plants.length,passage.cleared,passage.pending,Prologue.active]),
    [old.drops,old.lots.length,old.plants.length,next.cleared,0,false])
 }
 console.log('V1.7 migration, manual import, new pages, classic medals, tree age and island data intact')
},960,600).catch(e=>{console.error(e);process.exitCode=1})
