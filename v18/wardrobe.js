// A collection belongs to the player. A guild still owns its trade, contracts,
// friendship levels and rewards. Only unlock thresholds cross world boundaries.
const Wardrobe=(()=>{
 const key='jingwei.16.wardrobe',land=Guild.newBook()
 let pick=null,marks=0,star=false,bonds=[0,0,0,0,0]
 const current=()=>endless?arch.world.exchange.guild:land
 const chosen=()=>!!pick
 const write=()=>setLocal(key,{pick,marks,star,bonds})
 function record(s){
  if(!s)return
  FeatherPath.rememberSea(s)
  const n=min(20,Guild.marks(s)),complete=s.yard.charts===127||!!s.outfits?.star
  if(n<=marks&&(!complete||star)&&bonds.every((v,i)=>v>=s.bonds[i]))return
  marks=max(marks,n);star=star||complete
  bonds=bonds.map((v,i)=>max(v,s.bonds[i]))
  write()
 }
 // Read just the old sea's header. Never create a new world, change the
 // IndexedDB revision or iterate through thousands of tiles to open a mirror.
 async function oldHeader(name){
  const fallback=()=>readLocal(name+'.compact',null)?.meta?.trade?.guild
  try{
   if(indexedDB.databases&&!(await indexedDB.databases()).some(d=>d.name===name))return fallback()
   return await new Promise(resolve=>{
    const req=indexedDB.open(name)
    req.onupgradeneeded=()=>req.transaction.abort()
    req.onblocked=req.onerror=()=>resolve(fallback())
    req.onsuccess=()=>{
     const db=req.result
     try{
      const head=db.transaction('sea','readonly').objectStore('sea').get('@')
      head.onsuccess=()=>resolve(head.result?.meta?.trade?.guild||fallback())
      head.onerror=()=>resolve(fallback())
     }catch{resolve(fallback())}finally{db.close()}
    }
   })
  }catch{return fallback()}
 }
 const validBonds=v=>Array.isArray(v)&&v.length===5&&v.every(n=>Number.isInteger(n)&&n>=0&&n<=90)
 function share(s){
  if(marks>s.seals||star&&s.yard.charts!==127)s.outfits={marks,star}
  FeatherPath.share(s)
  if(!endless)land.bonds=bonds.slice()
 }
 async function init(){
  const saved=readLocal(key,null)
  if(saved&&Number.isSafeInteger(saved.marks)&&saved.marks>=0&&saved.marks<=20&&validBonds(saved.bonds)){
   marks=saved.marks;star=saved.star===true;bonds=saved.bonds.slice()
  }else{
   const old=await Promise.all(['jingwei.16.frontier','jingwei.16.frontier.harbor'].map(oldHeader))
   for(const s of old){
    if(!s?.yard||!Number.isSafeInteger(s.seals)||s.seals<0||!validBonds(s.bonds))continue
    record({seals:s.seals,yard:s.yard,bonds:s.bonds})
   }
   write()
  }
  const s=current()
  star=star||FeatherPath.exportRecord().seas===7
  record(s);share(s);FeatherPath.init()
  const v=saved?.pick
  if(v&&Guild.equip({guild:s},v.friend,v.wear)){pick={friend:s.friend,wear:s.wear.slice()};write()}
  flightCompanion(time,0,0,true)
 }
 function apply(friend,wear){
  const s=current()
  if(!Guild.equip({guild:s},friend,wear))return false
  pick={friend,wear:wear.slice()}
  const saved=write()
  if(endless){arch.save();arch.refresh()}
  panel.close()
  flightCompanion(time,phase==='idle'?0:1,0,true)
  tone(818,.287,.035,1224)
  notice(saved?Guild.friends[friend][0]+'已随行 · 全模式共用新装':'已穿戴 · 本机存储不可用，暂时无法跨模式保存')
  return true
 }
 function prepare(){
  const s=current()
  record(s);share(s)
  return s
 }
 return {init,chosen,record,current,prepare,apply}
})()

function openWardrobe(code,previous){
 const s=Wardrobe.prepare()
 dialogView('换装与伙伴','精卫与应龙　·　所有模式共用','<div class="harbor dressingRoom">'+wardrobePage(s)+'</div>',true)
 FeatherPath.seen()
 wireWardrobe(s,FeatherPath.find(code),previous)
}
