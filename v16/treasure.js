// Each shipyard stage accepts physical stock from any island. Its inventory is
// shared with the charter ledger, never computed from lifetime production.
const Treasure=(()=>{
 const stages=[
  {name:'合龙骨',seals:2,ports:2,bill:[[0,12],[3,6],[5,8]],cost:[56,15],gift:'全船队载量 +1'},
  {name:'织云帆',seals:6,ports:2,bill:[[1,15],[2,12],[4,8]],cost:[112,28],gift:'全船队航速 +10%'},
  {name:'饰金翎',seals:12,ports:3,bill:[[3,12],[4,16],[6,8]],cost:[216,54],gift:'可为航线配备金翎宝船'}
 ]
 const empty=()=>({level:0,paid:[0,0,0],charts:0,sailed:0})
 const nat=(n,m=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=0&&n<=m
 function read(y){
  if(y===undefined)return empty()
  if(!y||!nat(y.level,3)||!nat(y.charts,127)||!nat(y.sailed)||!Array.isArray(y.paid)||y.paid.length!==3||
     !y.paid.every((n,i)=>nat(n,stages[y.level]?.bill[i][1]||0))||y.level<3&&(y.charts||y.sailed))throw Error('宝船营造记录无效')
  return {level:y.level,paid:y.paid.slice(),charts:y.charts,sailed:y.sailed}
 }
 function delivery(e,r,b){
  if(r.ship!==3)return
  const y=e.guild.yard,kind=e.climate(b),flag=1<<kind
  y.sailed++
  if(y.charts&flag)return
  y.charts|=flag;e.w.give(45,12);e.w.gain(85)
  e.log('金翎宝船抵达'+OceanRules.climates[kind][0]+' · 获得航印'+(y.charts===127?' · 解锁星海羽饰':'　+45 贝　+12 木'),true)
 }
 function quote(e,q){
  const s=e.guild,y=s.yard,t=stages[y.level]
  if(!t)return null
  const ports=e.ports().length
  const rows=t.bill.map(([g,n],i)=>{
   const held=q.port?.stock[g]||0,open=e.town(q).pier?Math.max(0,held-e.reserved(q,g)):0
   const give=Math.min(n-y.paid[i],open)
   return {g,n,paid:y.paid[i],held,give}
  })
  const conditions=[['羽印',s.seals,t.seals],['通航港口',ports,t.ports]]
  if(y.level===2)conditions.push(['三岛联造',s.counts[3],1])
  const ready=conditions.every(([,cur,n])=>cur>=n)&&rows.every(r=>r.paid===r.n)&&e.w.funds(t.cost)
  return {...t,rows,conditions,ready}
 }
 function donate(e,q){
  const o=quote(e,q)
  if(!o||!o.rows.some(r=>r.give))return false
  const y=e.guild.yard
  for(const [i,{g,give}]of o.rows.entries()){
   q.port.stock[g]-=give;y.paid[i]+=give
  }
  e.w.mark(q);e.log(e.w.name(q)+'送来宝船用料 · '+o.rows.filter(r=>r.give).map(r=>SeaTrade.goods[r.g]+' ×'+r.give).join('、'))
  return true
 }
 function finish(e,q){
  const o=quote(e,q)
  if(!o?.ready||!e.w.pay(o.cost))return false
  const y=e.guild.yard
  y.level++;y.paid=[0,0,0];e.w.gain(120*y.level)
  e.log('合造宝船 · '+o.name+'已完成，'+o.gift,true)
  return true
 }
 return {stages,empty,read,delivery,quote,donate,finish}
})()
