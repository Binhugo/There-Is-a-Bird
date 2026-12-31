// Tide and route tests operate on the whole sea, even when shore scenery is culled.
// A grid cell measures 1/15 unit on each side. Each target uses that same scale.
const Works=(()=>{
 const titles=['双礁初连','桃汀栖羽','断礁三灯','筑湾救雏','六灯迎龙','八灯归帆']
 const legends=['涨潮后双礁相通，石坪上仍有落脚处。','岸边有桃，岭上有松，林下可从此岸走到彼岸。',
  '穿过两道深槽，连起三盏海灯。','东堤挡住来浪，雏鸟沿林岸来到内湾。',
  '让两座高礁越过风浪，西口仍可泄水。','八灯照见归途，留一条能让帆船回家的水路。']
 const tides=[.115,.125,.18,.16,.245,.225]
 const measures=[9,16,21,18,23,24]
 const stops=['落脚石坪','桃林栖地','三灯长堤','雏鸟林湾','风潮高脊','归帆港']
 const feature=['合拢礁岸','栽植桃松','跨越深槽','堤外留水','风潮高地','群岛试航']
 const chapter=['女娃游海','化鸟为灵','衔石东行','沧海生洲','应龙出渊','山海无尽']
 // Three separate channels have to meet the open outer edge. A pinhole in
 // a causeway is not a shipping lane. Check full width with a circular stencil.
 const wakeWidth=[1,-1,L,-L,2,-2,2*L,-2*L,3,-3,3*L,-3*L,2+2*L,2-2*L,2*L-2,-2-2*L]
 const seen=new Uint8Array(len),queue=new Int32Array(len),prev=new Int32Array(len)
 function wet(i,levels){
  if(!(levels[i]<-.04)||!insideRim[i]||sectors[i]>passage.cleared)return false
  for(const d of wakeWidth)
   if(!(levels[i+d]<-.022)||sectors[i+d]>passage.cleared)return false
  return true
 }
 function channel(eye,levels=height,path=false){
  const start=index(...eye)
  if(!wet(start,levels))return null
  let head=0,n=1
  seen.fill(0);queue[0]=start;seen[start]=1;prev[start]=-1
  while(head<n){
   const i=queue[head++],x=pos.getX(i),z=pos.getZ(i)
   if(x*x+z*z>(spec.radius-.14)**2){
    if(!path)return true
    const steps=[]
    for(let p=i;p!==-1;p=prev[p])steps.push([pos.getX(p),pos.getZ(p)])
    return steps
   }
   for(let k=0;k<4;k++){
    const j=i+(k===0?-1:k===1?1:k===2?-L:L)
    if(seen[j]||!wet(j,levels))continue
    seen[j]=1;queue[n++]=j;prev[j]=i
   }
  }
  return null
 }
 function wide(i,h){
  return height[i]>h&&height[i-2]>h&&height[i+2]>h&&height[i-2*L]>h&&height[i+2*L]>h
 }
 function surveyRidge(start,sector,tide,broad=false,trail=false){
  const k=index(...start)
  seen.fill(0)
  if(height[k]<=tide||!fill[k]||broad&&!wide(k,tide))return 0
  let head=0,n=1,area=0
  queue[0]=k;seen[k]=1;if(trail)prev[k]=-1
  while(head<n){
   const i=queue[head++]
   if(sectors[i]===sector)area++
   for(let dir=0;dir<4;dir++){
    const j=i+(dir===0?-1:dir===1?1:dir===2?-L:L)
    if(seen[j]||height[j]<=tide||!fill[j]||sectors[j]>sector||!insideRim[j]||broad&&!wide(j,tide))continue
    seen[j]=1;queue[n++]=j;if(trail)prev[j]=i
   }
  }
  return area/225
 }
 // Trace the chick's actual dry route back to its grove, regardless of which
 // opening the player left in the breakwater. Film runs after inspection.
 function fledglingPath(){
  const from=docks[1],to=projectSites[3][2],steps=[]
  surveyRidge(to,3,tides[3],false,true)
  const start=index(...from)
  if(!seen[start])return []
  for(let i=start;i!==-1;i=prev[i])steps.push([pos.getX(i),pos.getZ(i)])
  return steps
 }
 function platform(point,width,tide){
  const [x,z]=point
  let lo=H(x,z),hi=lo,at=point
  for(let n=0;n<16;n++){
   const v=H(x+width*cos(n*PI/8),z+width*sin(n*PI/8))
   if(v<lo)at=[x+width*cos(n*PI/8),z+width*sin(n*PI/8)]
   lo=min(lo,v);hi=max(hi,v)
  }
  return {ok:lo>tide&&hi-lo<.52,lo,hi,at}
 }
 function interpolate(a,b,t){return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]}
 function course(j,outer=false){
  const s=projectSites[j]
  return [[s[0],s[2],s[1]],[s[2],s[0],s[1]],outer?[s[0],[7.6,-2.25],s[1],[6.3,-4.94],s[2]]:s,
   [s[3],s[0],s[1],s[2]], [lightChain[2],[2.15,-7.53],[-.64,-7.47],[-3.34,-7.38],s[0],s[3],s[1],s[2]],
   [lightChain[5],s[0],outer?[-4.05,8.68]:s[2],s[1]]][j]
 }
 // The later bays reunite earlier islands. The routes below are hints, not
 // segments the player has to follow: scoring only tests real connectivity.
 const docks=[[5.43,2.03],[.62,-4.09],[-5.9,-1.08],[1.15,6.43]]
 function branches(j,outer=false){
  const a=projectSites[0][1],b=projectSites[1][0],s=projectSites[j]
  if(j===2)return [[a,docks[0],s[0]]]
  if(j===3)return [[s[1],outer?[-1.41,-5.76]:[.57,-5.83],docks[1]]]
  if(j===4)return [[s[1],docks[2],s[2]]]
  if(j===5)return [[s[1],outer?[.12,8.82]:[-.76,6.94],docks[3],b,a]]
  return []
 }
 function trace(j,outer=false,points=null){
  const line=points||course(j,outer),path=[]
  for(let i=1;i<line.length;i++){
   const a=line[i-1],b=line[i],n=Math.ceil(hypot(a[0]-b[0],a[1]-b[1])/.13)
   for(let t=0;t<n;t++)path.push(interpolate(a,b,t/n))
  }
  return path.concat([line.at(-1)])
 }
 function lampCount(k,tide){
  if(!k)return 0
  surveyRidge(lightChain[0],min(5,passage.cleared),tide)
  let n=0
  for(const p of lightChain.slice(0,k)){if(!seen[index(...p)])break;n++}
  return n
 }
 function inspect(j=passage.cleared){
  if(j>=6)return {done:true,items:[],ratio:1,lamps:8,paths:[],at:lightChain[7]}
  const s=projectSites[j],tide=tides[j],items=[],paths=[]
  const pins=j===3?s.slice(0,4):j===0?s:j===4?s.slice(0,3):j===5?s.slice(0,2):s
  const origin=j===4||j===5?lightChain[0]:s[0]
  const area=surveyRidge(origin,j,tide),connected=p=>!!seen[index(...p)]
  const lamps=j<2?0:j===3?3:lightChain.slice(0,j===2?3:j===4?6:8).filter(connected).length
  const want=measures[j],list=j===4?lightChain.slice(0,6):j===5?lightChain:pins
  const count=list.filter(connected).length
  const line=trace(j),gap=line.find(p=>H(...p)<=tide)
  function need(label,n,total,at,tip,unit=''){
   const done=n>=total,amount=unit==='方'?floor(n*10)/10:n
   items.push({label,n,total,done,at,tip,detail:total===1&&!unit?(done?'已完成':'待完成'):min(amount,total)+' / '+total+unit})
  }
  const first=list.find(p=>!connected(p))
  need(['连通两礁与石坪','接通三处栖地','接通前三灯','连起护堤与林岸','六灯越过大潮','八灯陆路贯通'][j],count,list.length,
    first&&H(...first)<=tide?first:gap||first||s[0],
    '金色虚线仅供选路。所有标记都要在本湾高潮位以上，由陆地相连。蓝圈要留水。')
  // Point at a buildable, low edge of the connected island. Recommending
  // the centre of a finished ridge would lead to endless vertical piling.
  function foreshore(){
   if(!area||area>=want||count<list.length)return s[0]
   let pick=s[0],best=-Infinity
   for(const [x,z]of line){
    for(let d=0;d<8;d++){
     const a=d*PI/4
     for(let r=.24;r<2.7;r+=.18){
      const u=x+r*cos(a),v=z+r*sin(a),i=index(u,v)
      if(i<0||sectors[i]!==j||!canBuild(i,j)||!openAt(u,v,j))break
      if(seen[i])continue
      if(height[i]>tide||seaEyes.some(([x,z])=>hypot(x-u,z-v)<1.08))break
      const score=height[i]-.34*r-.14*hypot(x-s[0][0],z-s[0][1])
      if(score>best){best=score;pick=[u,v]}
      break
     }
    }
   }
   return pick
  }
  need('连片高地',area,want,foreshore(),'只计本湾内与首个标记相连，涨潮后依然露出的新岸。点「预览涨潮」检查低洼处。','方')
  const grove=(p,type,r)=>plants.filter(([x,z],i)=>hypot(x-p[0],z-p[1])<r&&connected([x,z])&&(!type||species[i]===type)).length
  const flat=(p,r)=>platform(p,r,tide)
  if(j===0){
   const pad=flat(s[2],.53)
   need('平整中央石坪',+pad.ok,1,pad.at,'把中央双环内的地面铺到潮线之上。若中心过高，用海沙补齐四周。')
  }
  if(j===1){
   need('垒高北侧栖台',+(H(...s[1])>=.48&&connected(s[1])),1,s[1],'在松纹标记处用玄石垒到金线，再沿坡脚补一条路。')
   need('沿岸种碧桃',grove(s[2],'cherry',1.56),5,s[2],'在粉圈内的连片高地种五株碧桃。再点一次树枝可换树种。','株')
   need('高地种青松',grove(s[1],'pine',1.44),4,s[1],'在青圈内种四株青松，树脚也要高于潮位。','株')
  }
  const peaks=(a,b,threshold)=>{
   const high=p=>H(...p)>=threshold&&connected(p)
   need('高礁越过金线',Number(high(a))+Number(high(b)),2,high(a)?b:a,'在标有金色高环的两处垒峰，用玄石能更快垫高。','处')
  }
  function pier(p){
   return lots.some(([x,z,k])=>k===0&&hypot(x-p[0],z-p[1])<1.26&&connected([x,z]))
  }
  if(j===2){
   peaks(s[0],s[2],.58)
   const points=[projectSites[0][1],docks[0]]
   need('旧岸接上灯路',points.filter(connected).length,2,points.find(p=>!connected(p))||docks[0],'回到最早的双礁，沿浅滩筑出一条与三灯相连的高路。')
   need('渡口引潮灯',+pier(docks[0]),1,docks[0],'在渡口的朱圈内安放一盏引潮灯。点「营造」可直接取用，灯脚须与堤岸相连。')
  }
  if(j===3){
   need('为雏鸟接岸',+connected(docks[1]),1,docks[1],'在雏鸟和林岸之间架起高于潮位的陆路，可以直接穿过北浅滩，也可以绕行。')
   let shelter=0,leak
   for(let k=0;k<10;k++){
    const z=-7.53-1.72*k/9
    let dry=false
    for(let x=1.63;x<2.76;x+=.0667)if(connected([x,z])){dry=true;break}
    if(dry)shelter++;else leak=[2.15,z]
   }
   need('东堤挡浪',shelter,10,leak||s[3],'在东面两处标记间筑一道护堤，挡住十段来浪。','段')
   need('林岸救雏',grove(s[2],null,1.6),6,s[2],'在西边的林圈内种六棵树，留一条通往高地的陆路。','株')
  }
  if(j===4){
   peaks(s[0],s[1],.63)
   need('迎风松障',grove(docks[2],'pine',1.43),7,docks[2],'在西侧内湾筑堤，种七株青松挡风。让林地接上六盏灯。','株')
   need('筑好迎风台',+flat(s[3],.45).ok,1,flat(s[3],.45).at,'在西北双环内筑起平缓石坪，大潮时仍要保持干燥。')
  }
  if(j===5){
   const harbors=[projectSites[0][1],projectSites[1][0],docks[3]]
   need('三岸归一',harbors.filter(connected).length,3,harbors.find(p=>!connected(p))||docks[3],'从第八灯折向东岸，接回桃汀和最早的双礁。可沿旧岛外沿借道。','处')
   need('引帆双灯',Number(pier(docks[3]))+Number(pier(s[1])),2,pier(docks[3])?s[1]:docks[3],'在渡口与第八灯旁的两个朱圈内各造一盏引潮灯。','盏')
   need('归帆港的石坪',+flat(s[1],.52).ok,1,flat(s[1],.52).at,'在第八灯四周铺平一块可停靠的高地。')
   need('港边松林',grove(s[0],'pine',1.64),6,s[0],'在第七灯的青圈内栽六棵青松，树脚高于潮线。','株')
  }
  if(j===4){
   surveyRidge(s[0],j,tide,true)
   const count=s.slice(0,3).filter(connected).length
   const thin=trace(4).find(([x,z])=>gulf(x,z)===4&&!wide(index(x,z),tide))
   need('宽堤抗浪',count,3,thin||s[0],'第四到第六灯之间每侧至少再宽两格，高潮时才扛得住风浪。开启潮位预览，用海沙加宽金点。','灯')
  }
  if(j>=3){
   for(let k=0;k<=j-3;k++){
    const eye=seaEyes[k],path=channel(eye,height,true)
    if(path)paths.push(path)
    need(['雏鸟湾口通海','西口泄水','归帆水道'][k],Number(!!path),1,eye,'从蓝色水眼留出一条通向海盘外围的水道。如有堵塞，到「营造」里疏浚。')
   }
  }
  const next=items.find(q=>!q.done),ratio=items.reduce((a,q)=>a+min(1,q.n/q.total),0)/items.length
  return {items,area,lamps,paths,done:!next,ratio,next,at:next?.at||s[0],tide}
 }
 return {inspect,channel,fledglingPath,trace,course,branches,docks,wide,platform,lampCount,titles,legends,tides,stops,measures,feature,chapter}
})()
