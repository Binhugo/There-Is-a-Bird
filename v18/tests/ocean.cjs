const run=require('./fixture.cjs')
run(async({open,ev,p,assert,shot})=>{
 p.setDefaultTimeout(30000)
 await open()
 await p.click('#worldLink')
 await p.waitForFunction(()=>typeof arch==='object'&&arch?.inited&&last>0)
 console.log('Storage',await ev(()=>TideStore.backend()))
 const setup=async()=>await ev(()=>{
  window.travelTick=(until=()=>!zone&&!order&&!mound&&phase==='idle',maxSteps=35000)=>{
   for(let i=0;i<maxSteps;i++){time+=.06;flight(.06);evolve(.06);if(until())return i}
   throw Error('Timed out '+JSON.stringify([phase,order,zone?.cells.length,mound?.t]))
  }
  window.tapAt=(x,z)=>{
   const v=V(x,max(0,H(x,z)),z).project(cam)
   command({clientX:(1+v.x)*innerWidth/2,clientY:(1-v.y)*innerHeight/2});return travelTick()
  }
  timeLock=1;seasonLock=0
 })
 const pixels=([x,z])=>ev(([x,z])=>{const a=V(x,0,z).project(cam);return [(1+a.x)*innerWidth/2,(1-a.y)*innerHeight/2]},[x,z])
 await setup()
 await p.mouse.click(...await pixels([.85,1]))
 let result=await ev(()=>{travelTick();return [arch.m.discovery,arch.m.drops,arch.m.wallet,arch.origin.marks,H(.85,1)]})
 console.log('First strike',result);assert.equal(result[0],1);assert(result[2][0]>18)
 await p.click('#plan')
 await p.click('#twig')
 await ev(()=>tapAt(.85,1))
 assert.equal(await ev(()=>arch.m.grove),1)
 const before=await ev(()=>arch.m.wallet)
 await p.click('#rock')
 await p.click('#expand')
 const rect=await p.locator('#atlasCanvas').boundingBox()
 await p.mouse.click(rect.x+rect.width*.5+91,rect.y+rect.height*.5)
 assert.equal(await p.locator('#openSector').textContent(),'开辟并前往')
 await p.click('#openSector')
 assert.deepEqual(await ev(()=>[...arch.center,arch.world.tiles.size]),[1,0,2])
 assert.deepEqual(await ev(()=>arch.m.wallet),[before[0]-14,before[1]-3])
 await ev(()=>{switchPlan(true);target.set(-5.6,0,0);camera(1);$('#note').style.opacity=0})
 await p.click('#auto')
 const area=[[-6.66,1.44],[-5.43,1.44],[-5.43,2.03],[-6.66,2.03]]
 await p.mouse.move(...await pixels(area[0]))
 await p.mouse.down()
 for(const pt of area.slice(1))await p.mouse.move(...await pixels(pt),{steps:5})
 await p.mouse.up()
 let status=await ev(()=>[!!zone,zone?.total])
 console.log('Cross-seam zone',status);assert(status[0])
 await ev(()=>{if(!paused)pause();return arch.save()})
 await p.reload();await p.waitForFunction(()=>typeof last==='number'&&last&&arch?.inited)
 await setup()
 assert(await ev(()=>!!zone&&auto&&paused))
 await p.click('#pause')
 const edge=await ev(()=>{
  let cells=zone.cells.slice()
  travelTick()
  const left=arch.sectors.get('0,0'),right=arch.sectors.get('1,0')
  return [cells.filter(([x,z])=>H(x,z)<=.025).length,
   Array.from({length:121},(_,i)=>left.h.getX(i*121+120)-right.h.getX(i*121)).every(v=>v===0),
   arch.m.drops,arch.m.wallet,arch.world.tile(0,0).dry,arch.origin.dry]
 })
 console.log('Finished zone',edge);assert.deepEqual(edge.slice(0,2),[0,true]);assert(edge[4]>0&&edge[5]>0)
 await ev(()=>{target.set(-5.8,0,.3);zoom=.8;pitch=.75;yaw=-.025;camera(1);$('#note').style.opacity=0})
 await shot('海域相连')
 await ev(()=>{
  switchPlan(true);camera(1);pickTool('rock',false)
  const [x,z]=arch.world.info(arch.origin).marks[0]
  for(let i=0;i<4&&H(x,z)<.77;i++)tapAt(x,z)
 })
 await p.click('#build')
 await p.click('[data-work="7"]')
 const place=await ev(()=>{
  const [x,z]=arch.world.info(arch.origin).marks[0]
  tapAt(x,z);return [arch.origin.lots.length,$('#note').textContent,arch.world.income()]
 })
 console.log('Harbor',place);assert.equal(place[0],1)
 await ev(()=>{for(let i=0;i<10;i++)arch.pulse(30)})
 await p.click('#build');await p.click('#manageWork')
 await ev(()=>{const [x,z]=arch.origin.lots[0];tapAt(x,z)})
 await p.click('#upgradeLot');await p.click('#turnLot')
 assert.deepEqual(await ev(()=>[arch.origin.lots[0][4],arch.world.levels[0]]),[2,2])
 await p.click('#closeManage')
 await ev(()=>{arch.m.breath=12;arch.refresh()})
 await p.click('#blessing')
 assert.equal(await ev(()=>arch.m.wind),3)
 // Random maps sometimes put a natural island under a fixed coordinate.
 // Test a refused landing, then spend exactly the three actual charges on deep water.
 const boosts=await ev(()=>{
  const initial=arch.m.drops
  tapAt(-2.7,-1.8)
  const retained=arch.m.wind
  let out=[]
  for(let z=-4.9;z<5&&arch.m.wind>0;z+=.68)for(let x=-4.9;x<5&&arch.m.wind>0;x+=.74){
   if(H(x,z)>-.185||arch.world.info(arch.origin).marks.some(([a,b])=>hypot(x-a,z-b)<.6))continue
   tapAt(x,z)
   out.push(arch.m.wind)
  }
  return [initial,arch.m.drops,retained,out]
 })
 console.log('Dragon boost',boosts)
 assert( boosts[1]===boosts[0]+3&&boosts[2]===3 )
 assert.deepEqual(boosts[3],[2,1,0])
 assert.equal(await ev(()=>arch.m.wind),0)
 await ev(()=>arch.save())
 const stored=await ev(()=>[arch.origin.lots,arch.m.drops,arch.m.grove,arch.m.orders,arch.m.wallet])
 await p.click('#book')
 const dl=p.waitForEvent('download');await p.getByText('导出世界',{exact:true}).click()
 const file=require('fs').readFileSync(await (await dl).path())
 assert.equal(JSON.parse(file).tiles.length,2)
 await p.reload();await p.waitForFunction(()=>typeof last==='number'&&last>0)
 assert.deepEqual(await ev(()=>[arch.origin.lots,arch.m.drops,arch.m.grove,arch.m.orders,arch.m.wallet]),stored)
 await ev(()=>{arch.setHome(0,0);return arch.save()})
 assert.equal(await ev(()=>plants.length),1)
 await p.click('#book')
 const fc=p.waitForEvent('filechooser')
 await p.getByText('导入世界',{exact:true}).click()
 p.once('dialog',d=>d.accept())
 const load=p.waitForEvent('load')
 await (await fc).setFiles({name:'world.json',mimeType:'application/json',buffer:file})
 await load;await p.waitForFunction(()=>typeof last==='number'&&last>0)
 assert.deepEqual(await ev(()=>[arch.origin.lots,arch.m.drops,arch.m.grove,arch.m.orders,arch.m.wallet]),stored)
 console.log('Endless save, cross-border fill, seals, upgrade, dragon and transfer OK')
})
