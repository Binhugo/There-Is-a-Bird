process.chdir(__dirname)
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1280,height:800}}),errors=[]
 p.on('pageerror',e=>{if(!errors.length)console.log(e.message);errors.push(e.message)})
 p.setDefaultTimeout(15000)
 const url=require('url').pathToFileURL(require('path').resolve('../../有鸟焉-V1.8.html')).href,ev=f=>p.evaluate(f)
 await p.goto(url+'#story')
 await p.click('#auto');await p.mouse.move(650,390);await p.mouse.down()
 for(let [x,y] of [[800,390],[790,470],[655,460]])await p.mouse.move(x,y,{steps:4})
 await p.mouse.up();await p.reload()
 assert(await ev(()=>paused&&zone&&auto))
 await p.click('#pause');await p.click('#speed');await p.click('#speed')
 console.log(await ev(()=>{
  for(let i=0;i<5000&&zone;i++){time+=.06;flight(.06);evolve(.06)}
  return [rate,journal.steps.length,drops]
 }))
 if(await ev(()=>Prologue.active||Prologue.pending))await p.click('#skipPrologue')
 await p.click('#book');await p.getByText('造岛回放',{exact:true}).click()
 await ev(()=>{playing=false;rebuild(25)});await p.waitForTimeout(350)
 await p.screenshot({path:'../screens/造岛回放.jpg'})
 console.log(await ev(()=>{rebuild(journal.steps.length);return fill.reduce((m,x,i)=>Math.max(m,Math.abs(x-restoreTerrain[i])),0)}))
 await p.click('#quit')
 await p.goto(url+'?undo#free')
 await p.mouse.click(692,440);await p.waitForFunction(()=>drops===1&&!mound)
 await p.click('#undo');assert(await ev(()=>drops===0&&fill.every(v=>!v)))
 await p.setViewportSize({width:390,height:844});await p.waitForTimeout(500)
 await p.screenshot({path:'../screens/竖屏.jpg'})
 assert.deepEqual(errors,[]);console.log('EXTRA OK')
 }finally{await b.close()}
})()
