// Endless play shares the bird, the flight controller and the tools of the other modes.
const touchControls=globalThis.matchMedia?.('(pointer: coarse), (hover: none)')
const wareIcons={
 shell:'<path d="M9 20 2 9Q2 4 7 5Q9 2 12 4Q15 2 17 5Q22 4 22 9L15 20Z" fill="#ffdfa0" stroke="#a76824"/><path d="m6 8 4 10M12 6v12m6-10-4 10M9 21h6" stroke="#b06920"/>',
 timber:'<path d="M4 16 15 5Q20 3 21 9L10 20Z" fill="#b88049" stroke="#8b5939"/><circle cx="7" cy="17" r="4" fill="#ffda8e" stroke="#965f31"/><path d="m11 13 6-6M7 10Q1 4 6 2Q12 4 7 10Z" fill="#7cb151" stroke="#4c8044"/>',
 compass:'<circle cx="12" cy="12" r="9"/><path d="M4 12h3m10 0h3m-8 4v4m0-16v3M8 16l2-6 6-2-2 6Z"/>',
 dragonEye:'<path d="M2 12Q12 0 22 12Q12 24 2 12Z"/><path d="M12 6q-5 6 0 12Q17 12 12 6Z" fill="currentColor"/><path d="m6 7-2-4m14 4 2-4"/>'
}
Object.assign(symbols,wareIcons)
const compactAmount=n=>n<100000?String(n):n<1e8?(floor(n/1000)/10)+'万':n<1e12?(floor(n/1e7)/10)+'亿':(floor(n/1e11)/10)+'兆'
const moneyHtml=pair=>'<span class="coinPair">'+badge('shell')+pair[0]+badge('timber')+pair[1]+'</span>'
const moneyWords=([a,b])=>a+' 潮贝 · '+b+' 灵木'
function oceanCard(){
 return '<button id="toOcean" onclick="goMap(\'endless\')">'+badge('compass')+'<span><b>无尽海域</b><small>积攒潮贝与灵木，向四方开辟新海域</small></span><em>'+(endless&&!trialHarbor?'当前海域':'启航　›')+'</em></button>'
}
async function prepareOcean(){
 const data=await TideStore.load()
 let world
 try{world=new OR.Realm(Math.floor(Math.random()*4294967295),homeFloor,data)}catch(err){
  $('#boot').id='failed'
  $('#failed').innerHTML='<p>无尽海域记录无法读取。原存档仍然保留。</p><button id="rescue">下载原记录</button><button id="backStory">回到纪事</button>'
  $('#rescue').onclick=()=>download(new Blob([JSON.stringify(data)],{type:'application/json'}),'无尽海域原记录.json')
  $('#backStory').onclick=()=>goMap('story')
  return new Promise(()=>{})
 }
 document.body.classList.add('endless')
 if(!data&&trialHarbor)seedHarbor(world)
 arch=new Archipelago(world)
 const m=arch.m
 age=m.elapsed;drops=m.drops;stoneType=m.lastMaterial;treeType=m.lastTree
 stage=5;guide.visible=marker.visible=arrow.visible=false
 seabed.visible=ocean.visible=sprouts.visible=false
 $('#voyageHUD').hidden=false
 $('#supplies i').innerHTML=icon('shell');$('#supplies i:nth-of-type(2)').innerHTML=icon('timber')
 $('#expand i').innerHTML=icon('compass')
 $('#tradeDesk i').innerHTML=icon('junk');$('#tradeDesk').onclick=()=>arch.market()
 $('#build i').innerHTML=icon('hut')
 $('#expand').onclick=()=>arch.map()
 $('#supplies').onclick=()=>arch.manifest()
 $('#build').onclick=()=>building!==null?material(false):arch.plans()
 $('#questDetail').onclick=()=>arch.manifest()
 $('#watch').hidden=false
 $('#book').onclick=()=>arch.book()
 $('#blessing i').innerHTML=icon('dragonEye')
 $('#blessing').onclick=()=>arch.summon()
 $('#vaultFlag').onclick=()=>arch.export()
 $('#reset').onclick=()=>arch.reset()
 arch.refill();arch.inited=true
 birdPos.copy(nest);flightCompanion(time,0,0,true);yaw=-.18;pitch=.66;zoom=.93;rate=2;$('#speed').textContent='2×'
 arch.refresh()
 if(trialHarbor&&!data){target.set(4.8,0,.7);center.copy(target);zoom=1.24;pitch=.663;yaw=-.16;notice('双港试航 · 在航运接海契，右上角可换装和选伙伴',5300)}
 if(m.zone){
  outline=m.zone.map(([a,b])=>V(a,0,b));continuous(true)
  if(!paused)pause()
  arch.captureZone(true)
  if(!zone){continuous(false);if(paused)pause()}
 }
 if(!data)arch.save()
 window.addEventListener('pagehide',()=>arch.save())
 document.addEventListener('visibilitychange',()=>{if(document.hidden)arch.save()})
}
Object.assign(Archipelago.prototype,{
 coord(x,z){
  return (!x&&!z)?'原乡':[(x>0?'东':x<0?'西':'')+(x?abs(x):''),(z>0?'南':z<0?'北':'')+(z?abs(z):'')].filter(Boolean).join(' · ')
 },
 speed(){return 1.5+(this.world.rank()>=5?.21:0)+.086*min(this.world.levels[3],6)+(this.m.wind?.54:0)},
 refresh(){
  if(!this.inited)return
  const m=this.m,w=this.world,q=this.origin,d=w.info(q)
  hasLand=plants.length>0||[...this.sectors.values()].some(s=>s.q.dry>0)
  if(!hasLand&&twig)twig=false
  $('#twig').disabled=!hasLand
  refreshTools()
  $('#shellCount').textContent=compactAmount(m.wallet[0]);$('#woodCount').textContent=compactAmount(m.wallet[1]);$('#supplies').title=moneyWords(m.wallet)+' · 查看海域志'
  const o=w.order()
  $('#chapter').textContent=(trialHarbor?'试航 · ':'无尽 · ')+this.coord(q.x,q.z)
  this.tradeSignal()
  $('#title').textContent=w.name(q)
  $('#goal').textContent='委托 · '+o.name+'　'+o.now+'/'+o.goal
  $('#stats').textContent=o.goal+o.unit+'　·　'+w.tiles.size+' 片海域'
  $('progress').value=o.now/o.goal
  const quest=$('#questDetail')
  quest.hidden=false
  quest.textContent='海域志 · '+(q.done?'已圆满':w.objectives(q).filter(t=>t[0]).length+' / 3 愿')
  quest.onclick=()=>this.manifest()
  if(trialHarbor)this.trialGuide()
  if(w.exchange.guild.active)this.contractGoal()
  const b=$('#blessing')
  b.hidden=false;b.disabled=m.wind>0||m.breath<w.dragonCost()
  b.title='每次投石蓄积龙息，唤龙可使三次投石更强更广'
  b.classList.toggle('charged',!b.disabled)
  $('#blessing span').textContent=m.wind?'龙雨 '+m.wind:b.disabled?'龙息 '+m.breath+'/'+w.dragonCost():'唤应龙'
  const msg=building===-4?'移栽 · 在新陆地选择位置':building===-3?'在本区新岸建造'+OR.wonders[d.i][0]:building===-2?this.bridgeLabel():building===-1?'点建筑、桥或树木，管理布局':building!==null?'安放'+plans[building][0]+' · 点击填出的陆地':twig?'在新岸上植树得到灵木':q.drops===0?'点击金色海印，填出新岛 · 用潮贝和灵木开海':m.grove===0?'种树得灵木 · 点击「开海」向邻海拓展':m.wind?'应龙行雨 · 下 '+m.wind+' 颗石子加强':touchControls?.matches?'单指移图，双指旋转缩放 · 点海边 + 扩展海域':'左键平移，右键绕指针旋转 · 点海边 + 扩展海域'
  $('#tip').textContent=msg
  this.drawIncome()
  if(this.world.messages.length){notice(this.world.messages.at(-1));this.world.messages.length=0}
  updateNature()
 },
 pulse(dt){
  if(this.world.pulse(dt)){
   this.refresh();this.save()
   const [a,b]=this.world.income()
   this.floatReward(nest.x,nest.z,'潮来　+'+a+' 贝　+'+b+' 木')
  }
  if(this.world.shipping){this.refresh();this.save()}
  this.followFreight()
  const n=floor(this.m.rot)
  if(this.lastSecond!==n){this.lastSecond=n;this.drawIncome();if(trialHarbor)this.trialGuide();if(this.world.exchange.guild.active)this.contractGoal()}
 },
 drawIncome(){
  $('#nextIncome').textContent=(30-floor(this.m.rot))+' 秒'
  $('#supplies').style.setProperty('--rise',100*this.m.rot/30+'%')
 },
 gates(){
  const root=$('#seaEdges');root.replaceChildren()
  this.seaPins=[]
  const [x,z]=this.center
  for(const [a,b]of OR.vec){
   const dest=this.world.tile(x+a,z+b)
   const btn=document.createElement('button')
   btn.className=dest?'seaPin way':'seaPin'
   btn.innerHTML=dest?'<span>'+this.world.name(dest)+'</span><b>›</b>':'<b>+</b>'
   btn.title=dest?'移驻'+this.world.name(dest):'开辟'+this.world.describe(x+a,z+b).name+' · '+moneyWords(this.world.price())
   btn.setAttribute('aria-label',btn.title)
   btn.onclick=()=>dest?this.setHome(x+a,z+b):this.map(x+a,z+b)
   this.seaPins.push({btn,at:V(a*(dest?6.76:6.23),.092,b*(dest?6.76:6.23))})
   root.appendChild(btn)
  }
 },
 floatReward(x,z,text){
  const el=document.createElement('span')
  const v=V(x,max(.08,H(x,z))+.24,z).project(cam)
  el.textContent=text;el.style.left=(1+v.x)*50+'%';el.style.top=(1-v.y)*50+'%'
  $('#gainLayer').appendChild(el)
  setTimeout(()=>el.remove(),1500)
 },
 frame(){
  this.sail();this.fleetFrame();this.animateWonders();this.beaconFrame()
  if(this.pendingRelocate&&!mound&&phase==='idle'&&!panel.open){
   const p=this.pendingRelocate;this.pendingRelocate=null;this.setHome(...p)
  }
  for(const item of this.sectors.values())item.update()
  for(const m of mistDrops){m.position.x-=this.ox;m.position.z-=this.oz}
  if(!fixedScene.visible)for(const e of windows)e.visible=false
  for(const {btn,at}of this.seaPins){
   const v=screen.copy(at).project(cam),x=(1+v.x)*innerWidth*.5,y=(1-v.y)*innerHeight*.5
   btn.hidden=follow||watch||!!this.chasing||(x<284&&y<132)||(x>innerWidth-375&&y<150)||!!pen||!!zone||building!==null||frameMode||x<23||x>innerWidth-23||y<70||y>innerHeight-108
   if(!btn.hidden)btn.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px) translate(-50%,-50%)'
  }
  if(this.waveAt!==undefined)this.showDragonRain()
  this.unloadFrame()
 },
 toggleMarks(v){
  for(const item of this.sectors.values())item.keys.forEach(({g},i)=>g.visible=v&&!(item.q.marks&(1<<i)))
 },
 summon(){
  if(mound||phase==='drop')return notice('稍等这一颗石子落稳')
  if(!this.world.summon())return
  Score.cue(2,18);this.waveAt=time;this.refresh();this.save();tone(240,.59,.044,510)
 },
 showDragonRain(){
  let t=time-this.waveAt
  if(t>3.7){this.waveAt=undefined;if(this.mist)this.mist.visible=false;return}
  if(prefs.calm)return
  if(!this.mist){
   const g=new T.BufferGeometry(),a=new T.BufferAttribute(new Float32Array(330*3),3)
   g.setAttribute('position',a)
   this.mist=new T.Points(g,new T.PointsMaterial({color:0xb2fff2,size:.041,opacity:.8,transparent:true,depthWrite:false}))
   this.mist.frustumCulled=false;scene.add(this.mist)
  }
  this.mist.visible=true;const a=this.mist.geometry.attributes.position
  for(let i=0;i<a.count;i++){
   const u=(i*.3715+t*.72)%1,d=.75+4.38*abs(sin(i*52.38))
   a.setXYZ(i,cos(i)*d-u*.57,4.6*(1-u),sin(i)*d)
  }
  a.needsUpdate=true;this.mist.material.opacity=.81*clamp((3.7-t)*2)
 },
 chosen(e){
  const p=point(e)
  if(!p)return null
  if(twig||building!==null)return p
  const s=this.active(p.x,p.z)
  if(s)s.v.info.marks.forEach(([a,b],i)=>{
   const x=s.lx+a,z=s.lz+b
   if(!(s.q.marks&(1<<i))&&hypot(x-p.x,z-p.z)<.4)p.set(x,0,z)
  })
  return p
 },
 command(e){
  clearPreview()
  if(building===-1)return this.inspect(e)
  const p=this.chosen(e)
  if(!p)return
  let {x,z}=p
  const sub=this.active(x,z)
  if(!sub){
   const [a,b]=[this.center[0]+OR.sector(x),this.center[1]+OR.sector(z)]
   if(this.world.adjacent(a,b))return this.map(a,b)
   return notice('点「开海」选择可拓展的相邻海域')
  }
  if(building===-4)return this.transplant(x,z)
  if(building===-3)return this.erect(x,z)
  if(building===-2)return this.linkClick(x,z)
  if(building!==null)return this.construct(x,z)
  if(twig&&!this.canPlant(x,z)){
   let best=.34,spot
   for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
    let n=hypot(i*.1,j*.1)
    if(n<best&&this.canPlant(x+i*.1,z+j*.1)){best=n;spot=[x+i*.1,z+j*.1]}
   }
   if(!spot)return notice('在新岛平地种树，树之间要留出空隙')
   ;[x,z]=spot
  }
  if(!twig&&(H(x,z)>.88||sub.v.base[roundLocal(z-sub.lz)*OR.W+roundLocal(x-sub.lx)]>.025))return notice('请把石子投向海面或新岸')
  enqueue({x,z,twig,type:twig?treeType:stoneType});tone(533,.09)
 },
 preview(e){
  const p=this.chosen(e)
  if(!p||!this.active(p.x,p.z))return clearPreview()
  const {x,z}=p,h=H(x,z),r=building===null?twig?.16:sqrt(.65/oreTypes[stoneType].r)*(this.m.wind?1.3:1):building===-3?.587:building<0?.263:plans[building][3]
  let note='',danger=false
  contour.visible=false
  if(building===-4){
   danger=!this.canPlant(x,z);note=danger?'请留出树木间距':'免费移栽'
  }else if(building===-3){
   note=this.checkWonder(x,z);danger=!!note
   if(!danger)note='安放'+OR.wonders[this.world.info(this.origin).i][0]
  }else if(building===-2){
   ;[note,danger]=this.linkPreview(x,z)
  }else if(building!==null){
   const msg=building===-1?'':this.space(x,z,building)
   note=msg||(building===-1?'管理建筑与桥':'安放'+plans[building][0]);danger=!!msg
   if(!msg&&building>=13&&building<=17){
    const q=this.get(x,z),a=x+this.ox-q.x*12,b=z+this.oz-q.z*12,e=this.world.exchange
    note+=' · '+SeaTrade.terrain[e.ground(q,a,b)]+(e.bonus(q,a,b,building)?building===17?' 仓位 +6':' 产量翻倍':'')
   }
  }else if(twig){
   danger=!this.canPlant(x,z);note=danger?'请选新陆地':'种植'+treeNames[treeType]+' · 获得灵木'
  }else if(auto)note='单击定点 · 拖动画圈'
  else if(h>.88)note='已达峰顶'
  else{
   const b=this.world.brush(x+this.ox,z+this.oz,stoneType)
   if(!b){note='选择海面或新岸';danger=true}
   else{
    const turns=max(1,Math.ceil((.026-h)/(this.world.power(stoneType)*this.world.relief(stoneType,h))))
    note=(h<=.025?'约 '+turns+' 趟成陆':'可继续垒高')+(stoneType==='sand'&&h>=-.32&&h<=.105?' · 浅滩增效':stoneType==='basalt'&&h<-.32?' · 深水增效':'')+' · +'+(1+min(6,floor(b.raised/25)))+' 贝'
    let n=0
    if(!mound&&!order)for(const [v,changes]of b.changes){
     for(const [k,,,,emerge]of changes)if(emerge&&n<1500)shoreP.setXYZ(n++,(v.q.x-this.center[0])*12+k%OR.W/10-6,.055,(v.q.z-this.center[1])*12+floor(k/OR.W)/10-6)
    }
    if(n){shoreP.needsUpdate=true;shorePreview.setDrawRange(0,n);contour.visible=true}
   }
  }
  previewRing.position.set(x,max(.042,h+.07),z);previewRing.scale.setScalar(r)
  previewRing.visible=true;previewRing.material.color.setHex(danger?0xff7346:0xffebb2)
  const el=$('#hover');el.hidden=false;el.textContent=note
  el.style.left=min(innerWidth-194,e.clientX+16)+'px';el.style.top=max(10,e.clientY-49)+'px'
 },
 captureZone(recover=false){
  const cells=[],xs=outline.map(v=>v.x),zs=outline.map(v=>v.z)
  const left=max(-180,Math.ceil(min(...xs)*10)),right=min(179,floor(max(...xs)*10))
  const behind=max(-180,Math.ceil(min(...zs)*10)),front=min(179,floor(max(...zs)*10))
  for(let i=behind;i<=front;i++)for(let j=left;j<=right;j++){
   const x=j/10,z=i/10
   if(this.active(x,z)&&this.height(x,z)<=.025&&inside(x,z))cells.push([x,z])
  }
  if(!cells.length){clearZone();if(!recover)notice('请在已开辟的海面围出一片水域');this.save();return true}
  zone={cells,total:cells.length}
  meter.hidden=false;meter.textContent=recover?'已恢复上次圈选 · 点播放继续':'圈选完成 · 准备填海'
  if(!recover&&phase==='idle')nextZone()
  this.save();return true
 },
 // Keep the remaining cells in small bins. A drop can only invalidate
 // bins intersecting its footprint, even for a region spanning nine sectors.
 scoreBin(bin){
  let sumX=0,sumZ=0,score=-Infinity
  const rest=[]
  for(const pt of bin.cells){
   if(this.height(pt[0],pt[1])>.025){zone.left--;continue}
   sumX+=pt[0];sumZ+=pt[1];rest.push(pt)
  }
  bin.cells=rest
  const n=rest.length
  if(!n){zone.bins.delete(bin.id);return}
  sumX/=n;sumZ/=n
  for(const pt of rest){
   const [x,z]=pt,h=this.height(x,z),v=.073*n-hypot(x-sumX,z-sumZ)+.61*h
   if(v>score){score=v;bin.pick=pt}
  }
  bin.score=score
 },
 recountZone(x,z){
  for(let i=floor((x-1.84)*2);i<=floor((x+1.84)*2);i++){
   for(let j=floor((z-1.84)*2);j<=floor((z+1.84)*2);j++){
    const b=zone.bins.get(i*256+j)
    if(b)this.scoreBin(b)
   }
  }
 },
 nextZone(){
  if(!zone.bins){
   zone.bins=new Map();zone.left=zone.cells.length
   for(const pt of zone.cells){
    const id=floor(pt[0]*2)*256+floor(pt[1]*2)
    if(!zone.bins.has(id))zone.bins.set(id,{id,cells:[]})
    zone.bins.get(id).cells.push(pt)
   }
   for(const b of zone.bins.values())this.scoreBin(b)
  }
  if(!zone.bins.size){continuous(false);notice('圈内已全部成陆');tone(1140,.45,.046,1560);return}
  let best=-Infinity,pick
  for(const b of zone.bins.values()){
   const s=b.score-(zone.last ? .12*min(6,abs(b.pick[0]-zone.last[0])+abs(b.pick[1]-zone.last[1])):0)
   if(s>best){best=s;pick=b.pick}
  }
  meter.hidden=false;meter.textContent='圈内成陆 '+floor(100*(1-zone.left/zone.total))+'%　·　跨海域连投'
  zone.last=pick
  const [x,z]=pick;mark(x,z);order={x,z,twig:false,zone:true,type:stoneType}
 }
})


