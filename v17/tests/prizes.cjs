const run=require('./fixture.cjs')
run(async({open,ev,p,shot,assert})=>{
 p.setDefaultTimeout(40000)
 await open('free')
 const state=()=>ev(()=>[FeatherPath.count(Wardrobe.current()),FeatherPath.exportRecord().wishes,Guild.marks(Wardrobe.current()),FeatherPath.exportRecord().seas])
 const reload=async()=>{
  await p.reload()
  await p.waitForFunction(()=>typeof last==='number'&&last>0)
 }
 const records=async stars=>{
  await ev(stars=>{
   const d={'tide-43':{stars:3,stones:3},'isle-13':{stars:3,stones:3}}
   stars.forEach((n,i)=>{d['isle-'+(i+1)]={stars:n,stones:5}})
   setLocal(profileKey,d)
  },stars)
  await reload()
 }
 await records([])
 assert.deepEqual(await state(),[0,0,0,0])
 await p.click('#wardrobe')
 await p.click('[data-pet="4"]')
 await p.click('[data-fit="0,5"]')
 assert.equal(await p.locator('[data-need]').count(),2)
 assert(await p.isDisabled('#equip'))
 await shot('试穿与解锁条件')
 await p.click('[data-need="w5"]')
 assert.equal(await p.locator('.giftLine:first-child [data-try]').getAttribute('data-try'),'w5')
 await p.click('#backFit')
 assert.equal(await p.locator('[data-need]').count(),2)
 await p.click('#resetFit')
 await p.click('#findSeals')
 assert.equal(await p.locator('.giftLine').count(),7)
 assert.equal(await p.locator('.giftWay').count(),21)
 await p.click('[data-try="p3"]')
 assert(await p.isDisabled('#equip'))
 await p.keyboard.press('Escape')
 await records([1])
 assert.deepEqual(await state(),[1,0,0,0])
 await records([3])
 assert.deepEqual(await state(),[1,0,0,0])
 await records([2,2,1,1,1,1])
 assert.deepEqual(await state(),[5,0,0,0])
 await p.click('#wardrobe');await p.click('#findSeals')
 await shot('伙伴羽饰解锁进度')
 for(const [width,height] of [[320,568],[375,812],[390,844],[568,320],[768,1024],[1024,768],[1366,768]]){
  await p.setViewportSize({width,height})
  const issues=await ev(()=>[panel,...panel.querySelectorAll('.giftLine,.giftWay,.giftBook,.giftHead,.giftGo,.giftLine button')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>[e.className,e.scrollWidth,e.clientWidth]))
  assert.deepEqual(issues,[],width+'px '+JSON.stringify(issues))
  if(width===390)await shot('解锁进度竖屏')
 }
 await p.click('[data-try="p4"]')
 assert.equal(await p.isDisabled('#equip'),false)
 await p.click('#equip')
 await records(Array(11).fill(1))
 assert.deepEqual(await state(),[6,0,0,0])
 await records(Array(12).fill(1))
 assert.deepEqual(await state(),[7,0,0,0])
 await p.click('#wardrobe')
 await p.click('[data-fit="0,5"]')
 await p.click('#equip')
 await ev(()=>goMap('endless'))
 await p.waitForFunction(()=>typeof arch==='object'&&arch?.inited&&typeof last==='number'&&last>0)
 await ev(async()=>{if(!paused)pause();await arch.save()})
 await reload()
 assert.deepEqual(await state(),[7,0,0,0])
 assert.deepEqual(await ev(()=>{
   const s=arch.world.exchange.guild
   return [s.friend,s.wear,s.seals,s.completed,s.yard.charts,s.yard.level,s.outfits.star]
 }),[4,[5,5,5],0,0,0,0,false])
 await ev(()=>{
  const copy=structuredClone(arch.m.trade.guild)
  for(const n of [-1,128,0.5,'127']){
   copy.outfits.prizes=n
   let failed=false
   try{Guild.load(copy,arch.world.tiles,arch.m.cycles)}catch{failed=true}
   if(!failed)throw Error('bad reward mask accepted')
  }
 })
 console.log('Rewards by unique wins, best stars, 12 one-star clears, wardrobe previews, small screens and independent seafaring progress OK')
},1366,890)
