// The two fitting rooms share the modal and the mirror, but never commit
// one another's drafts. The four pairs are available from the start.
function fittingTabs(isDragon){
 return '<div class="fittingTabs" role="group" aria-label="选择换装角色">'+
  '<button id="dressBird" aria-pressed="'+!isDragon+'">精卫与伙伴</button>'+
  '<button id="dressDragon" aria-pressed="'+isDragon+'">应龙</button></div>'
}
const wingStyles=[['收云','贴肩云翼'],['凌霄','彩绘鸟翼'],['飞练','飘带长翼'],['行雨','团纹蝠翼']]
const clawStyles=[['擒珠','龙指抱握'],['镇岳','重甲阔掌'],['云团','短趾圆掌'],['钩月','长钩鹰爪']]
function openDragonRoom(birdDraft){
 const draft=birdDraft.dragon??={wing:DragonDress.wing,claw:DragonDress.claw,pose:0}
 const cards=(label,key,options,offset)=>{
  const body=options.map(([title,tip],i)=>
   '<button type="button" data-'+key+'="'+i+'" aria-label="'+title+' · '+tip+'">'+
   '<img alt="" draggable="false" src="'+dragonPortraits[offset+i]+'"><b>'+title+'</b><small>'+tip+'</small></button>').join('')
  return '<section class="dragonChoices"><div class="dressHeading"><b>'+label+'</b><small id="'+key+'Pick"></small></div><div class="dragonCards">'+body+'</div></section>'
 }
 const actions=['巡海','展翼','唤雨','观爪'].map((n,i)=>'<button data-flight="'+i+'">'+n+'</button>').join('')
 dialogView('换装与伙伴','精卫与应龙　·　所有模式共用',
  '<div class="harbor dressingRoom"><div class="wardrobe dragonRoom">'+
   '<div class="dressTop">'+fittingTabs(true)+'<button id="defaultDragon">恢复默认</button></div>'+
   '<div class="dressingGrid"><div class="mirror">'+viewingWindow('应龙　·　拖动旋转')+
    '<div class="poseBar" role="group" aria-label="预览动作">'+actions+'</div></div>'+
    '<div class="dragonOptions">'+cards('双翼','wing',wingStyles,0)+cards('龙爪','claw',clawStyles,4)+
    '<div class="fitFoot"><span role="status" id="dragonTip"></span><button id="undoDragon">还原</button><button class="on" id="equipDragon">穿戴</button></div></div></div>'+
    '<p class="dragonHelp">四款双翼和四款龙爪可自由搭配。穿戴后，海上巡游、唤雨、取景和山海册动画会同步更新。</p>'+
   '</div></div>',true)
 function draw(restart){
  for(const button of panel.querySelectorAll('[data-wing],[data-claw],[data-flight]')){
   const {wing,claw,flight}=button.dataset
   const selected=wing!==undefined?+wing===draft.wing:claw!==undefined?+claw===draft.claw:+flight===draft.pose
   button.classList.toggle(flight===undefined?'selected':'on',selected)
   button.setAttribute('aria-pressed',selected)
  }
  const w=wingStyles[draft.wing][0],c=clawStyles[draft.claw][0]
  $('[data-flight="1"]').textContent=draft.wing===2?'随风':'展翼'
  $('#wingPick').textContent='已穿戴 · '+wingStyles[DragonDress.wing][0]
  $('#clawPick').textContent='已穿戴 · '+clawStyles[DragonDress.claw][0]
  $('#dragonTip').textContent=(draft.wing===DragonDress.wing&&draft.claw===DragonDress.claw?'当前':'试穿')+'　'+w+' · '+c
  $('.windowTag').textContent=(draft.pose===3?c+'爪':'应龙')+'　·　拖动旋转'
  if(restart){
   Atelier.clearFoot()
   Atelier.yinglong($('#modelOrbit'),draft)
  }
 }
 $('#dressBird').onclick=()=>{Atelier.clearFoot();openWardrobe('',birdDraft)}
 for(const button of panel.querySelectorAll('[data-wing]'))button.onclick=()=>{
  const wasClose=draft.pose===3
  draft.wing=+button.dataset.wing
  if(wasClose)draft.pose=1
  draw(wasClose)
 }
 for(const button of panel.querySelectorAll('[data-claw]'))button.onclick=()=>{
  draft.claw=+button.dataset.claw;draft.pose=3;draw(true)
 }
 for(const button of panel.querySelectorAll('[data-flight]'))button.onclick=()=>{
  draft.pose=+button.dataset.flight;draw(true)
 }
 $('#defaultDragon').onclick=()=>{Object.assign(draft,DragonDress.defaults,{pose:0});draw(true)}
 $('#undoDragon').onclick=()=>{Object.assign(draft,{wing:DragonDress.wing,claw:DragonDress.claw,pose:0});draw(true)}
 $('#equipDragon').onclick=()=>{
  const saved=DragonDress.save(draft.wing,draft.claw)
  dragon.update()
  panel.close()
  tone(581,.32,.038,966)
  notice(saved?'应龙已穿戴　'+wingStyles[draft.wing][0]+' · '+clawStyles[draft.claw][0]:'应龙已换装 · 本机存储不可用，暂时无法跨模式保存')
 }
 draw(true)
}

