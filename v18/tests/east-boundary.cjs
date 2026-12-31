// A long, cross-fog stroke ends the first bay in mid-flight. Check remaining
// work, saved brush masks and the journal in a second session at each speed.
const run=require('./fixture.cjs'),plan=require('./east-solve.cjs')
const first=plan()[0]
run(async({p,ev,open,assert,shot,pageUrl})=>{
 p.setDefaultTimeout(60000)
 await open('story')
 const summary=await ev(first=>{
  for(const [x,z,m]of first.steps){build(x,z,m);evolve(.5);if(passage.pending)break}
  if(passage.pending!==1)throw Error('first bay not ready')
  switchPlan(true);target.set(0,0,6.43);center.copy(target);zoom=2.65;camera(2)
  continuous(true)
  function event(x,z){
   const v=V(x,0,z).project(cam)
   return {pointerId:355,button:0,clientX:innerWidth*(1+v.x)/2,clientY:innerHeight*(1-v.y)/2}
  }
  regionDown(event(-1,5.74))
  for(const pt of [[1,5.74],[1,7.6],[-1,7.6],[-1,5.74]])regionMove(event(...pt))
  regionUp(event(-1,5.74))
  if(!zone)throw Error('missing zone')
  speed();speed();drawZone()
  return [zone.step,drops,zone.cells.length,zone.cells.every(i=>!sectors[i]),rate]
 },first)
 console.log('before film',summary)
 assert(summary[2]>40&&summary[3]&&summary[4]===4)
 await shot('east-brush',90)
 await p.waitForFunction(()=>Prologue.active,null,{timeout:70000})
 const stop=await ev(()=>[phase,drops,!!mound,!!zone,passage.pending,Prologue.pending])
 assert.deepEqual(stop,['idle',summary[1]+3,false,true,1,0])
 await p.click('#skipPrologue')
 assert.deepEqual(await ev(()=>[passage.cleared,paused,zone.step,JSON.parse(localStorage.getItem(key)).zoneBay]),[1,true,0,0])
 await p.reload()
 await p.waitForFunction(()=>typeof last==='number'&&last>0)
 assert.deepEqual(await ev(()=>[paused,zone.step,zone.cells.every(i=>!sectors[i]),passage.cleared,passage.pending,Prologue.active]),[true,0,true,1,0,false])
 const out=await ev(()=>{
  pause()
  const before=drops
  for(let i=0;i<8000&&(zone||phase!=='idle'||mound);i++){
   if(i===80||i===180)speed()
   for(let pass=0;pass<rate;pass++){time+=.05;flight(.05);evolve(.05)}
  }
  const raw=fill.slice()
  replay();playing=false;rebuild(journal.steps.length)
  const diff=fill.reduce((m,v,i)=>Math.max(m,Math.abs(v-raw[i])),0)
  exitFilm()
  const q=[drops-before,!!zone,!!auto,passage.cleared,passage.pending,fill.some((v,i)=>v>0&&sectors[i]>0),diff,rate]
  save();return q
 })
 console.log('after film, reload, completion and replay',out)
 assert(out[0]>0&&out[6]<.00001&&out[7]===4)
 assert.deepEqual(out.slice(1,6),[false,false,1,0,false])
 await p.goto('about:blank');await open('',pageUrl)
 assert(await ev(()=>mode==='endless'))
 await p.click('#chart');await p.getByRole('button',{name:/继续主线/}).click()
 await p.waitForFunction(()=>typeof last==='number'&&last>0&&typeof passage!=='undefined'&&storySea&&passage.cleared===1)
 await p.click('#eastBook');await p.locator('.perches summary').click()
 await p.locator('.perches button').nth(1).click()
 assert(await ev(()=>passage.roost===1&&EastView.perch(V())))
 await p.reload();await p.waitForFunction(()=>typeof last==='number'&&last>0)
 assert(await ev(()=>passage.roost===1&&EastView.perch(V())))
 console.log('Return from endless, new perch, brush resumption and closed-bay spill protection OK')
},1100,698).catch(e=>{console.error(e);process.exitCode=1})
