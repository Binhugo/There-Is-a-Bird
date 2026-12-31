// Reproducible construction routes, with no direct changes to terrain or counts.
// The in-browser suite repeats these drops using the real brush and journals.
const solve=require('./solve.cjs')
function plan({outer=false,plain=false}={}){
 const chapters=[]
 height.set(base)
 for(let bay=0;bay<6;bay++){
  passage.cleared=bay
  const steps=[],s=projectSites[bay],t=Works.tides[bay],trail=Works.trace(bay,outer)
  let seconds=0,blocked=0
  function drop(x,z,type='sand'){
   x=+x.toFixed(4);z=+z.toFixed(4)
   if(!openAt(x,z,bay)||H(x,z)>.88||!canBuild(index(x,z)))return false
   if(plain&&type==='sand')type='rock'
   const power=liftPower(type),r=oreTypes[type].r
   const saved=bay>=3?fill.slice():null
   raise(fill,x,z,power,r,bay)
   for(let k=0;k<len;k++)height[k]=base[k]+fill[k]
   if(bay>=3&&seaEyes.slice(0,bay-2).some(p=>!Works.channel(p))){
    blocked++
    fill.set(saved)
    for(let k=0;k<len;k++)height[k]=base[k]+fill[k]
    return false
   }
   steps.push([x,z,type])
   seconds+=(2.62+hypot(x+1.6,z-.2)*.16)/(plants.length>=3?1.27:1)
   drops++
   return true
  }
  function elevate(x,z,target,type){
   for(let k=0;k<22&&H(x,z)<=target;k++)if(!drop(x,z,type))break
  }
  function strip(line,h){
   for(const [x,z]of line)elevate(x,z,h+.03,'sand')
  }
  function shelf([x,z],r=.53){
   for(let n=0;n<3;n++){
    for(let k=0;k<18;k++){
     const a=k*PI/9
     elevate(x+r*cos(a),z+r*sin(a),max(t+.08,H(x,z)-.3),'sand')
    }
    if(Works.platform([x,z],r,t).ok)return
   }
  }
  if(bay===4){strip(Works.trace(2,outer),t+.06);strip(Works.trace(3),t+.06)}
  strip(trail,t+.07)
  for(const line of Works.branches(bay,outer))strip(Works.trace(bay,outer,line),t+.09)
  if(bay===4){
   for(const [x,z]of trail)if(gulf(x,z)===4)for(const [a,b]of [[-.16,0],[.16,0],[0,-.16],[0,.16]])elevate(x+a,z+b,t+.07)
  }
  function lamp([x,z]){
   elevate(x+.37,z,t+.2)
   lots.push([x+.37,z,0,0]);steps.push([x+.37,z,'lamp'])
  }
  if(bay===2)lamp(Works.docks[0])
  if(bay===5){lamp(Works.docks[3]);lamp(s[1])}
  if(bay===0)shelf(s[2])
  if(bay===1)elevate(...s[1],.52,'basalt')
  if(bay===2){for(const p of [s[0],s[2]])elevate(...p,.63,'basalt')}
  if(bay===4){for(const p of s.slice(0,2))elevate(...p,.7,'basalt');shelf(s[3],.45)}
  if(bay===5)shelf(s[1],.52)
  const points=[]
  // Widen selected shores on both sides. Avoid the three blue channel marks.
  for(let r=.4;r<5.7;r+=.37){
   for(let k=0;k<trail.length;k+=4){
    const [x,z]=trail[k],[a,b]=trail[min(k+1,trail.length-1)],angle=Math.atan2(b-z,a-x)+PI/2
    for(let d of [r,-r]){
     const u=x+cos(angle)*d,v=z+sin(angle)*d
     if(gulf(u,v)===bay&&openAt(u,v)&&!(bay>=3&&seaEyes.some(([e,f])=>hypot(e-u,f-v)<1.16)))points.push([u,v])
    }
   }
  }
  let j=0
  while(j<points.length&&Works.inspect().area<Works.measures[bay]+.2){
   for(let k=0;k<9&&j<points.length;k++,j++){
    const [x,z]=points[j];if(H(x,z)<t+.055)elevate(x,z,t+.05)
   }
  }
  if(bay===0)shelf(s[2])
  if(bay===4)shelf(s[3],.45)
  if(bay===5)shelf(s[1],.52)
  function forest([x,z],k,n){
   for(let j=0;j<70&&n;j++){
    const a=x+.16*sqrt(j)*cos(j*2.4),b=z+.16*sqrt(j)*sin(j*2.4)
    if(gulf(a,b)!==bay||!openAt(a,b)||hypot(x-a,z-b)<.28||plants.some(([x,z])=>hypot(a-x,b-z)<.33))continue
    elevate(a,b,t+.15)
    if(!(H(a,b)>t&&fill[index(a,b)]))continue
    plants.push([a,b]);species.push(k);steps.push([a,b,k]);seconds+=3.7;n--
   }
  }
  if(bay===1){forest(s[2],'cherry',5);forest(s[1],'pine',4)}
  if(bay===3)forest(s[2],'maple',6)
  if(bay===4)forest(Works.docks[2],'pine',7)
  if(bay===5)forest(s[0],'pine',6)
  const result=Works.inspect()
  chapters.push({steps,minutes:+(seconds/60).toFixed(1),bay,blocked,area:result.area.toFixed(1),pass:result.done,miss:result.items.filter(v=>!v.done).map(q=>[q.label,q.detail]),paths:result.paths.map(p=>p.length)})
  if(!result.done)break
 }
 return chapters
}
const run=(arg={})=>solve.east(plan,arg)
module.exports=run
if(require.main===module){
 for(const args of [{},{outer:true},{plain:true}]){
  const data=run(args)
  console.log(args,data.map(({steps,minutes,area,bay,pass,miss,paths,blocked})=>[bay,steps.length,minutes,area,pass,JSON.stringify(miss),paths.join('/'),blocked].join(' ')))
  if(!data.every(q=>q.pass)||data.length!==6)process.exitCode=1
 }
}
