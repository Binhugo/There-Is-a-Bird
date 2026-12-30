// Each line has time to stand alone. The same clock drives the camera and the captions.
const Prologue=(()=>{
 const seen='jingwei.16.prologue',box=$('#prologue'),enter=$('#dawnEnter'),skip=$('#skipPrologue')
 const text=$('#dawnCaption'),title=$('#dawnTitle'),mist=$('#dawnMist'),track=$('#dawnTrack div')
 const lines=[
  [0,'上古之时，北有山焉，名曰发鸠。'],
  [4.6,'炎帝有女，名曰女娃。'],
  [8,'游于东海，溺而不返。'],
  [11.7,'其灵不灭，化而为鸟。'],
  [15.3,'文首，白喙，赤足。'],
  [18.4,'其名曰精卫。'],
  [21.3,'自此，常衔西山之木石，以堙东海。'],
  [26.3,'一石入海，沧海无痕。'],
  [29.8,'千千万石，或可成山。'],
  [33.8,'有鸟焉']
 ]
 const length=38
 let film,audioOrigin=null,active=false,again=false,prev=0,elapsed=0,waiting=false,delay=0,invited=false,calm=false
 function finish(){
  if(!active)return
  active=false
  setLocal(seen,true)
  box.close()
  document.body.classList.remove('inPrologue')
  last=performance.now()
  if(again)Annals.open()
  else if(elapsed>=length&&!calm)canvas.animate?.([{opacity:0},{opacity:1}],{duration:720,easing:"ease-out"})
  Score.prologue(false)
 }
 function show(replay){
  if(active)return
  if(panel.open)panel.close()
  again=replay
  prev=elapsed=delay=0;audioOrigin=null;waiting=true;invited=false
  calm=prefs.calm||matchMedia('(prefers-reduced-motion: reduce)').matches
  text.textContent='';title.hidden=enter.hidden=true
  mist.style.opacity=1;track.style.transform='scaleX(0)'
  active=true
  document.body.classList.add('inPrologue')
  box.showModal();box.focus({preventScroll:true})
  Score.prologue(true)
 }
 function init(){
  box.oncancel=e=>{e.preventDefault();finish()}
  skip.onclick=finish
  box.onclick=e=>{
   if(!active||skip.contains(e.target))return
   invited=true
  }
  box.onkeydown=e=>{
   if(!active||e.target===skip)return
   if(e.code==='Space'||e.key==='Enter'){e.preventDefault();invited=true}
  }
  document.addEventListener('visibilitychange',()=>{prev=0})
  // Explicit map bookmarks and map-to-map reloads go straight to play.
  if(!requested&&mode==='story'&&readLocal(seen,false)!==true)show(false)
 }
 const fade=x=>easeWing(clamp(x))
 function draw(t){
  const i=lines.findLastIndex(([at])=>t>=at),[at,verse]=lines[i],end=lines[i+1]?.[0]??length
  const isTitle=i===lines.length-1,word=isTitle?title:text
  title.hidden=!isTitle
  const label=waiting||isTitle?'':innerWidth<=520&&verse.length>12?
   verse.replace(/^(.*，)/,'$1\n'):verse
  if(text.textContent!==label)text.textContent=label
  const amount=fade((t-at)/(isTitle?1.25:.62))*fade((end-t)/.54)
  word.style.opacity=amount
  if(isTitle)title.style.transform='translateY(-50%) scale('+(calm?1:.93+.07*fade((t-at)/3.5))+')'
  else text.style.transform='translateY('+(calm?0:(1-fade((t-at)/1.04))*9)+'px)'
  track.style.transform='scaleX('+t/length+')'
  // A wash of cloud carries the cut from the sea to the mountain.
  const cut=calm?0:fade(1-abs(t-11.7)/.94)
  mist.style.opacity=max(cut,fade((t-length+.85)/.85))
  film(calm?[1.7,6.7,9.4,13.7,16.3,19.8,24,27.6,31.2,35.5][i]:t,calm)
 }
 function frame(now){
  if(document.hidden)return
  const dt=prev?clamp((now-prev)/1000,0,.5):0
  prev=now
  try{
   if(!film)film=makeDawn()
   if(waiting){
    const s=Score.status(),blocked=sound?.state==='suspended'||sound?.state==='interrupted'
    if(!blocked||invited)delay+=dt
    if(!s.enabled||!s.level||s.failed||s.id===0&&!blocked||delay>2){
     waiting=false;enter.hidden=true
    }else enter.hidden=!blocked||invited
   }else{
    const s=Score.status()
    // A dropped video frame should not push the stone strike behind the score.
    if(s.id===0&&sound?.state==='running'){
     // A very late unlock rejoins the film where it is instead of freezing it.
     audioOrigin??=elapsed>0?s.offset-elapsed:0
     elapsed=max(elapsed,s.offset-audioOrigin)
    }else{audioOrigin=null;elapsed+=dt}
   }
   if(elapsed>=length)return finish()
   draw(elapsed)
  }catch(err){
   console.error(err)
   finish()
  }
 }
 return {init,frame,replay:()=>show(true),get active(){return active}}
})()
