// Matched camera views of the same shoreline. Move wall time only.
const run=require('./fixture.cjs')
run(async({ev,open,p,shot,assert})=>{
 p.setDefaultTimeout(45000)
 for(const mode of ['story','free','endless']){
  await open(mode)
  await ev(()=>{
   paused=true
   window.wall=Date.now();Date.now=()=>wall
   timeLock=1;seasonLock=0
   window.plots=[[2,.4],[2.88,.23],[1.32,-.21],[1.97,-.61],[3.41,.97]]
   window.dot=(x,z)=>{if(endless){arch.startDrop(x,z,'sand');if(mound)arch.rise(.63)}
    else{build(x,z,'sand');evolve(.63)}}
   window.take=()=>{
    yaw=.05;zoom=3.22;pitch=.53;target.set(2.27,.64,.26);center.copy(target)
    skyTime();animateWorld();ShoreGrove.invalidate();animateNature();camera(1)
    clearTimeout(toast);$('#note').style.opacity=0;hideMarkers()
    renderer.render(scene,cam)
   }
   enterLens();$('#lensbar').hidden=true
   for(let j=0;j<6&&H(2,.4)<.046;j++)dot(2,.4)
   take()
  })
  await shot(mode+'-1-出礁')
  await ev(()=>{
   for(const [x,z] of plots)for(let i=0;i<6&&H(x,z)<.26;i++)dot(x,z)
   take()
  })
  await shot(mode+'-2-成洲')
  const fresh=await ev(()=>{
   for(const [x,z] of plots)if(validTree(x,z)){
    if(endless)arch.plant(x,z,'cherry')
    else plant(x,z,0,'cherry')
   }
   evolve(1.8);ui();take()
   return [plants.length,Ecology.view().filter(o=>o.forest>0).length]
  })
  assert(fresh[0]>=2&&fresh[1]===0,mode+': '+fresh)
  await shot(mode+'-3-初植')
  const ripe=await ev(()=>{
   wall+=8*3600000;time=13.6;take()
   return [Ecology.view().filter(o=>o.forest===1).length,wildRoot.getObjectByName('归雀').count]
  })
  assert(ripe[0]>=2&&ripe[1]>0,mode+': '+ripe)
  await shot(mode+'-4-归鸟')
  console.log(mode,{fresh,ripe})
 }
},1060,652)
