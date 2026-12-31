// One common coordinate system. Independently encoded pages keep every run's
// address below 65536 on large seas. A short final page has its own bounds.
const gridPage=16384
function packRun(grid,from,to){
 const bytes=new Uint8Array((to-from)*4+8),dv=new DataView(bytes.buffer)
 let i=from,end=0
 while(i<to){
  if(grid[i]===0){i++;continue}
  const head=end,start=i;end+=4
  while(i<to&&grid[i]!==0){dv.setFloat32(end,grid[i++],true);end+=4}
  dv.setUint16(head,start-from,true);dv.setUint16(head+2,i-start,true)
 }
 let s=''
 for(let k=0;k<end;k+=8192)s+=String.fromCharCode(...bytes.subarray(k,Math.min(end,k+8192)))
 return btoa(s)
}
function packGrid(grid){
 const pages=[]
 for(let i=0;i<grid.length;i+=gridPage)pages.push(packRun(grid,i,Math.min(i+gridPage,grid.length)))
 return pages
}
function readRun(s,data,from,count){
 if(typeof s!=='string'||s.length>(count*4+8)*1.34)throw Error('grid size')
 const bytes=Uint8Array.from(atob(s),v=>v.charCodeAt(0)),dv=new DataView(bytes.buffer)
 let i=0,previous=0
 while(i<bytes.length){
  const offset=dv.getUint16(i,true),n=dv.getUint16(i+2,true);i+=4
  if(offset<previous||!n||offset+n>count||i+n*4>bytes.length)throw Error('grid bounds')
  for(let j=0;j<n;j++){
   const v=dv.getFloat32(i,true);i+=4
   if(!Number.isFinite(v)||v<0||v>=2.15)throw Error('grid value')
   data[from+offset+j]=v
  }
  previous=offset+n
 }
}
function unpackGrid(s,width=typeof s==='string'?181:L){
 const count=width*width,data=new Array(count).fill(0)
 if(typeof s==='string'&&width===181)readRun(s,data,0,count)
 else{
  if(!Array.isArray(s)||s.length!==Math.ceil(count/gridPage))throw Error('grid pages')
  for(let j=0;j<s.length;j++)readRun(s[j],data,j*gridPage,Math.min(gridPage,count-j*gridPage))
 }
 return data
}
function mapKey(id){return 'jingwei.sea.18.'+id}
function oldMapKey(id){return 'jingwei.sea.16.'+id.replace(/^classic-/,'isle-')}
function packedMap(data){
 const copy={...data,grid:'pages2',width:mapSpec(data.map).width,fill:packGrid(data.fill)}
 if(data.journal?.start?.length===data.fill.length)copy.journal={...data.journal,start:packGrid(data.journal.start)}
 delete copy.medals;delete copy.atlas;delete copy.feathers
 return copy
}
function storeMap(data){
 localStorage.setItem(key,JSON.stringify(packedMap(data)))
}
function legacyWishes(d){
 const a=d.fill
 const sample=(x,z)=>{
  const i=Math.round((z+6)*15)*181+Math.round((x+6)*15)
  const xx=Math.fround((i%181-90)/15),zz=Math.fround((Math.floor(i/181)-90)/15)
  return Math.fround((Math.hypot(xx,zz)>5.55?Math.fround(-.6):storyFloor(xx,zz))+Math.fround(a[i]))
 }
 const land=a.some((v,i)=>v>0&&sample((i%181-90)/15,(Math.floor(i/181)-90)/15)>.025)
 let lamps=0
 outer:for(let i=0;i<8;i++){
  for(let j=0;j<=10;j++){const t=i?i-j/10:0;if(sample(.85+t*.32,1-t*.41)<.018)break outer}
  lamps++
 }
 const earned=!land?0:d.plants.length<3?1:lamps<3?2:lamps<6?3:lamps<8?4:5
 const relics=Number(sample(-1.5,3.42)>.025)+Number(d.plants.filter(([x,z])=>Math.hypot(x-3.5,z-2.42)<.86).length>=2)+Number(sample(.24,-3.86)>.59)
 return {earned,relics:earned===5?relics:0}
}
function upgradeMap(raw,id,legacy=false){
 if(!raw||typeof raw!=='object')throw Error('missing map')
 const d={...raw},s=mapSpec(id)
 if(d.map&&d.map!==id&&!(legacy&&d.map===id.replace(/^classic-/,'isle-')))throw Error('map id')
 if(!d.map&&!['story','free'].includes(id))throw Error('map id')
 d.map=id
 if(d.journal)d.journal={...d.journal}
 if(d.grid==='pages2'||d.grid==='runs1'){
  const width=d.grid==='runs1'?181:s.width
  if(d.grid==='pages2'&&d.width!==width)throw Error('grid width')
  d.fill=unpackGrid(d.fill,width)
  if(d.journal?.start!=null)d.journal.start=unpackGrid(d.journal.start,width)
  delete d.grid
 }else if(d.grid)throw Error('grid version')
 if(!Array.isArray(d.fill))throw Error('grid missing')
 if(d.fill.length===181*181&&!d.width){
  if(/^isle-/.test(id))throw Error('classic')
  if(d.medals)d.medals=classicRecords(d.medals)
  if(id==='story'||id==='free'){
   if(id==='story'){
    const old=legacyWishes(d),f=d.feathers||readLocal(featherPathKey,null)
    const earned=Math.max(old.earned,Number.isInteger(f?.wishes)&&f.wishes<=5?f.wishes:0)
    d.voyage={cleared:earned+1,pending:0,heritage:earned,oldRelics:old.relics,legacy:true}
   }
   const pad=a=>{
    if(!Array.isArray(a)||a.length!==181**2)throw Error('bad legacy width')
    const b=new Array(s.width**2).fill(0),m=(s.width-181)/2
    for(let i=0;i<a.length;i++)b[(Math.floor(i/181)+m)*s.width+i%181+m]=a[i]
    return b
   }
   d.fill=pad(d.fill)
   if(d.journal?.start)d.journal.start=pad(d.journal.start)
   d.legacyBed=true
  }
 }
 if(d.width&&d.width!==s.width)throw Error('width mismatch')
 d.width=s.width
 return d
}
// Protect unreadable saves. A null tombstone is an explicit reset.
let islandReadError=null
function readMap(id){
 const modern=JSON.parse(localStorage.getItem(mapKey(id)))
 if(modern!==null)return upgradeMap(modern,id)
 if(/^isle-/.test(id)||readLocal(mapKey(id)+'.fresh',false))return null
 const prior=JSON.parse(localStorage.getItem(oldMapKey(id)))
 return prior!==null?upgradeMap(prior,id,true):null
}
function loadMap(){
 try{
  const raw=readMap(mode)
  if(!raw)return null
  const data=validate(raw)
  if(!data)throw Error('invalid map')
  return data
 }catch{
  islandReadError={raw:null}
  try{islandReadError.raw=localStorage.getItem(mapKey(mode))??localStorage.getItem(oldMapKey(mode))}catch{}
  return null
 }
}
function cleanMedals(obj){
 const records={}
 if(obj&&typeof obj==='object'){
  for(let [id,value]of Object.entries(obj)){
   if(!/^((?:classic|isle)-(?:[1-9]|1[0-2])|tide-[1-9][0-9]{0,7})$/.test(id))continue
   if(!Number.isInteger(value?.stars)||value.stars<1||value.stars>3||
      !Number.isSafeInteger(value.stones)||value.stones<0)continue
   records[id]={stars:value.stars,stones:value.stones}
  }
 }
 return records
}
function mergeCollection(data){
 FeatherPath.importRecord(data.feathers)
 for(const [id,n]of Object.entries(cleanMedals(data.medals||{[mode]:data.score}))){
  const old=stamps[id]
  if(!old||n.stars>old.stars||n.stars===old.stars&&n.stones<old.stones)stamps[id]=n
 }
 for(const id of Object.keys(discovered))if(data.atlas?.[id]===true)discovered[id]=true
 return setLocal(profileKey,stamps)&&setLocal(natureKey,discovered)
}
