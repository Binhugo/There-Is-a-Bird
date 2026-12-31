const run=require('./fixture.cjs')
run(async({p,open,ev,assert,shot})=>{
 await open('free')
 const stats=await ev(()=>{
  pause();timeLock=1;seasonLock=0
  const v=V(),b=V(),at=V()
  let span=0,near=8,nearHead=8,nearTail=8,contact=0,bad=0,minPos,between=0,maxD=0,wing=0,lo=10,hi=-10
  for(let k=0;k<180;k++){
   time=k*.128
   dragon.update();dragon.root.updateMatrixWorld()
   for(let i=0;i<dragon.joints.length;i++){
    const j=dragon.joints[i]
    if(i)between=max(between,j.position.distanceTo(dragon.joints[i-1].position))
    if(!i&&k)maxD=max(maxD,at.distanceTo(j.position))
    if(!i)at.copy(j.position)
    j.traverseVisible(o=>{
     if(!o.isMesh)return
     const pos=o.geometry.attributes.position
     for(let m=0;m<pos.count;m+=34){
      v.fromBufferAttribute(pos,m).applyMatrix4(o.matrixWorld)
      if(!Number.isFinite(v.x+v.y+v.z))bad++
      const dist=v.y-max(0,H(v.x,v.z))
      if(dist<0)contact++
      if(dist<near){near=dist;minPos=[i,k,v.x,v.y,v.z]}
      if(i===0)nearHead=min(nearHead,dist)
      if(i>55)nearTail=min(nearTail,dist)
     }
    })
   }
   bird.pose(time,1,time*9,0,1)
   if(k%3===0){const bounds=new T.Box3().setFromObject(bird.pivot,true),size=bounds.getSize(b)
   lo=min(lo,bounds.min.y);hi=max(hi,bounds.max.y)
   span=max(span,size.z);wing=max(wing,size.y)}
  }
  return {near,nearHead,nearTail,minPos,span,wing,contact,bad,between,maxD,excursion:hi-lo}
 })
 console.log('Motion samples',stats)
 assert.equal(stats.bad,0);assert(stats.span>2.5);assert(stats.excursion>2);assert.equal(stats.contact,0);assert(stats.between<.081);assert(stats.maxD<.42)
 await ev(()=>{time=1.16;dragon.update();$('#watch').click();camera(1);skyTime()})
 await shot('应龙巡海')
 await ev(()=>{time=4.48;dragon.update();zoom=3.58;yaw=1.043;pitch=.19;camera(1)})
 await shot('龙首')
},1500,920)
