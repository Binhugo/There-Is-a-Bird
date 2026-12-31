// Feed controlled frame intervals in a disposable mobile profile. This
// verifies the controller, not a phone's real GPU performance.
const run=require('./fixture.cjs')
run(async({p,ev,open,shot,assert})=>{
 await open('free')
 assert.deepEqual(await ev(()=>[version,prefs.quality]),[17,'auto'])
 const result=await ev(()=>{
  paused=true
  const q=PaintQuality
  q.reset()
  let now=0
  const steps=[]
  function frames(count,dt,play=true){
   for(let i=0;i<count;i++)q.sample(now+=dt,play)
   steps.push(q.tier())
  }
  frames(90,120,false)
  frames(46,45)
  frames(46,45)
  frames(91,45)
  frames(124,16)
  frames(590,16)
  frames(715,16)
  return steps
 })
 assert.deepEqual(result,[0,0,1,2,2,1,0])
 await p.click('#help'); await p.click('#quality');await p.click('#quality')
 await p.click('#motion');await p.click('#dismiss')
 await p.reload()
 await p.waitForFunction(()=>typeof last==='number'&&last>0)
 assert.deepEqual(await ev(()=>[prefs.quality,prefs.low,prefs.calm,renderer.shadowMap.enabled]),['low',true,true,false])
 await ev(()=>{
  PaintQuality.choose('auto');storePrefs()
  for(const x of [1.9,2.8]){
   for(let i=0;i<7&&H(x,.4)<.2;i++){build(x,.4,'sand');evolve(.63)}
   plant(x,.4,0,'cherry')
  }
  evolve(1.8);ui();save()
  const t=Date.now(); Date.now=()=>t+7*3600000
  showBook()
 })
 await p.waitForSelector('#seekGrove')
 assert((await p.textContent('.coastLeaf')).includes('新洲有归鸟'))
 await shot('花信手记')
 await p.click('#seekGrove')
 assert(await ev(()=>!panel.open&&zoom>3&&plants.some(([x,z])=>x===target.x&&z===target.z)))
 await ev(()=>localStorage.setItem(prefsKey,JSON.stringify({low:false,calm:true})))
 await open('isle-1')
 await ev(()=>showBook())
 assert.deepEqual(await ev(()=>[prefs.quality,prefs.calm,!!document.querySelector('.coastLeaf')]),['fine',true,false])
 console.log('Automatic tiers, menu pauses, stable recovery, manual override, V1.6 migration, habitat locator OK')
},844,390,{hasTouch:true,isMobile:true})
