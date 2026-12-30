// The charter office shares the port selector with the warehouse and fleet.
const gradeLabel=['一','二','三','四']
function sealMark(){
 return '<svg class="sealMark" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 1 36 10 36 30 20 39 4 30 4 10Z" fill="#b84429" stroke="#fbd687" stroke-width="2"/><path d="M11 30 26 10M15 24q-6-10 13-16 1 18-13 16Zm6-7 5-1m-9 5 6-1m-4-1-1-5" fill="none" stroke="#ffe2a6" stroke-width="2" stroke-linecap="round"/></svg>'
}
const showTime=t=>t<=0?'已过加赏期':floor(Math.ceil(t)/60)+' 分 '+(Math.ceil(t)%60)+' 秒'
function productionLine(e,q){
 const p=q.port,s=p?.stock||[],t=e.town(q),cap=e.batches(q)
 return !cap?'还未建螺钿坊':!p.craft?'已暂停加工':s[6]>=t.capacity?'成品仓已满':s[4]<2||s[5]<1?'等待'+(s[4]<2?'海珠':'生漆'):'每潮最多 '+cap+' 匣'
}
Object.assign(Archipelago.prototype,{
 charterStrip(q){
  const e=this.world.exchange,s=e.guild,f=Guild.current(e)
  const progress=f?f.rows.map((r,i)=>f.progress[i]+' / '+r[3]).join('　·　'):''
  const n=s.last
  return `<button class="commissionStrip" data-open-guild>${sealMark()}<span><b>${f?Guild.missions[f.kind]:n?Guild.missions[n.kind]+' · 已完成':'海盟悬赏'}</b><small>${f?progress+'　'+(f.remaining>0?'加赏剩 '+showTime(f.remaining):'仍可交货'):n?'已得 '+s.seals+' 羽印，挑选下一份海契':'跨港运货得羽印，结识新伙伴'}</small></span><strong>${f?'查看':'接契'}　›</strong></button>`
 },
 portBanner(q){
  const e=this.world.exchange,t=e.town(q)
  if(!t.pier)return ''
  const p=q.port
  return `<div class="policyBar"><label>岛策 <select id="policy" ${p.nextDecree>this.m.cycles?'disabled':''}>${Guild.policies.map(([n],i)=>seaOption(i,p.policy,n)).join('')}</select></label><span>${Guild.policies[p.policy][1]}${p.nextDecree>this.m.cycles?' · 涨潮后可改':''}</span><button id="townList">营建簿　›</button></div>`
 },
 miniInlay(q){
  const e=this.world.exchange
  return `<button class="inlayMini" id="inlayMore">${portrait('inlay')}<b>螺钿工艺　›</b><small>${productionLine(e,q)}</small></button>`
 },
 portEconomy(q){
  const e=this.world.exchange,p=q.port,t=e.town(q)
  if(!p)return ''
  const f=Guild.festival(e,q)
  return `<div class="enterprise" id="processing"><div class="dockTitle"><h3>螺钿工艺</h3><span>累计制成 ${e.guild.crafted} 匣</span></div>
   <div class="recipe">${[4,5,6].map((g,i)=>`<div>${itemArt(g)}<b>${SeaTrade.goods[g]} ×${g===4?2:1}</b><small>现有 ${p.stock[g]} 箱</small></div>`).join('').replace('</div><div>','</div><i>＋</i><div>').replace('</div><div>','</div><i>→</i><div>')}</div>
   <div class="dockRow"><span>${productionLine(e,q)}<small>每潮先生产再制匣，最后代售。可以跨岛送原料入仓。</small></span>${t.lev[23]?`<button id="workSwitch" class="${p.craft?'on':''}">${p.craft?'暂停加工':'恢复加工'}</button>`:''}</div>
   <div class="wharfButtons">${[21,22,23].map(k=>`<button data-town="${k}" ${this.world.funds(this.world.cost(k))?'':'disabled'}>建${plans[k][0]} ${moneyHtml(this.world.cost(k))}</button>`).join('')}</div></div>
   <div class="dockTitle"><h3>${f.left?'海岛盛会':f.name}</h3><span>群岛已举办 ${e.guild.festivals} 次</span></div>
   <div class="dockRow fairRow">${portrait('customs')}<span>${f.left?'还有 '+f.left+' 潮结束':'集埠起可举办 · '+f.targets.map(([g,n])=>SeaTrade.goods[g]+' '+p.stock[g]+'/'+n).join('、')}<small>六潮之内，从这里装船外销每箱多赚 5 贝。</small></span>${f.left?'':`<button id="holdFair" class="on" ${f.ready?'':'disabled'}>举办 ${moneyHtml(f.cost)}</button>`}</div>`
 },
 guildNames(q){
  const w=this.world,e=w.exchange,ports=e.ports(),ids=ports.map(SeaTrade.id)
  const a=ids.includes(SeaTrade.id(q))?SeaTrade.id(q):ids[0]
  const others=ids.filter(k=>k!==a)
  if(a)others.sort((x,y)=>SeaTrade.distance(e.get(x),e.get(a))-SeaTrade.distance(e.get(y),e.get(a)))
  let [b,c]=others
  if(e.routes.length){
   const r=e.routes.find(r=>r.a===a)
   if(r){b=r.b;c=others.find(k=>k!==b)}
  }
  if(this.guildNamesAt===a&&this.guildNamesTo){
   const [u,v]=this.guildNamesTo
   if(others.includes(u)){b=u;c=others.includes(v)&&v!==b?v:others.find(k=>k!==b)}
  }
  return {a,b,c,others,ports}
 },
 leaguePage(q){
  const w=this.world,e=w.exchange,s=e.guild,{goods}=SeaTrade
  const f=Guild.current(e),rank=Guild.rank(s),next=Guild.ranks[rank+1],name=k=>w.name(e.get(k))
  const heading=`<div class="guildIntro">${sealMark()}<div><strong>${Guild.ranks[rank][1]}</strong><small>${s.seals} 枚羽印　·　${next?'再得 '+(next[0]-s.seals)+' 枚晋升'+next[1]:'海盟最高称号 · 继续挑战连赏'}</small></div>
   <button onclick="openWardrobe()">换装与伙伴　›</button></div>`
  let html=heading+this.yardInvite(q)
  if(f){
   html+=`<div class="dockTitle"><h3>${Guild.missions[f.kind]}</h3><span>${f.remaining>0?'加赏剩 '+showTime(f.remaining):'仍可领取基本酬劳'}</span></div>
   <p class="dockHint">${f.kind===3?'两路原料先到齐，再从工坊岛外运成品。原料建议选入仓。':'船货抵达即登记，卖货或入仓均可。'}满仓退回的部分不计。</p>
   <div class="signedCharter">${f.rows.map(([a,b,g,n],i)=>{
    const late=f.kind===3&&i===2&&f.progress.slice(0,2).some((p,j)=>p<f.rows[j][3])
    const routes=e.routes.filter(r=>r.a===a&&r.b===b||r.b===a&&r.a===b)
    const match=routes.find(r=>{const plan=r.plan||r;return (r.a===a?plan.out:plan.back)===g})
    const full=f.progress[i]>=n
    const live=match&&e.charts.get(match.id)
    const state=full?'已完成':late?'先送齐珠、漆':!match?'待安排船货':live.msg?'航道受阻':match.paused?'船已停航':match.plan?'下次往返生效':e.status(match)
    const label=k=>name(k)+' · '+this.coord(e.get(k).x,e.get(k).z)
    return `<section>${itemArt(g)}<div><b>${label(a)} → ${label(b)}</b><small>${goods[g]}　${f.progress[i]} / ${n} 箱　·　${state}</small><progress value="${f.progress[i]}" max="${n}"></progress></div>
      ${full?'<em>已交付</em>':`<button data-supply="${i}" class="${match?'':'on'}">${match?'查航线':'安排此程'}</button>`}</section>`
   }).join('')}</div>
   <div class="dockRow"><span>酬劳　${moneyHtml([f.pay,f.wood])}　${f.seals} 羽印<small>按时另得 ${8*min(5,s.streak+1)} 贝。完成后自动结算。</small></span><button id="cancelCharter">放弃海契</button></div>`
  }else{
   const {a,b,c,others}=this.guildNames(q)
   if(s.last)html+=`<div class="dockFlash">上份海契　${Guild.missions[s.last.kind]}已交付 · ${s.last.fast?'准时加赏 '+8*s.last.bonus+' 贝':'已领基本酬劳'}。</div>`
   if(!b)html+=this.noShips(q)
   else{
    const opts=(dest,forbid)=>others.filter(k=>k!==forbid).map(k=>seaOption(k,dest,name(k)+' · '+this.coord(e.get(k).x,e.get(k).z))).join('')
    html+=`<div class="dockTitle"><h3>选一份海契</h3><span>出发港 · ${name(a)}</span></div>
     <div class="guildPorts"><label>目的港 <select id="contractTo">${opts(b)}</select></label>${c?`<label>第三港 <select id="contractThird">${opts(c,b)}</select></label>`:'<small>再建一港可接三岛联造</small>'}</div>
     <div class="contractGrid">${Guild.missions.map((title,k)=>{
      const t=Guild.terms(e,k,k===3?[a,b,c]:[a,b])
      if(!t)return ''
      const far=t.rows.some(([x,y])=>SeaTrade.distance(e.get(x),e.get(y))>5)
      const hint=t.rows.map(([x,y,g,n],i)=>`<div>${itemArt(g)}<span>${name(x)} → ${name(y)}<small>${goods[g]} ×${n}${k===3&&i===2?' · 原料到齐后':''}</small></span></div>`).join('')
      return `<section><div class="contractTitle"><b>${title}</b><span>${t.seals} 羽印</span></div>${hint}<small>${far?'航程超过五格':t.span+' 潮内有加赏'}</small><div class="contractTake">${moneyHtml([t.pay,t.wood])}<button class="on" data-sign="${k}" ${far?'disabled':''}>接契</button></div></section>`
     }).join('')}</div>
     <p class="dockHint">签约后安排船运，已有的在途船货也可算。按时交付每连续一份多奖 8 贝，最高 40 贝。逾期仍有基础奖励。每三份增加运量和酬劳，最多八档。</p>`
   }
  }
  return html+`<div class="guildRecord"><div>累计完成 <b>${s.completed}</b></div><div>准时 <b>${s.swift}</b></div><div>连续准时 <b>${s.streak}</b></div></div>
   <details class="factoryList"><summary>行商纪事　·　羽印里程</summary><div class="guildLadder">${Guild.ranks.map(([n,name],i)=>`<span class="${s.seals>=n?'met':''}">${n}　${name}</span>`).join('')}</div>
   <p class="dockHint">${Guild.missions.map((v,i)=>v+' '+s.counts[i]).join('　·　')}。羽印永久保留，试戴和换装都不会消耗。</p></details>`
 },
 supplyPlan(q,i){
  const e=this.world.exchange,f=Guild.current(e),row=f?.rows[i]
  if(!row)return
  const [a,b,g]=row
  if(!e.town(e.get(a)).pier||!e.town(e.get(b)).pier)return this.market(q,4,'请在两岛恢复渔灯埠。')
  const pair=e.routes.filter(r=>r.a===a&&r.b===b||r.b===a&&r.a===b)
  const edit=pair.find(r=>((r.plan||r)[r.a===a?'out':'back']===g))||pair.find(r=>r.a===a)||pair[0]
  if(edit&&(edit.plan||edit)[edit.a===a?'out':'back']===g)return this.market(e.get(edit.a),1,'这条航线已安排对应的货物。可调整航次、复航或随船观海。')
  const start=edit?edit.a:a,end=edit?edit.b:b
  const preset={out:e.special(e.get(start)),back:e.special(e.get(end)),store:false,backStore:false,ship:0,...(edit?.plan||edit||{}),b:end}
  for(const [x,y,t]of f.rows){
   if(x===start&&y===end){preset.out=t;preset.store=f.kind===3&&t!==6}
   if(y===start&&x===end){preset.back=t;preset.backStore=f.kind===3&&t!==6}
  }
  this.planLane(e.get(start),edit,preset)
 },
 wireGuild(q,tab,update,redraw,act,each){
  const w=this.world,e=w.exchange,s=e.guild
  act('[data-open-guild]',()=>redraw(4))
  act('#inlayMore',()=>$('#processing')?$('#processing').scrollIntoView({block:'center'}):this.townList(q,-1,23))
  act('#townList',()=>this.townList(q))
  act('#visitYard',()=>this.shipyard(q))
  act('#workSwitch',()=>{q.port.craft=!q.port.craft;w.mark(q);update(q.port.craft?'下一潮继续制匣。':'已暂停制匣，原料可以外运。')})
  act('#holdFair',()=>{if(Guild.hold(e,q)){this.syncBuildings();update(e.b.ledger[0])}})
  if($('#policy'))$('#policy').onchange=ev=>{if(Guild.changePolicy(e,q,+ev.target.value))update(e.b.ledger[0])}
  if(tab===4){
   const {a,b,c,others}=this.guildNames(q)
   const select=()=>{
    const u=$('#contractTo').value,v=$('#contractThird')?.value
    this.guildNamesAt=a;this.guildNamesTo=[u,v===u?others.find(k=>k!==u):v];redraw()
   }
   if($('#contractTo'))$('#contractTo').onchange=select
   if($('#contractThird'))$('#contractThird').onchange=select
   each('data-sign',n=>{
    if(Guild.accept(e,+n,+n===3?[a,b,c]:[a,b])){tone(722,.24,.05,1062);update('海契生效 · 关闭面板后船队继续航行。')}
   })
   each('data-supply',i=>this.supplyPlan(q,+i))
   act('#cancelCharter',()=>{
    if(!confirm('放弃本契会清空交付进度和连续准时次数。船队与货物照常保留。'))return
    s.active=null;s.streak=0;update('已解除海契。')
   })
  }
 }
})

