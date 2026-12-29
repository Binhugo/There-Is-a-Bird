// Charter progress is part of the same transaction as the manifest and the ports.
// Terms are rebuilt on import from a small set of trusted rules, never from saved rewards.
const Guild=(()=>{
 const {min,max,floor}=Math
 const id=q=>OceanRules.key(q.x,q.z)
 const policies=[['均衡','沿用港埠原有产能'],['农桑','盐、锦、茶、瓷已有产线每潮各 +1'],['匠作','已有珠、漆各 +1，制匣上限 +1'],['通商','本岛出发的船载量 +1，外销每箱 +1 贝']]
 const ships=[['乌篷商船','均衡航速与载量',0,1],['飞燕快帆','载量 −1，航速 +42%',-1,1.42],['楼船货舫','载量 +3，航速 −25%',3,.75],['金翎宝船','载量 +4，航速 +20% · 采集航印',4,1.2]]
 const friends=[
  ['赤羽雀','林间旧友','栽下三棵树后随行，投石时额外获得潮贝',0],
  ['捣药兔','月宫来客','每潮捎回灵木',0],
  ['沧海鲲','逐浪信使','所有商船航速提升',1],
  ['青鸾','瑶池青使','各港特产每潮增产',5],
  ['九尾狐','青丘掌柜','每箱外销货物加价',12]
 ]
 const styles=[
  ['原羽','素羽','素胸','翎尾',0],
  ['丹霞','丹桂簪','朱砂结','落霞绶',0],
  ['碧潮','珊瑚枝','沧海珠','听澜带',2],
  ['霜月','弦月冠','白玉璧','霜羽扇',8],
  ['朝阳','扶桑金冠','日轮坠','凤舞金翎',20],
  ['星海','星河钗','流星佩','银河羽',0]
 ]
 const ranks=[[0,'渡口小舟'],[2,'云水行商'],[5,'三海使者'],[12,'百舸盟主'],[20,'金羽船主'],[36,'九州海伯']]
 const missions=['顺风送货','双港互市','千里珍玩','三岛联造']
 const seasons=['春茶会','夏夜灯市','秋日锦集','冬瓷宴']
 const direction=[0,1,2,3]
 const newBook=()=>({yard:Treasure.empty(),seals:0,completed:0,swift:0,crafted:0,festivals:0,streak:0,counts:[0,0,0,0],active:null,last:null,friend:0,bonds:[0,0,0,0,0],wear:[0,0,0]})
 const valid=(v,n=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=0&&v<=n
 const requireValid=v=>{if(!v)throw Error('海盟或同行记录无效')}
 const marks=s=>max(s.seals,s.outfits?.marks||0)
 // Keep earned appearances independent of trade currency and shipyard progress.
 const codes={p2:1,w2:2,p3:4,w3:8,p4:16,w4:32,w5:64}
 const unlockedByPlay=(s,key)=>!!(s.outfits?.prizes&codes[key])
 const unlock=(s,j)=>marks(s)>=friends[j][3]||unlockedByPlay(s,'p'+j)
 const dress=(s,k)=>unlockedByPlay(s,'w'+k)||(k===5?s.yard.charts===127||!!s.outfits?.star:marks(s)>=styles[k][4])
 function load(d,tiles,cycles){
  const s=newBook()
  if(d===undefined)return s
  requireValid(d&&typeof d==='object')
  s.yard=Treasure.read(d.yard)
  for(const k of ['seals','completed','swift','crafted','festivals','streak','friend']){
   requireValid(valid(d[k]));s[k]=d[k]
  }
  for(const [k,maxN]of [['counts',Number.MAX_SAFE_INTEGER],['bonds',90],['wear',styles.length-1]]){
   requireValid(Array.isArray(d[k])&&d[k].length===s[k].length&&d[k].every(n=>valid(n,maxN)));s[k]=d[k].slice()
  }
  if(d.outfits!==undefined){
   requireValid(valid(d.outfits?.marks,20)&&typeof d.outfits.star==='boolean')
   requireValid(valid(d.outfits.prizes??0,127))
   s.outfits={marks:d.outfits.marks,star:d.outfits.star,prizes:d.outfits.prizes??0}
  }
  requireValid(s.friend<friends.length&&unlock(s,s.friend)&&s.wear.every(k=>dress(s,k)))
  requireValid(s.swift<=s.completed&&s.streak<=s.swift&&s.completed===s.counts.reduce((a,b)=>a+b,0))
  if(d.last!=null){
   const {kind,fast,bonus}=d.last
   requireValid(valid(kind,3)&&typeof fast==='boolean'&&valid(bonus,5))
   s.last={kind,fast,bonus}
  }
  if(d.active!=null){
   const {kind,keys,start,progress}=d.active
   requireValid(valid(kind,3)&&valid(start,cycles)&&Array.isArray(keys)&&keys.length===(kind===3?3:2)&&new Set(keys).size===keys.length&&keys.every(k=>tiles.has(k)))
   requireValid(Array.isArray(progress)&&progress.length===[1,2,1,3][kind]&&progress.every(n=>valid(n,64)))
   s.active={kind,keys:keys.slice(),start,progress:progress.slice()}
  }
  return s
 }
 const tier=x=>1+Number(x>=10)+Number(x>=35)+Number(x>=90)
 const perk=(e,j)=>e.guild.friend===j&&(j||e.w.m.grove>=3)?tier(e.guild.bonds[j]):0
 const rank=s=>ranks.filter(r=>r[0]<=s.seals).length-1
 const weather=e=>direction[(floor(e.w.m.cycles/2)+e.w.m.seed)%4]
 const windNames=['东','南','西','北']
 function wind(e,a,b){
  const [x,z]=OceanRules.vec[weather(e)],d=x*(b.x-a.x)+z*(b.z-a.z)
  return d===0?0:d>0?1:-1
 }
 function changePolicy(e,q,n){
  const p=q.port
  if(!p||!e.town(q).pier||!valid(n,3)||p.policy===n||e.w.m.cycles<p.nextDecree)return false
  p.policy=n;p.nextDecree=e.w.m.cycles+1;e.changed(q,true);e.w.mark(q)
  e.log(e.w.name(q)+' · 岛策改为'+policies[n][0]);return true
 }
 // An exhibition is a renewable late-game sink. Its price bonus only applies
 // to outbound sales loaded while the exhibition runs.
 function festival(e,q){
  const p=q.port,i=[2,0,1,3][e.season],cost=[48,12]
  const targets=[[i,5],[6,2]],left=max(0,(p?.fairUntil||0)-e.w.m.cycles)
  const ready=!!(p&&!left&&p.rank>=1&&e.town(q).pier&&e.w.funds(cost)&&targets.every(([g,n])=>p.stock[g]>=n))
  return {name:seasons[e.season],cost,targets,left,ready}
 }
 function hold(e,q){
  const f=festival(e,q)
  if(!f.ready||!e.w.pay(f.cost))return false
  for(const [g,n]of f.targets)q.port.stock[g]-=n
  q.port.fairUntil=e.w.m.cycles+6;e.w.mark(q);e.guild.festivals++
  e.w.gain(80);e.log(e.w.name(q)+'举办'+f.name+' · 六潮内外销每箱多得 5 贝',true)
  return true
 }
 function terms(e,kind,keys){
  if(!valid(kind,3)||keys.length!==(kind===3?3:2)||new Set(keys).size!==keys.length||keys.some(k=>!e.get(k)))return null
  const [a,b,c]=keys,s=e.guild,u=e.special(e.get(a)),v=e.special(e.get(b))
  const stage=min(7,floor(s.completed/3)),n=2+stage
  const rows=[
   [[a,b,u,n]],
   [[a,b,u,n+1],[b,a,v,n+1]],
   [[a,b,6,2+floor(stage/2)]],
   [[a,b,4,2*n],[c,b,5,n],[b,a,6,n]]
  ][kind]
  const pay=[20,42,72,148][kind]+stage*[6,11,18,28][kind],wood=[5,9,13,26][kind]+2*stage
  const span=[4,6,7,12][kind]+stage
  return {kind,keys,rows,pay,wood,span,stage,seals:[1,2,3,5][kind]}
 }
 function current(e){
  const m=e.guild.active
  if(!m)return null
  const f=terms(e,m.kind,m.keys)
  return {...f,...m,remaining:(m.start+f.span-e.w.m.cycles)*30-e.w.m.rot}
 }
 function accept(e,kind,keys){
  if(e.guild.active)return false
  const f=terms(e,kind,keys)
  if(!f||keys.some(k=>!e.town(e.get(k)).pier)||f.rows.some(([a,b])=>SeaTrade.distance(e.get(a),e.get(b))>5))return false
  e.guild.active={kind,keys:keys.slice(),start:e.w.m.cycles,progress:f.rows.map(()=>0)}
  e.log('接下海契 · '+missions[kind]);return true
 }
 function bond(e,n){
  const s=e.guild,j=s.friend
  if(!j&&e.w.m.grove<3)return
  const old=tier(s.bonds[j])
  s.bonds[j]=min(90,s.bonds[j]+n)
  if(tier(s.bonds[j])>old)e.log(friends[j][0]+' · 羁绊升至 '+tier(s.bonds[j])+' 阶',true)
 }
 function tide(e,n){
  if(!n)return
  const v=perk(e,1)
  if(v)e.w.give(0,n*v)
  bond(e,n*(1+min(3,e.w.levels[19])))
 }
 // Credit accepted freight only, including returning ships. Excess inventory
 // returned at a full destination never counts. Closing a route is not delivery.
 function landed(e,a,b,g,n){
  const s=e.guild,m=s.active
  if(!m||!n)return
  const f=terms(e,m.kind,m.keys)
  const i=f.rows.findIndex(([x,y,k])=>x===id(a)&&y===id(b)&&g===k)
  if(i<0||m.kind===3&&i===2&&m.progress.slice(0,2).some((p,j)=>p<f.rows[j][3]))return
  m.progress[i]=min(f.rows[i][3],m.progress[i]+n)
  if(f.rows.some((r,j)=>m.progress[j]<r[3]))return
  const fast=e.w.m.cycles<m.start+f.span
  s.streak=fast?s.streak+1:0
  const bonus=fast?min(5,s.streak):0,pay=f.pay+8*bonus
  s.completed++;s.counts[m.kind]++;s.swift+=Number(fast);s.seals+=f.seals
  s.active=null;s.last={kind:m.kind,fast,bonus}
  e.w.give(pay,f.wood);e.w.gain(21*f.seals);bond(e,3*f.seals)
  e.log('海契达成 · '+missions[m.kind]+'　+'+f.seals+' 羽印　+'+pay+' 贝　+'+f.wood+' 木',true)
 }
 function equip(e,j,wear){
  const s=e.guild
  if(!valid(j,4)||!unlock(s,j)||!Array.isArray(wear)||wear.length!==3||!wear.every(k=>valid(k,styles.length-1)&&dress(s,k)))return false
  s.friend=j;s.wear=wear.slice();return true
 }
 return {codes,marks,policies,ships,friends,styles,ranks,missions,newBook,load,changePolicy,festival,hold,terms,current,accept,landed,bond,tide,equip,perk,tier,rank,unlock,dress,weather,windNames,wind}
})()
