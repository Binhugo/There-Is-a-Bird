process.chdir(__dirname)
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
let p=await b.newPage({viewport:{width:1280,height:800}}),ev=f=>p.evaluate(f),errs=[]
p.on('pageerror',e=>{if(!errs.length)console.log(e.message);errs.push(e.message)})
p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,150))})
p.setDefaultTimeout(15000)
let url=require('url').pathToFileURL(require('path').resolve('../../有鸟焉-V1.6.html')).href
await p.goto(url+'#free');await p.waitForTimeout(500)
await p.click('#watch');await p.waitForTimeout(950);await p.screenshot({path:'../screens/应龙.jpg'})
await p.goto(url+'?story#story');await p.waitForTimeout(500)
async function area(){
 await p.click('#auto')
 await p.mouse.move(675,395);await p.mouse.down()
 for(let pt of [[775,390],[820,443],[749,452],[702,427]])await p.mouse.move(...pt,{steps:4})
 await p.mouse.up()
}
await area();await p.waitForTimeout(300);await p.screenshot({path:'../screens/圈选.jpg'})
console.log(await ev(()=>[zone?.total,phase,auto]))
console.log(await ev(()=>{
 const cells=zone.cells,spots=new Set()
 for(let i=0;i<10000&&zone;i++){
 time+=.07;flight(.07);evolve(.07)
 if(job?.zone){if(!cells.includes(index(job.x,job.z)))throw Error('outside');spots.add(index(job.x,job.z))}
 }
 if(auto||zone||cells.some(i=>height[i]<=.025)||spots.size<2)throw Error('not complete')
 return [drops,spots.size]
}))
 if(await ev(()=>Prologue.active||Prologue.pending))await p.click('#skipPrologue')
await area();await p.click('#auto');assert.equal(await ev(()=>!zone&&!auto),true)
assert.deepEqual(errs,[]);console.log('OK')
}finally{await b.close()}
})()
