// Test the first visit on a fresh browser profile with both autoplay policies.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),url=require('node:url'),path=require('node:path')
;(async()=>{
 for(const policy of ['document-user-activation-required','no-user-gesture-required']){
  const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--autoplay-policy='+policy]})
  try{
   const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
   p.setDefaultTimeout(30000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.context().setOffline(true)
   await p.goto(url.pathToFileURL(path.resolve(__dirname,'../../有鸟焉-V1.6.html')).href+'#story')
   await p.waitForFunction(()=>typeof last==='number'&&last>0&&!document.querySelector('#boot'))
   const before=await p.evaluate(()=>[Score.status().enabled,sound.state])
   assert(before[0])
   if(policy==='document-user-activation-required')await p.tap('#sound')
   await p.waitForFunction(()=>sound.state==='running'&&Score.status().id===0&&Score.status().gain>.95)
   if(!await p.locator('#musicBox').isVisible())await p.tap('#sound')
   await p.tap('#musicToggle')
   await p.reload()
   await p.waitForFunction(()=>typeof last==='number'&&last>0)
   assert.deepEqual(await p.evaluate(()=>[Score.status().enabled,Score.status().id]),[false,-1])
   await p.tap('#sound');await p.tap('#musicToggle')
   await p.waitForFunction(()=>Score.status().id===0&&sound.state==='running')
   await p.tap('#closeMusic')
   await p.evaluate(()=>{timeLock=3;skyTime()})
   await p.waitForFunction(()=>Score.status().id===4&&Score.status().gain>.97)
   assert.deepEqual(errors,[])
   console.log(policy,'before touch',before,'music, mute, reload, reactivation and dusk OK')
  }finally{await b.close()}
 }
})()
