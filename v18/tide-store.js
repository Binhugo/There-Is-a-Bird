// A chapter of the endless sea is one transaction: resources and terrain must agree.
// LocalStorage is used only when IndexedDB is unavailable (some local-file browsers).
const TideStore=(()=>{
 const name='jingwei.16.frontier'+(trialHarbor?'.harbor':''),fallback=name+'.compact'
 let db=null,revision=0,locked=false,suspended=false
 let chain=Promise.resolve(true)
 function open(){
  return new Promise((ok,fail)=>{
   const req=indexedDB.open(name,1)
   req.onupgradeneeded=()=>req.result.createObjectStore('sea')
   req.onsuccess=()=>ok(req.result)
   req.onerror=()=>fail(req.error)
   req.onblocked=()=>fail(Error('请先关闭其他无尽海域标签页'))
  })
 }
 async function load(){
  try{db=await open()}catch{db=null}
  if(!db){
   const d=readLocal(fallback,null)
   revision=d?.revision||0
   return d
  }
  db.onversionchange=()=>{db.close();locked=true}
  return new Promise((ok,fail)=>{
   const tx=db.transaction('sea','readonly'),req=tx.objectStore('sea').openCursor()
   let meta=null,tiles=[]
   req.onsuccess=()=>{
    const cursor=req.result
    if(cursor){
     if(cursor.key==='@'){meta=cursor.value.meta;revision=cursor.value.revision}
     else tiles.push(cursor.value)
     cursor.continue()
    }
   }
   tx.oncomplete=()=>{
    if(meta)ok({type:'jingwei.endless',meta,tiles})
    else if(tiles.length)fail(Error('航海日志不完整'))
    else ok(readLocal(fallback,null))
   }
   tx.onabort=()=>fail(tx.error)
  })
 }
 function write(meta,tiles,replace){
  if(locked)return Promise.reject(Error('存档已在其他窗口改变，请导出进度并刷新'))
  if(!db){
   const old=readLocal(fallback,null)
   if((old?.revision||0)!==revision){locked=true;throw Error('进度已在其他窗口改变')}
   localStorage.setItem(fallback,JSON.stringify({type:'jingwei.endless',meta,tiles,revision:revision+1}));revision++;return true
  }
  return new Promise((ok,fail)=>{
   const tx=db.transaction('sea','readwrite'),store=tx.objectStore('sea'),head=store.get('@')
   head.onsuccess=()=>{
    if((head.result?.revision||0)!==revision){locked=true;tx.abort();return}
    if(replace)store.clear()
    store.put({meta,revision:revision+1},'@')
    for(const t of tiles)store.put(t,OceanRules.key(t.x,t.z))
   }
   tx.oncomplete=()=>{revision++;ok(true)}
   tx.onabort=()=>fail(locked?Error('存档已在其他窗口改变'):tx.error||Error('保存失败'))
  })
 }
 function persist(world,replace=false,record=true){
  if(!world||suspended&&!replace)return chain
  // Cloud restore has already merged the account wardrobe, including the equipped outfit.
  if(record)Wardrobe.record(world.m.trade.guild)
  const full=!db||replace||revision===0
  const ids=[...(full?world.tiles.keys():world.dirty)]
  const meta=structuredClone(world.m),tiles=ids.map(id=>structuredClone(world.pack(id)))
  for(const id of ids)world.dirty.delete(id)
  chain=chain.then(async()=>{
   try{
    await write(meta,tiles,replace)
    const el=$('#vaultFlag');if(el)el.hidden=true
    return true
   }catch(err){
    for(const id of ids)world.dirty.add(id)
    const el=$('#vaultFlag')
    if(el){el.hidden=false;el.textContent=locked?'其他窗口已写入，请导出':'未能保存 · 点击导出'}
    notice(locked?'存档已在别处改变，请先导出当前进度':'本地空间不足或不可用，请导出进度')
    return false
   }
  })
  return chain
 }
 async function replace(world,record=true){
  suspended=true
  const ok=await persist(world,true,record)
  if(!ok)suspended=false
  return ok
 }
 return {load,persist,replace,finish:()=>chain,backend:()=>db?'IndexedDB':'本地紧凑存储',suspended:()=>suspended}
})()

