// Each collectible has three independent routes. No story or trial code ever
// credits a cargo delivery, a guild seal, or a shipyard chart.
const FeatherPath=(()=>{
 const key='jingwei.16.featherPath'
 const rules=[
  ['p2','第一片陆地',1,1],['w2','种下三棵树',2,2],['p3','连起三盏海灯',3,3],
  ['w3','连起六盏海灯',4,8],['p4','终章寻得一宝',6,6],['w4','连通八盏海灯',5,8],
  ['w5','终章集齐三宝',8,12]
 ].map(([code,goal,step,trial])=>{
  const pet=code[0]==='p',index=Number(code[1]),spec=(pet?Guild.friends:Guild.styles)[index]
  return {code,pet,index,goal,step,trial,name:spec[0],cost:spec[pet?3:4],bit:Guild.codes[code]}
 })
 const valid=(n,cap)=>Number.isInteger(n)&&n>=0&&n<=cap?n:0
 const stored=readLocal(key,null)
 let wishes=valid(stored?.wishes,5),relics=valid(stored?.relics,3),prizes=valid(stored?.prizes,127)
 let seas=valid(stored?.seas,7),unseen=valid(stored?.unseen,127)&prizes,live=false
 let clears=0,stars=0
 const exportRecord=()=>({wishes,relics,prizes,seas})
 const write=()=>setLocal(key,{...exportRecord(),unseen})
 const has=(s,r)=>r.pet?Guild.unlock(s,r.index):Guild.dress(s,r.index)
 const find=code=>rules.find(r=>r.code===code)
 function importRecord(v){
  if(!v||typeof v!=='object')return
  wishes=max(wishes,valid(v.wishes,5))
  if(v.wishes===5)relics=max(relics,valid(v.relics,3))
  prizes|=valid(v.prizes,127)
  seas=max(seas,valid(v.seas,7))
  write()
 }
 // A pre-update save has terrain and plants, but no chapter counter. Use the
 // story seabed even when the active map is a puzzle, without touching its grid.
 function recoverStory(){
  if(mode==='story'||wishes===5&&relics===3)return
  const d=readLocal('jingwei.sea.'+version+'.story',null)
  if(!d||d.map!=='story'||!Array.isArray(d.plants)||d.plants.length>180||
    !d.plants.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&hypot(...p)<=5.66))return
  try{
   const add=d.grid==='runs1'?unpackGrid(d.fill):d.fill
   if(!Array.isArray(add)||add.length!==len||!add.every(v=>Number.isFinite(v)&&v>=0&&v<2.15))return
   const floorAt=i=>{
    const x=pos.getX(i),z=pos.getZ(i)
    return hypot(x,z)>5.55?Math.fround(-.6):storyFloor(x,z)
   }
   const sample=(x,z)=>{const i=index(x,z);return Math.fround(floorAt(i)+Math.fround(add[i]))}
   const emerged=add.some((v,i)=>v>0&&floorAt(i)<=0&&Math.fround(floorAt(i)+Math.fround(v))>.025)
   const n=storyStep(emerged,d.plants.length,pathLength(sample))
   wishes=max(wishes,n)
   if(n===5)relics=max(relics,foundRelics(sample,d.plants).filter(Boolean).length)
  }catch{/* Leave unreadable saves untouched. */}
 }
 function rememberSea(s){
  const n=valid(s?.yard?.charts,127).toString(2).split('1').length-1
  const flags=valid(s?.outfits?.prizes,127)
  if(n<=seas&&(flags&prizes)===flags)return
  seas=max(seas,n);prizes|=flags;write()
 }
 function share(s){
  if(prizes)s.outfits={marks:0,star:false,...s.outfits,prizes}
 }
 function trialMet(r){
  if(r.code==='w3')return stars>=r.trial
  return clears>=r.trial||r.code==='w5'&&stars>=30
 }
 function mark(){
  const button=$('#wardrobe')
  button.classList.toggle('hasPrize',!!unseen)
  button.title=unseen?'新解锁 · '+rules.filter(r=>unseen&r.bit).map(r=>r.name).join('、'):'换装与伙伴'
 }
 function check(initial=false){
  if(!live)return
  const s=Wardrobe.current(),was=wishes+relics,previous=prizes
  if(mode==='story'){
   wishes=max(wishes,stage)
   if(stage===5)relics=max(relics,unlocked.filter(Boolean).length)
  }
  const records=chartRecords()
  clears=records.filter(Boolean).length;stars=records.reduce((a,b)=>a+b,0)
  const earned=[]
  for(const r of rules){
   if(prizes&r.bit||wishes+relics<r.step&&!trialMet(r))continue
   if(!has(s,r)){earned.push(r.name);unseen|=r.bit}
   prizes|=r.bit
  }
  share(s)
  if(initial||was!==wishes+relics||previous!==prizes){write();mark()}
  if(!initial&&earned.length){
   notice('新解锁 · '+earned.join('、')+'　右上角可试穿')
   tone(932,.32,.028,1397)
  }
 }
 function init(){
  recoverStory()
  live=true;check(true)
 }
 function seen(){if(unseen){unseen=0;write();mark()}}
 function next(isStory){
  const s=Wardrobe.current()
  const left=rules.filter(r=>!has(s,r))
  if(!left.length)return ''
  if(isStory)left.sort((a,b)=>a.step-b.step)
  const r=left[0],a=progress(r,s)[isStory?0:1]
  return '<button class="nextFeather" onclick="openWardrobe(\''+r.code+'\')">'+badge('feather')+'<span>'+a.text+' · 解锁'+r.name+(r.pet?'':'羽饰')+'</span><b>试搭 ›</b></button>'
 }
 function banner(){
  const items=rules.filter(r=>unseen&r.bit)
  if(!items.length)return next(mode==='story')
  const chosen=items.at(-1)
  return '<button class="prizeGift" onclick="openWardrobe(\''+chosen.code+'\')">'+(chosen.pet?portrait('spirit'+chosen.index):badge('feather'))+'<span><small>新解锁　·　所有模式可用</small><b>'+items.map(r=>r.name).join('、')+'</b></span><strong>试搭　›</strong></button>'
 }
 function progress(r,s){
  const t=r.code==='w3',rare=r.code==='w5',count=t?stars:clears,limit=r.trial
  const story=r.step<=5?'第'+'一二三四五'[r.step-1]+'愿 · '+r.goal:r.goal
  const trial=rare?'通关 12 关或集 30 星':t?'累计 8 星':'通过 '+limit+' 关'
  const sum=r.step<=5?wishes:relics,target=r.step<=5?r.step:r.step-5
  const held=rare?(s.outfits?.star?7:seas):Guild.marks(s),needed=rare?7:r.cost
  const row=(text,n,d,unit)=>({text,done:n>=d,value:min(n,d)+'/'+d+unit,ratio:min(1,n/d)})
  const island=row(trial,count,limit,t?'星':'关')
  if(rare){island.done=trialMet(r);island.ratio=max(island.ratio,min(1,stars/30));island.value=clears+'/12关 · '+min(30,stars)+'/30星'}
  return [row(story,sum,target,r.step<=5?'愿':'宝'),island,row(rare?'宝船集齐七海航印':'累积 '+r.cost+' 枚羽印',held,needed,rare?'航印':'羽印')]
 }
 function hint(r,s){
  const [,trial,trade]=progress(r,s)
  return r.name+' · '+r.goal+'，或'+trial.text+'，或'+(r.code==='w5'?'集齐七海航印':r.cost+' 枚羽印')
 }
 function locked(draft,s){
  const codes=new Set(['p'+draft.friend,...draft.wear.map(i=>'w'+i)])
  return rules.filter(r=>codes.has(r.code)&&!has(s,r))
 }
 function count(s){return rules.filter(r=>has(s,r)).length}
 return {init,check,next,rememberSea,share,exportRecord,importRecord,banner,seen,rules,has,find,progress,hint,locked,count}
})()

