// One account archive. All transfers are explicit. Never save SDK files or device preferences to the archive.
const TapCloud=(()=>{
 const name='main_save',lastUpload='jingwei.16.tap.upload',prefix='jingwei.sea.16.'
 const mapID=/^(?:story|free|isle-(?:[1-9]|1[0-2])|tide-[1-9][0-9]{0,7})$/
 const available=()=>typeof globalThis.tap?.getCloudSaveManager==='function'&&
  typeof globalThis.tap?.getFileSystemManager==='function'&&!!globalThis.tap?.env?.USER_DATA_PATH
 const bad=()=>{throw Error('存档不完整或版本不匹配，未替换进度')}
 const valid=(n,limit)=>Number.isInteger(n)&&n>=0&&n<=limit
 let busy=false,preview=null,otherSea
 function validateSave(d){
  if(d?.format!=='bird.16.1'||!Number.isSafeInteger(d.at)||!d.maps||Array.isArray(d.maps)||typeof d.maps!=='object')bad()
  for(const [id,map] of Object.entries(d.maps)){
   if(!mapID.test(id)||map?.map!==id||map.grid!=='runs1'||!validate({...map,fill:unpackGrid(map.fill)},id))bad()
   if(map.journal?.start!=null)unpackGrid(map.journal.start)
  }
  const {wardrobe:w,dragon:g,feathers:f,atlas,medals}=d,p=w?.pick
  if(!valid(w?.marks,20)||typeof w.star!=='boolean'||!Array.isArray(w.bonds)||w.bonds.length!==5||!w.bonds.every(n=>valid(n,90))||
    p!=null&&(!valid(p.friend,4)||!Array.isArray(p.wear)||p.wear.length!==3||!p.wear.every(n=>valid(n,5)))||
    !valid(g?.claw,3)||!valid(g.wing,3)||!valid(f?.wishes,5)||!valid(f.relics,3)||!valid(f.prizes,127)||!valid(f.seas,7)||
    !atlas||typeof atlas!=='object'||!medals||typeof medals!=='object'||!Array.isArray(d.tides)||d.tides.some(id=>!/^tide-[1-9][0-9]{0,7}$/.test(id)))bad()
  d.medals=cleanMedals(medals)
  d.atlas=Object.fromEntries(Object.keys(discovered).map(k=>[k,atlas[k]===true]))
  if(d.sea!==null)d.sea=new OR.Realm(0,homeFloor,d.sea).data()
  if(!d.sea&&!Object.keys(d.maps).length)bad()
  return d
 }
 async function capture(){
  const maps={},read=(k,def)=>JSON.parse(localStorage.getItem(k))??def
  for(let i=0;i<localStorage.length;i++){
   const k=localStorage.key(i)
   if(k.startsWith(prefix)&&mapID.test(k.slice(prefix.length)))maps[k.slice(prefix.length)]=read(k)
  }
  if(!endless){
   const m=captureIsland()
   maps[mode]={...m,grid:'runs1',fill:packGrid(m.fill),journal:{...m.journal,start:packGrid(m.journal.start)}}
  }
  // Opening the inactive sea also establishes TideStore's revision check for a later replacement.
  const sea=endless?arch.world.data():await (otherSea??=TideStore.load())
  return validateSave({format:'bird.16.1',at:Date.now(),maps,sea:sea??null,medals:stamps,atlas:discovered,
   feathers:FeatherPath.exportRecord(),wardrobe:read('jingwei.16.wardrobe'),dragon:{wing:DragonDress.wing,claw:DragonDress.claw},
   seen:read('jingwei.16.prologue',false),tides:read('jingwei.16.tides',[])})
 }
 function summary(d){
  const stars=Object.entries(d.medals).reduce((n,[id,m])=>n+(id.startsWith('isle-')?m.stars:0),0)
  return '心愿 '+d.feathers.wishes+'/5 · 群岛 '+stars+' 星 · 无尽 '+(d.sea?.tiles.length||0)+' 域 · '+(d.sea?.meta.drops||0)+' 石'
 }
 // Keep each better record independently. The chosen source wins ties and supplies the equipped appearance.
 function merge(a,b){
  for(const [id,m] of Object.entries(b.maps)){
   const old=a.maps[id]
   if(!old||m.drops>old.drops||m.drops===old.drops&&m.age>old.age)a.maps[id]=m
  }
  for(const [id,m] of Object.entries(b.medals)){
   const old=a.medals[id]
   if(!old||m.stars>old.stars||m.stars===old.stars&&m.stones<old.stones)a.medals[id]=m
  }
  const x=a.sea,y=b.sea
  if(y&&(!x||y.tiles.length>x.tiles.length||y.tiles.length===x.tiles.length&&
   (y.meta.drops>x.meta.drops||y.meta.drops===x.meta.drops&&y.meta.elapsed>x.meta.elapsed)))a.sea=y
  for(const id of Object.keys(a.atlas))a.atlas[id]||=b.atlas[id]
  for(const k of ['wishes','relics','seas'])a.feathers[k]=max(a.feathers[k],b.feathers[k])
  a.feathers.prizes|=b.feathers.prizes
  a.wardrobe.marks=max(a.wardrobe.marks,b.wardrobe.marks)
  a.wardrobe.star||=b.wardrobe.star
  a.wardrobe.bonds=a.wardrobe.bonds.map((n,i)=>max(n,b.wardrobe.bonds[i]))
  a.tides=[...new Set([...a.tides,...b.tides])].slice(0,6)
  a.seen=a.seen===true||b.seen===true
  return a
 }
 async function apply(d,local){
  const entries=[[profileKey,d.medals],[natureKey,d.atlas],[featherPathKey,d.feathers],['jingwei.16.wardrobe',d.wardrobe],
   ['jingwei.16.yinglong',d.dragon],['jingwei.16.prologue',d.seen],['jingwei.16.tides',d.tides]]
  for(const [id,m] of Object.entries(d.maps))entries.push([prefix+id,m])
  const undo=[]
  try{
   for(const [k,v] of entries){
    const old=localStorage.getItem(k),s=JSON.stringify(v)
    if(old===s)continue
    localStorage.setItem(k,s);undo.push([k,old])
   }
   if(d.sea&&d.sea!==local.sea&&!await TideStore.replace(new OR.Realm(0,homeFloor,d.sea),false))throw Error()
  }catch{
   for(const [k,v] of undo.reverse())v==null?localStorage.removeItem(k):localStorage.setItem(k,v)
   throw Error('本机写入失败，请检查剩余空间并关闭其他游戏窗口')
  }
 }
 async function run(action){
  if(!available())throw Error('当前环境仅支持本机存档')
  if(trialHarbor)throw Error('请先离开双港试航，再同步正式进度')
  if(busy)throw Error('正在同步，请稍候')
  busy=true
  try{
   const tap=globalThis.tap,cloud=tap.getCloudSaveManager(),fs=tap.getFileSystemManager(),filePath=tap.env.USER_DATA_PATH+'/bird.json'
   const call=(api,key,params)=>new Promise((success,fail)=>api[key]({...params,success,fail}))
   const list=async()=>{
    const {saves}=await call(cloud,'getArchiveList')
    if(!Array.isArray(saves))bad()
    const matches=saves.filter(s=>s.name===name),s=matches[0]
    if(matches.length>1||s&&(!s.uuid||!s.fileId||!s.summary))bad()
    return s
   }
   const tag=s=>JSON.stringify([s?.uuid,s?.fileId,s?.modifiedTime])
   const verify=s=>{if(tag(s)!==preview)throw Error('云端记录有变化，请重新查看后确认')}
   if(action==='inspect')preview=null
   const slot=await list()
   if(action==='inspect'){
    const local=summary(await capture())
    preview=tag(slot)
    return {local,remote:slot?String(slot.summary):''}
   }
   verify(slot)
   if(action==='upload'&&Date.now()-Number(localStorage.getItem(lastUpload))<60000)return '距上次上传不足一分钟，请稍后再试'
   let remote
   if(slot){
    const file=await call(cloud,'getArchiveData',{archiveUUID:slot.uuid,archiveFileId:slot.fileId,targetFilePath:filePath})
    const {data}=await call(fs,'readFile',{filePath:file.filePath,encoding:'utf8'})
    try{remote=validateSave(JSON.parse(data))}catch{bad()}
   }
   if(action==='download'){
    if(!remote)throw Error('云端暂无存档，本机进度已保留')
    verify(await list())
    const local=await capture()
    await apply(merge(remote,local),local)
    preview=null
    return '已合并进度，正在重新进入游戏'
   }
   const local=await capture(),d=remote?merge(local,remote):local,data=JSON.stringify(d)
   if(new Blob([data]).size>10000000)throw Error('存档超过云端 10 MB 上限，请在山海册导出备份')
   await call(fs,'writeFile',{filePath,data,encoding:'utf8'})
   verify(await list())
   const archiveMetaData={name,summary:summary(d)+' · '+new Date(d.at).toLocaleString('zh-CN')}
   localStorage.setItem(lastUpload,String(Date.now()))
   await call(cloud,slot?'updateArchive':'createArchive',{...(slot?{archiveUUID:slot.uuid}:{}),archiveMetaData,archiveFilePath:filePath})
   preview=null
   return '已备份到 TapTap 云端'
  }catch(e){
   if(Number(e?.errCode??e?.code)===400001)return '上传间隔不足一分钟，请稍后再试'
   if(e instanceof Error&&/^[\u4e00-\u9fff]/.test(e.message))throw e
   throw Error('云存档暂时不可用，请检查网络后重试')
  }finally{busy=false}
 }
 return {available,inspect:()=>run('inspect'),upload:()=>run('upload'),download:()=>run('download')}
})()
