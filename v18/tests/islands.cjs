const run=require('./fixture.cjs'),solve=require('./solve.cjs')
run(async({p,ev,shot,open,assert})=>{
 await open()
 await p.click('#chart')
 await shot('海图')
 for(let j=1;j<=12;j++){
  const name='isle-'+j,answer=solve({hash:'#'+name})
  assert(answer.pass)
  if(j!==1)await p.click('#chart')
  if(j===7){await p.click('#volume2');await shot('下卷异闻')}
  await p.click('#to'+(j-1))
  await p.waitForFunction(n=>typeof mode==='string'&&mode===n&&typeof last==='number'&&last>0,name)
  assert(!await ev(()=>result.main))
  if(j>=7)await ev(()=>toggleTrace())
  if(j>=7||j===3||j===4||j===5)await shot('开局'+j)
  const res=await ev(answer=>{
   switchPlan(true);camera(1)
   const tick=()=>{time+=.05;flight(.05);evolve(.05)}
   function flush(){
    for(let i=0;i<1200;i++){tick();if(!mound&&phase==='idle'&&!order)return}
    throw Error('not idle')
   }
   const input=(x,z)=>{
    const v=V(x,max(0,H(x,z)),z).project(cam)
    command({clientX:(1+v.x)*innerWidth/2,clientY:(1-v.y)*innerHeight/2})
    flush()
   }
   for(let [x,z,k]of answer.solution){
    if(result.main)break
    pickTool(k,false);input(x,z)
   }
   for(const [x,z,k]of answer.gardens){pickTool(k,true);input(x,z)}
   if(!result.main)return [result.message,drops,JSON.stringify(journal.steps)]
   if(autoAward)autoAward=false
   pickTool(chart.tree||'pine',true)
   for(let i=0;i<len&&plants.length<chart.grove;i++){
    const x=pos.getX(i),z=pos.getZ(i)
    if(height[i]<dryLine+.028||!validTree(x,z)||hypot(x,z)>5||base[i]>=0)continue
    if(chart.pins.some(([a,b])=>hypot(a-x,b-z)<.41))continue
    input(x,z)
   }
   return [result.stars,drops,plants.length,result.message]
  },answer)
  console.log(j,res)
  assert.equal(res[0],3)
  assert.deepEqual(await ev(()=>[FeatherPath.count(Wardrobe.current()),Wardrobe.current().seals,FeatherPath.exportRecord().wishes]),[[1,2,4,4,4,5,5,6,6,7,7,7][j-1],0,0])
  assert.equal(await ev(()=>freshPrize?.[2]),3*j)
  if(j===12){await ev(()=>islandReport(true));await shot('龙坛解锁');await ev(()=>panel.close())}
  if(j===6){await ev(()=>islandReport(true));await shot('星台解锁');await ev(()=>panel.close())}
  await ev(()=>{document.getElementById('note').style.opacity=0;material(false);switchPlan(false)})
  await shot('三星'+j)
  await p.reload()
  await p.waitForFunction(()=>typeof last==='number'&&last>0)
  assert.equal(await ev(()=>result.stars),3)
  await p.click('#undo')
  assert.equal(await ev(()=>result.stars),2)
  assert.equal(await ev(()=>stamps[mode].stars),3)
 }
 await p.click('#chart');await shot('星章')
 console.log('island suite passed')
})


