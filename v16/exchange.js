// The harbor trial has its own save slot, so it can be played and reset independently.
symbols.junk='<path d="M3 15q9 3 18-1l-4 5H7ZM11 3v12m0-11Q6 7 5 13l6-1m2-6q4 1 5 6h-5M3 21q4-2 8 0t9 0"/>'
function trialCard(){
 return `<button id="toHarbor" onclick="goMap('harbor')">${badge('junk')}<span><b>双港试航</b><small>两岛已通航 · 接海契，试羽饰，带伙伴出发</small></span><em>${trialHarbor?'当前海域':'V1.6　›'}</em></button>`
}
function seedHarbor(w){
 w.m.seed=41702
 w.give(730,252);w.unlock(1,0)
 const a=w.tile(0,0),b=w.tile(1,0)
 const land=(x,z,mat='sand',goal=.078)=>{
  for(let j=0;j<4&&w.at(x,z)<goal;j++){
   const p=w.brush(x,z,mat)
   if(p)w.commit(p)
  }
 }
 // Foundations are raised through the regular material rules.
 const lots=[[3.26,.61,7],[2.12,.13,13],[2.29,1.36,18],[1.19,1.09,17,'rock'],
  [3.28,-.64,19],[1.34,-.68,20],[8.51,.34,7],[9.55,.93,14],[9.49,-.21,15],
  [10.53,.54,20],[10.56,1.74,16,'basalt'],[8.64,1.58,17,'rock'],
  [1.89,2.94,21],[3.15,2.98,24],[.19,1.54,26],[10.25,2.93,22],[8.87,2.96,23],[11.66,1.56,25]]
 for(const [x,z,,k]of lots)land(x,z,k)
 const woods=[[2.44,-.89,'pine'],[1.71,1.94,'maple'],[.73,.23,'cherry'],[3.01,1.95,'pine'],[3.58,1.44,'maple'],[8.5,-.54,'cherry'],[9.77,1.82,'cherry'],[10.23,-.42,'pine'],[11.26,1.32,'maple'],[9.11,2.15,'cherry'],[11.41,.31,'pine']]
 for(const [x,z,k]of woods){land(x,z);w.plant(x,z,k)}
 for(const [x,z,k]of lots)w.build(x,z,k,x>6?-.29:.21)
 for(const [q,k,n]of [[a,17,2],[a,21,2],[b,16,2],[b,15,3]])for(let j=1;j<n;j++)w.upgrade(q,q.lots.findIndex(t=>t[2]===k))
 const e=w.exchange
 Guild.equip(e,1,[1,1,1])
 a.port.stock=[9,1,0,0,3,0,0];b.port.stock=[0,7,5,1,2,1,0]
 a.port.auto=true;a.port.keep=5
 e.commission(a,b,0,1,true,true)
 if(e.routes[0])e.routes[0].progress=.26
 w.m.wallet=[82,28];w.m.rot=12;w.messages.length=0
}
const cargoPaint=[
 '<path d="M4 26 13 8l7 10 4-5 9 13-15 5Z" fill="#fff5d2"/><path d="m13 8 2 16 5-6m4-5 1 12 8 1" fill="#a3cabc"/><path d="m2 24 16 4 16-4-4 6-12 4-13-4Z" fill="#b77239"/>',
 '<path d="m4 26 3-13 19-7 5 14-6 9-16 3Z" fill="#dc5135"/><path d="m8 15 16-6 5 12-16 6Z" fill="#f29456"/><path d="m17 13 6 3-2 6-7-3Z" fill="#ffdf8a"/><path d="M9 24c-6 0-7 10 1 9s4-10-1-9Z" fill="#ffdda1"/>',
 '<path d="M14 28Q-1 20 6 6q14 1 11 18Q13 6 32 3q3 23-14 24" fill="#50a681"/><path d="m7 9 9 16L28 8" fill="none" stroke="#ffecb2" stroke-width="2"/><path d="m4 23 30-2-8 11H13Z" fill="#cca360"/>',
 '<path d="M12 4h12l-2 8q16 9 2 20H12Q-2 22 14 12Z" fill="#51bdb6"/><path d="M11 5h14M13 12h10M10 30h16" stroke="#fada89" stroke-width="3"/><path d="M9 21q10-7 18 0-6 7-18 0" fill="#daf2dc"/><path d="M11 19q3-3 5-3" fill="none" stroke="#fff5d4" stroke-width="2"/>',
 '<path d="M3 17 6 8l7 4 5-9 5 9 7-4 3 12-8 11H10Z" fill="#b47ea2"/><path d="M4 19q13 8 28 0l-6 9-8 4-9-4Z" fill="#efa898"/><circle cx="18" cy="18" r="9" fill="#faefdf"/><path d="M12 18q2 7 12 3-7 8-12-3" fill="#69cabc"/><circle cx="15" cy="14" r="3" fill="white"/>',
 '<path d="M8 7h20l4 13-3 11H7L4 20Z" fill="#a94624"/><path d="M5 13h26v5H5ZM6 26h24v4H6Z" fill="#f0b553"/><ellipse cx="18" cy="8" rx="10" ry="5" fill="#c89755"/><ellipse cx="18" cy="8" rx="7" ry="3" fill="#401b25"/><path d="M18 12q-9 11 0 11t0-11" fill="#532b24"/>',
 '<path d="m3 11 14-7 16 7v16l-14 6L3 26Z" fill="#993826"/><path d="m3 11 16 6 14-6v6l-14 6-16-6z" fill="#173c43"/><path d="M3 17l16 6 14-6M19 17v16" fill="none" stroke="#f0be64" stroke-width="2"/><path d="m11 10 6-3 7 3-6 4Z" fill="#8cdfd5"/><circle cx="18" cy="23" r="4" fill="#fff3b8"/>'
]
function itemArt(i){
 return `<svg class="ware" viewBox="0 0 36 36" aria-hidden="true"><g stroke="#654e3488" stroke-width="1" stroke-linejoin="round">${cargoPaint[i]}</g></svg>`
}
function harborEtching(){
 return `<svg viewBox="0 0 490 136" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
 <defs><linearGradient id="sunMist" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ffeabe"/><stop offset="1" stop-color="#fa9959"/></linearGradient><linearGradient id="hpFade"><stop stop-color="#296862" stop-opacity="0"/><stop offset="1" stop-color="#92c4a9"/></linearGradient></defs>
 <path d="M0 0h490v95H0z" fill="url(#hpFade)"/>
 <circle cx="368" cy="57" r="38" fill="url(#sunMist)"/>
 <g fill="#f8eac5" opacity=".52"><path d="M210 46q35-3 47-1 12-9 27-8 12-20 34-4 17 0 20 5l40 3zM357 28l41-6 22 1 19-7 25 2 26 9z"/></g>
 <path fill="#487f72" d="M32 88q109-12 115-20l17-1 31-22 7 5 12-10 22 12 8 10 13-3 24 16 72 9 71-24 39-22 27-4v63H32Z"/>
 <path fill="#205a56" d="m122 94 79-13 45-19 13-9 16 6 18 17 23 6 32 12 49-19 34-6 14-12 25-9 20 4v50Z"/>
 <path fill="#144748" d="m0 95 144-3 26-15 37-12 26 13 32 2 13 15 103 1 51-18 27-9 31 4v31H0Z"/>
 <path d="M0 98h490v38H0z" fill="#1a5556"/>
 <g fill="none" stroke-linecap="round">${Array.from({length:46},(_,i)=>`<path d="M${76+(i*113)%401} ${100+i*71%34}h${5+i*17%36}" stroke="${i%4?'#98d1b8':'#f4d08b'}" opacity="${.17+i%5*.09}"/>`).join('')}</g>
 <g fill="#123f41"><path d="M428 82V41h21v38M417 46l16-6 5-14 6 14 16 6-20 2ZM419 57l12-6h15l13 6-20 2ZM415 68l16-6h14l16 6Z"/><path d="M467 71 469 35l-11 15 7-1-13 12 16-4-3 18m9-7 6-41 4 14 6 8-3 17Z"/></g>
 <path fill="#f6bd56" d="M433 49h3v5h-3zm7 0h3v5h-3zm-7 11h3v5h-3zm7 0h3v5h-3z"/>
 <g stroke="#123f41" stroke-width="2" fill="none"><path d="M247 25q8-1 12 5 4-6 12-8M272 15q6 1 9 5 3-5 9-6M388 45q6-4 12 0 2-7 9-8"/></g>
 <g transform="translate(0 4)"><path fill="#122f34" d="M247 92q59 7 114-2l-15 14h-78zM267 89v-9h21v14h-21z"/><path stroke="#edb762" fill="none" stroke-width="2" d="M251 95q54 8 106-1"/>
 <path d="M308 96V12m30 81V46m-73 46 43-70 46 70" stroke="#562f28" stroke-width="2" fill="none"/>
 <path fill="#c64328" d="m311 21q-35 15-40 58l54-3-4-39zm25 29q21 12 19 35l-26-3z"/>
 <path fill="#ff9360" d="m307 24-20 31-16 24q5-39 36-55m30 29 12 30-18-2Z"/>
 <path fill="none" stroke="#803629" stroke-width="1.7" d="m290 36 30 1m-39 10 41 2m-46 8 47 3m-51 8h52m9-2 17 2m-19 5 22 3"/>
 <path d="M308 12q-15-4-28 5 16-1 28 2" fill="#d74a31"/><circle cx="302" cy="53" r="6" fill="#ffda82"/></g>
 </svg>`
}
function seaOption(val,chosen,text){return `<option value="${val}"${val===chosen?' selected':''}>${text}</option>`}
function townSelect(arch,q,choices,ident){
 const w=arch.world
 return `<select id="${ident}" aria-label="${ident==='portSelect'?'管理岛屿':'目的港'}">${choices.map(t=>seaOption(SeaTrade.id(t),SeaTrade.id(q),w.name(t)+' · '+arch.coord(t.x,t.z))).join('')}</select>`
}
Object.assign(Archipelago.prototype,{
 tradeSignal(){
  const e=this.world.exchange,el=$('#tradeDesk em')
  const ready=e.ports().filter(q=>e.order(q).ready).length,blocked=e.routes.some(r=>e.charts.get(r.id)?.msg)
  el.hidden=!ready&&!blocked;el.textContent=blocked?'!':ready>9?'9+':ready
  $('#tradeDesk').title=blocked?'航道受阻 · 前往港务司':ready?ready+' 份商单可交付':'岛屿经营与航线'
 },
 market(q=this.origin,tab=0,flash=''){
  const w=this.world,e=w.exchange,t=e.town(q),b=e.b,{goods,id}=SeaTrade,special=e.special(q),want=e.wants(q)
  const list=[...new Set([this.origin,q,...e.ports(),...[...e.towns.keys()].map(k=>e.get(k))])]
  e.resurvey()
  const top=`<div class="harbor">
   <div class="harborBand">${harborEtching()}<div><small>第 ${this.m.cycles+1} 潮　·　${SeaTrade.seasons[e.season]}</small><strong>${w.name(q)}</strong>
    <span>${t.pier?SeaTrade.ranks[q.port.rank]+'　·　':''}特产 ${goods[special]}　·　求购 ${goods[want]}</span></div></div>
   <div class="harborNav">${townSelect(this,q,list,'portSelect')}<div class="wharfTabs">${['经营','航线','商单','账簿','海盟','同行'].map((n,i)=>`<button class="${i===tab?'on':''}" data-port-tab="${i}">${n}</button>`).join('')}</div></div>
   ${flash?`<div class="dockFlash" role="status">${flash}</div>`:''}`
  const title=trialHarbor?'双港试航 · 独立存档':'无尽海域 · 百鸟归帆'
  const body=[()=>this.portOverview(q),()=>this.lanes(q),()=>this.ordersPage(q),()=>this.ledger(q),()=>this.leaguePage(q),()=>this.wardrobePage(q)][tab]()
  dialogView('港务司',title,top+body+`<div class="dockFoot"><span>${moneyHtml(w.m.wallet)}<small>　${30-floor(w.m.rot)} 秒后涨潮</small></span><button id="portLocate">${q===this.origin?'返回海面':'移驻此岛'}</button></div></div>`,true)
  const redraw=(i=tab,s='')=>this.market(q,i,s)
  const update=(s='',i=tab)=>{this.refresh();this.save();redraw(i,s)}
  const act=(selector,fn)=>{const el=$(selector);if(el)el.onclick=fn}
  const each=(key,fn)=>{for(const el of panel.querySelectorAll('['+key+']'))el.onclick=()=>fn(el.getAttribute(key),el)}
  $('#portSelect').onchange=ev=>this.market(e.get(ev.target.value),tab)
  $('#portLocate').onclick=()=>q===this.origin?panel.close():this.setHome(q.x,q.z)
  each('data-port-tab',v=>redraw(+v))
  this.wireGuild(q,tab,update,redraw,act,each)
  each('data-dock',k=>this.market(e.get(k),0))
  each('data-order',k=>{const dest=e.get(k);if(e.fulfill(dest)){tone(804,.3,.04,1270);update(b.ledger[0])}})
  each('data-local',v=>{
   const amount=min(q.port.stock[+v],3)
   if(e.sell(q,+v,amount))update(b.ledger[0])
  })
  each('data-town',k=>{
   if(q!==this.origin){
    if(phase!=='idle'||mound)return redraw(tab,'等精卫返航后即可移驻营造')
    this.setHome(q.x,q.z)
   }
   this.choose(+k)
  })
  each('data-amend',v=>{const r=e.routes.find(r=>r.id===+v);this.planLane(e.get(r.a),r)})
  act('#prioritizeOrder',()=>{q.port.priority=!q.port.priority;w.mark(q);update(q.port.priority?'商单和港口进阶所需的货物将优先留仓。':'允许船队、海市和居民使用全部库存。')})
  act('#promotePort',()=>{if(e.promote(q)){this.syncBuildings();tone(721,.38,.05,1204);update(b.ledger[0])}})
  each('data-stop',v=>{
   const r=e.routes.find(r=>r.id===+v)
   r.paused=!r.paused;update(r.paused?'已停航，在途货物留在船上。':'已恢复航行。')
  })
  each('data-loop',v=>{const r=e.routes.find(r=>r.id===+v);r.loop=!r.loop;update()})
  each('data-chase',v=>this.visitShip(e.routes.find(r=>r.id===+v)))
  each('data-recall',v=>{
   const r=e.routes.find(r=>r.id===+v)
   if(confirm('撤销航线？未交付的货物会退回装货岛，开航费用不退。')){e.close(r);update('已撤线，未交付的货物已退回。')}
  })
  act('#newLane',()=>this.planLane(q))
  act('#priceScout',()=>this.quotations(q))
  act('#myOrders',()=>redraw(2))
  act('#myLanes',()=>redraw(1))
  act('#sellAuto',()=>{q.port.auto=!q.port.auto;w.mark(q);update()})
  act('#harborStock',()=>this.market(q))
  if($('#reserve'))$('#reserve').onchange=ev=>{q.port.keep=+ev.target.value;w.mark(q);update('已调整海市留仓量。')}
 },

 portOverview(q){
  const w=this.world,e=w.exchange,t=e.town(q),p=q.port,prod=e.production(q),{goods}=SeaTrade,ports=e.ports()
  const shortcut=(k,label)=>`<button data-town="${k}" ${w.funds(w.cost(k))?'':'disabled'}>${label} ${moneyHtml(w.cost(k))}</button>`
  const guide=!t.pier?`<div class="dockGuide">${portrait('harbor')}<div><b>先建一座渔灯埠</b><p>在新岸上建埠，每潮就有特产入仓。在另一片海域也建埠，即可让商船往返。两岸记得留出水路。</p><div class="wharfButtons">${shortcut(7,'建渔灯埠')}<button onclick="arch.map()">开辟邻海</button>${!trialHarbor?`<button class="on" onclick="goMap('harbor')">双港试航</button>`:''}</div></div></div>`:
   ports.length<2?`<div class="dockGuide">${portrait('shipwright')}<div><b>下一站，开辟一座邻岛</b><p>移驻另一片海域，再建一处渔灯埠。东边的桃花汀需要海盐，可以带回云锦。</p><div class="wharfButtons"><button class="on" onclick="arch.map()">前往海图</button></div></div></div>`:''
  const stock=goods.map((name,i)=>{
   const n=p?.stock[i]||0,label=i===e.special(q)?'特产':i===e.wants(q)?'求购':''
   return `<div class="warehouseItem">
   <div>${itemArt(i)}<b>${name}</b>${label?`<small>${label}</small>`:''}</div>
   <div class="stockNum">${n}<small> / ${t.capacity} 箱</small></div>
   <div class="stockBar"><i style="width:${min(100,100*n/t.capacity)}%"></i></div>
   <span>${i===6?'每潮可制 '+(p?.craft?e.batches(q):0):'每潮 +'+prod[i]} ${t.extra[i]?'<em>增产</em>':''}</span>
   <span>外来收购 ${e.price(q,i)} 贝</span>
   <button data-local="${i}" ${!n?'disabled':''}>${n?'卖 '+min(3,n)+' 箱 · '+e.local(q,i)*min(3,n)+' 贝':'暂无库存'}</button></div>`
  }).join('')
  const routes=e.routes.filter(r=>r.a===SeaTrade.id(q)).length
  const job=e.project(q)
  const promotion=!t.pier?'':!job?`<div class="dockFlash">锦港已成 · 本岛商船返程带货可另得 2 灵木。</div>`:`<details class="portPromotion" ${job.ready?'open':''}><summary>${SeaTrade.ranks[p.rank]} → ${SeaTrade.ranks[p.rank+1]}　·　${job.ready?'可以升阶':'港口进阶'}　<span>${job.conditions.filter(([,n,d])=>n>=d).length} / ${job.conditions.length}</span></summary>
  <div class="milestones">${job.conditions.map(([n,num,target])=>`<span class="${num>=target?'satisfied':''}">${num>=target?'✓ ':''}${n} ${num} / ${target}</span>`).join('')}</div>
  <div class="dockRow"><span>${job.perk}<small>消耗 ${goods[job.i]} ×${job.qty}${job.pack?'、'+goods[job.j]+' ×'+job.pack:''}</small></span><button id="promotePort" class="on" ${job.ready?'':'disabled'}>升阶 ${moneyHtml(job.cost)}</button></div></details>`
  const auto=t.lev[18]?`<div class="dockRow"><span>海市代售<small>每潮每种最多 ${2*t.lev[18]} 箱</small></span><label>留仓 <select id="reserve">${[...new Set([0,2,4,6,8,10,15,20,30,p.keep])].sort((a,b)=>a-b).map(n=>seaOption(n,p.keep,n+' 箱')).join('')}</select></label><button id="sellAuto" class="${p.auto?'on':''}">${p.auto?'已开启':'开启代售'}</button></div>`:''
  const home=t.beds?`<div class="dockRow"><span>海边人家<small>每潮消耗 1 箱${goods[e.wants(q)]}，住满后停止</small></span><span>${min(p.people,t.beds)} / ${t.beds} 户</span><b>基础产业 +${floor(min(p.people,t.beds)/2)}</b></div>`:''
  return guide+this.portBanner(q)+`<div class="dockTitle"><h3>岛上货栈</h3><span>每 30 秒一潮 · 每 4 潮换市价</span></div>
  <div class="warehouseGrid">${stock}${this.miniInlay(q)}</div>
  ${auto}${home}${promotion}${this.portEconomy(q)}
  <div class="wharfButtons portQuick"><button id="myLanes" class="on">船队 ${routes} / ${t.slots}　›</button><button id="myOrders">${e.order(q).ready?'交付商单':'查看商单'}</button><button onclick="arch.plans()">营造工坊</button><button onclick="arch.map()">开海舆图</button></div>
  <details class="factoryList"><summary>本岛产业与选址　·　快速营造</summary><div>${OR.works.slice(6).map(([n,,,hint,tag],i)=>`<div>${portrait(tag)}<span>${n} ${t.lev[i+13]?'· '+t.lev[i+13]+' 阶':''}<small>${hint}</small></span>${shortcut(i+13,'建')}</div>`).join('')}</div></details>`
 },
 ordersPage(q){
  const e=this.world.exchange,w=this.world,b=e.b,{id,goods}=SeaTrade
  const ports=e.ports().sort((a,b)=>a===q?-1:b===q?1:Number(e.order(b).ready)-Number(e.order(a).ready))
  return `<div class="dockTitle"><h3>四海商单</h3><span>累计 ${b.orders} 单　·　再交 ${4-b.orders%4} 单，额外获 30 贝 10 木</span></div>
   <p class="dockHint">送货入仓或建厂生产凑齐两种货物，再到这里交单。每座岛独立换单，居民和海市也会取用库存。</p>
   ${e.town(q).pier?`<div class="reserveBar"><span>${w.name(q)} · 优先保留商单和进阶物资<small>商单与进阶取较大值，另预留一潮制匣原料</small></span><button id="prioritizeOrder" class="${q.port.priority?'on':''}">${q.port.priority?'已留货':'优先留货'}</button></div>`:''}`+
   (ports.length?ports.map(t=>{
    const o=e.order(t),p=t.port
    const need=(g,n)=>`<div class="orderItem">${itemArt(g)}${goods[g]}<span class="${p.stock[g]<n?'lack':''}">${p.stock[g]} / ${n}</span></div>`
    return `<div class="dockOrder"><button data-dock="${id(t)}"><b>${w.name(t)}</b><small>${this.coord(t.x,t.z)}　·　第 ${p.orders+1} 单</small></button>
     <div>${need(o.i,o.qty)}${need(o.j,o.pack)}</div>
     <button data-order="${id(t)}" class="on" ${o.ready?'':'disabled'}>交付　${moneyHtml(o.pay)}</button></div>`
   }).join(''):this.noShips(q))
 },
 ledger(q){
  const e=this.world.exchange,b=e.b,stage=min(3,floor(b.orders/4)),{goods,seasons}=SeaTrade
  const labels=[['在册港口',e.ports().length],['完成往返',b.voyages],['已运货物',b.hauls+' 箱'],['货物销售',b.sales+' 贝']]
  return `<div class="dockTitle"><h3>${SeaTrade.titles[stage]}</h3><span>完成 ${b.orders} 份商单　·　${stage===3?'商号名满四海':'距「'+SeaTrade.titles[stage+1]+'」还差 '+((stage+1)*4-b.orders)+' 单'}</span></div>
   <div class="ledgerStats">${labels.map(([n,count])=>`<div><small>${n}</small><b>${count}</b></div>`).join('')}</div>
   <p class="dockHint">${seasons[e.season]}，${goods[[2,0,1,3][e.season]]}收购价每箱多 2 贝。${4-this.m.cycles%4} 潮后转入${seasons[(e.season+1)%4]}。同种货物积压会压低本地市价。</p>
   <div class="ledgerLog">${b.ledger.length?b.ledger.map(s=>`<div>${s}</div>`).join(''):'空白账簿 · 首次装船或卖货后将记入这里。'}</div>`
 },
 noShips(q){
  const t=this.world.exchange.town(q)
  return `<div class="dockGuide">${portrait('shipwright')}<div><b>两岛各一埠，商船便能来往</b><p>先在两片海域的新岸上各建一个渔灯埠。初始航程为两格，建造船坞可增加航程、载重、泊位和航速。</p>
   <div class="wharfButtons"><button id="harborStock" class="on">${t.pier?'查看货栈':'去建渔灯埠'}</button><button onclick="arch.map()">开海舆图</button></div></div></div>`
 },
 lanes(q){
  const w=this.world,e=w.exchange,t=e.town(q),{id,goods}=SeaTrade
  const rows=e.routes.slice().sort((a,b)=>Number(b.a===id(q))-Number(a.a===id(q)))
  return this.charterStrip(q)+`<div class="dockTitle"><h3>海上航线 · ${rows.length}</h3>
   <div class="wharfButtons"><button id="priceScout" ${!t.pier||e.ports().length<2?'disabled':''}>比价</button><button onclick="arch.map()">舆图</button><button id="newLane" class="on" ${!t.pier||e.ports().length<2?'disabled':''}>＋ 新航线</button></div></div>`+
   (!t.pier||e.ports().length<2?this.noShips(q):`<p class="dockHint">${w.name(q)} 可开 ${t.slots} 条去程航线，商船装 ${e.payload(q)} 箱，最远 ${t.range} 格。关窗返回海面后继续航行。</p>`)+
   (!rows.length&&t.pier&&e.ports().length>=2?'<p class="dockFlash">两座渔灯埠已就位，点击「新航线」安排首航。</p>':'')+
   rows.map(r=>{
    const chart=e.charts.get(r.id),a=e.get(r.a),b=e.get(r.b),v=r.reverse?1-r.progress:r.progress
    const title=dest=>w.name(dest)+' · '+this.coord(dest.x,dest.z)
    return `<section class="laneCard">
    <div class="laneTitle"><button data-dock="${id(a)}">${title(a)}</button><b>⇄</b><button data-dock="${id(b)}">${title(b)}</button><span>${r.store===r.backStore?r.store?'入仓':'售卖':r.store?'去存返卖':'去卖返存'}</span></div>
    <div class="journeyTrack"><i style="left:${100*v}%;transform:scaleX(${r.reverse?-1:1})">${icon('junk')}</i></div>
    <div class="laneLine"><strong class="${chart.msg?'lack':''}">${e.status(r)}</strong>
    <span>${Guild.ships[r.ship][0]} · 去 ${goods[r.out]}　返 ${r.back<0?'空船':goods[r.back]}　·　已往返 ${r.trips} 次${r.revenue?'　+'+r.revenue+' 贝':''}</span></div>
    ${r.plan?`<p class="dockHint">下次出发　${Guild.ships[r.plan.ship][0]} · ${goods[r.plan.out]} → ${r.plan.back<0?'空船':goods[r.plan.back]}</p>`:''}
    <div class="wharfButtons"><button data-chase="${r.id}" class="on" ${chart.msg?'disabled':''}>随船观海</button>
    <button data-amend="${r.id}">调整</button><button data-stop="${r.id}">${r.paused?'复航':'停航'}</button><button data-loop="${r.id}">${r.loop?'改为单趟':'改为循环'}</button>
    <button data-recall="${r.id}" class="recall">撤线</button></div></section>`
   }).join('')
 },
 planLane(q,edit=null,preset=null){
  const w=this.world,e=w.exchange,t=e.town(q),{goods,id,distance}=SeaTrade
  const ports=e.ports().filter(b=>b!==q).sort((a,b)=>distance(q,a)-distance(q,b))
  if(!ports.length||!t.pier)return this.market(q,1)
  if(edit&&!ports.includes(e.get(edit.b)))return this.market(q,1,'请先恢复目的港的渔灯埠。')
  let b=edit?e.get(edit.b):preset?e.get(preset.b):ports.find(p=>!e.issue(q,p))||ports[0],chart=e.preview(q,b,edit)
  const settings=preset||edit?.plan||edit
  dialogView(edit?'调整航线':'开辟航线','百鸟归帆 · 从'+w.name(q)+'启程',`<div class="harbor planPage">
   <div class="portSail"><div><small>出发岛</small><b>${w.name(q)}</b></div>${badge('junk')}<div><small>目的港</small>${townSelect(this,b,ports,'destSelect')}</div></div>
   <canvas id="shippingChart" aria-label="水路勘测图"></canvas><div id="shippingInfo"></div>
   <div class="sailFields"><label>去程货物<select id="goodsOut"></select></label><label>返程货物<select id="goodsBack"></select></label>
   <label>交付方式<select id="tradeMode"><option value="sell">到港卖货</option><option value="store">送货入仓</option><option value="outStore">去存返卖</option><option value="backStore">去卖返存</option></select></label>
   <label>班次<select id="tradeRepeat"><option value="repeat">循环往返</option><option value="once">往返一趟</option></select></label></div>
   <div class="vesselRow"><label>船型 <select id="shipType">${Guild.ships.slice(0,e.guild.yard.level===3?4:3).map(([name],i)=>seaOption(i,settings?.ship||0,name)).join('')}</select></label><span id="shipHint"></span></div>
   <div id="tradeEstimate"></div>
   <div class="dockFoot"><span>现有 ${moneyHtml(w.m.wallet)}</span><div class="wharfButtons"><button id="planBack">返回</button><button id="depart" class="on">${edit?'保存调整':'开航 '+moneyHtml(SeaTrade.cost)}</button></div></div>
  </div>`,true)
  const out=$('#goodsOut'),back=$('#goodsBack'),mode=$('#tradeMode'),repeat=$('#tradeRepeat')
  const sellsOut=()=>mode.value==='sell'||mode.value==='backStore',sellsBack=()=>mode.value==='sell'||mode.value==='outStore'
  const vessel=$('#shipType')
  if(settings){
   $('#destSelect').disabled=!!edit||!!preset
   mode.value=settings.store===settings.backStore?settings.store?'store':'sell':settings.store?'outStore':'backStore'
   repeat.value=(edit?.loop??true)?'repeat':'once'
  }
  const forecast=()=>{
   const issue=edit?'':chart.msg||(!w.funds(SeaTrade.cost)?'开航费用不足':'')
   $('#depart').disabled=!!issue
   const ship=+vessel.value,load=e.payload(q,ship)
   const wind=Guild.wind(e,q,b)
   $('#shipHint').textContent=Guild.ships[ship][1]+'　·　风向 '+Guild.windNames[Guild.weather(e)]+'　'+(t.lev[24]?(wind===0?'横风':wind>0?'去程借风':'返程借风'):'建候风台可借风')
   $('#shippingInfo').innerHTML=`<span>相隔 ${distance(q,b)} 格 / 航程 ${t.range} 格</span><span>${chart.path?'去 '+e.duration(q,chart.path,ship,b)+' 秒 · 返 '+e.duration(q,chart.path,ship,b,true)+' 秒 · '+load+' 箱':'暂不可通航'}</span>`
   const estimate=(a,b,g)=>{
    if(g<0)return '空船'
    const keep=e.reserved(a,g),store=a===q?!sellsOut():!sellsBack()
    const n=min(load,max(0,a.port.stock[g]-keep),store?max(0,e.town(b).capacity-b.port.stock[g]):Infinity)
    if(!n&&keep&&a.port.stock[g]<=keep)return '本岛留货'
    if(store)return n?n+' 箱入仓':a.port.stock[g]?'目的港已满':'暂无库存'
    return n+' 箱 × '+e.exportPrice(a,b,g)+' 贝 = '+n*e.exportPrice(a,b,g)+' 贝'
   }
   $('#tradeEstimate').innerHTML=`<div class="dockFlash">去程　${estimate(q,b,+out.value)}　·　返程　${estimate(b,q,+back.value)}</div><p class="dockHint">${issue||(edit&&edit.sailing?'在途货物按原计划交付，调整在下轮出发时生效。':'')||'装船时锁定收购价，抵港才结算。去程缺货时等候，有货即发。返程缺货会空船返回。入仓货物可用于商单或居民生活。'}</p>`
  }
  const update=()=>{
   const opts=dest=>goods.map((n,i)=>seaOption(i,e.special(dest),n+' · 存 '+dest.port.stock[i])).join('')
   out.innerHTML=opts(q);back.innerHTML=opts(b)+'<option value="-1">空船</option>'
   if(settings){out.value=settings.out;back.value=settings.back}
   this.paintRoute(q,b,chart.path);forecast()
  }
  $('#destSelect').onchange=ev=>{b=e.get(ev.target.value);chart=e.preview(q,b);update()}
  for(const el of [out,back,mode,repeat,vessel])el.onchange=forecast
  $('#planBack').onclick=()=>this.market(q,1)
  $('#depart').onclick=()=>{
   if(edit){
    const note=e.amend(edit,+out.value,+back.value,!sellsOut(),!sellsBack(),repeat.value==='repeat',+vessel.value)
    this.refresh();this.save();return this.market(q,1,note)
   }
   const msg=e.commission(q,b,+out.value,+back.value,!sellsOut(),repeat.value==='repeat',!sellsBack(),+vessel.value)
   if(!msg){this.save();this.refresh();tone(525,.34,.04,1040);this.fleetFrame()}
   this.market(q,1,msg||'新航线已开通 · 关闭面板即可启航。')
  }
  update()
 },

 paintRoute(a,b,path){drawLaneChart(this,a,b,path)}
})

