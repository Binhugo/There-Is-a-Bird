const run=require('./fixture.cjs')
run(async({open,p,ev,shot,assert})=>{
 p.setDefaultTimeout(35000)
 const go=async name=>{
  if(p.url()==='about:blank')await open(name)
  else{
   await ev(v=>goMap(v),name)
   await p.waitForFunction(v=>typeof mode!=='undefined'&&mode===v&&!document.querySelector('#boot')&&typeof last==='number'&&last>0,name)
  }
  assert(await p.locator('nav #wardrobe').isVisible())
 }
 const wear=async(j,i)=>{
  await p.click('#wardrobe')
  await p.waitForSelector('#modelOrbit canvas')
  assert.equal(await p.locator('#portSelect,.wharfTabs').count(),0)
  await p.click('[data-pet="'+j+'"]')
  await p.click('[data-fit="0,'+i+'"]')
  await p.click('#equip')
 }
 await go('story')
 await shot('主界面换装')
 await wear(1,1)
 const appearance=()=>ev(()=>[Wardrobe.current().friend,bird.dressed,travellingCourt.visible,helper.pivot.visible])
 assert.deepEqual(await appearance(),[1,43,true,false])
 for(const place of ['free','isle-1','isle-12','tide-7263','endless','harbor']){
  await go(place)
  assert.deepEqual(await appearance(),[1,43,true,false])
  await p.click('#wardrobe')
  await p.click('[data-fit="0,5"]')
  assert(await p.isDisabled('#equip'))
  await p.keyboard.press('Escape')
  assert.deepEqual(await appearance(),[1,43,true,false])
  console.log(place,'fit survives travel and preview')
 }
 await ev(async()=>{
  const g=arch.m.trade.guild
  g.seals=12;g.yard.level=3;g.yard.charts=127
  await arch.save()
 })
 await wear(4,5)
 for(const place of ['story','endless','free']){
  await go(place)
  assert.deepEqual(await appearance(),[4,215,true,false])
  if(place==='endless')assert.deepEqual(await ev(()=>[arch.m.trade.guild.seals,arch.m.trade.guild.yard.charts]),[0,0])
 }
 await wear(0,0)
 assert.deepEqual(await appearance(),[0,0,false,true])
 await go('story')
 assert.deepEqual(await appearance(),[0,0,false,true])
 console.log('Cross-mode dress, unlocks, original plumage, independent currencies and immediate companion OK')
},1366,768)
