// A tree keeps its age. Understory belongs to the place where it grew.
// Only planting / moving / grafting changes local density. Between edits, a
// projection from one timestamp covers both live play and time away.
const Ecology=(()=>{
 const mature=12*60,canopy=90*60,fade=8*60,radius=1.8
 const {min,max,floor}=Math
 const date=()=>max(0,floor(Date.now()/1000))
 const whole=(v,n)=>Number.isSafeInteger(v)&&v>=0&&v<=n
 const stamp=n=>whole(n,8640000000000)
 const count=(v,n)=>Array.isArray(v)&&v.length===n
 const coord=(n,span)=>Number.isFinite(n)&&n>=-span&&n<span
 // One small array per tree: age in seconds, seconds of cover, growing flag.
 // Preserve the V1.6 [x, z, kind] schema used by trade, journals and trials.
 function valid(e,n,span=6){
  return !!e&&stamp(e.at)&&count(e.rows,n)&&e.rows.every(r=>count(r,3)&&
   whole(r[0],mature)&&whole(r[1],canopy)&&whole(r[2],1))&&
   Array.isArray(e.gone)&&e.gone.length<=180&&e.gone.every(g=>count(g,4)&&
    coord(g[0],span)&&coord(g[1],span)&&['pine','maple','cherry'].includes(g[2])&&whole(g[3],canopy))
 }
 function legacy(q,at){
  q.ecology={at,rows:q.trees.map(()=>[mature,0,0]),gone:[]}
 }
 function progress(cover,growing,seconds){
  return growing?min(canopy,cover+seconds):max(0,cover-Math.round(seconds*canopy/fade))
 }
 function settle(q,at){
  const e=q.ecology
  if(!e){legacy(q,at);return}
  const dt=at-e.at
  if(dt<=0)return
  for(const r of e.rows){
   r[0]=min(mature,r[0]+dt)
   r[1]=progress(r[1],r[2],dt)
  }
  for(const g of e.gone)g[3]=progress(g[3],0,dt)
  e.gone=e.gone.filter(g=>g[3]>0)
  e.at=at
 }
 // Query actual sectors, not the shifting window of currently drawn islands.
 // Include a matching pair or any three nearby trees, even across a seam.
 function *around(world,q){
  if(!world){yield q;return}
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   const a=world.tile(q.x+i,q.z+j)
   if(a)yield a
  }
 }
 function growing(q,t,neighbors){
  let n=0
  for(const a of neighbors){
   const x=t[0]+12*(q.x-a.x),z=t[1]+12*(q.z-a.z)
   if(q!==a&&(Math.abs(x)>6+radius||Math.abs(z)>6+radius))continue
   for(const v of a.trees){
    if(v===t||(v[0]-x)**2+(v[1]-z)**2>radius**2)continue
    if(v[2]===t[2]||++n===2)return 1
   }
  }
  return 0
 }
 function density(world,q){
  const neighbors=[...around(world,q)]
  q.trees.forEach((t,i)=>{q.ecology.rows[i][2]=growing(q,t,neighbors)})
 }
 const tick=w=>w.m.ecoTime=max(date(),w.m.ecoTime||0)
 function enter(w){
  const at=tick(w)
  for(const q of w.tiles.values()){
   if(!q.trees.length||q.ecology)continue
   legacy(q,at);density(w,q);w.mark(q)
  }
 }
 function edit(w,origin,dest,fn){
  const at=tick(w),affected=new Set([...around(w,origin),...around(w,dest)])
  for(const q of affected){
   if(q===origin||q===dest||q.trees.length)settle(q,at)
  }
  fn()
  for(const q of affected){
   if(q!==origin&&q!==dest&&!q.trees.length)continue
   density(w,q);w.mark(q)
  }
 }
 function add(q,t,age){
  const e=q.ecology
  // Reoccupying an old patch inherits only its remaining local cover.
  const j=e.gone.findIndex(g=>(g[0]-t[0])**2+(g[1]-t[1])**2<.28**2)
  const cover=j<0?0:e.gone.splice(j,1)[0][3]
  q.trees.push(t);e.rows.push([age,cover,0])
 }
 function plant(w,q,t){
  edit(w,q,q,()=>add(q,t,0))
 }
 function graft(w,q,i,kind){
  edit(w,q,q,()=>{
   q.trees[i][2]=kind
   q.ecology.rows[i][0]=0
  })
 }
 function move(w,q,i,dest,x,z){
  edit(w,q,dest,()=>{
   const [t]=q.trees.splice(i,1),e=q.ecology
   const [[age,cover]]=e.rows.splice(i,1)
   if(cover){
    e.gone.push([...t,cover])
    if(e.gone.length>180)e.gone.shift()
   }
   add(dest,[x,z,t[2]],age)
  })
 }
 // Story and sandbox have append/undo journals. Trials keep instant scoring
 // and their original lightweight trees.
 let island=null,latest=0
 function start(saved){
  if(chart)return
  island={x:0,z:0,trees:plants.map(([x,z],i)=>[x,z,species[i]])}
  latest=max(date(),saved?.ecology?.at||0)
  if(saved?.ecology)island.ecology=saved.ecology
  else{
   legacy(island,latest);density(null,island)
   // Persist the first visit even if a returning player makes no edits.
   if(saved&&plants.length){
    try{storeMap({...saved,ecology:island.ecology})}catch{/* Normal autosave reports storage failures. */}
   }
  }
 }
 function sync(){
  if(!island)return
  const q=island
  latest=max(latest,date())
  settle(q,latest)
  if(q.trees.length===plants.length)return
  if(q.trees.length>plants.length){
   q.trees.length=q.ecology.rows.length=plants.length
  }else{
   for(let i=q.trees.length;i<plants.length;i++)add(q,[...plants[i],species[i]],0)
  }
  density(null,q)
 }
 function shiftTree(i,x,z){
  skyLane.dirty=true
  sync()
  const e=island.ecology,[a,b,k]=island.trees[i],row=e.rows[i]
  if(row[1]){
   e.gone.push([a,b,k,row[1]])
   if(e.gone.length>180)e.gone.shift()
  }
  const j=e.gone.findIndex(g=>(g[0]-x)**2+(g[1]-z)**2<.28**2)
  row[1]=j<0?0:e.gone.splice(j,1)[0][3]
  plants[i]=[x,z];island.trees[i]=[x,z,k]
  density(null,island);trees[i].position.set(x,H(x,z)-.03,z)
 }
 function capture(){
  sync()
  return island?.ecology
 }
 function sample(q,i,at){
  const e=q.ecology,r=e?.rows[i]
  if(!r)return {age:1,forest:0}
  const dt=max(0,at-e.at)
  const a=min(1,(r[0]+dt)/mature),f=progress(r[1],r[2],dt)/canopy
  return {age:1-(1-a)**2,forest:Math.sqrt(f)}
 }
 function view(){
  if(chart||(!endless&&!island)||(endless&&!arch?.treeRefs))return []
  const at=endless?tick(arch.world):(latest=max(latest,date()))
  const ox=endless?arch.ox:0,oz=endless?arch.oz:0
  const list=plants.map(([x,z],i)=>{
   const ref=endless?arch.treeRefs[i]:null
   return {x,z,wx:x+ox,wz:z+oz,i,k:species[i],...sample(ref?.q||island,ref?.i??i,at)}
  })
  if(!endless)for(const [x,z,k,f]of island.ecology.gone){
   const cover=progress(f,0,max(0,at-island.ecology.at))
   if(cover)list.push({x,z,wx:x,wz:z,i:-1,k,age:0,forest:Math.sqrt(cover/canopy)})
  }
  if(endless)for(const {q,lx,lz}of arch.sectors.values()){
   const e=q.ecology
   if(!e)continue
   for(const [u,v,k,base] of e.gone){
    const cover=progress(base,0,max(0,at-e.at))
    if(!cover)continue
    const x=lx+u,z=lz+v
    list.push({x,z,wx:x+ox,wz:z+oz,k,i:-1,age:0,forest:Math.sqrt(cover/canopy)})
   }
  }
  return list
 }
 function status(w,q,i){
  const {age,forest}=sample(q,i,tick(w))
  const crown=age<.2?'新栽':age<1?'展叶中':q.trees[i][2]==='cherry'?'桃花满枝':'枝叶已茂'
  const floor=q.ecology?.rows[i]?.[2]?(forest<1?'林下渐茂':'百鸟来栖'):forest>0?'林影渐疏':'近植同种树木可成林'
  return crown+' · '+floor
 }
 return {valid,stamp,shiftTree,enter,plant,graft,move,start,seed:sync,capture,view,status}
})()
