// Migrate real V1.5 port stock, shoreline, deferred route, decorations and goods at sea.
// Every browser context created by fixture.cjs is disposable.
const run=require('./fixture.cjs'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
run(async({open,p,ev,assert,pageUrl})=>{
 const file=path.resolve(__dirname,'../../有鸟焉-V1.5.html')
 const old=pathToFileURL(fs.existsSync(file)?file:path.resolve(__dirname,'../../v15/index.html')).href
 await open('harbor',old)
 const was=await ev(async()=>{
  if(!paused)pause()
  const w=arch.world,e=w.exchange,r=e.routes[0]
  r.paused=true
  e.amend(r,1,3,false,true,true)
  arch.origin.alias='海上故乡';w.mark(arch.origin)
  await arch.save()
  return {version,raw:JSON.stringify(w.data()),cargo:r.qty,progress:r.progress,stock:e.ports().map(q=>q.port.stock.slice()),price:r.price,
   heights:[w.at(2.32,.6),w.at(1.44,-.74),w.at(9.5,.96)],wallet:w.m.wallet}
 })
 assert.equal(was.version,15);assert.equal(was.stock[0].length,4);assert(was.cargo>0)
 await open('endless',pageUrl)
 await p.click('#book')
 const choose=p.waitForEvent('filechooser')
 await p.getByText('导入世界',{exact:true}).click()
 const nav=p.waitForEvent('load')
 p.once('dialog',d=>d.accept())
 await (await choose).setFiles({name:'harbors.json',mimeType:'application/json',buffer:Buffer.from(was.raw)})
 await nav;await p.waitForFunction(()=>typeof arch==='object'&&arch?.inited&&last)
 const now=await ev(async()=>{
  if(!paused)pause()
  const w=arch.world,e=w.exchange,r=e.routes[0]
  const out={version,cargo:r.qty,progress:r.progress,stock:e.ports().map(q=>q.port.stock.slice()),price:r.price,
   heights:[w.at(2.32,.6),w.at(1.44,-.74),w.at(9.5,.96)],wallet:[...w.m.wallet],alias:arch.origin.alias,plan:r.plan,ship:r.ship}
  r.paused=false;e.step(0,e.seconds(r));e.step(0,e.seconds(r));r.paused=true
  out.received=w.tile(1,0).port.stock.slice();out.home=w.tile(0,0).port.stock.slice()
  await arch.save()
  return out
 })
 assert.equal(now.version,18)
 for(const k of ['cargo','progress','price','heights','wallet'])assert.deepEqual(now[k],was[k],k)
 assert.deepEqual(now.stock,was.stock.map(a=>[...a,0,0,0]))
 assert.deepEqual(now.received.slice(0,2),[4,3]);assert.deepEqual(now.home.slice(0,2),[5,1])
 assert.equal(now.alias,'海上故乡');assert.equal(now.ship,0)
 assert.deepEqual(now.plan,{out:1,back:3,ship:0,store:false,backStore:true})
 await p.reload();await p.waitForFunction(()=>typeof arch==='object'&&arch?.inited&&last)
 assert.deepEqual(await ev(()=>{const r=arch.m.trade.routes[0];return [r.trips,r.out,r.back,!!r.plan,arch.m.trade.guild.seals]}),[1,1,3,false,0])
 await open('harbor',old)
 assert.deepEqual(await ev(()=>[version,arch.m.trade.routes[0].qty,arch.m.trade.routes[0].trips,arch.origin.port.stock.length]),[15,was.cargo,0,4])
 console.log('V1.5 world import · four stock columns extended, cargo, locked price, prior plan and original slot intact')
})