// Sheet chart of the whole voyage. Coordinates are relative to the chart centre, so even
// very distant holdings cost only the number of squares currently on screen.
Object.assign(Archipelago.prototype,{
 map(x=this.center[0],z=this.center[1]){
  const w=this.world
  dialogView('开海舆图','无尽海域 · 已开辟 '+w.tiles.size+' 片',
   '<div class="seaMapTop"><span>拖动查看，点 + 开海</span><div><button class="on" id="jumpIndex" onclick="arch.ports()">航簿</button><button id="mapLess" aria-label="缩小海图">−</button><button id="mapBase">原乡</button><button id="mapHere">驻地</button><button id="mapMore" aria-label="放大海图">+</button></div></div>'+
   '<div class="voyageMap"><canvas id="atlasCanvas" aria-label="无尽海图"></canvas><div id="province"></div></div>'+
   '<div class="seaMapFoot"><span id="mapCash">'+moneyHtml(w.m.wallet)+'</span><button id="mapTrade">航运</button><button onclick="arch.manifest()">查看委托</button><button onclick="panel.close()">回到海面</button></div>',true)
  const c=$('#atlasCanvas'),g=c.getContext('2d')
  const view={x,z,pick:[x,z],s:innerWidth>650?91:75,down:null}
  const thumbs=new Map()
  this.viewMap=view
  const paint=(q,px,pz,d)=>{
   const addr=OR.key(q.x,q.z),near=this.sectors.get(addr),id=addr+(d>44?'f':'s')
   let bitmap=thumbs.get(id)
   if(!bitmap){
    bitmap=document.createElement('canvas');bitmap.width=bitmap.height=60
    const k=bitmap.getContext('2d')
    if(near||d>44){
     const away=near?null:w.info(q),data=near?null:OR.decode(q.delta)
     for(let i=0;i<60;i++)for(let j=0;j<60;j++){
      const index=i*2*OR.W+j*2
      const h=near?near.h.getX(index):OR.seaFloor(away,j/5-6,i/5-6,w.homeFloor)+data[index]/OR.SCALE
      k.fillStyle=h>.44?'#426e55':h>.09?'#88b057':h>0?'#ffde88':h>-.16?'#7fd2b4':h>-.34?'#37a6a0':h>-.57?'#217b80':'#185867'
      k.fillRect(j,i,1,1)
     }
    }else{
     const info=w.info(q);k.fillStyle='#237a79';k.fillRect(0,0,60,60)
     for(let [a,b,r]of info.islands){
      k.beginPath();k.ellipse(30+a*5,30+b*5,4*r,3*r,.4,0,tau);k.fillStyle=OR.climates[info.i][3];k.fill()
     }
    }
    for(const [x,z]of q.lots){k.fillStyle='#ffcf49';k.fillRect(29+x*5,29+z*5,3,3)}
    k.strokeStyle='#f7b95e';k.lineWidth=1.15
    for(const [a,b,c,d]of q.links){k.beginPath();k.moveTo(30+a*5,30+b*5);k.lineTo(30+c*5,30+d*5);k.stroke()}
    if(q.wonder?.length){k.fillStyle='#f6ceea';k.fillRect(27+q.wonder[0]*5,27+q.wonder[1]*5,6,6)}
    if(thumbs.size>195)thumbs.delete(thumbs.keys().next().value)
    thumbs.set(id,bitmap)
   }
   g.drawImage(bitmap,px,pz,d,d)
  }
  const draw=()=>{
   if(!c.isConnected)return
   const a=c.getBoundingClientRect(),cw=a.width,ch=a.height,k=min(devicePixelRatio,2)
   if(!cw||!ch)return
   c.width=roundPx(cw*k);c.height=roundPx(ch*k);g.setTransform(k,0,0,k,0,0)
   const wash=g.createLinearGradient(0,0,0,ch)
   wash.addColorStop(0,'#0a373f');wash.addColorStop(1,'#195761')
   g.fillStyle=wash;g.fillRect(0,0,cw,ch)
   let d=view.s
   const left=view.x-cw/(2*d),top=view.z-ch/(2*d)
   for(let b=floor(top);b<top+ch/d+1;b++)for(let a=floor(left);a<left+cw/d+1;a++){
    let px=(a-.5-left)*d,pz=(b-.5-top)*d
    let q=w.tile(a,b),buy=w.adjacent(a,b),home=a===this.center[0]&&b===this.center[1],sel=a===view.pick[0]&&b===view.pick[1]
    g.save()
    g.beginPath();g.roundRect(px+2,pz+2,d-4,d-4,max(3,d*.105))
    g.fillStyle=buy?'#b6d6ca16':'#b5dcdf08';g.fill()
    g.save();g.clip()
    if(q)paint(q,px,pz,d)
    else{
     g.strokeStyle='#eef5d81a';g.lineWidth=.9
     for(let j=0;j<4;j++){
      g.beginPath();const y=pz+(j+1)*d*.21
      g.moveTo(px,y);g.bezierCurveTo(px+d*.31,y-d*.12,px+d*.63,y+d*.1,px+d,y-d*.016);g.stroke()
     }
    }
    g.restore()
    g.beginPath();g.roundRect(px+2,pz+2,d-4,d-4,max(3,d*.105))
    g.lineWidth=sel?3:home?2:1;g.strokeStyle=sel?'#ffe386':home?'#fff7d7':q?'#ecd49399':buy?'#e8dc9d80':'#ddffff15'
    if(!q&&!sel)g.setLineDash([4,5])
    g.stroke();g.setLineDash([])
    g.textAlign='center';g.textBaseline='middle'
    if(q||buy){
     const x=px+d/2,y=pz+d/2
     if(buy||home||q?.done){
      g.fillStyle=home?'#fff2cb':q?.done?'#ffdc77':'#e6d8a65c'
      g.beginPath();g.arc(x,y-(d>50?d*.106:0),min(14,d*.175),0,tau);g.fill()
      g.fillStyle=home||q?.done?'#164d47':'#fff3ca';g.font='bold '+min(19,d*.29)+'px sans-serif'
      g.fillText(home?'驻':q?.done?'✓':'+',x,y-(d>50?d*.106:0)+.6)
     }
     if(d>50){
      const name=q?w.name(q):OR.climates[OR.biome(a,b,w.m.seed)][0]
      if(q?.starred){g.fillStyle='#ffdf69';g.font='bold 13px sans-serif';g.fillText('★',px+14,pz+14)}
      g.shadowBlur=4;g.shadowColor='#061e23'
      g.fillStyle=sel?'#ffe599':q?'#fff9db':'#bddbd4'
      g.font='bold '+min(17,d*.19)+'px KaiTi,serif'
      g.fillText(name,x,pz+d*.77,d*.866)
     }
    }
    if(q?.lit)this.paintLamp(g,q,px,pz,d)
    g.restore()
   }
   this.drawTradeLines(g,view,left,top,d)
  }
  const describe=()=>{
   const [x,z]=view.pick,q=w.tile(x,z),info=w.describe(x,z),c=OR.climates[info.i],isHere=x===this.center[0]&&z===this.center[1],cost=w.price(),afford=w.funds(cost)
   $('#mapTrade').onclick=()=>this.market(q||this.origin)
   const rows=q?'<p>'+q.trees.length+' 棵树　'+(q.lots.length+q.links.length)+' 件营造<br>'+q.drops+' 次投石　'+(q.lit?'灯路已通':q.done?'三愿圆满':w.objectives(q).filter(a=>a[0]).length+' / 3 愿')+'</p>':
    '<div class="mapPrice"><small>开海所需</small>'+moneyHtml(cost)+'</div>'
   $('#province').innerHTML='<small>'+this.coord(x,z)+'　·　'+c[1]+'</small><h3>'+(q?w.name(q):info.name)+'</h3><p class="blurb">'+ (q?.alias?info.name+' · ':'')+c[4]+'</p><small class="portType">产'+SeaTrade.goods[w.exchange.special({x,z})]+' · 求'+SeaTrade.goods[w.exchange.wants({x,z})]+'</small>'+rows+
    '<button class="on" id="openSector" '+(!q&&!afford?'disabled':'')+'>'+(q?(isHere?'回到驻地':'移驻此地'):afford?'开辟并前往':'资源不足')+'</button>'+
    (q?'<div class="addressActions"><button id="pinSpot">'+(q.starred?'★ 已收藏':'☆ 收藏')+'</button><button id="renameSpot">命名</button></div>':'')+
    (!q&&!afford?'<p class="hint">填海得贝，种树得木。也可等候下一潮。</p>':'')
   if(q){
    $('#pinSpot').onclick=()=>{q.starred=!q.starred;w.mark(q);this.save();describe();draw()}
    $('#renameSpot').onclick=()=>this.rename(q)
   }
   $('#openSector').onclick=()=>{
    if(!q){
     const why=w.unlock(x,z)
     if(why)return notice(why)
     if(phase!=='idle'||mound)this.refill()
     this.save()
    }
    if(isHere)panel.close()
    else {this.setHome(x,z);Score.cue(3,25)}
   }
  }
  function roundPx(v){return Math.round(v)}
  const pos=e=>{const r=c.getBoundingClientRect();return [e.clientX-r.left-r.width*.5,e.clientY-r.top-r.height*.5]}
  c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);view.down=[...pos(e),view.x,view.z,e.pointerId]}
  c.onpointermove=e=>{
   if(!view.down||view.down[4]!==e.pointerId)return
   const [x,z]=pos(e),[a,b,u,v]=view.down
   view.x=u-(x-a)/view.s;view.z=v-(z-b)/view.s;draw()
  }
  c.onpointerup=e=>{
   if(!view.down)return
   const [x,z]=pos(e),[a,b]=view.down;view.down=null
   if(hypot(x-a,z-b)>7)return
   const u=roundPx(view.x+x/view.s),v=roundPx(view.z+z/view.s)
   if(!w.tile(u,v)&&!w.adjacent(u,v))return
   view.pick=[u,v];describe();draw()
  }
  c.onpointercancel=()=>view.down=null
  const zoomBy=v=>{view.s=clamp(view.s*v,18,149);draw()}
  c.onwheel=e=>{e.preventDefault();zoomBy(exp(-e.deltaY*.0014))}
  $('#mapLess').onclick=()=>zoomBy(.73)
  $('#mapMore').onclick=()=>zoomBy(1.37)
  const focus=(a,b)=>{view.x=a;view.z=b;view.pick=[a,b];describe();draw()}
  $('#mapBase').onclick=()=>focus(0,0)
  $('#mapHere').onclick=()=>focus(...this.center)
  describe();draw()
  const watch=new ResizeObserver(()=>{if(c.isConnected&&panel.open)draw();else watch.disconnect()})
  watch.observe(c)
 },
 manifest(){
  const w=this.world,m=this.m,q=this.origin,info=w.info(q),o=w.order(),n=30-floor(m.rot)
  const rows=w.objectives(q).map(([met,label,v,k])=>'<section class="'+(met?'met':'')+'">'+(met?'◆ ':'◇ ')+label+'　'+v+' / '+k+'</section>').join('')
  const visited=new Set([...w.tiles.values()].map(u=>OR.biome(u.x,u.z,m.seed)))
  const types=OR.climates.map((c,i)=>'<span class="'+(visited.has(i)?'found':'')+'">'+c[0]+'</span>').join('')
  dialogView('海域志','无尽 · '+info.name+'　'+this.coord(q.x,q.z),
   '<div class="valueStrip">'+moneyHtml(m.wallet)+'<span>每潮 +'+moneyWords(w.income())+'</span></div>'+
   '<p class="hint">下次补给还需在海面活动 '+n+' 秒。每潮 30 秒。投石和种树也会获得资源。</p>'+
   this.rankCard()+'<h3>驻地三愿</h3><div class="rules">'+rows+'</div><p class="hint">'+(q.done?'本区已圆满。':'填起三处彩色光圈、完成三愿可得 22 潮贝和 6 灵木。')+'</p>'+
   (q.done?this.wonderCard()+this.lampCard():'')+'<h3>行旅委托 · '+o.name+'</h3><p>完成 '+o.goal+o.unit+'　'+o.now+' / '+o.goal+'<br>自动奖励 '+moneyWords(o.pay)+'</p>'+
   '<div class="actions"><button id="changeOrder" onclick="arch.world.skip();arch.refresh();arch.save();arch.manifest()">换一份委托</button><button onclick="arch.map()">开海</button><button class="on" onclick="panel.close()">继续建设</button></div>'+
   '<p class="hint">更换后只重置当前委托的进度，已获奖励保留。</p><h3>山海足迹</h3><div class="provinceChips">'+types+'</div>'+
   '<p class="summary">商埠 '+w.markets.size+' 处　每潮贡献 '+(2*w.markets.size)+' 贝和 '+w.markets.size+' 木<br>已开海 '+w.tiles.size+' 片　圆满 '+m.completed+' 片　海印 '+m.discovery+' 枚<br>完成委托 '+m.orders+' 份　唤龙 '+m.dragon+' 次　声望 '+m.score+'</p>'+
   (m.history.length?'<details><summary>近期记事</summary><div id="oldLog"></div></details>':''))
  if($('#oldLog'))for(const s of m.history){let row=document.createElement('p');row.textContent=s;$('#oldLog').appendChild(row)}
 },
 book(){
  dialogView('山海册','无尽 · 行旅纪事',
   '<p class="summary">已开辟 '+this.world.tiles.size+' 片海域，投石 '+this.m.drops+' 次，种下 '+this.m.grove+' 棵树，累计营造 '+this.m.build+' 件景物。</p>'+
   Annals.entry()+
   coastLeaf()+
   '<button class="discover" onclick="arch.logbook()">'+badge('compass')+'七海长卷　'+this.world.jewels.size+' / 7　›</button>'+
   '<button class="discover" onclick="arch.market()">'+badge('junk')+'港务司　岛屿经营与贸易　›</button>'+
   '<button class="discover" onclick="openWardrobe()">'+badge('bird')+'百鸟同行　伙伴与精卫羽饰　›</button>'+
   '<button class="discover" onclick="arch.market(arch.origin,4)">'+badge('feather')+'海盟　接取海契与羽印　›</button>'+
   this.lampCard()+'<button class="discover" onclick="showAtlas()">'+badge('leaf')+'生灵图鉴　'+seenCount()+' / '+bestiary.length+'　›</button>'+
   '<details open><summary>如何开海</summary><section>每次有效投石都可得潮贝，露出新岸越多，所得越多。种树可得灵木。每 30 秒会获得潮汐补给，渔灯埠和木作坊能提高产量。<br>点击「开海」选择已知海域旁的加号。新旧海域直接拼接，可以跨界修堤。拖动地图查看远方，点击已有海域即可移驻。「航簿」支持收藏与搜索，选择海域还能为它起名。'+(touchControls?.matches?'单指移图，双指一起拖动绕当前视野中心旋转，捏合或张开手指调整远近。':'左键拖动平移。指向想看的位置，右键拖动绕此处旋转，滚轮缩放。')+'</section></details>'+
   '<details><summary>双港通商与用地</summary><section>在不同海域填出新岸，各建一个渔灯埠。点「航运」安排来回货物。卖货直接赚贝，入仓可用于商单和居民生活。每区的仓库独立，扩建货栈可增容。航线取道已开辟的水面，若被桥或堤坝拦住，可以免费移动渔灯埠或另开海路。<br>石子地的货栈能多存货。海沙在浅滩铺得更宽，适合晒盐。玄石适合深水垒峰与青瓷窑。织锦坊和茶寮分别靠近碧桃和青松可以增产。</section></details>'+
   '<details><summary>营造与应龙</summary><section>营造景物和工坊需要资源。将工坊升到三阶，可以提高整个世界的产量或能力。点营造中的「布局管理」再点建筑可旋转、搬迁、升级或回收，点树木可移栽、换树种。飞虹栈桥连接两岸。桥的起点海域内同时拥有渔灯埠和另一种工坊时，商船开航，每潮额外得到 2 贝和 1 木。每次投石积蓄龙息，唤龙后连续三颗石子更强、范围更大。</section></details>'+
   '<div class="actions"><button onclick="arch.map()">开海舆图</button><button onclick="arch.manifest()">委托与海域志</button><button onclick="arch.plans()">营造</button><button onclick="openCharts()">海图</button><button onclick="photo()">保存风景</button><button onclick="arch.export()">导出世界</button><button onclick="arch.import()">导入世界</button><button class="on" onclick="panel.close()">返回山海</button></div>'+
   '<p class="hint">'+(trialHarbor?'这里是独立保存的双港试航。重开试航可恢复初始双港，正式无尽进度保留。':'无尽海域保存于当前浏览器，与双港试航各有一份存档。')+'迁移设备、清理数据或更换文件位置前，请先导出世界。可扩展范围受设备与浏览器存储空间限制。</p>')
 },
 export(){
  this.save()
  const payload=JSON.stringify({...this.world.data(),medals:stamps,atlas:discovered,feathers:FeatherPath.exportRecord()})
  download(new Blob([payload],{type:'application/json'}),'有鸟焉-V1.7-'+(trialHarbor?'双港试航':'无尽海域')+'-'+this.world.tiles.size+'区.json')
 },
 import(){
  const picker=document.createElement('input');picker.type='file';picker.accept='.json'
  picker.onchange=async()=>{
   const file=picker.files[0]
   if(!file)return
   try{
    const data=JSON.parse(await file.text()),world=new OR.Realm(0,homeFloor,data)
    if(!confirm('将导入 '+world.tiles.size+' 片海域，替换当前无尽世界。继续吗？'))return
    this.pauseSave=true
    if(await TideStore.replace(world)){mergeCollection(data);location.reload()}
    else{this.pauseSave=false;alert('未能写入。请确认浏览器有足够的本地存储空间。')}
   }catch{alert('未能导入，请选择完整的无尽海域 JSON 存档。')}
  }
  picker.click()
 },
 async reset(){
  if(!confirm(trialHarbor?'重置双港试航并恢复初始港区吗？正式无尽海域不会受影响。':'将清空全部 '+this.world.tiles.size+' 片无尽海域并重新开始。请先导出要保留的世界。确认重开？'))return
  this.pauseSave=true
  const fresh=new OR.Realm(Math.floor(Math.random()*4294967295),homeFloor)
  if(trialHarbor)seedHarbor(fresh)
  if(await TideStore.replace(fresh))location.reload()
  else{this.pauseSave=false;alert('重开失败，请先导出当前世界。')}
 }
})


