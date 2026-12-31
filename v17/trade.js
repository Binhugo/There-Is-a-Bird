// The sea lanes run on the same active-play clock as the tide. No offline income.
// Only the manifest and the goods on board are saved. Routes are surveyed again on load.
const SeaTrade=(R=>{
 const {floor,ceil,round,min,max,hypot,abs}=Math
 const {W,SPAN,RES,SIDE,SCALE,key,sector}=R
 const goods=['海盐','云锦','香茶','青瓷','海珠','生漆','螺钿匣'],hues=['#f0cc83','#e9745b','#72bb82','#51bfc5','#cfb4e5','#ab5539','#eaa932']
 const native=[0,1,2,3,1,0,3],need=[2,0,3,1,3,2,2]
 const terrain=['原土','石子','海沙','玄石'],benefit=['海沙地','附近有碧桃','附近有青松','玄石地']
 const seasons=['春汛','夏潮','秋市','冬藏'],titles=['小渡口','海上行商','四海商号','万里帆樯']
 const cost=[6,2],id=q=>key(q.x,q.z),distance=(a,b)=>abs(a.x-b.x)+abs(a.z-b.z)
 const delta=(a,b)=>hypot(b[0]-a[0],b[1]-a[1])
 const ok=(x,msg='航运记录无效')=>{if(!x)throw Error(msg)}
 const nat=(x,m=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(x)&&x>=0&&x<=m
 const list=()=>goods.map(()=>0)
 const ranks=['渔村','集埠','海镇','锦港']
 const ranksPerks=['各货物仓位 +4，商船载重 +1','外来收购价 +1 贝，新增一个泊位','返航带货时另得 2 灵木，解锁锦帆']
 const port=()=>({stock:list(),policy:0,nextDecree:0,craft:true,fairUntil:0,people:0,keep:4,auto:false,orders:0,settled:false,rank:0,priority:false})
 const book=()=>({routes:[],next:1,sales:0,voyages:0,orders:0,hauls:0,ledger:[],guild:Guild.newBook()})
 function readPort(p){
  if(p===undefined)return
  ok(p&&Array.isArray(p.stock)&&[4,goods.length].includes(p.stock.length)&&p.stock.every(v=>nat(v,1000000))&&nat(p.people,1000)&&nat(p.keep,30)&&nat(p.orders)&&typeof p.auto==='boolean'&&typeof p.settled==='boolean','港口物资记录无效')
  ok(nat(p.rank??0,3)&&(p.priority===undefined||typeof p.priority==='boolean'),'港口进阶记录无效')
  const {policy=0,nextDecree=0,craft=true,fairUntil=0}=p
  ok(nat(policy,3)&&nat(nextDecree)&&typeof craft==='boolean'&&nat(fairUntil),'产业记录无效')
  return {policy,nextDecree,craft,fairUntil,rank:p.rank??0,priority:!!p.priority,stock:list().map((_,i)=>p.stock[i]??0),people:p.people,keep:p.keep,auto:p.auto,orders:p.orders,settled:p.settled}
 }
 function load(clean,m,tiles){
  if(m.trade===undefined)return
  const b=m.trade,s=clean.trade=book(),ids=new Set(),pairs=new Set()
  ok(b&&Array.isArray(b.routes)&&b.routes.length<=tiles.size*5)
  for(const k of ['next','sales','voyages','orders','hauls']){ok(nat(b[k]));s[k]=b[k]}
  ok(b.next>0)
  s.guild=Guild.load(b.guild,tiles,m.cycles)
  for(const q of tiles.values())if(q.port)ok(q.port.nextDecree<=m.cycles+1&&q.port.fairUntil<=m.cycles+6,'港务日期无效')
  if(Array.isArray(b.ledger))s.ledger=b.ledger.filter(t=>typeof t==='string'&&t.length<110&&!/[<>&]/.test(t)).slice(0,12)
  const latest=s.guild.yard.level===3?3:2
  for(const r of b.routes){
   ok(r&&nat(r.id,b.next-1)&&r.id>0&&!ids.has(r.id)&&tiles.has(r.a)&&tiles.has(r.b)&&r.a!==r.b&&!pairs.has(r.a+'>'+r.b))
   ok(distance(tiles.get(r.a),tiles.get(r.b))<=5&&nat(r.out,goods.length-1)&&(r.back===-1||nat(r.back,goods.length-1))&&nat(r.qty,18)&&nat(r.price,48)&&nat(r.ship??0,latest))
   ok(nat(r.trips)&&nat(r.revenue)&&Number.isFinite(r.progress)&&r.progress>=0&&r.progress<=1)
   const row={}
   for(const k of ['paused','reverse','store','sailing','loop']){ok(typeof r[k]==='boolean');row[k]=r[k]}
   ok(r.sailing||(!r.qty&&!r.progress&&!r.price))
   ok(!(r.reverse&&r.back<0&&r.qty))
   for(const k of ['id','a','b','out','back','qty','price','progress','trips','revenue'])row[k]=r[k]
   ok(typeof (r.backStore??r.store)==='boolean')
   row.ship=r.ship??0;row.backStore=r.backStore??r.store
   if(r.plan){
    const {out,back,store,backStore}=r.plan
    ok(nat(out,goods.length-1)&&(back===-1||nat(back,goods.length-1))&&typeof store==='boolean'&&typeof backStore==='boolean')
    ok(nat(r.plan.ship??0,latest))
    row.plan={out,back,store,backStore,ship:r.plan.ship??0}
   }
   ok(!row.qty||((row.reverse?row.backStore:row.store)?row.price===0:row.price>0),'货物与交付方式不一致')
   ids.add(r.id);pairs.add(r.a+'>'+r.b);s.routes.push(row)
  }
 }
 // Sample the edited bed and bridge footprints on a 20 cm grid, then trim corners
 // only if the entire shortcut is clear at the finer terrain resolution.
 function survey(w,a,b){
  if(!a||!b||a===b||distance(a,b)>5)return null
  const xlo=min(a.x,b.x)-1,zlo=min(a.z,b.z)-1,xhi=max(a.x,b.x)+1,zhi=max(a.z,b.z)+1
  const sx=(xlo*SIDE-6)*5,sz=(zlo*SIDE-6)*5,width=(xhi-xlo+1)*60,depth=(zhi-zlo+1)*60,n=width*depth
  const memo=new Uint8Array(n),prev=new Int32Array(n).fill(-1),fifo=new Int32Array(n)
  const was=new Set(w.cache.keys()),grids=[],barriers=new Set(),cols=xhi-xlo+1
  const ix=(x,z)=>x-xlo+cols*(z-zlo)
  const pos=i=>[(i%width+sx)/5,(floor(i/width)+sz)/5]
  const index=(x,z)=>(round(x*5)-sx)+(round(z*5)-sz)*width
  for(let z=zlo-1;z<=zhi+1;z++)for(let x=xlo-1;x<=xhi+1;x++){
   const q=w.tile(x,z)
   if(!q)continue
   if(x>=xlo&&x<=xhi&&z>=zlo&&z<=zhi)grids[ix(x,z)]={q}
   for(const [u,v,U,V]of q.links)for(let t=0;t<=64;t++){
    const p=index(x*12+u+(U-u)*t/64,z*12+v+(V-v)*t/64)
    for(const k of [p,p+1,p-1,p+width,p-width])barriers.add(k)
   }
  }
  function wet(x,z){
   const i=sector(x),j=sector(z)
   if(i<xlo||j<zlo||i>xhi||j>zhi)return false
   const h=grids[ix(i,j)]
   if(!h)return false
   const v=h.v??=w.view(h.q),k=round((z-j*12+6)*10)*W+round((x-i*12+6)*10)
   return v.base[k]+v.values[k]/SCALE<-.028
  }
  function open(i){
   if(i<0||i>=n)return false
   if(!memo[i]){
    const [x,z]=pos(i)
    memo[i]=!barriers.has(i)&&wet(x,z)&&wet(x-.16,z)&&wet(x+.16,z)&&wet(x,z-.16)&&wet(x,z+.16)?1:2
   }
   return memo[i]===1
  }
  const coast=q=>{
   const arr=[]
   for(const [u,v,k]of q.lots){
    if(k!==7)continue
    const x=q.x*12+u,z=q.z*12+v,i=index(x,z)
    for(let j=-12;j<=12;j++)for(let h=-12;h<=12;h++){
     const p=i+j*width+h,d=delta(pos(p),[x,z])
     if(d<2.41&&open(p))arr.push([p,d])
    }
   }
   arr.sort((a,b)=>a[1]-b[1])
   const near=arr[0]?.[1]??0
   return arr.filter(e=>e[1]<near+.48).map(e=>e[0])
  }
  function clear(a,b){
   const d=ceil(delta(a,b)*12)
   for(let i=1;i<d;i++){
    const x=a[0]+(b[0]-a[0])*i/d,z=a[1]+(b[1]-a[1])*i/d
    if(!open(index(x,z))||!wet(x,z))return false
   }
   return true
  }
  try{
   const from=coast(a),to=new Set(coast(b))
   if(!from.length||!to.size)return null
   let head=0,tail=0,goal=-1
   for(const p of from)if(prev[p]===-1){prev[p]=-2;fifo[tail++]=p}
   while(head<tail){
    const p=fifo[head++]
    if(to.has(p)){goal=p;break}
    for(const d of [1,-1,width,-width,width+1,width-1,1-width,-1-width]){
     const t=p+d
     if(prev[t]!==-1||abs(t%width-p%width)>1||!open(t))continue
     if(abs(d)!==1&&abs(d)!==width&&(!open(p+(d>0?width:-width))||!open(p+(t%width-p%width))))continue
     prev[t]=p;fifo[tail++]=t
    }
   }
   if(goal<0)return null
   const raw=[]
   for(let t=goal;t>=0;t=prev[t])raw.push(pos(t))
   raw.reverse()
   if(raw.length===1)raw.push([raw[0][0]+.05,raw[0][1]])
   const pts=[raw[0]],steps=[0]
   for(let i=0;i<raw.length-1;){
    let j=min(raw.length-1,i+48)
    while(j>i+1&&!clear(raw[i],raw[j]))j--
    pts.push(raw[j]);steps.push(steps.at(-1)+delta(raw[i],raw[j]));i=j
   }
   return {pts,steps,length:steps.at(-1)}
  }finally{w.evict(was)}
 }
 // Ease into the berth and leave time for the hull to come about before departure.
 function voyageAt(r,path){
  const turn=r.reverse||r.trips?min(.134,1.2/max(8,path.length)):0
  const u=min(1,max(0,(r.progress-turn)/(1-turn))),d=min(.24,.265/path.length)
  const v=u<.12?u*u/.24:u>.88?.88-(1-u)*(1-u)/.24:u-.06
  const progress=d+(1-2*d)*v/.88,helm=turn?min(1,r.progress/turn):1
  return {u:r.reverse?1-progress:progress,helm:1-helm*helm*(3-2*helm)}
 }
 function cursor(path,t){
  const {steps,pts,length}=path,d=min(1,max(0,t))*length
  let i=1
  while(i<steps.length-1&&steps[i]<d)i++
  const a=pts[i-1],b=pts[i],u=(d-steps[i-1])/max(.001,steps[i]-steps[i-1])
  return [a[0]+u*(b[0]-a[0]),a[1]+u*(b[1]-a[1]),Math.atan2(b[0]-a[0],b[1]-a[1])]
 }

 class Exchange{
  constructor(w){
   this.w=w;this.b=w.m.trade??=book();this.routes=this.b.routes;this.guild=this.b.guild
   this.towns=new Map();this.charts=new Map();this.revise=new Set()
   this.berths=new Map()
   for(const line of this.routes)this.docked(line.a).add(line)
   for(const q of w.tiles.values())this.changed(q,true)
   for(const r of this.routes)this.revise.add(r.id)
   this.resurvey()
   const f=Guild.current(this)
   if(f)ok(f.rows.every((r,i)=>f.progress[i]<=r[3])&&f.rows.some((r,i)=>f.progress[i]<r[3])&&
    f.rows.every(([a,b])=>distance(this.get(a),this.get(b))<=5)&&
    !(f.kind===3&&f.progress[2]&&(f.progress[0]<f.rows[0][3]||f.progress[1]<f.rows[1][3])),'海契进度无效')
  }
  docked(source){
   if(!this.berths.has(source))this.berths.set(source,new Set())
   return this.berths.get(source)
  }
  get(k){return this.w.tiles.get(k)}
  climate(q){return R.biome(q.x,q.z,this.w.m.seed)}
  special(q){return native[this.climate(q)]}
  wants(q){return need[this.climate(q)]}
  get season(){return floor(this.w.m.cycles/4)%4}
  price(q,g){
   const price=[3,5,4,6,7,4,22][g]+(this.wants(q)===g?3:this.special(q)===g?-1:0)
   return max(1,price+(q.port?.rank>=2?1:0)+([2,0,1,3][this.season]===g?2:0)-min(2,floor((q.port?.stock[g]||0)/8)))
  }
  exportPrice(a,b,g){
   const t=this.town(a),p=a.port
   return this.price(b,g)+min(3,t.lev[25])+Number(p.policy===3)+5*Number(p.fairUntil>this.w.m.cycles)+Guild.perk(this,4)
  }
  ground(q,x,z){
   const a=this.w.cache.get(id(q))?.coats||R.decode(q.coat||'')
   return a[round((z+6)*RES)*W+round((x+6)*RES)]
  }
  bonus(q,x,z,k){
   if(k===14||k===15||k===22)return q.trees.some(([a,b,t])=>t===({14:'cherry',15:'pine',22:'maple'})[k]&&hypot(x-a,z-b)<=1.75)
   return this.ground(q,x,z)===({13:2,16:3,17:1,21:2})[k]
  }
  analyze(q){
   const lev=Array(R.works.length+7).fill(0),make=list(),extra=list()
   let bases=0
   for(const [x,z,k,,l]of q.lots){
    lev[k]+=l
    if(k>=13&&k<=16){
     make[k-13]+=l
     if(this.bonus(q,x,z,k))extra[k-13]+=l
    }else if(k===21||k===22){
     make[k-17]+=(k===21?1:2)*l
     if(this.bonus(q,x,z,k))extra[k-17]+=l
    }else if(k===17&&this.bonus(q,x,z,k))bases+=l
   }
   const pier=lev[7],ship=lev[19],rank=q.port?.rank||0,capacity=10+2*pier+12*lev[17]+6*bases+(rank>0?4:0)
   if(pier)make[this.special(q)]+=1+min(3,pier)
   return {lev,make,extra,pier,capacity,slots:pier?min(5,1+ship+floor(pier/2)+(rank>=2?1:0)):0,range:min(5,2+ship),load:min(12,2+ship*2+floor(pier/2)+(rank?1:0))+Number(q.port?.policy===3&&!!pier),beds:4*lev[20],bases}
  }
  changed(q,init=false){
   if(q.port||q.lots.some(b=>b[2]===7||b[2]>=13)){
    const town=this.analyze(q),p=q.port??=port()
    if(town.pier&&!p.settled){
     p.stock[this.special(q)]+=4;p.settled=true;this.w.mark(q)
    }
    if(town.pier||town.lev.slice(13).some(Boolean)||p.stock.some(Boolean))this.towns.set(id(q),town)
    else this.towns.delete(id(q))
   }
   if(!init)this.expanded(q)
  }
  town(q){return this.towns.get(id(q))||this.analyze(q)}
  ports(){return [...this.towns].filter(([,a])=>a.pier).map(([k])=>this.get(k))}
  expanded(q){
   for(const r of this.routes){
    const a=this.get(r.a),b=this.get(r.b)
    if(q.x>=min(a.x,b.x)-1&&q.x<=max(a.x,b.x)+1&&q.z>=min(a.z,b.z)-1&&q.z<=max(a.z,b.z)+1)this.revise.add(r.id)
   }
  }
  landChanged(b){
   for(const {q}of b.changes.keys()){
    if(this.towns.has(id(q)))this.changed(q,true)
    this.expanded(q)
   }
  }
  planted(q){if(this.towns.has(id(q)))this.changed(q,true)}
  production(q,t=this.town(q)){
   const people=min(q.port?.people||0,t.beds)
   const policy=t.pier?q.port?.policy:0
   return t.make.map((n,i)=>n+t.extra[i]+(n?(i<4?floor(people/2)+Number(policy===1):Number(policy===2)):0)+
    (t.pier&&this.special(q)===i?Guild.perk(this,3):0))
  }
  batches(q,t=this.town(q)){
   return t.lev[23]?t.lev[23]+Number(t.pier&&q.port.policy===2):0
  }
  process(q,t=this.town(q)){
   const p=q.port,b=p.stock
   const n=p.craft?max(0,min(this.batches(q,t),floor(b[4]/2),b[5],t.capacity-b[6])):0
   if(n){b[4]-=2*n;b[5]-=n;b[6]+=n;this.guild.crafted+=n;this.w.mark(q)}
   return n
  }
  detail(q,k,l){
   const t=this.town(q),g=k-13
   if(k>=21)return [
    '每潮每阶 1 箱海珠。海沙地每阶再多 1 箱。全岛产量 '+this.production(q)[4]+' 箱。',
    '每潮每阶 2 箱生漆。距丹枫 1.75 格内每阶再多 1 箱。全岛产量 '+this.production(q)[5]+' 箱。',
    '每潮将 2 箱海珠和 1 箱生漆制成 1 箱螺钿匣，每阶可做一次。全岛每潮最多 '+this.batches(q)+' 箱。满仓停工。',
    '从本岛出发的商船往返每阶提速 8%，最高 24%。另可借顺风加速。',
    '本岛装船外销每阶每箱多得 1 贝，最高 3 贝。入仓货物不计。',
    '出行伙伴每潮额外获得 '+min(3,this.w.levels[19])+' 点羁绊，群岛叠加上限为 3。'
   ][k-21]
   if(g<4)return '每潮产出 '+l+' 箱'+goods[g]+'，'+benefit[g]+'时翻倍。全岛每潮共制 '+this.production(q)[g]+' 箱。'
   return [ '每种货物的仓位增加 '+l*12+' 箱。建在石子地上再加 '+6*l+' 箱。本岛每种可存 '+t.capacity+' 箱。',
    '开启代售后，每潮每种最多卖出 '+l*2+' 箱。可在港务司设置留仓数量。',
    '本岛可开 '+t.slots+' 条去程航线，每艘商船可装 '+this.payload(q)+' 箱，最远可跨 '+t.range+' 格海域。船坞会加快航速。',
    '可安置 '+l*4+' 位居民。每潮消耗 1 箱'+goods[this.wants(q)]+'，吸引一位居民。每两人让盐、锦、茶、瓷已有产线各多 1 箱。'
   ][g-4]
  }
  log(s,show=false){
   this.b.ledger.unshift('第 '+(this.w.m.cycles+1)+' 潮　'+s)
   if(this.b.ledger.length>12)this.b.ledger.length=12
   if(show)this.w.log(s)
  }
  // Local trading pays less than shipping into a shortage. Never discard over-cap stock on a move.
  local(q,g){return max(1,floor(this.price(q,g)*.55)+min(1,this.town(q).lev[18]))}
  sell(q,g,n=1,manual=true){
   const p=q.port
   if(!p||!nat(g,3)||!nat(n)||!n||p.stock[g]<n)return 0
   const cash=n*this.local(q,g)
   p.stock[g]-=n;this.w.mark(q);this.b.sales+=cash;this.w.give(cash,0)
   if(manual)this.log(this.w.name(q)+'卖出'+goods[g]+' ×'+n+'　+'+cash+' 贝')
   return cash
  }
  order(q){
   const count=q.port?.orders||0,stage=min(3,floor(count/3)),i=this.special(q)
   const j=count%3!==2?this.wants(q):(i+1+floor(count/3)%3)%4
   const qty=3+stage,pack=2+stage
   return {i,j,qty,pack,pay:[26+stage*16,6+stage*3],ready:!!(this.town(q).pier&&q.port.stock[i]>=qty&&q.port.stock[j]>=pack)}
  }
  reserved(q,g){
   if(q.port?.priority&&q.port.craft&&(g===4||g===5))return this.batches(q)*(g===4?2:1)
   if(!q.port?.priority||!this.town(q).pier)return 0
   const o=this.order(q)
   const rank=q.port.rank,goal=rank>=3?null:[3,4,6][rank]
   const stock=g===o.i?o.qty:g===o.j?o.pack:0
   const development=goal?(g===this.special(q)?goal:g===this.wants(q)?rank*2:0):0
   return max(stock,development)
  }
  project(q){
   const t=this.town(q),p=q.port,level=p?.rank||0
   if(level>=3||!t.pier)return null
   const cost=[[28,8],[52,14],[86,22]][level],i=this.special(q),j=this.wants(q),qty=[3,4,6][level],pack=[0,2,4][level]
   const partners=new Set()
   for(const r of this.routes)if((r.a===id(q)||r.b===id(q))&&r.trips>0)partners.add(r.a===id(q)?r.b:r.a)
   const conditions=[['本岛商单',p.orders,[1,2,4][level]],['生产作坊',t.lev.slice(13,17).filter(Boolean).length,level===2?2:1],
    ['常住人家',min(p.people,t.beds),2*level],['已往返的伙伴岛',partners.size,level],[goods[i],p.stock[i],qty],[goods[j],p.stock[j],pack]].filter(v=>v[2])
   return {cost,i,j,qty,pack,conditions,perk:ranksPerks[level],ready:this.w.funds(cost)&&conditions.every(([,n,d])=>n>=d)}
  }
  promote(q){
   const o=this.project(q)
   if(!o?.ready||!this.w.pay(o.cost))return false
   const p=q.port
   p.stock[o.i]-=o.qty;p.stock[o.j]-=o.pack;p.rank++
   this.changed(q);this.w.mark(q);this.w.gain(42*p.rank)
   this.log(this.w.name(q)+'升为'+ranks[p.rank]+' · '+o.perk,true)
   return true
  }
  fulfill(q){
   const o=this.order(q)
   if(!o.ready)return false
   const p=q.port
   p.stock[o.i]-=o.qty;p.stock[o.j]-=o.pack;p.orders++
   this.b.orders++;this.w.give(...o.pay);this.w.gain(24);this.w.mark(q)
   if(this.b.orders%4===0){this.w.give(30,10);this.w.gain(42)}
   this.log(this.w.name(q)+'交单　+'+o.pay[0]+' 贝　+'+o.pay[1]+' 木'+(this.b.orders%4===0?' · 加赠 30 贝 10 木':''),true)
   return true
  }
  tide(){
   let total=0
   for(const [k,t]of this.towns){
    const q=this.get(k),p=q.port,g=this.wants(q),prod=this.production(q,t)
    let dirty=false
    if(t.beds>p.people&&p.stock[g]>this.reserved(q,g)){p.stock[g]--;p.people++;dirty=true}
    for(let i=0;i<goods.length;i++){
     const n=min(max(0,t.capacity-p.stock[i]),prod[i])
     if(n){p.stock[i]+=n;dirty=true}
    }
    if(t.lev[23])this.process(q,t)
    for(let i=0;i<goods.length;i++){
     if(p.auto&&t.lev[18]){const hold=max(p.keep,this.reserved(q,i));if(p.stock[i]>hold)total+=this.sell(q,i,min(t.lev[18]*2,p.stock[i]-hold),false)}
    }
    if(dirty)this.w.mark(q)
   }
   if(total)this.log('海市代售　+'+total+' 贝')
  }
  issue(a,b,r=null){
   if(!a||!b||a===b)return '请选择另一座岛'
   const town=this.town(a)
   if(!town.pier||!this.town(b).pier)return '两岛均需渔灯埠'
   if(distance(a,b)>town.range)return '超出航程 · 在出发岛建造或升级船坞'
   const outgoing=this.routes.filter(t=>t.a===id(a))
   if(!r&&outgoing.some(t=>t.b===id(b)))return '已有相同航向的商船'
   if((r?outgoing.indexOf(r):outgoing.length)>=town.slots)return '泊位已满 · 建船坞或升级渔灯埠'
   return ''
  }
  preview(a,b,r=null){
   let msg=this.issue(a,b,r),path
   if(!msg){
    path=survey(this.w,a,b)
    if(!path)msg='航道不通 · 将两埠移到开阔岸边，或移开拦海桥'
   }
   return {msg,path}
  }
  resurvey(){
   if(!this.revise.size)return
   for(const r of this.routes)if(this.revise.has(r.id)){
    const prev=this.charts.get(r.id),chart=this.preview(this.get(r.a),this.get(r.b),r)
    if(prev&&!prev.msg&&chart.msg)this.log(this.w.name(this.get(r.a))+'航线暂歇 · '+chart.msg,true)
    if(prev?.msg&&!chart.msg)this.log('航道恢复 · '+this.w.name(this.get(r.a)),true)
    this.charts.set(r.id,chart)
   }
   this.revise.clear()
  }
  commission(a,b,out,back,store=false,loop=true,backStore=store,ship=0){
   if(!nat(ship,this.guild.yard.level===3?3:2))return "船型无效"
   if(!nat(out,goods.length-1)||back!==-1&&!nat(back,goods.length-1))return '请选择运送的货品'
   const chart=this.preview(a,b)
   if(chart.msg)return chart.msg
   if(!this.w.pay(cost))return '开航需要 6 贝 2 木'
   const r={id:this.b.next++,ship,a:id(a),b:id(b),out,back,store:!!store,backStore:!!backStore,loop:!!loop,reverse:false,paused:false,qty:0,price:0,sailing:false,progress:0,trips:0,revenue:0}
   this.routes.push(r);this.charts.set(r.id,chart);this.docked(r.a).add(r)
   this.depart(r);this.log(this.w.name(a)+' → '+this.w.name(b)+'　开航',true)
   return ''
  }
  amend(r,out,back,store,backStore,loop,ship=r.ship){
   if(!nat(ship,this.guild.yard.level===3?3:2))return "船型无效"
   if(!this.routes.includes(r)||!nat(out,goods.length-1)||back!==-1&&!nat(back,goods.length-1))return '航线设置无效'
   const plan={out,back,ship,store:!!store,backStore:!!backStore}
   r.loop=!!loop
   if(r.sailing||r.reverse){
    r.plan=plan
    return '新安排已登记，当前往返结束后生效。'
   }
   Object.assign(r,plan);delete r.plan
   return '航线设置已更新。'
  }
  stores(r){return r.reverse?r.backStore:r.store}
  ends(r){return r.reverse?[this.get(r.b),this.get(r.a),r.back]:[this.get(r.a),this.get(r.b),r.out]}
  payload(a,ship=0){return min(18,max(1,this.town(a).load+Guild.ships[ship][2]+Number(this.guild.yard.level>=1)))}
  duration(a,path,ship=0,b=null,reverse=false){
   const t=this.town(a),speed=.74+min(.65,t.lev[19]*.14)
   const breeze=b?Guild.wind(this,a,b)*(reverse?-1:1):0
   const boost=1+(this.guild.yard.level>=2?.1:0)+min(3,t.lev[24])*.08+Guild.perk(this,2)*.06+(t.lev[24]?max(0,breeze)*.18:0)
   return max(4,ceil(max(8,path.length/speed)/(boost*Guild.ships[ship][3])))
  }
  seconds(r){return this.duration(this.get(r.a),this.charts.get(r.id).path,r.ship,this.get(r.b),r.reverse)}
  status(r){
   const msg=this.charts.get(r.id)?.msg
   if(msg)return msg
   if(r.paused)return '已停航'
   const [a,b,g]=this.ends(r)
   if(!r.sailing){
    if(this.stores(r)&&b.port.stock[g]>=this.town(b).capacity)return goods[g]+' · 目的港满仓'
    if(this.reserved(a,g)>=a.port.stock[g]&&a.port.stock[g])return goods[g]+' · 正在留货'
    return '等待'+goods[g]+'入仓'
   }
   return (r.reverse?'返程':'去程')+' · '+(r.qty?goods[g]+' ×'+r.qty:'空船')+' · '+ceil((1-r.progress)*this.seconds(r))+' 秒'
  }
  depart(r){
   const [a,b,g]=this.ends(r),t=this.town(this.get(r.a))
   const available=g<0?0:max(0,a.port.stock[g]-this.reserved(a,g))
   let qty=min(this.payload(this.get(r.a),r.ship),available)
   // Split scarce freight among boats waiting for the same good. When only
   // one crate remains, favour the route with fewer completed round trips.
   if(qty&&!r.reverse&&this.docked(r.a).size>1){
    let others=0,ahead=0
    for(const sister of this.docked(r.a)){
     if(r===sister||sister.paused||sister.sailing||sister.reverse||sister.out!==g||!this.charts.get(sister.id)?.path)continue
     const dest=this.get(sister.b)
     if(sister.store&&dest.port.stock[g]>=this.town(dest).capacity)continue
     others++
     if(sister.trips<r.trips||sister.trips===r.trips&&sister.id<r.id)ahead++
    }
    qty=min(qty,max(0,ceil((available-ahead)/(others+1))))
   }
   if(this.stores(r)&&qty)qty=max(0,min(qty,this.town(b).capacity-b.port.stock[g]))
   if(!qty&&!r.reverse)return false
   if(qty){a.port.stock[g]-=qty;this.w.mark(a)}
   r.qty=qty;r.price=qty&&!this.stores(r)?this.exportPrice(a,b,g):0;r.progress=0;r.sailing=true
   return true
  }
  arrive(r){
   const [a,b,g]=this.ends(r)
   if(r.qty){
    const cash=r.qty*r.price
    if(this.stores(r)){
     const n=max(0,min(r.qty,this.town(b).capacity-b.port.stock[g]))
     if(n){b.port.stock[g]+=n;this.w.mark(b)}
     if(n<r.qty){a.port.stock[g]+=r.qty-n;this.w.mark(a);this.log('满仓 · '+(r.qty-n)+' 箱退回'+this.w.name(a))}
     r.qty=n
    }else{this.w.give(cash,0);this.b.sales+=cash;r.revenue+=cash}
    if(r.qty){
     this.b.hauls+=r.qty;this.w.gain(r.qty)
     const wood=r.reverse&&b.port.rank===3?2:0
     if(wood)this.w.give(0,wood)
     this.onDelivery?.(r,b,g,r.qty,cash,wood)
     this.log(this.w.name(b)+' · '+goods[g]+' ×'+r.qty+(cash?'　+'+cash+' 贝':' 入仓')+(wood?'　+2 木':''),this.routes.length<=2||this.b.hauls<10)
     Treasure.delivery(this,r,b)
     Guild.landed(this,a,b,g,r.qty)
    }
   }
   if(r.reverse){
    r.trips++;this.b.voyages++
    if(r.plan){Object.assign(r,r.plan);delete r.plan}
    if(!r.loop)r.paused=true
   }
   r.reverse=!r.reverse;r.sailing=false;r.qty=r.price=r.progress=0
   if(!r.paused)this.depart(r)
  }
  close(r){
   const i=this.routes.indexOf(r)
   if(i<0)return false
   if(r.qty){const [a,,g]=this.ends(r);a.port.stock[g]+=r.qty;this.w.mark(a)}
   this.routes.splice(i,1);this.charts.delete(r.id);this.docked(r.a).delete(r)
   this.expanded(this.get(r.a))
   return true
  }
  step(n,dt=0){
   if(n)Guild.tide(this,n)
   if(!this.towns.size&&!this.routes.length)return false
   const changed=this.revise.size>0
   this.resurvey()
   for(let j=0;j<n;j++)this.tide()
   let event=changed
   for(const r of this.routes){
    if(r.paused||!this.charts.get(r.id)?.path)continue
    if(!r.sailing){if(!this.depart(r))continue;event=true}
    r.progress+=dt/this.seconds(r)
    if(r.progress>=1-1e-8){this.arrive(r);event=true}
   }
   return event
  }
 }
 R.Realm.market={readPort,load,init(w){w.exchange=new Exchange(w)}}
 return {Exchange,survey,goods,hues,seasons,titles,cost,cursor,voyageAt,id,distance,benefit,terrain,ranks,ranksPerks}
})(OceanRules)