function unlockBook(s,draft,focus=''){
 const list=FeatherPath.rules.slice()
 if(focus)list.sort((a,b)=>Number(b.code===focus)-Number(a.code===focus))
 const parts=list.map(r=>{
  const yes=FeatherPath.has(s,r),title=r.pet?'伙伴':'羽饰'
  const image=r.pet?portrait('spirit'+r.index):'<i class="giftPin" style="--gem:'+['','','#159588','#7d8dc4','#c67726','#7649a3'][r.index]+'">'+icon('feather')+'</i>'
  const cells=FeatherPath.progress(r,s).map(({text,done,value,ratio},i)=>
   '<div class="giftWay '+(done?'fulfilled':'')+'"><span>'+['主线','试炼','贸易'][i]+'</span><b>'+text+'</b><small>'+(done?'✓ 已达成':value)+'</small><div><i style="width:'+Math.round(100*ratio)+'%"></i></div></div>').join('')
  return '<div class="giftLine '+(focus===r.code?'featured':'')+'"><button data-try="'+r.code+'" aria-label="试搭'+r.name+'">'+image+
   '<span><small>'+title+'</small><b>'+r.name+'</b></span><em class="'+(yes?'owned':'')+'">'+(yes?'已解锁':'试搭')+' ›</em></button>'+cells+'</div>'
 }).join('')
 dialogView('解锁进度','百鸟同行　·　已解锁 '+FeatherPath.count(s)+' / 7',
  '<div class="giftBook"><div class="giftHead"><button id="backFit">‹　回到试衣间</button><span>每行任选一项完成即可，奖励自动领取。</span></div>'+
  '<div class="giftList">'+parts+'</div>'+
  '<p>试炼只计十二张群岛海图，每关取最高星。终章寻珍在点亮八盏海灯后开启。羽印看无尽与双港试航的较高记录。</p>'+
  '<div class="giftGo"><button id="giftStory">山海纪事</button><button id="giftTrials">群岛试炼</button><button id="giftTrade">'+(endless?'海盟接契':'双港试航')+'</button></div></div>',true)
 $('#backFit').onclick=()=>openWardrobe('',draft)
 for(const el of panel.querySelectorAll('[data-try]'))el.onclick=()=>openWardrobe(el.dataset.try)
 $('#giftStory').onclick=()=>goMap('story')
 $('#giftTrials').onclick=()=>openCharts(chartRecords().slice(0,6).every(Boolean)?1:0)
 $('#giftTrade').onclick=()=>endless?arch.market(arch.origin,4):goMap('harbor')
}