// A purchased workshop is a persistent lot, not a consumable. Moving and turning it
// are free. Its production and upgrade level follow it between neighbouring shores.
Object.assign(Archipelago.prototype,{
 plans(){
  const w=this.world,m=this.m,n=starSum()
  const tab=(p,k)=>{
   const [name,caption,stars,r,tag]=p,cost=w.cost(k),unlocked=k>=7||stars<=n
   const desc=k<7?caption:OR.works[k-7][3]
   return '<button class="craftCard" data-work="'+k+'" '+(!unlocked||!w.funds(cost)?'disabled':'onclick="arch.choose('+k+')"')+'>'+portrait(tag)+'<span><b>'+name+'</b><small>'+(unlocked?desc:'试炼 '+stars+' 星解锁')+'</small>'+(unlocked?moneyHtml(cost):'')+'</span></button>'
  }
  dialogView('岛上营造','无尽海域 · 选址营建',
   '<div class="valueStrip">'+moneyHtml(m.wallet)+'<button class="on" id="startLink" onclick="arch.selectLink()">飞虹栈桥</button><button id="manageWork" onclick="arch.choose(-1)">布局管理</button></div>'+
   '<p class="hint">点击新陆地安放，工坊可升至三阶。点「布局管理」再点建筑或树木即可调整。选「飞虹栈桥」依次点两岸。桥的起点海域有渔灯埠和另一种工坊，就能开通商埠。</p>'+
   '<h3>港口与工坊</h3><div class="quickShop"><button onclick="arch.townList()">营建簿 · 查看升级外观</button><button onclick="openWardrobe()">伙伴和羽饰</button></div><div class="buildGrid">'+plans.slice(7,13).map((p,i)=>tab(p,i+7)).join('')+'</div>'+
   '<div class="townHeading"><h3>岛屿经营</h3><button class="on" onclick="arch.market()">港务司　›</button></div><div class="buildGrid">'+plans.slice(13,21).map((p,i)=>tab(p,i+13)).join('')+'</div><div class="townHeading"><h3>珠漆与海盟</h3><button onclick="arch.market(arch.origin,4)">海契　›</button></div><div class="buildGrid">'+plans.slice(21).map((p,i)=>tab(p,i+21)).join('')+'</div>'+
   this.wonderCard()+this.lampCard()+'<h3 style="margin:18px 0 8px">山海景物</h3><div class="buildGrid">'+plans.slice(0,7).map(tab).join('')+'</div>'+
   '<div class="actions"><button onclick="openCharts()">试炼收星</button><button onclick="arch.manifest()">产出与委托</button><button onclick="panel.close()">回到海面</button></div>',true)
 },
 choose(k,ref=null){
  panel.close()
  if(watch||follow||this.chasing)$('#home').click()
  material(false)
  this.moving=ref
  building=k
  $('#build').classList.add('on');$('#rock').classList.remove('on')
  $('#tip').textContent=k===-4?'移栽 · 选择新陆地，点营造取消':k===-3?'在驻地的新岸上选择奇观位置':k===-2?this.bridgeLabel():k===-1?'点建筑、桥或树木，管理布局':(ref?'移动':'放置')+plans[k][0]+' · 选择填出的陆地，点营造取消'
 },
 space(x,z,k){
  const s=this.active(x,z)
  if(!s||H(x,z)<.032||!this.raised(s,x,z))return '请先在此处填出陆地'
  if(s.q.lots.length>=60&&this.moving?.q!==s.q)return '本区已有 60 件，可在别处安放'
  let r=plans[k][3]
  if(this.landmarks.some(l=>hypot(l.x-x,l.z-z)<r+.61))return '请避开本地奇观'
  if(this.roads.some(road=>segmentGap(x,z,...road.ends)<r+.16))return '请避开栈桥'
  if(plants.some(([a,b])=>hypot(x-a,z-b)<r+.09))return '这里离树木太近'
  if(lots.some(([a,b,t],i)=>this.buildRefs[i]!==this.moving&&hypot(x-a,z-b)<r+plans[t][3]))return '请留出建筑间距'
  for(let j=0;j<8;j++){
   const u=x+.56*r*cos(j*PI/4),v=z+.56*r*sin(j*PI/4)
   if(H(u,v)<.004)return '岛面不足，再补一颗海沙'
  }
  return ''
 },
 construct(x,z){
  if(phase!=='idle'||mound)return notice('等精卫落稳后再安放')
  const msg=this.space(x,z,building)
  if(msg)return notice(msg)
  const q=this.get(x,z),a=x+this.ox,b=z+this.oz
  const ref=this.moving
  if(ref){
   const [obj]=ref.q.lots.splice(ref.i,1)
   obj[0]=a-q.x*12;obj[1]=b-q.z*12;obj[3]=yaw%tau
   q.lots.push(obj)
   this.world.mark(ref.q);this.world.mark(q);this.world.trade(ref.q);this.world.trade(q);this.world.check(q)
  }else if(!this.world.build(a,b,building,yaw%tau))return notice('资源不足，先填海或种树')
  const title=plans[building][0]
  this.moving=null;this.syncBuildings();material(false);this.save()
  this.floatReward(x,z,(ref?'已搬迁':'建成')+' · '+title);tone(715,.25,.04,1300)
 },
 inspect(e){
  const p=point(e)
  const monument=this.landmarks.find(l=>ray.intersectObject(l.model,true).some(hit=>hit.object.isMesh)||p&&hypot(p.x-l.x,p.z-l.z)<.48)
  if(monument)return this.editWonder(monument)
  const road=ray.intersectObjects(this.roads.map(r=>r.model),false)[0]
  const hit=ray.intersectObjects(models,false)[0]
  if(road&&(!hit||road.distance<hit.distance))return this.manageLink(this.roads.find(r=>r.model===road.object))
  if(!p&&!hit)return
  if(!hit&&p){
   const i=this.treeHit(p)
   if(i>=0)return this.editTree(i)
  }
  let id=hit?models.indexOf(hit.object):-1
  if(id===-1){
   let d=.62
   lots.forEach(([a,b],i)=>{const val=hypot(p.x-a,p.z-b);if(val<d){d=val;id=i}})
  }
  if(id<0){
   const near=this.roads.find(r=>segmentGap(p.x,p.z,...r.ends)<.358)
   return near?this.manageLink(near):notice('请点选景物、栈桥或栽种的树木')
  }
  this.manage(id)
 },
 manage(id){
  const ref=this.buildRefs[id]
  if(!ref)return
  const {q,i}=ref,rec=q.lots[i],[x,z,k,a,rank]=rec,plan=plans[k],cost=this.world.cost(k,rank+1)
  const description=k===7?'开启本岛航运，每潮生产本地特产。升级可增加泊位或载重，跨岛贸易需要两处渔灯埠。':k>=13?this.world.exchange.detail(q,k,rank):k>=7?OR.works[k-7][3]+'。所有海域的同类工坊会共同生效，等级越高效果越强。':plan[1]
  const next=k>=7&&rank<3?'<button class="on" id="upgradeLot" '+(this.world.funds(cost)?'':'disabled')+'>升级至'+['一','二','三'][rank]+'阶 '+moneyHtml(cost)+'</button>':''
  dialogView(plan[0]+(k>=7?' · '+['一','二','三'][rank-1]+'阶':''),this.world.info(q).name+' · 营造管理',
   '<div class="gift">'+portrait(plan[4])+'<span>'+description+'</span></div><p>现有 '+moneyHtml(this.m.wallet)+'</p>'+
   '<div class="actions">'+next+(k===7||k>=13?'<button id="lotMarket">港务司</button>':'')+'<button id="turnLot">旋转 45°</button><button id="moveLot">搬迁</button><button id="salvage">回收 '+moneyHtml(this.world.refund(rec))+'</button><button id="closeManage">完成</button></div>'+
   (k>=7?'<button class="discover" id="viewRanks" onclick="arch.townList(arch.buildRefs['+id+'].q,'+i+')">三阶外观　·　'+lotStages[k-7].join('　›　')+'</button>':'')+
   '<p class="hint">旋转和搬迁免费，回收返还约一半建造与升级消耗。</p>')
  const refresh=()=>{this.syncBuildings();this.refresh();this.save()}
  if($('#lotMarket'))$('#lotMarket').onclick=()=>this.market(q)
  if(next)$('#upgradeLot').onclick=()=>{
   if(this.world.upgrade(q,i)){tone(780,.34,.044,1480);refresh();this.manage(id)}
  }
  $('#turnLot').onclick=()=>{rec[3]=(a+PI/4)%tau;this.world.mark(q);refresh();this.manage(id)}
  $('#moveLot').onclick=()=>this.choose(k,ref)
  $('#salvage').onclick=()=>{
   if(!confirm('回收'+plan[0]+'，获得 '+moneyWords(this.world.refund(rec))+'？'))return
   this.world.retire(q,i);panel.close();refresh();material(false)
  }
  $('#closeManage').onclick=()=>{panel.close();material(false)}
 }
})

