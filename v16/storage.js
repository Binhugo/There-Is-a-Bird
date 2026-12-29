// Local saves store only non-zero grid runs. Exported JSON remains readable.
function packGrid(grid){
 const bytes=new Uint8Array(len*4+8),dv=new DataView(bytes.buffer)
 let i=0,end=0
 while(i<len){
  if(grid[i]===0){i++;continue}
  const head=end,start=i;end+=4
  while(i<len&&grid[i]!==0){dv.setFloat32(end,grid[i++],true);end+=4}
  dv.setUint16(head,start,true);dv.setUint16(head+2,i-start,true)
 }
 let s=''
 for(let k=0;k<end;k+=8192)s+=String.fromCharCode(...bytes.subarray(k,Math.min(end,k+8192)))
 return btoa(s)
}
function unpackGrid(s){
 if(typeof s!=='string'||s.length>(len*4+8)*1.34)throw Error('grid size')
 const b=atob(s),bytes=Uint8Array.from(b,v=>v.charCodeAt(0)),dv=new DataView(bytes.buffer)
 let data=new Array(len).fill(0),i=0,previous=0
 while(i<bytes.length){
  const offset=dv.getUint16(i,true),count=dv.getUint16(i+2,true);i+=4
  if(offset<previous||count<1||offset+count>len||i+count*4>bytes.length)throw Error('grid bounds')
  for(let j=0;j<count;j++){data[offset+j]=dv.getFloat32(i,true);i+=4}
  previous=offset+count
 }
 return data
}
function storeMap(data){
 const copy={...data,grid:'runs1',fill:packGrid(data.fill)}
 if(data.journal?.start?.length===len)copy.journal={...data.journal,start:packGrid(data.journal.start)}
 delete copy.medals;delete copy.atlas
 localStorage.setItem(key,JSON.stringify(copy))
}
function loadMap(){
 try{
  const d=readLocal(key,null)
  if(d?.grid==='runs1'){
   d.fill=unpackGrid(d.fill)
   if(d.journal&&typeof d.journal.start==='string')d.journal.start=unpackGrid(d.journal.start)
  }
  return validate(d)
 }catch{return null}
}
function cleanMedals(obj){
 const records={}
 if(obj&&typeof obj==='object'){
  for(let [id,value]of Object.entries(obj)){
   if(!/^(isle-(?:[1-9]|1[0-2])|tide-[1-9][0-9]{0,7})$/.test(id))continue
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