Archipelago.prototype.contractGoal=function(){
 const w=this.world,f=Guild.current(w.exchange)
 if(!f)return
 const sum=f.rows.reduce((a,t)=>a+t[3],0),n=f.progress.reduce((a,v)=>a+v,0)
 const i=f.progress.findIndex((p,j)=>p<f.rows[j][3]),r=f.rows[i]
 $('#chapter').textContent='海契 · '+Guild.missions[f.kind]
 $('#goal').textContent=SeaTrade.goods[r[2]]+' → '+w.name(w.exchange.get(r[1]))
 $('#stats').textContent='已运 '+n+' / '+sum+' 箱　'+showTime(f.remaining)
 $('progress').value=n/sum
 $('#questDetail').textContent='查看海契'
 $('#questDetail').onclick=()=>this.market(this.origin,4)
}

// Decorative cloud scrolls behind the live models keep the silhouettes legible at night.
function viewingWindow(title){
 return `<div class="modelStage"><div class="modelMoon"></div>
  <svg viewBox="0 0 480 130" preserveAspectRatio="none" aria-hidden="true"><path fill="#91cdb4" opacity=".23" d="M0 8 32 39 54 26 86 64 106 51 128 77 168 63 218 99 267 81 292 86 343 49 367 76 399 55 415 66 458 12 480 38V130H0Z"/>
  <path fill="#113b41" opacity=".67" d="M0 50 19 41 53 74 65 58 104 99 136 88 186 111 245 97 305 115 373 70 399 86 420 51 439 68 480 24V130H0Z"/>
  <g stroke="#d6edcd" opacity=".43" stroke-width="1.5" fill="none"><path d="M-4 31h68q19 0 22 10H32q-17 0-19 6h42M483 31h-63q-22 0-28 8h61q7 0 14 9h-68M-15 99h68q28 0 28 10H25m427 3h-84q-18-1-20-8h73"/></g></svg>
  <span class="windowTag">${title}</span><div class="modelOrbit" id="modelOrbit"></div></div>`
}
function boonText(s,j){
 const lev=Guild.tier(s.bonds[j])
 if(!endless)return ['喜欢停在精卫的翅尖旁','踏云捣药，伴你填海','掠海追风，与你同行','展开长翎，翩跹相随','踩着祥云，九尾随风'][j]
 return [arch.m.grove>=3?'每次有效投石多得 '+lev+' 贝':'种下三棵树后，投石多得 '+lev+' 贝',
  '每潮捎回 '+lev+' 灵木','所有船航速 +'+(lev*6)+'%','各港每潮特产 +'+lev+' 箱','每箱海运外销 +'+lev+' 贝'][j]
}
function wardrobePage(s){
  return `<div class="wardrobe"><div class="dressTop">${fittingTabs(false)}
    <button id="findSeals">${sealMark()} 解锁进度　${FeatherPath.count(s)} / 7　›</button></div>
   <div class="dressingGrid">
    <div class="mirror">${viewingWindow('精卫　·　拖动旋转')}<div class="poseBar"><button id="jointPose" class="on">同行</button><button id="petPose">看伙伴</button><button id="glidePose">展翼</button></div>
     <div id="bondCard"></div></div>
    <div class="wardrobeOptions"><div class="dressHeading"><b>选择伙伴</b><small>未解锁也能试看</small></div>
    <div class="petPicks">${Guild.friends.map(([n,t,info,m],i)=>`<button data-pet="${i}" title="${info}">${portrait(i?'spirit'+i:'sparrow')}<span>${n}</span><small>${Guild.unlock(s,i)?['初识','相知','相守','同心'][Guild.tier(s.bonds[i])-1]:'未解锁'}</small></button>`).join('')}</div>
    <div class="dressHeading"><b>精卫羽饰</b><small>点整套或分开搭配</small></div>
    <div class="outfitLines">${['套装','头饰','胸饰','尾饰'].map((n,j)=>`<div><label>${n}</label>${Guild.styles.map((row,i)=>`<button data-fit="${j},${i}" title="${row[j]}${Guild.dress(s,i)?'':' · '+FeatherPath.hint(FeatherPath.find('w'+i),s)}">${!j?`<i style="--stone:${['#28556a','#c64a31','#259d91','#869ccb','#d89726','#985fb7'][i]}"></i>`:''}<span>${row[j]}</span>${!j&&!Guild.dress(s,i)?`<small>可试穿</small>`:''}</button>`).join('')}</div>`).join('')}</div>
    <div id="fitRoutes" hidden></div>
    <div class="fitFoot"><span id="outfitTip" role="status"></span><button id="resetFit">还原</button><button id="equip" class="on">携伴出发</button></div>
    </div></div>
    <details class="bondInfo"><summary>结缘与解锁</summary><p>精卫一次可带一位伙伴。确认后所有模式共用外观与随行选择。无尽海域与双港试航中，随行每潮增加 1 点羁绊，百鸟苑每阶再加 1 点，群岛最多额外 3 点。完成海契每枚羽印再加 3 点。累计 10、35、90 点时，伙伴能力升阶。</p><p>主线完成心愿、终章寻珍、群岛试炼和海上贸易都能解锁新伙伴和羽饰。点「解锁进度」查看每一项的条件，任选一种完成即可。已解锁内容不会因重试或撤销而消失。</p></details>
   </div>`
 }
