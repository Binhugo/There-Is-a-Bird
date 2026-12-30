const run=require('./fixture.cjs')
run(async({p,ev,open,pageUrl,assert})=>{
 const files=[]
 await p.context().setOffline(true)
 await p.route('**/*',async route=>{
  const u=route.request().url().split('#')[0]
  files.push(u)
  if(u===pageUrl)return route.continue()
  return route.abort()
 })
 await open()
 const t=await ev(()=>performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd)
 await p.click('#help');await p.click('#quality');await p.click('#motion');await p.click('#dismiss')
 await p.click('#speed');await p.click('#speed')
 const pt=await ev(()=>{
  const q=V(.85,0,1).project(cam)
  return [innerWidth*(1+q.x)/2,innerHeight*(1-q.y)/2]
 })
 await p.click('#auto');await p.mouse.click(...pt)
 await p.waitForFunction(()=>!mound&&drops>=1&&hasLand&&phase==='idle'&&!auto,null,{timeout:30000})
 await p.waitForSelector('#prologue[open][data-film="2"]')
 await p.keyboard.press('Escape')
 await p.waitForFunction(()=>!Prologue.active)
 const r=await ev(()=>[stage,prefs.low,prefs.calm,rate,!!saved,drops])
 console.log('Cold start (ms)',Math.round(t),'real-time first island',r)
 assert.deepEqual(r.slice(0,5),[1,true,true,4,false])
 assert(files.every(u=>u===pageUrl))
 const before=await ev(()=>localStorage.length)
 await p.reload()
 await p.waitForFunction(()=>typeof last==='number'&&last>0)
 assert(await ev(()=>hasLand&&prefs.calm&&prefs.low&&stage===1))
 assert(before>0)
 console.log('Standalone offline and saved preferences OK')
},1280,800)
