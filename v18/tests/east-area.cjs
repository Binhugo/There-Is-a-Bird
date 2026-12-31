// Compare clickable dry-independent terrain at the actual sampling resolution.
// Old story: same headland and a 5.65 radius. Use the live 12 classic maps
// as each puzzle's reference so the permanent reefs are counted the same way.
const solve=require('./solve.cjs'),assert=require('node:assert/strict')
function area(){
 let n=0,old=0
 const cumulative=[0,0,0,0,0,0]
 for(let k=0;k<len;k++){
  const x=pos.getX(k),z=pos.getZ(k)
  if(hypot(x,z)<=5.65&&storyFloor(x,z)<0)old++
  if(!openAt(x,z,6)||!canBuild(k,6))continue
  n++
  if(storySea)for(let i=0;i<6;i++)if(openAt(x,z,i)&&canBuild(k,i))cumulative[i]++
 }
 return {n,old,cumulative,scale:chart&&scaleTable[chartId],width:L}
}
const story=solve.grid('story',area),free=solve.grid('free',area)
assert.equal(free.n,story.n);assert.equal(story.width,361)
const stages=story.cumulative.map(n=>+(n/story.old).toFixed(3))
console.log('Old cells',story.old,'current',story.n,stages)
for(let i=0;i<6;i++)assert(Math.abs(stages[i]-(1.5+.5*i))<.055)
const report=[]
for(let j=1;j<=12;j++){
 const a=solve.grid('classic-'+j,area),b=solve.grid('isle-'+j,area)
 const ratio=+(b.n/a.n).toFixed(3)
 report.push([j,b.scale,ratio,a.n,b.n])
 assert(Math.abs(ratio-b.scale)<.055,JSON.stringify(report.at(-1)))
}
console.table(report)
assert.equal(solve.grid('tide-77',area).width,181)
assert.equal(solve.grid('endless',area).width,181)