function wireWardrobe(s,preview,previous){
  const draft=previous||{friend:s.friend,wear:s.wear.slice(),focus:false,flying:false}
  if(preview){
   draft.focus=false
   if(preview.pet)draft.friend=preview.index
   else draft.wear.fill(preview.index)
  }
  $('#dressDragon').onclick=()=>openDragonRoom(draft)
  $('#findSeals').onclick=()=>unlockBook(s,draft)
  const refresh=()=>{
   const j=draft.friend,[n,title]=Guild.friends[j],xp=s.bonds[j],grade=Guild.tier(xp),next=[10,35,90,90][grade-1]
   for(const el of panel.querySelectorAll('[data-pet]')){
    const selected=+el.dataset.pet===j
    el.classList.toggle('selected',selected);el.setAttribute('aria-pressed',selected)
   }
   for(const el of panel.querySelectorAll('[data-fit]')){
    const [k,v]=el.dataset.fit.split(',').map(Number)
    const selected=k?draft.wear[k-1]===v:draft.wear.every(i=>i===v)
    el.classList.toggle('selected',selected);el.setAttribute('aria-pressed',selected)
   }
   const locked=FeatherPath.locked(draft,s)
   const routes=$('#fitRoutes')
   routes.hidden=!locked.length
   routes.innerHTML=locked.map(r=>'<button data-need="'+r.code+'">'+FeatherPath.hint(r,s)+'　›</button>').join('')
   for(const el of routes.querySelectorAll('button'))el.onclick=()=>unlockBook(s,draft,el.dataset.need)
   $('#outfitTip').textContent=locked.length?'正在试穿 · 任选一种方式解锁':'保存后所有模式可见'
   $('#equip').disabled=!!locked.length
   $('#jointPose').classList.toggle('on',!draft.focus&&!draft.flying)
   $('#petPose').classList.toggle('on',draft.focus)
   $('#glidePose').classList.toggle('on',draft.flying)
   $('.windowTag').textContent=(draft.focus?n:'精卫')+'　·　拖动旋转'
   $('#bondCard').innerHTML=`<div class="bondName"><b>${n}</b><small>${title}　·　${gradeLabel[grade-1]}阶</small></div>
    <span>${boonText(s,j)}</span><div class="bondGauge"><progress max="${next}" value="${xp}"></progress><small>${grade===4?'同心 · 满阶':xp+' / '+next+' 羁绊'}</small></div>`
  }
  for(const el of panel.querySelectorAll('[data-pet]'))el.onclick=()=>{draft.friend=+el.dataset.pet;refresh()}
  for(const el of panel.querySelectorAll('[data-fit]'))el.onclick=()=>{
   const [k,v]=el.dataset.fit.split(',').map(Number)
   if(k)draft.wear[k-1]=v;else draft.wear.fill(v)
   draft.focus=false;refresh()
  }
  for(const key of ['jointPose','petPose','glidePose'])$('#'+key).onclick=()=>{draft.focus=key==='petPose';draft.flying=key==='glidePose';refresh()}
  $('#resetFit').onclick=()=>{draft.friend=s.friend;draft.wear=s.wear.slice();draft.focus=draft.flying=false;refresh()}
  $('#equip').onclick=()=>Wardrobe.apply(draft.friend,draft.wear)
  refresh()
  Atelier.wardrobe($('#modelOrbit'),draft)
 }
