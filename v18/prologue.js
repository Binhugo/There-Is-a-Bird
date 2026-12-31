// Each line has time to stand alone. The same clock drives the camera and the captions.
const Prologue=(()=>{
 const seen='jingwei.16.prologue',box=$('#prologue'),enter=$('#dawnEnter'),skip=$('#skipPrologue')
 const text=$('#dawnCaption'),title=$('#dawnTitle'),echo=$('#dawnEcho'),track=$('#dawnTrack div')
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
 const classic={seconds:38,lines,cuts:[11.7],track:0,start:0}
 let film,stageSet,direct,active=false,kind='',part=-1,reel,prev=0,elapsed=0,clockBase=null,waiting=false,delay=0,invited=false,calm=false,heldFrame=false
 const pauseButton=$('#filmPause'),wash=$('#dawnWash'),pending=[]
 function hold(on){
  heldFrame=on
  prev=0
  pauseButton.innerHTML=icon(on?'play':'pause')
  pauseButton.setAttribute('aria-label',on?'继续动画':'暂停动画')
  Score.hold(on)
 }
 function finish(skipAll=false){
  if(!active)return
  if(heldFrame)hold(false)
  echo.width=echo.height=1;echo.style.opacity=0
  active=false
  if(kind==='first')setLocal(seen,true)
  if(kind==='earned')East.complete(part)
  box.close();document.body.classList.remove('inPrologue')
  last=performance.now()
  if(kind==='index')Annals.open()
  else if(kind==='page')Annals.read(part)
  else if(kind==='earned'&&part===6){showBook(true);Score.cue(2,14)}
  Score.prologue(false)
 }
 let lastShot=0,dissolve=-1
 function begin(id,bridge=false){
  part=id;reel=id<0?classic:Reels[id]
  if(id===5)reel={...reel,lines:reel.lines.map(([at,line])=>[at,DragonDress.describeAscent(line)])}
  const name=id<0?'序':Annals.heading(id)
  box.setAttribute('aria-label','有鸟焉 · '+name)
  $('#dawnMark span').textContent=name
  box.dataset.film=String(id)
  prev=elapsed=delay=0;clockBase=null;waiting=true;invited=false
  text.textContent='';title.hidden=enter.hidden=pauseButton.hidden=true
  pauseButton.innerHTML=icon('pause')
  pauseButton.setAttribute('aria-label','暂停动画')
  lastShot=0;dissolve=bridge?0:-1
  echo.style.opacity=bridge?1:0;wash.style.opacity=0;track.style.transform=bridge?'scaleX('+20/45+')':'scaleX(0)'
  Score.prologue(true,reel.track,reel.start,id<0?1.25:1.65)
 }
 function show(id,source){
  if(active||id>=0&&(id>storyRank()&&!(source==='earned'&&id===passage.pending)||!Reels[id]))return
  if(panel.open)panel.close()
  kind=source
  calm=prefs.calm||matchMedia('(prefers-reduced-motion: reduce)').matches
  active=true
  document.body.classList.add('inPrologue')
  box.showModal();box.focus({preventScroll:true})
  begin(id)
  if(source==='earned')elapsed=min(passage.elapsed,reel.seconds-.3)
 }
 // Enqueue here, but start only on the main loop after the change is saved.
 // Restored saves never pass through an artificial chain of earlier chapters.
 function advance(from,to){
  if(mode!=='story'||from<0||to<=from)return
  if(to===from+1&&to===passage.pending&&!pending.length)pending.push(to)
 }
 function dispatch(){
  if(!pending.length||phase!=='idle'||mound||paused&&!East.suspend||held||pen||frameMode||focusTake||replaying||
   document.hidden||document.querySelector('dialog[open]'))return
  if((order||zone)&&!East.suspend||East.sailing)return
  const next=pending.shift()
  if(next===passage.pending)show(next,'earned')
 }
 function init(){
  box.oncancel=e=>{e.preventDefault();finish(true)}
  skip.onclick=()=>finish(true)
  pauseButton.onclick=()=>hold(!heldFrame)
  box.onclick=e=>{
   if(!active||skip.contains(e.target)||pauseButton.contains(e.target))return
   invited=true
  }
  box.onkeydown=e=>{
   if(!active||e.target===skip||e.target===pauseButton||e.repeat)return
   if(e.code==='Space'||e.key==='Enter'){
    e.preventDefault()
    if(waiting)invited=true
    else hold(!heldFrame)
   }
  }
  document.addEventListener('visibilitychange',()=>{prev=0})
  if(!islandReadError&&!requested&&storySea&&passage.cleared===0&&!passage.pending&&readLocal(seen,false)!==true)show(0,'first')
 }
 const fade=x=>easeWing(clamp(x))
 function draw(t){
  const {seconds,lines,cuts}=reel
  const i=lines.findLastIndex(([at])=>t>=at),[at,verse]=lines[i],end=lines[i+1]?.[0]??seconds
  const isTitle=part<0&&i===lines.length-1,word=isTitle?title:text
  title.hidden=!isTitle
  const label=waiting||isTitle?'':innerWidth<=520&&verse.length>12?
   verse.replace(/^(.*，)/,'$1\n'):verse
  if(text.textContent!==label)text.textContent=label
  word.style.opacity=fade((t-at)/(isTitle?1.25:.56))*fade((end-t)/.48)
  if(isTitle)title.style.transform='translateY(-50%) scale('+(calm?1:.93+.07*fade((t-at)/3.5))+')'
  else text.style.transform='translateY('+(calm?0:(1-fade((t-at)/1.04))*9)+'px)'
  track.style.transform='scaleX('+(t/seconds)+')'
  const cut=cuts.findLast(point=>point<=t)
  if(!calm&&cut>lastShot&&t-cut<.48){
   retain(cut-.001)
   dissolve=cut
  }
  lastShot=t
  echo.style.opacity=dissolve<0?0:1-fade((t-dissolve)/(dissolve===0?1.07:.48))
  renderScene(t,i)
 }
 // Keep the outgoing image only at an actual edit, before WebGL clears the
 // drawing buffer. The camera flight runs without a screen overlay.
 function retain(t){
  renderScene(t)
  const view=renderer.domElement
  echo.width=view.width;echo.height=view.height
  const ctx=echo.getContext('2d',{alpha:false})
  ctx.drawImage(view,0,0)
  ctx.globalCompositeOperation='multiply'
  ctx.fillStyle='rgba(0,31,64,'+Number(wash.style.opacity)+')'
  ctx.fillRect(0,0,view.width,view.height)
 }
 function renderScene(t,i){
  if(part<0){
   if(direct)direct.clear()
   film(calm?[1.7,6.7,9.4,13.7,16.3,19.8,24,27.6,31.2,35.5][i]:t,calm)
  }else{
   if(!direct)direct=makeChronicle(stageSet,wash)
   const at=calm?reel.lines[i][0]:0,end=calm?reel.lines[i+1]?.[0]??reel.seconds:0
   film(calm?(at+end)*.5:t,calm,(moment,still)=>direct.draw(part,moment,still))
  }
 }
 function frame(now){
  if(document.hidden)return
  const dt=prev?clamp((now-prev)/1000,0,.5):0
  prev=now
  try{
   if(!film)film=makeDawn(o=>stageSet=o)
   const s=Score.status(),running=sound?.state==='running',playing=running&&s.id===reel.track
   if(waiting){
    const blocked=sound?.state==='suspended'||sound?.state==='interrupted'
    if(!blocked||invited)delay+=dt
    if(!s.enabled||!s.level||s.failed||playing||delay>2){
     waiting=false;enter.hidden=true;pauseButton.hidden=false
    }else enter.hidden=!blocked||invited
   }else if(!heldFrame){
    if(playing){
     clockBase??=elapsed>0?s.offset-elapsed:reel.start
     elapsed=max(elapsed,s.offset-clockBase)
    }else{clockBase=null;elapsed+=dt}
   }
   if(kind==='earned'&&elapsed-passage.elapsed>=2){passage.elapsed=elapsed;save()}
   if(elapsed>=reel.seconds)return finish()
   draw(elapsed)
  }catch(err){
   console.error(err);finish(true)
  }
 }
 return {init,frame,advance,dispatch,replay:()=>show(-1,'index'),
  chapter:(id,page=false)=>{if(Number.isInteger(id)&&id>=0)show(id,page?'page':'index')},
  get active(){return active},get pending(){return pending.length}}
})()