// The optional trial shows one achievable action at a time. A free island, a
// relocated pier or a deleted lane never forces the player into a tutorial.
Object.assign(Archipelago.prototype,{
 trialGuide(){
  const w=this.world,e=w.exchange,a=w.tile(0,0),b=w.tile(1,0),quest=$('#questDetail')
  quest.onclick=()=>this.manifest()
  if(!a||!b||!e.town(a).pier||!e.town(b).pier||a.port.rank||!e.routes.length)return
  const line=e.routes.find(r=>r.a==='0,0'&&r.b==='1,0')
  if(!line||e.charts.get(line.id)?.msg)return
  const show=(title,hint,progress,button,act)=>{
   $('#chapter').textContent='双港试航 · '+this.coord(this.origin.x,this.origin.z)
   $('#goal').textContent=title;$('#stats').textContent=hint;$('progress').value=clamp(progress)
   quest.textContent=button;quest.onclick=act
  }
  if(!b.port.orders&&!a.port.orders){
   const ready=e.order(b).ready,plan=line.plan||line
   if(ready)show('海盐已到港','为'+w.name(b)+'交第一单',1,'交付商单',()=>this.market(b,2))
   else if(!plan.store||plan.out!==0)show('送海盐到'+w.name(b),'去程选海盐，送货入仓',.2,'调整航线',()=>this.planLane(a,line))
   else if(line.paused)show('商船已停航','复航后送盐到对岸',line.progress,'查看航线',()=>this.market(a,1))
   else if(b.port.stock[0]<2)show('送盐到'+w.name(b),'首批海盐抵港后交单',line.reverse?.1:line.progress,'查看船队',()=>this.market(a,1))
   else show('收集本岛云锦','待潮来或优先留货',.65,'查看商单',()=>this.market(b,2))
  }else if(!a.port.orders){
   const plan=line.plan||line
   if(e.order(a).ready)show('香茶已到港','为'+w.name(a)+'交一单',1,'交付商单',()=>this.market(a,2))
   else if(plan.back!==2||!plan.backStore)show('返程带回香茶','返程选香茶，送货入仓',.33,'调整航线',()=>this.planLane(a,line))
   else if(!a.port.priority)show('为本岛留货','打开商单的优先留货',.58,'查看商单',()=>this.market(a,2))
   else show('备齐海盐与香茶','等待商船返航',.79,'查看船队',()=>this.market(a,1))
  }else if(e.project(a)?.ready)show('渔村可以升阶','港口进阶 · 升为集埠',1,'去升阶',()=>this.market(a))
  else show('将渔村升为集埠','备齐物资，查看港口进阶',.8,'查看条件',()=>this.market(a))
 }
})
