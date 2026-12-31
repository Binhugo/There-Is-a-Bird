const run=require('./fixture.cjs'),solve=require('./solve.cjs'),assert=require('node:assert/strict')
assert.deepEqual(solve.inspect(7,()=>{height.fill(.2);return [judge().main,judge().crossed]}),[false,true])
assert.deepEqual(solve.inspect(8,()=>{height.fill(.081);const dry=judge().main;height.fill(.213);return [dry,judge().main]}),[false,true])
assert.deepEqual(solve.inspect(9,()=>{
 height.fill(.3)
 for(let a of chart.pins){plants.push(a);species.push('pine')}
 const before=judge();species[0]='cherry';species[1]='maple'
 return [before.main,before.buds.filter(Boolean).length,judge().main]
}),[false,1,true])
assert.deepEqual(solve.inspect(10,()=>{
 height.fill(.2)
 let k=index(...chart.refuges[0]);while(k<len){height[k]=-.3;k+=L}
 const success=judge().main;height[index(...chart.gems[0])]=-.27
 const miss=judge().main;height[index(...chart.refuges[0])]=-.05
 return [success,miss,judge().shallow]
}),[true,false,true])
assert.deepEqual(solve.inspect(11,()=>{
 height.fill(.24)
 const [u,v]=chart.refuges.map(p=>index(...p));height[u]=height[v]=-.13
 const good=judge().main
 for(let i=u;i<=v;i++)height[i]=-.13
 const joined=judge().main
 for(let i=u;i<len;i+=L)height[i]=-.13
 return [good,joined,judge().main]
}),[true,false,false])
assert.deepEqual(solve.inspect(12,()=>{
 height.fill(.3)
 chart.refuges.forEach(p=>{let k=index(...p);while(k<len){height[k]=-.12;k+=L}})
 const low=judge().main
 chart.pins.forEach(p=>height[index(...p)]=.67)
 const high=judge().main
 height[index(...chart.refuges[1])+L]=.41
 return [low,high,judge().main,judge().blocked]
}),[false,true,false,true])
console.log('Six negative objective cases OK')
run(async({p,ev,open})=>{
 await open('isle-8')
 await p.click('#surgeView')
 await p.waitForFunction(()=>sea.uniforms.surge.value<.002)
 await p.click('#surgeView')
 await p.waitForFunction(()=>sea.uniforms.surge.value>.16)
 await ev(()=>{switchPlan(true);camera(1)})
 await p.click('#auto')
 const v=await ev(()=>{const v=V(1.21,seaRise,1.18).project(cam);return [(1+v.x)*innerWidth/2,(1-v.y)*innerHeight/2]})
 await p.mouse.click(...v)
 const res=await ev(()=>{
  for(let i=0;i<1300&&(order||mound||auto||phase!=='idle');i++){time+=.06;flight(.06);evolve(.06)}
  return [drops,H(1.21,1.18),dryLine,auto,phase]
 })
 console.log('High tide fill',res)
 assert(res[0]>0&&res[1]>res[2]&&!res[3]&&res[4]==='idle')
})
