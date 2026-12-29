const run=require('./fixture.cjs')
run(async({p,open,ev,shot,assert})=>{
 await open('endless')
 await p.click('#build')
 assert(await p.locator('#pickWonder').isDisabled())
 await p.keyboard.press('Escape')
 const progress=await ev(()=>{
  const w=arch.world,q=arch.origin,marks=w.info(q).marks
  for(let [x,z]of marks)for(let j=0;j<4&&H(x,z)<.758;j++){
   arch.startDrop(x,z,'sand');if(mound)arch.rise(.61)
  }
  for(let [x,z]of [[.95,1.1],[.56,.87],[1.24,.8]])arch.plant(x,z,'pine')
  for(let [x,z]of [[3.45,-2.4],[3.98,-2.52]])if(!arch.space(x,z,0))w.build(x,z,0,0)
  arch.syncBuildings();arch.refresh()
  switchPlan(true);target.set(-1,0,2.54);zoom=1.063;camera(1)
  const [x,z]=marks[2],v=V(x,H(x,z),z).project(cam)
  return [q.done,q.marks,q.trees.length,q.lots.length,arch.m.wallet,w.income(),arch.checkWonder(x,z),[(1+v.x)*innerWidth/2,(1-v.y)*innerHeight/2]]
 })
 console.log('First site',progress)
 assert(progress[0]);assert(!progress[6])
 await p.click('#questDetail')
 await p.click('#pickWonder')
 await p.mouse.click(...progress[7])
 const placed=await ev(()=>[arch.origin.wonder,arch.world.jewels.size,arch.world.income(),arch.landmarks.length])
 console.log('Placed',placed)
 assert.equal(placed[1],1);assert.equal(placed[3],1)
 assert.equal(placed[2][0],progress[5][0]+1)
 await ev(()=>{switchPlan(false);zoom=2.96;pitch=.423;yaw=.458;target.set(-1.45,.95,3.48);timeLock=2;camera(1);$('#note').style.opacity=0})
 await shot('日轮双羽',1360)
 await ev(()=>arch.save())
 await p.reload();await p.waitForFunction(()=>typeof arch==='object'&&arch?.inited&&last>0)
 assert.deepEqual(await ev(()=>arch.origin.wonder),placed[0])
 await ev(()=>arch.editWonder(arch.landmarks[0]))
 await p.click('#wonderPack')
 assert.deepEqual(await ev(()=>[arch.world.jewels.size,arch.landmarks.length]),[1,0])
 const wstats=await ev(()=>{
  const w=arch.world,m=w.m,q=arch.origin
  const old=m.wallet.slice()
  w.dedicate(q,...placedPoint())
  function placedPoint(){return [-1.45,3.48,.1]}
  if(old.toString()!==m.wallet.toString())throw Error('charged twice')
  for(let i=1;i<=560&&w.jewels.size<7;i++){
   w.give(90,30)
   if(w.unlock(i,0))throw Error('open')
   const t=w.tile(i,0),k=w.info(t).i
   if(!w.jewels.has(k)){
    t.done=true;m.completed++
    if(!w.dedicate(t,-2.44,1.1,0))throw Error('dedicate')
   }
   w.evict(new Set(['0,0','1,0']))
  }
  arch.refill();arch.refresh();timeLock=3;seasonLock=1;zoom=1.04;yaw=-.28;pitch=.598;target.set(0,0,0);camera(1);$('#note').style.opacity=0
  const stats=w=>[w.jewels.size,w.income(),w.dragonCost(),w.price(),w.power('rock'),w.timberYield(w.tile(0,0),'pine'),w.order().pay]
  const copy=new OR.Realm(0,homeFloor,JSON.parse(JSON.stringify(w.data())))
  return [stats(w),stats(copy),w.tiles.size]
 })
 console.log('All bonuses',wstats)
 assert.deepEqual(wstats[0],wstats[1]);assert.equal(wstats[0][0],7)
 await shot('天灯入云',590)
 await p.click('#book');await p.getByRole('button',{name:/七海长卷/}).click()
 assert.equal(await p.locator('.wonderTile.earned').count(),8)
 console.log('Seven landmarks, prestige, storage, reuse and award OK')
},1440,900)