Object.assign(Archipelago.prototype,{
 townList(q=this.origin,index=-1,kind=-1,flash=''){
  const w=this.world,roster=q.lots.map((v,i)=>[v,i]).filter(([v])=>v[2]>=7)
  if(index<0&&kind<0&&roster.length)index=roster[0][1]
  const rec=q.lots[index],k=rec?.[2]??(kind>=7?kind:7),level=rec?.[4]||0
  const x=rec?.[0]||0,z=rec?.[1]||0,tip=k>=13?w.exchange.detail(q,k,level||1):plans[k][1]
  const cost=w.cost(k,level+1)
  const label=([v,i])=>plans[v[2]][0]+' · '+gradeLabel[v[4]-1]+'阶　'+v[0].toFixed(1)+'，'+v[1].toFixed(1)
  dialogView('营建簿',w.name(q)+'　·　岛上产业',`<div class="harbor workshopView">
   <div class="workPicker"><label>现有建筑 <select id="lotChoice"><option value="-1">${roster.length?'选一座建筑':'尚未营建'}</option>${roster.map(([v,i])=>seaOption(i,index,label([v,i]))).join('')}</select></label>
   <label>图样 <select id="workChoice">${OR.works.map(([name],i)=>seaOption(i+7,k,name)).join('')}</select></label></div>
   ${flash?`<div class="dockFlash" role="status">${flash}</div>`:''}
   ${viewingWindow(plans[k][0]+'　·　拖动可同时旋转')}
   <div class="rankNames">${['初建',...lotStages[k-7]].map((n,i)=>`<div class="${level===i+1?'now':''}"><small>${gradeLabel[i]}阶${level===i+1?' · 当前':''}</small><b>${n}</b><span>${moneyHtml(w.cost(k,i+1))}</span></div>`).join('')}</div>
   <p class="dockHint">${level?tip:OR.works[k-7][3]}　每阶标注本次所需资源。${!level?'在图样中可预览并新建，已有建筑请从上方选择。':''}</p>
   <div class="wharfButtons">
    ${rec?level<3?`<button id="directUpgrade" class="on" ${w.funds(cost)?'':'disabled'}>升至${gradeLabel[level]}阶 ${moneyHtml(cost)}</button>`:'<strong>已达三阶</strong>':''}
    <button id="placeMore" ${w.funds(w.cost(k))?'':'disabled'}>${level?'再建一座':'营建'} ${moneyHtml(w.cost(k))}</button>
    <button id="backMarket">港务司</button><button onclick="arch.plans()">全部营造</button>
   </div><div class="dockFoot">现有资源 ${moneyHtml(w.m.wallet)}<button onclick="panel.close()">返回海面</button></div></div>`,true)
  $('#workChoice').onchange=ev=>this.townList(q,-1,+ev.target.value)
  $('#lotChoice').onchange=ev=>this.townList(q,+ev.target.value,k)
  if($('#directUpgrade'))$('#directUpgrade').onclick=()=>{
   if(q.lots[index]!==rec||!w.upgrade(q,index))return
   this.syncBuildings();this.refresh();this.save();tone(804,.245,.04,1395)
   this.townList(q,index,k,plans[k][0]+'已升至'+gradeLabel[level]+'阶 · '+lotStages[k-7][level-1])
  }
  $('#placeMore').onclick=()=>{
   if(q!==this.origin){
    if(phase!=='idle'||mound)return this.townList(q,index,k,'请等精卫返航后移驻营建。')
    this.setHome(q.x,q.z)
   }
   this.choose(k)
  }
  $('#backMarket').onclick=()=>this.market(q)
  Atelier.gallery($('#modelOrbit'),k)
 }
})

