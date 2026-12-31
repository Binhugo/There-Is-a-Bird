// Only loaded by the TapTap build. Each SDK feature can be absent independently.
;(()=>{
 const doc=document,manual=$('#manual'),root=doc.createElement('section'),msg=doc.createElement('p')
 root.id='tapDesk';root.hidden=true
 const actions=doc.createElement('div'),head=doc.createElement('strong')
 head.textContent='TapTap · 海上行记'
 msg.setAttribute('role','status')
 root.append(head,actions,msg);manual.querySelector('.manualbody').prepend(root)
 const button=(box,label,click)=>{
  const b=doc.createElement('button');b.type='button';b.textContent=label;b.onclick=click;box.append(b);return b
 }
 const config=TAPTAP_CONFIG,boardId=Object.values(config.LEADERBOARDS)[0],sent=new Set()
 let lb,ach,cloud=false,score=0,postAfter=0,lastTry=0
 const failure=()=>{msg.textContent='暂时无法连接 TapTap，请稍后再试'}
 function connect(){
  const tap=globalThis.tap
  if(!tap)return
  if(!cloud&&TapCloud.available()){
   cloud=true;button(actions,'云存档',openCloud)
  }
  if(!ach&&typeof tap.createAchievementManager==='function')try{
   const a=tap.createAchievementManager({toastEnable:true})
   if(typeof a?.unlockAchievement==='function'){
    a.registerListener?.({onAchievementSuccess:()=>{},onAchievementFailure:id=>{sent.delete(id);lastTry=Date.now()}})
    ach=a
    if(typeof a.showAchievements==='function')button(actions,'山海成就',()=>{try{a.showAchievements()}catch{failure()}})
   }
  }catch{}
  if(!lb&&typeof tap.getLeaderboardManager==='function')try{
   const b=tap.getLeaderboardManager()
   if(typeof b?.submitScores==='function'){
    lb=b
    if(typeof b.openLeaderboard==='function')button(actions,'经典群岛榜',()=>{
     try{b.openLeaderboard({leaderboardId:boardId,collection:'public',callback:{onSuccess:()=>{},onFailure:failure}})}catch{failure()}
    })
   }
  }catch{}
  root.hidden=!actions.childElementCount
  if(!root.hidden)$('#help').title='山海手记 · TapTap 服务'
 }
 function update(){
  if(doc.hidden||trialHarbor)return
  // The published board belongs to the classic maps. Never mix the new geography into it.
  const n=chartRecords('classic-').reduce((a,b)=>a+b,0),now=Date.now()
  if(lb&&Number.isInteger(n)&&n>score&&n<=charts.length*3&&now>postAfter){
   postAfter=now+60000
   try{lb.submitScores({scores:[{leaderboardId:boardId,score:n}],callback:{
    onSuccess:()=>{score=Math.max(score,n);postAfter=0},onFailure:()=>{}
   }})}catch{}
  }
  if(!ach||now-lastTry<60000)return
  const w=FeatherPath.exportRecord().wishes,t=endless&&arch?.world?.m?.trade
  const goals={FIRST_SHORE:w>=1,THREE_TREES:w>=2,EIGHT_LIGHTS:w>=5,ISLE_STARS:starSum()>=12,FIRST_TRADE:t?.hauls>0,GOLD_SHIP:t?.guild?.yard?.level>=3}
  for(const [key,done] of Object.entries(goals)){
   const id=config.ACHIEVEMENTS[key]?.displayId
   if(!done||!id||sent.has(id))continue
   sent.add(id)
   try{ach.unlockAchievement({achievementId:id})}catch{sent.delete(id);lastTry=now}
  }
 }
 function openCloud(){
  const dlg=doc.createElement('dialog')
  dlg.className='paper';dlg.id='tapArchive';dlg.setAttribute('aria-label','TapTap 云存档')
  dlg.innerHTML='<div class="dialogHead"><h2>云存档</h2><button aria-label="关闭">×</button></div>'+
   '<div class="content"><p role="status"></p><div class="tapSummaries"></div><div class="actions"></div><p class="hint">主线优先保留开海较多的进度，同阶段与其他地图再比较投石和游玩时间，无尽先比海域数。星数、图鉴与解锁合并保留，外观跟随所选来源。双港试航仅保存在本机。</p></div>'
  const close=dlg.querySelector('button'),note=dlg.querySelector('p'),box=dlg.querySelector('.actions'),details=dlg.querySelector('.tapSummaries')
  close.onclick=()=>dlg.close()
  dlg.oncancel=e=>{if(close.disabled)e.preventDefault()}
  dlg.onclose=()=>dlg.remove()
  doc.body.append(dlg);dlg.showModal()
  async function run(op){
   close.disabled=true;box.replaceChildren();note.textContent=op==='inspect'?'正在核对进度…':'正在合并进度，请勿退出…'
   try{
    const result=await TapCloud[op]()
    if(op==='download'){note.textContent=result;East.discard();location.reload();return}
    if(op==='upload'){details.replaceChildren();note.textContent=result}
    else{
     details.replaceChildren()
     for(const [k,v] of [['本机',result.local],['云端',result.remote||'还没有云存档']]){
      const p=doc.createElement('p');p.textContent=k+'　'+v;details.append(p)
     }
     const choose=()=>{
      box.replaceChildren();note.textContent='选择同步方向，另一端的进度将在确认后合并。'
      const confirmOp=upload=>{
       box.replaceChildren()
       note.textContent=upload?'将本机进度合并到 TapTap 云端？':'将云端进度合并到本机？完成后会重新进入游戏。'
       button(box,'返回',choose);button(box,upload?'确认备份':'确认读档',()=>run(upload?'upload':'download')).className='on'
      }
      button(box,'备份到云端',()=>confirmOp(true))
      if(result.remote)button(box,'读到本机',()=>confirmOp(false))
     }
     choose()
    }
   }catch(err){note.textContent=err.message;button(box,'重新查看',()=>run('inspect'))}
   close.disabled=false
  }
  run('inspect')
 }
 $('#help').addEventListener('click',()=>{connect();update();manual.scrollTop=0;msg.textContent=''})
 connect();update()
 setInterval(()=>{if(!doc.hidden){connect();update()}},3500)
})()
