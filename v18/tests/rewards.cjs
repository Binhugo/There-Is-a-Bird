const run=require('./fixture.cjs')
run(async({p,open,ev,shot,assert})=>{
 await open('free')
 await p.click('#build')
 assert.equal(await p.locator('.drawing:disabled').count(),12)
 await p.locator('.drawing[onclick^="pickLot("]').first().click()
 assert.equal(await ev(()=>building),0)
 await p.keyboard.press('Escape')
 assert.equal(await ev(()=>building),null)
 // The six actual wins are tested in islands.cjs. Use an earned-star fixture here.
 const places=[[.72,1.9],[1.1,.83],[2.10,1.45],[3.18,1.7],[2.76,.42],[1.6,-.73],[3.56,-.67]]
 await ev(places=>{
  for(let i=1;i<=6;i++)stamps['isle-'+i]={stars:3,stones:8}
  setLocal(profileKey,stamps)
  for(let [x,z] of places){
   for(let j=0;j<4;j++){if(H(x,z)>.31&&j>=1)break;build(x,z,'sand');evolve(.5)}
  }
  timeLock=1;seasonLock=0;switchPlan(true);camera(1)
 },places)
 const drop=async (i,k)=>{
  await p.click('#build')
  if(k===6)await shot('七件营造')
  await p.locator('.drawing[onclick="pickLot('+(k===13?-1:k)+')"]').click()
  let [x,y]=await ev(([x,z])=>{
   const v=V(x,H(x,z),z).project(cam)
   return [(1+v.x)*innerWidth/2,(1-v.y)*innerHeight/2]
  },places[i])
  await p.mouse.click(x,y)
  let ok=await ev(()=>[building,$('#note').textContent])
  assert.equal(ok[0],null,ok[1])
 }
 for(let i=0;i<7;i++)await drop(i,i)
 assert.deepEqual(await ev(()=>[lots.length,models.length,starSum()]),[7,7,18])
 const before=await ev(()=>drops)
 await drop(2,13)
 assert.deepEqual(await ev(()=>[lots.length,models.length,drops]),[6,6,before])
 await p.click('#undo')
 assert.deepEqual(await ev(()=>[lots.length,models.length,drops]),[7,7,before])
 await p.reload();await p.waitForFunction(()=>typeof last==='number'&&last>0)
 assert.deepEqual(await ev(()=>[lots.length,models.length,drops]),[7,7,before])
 await ev(()=>{target.set(2.05,.66,.53);center.copy(target);pitch=.56;zoom=2.6;timeLock=1;seasonLock=0;camera(1);enterLens()})
 await shot('岛上营造',800)
 await ev(()=>timeLock=3);await shot('夜色营造',600)
 await ev(()=>{leaveLens();replay();playing=false;rebuild(journal.steps.length-4)})
 assert.deepEqual(await ev(()=>[lots.length,models.length,playLots.length]),[7,3,3])
 await p.click('#quit')
 assert.equal(await ev(()=>models.length),7)
 await p.click('#undo')
 assert.equal(await ev(()=>lots.length),6)
 await ev(()=>{for(let i=0;i<605;i++)addEvent(.72,1.9,.001,1.62);save()})
 assert.deepEqual(await ev(()=>[journal.steps.length,journal.startLots.length]),[600,6])
 await p.reload();await p.waitForFunction(()=>typeof last==='number'&&last>0)
 assert.deepEqual(await ev(()=>[journal.steps.length,journal.startLots.length,lots.length]),[600,6,6])
 console.log('seven buildings, placement, removal, undo, replay, rolling journal and reload OK')
})