Object.assign(Archipelago.prototype,{
 yardInvite(q){
  const e=this.world.exchange,y=e.guild.yard,t=Treasure.quote(e,q)
  const n=OR.climates.filter((_,i)=>y.charts&(1<<i)).length
  return `<button class="yardEntry" id="visitYard">${badge('junk')}<span>${t?'合造金翎宝船':'金翎宝船 · 七海巡游'}<small>${t?'群岛共建 · '+(y.level+1)+' / 3　'+t.name:'已获 '+n+' / 7 航印 · 运货到不同海域，收集星海羽饰'}</small></span><b>${t?t.ready?'可完工':'去筹备':'看航印'}　›</b></button>`
 },
 shipyard(q=this.origin,flash=''){
  const w=this.world,e=w.exchange,s=e.guild,y=s.yard,t=Treasure.quote(e,q),ports=e.ports()
  const choices=[...new Set([q,...ports])]
  const title=`<div class="yardHead">${viewingWindow('金翎宝船　·　拖动旋转')}<div><small>群岛共建　/　${y.level} 阶</small>
   <h3>金翎宝船</h3><p>从各岛筹集物资，共建海盟船队。三阶完工后，在「航线」中把船型切换为金翎宝船。</p>
   <div class="yardSteps">${Treasure.stages.map((r,i)=>`<div class="${i<y.level?'won':i===y.level?'now':''}"><b>${i<y.level?'✓':i+1}　${r.name}</b><small>${r.gift}</small></div>`).join('')}</div></div></div>`
  const receipt=t?`<div class="dockTitle"><h3>${t.name}</h3><span>在下方切换供料港</span></div>
  <div class="yardStatus">${t.conditions.map(([label,n,m])=>`<span class="${n>=m?'met':''}">${label}　${n}/${m}</span>`).join('')}</div>
  <div class="stockHandoff"><div class="portSail">${townSelect(this,q,choices,'giveFrom')}<button id="giveGoods" class="on" ${t.rows.some(r=>r.give)?'':'disabled'}>投入可用物资</button></div>
  <div class="offering">${t.rows.map(r=>`<div>${itemArt(r.g)}<b>${SeaTrade.goods[r.g]}　${r.paid}/${r.n}</b><small>库存 ${r.held} · 可投 ${r.give}</small><progress max="${r.n}" value="${r.paid}"></progress></div>`).join('')}</div>
  <p class="dockHint">投入列出的可用物资后不可取回。已留给商单、升阶和下一潮制匣的库存不会投入。可以由不同港口分次供料。</p></div>
  <div class="dockRow"><span>持有 ${moneyHtml(this.m.wallet)}</span><button id="finishYard" class="on" ${t.ready?'':'disabled'}>完工 ${moneyHtml(t.cost)}</button></div>`:`<div class="dockTitle"><h3>七海巡游</h3><span>宝船已交货 ${y.sailed} 次</span></div>
   <div class="chartsCollected">${OR.climates.map(([name,sub],i)=>{
    const met=!!(y.charts&(1<<i))
    return `<div class="${met?'collected':''}">${portrait('wonder'+i)}<b>${name}</b><small>${met?'已留航印':sub}</small></div>`
   }).join('')}</div><div class="dockFlash">${y.charts===127?'七海巡游达成 · 换装与伙伴已开放星海羽饰。':'金翎宝船送货抵港即可盖印，同类海域计一次。首达各赠 45 贝与 12 木，集齐七枚解锁星海羽饰。'}</div>`
  dialogView('海盟船坞','海契与船队　·　百鸟归帆',`<div class="harbor yard">${title}${flash?`<div class="dockFlash" role="status">${flash}</div>`:''}${receipt}
   <div class="dockFoot"><button id="yardBack">回到海盟</button><div class="wharfButtons"><button id="yardFleet">管理船队</button><button id="yardWear">换装与伙伴</button></div></div></div>`,true)
  const done=()=>{this.refresh();this.save();this.shipyard(q,e.b.ledger[0])}
  if(t){
   $('#giveFrom').onchange=ev=>this.shipyard(e.get(ev.target.value))
   $('#giveGoods').onclick=()=>{if(Treasure.donate(e,q))done()}
   $('#finishYard').onclick=()=>{if(Treasure.finish(e,q)){Score.cue(2,20);tone(683,.41,.04,1173);done()}}
  }
  $('#yardBack').onclick=()=>this.market(q,4);$('#yardFleet').onclick=()=>this.market(q,1);$('#yardWear').onclick=openWardrobe
  Atelier.ship($('#modelOrbit'))
 }
})

