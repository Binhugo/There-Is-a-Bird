// Optional integration check. The original game runs in a disposable browser
// profile, with a separate V1.4 database. No real player's saves are accessed.
const run=require('./fixture.cjs'),path=require('path'),{pathToFileURL}=require('url')
run(async({open,p,ev,assert,pageUrl})=>{
 const dir=process.env.THERE_IS_A_BIRD_LEGACY
 if(!dir){console.log('Optional historical HTML not supplied');return}
 const old=pathToFileURL(path.join(dir,'精卫填海-V1.4.html')).href
 await open('endless',old)
 const source=await ev(async()=>{
  if(!paused)pause()
  const w=arch.world
  w.pulse(120);w.unlock(1,0);arch.refill()
  for(const x of [2.4,5.9,8.33]){
   for(let i=0;i<4&&w.at(x,.58)<.12;i++){
    arch.startDrop(x,.58,'rock')
    if(mound)arch.rise(.8)
   }
  }
  w.build(2.4,.58,7,0);w.build(8.33,.58,7,0)
  w.tile(1,0).alias='旧时海岸'
  w.mark(w.tile(1,0))
  await arch.save()
  const coords=[[.7,.5],[2.4,.58],[5.8,.58],[6,.58],[8.33,.58],[4,4]]
  return {json:JSON.stringify(w.data()),amount:w.m.wallet,drops:w.m.drops,coords,values:coords.map(v=>w.at(...v))}
 })
 await open('endless',pageUrl)
 await p.click('#book')
 const choose=p.waitForEvent('filechooser');await p.getByText('导入世界',{exact:true}).click()
 const reload=p.waitForEvent('load')
 p.once('dialog',d=>d.accept())
 await (await choose).setFiles({name:'world.json',mimeType:'application/json',buffer:Buffer.from(source.json)})
 await reload
 await p.waitForFunction(()=>typeof last==='number'&&last>0&&arch?.inited)
 const restored=await ev(coords=>{
  if(!paused)pause()
  const w=arch.world,e=w.exchange
  return {values:coords.map(v=>w.at(...v)),amount:w.m.wallet,drops:w.m.drops,ports:e.ports().length,name:w.name(w.tile(1,0)),stock:w.tile(1,0).port.stock}
 },source.coords)
 assert.deepEqual(restored.values,source.values)
 assert.deepEqual(restored.amount,source.amount);assert.equal(restored.drops,source.drops)
 assert.deepEqual([restored.ports,restored.name,restored.stock],[2,'旧时海岸',[0,4,0,0,0,0,0]])
 const result=await ev(async()=>{
  const w=arch.world;w.pulse(30)
  const msg=w.exchange.commission(w.tile(0,0),w.tile(1,0),0,1,true)
  await arch.save();return msg
 })
 assert.equal(result,'')
 await open('endless',old)
 assert.deepEqual(await ev(()=>[version,arch.m.drops,arch.world.tile(1,0).alias,arch.m.trade||null]),[14,source.drops,'旧时海岸',null])
 console.log('V1.4 endless import keeps terrain, cargo grant, aliases and the separate original save intact')
})

