// Infinite sea. One sector is 12 units wide. Coordinates in the simulation live on
// an integer lattice. The renderer uses a rebased, camera-local copy of this lattice.
const OceanRules=(()=>{
 const SIDE=12,RES=10,SPAN=SIDE*RES,W=SPAN+1,COUNT=W*W,SCALE=10000
 const key=(a,b)=>a+','+b,sector=x=>Math.floor((x+SIDE/2)/SIDE)
 const vec=[[1,0],[0,1],[-1,0],[0,-1]]
 const {floor,abs,min,max,round,exp,hypot,sin,cos,log2,imul}=Math
 const growKinds=['pine','maple','cherry']
 const climates=[
  ['发鸠山','起航之地','pine','#519686','新岸初成，沿着金色星芒寻找第一枚海印。'],
  ['桃花汀','花屿','cherry','#bd796a','碧桃在浅滩开花，连片的沙岸适合营造。'],
  ['苍松岬','山峡','pine','#347c72','松林夹着深沟，玄石可以在这里稳住地基。'],
  ['丹枫洲','丹霞','maple','#ca7344','绯红的石崖之下，矿脉绵延至远海。'],
  ['琉璃湾','珊瑚','cherry','#259ba7','珊瑚星罗棋布，海沙可以连起零散的礁石。'],
  ['鸣沙泽','沙洲','maple','#b49751','潮水退去，起伏的长沙脊藏在水面下。'],
  ['望雪屿','雪岭','pine','#5e84a0','海色极深，积雪下有旅人留下的灯火。']
 ]
 const sites=['金羽','青玉','星螺']
 const wonders=[
  ['日轮双羽','每潮多得 1 潮贝','朝阳照过发鸠山，第一双翅膀向东展开。',0xf29839],
  ['桃源花榭','每种一棵树多得 1 灵木','枝头一瓣桃花落在瓦上，来年便有一树新花。',0xffaca6],
  ['松风古钟','每份委托多得 4 潮贝','山口的松涛卷起回音，舟人依着钟声归航。',0xf2bd59],
  ['丹霞神炉','所有石材填筑量提高 12%','炉心的赤焰映红海面，岩石在火里结成新岸。',0xf86a23],
  ['鲛宫明珠','寻得一枚海印多得 5 潮贝','贝壳衔住的月光，照亮了珊瑚丛中的水路。',0x72fadc],
  ['鸣沙风轮','每次开海少用 1 灵木','风吹沙脊如流，铜叶转动，船帆次第张开。',0xefce6f],
  ['琼雪星塔','每次唤龙少用 2 龙息','长夜里，雪峰上的北辰为万里海疆指路。',0x89d9fa]
 ]
 const wonderCost=[32,9]
 const titles=[
  [0,'衔石客','每潮获得基础补给'],
  [65,'筑堤人','每潮额外获得 2 潮贝'],
  [180,'巡海使','每次开海少花 3 潮贝'],
  [390,'云帆主','每潮额外获得 1 灵木'],
  [720,'听龙者','每次唤龙少用 1 龙息'],
  [1200,'山海匠','精卫往返加速，之后每 500 声望获得航礼']
 ]
 const bridgeFare=d=>[3+Math.ceil(d*1.5),1+Math.ceil(d*.62)]
 function business(q){return q.links.length&&q.lots.some(b=>b[2]===7)&&q.lots.some(b=>b[2]>7)}
 function goodLink(t){
  if(!Array.isArray(t)||t.length!==4||!t.every(Number.isFinite)||!coord(t[0])||!coord(t[1]))return false
  const l=hypot(t[0]-t[2],t[1]-t[3])
  return l>=.7999&&l<=5.601
 }
 const works=[
  ['渔灯埠',8,2,'每潮额外收获潮贝','harbor'],
  ['木作坊',10,3,'每潮额外收获灵木','mill'],
  ['采石场',12,4,'提高每次投石的填筑量','quarry'],
  ['逐风驿',14,4,'缩短精卫往返的时间','post'],
  ['望星楼',18,5,'寻找海印能得到更多奖励','observatory'],
  ['唤龙坛',24,6,'减少唤龙所需的龙息','altar'],
  ['晒盐场',9,2,'引潮晒盐 · 海沙地增产','saltern'],
  ['织锦坊',12,4,'织造云锦 · 邻碧桃林增产','weave'],
  ['茶寮',10,3,'制新茶 · 邻青松林增产','teahouse'],
  ['青瓷窑',16,4,'烧制青瓷 · 玄石地增产','kiln'],
  ['货栈',13,5,'扩充本地四种货物的仓位','granary'],
  ['海市',17,5,'按市价出售剩余货物','bazaar'],
  ['船坞',22,7,'扩充船队、载重与航程','shipwright'],
  ['海边人家',12,4,'吸引居民 · 消费特产、帮助生产','homes'],
  ['采珠池',16,4,'每阶产海珠 · 海沙地增产','pearls'],
  ['漆园',14,4,'每阶产两箱生漆 · 近丹枫增产','lacquer'],
  ['螺钿坊',24,7,'海珠与生漆合制螺钿匣','inlay'],
  ['候风台',20,6,'出发船提速 · 显示季风帆','winds'],
  ['市舶司',28,7,'外销商船每箱多赚潮贝','customs'],
  ['百鸟苑',18,6,'与出行伙伴更快结缘','aviary']
 ]
 // A permanent income floor keeps expansion possible even after all local land has been filled.
 const orderPool=[
  ['一苇成洲','earth',5,'次有效投石'],['桃李成蹊','grove',3,'棵新树'],['海上人家','build',1,'件新景物或建筑'],
  ['寻访海印','find',1,'枚海印'],['开辟新航','sail',1,'片新海域'],['万木回春','grove',5,'棵新树'],
  ['叠石成山','earth',9,'次有效投石'],['应龙行雨','dragon',1,'次唤龙'],['巧匠集会','upgrade',1,'次工坊升级']
 ]
 function mix(x,z,s){
  let v=imul(x,0x1e35a7bd)^imul(z,0x9e3779b1)^(s|0)
  v=imul(v^v>>>16,0x7feb352d);v=imul(v^v>>>15,0x846ca68b)
  return (v^v>>>16)>>>0
 }
 function random(seed){let v=seed;return ()=>{v=(imul(v,1664525)+1013904223)>>>0;return v/4294967296}}
 function biome(x,z,seed){
  if(!x&&!z)return 0
  if(abs(x)+abs(z)===1)return x===1?1:z===1?4:x===-1?2:3
  return 1+mix(x,z,seed)%6
 }
 const limit=(a,b,c)=>max(b,min(a,c))
 const nice=v=>round(v*1000)/1000
 const fresh=(x,z)=>({x,z,delta:'',coat:'',trees:[],lots:[],links:[],wonder:null,lit:false,starred:false,alias:'',marks:0,dry:0,drops:0,done:false})
 function encode(a){
  let out=''
  for(let i=0;i<a.length;){
   if(!a[i]){i++;continue}
   const b=i;while(i<a.length&&a[i])i++
   out+=String.fromCharCode(b>>8,b&255,(i-b)>>8,(i-b)&255)
   for(let j=b;j<i;j++)out+=String.fromCharCode(a[j]>>8,a[j]&255)
  }
  return btoa(out)
 }
 function decode(s){
  if(typeof s!=='string'||s.length>69000)throw Error('海床记录无效')
  const a=new Uint16Array(COUNT),raw=atob(s)
  let pos=0,prev=0
  const read=()=>raw.charCodeAt(pos++)*256+raw.charCodeAt(pos++)
  while(pos<raw.length){
   if(pos+4>raw.length)throw Error('海床记录残缺')
   const k=read(),n=read()
   if(k<prev||n<1||k+n>COUNT||pos+n*2>raw.length)throw Error('海床越界')
   for(let j=k;j<k+n;j++){a[j]=read();if(a[j]>21500)throw Error('海床过高')}
   prev=k+n
  }
  return a
 }
 function schema(x,z,seed){
  const i=biome(x,z,seed),r=random(mix(x,z,seed+4321)),a=r()*6.28
  const marks=i===0?[[.85,1],[3.7,-2.54],[-1.45,3.48]]:[0,1,2].map(j=>{
   const t=a+j*2.094,d=2.39+r()*1.94
   return [nice(cos(t)*d),nice(sin(t)*d)]
  })
  const x0=i===0?-1.56:-3.85,z0=i===0?.22:-2.95
  for(const p of marks)if(i&&(hypot(p[0]-x0,p[1]-z0)<1.94||hypot(p[0]+2.66,p[1]+1.82)<1.29)){p[0]*=.52;p[1]*=.52}
  const islands=Array.from({length:i===4?9:5},(_,j)=>{
   let rx=nice(r()*8.6-4.3),rz=nice(r()*8.6-4.3)
   if(marks.some(([u,v])=>hypot(rx-u,rz-v)<.97))rx=rx>0?4.8:-4.8
   return [rx,rz,.55+r()*(i===4?.5:1.18),.34+r()*.43]
  })
  return {i,name:climates[i][0],marks,islands,x0,z0,a,west:x*SIDE,north:z*SIDE,current:(seed%1107)/86}
 }
 // Shelf height depends only on the world seed, never on unlock order.
 function seaFloor(info,x,z,home){
  const margin=6-max(abs(x),abs(z))
  // Continuous open water across every join, including four-way corners.
  // Smoothstep preserves the slope at the seam as well as its height.
  const gx=info.west+x,gz=info.north+z,phi=info.current
  const edge=-.38+.085*sin(.725*gx+.451*gz+phi)+.065*cos(.856*gz-.54*gx-phi)
  if(margin<=0)return edge
  const u=limit(margin/(1.335+.251*sin(.84*gx+.728*gz)),0,1)
  const blend=u*u*(3-2*u)
  if(info.i===0){
   const h=home(x,z)
   return edge+(h-edge)*blend
  }
  const {i,islands,a,x0,z0,marks}=info
  const X=x*cos(a)-z*sin(a),Z=x*sin(a)+z*cos(a)
  let h=-[0,.34,.52,.45,.41,.32,.55][i]+.082*sin(2.1*X+.63*Z)+.044*cos(2.4*Z-X)
  h+=.084*sin(X*.87+cos(Z*.92))
  if(i===5)h+=.11*sin(X*3.2+sin(Z))
  if(i===2||i===6)h-=.125*exp(-X*X)
  for(const [p,q,w,v] of islands){
   const d=((x-p)**2+(z-q)**2)/(w*w)
   if(d<5)h+=v*exp(-d*1.64)
  }
  h=limit(h,-.79,.34)
  for(let n=0;n<3;n++){
   const [px,pz]=marks[n],d=(x-px)**2+(z-pz)**2
   if(d<2){let t=exp(-d*3.8);h=h*(1-t)-(.18+n*.14)*t}
  }
  h=max(h,-.62+1.09*exp(-((x-x0)**2+(z-z0)**2)/1.34))
  // Unbuildable bedrock keeps the bird's landing clear after repeated area fills.
  const apron=(x+2.66)**2+(z+1.82)**2
  if(apron<1.54)h=max(h,-.47+.677*exp(-apron*.51))
  return edge+(h-edge)*blend
 }
 function newMeta(seed){
  return {version:1,seed,home:[0,0],wallet:[18,6],earned:0,rot:0,elapsed:0,cycles:0,breath:6,
   orders:0,task:0,progress:0,skips:0,drops:0,grove:0,build:0,upgrade:0,dragon:0,discovery:0,
   completed:0,harvests:0,wind:0,lastMaterial:'rock',lastTree:'pine',score:0,history:[]}
 }
 const gleams=[['原羽',0,0],['鎏金',1,0xffc555],['碧海',3,0x52fff1],['绛霞',7,0xff7868],['星河',12,0xc4a5ff]]
 const validInt=v=>Number.isSafeInteger(v)&&v>=0
 const safeName=v=>typeof v==='string'&&/^[\p{Letter}\p{Number}· -]{0,9}$/u.test(v)?v.trim():''
 const pair=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isSafeInteger)
 const coord=v=>Number.isFinite(v)&&v>=-6&&v<6
 function readState(data){
  const m=data?.meta
  if(data?.type!=='jingwei.endless'||m?.version!==1||!Array.isArray(data.tiles)||!data.tiles.length)throw Error('请选择无尽模式的存档')
  const clean=newMeta(m.seed)
  if(m.ecoTime!=null){
   if(!Ecology.stamp(m.ecoTime))throw Error('生境时刻无效')
   clean.ecoTime=m.ecoTime
  }
  for(const k of Object.keys(clean)){
   if(!['home','wallet','history','lastMaterial','lastTree'].includes(k)){
    if(!Number.isFinite(m[k])||m[k]<0||m[k]>Number.MAX_SAFE_INTEGER||(!['elapsed','rot'].includes(k)&&!validInt(m[k])))throw Error('航海记录无效')
    clean[k]=m[k]
   }
  }
  if(!pair(m.home)||!pair(m.wallet)||!m.wallet.every(validInt)||m.rot>=30||m.task>=orderPool.length)throw Error('资源记录无效')
  clean.home=m.home.slice();clean.wallet=m.wallet.slice()
  if(growKinds.includes(m.lastTree))clean.lastTree=m.lastTree
  if(['rock','sand','basalt'].includes(m.lastMaterial))clean.lastMaterial=m.lastMaterial
  if(Array.isArray(m.history))clean.history=m.history.filter(t=>typeof t==='string'&&t.length<=100).slice(0,16)
  if(Array.isArray(m.zone)&&m.zone.length>=3&&m.zone.length<=650&&m.zone.every(p=>Array.isArray(p)&&p.length===2&&p.every(v=>Number.isFinite(v)&&abs(v)<160)))clean.zone=m.zone
  clean.gleam=validInt(m.gleam)&&m.gleam<gleams.length?m.gleam:0
  const tiles=new Map()
  for(const q of data.tiles){
   if(!q||!pair([q.x,q.z])||typeof q.done!=='boolean'||!validInt(q.dry)||q.dry>COUNT||!validInt(q.marks)||q.marks>7||!validInt(q.drops)||
   !Array.isArray(q.trees)||q.trees.length>180||!q.trees.every(t=>Array.isArray(t)&&t.length===3&&coord(t[0])&&coord(t[1])&&growKinds.includes(t[2]))||
   !Array.isArray(q.lots)||q.lots.length>60||!q.lots.every(t=>Array.isArray(t)&&t.length===5&&coord(t[0])&&coord(t[1])&&validInt(t[2])&&t[2]<works.length+7&&Number.isFinite(t[3])&&validInt(t[4])&&t[4]>0&&t[4]<=3))throw Error('海域记录无效')
   const wonder=q.wonder??null,starred=q.starred===true
   if(wonder!==null&&(!q.done||!Array.isArray(wonder)||(wonder.length!==0&&(wonder.length!==3||!coord(wonder[0])||!coord(wonder[1])||!Number.isFinite(wonder[2])))))throw Error('奇观记录无效')
   const lit=q.lit===true
   if(lit&&!q.done)throw Error('灯路记录无效')
   const links=q.links??[]
   if(!Array.isArray(links)||links.length>16||!links.every(goodLink))throw Error('栈桥记录无效')
   const id=key(q.x,q.z)
   if(tiles.has(id))throw Error('海域重复')
   decode(q.delta)
   const coat=q.coat??''
   if(typeof coat!=='string'||(coat&&decode(coat).some(c=>c>3)))throw Error('岸线记录无效')
   tiles.set(id,{x:q.x,z:q.z,delta:q.delta,coat,port:Realm.market?.readPort(q.port),trees:q.trees,lots:q.lots,links,wonder,lit,starred,alias:safeName(q.alias),marks:q.marks,dry:q.dry,drops:q.drops,done:q.done})
   if(q.ecology!=null){
    if(!Ecology.valid(q.ecology,q.trees.length))throw Error('林地记录无效')
    tiles.get(id).ecology=q.ecology
    clean.ecoTime=max(clean.ecoTime||0,q.ecology.at)
   }
  }
  for(const q of tiles.values())for(const [,,b,d] of q.links){
   if(!tiles.has(key(q.x+sector(b),q.z+sector(d))))throw Error('栈桥另一端未开海')
  }
  if(!tiles.has('0,0')||!tiles.has(key(...m.home)))throw Error('找不到起点')
  // The lit network is a connected subset of the world. Recompute it on imports.
  const litCount=[...tiles.values()].filter(q=>q.lit).length
  if(litCount){
   const seen=new Set(),stack=[tiles.get('0,0')]
   while(stack.length){
    const q=stack.pop()
    if(!q?.lit||seen.has(q))continue
    seen.add(q)
    for(const [a,b]of vec)stack.push(tiles.get(key(q.x+a,q.z+b)))
   }
   if(seen.size!==litCount)throw Error('灯路未与发鸠山相连')
  }
  if(gleams[clean.gleam][1]>litCount)clean.gleam=0
  clean.shelf=m.shelf===1?1:0
  Realm.market?.load(clean,m,tiles)
  return {meta:clean,tiles}
 }

 class Realm{
  constructor(seed,home,source){
   this.homeFloor=home
   this.cache=new Map();this.dirty=new Set();this.messages=[];this.levels=Array(works.length).fill(0)
   if(source){
    const {meta,tiles}=readState(source)
    this.m=meta;this.tiles=tiles
   }else{
    this.m=newMeta(seed>>>0);this.m.shelf=1;this.tiles=new Map([['0,0',fresh(0,0)]])
    this.dirty.add('0,0')
   }
   if(this.m.shelf&&home?.continental)this.homeFloor=home.continental
   this.tally()
   Realm.market?.init(this)
  }
  tally(){
   this.levels.fill(0)
   this.markets=new Set();this.jewels=new Set();this.lit=0
   this.m.gleam??=0
   for(const q of this.tiles.values()){
    for(const b of q.lots)if(b[2]>=7)this.levels[b[2]-7]+=b[4]
    this.trade(q)
    if(q.lit)this.lit++
    if(q.wonder)this.jewels.add(biome(q.x,q.z,this.m.seed))
   }
  }
  lampPrice(q){
   const d=abs(q.x)+abs(q.z)
   return [48+min(d*7,64),12+min(d*2,16)]
  }
  lampIssue(q){
   if(!q||q.lit)return '这里已经点灯'
   if(!q.done)return '先完成本区三愿'
   if(!q.wonder&&!business(q))return '在此建奇观或开通商埠'
   if(q.x||q.z){
    if(!this.lit)return '先在发鸠山点亮第一盏灯'
    if(!vec.some(([a,b])=>this.tile(q.x+a,q.z+b)?.lit))return '先点亮东南西北任意一片邻海'
   }
   if(!this.funds(this.lampPrice(q)))return '资源不足，继续营造或等下次补给'
   return ''
  }
  ignite(q){
   if(this.lampIssue(q)||!this.pay(this.lampPrice(q)))return false
   q.lit=true;this.lit++;this.mark(q);this.gain(36)
   const color=gleams.findIndex(t=>t[1]===this.lit)
   if(this.lit===1)this.m.gleam=1
   this.log('万里灯路 · 第 '+this.lit+' 盏'+(color>0?'　解锁羽光 · '+gleams[color][0]:''))
   return true
  }
  dedicate(q,x,z,a){
   if(!q?.done||!coord(x)||!coord(z)||!Number.isFinite(a))return false
   if(!q.wonder){
    if(!this.pay(wonderCost))return false
    const i=this.info(q).i,unique=!this.jewels.has(i)
    this.jewels.add(i)
    this.m.build++;this.gain(unique?80:24);this.progress('build')
    this.log(unique?(this.jewels.size===7?'七海圆满 · 天灯入云，每潮额外获得 7 贝 3 木':'新奇观 · '+wonders[i][0]+'　'+wonders[i][1]):wonders[i][0]+' 已落成')
   }
   q.wonder=[x,z,a];this.mark(q);return true
  }
  trade(q){
   this.exchange?.changed(q)
   const id=key(q.x,q.z)
   if(business(q))this.markets.add(id)
   else this.markets.delete(id)
  }
  rank(){
   let i=0
   while(i+1<titles.length&&this.m.score>=titles[i+1][0])i++
   return i
  }
  gain(n){
   const before=this.rank(),m=this.m,limit=titles.at(-1)[0]
   const extra=floor(max(0,m.score-limit)/500)
   m.score+=n
   const after=this.rank()
   if(after>before){
    this.give(12+after*3,4+after)
    this.log('行旅晋阶 · '+titles[after][1]+'　'+titles[after][2])
   }
   if(floor(max(0,m.score-limit)/500)>extra){
    this.give(48,14);this.log('远航礼 · 潮贝 +48　灵木 +14')
   }
  }
  connect(x,z,u,v){
   const d=hypot(u-x,v-z),q=this.locate(x,z),b=this.locate(u,v)
   if(!q||!b||d<.8||d>5.6||q.links.length>=16)return false
   if(this.at(x,z)<.026||this.at(u,v)<.026)return false
   const row=[x-12*q.x,z-12*q.z,u-12*q.x,v-12*q.z]
   if(!goodLink(row))return false
   let channel=false
   for(let i=1;i<32;i++){
    const a=x+(u-x)*i/32,b=z+(v-z)*i/32
    if(!this.locate(a,b))return false
    if(this.at(a,b)<.01)channel=true
   }
   if(!channel||!this.pay(bridgeFare(d)))return false
   q.links.push(row);this.mark(q);this.trade(q)
   this.m.build++;this.gain(12);this.progress('build');this.check(q)
   return true
  }
  unbridge(q,i){
   if(!q?.links[i])return false
   const [a,b,x,z]=q.links[i]
   this.give(...bridgeFare(hypot(x-a,z-b)).map(v=>floor(v/2)))
   q.links.splice(i,1);this.trade(q);this.mark(q);return true
  }
  describe(x,z){return schema(x,z,this.m.seed)}
  tile(x,z){return this.tiles.get(key(x,z))}
  locate(x,z){return this.tile(sector(x),sector(z))}
  info(q){return this.cache.get(key(q.x,q.z))?.info||this.describe(q.x,q.z)}
  name(q){return q.alias||climates[biome(q.x,q.z,this.m.seed)][0]}
  mark(q){this.dirty.add(key(q.x,q.z))}
  view(q){
   const id=key(q.x,q.z)
   if(!this.cache.has(id)){
    const info=this.describe(q.x,q.z),floorGrid=new Float32Array(COUNT)
    for(let k=0;k<COUNT;k++)floorGrid[k]=seaFloor(info,(k%W)/RES-6,floor(k/W)/RES-6,this.homeFloor)
    this.cache.set(id,{q,info,base:floorGrid,values:decode(q.delta),coats:decode(q.coat||''),changed:false})
   }
   return this.cache.get(id)
  }
  pack(id){
   const v=this.cache.get(id)
   if(v?.changed){v.q.delta=encode(v.values);v.q.coat=encode(v.coats);v.changed=false}
   return this.tiles.get(id)
  }
  evict(keep){
   for(const id of this.cache.keys())if(!keep.has(id)){this.pack(id);this.cache.delete(id)}
  }
  data(){
   for(const id of this.cache.keys())this.pack(id)
   return {type:'jingwei.endless',meta:this.m,tiles:[...this.tiles.values()]}
  }
  owners(X,Z,fn){
   const a=floor((X+60)/SPAN),b=floor((Z+60)/SPAN),i=X-a*SPAN+60,j=Z-b*SPAN+60
   const apply=(x,z,k)=>{const q=this.tile(x,z);if(q)fn(this.view(q),k)}
   apply(a,b,j*W+i)
   if(!i)apply(a-1,b,j*W+SPAN)
   if(!j)apply(a,b-1,SPAN*W+i)
   if(!i&&!j)apply(a-1,b-1,COUNT-1)
  }
  point(X,Z){
   let h
   this.owners(X,Z,(v,k)=>{h=v.base[k]+v.values[k]/SCALE})
   return h??-.8
  }
  at(x,z){return this.point(round(x*RES),round(z*RES))}
  mirror(q){
   const dst=this.view(q)
   const copy=(i,j)=>{
    let v=0,paint=0
    this.owners(q.x*SPAN+i-60,q.z*SPAN+j-60,(p,k)=>{if(p.values[k]>v){v=p.values[k];paint=p.coats[k]}})
    if(v){dst.values[j*W+i]=v;dst.coats[j*W+i]=paint;dst.changed=true
     if(i<SPAN&&j<SPAN&&dst.base[j*W+i]+v/SCALE>.025)q.dry++}
   }
   for(let i=0;i<=SPAN;i++){copy(0,i);copy(SPAN,i);copy(i,0);copy(i,SPAN)}
  }
  log(s){
   this.messages.push(s);this.m.history.unshift(s)
   if(this.m.history.length>16)this.m.history.length=16
  }
  funds(cost){return this.m.wallet.every((n,i)=>n>=cost[i])}
  pay(cost){
   if(!this.funds(cost))return false
   this.m.wallet[0]-=cost[0];this.m.wallet[1]-=cost[1];return true
  }
  give(shells,wood){
   this.m.wallet[0]+=shells;this.m.wallet[1]+=wood;this.m.earned+=shells
  }
  price(){
   const p=floor(log2(this.tiles.size))
   return [14+min(38,p*3)-(this.rank()>=2?3:0),3+min(7,floor(p/2))-(this.jewels.has(5)?1:0)]
  }
  adjacent(x,z){return !this.tile(x,z)&&vec.some(([u,v])=>this.tile(x+u,z+v))}
  unlock(x,z){
   if(!pair([x,z])||!this.adjacent(x,z))return '只能从已有海域向外相邻开海'
   if(!this.pay(this.price()))return '资源不足，填海、植树或等下次潮汐补给'
   const q=fresh(x,z)
   this.tiles.set(key(x,z),q);this.mirror(q);this.mark(q)
   this.exchange?.expanded(q)
   this.gain(20);this.progress('sail')
   this.log('新海域 · '+this.info(q).name+'（'+x+'，'+z+'）')
   return ''
  }
  income(){
   const [pier,wood]=this.levels
   const ports=this.markets.size,tier=this.rank()
   return [2+round(3*Math.sqrt(pier))+ports*2+(tier>=1?2:0)+Number(this.jewels.has(0))+(this.jewels.size===7?7:0),1+round(2*Math.sqrt(wood))+ports+(tier>=3?1:0)+(this.jewels.size===7?3:0)]
  }
  pulse(dt){
   const m=this.m;m.elapsed+=dt;m.rot+=dt
   this.shipping=false
   if(m.rot<30){this.shipping=!!this.exchange?.step(0,dt);return false}
   const n=floor(m.rot/30),[a,b]=this.income()
   m.rot-=n*30;m.cycles+=n;this.give(n*a,n*b)
   if(this.tile(...m.home)?.lit)m.breath=min(12,m.breath+n)
   this.exchange?.step(n,dt)
   return true
  }
  order(){
   const m=this.m,[name,stat,num,unit]=orderPool[m.task]
   const wave=min(4,floor(m.orders/9))
   const goal=num+(num>3?wave:0)
   return {name,stat,unit,goal,pay:[6+(this.jewels.has(2)?4:0)+min(12,floor(m.orders/3)),2+min(3,wave)],now:m.progress}
  }
  skip(){
   this.m.progress=0;this.m.task=(this.m.task+1)%orderPool.length;this.m.skips++
  }
  progress(action){
   const m=this.m,o=this.order()
   if(o.stat!==action)return
   m.progress++
   if(m.progress>=o.goal){
    this.give(...o.pay);m.orders++;this.gain(14)
    this.log('委托完成 · '+o.name+'　潮贝 +'+o.pay[0]+'　灵木 +'+o.pay[1])
    m.progress=0;m.task=(m.task+1)%orderPool.length
   }
  }
  dragonCost(){return 10-min(6,this.levels[5])-(this.rank()>=4?1:0)-(this.jewels.has(6)?2:0)}
  summon(){
   if(this.m.wind||this.m.breath<this.dragonCost())return false
   this.m.breath-=this.dragonCost();this.m.wind=3;this.m.dragon++
   this.progress('dragon');this.log('应龙行雨 · 接下来三次投石范围和力量提升')
   return true
  }
  power(type){
   let scale=1+.08*min(5,this.levels[2])
   return ({rock:.50,sand:.317,basalt:.82})[type]*scale*(this.jewels.has(3)?1.12:1)*(this.m.wind?1.68:1)
  }
  relief(type,h){
   if(type==='sand')return h<-.32?.67:h<=.105?1.26:h>.52?.59:.92
   if(type==='basalt')return h<-.32?1.31:h>.23?1.17:.94
   return 1
  }
  brush(x,z,type){
   const q=this.locate(x,z)
   if(!q||this.at(x,z)>.98)return null
   const X=round(x*RES),Z=round(z*RES),power=this.power(type)*this.relief(type,this.at(x,z))
   const r=({rock:10,sand:13,basalt:7})[type]+(this.m.wind?5:0),spread=({rock:3.65,sand:1.54,basalt:9.35})[type]*(this.m.wind?.56:1)
   const changes=new Map()
   let raised=0,altered=0
   for(let i=Z-r;i<=Z+r;i++)for(let j=X-r;j<=X+r;j++){
    const dist=hypot(j/RES-x,i/RES-z)
    if(dist>=r/RES)continue
    const inc=round(SCALE*power*exp(-dist*dist*spread)*(.97+.06*(mix(j,i,1)%991)/991))
    if(!inc)continue
    let counted=false
    this.owners(j,i,(v,k)=>{
     const bed=v.base[k]
     if(bed>.025)return
     const prev=v.values[k],next=min(round((1.2-bed)*SCALE),prev+inc)
     if(next<=prev)return
     const emerge=bed+prev/SCALE<=.025&&bed+next/SCALE>.025
     if(!counted){raised+=Number(emerge);altered+=next-prev;counted=true}
     if(!changes.has(v))changes.set(v,[])
     changes.get(v).push([k,prev,next,dist*RES/r,emerge])
    })
   }
   return altered?{q,x,z,type,changes,raised,finished:false,count:this.tiles.size}:null
  }
  commit(b){
   if(!b||b.finished)return false
   b.finished=true
   const m=this.m
   for(const [v,a]of b.changes){
    for(const [k,prev,next,d,emerge] of a){
     v.values[k]=next
     if(next-prev>=245||emerge||!v.coats[k])v.coats[k]=({rock:1,sand:2,basalt:3})[b.type]
     if(emerge&&k%W<SPAN&&k<SPAN*W)v.q.dry++
    }
    v.changed=true;this.mark(v.q)
   }
   b.q.drops++;m.drops++;this.mark(b.q)
   this.exchange?.landChanged(b)
   const award=1+min(6,floor(b.raised/25))+(this.exchange?Guild.perk(this.exchange,0):0)
   this.give(award,0);this.gain(award)
   if(m.wind)m.wind--
   else m.breath=min(12,m.breath+1)
   this.progress('earth')
   for(const v of b.changes.keys())this.check(v.q)
   return award
  }
  check(q){
   const m=this.m,info=this.info(q)
   for(let i=0;i<3;i++){
    const [a,b]=info.marks[i]
    if(!(q.marks&(1<<i))&&this.at(q.x*SIDE+a,q.z*SIDE+b)>.025){
     q.marks|=1<<i;m.discovery++;this.gain(10)
     const coin=8+min(10,this.levels[4]*2)+(this.jewels.has(4)?5:0)
     this.give(coin,2);this.mark(q)
     this.log('寻得'+sites[i]+'海印 · 潮贝 +'+coin+'　灵木 +2')
     this.progress('find')
    }
   }
   if(!q.done&&this.objectives(q).every(o=>o[0])){
    q.done=true;m.completed++;this.gain(50);this.give(22,6);this.mark(q)
    this.log(info.name+' · 三愿已成，获得 22 潮贝和 6 灵木')
   }
  }
  objectives(q){
   const i=this.info(q).i,k=climates[i][2],n=q.trees.filter(v=>v[2]===k).length
   const marks=(q.marks&1)+((q.marks>>1)&1)+((q.marks>>2)&1)
   const goal=2+i%3,kind=['青松','丹枫','碧桃'][growKinds.indexOf(k)]
   return [[marks===3,'找齐海印',marks,3],[n>=goal,'栽种'+kind,n,goal],[q.lots.length+q.links.length>=2,'营造建筑或桥',q.lots.length+q.links.length,2]]
  }
  timberYield(q,type){return (this.info(q).i===1&&type==='cherry'?2:1)+Number(this.jewels.has(1))}
  plant(x,z,type){
   const q=this.locate(x,z)
   if(!q||!growKinds.includes(type)||q.trees.length>=180)return false
   const t=[x-q.x*SIDE,z-q.z*SIDE,type]
   if(typeof Ecology==='undefined')q.trees.push(t)
   else Ecology.plant(this,q,t)
   this.exchange?.planted(q);this.m.grove++;this.gain(2);this.give(0,this.timberYield(q,type))
   this.mark(q);this.progress('grove');this.check(q);return true
  }
  cost(k,level=1){
   if(k<7)return [2,1]
   const b=works[k-7]
   return [b[1]*level,b[2]*level]
  }
  build(x,z,k,angle){
   const q=this.locate(x,z)
   if(!q||q.lots.length>=60||!Number.isInteger(k)||k<0||k>=works.length+7||!this.pay(this.cost(k)))return false
   q.lots.push([x-q.x*SIDE,z-q.z*SIDE,k,angle,1])
   this.m.build++;this.gain(4);if(k>=7)this.levels[k-7]++
   this.mark(q);this.trade(q);this.progress('build');this.check(q);return true
  }
  upgrade(q,i){
   const b=q?.lots[i]
   if(!b||b[2]<7||b[4]>=3||!this.pay(this.cost(b[2],b[4]+1)))return false
   b[4]++;this.levels[b[2]-7]++;this.trade(q);this.m.upgrade++;this.gain(12);this.mark(q);this.progress('upgrade');return true
  }
  refund(b){
   const c=this.cost(b[2]),n=b[4]*(b[4]+1)/2
   return c.map(v=>floor(v*n/2))
  }
  retire(q,i){
   const b=q?.lots[i];if(!b)return false
   const [a,w]=this.refund(b)
   this.give(a,w)
   if(b[2]>=7)this.levels[b[2]-7]-=b[4]
   q.lots.splice(i,1);this.trade(q);this.mark(q);return true
  }
 }
 return {Realm,titles,gleams,safeName,seaFloor,wonders,wonderCost,business,bridgeFare,biome,climates,sites,works,orderPool,vec,key,sector,random,mix,encode,decode,schema,SIDE,RES,W,COUNT,SPAN,SCALE}
})()