// Quote against the best alternative available at the loading harbour. The
// planner never commissions a ship, sells stock, or edits a route without review.
Archipelago.prototype.quotations=function(q,selected=-1,hull=0){
 const w=this.world,e=w.exchange,{goods,id,distance}=SeaTrade
 if(!e.town(q).pier)return this.market(q,1)
 const load=e.payload(q,hull),ports=e.ports().filter(p=>p!==q&&distance(q,p)<=e.town(q).range)
 const options=Guild.ships.slice(0,e.guild.yard.level===3?4:3)
 const pick=(a,b,filter)=>goods.map((name,g)=>{
  const qty=min(load,max(0,a.port.stock[g]-e.reserved(a,g))),price=e.exportPrice(a,b,g),extra=price-e.local(a,g)
  return {g,price,qty,extra,profit:extra*qty}
 }).filter(r=>filter<0||r.g===filter).sort((x,y)=>Number(!x.qty)-Number(!y.qty)||y.profit-x.profit||y.qty-x.qty||y.extra-x.extra)[0]
 const offers=ports.map(b=>{
  const out=pick(q,b,selected),back=pick(b,q,-1),edit=e.routes.find(r=>r.a===id(q)&&r.b===id(b))
  return {b,out,back,edit,margin:out.profit+max(0,back.profit),issue:e.issue(q,b,edit)}
 }).sort((x,y)=>Number(!!x.issue)-Number(!!y.issue)||Number(!x.out.qty)-Number(!y.out.qty)||y.margin-x.margin)
 const good=v=>`<div>${itemArt(v.g)}<div>${goods[v.g]}　×${v.qty}<small>${v.price} 贝 / 箱　·　比本地 ${v.extra>=0?'+':''}${v.extra}</small></div></div>`
 const list=offers.map(({b,out,back,edit,margin,issue},i)=>`<div class="profitLine"><span><b>${w.name(b)}</b><small>${this.coord(b.x,b.z)} · ${distance(q,b)} 格</small></span>
  ${good(out)}${back.profit>0?good(back):'<span>空船返回</span>'}
  <div><span>${out.qty?(margin>=0?'+':'')+margin+' 贝':'待补货'}</span><button data-auto-plan="${i}" ${issue?'disabled':''}>${issue?'无泊位':edit?'查看调整':'拟定航线'}</button></div></div>`).join('')
 dialogView('商路比价','出发港 · '+w.name(q),`<div class="harbor quotes"><div class="guildPorts">
   <label>去程 <select id="compareGoods"><option value="-1">推荐货物</option>${goods.map((n,i)=>seaOption(i,selected,n)).join('')}</select></label>
   <label>船型 <select id="compareHull">${options.map(([n],i)=>seaOption(i,hull,n)).join('')}</select></label></div>
   <p class="dockHint">按当前两地可售余货，推荐往返比本地出售多赚的潮贝。每船最多 ${load} 箱，优先留货已扣除。实际价格在各程装船时锁定，未扣新航线费用。</p>
   <div class="profitLine quoteKey"><b>目的港</b><b>去程外销</b><b>返程外销</b><b>预计多得</b></div>
   ${list||'<div class="dockFlash">航程内暂无其他港口，升级船坞或在邻岛建渔灯埠。</div>'}
   <div class="dockFoot"><small>点击拟定后勘测水路，确认前不会改动航线。</small><button id="quotesBack">返回航线</button></div></div>`,true)
 $('#compareGoods').onchange=v=>this.quotations(q,+v.target.value,hull)
 $('#compareHull').onchange=v=>this.quotations(q,selected,+v.target.value)
 $('#quotesBack').onclick=()=>this.market(q,1)
 for(const el of panel.querySelectorAll('[data-auto-plan]'))el.onclick=()=>{
  const {b,out,back,edit}=offers[+el.dataset.autoPlan]
  this.planLane(q,edit,{b:id(b),out:out.g,back:back.profit>0?back.g:-1,store:false,backStore:false,ship:hull})
 }
}
