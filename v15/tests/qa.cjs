process.chdir(__dirname)
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
let b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
let p=await b.newPage({viewport:{width:1366,height:768}}),ev=(f,a)=>p.evaluate(f,a),errors=[]
p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(15000)
let url=require('url').pathToFileURL(require('path').resolve('../../有鸟焉-V1.5.html')).href

await p.goto(url)
await p.waitForTimeout(450)
async function finish(){
 await ev(()=>{for(let i=0;i<1600;i++){time+=.05;flight(.05);evolve(.05);if(phase==='idle'&&!order&&!mound)return}throw Error('stuck')})
}
async function click(x,z){
 let xy=await ev(([x,z])=>{let p=V(x,max(0,H(x,z)),z).project(cam);return [(1+p.x)*innerWidth/2,(1-p.y)*innerHeight/2]},[x,z])
 await p.mouse.click(...xy);await finish()
}
await p.click('#auto');await click(.85,1)
assert.equal(await ev(()=>stage),1)
await click(.85,1)
await p.click('#twig')
for(let pt of [[.85,1],[1.14,1],[.6,1]])await click(...pt)
console.log(await ev(()=>[plants,drops,stage]))
assert.equal(await ev(()=>stage),2)
await p.click('#lens');await p.waitForTimeout(150);await p.click('#leaveLens')
assert.equal(await ev(()=>guide.visible),true)
for(let i=0;i<16&&await ev(()=>stage<5);i++){await p.click('#route button');await finish()}
await p.waitForFunction(()=>panel.open)
await p.getByText('返回山海',{exact:true}).click()
for(let pt of [[-1.5,3.42],[3.5,2.42]]){
 await p.click('#auto');await click(...pt)
}
await click(3.5,2.42);await p.click('#twig');await click(3.5,2.42);await click(3.2,2.42)
await p.click('#rock')
for(let i=0;i<6;i++)await click(.24,-3.86)
console.log(await ev(()=>[stage,unlocked,drops,plants.length]))
assert.deepEqual(await ev(()=>unlocked),[true,true,true])
await p.click('#book')
let down=p.waitForEvent('download');await p.getByText('导出进度',{exact:true}).click();let path=await (await down).path()
let file=p.waitForEvent('filechooser');await p.getByText('导入进度',{exact:true}).click()
p.once('dialog',d=>d.accept())
await (await file).setFiles({name:'save.json',mimeType:'application/json',buffer:require('fs').readFileSync(path)})
await p.waitForEvent('load')
assert.deepEqual(await ev(()=>unlocked),[true,true,true])
assert.deepEqual(errors,[]);console.log('QA OK')
}finally{await b.close()}
})()
