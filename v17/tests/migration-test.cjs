const run=require('./fixture.cjs'),url=require('node:url'),path=require('node:path')
run(async({p,assert,ev,open,pageUrl})=>{
 const importFile=async(json)=>{
  await p.click('#book')
  const fc=p.waitForEvent('filechooser')
  await p.getByText('导入进度',{exact:true}).click()
  const loaded=p.waitForEvent('load')
  p.once('dialog',d=>d.accept())
  await (await fc).setFiles({name:'old.json',mimeType:'application/json',buffer:Buffer.from(json)})
  await loaded;await p.waitForFunction(()=>typeof last==='number'&&last>0)
 }
 const legacy=process.env.THERE_IS_A_BIRD_LEGACY
 if(!legacy){console.log('Set THERE_IS_A_BIRD_LEGACY to the optional folder with V1.2 through V1.4 HTML for the historical browser checks');return}
 const versions=[2,3,4]
 for(let old of versions){
  const entry=url.pathToFileURL(path.resolve(legacy,'精卫填海-V1.'+old+'.html')).href
  await p.goto(entry+'#free')
  await p.waitForFunction(()=>typeof last==='number'&&last>0)
  const json=await ev(old=>{
   build(.85,1,'rock');evolve(.6)
   plant(.85,1,0,'maple')
   if(old>=3){
    stamps['isle-2']={stars:3,stones:11}
    stamps['isle-6']={stars:2,stones:19}
    discovered.fox=true
    building=1
    const x=.487,z=1.04
    if(validLot([x,z,1,.62])){
     lots.push([x,z,1,.62]);addEvent(x,z,-1,1,.62)
    }
   }
   return snapshot()
  },old)
  const previous=await ev(()=>[key,localStorage.getItem(key)])
  await p.goto(pageUrl+'#free');await p.waitForFunction(()=>typeof last==='number'&&last>0)
  await importFile(json)
  const result=await ev(()=>[drops,plants.length,journal.steps.length,journal.trees,lots.length,species[0],stamps['isle-6']?.stars,!!discovered.fox])
  console.log('V1.'+old,'to V1.7',result)
  assert.deepEqual(result.slice(0,4),[1,1,old>=3?3:2,0])
  if(old>=3)assert.deepEqual(result.slice(4),[1,'maple',2,true])
  const pair=await ev(()=>{let y=H(.85,1);build(.85,1,'rock');evolve(.6);undo();return [y,H(.85,1),plants.length]})
  assert(Math.abs(pair[0]-pair[1])<1e-6&&pair[2]===1)
  const freshKey=await ev(()=>key)
  assert.notEqual(freshKey,previous[0])
  await p.goto(entry+'#free');await p.waitForFunction(()=>typeof last==='number'&&last>0)
  const unchanged=await ev(([k,v])=>localStorage.getItem(k)===v,previous)
  console.log('Keys',previous[0],freshKey,'old record unchanged',unchanged)
  assert(unchanged)
 }
 console.log('Three previous formats, independent save keys, landscape, collection and undo OK')
})
