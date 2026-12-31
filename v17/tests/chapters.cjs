// Drive every shot via the real WebGL scene and the silent fallback clock.
// tests/prologue.cjs separately exercises the audio clock in real time.
const run=require('./fixture.cjs')
run(async({ev,p,assert,pageUrl})=>{
 await p.context().setOffline(true)
 await p.addInitScript(()=>{
  localStorage.setItem('jingwei.16.score',JSON.stringify({enabled:false}))
  localStorage.setItem('jingwei.16.featherPath',JSON.stringify({wishes:5}))
  const raf=requestAnimationFrame
  window.requestAnimationFrame=fn=>fn.name==='frame'?(window.mainTick=fn,1):raf(fn)
 })
 await p.goto(pageUrl+'#story')
 await p.waitForFunction(()=>window.mainTick)
 const before=await ev(()=>{
  window.tick=1000
  frame(tick);showBook();Annals.open()
  window.snapshotMap=()=>[age,time,stage,storyRank(),phase,drops,journal.steps.length,birdPos.toArray(),cam.position.toArray()]
  return snapshotMap()
 })
 assert.equal(await p.locator('[data-reel]').count(),7)
 for(let n=0;n<7;n++){
  await p.setViewportSize(n%2?{width:320,height:568}:{width:800,height:500})
  await p.click('[data-reel="'+n+'"]')
  const result=await ev(n=>{
   const reel=Reels[n],box=$('#prologue'),caption=$('#dawnCaption')
   const render=renderer.render,poses=new Set(),lines=new Set()
   let bad=false
   try{
    renderer.render=function(s,c){
     if(s===scene||c===cam||!c.matrixWorld.elements.every(Number.isFinite)||c.position.y<=0)bad=true
     poses.add(c.position.toArray().join(','))
     return render.call(this,s,c)
    }
    const ok=box.dataset.film===String(n)&&box.open&&Score.sceneId()===reel.track
    frame(tick+=100)
    for(let i=0;i<reel.seconds*2;i++){
     if(!Prologue.active)break
     if(n===0&&Number($('#dawnEcho').style.opacity)>0)bad=true
     const r=caption.getBoundingClientRect()
     if(r.x<0||r.right>innerWidth+1||r.y<0||r.bottom>innerHeight||caption.scrollWidth>innerWidth+1)bad=true
     lines.add(caption.textContent.replace(/\s/g,''))
     frame(tick+=500)
    }
    if(Prologue.active)frame(tick+=10)
    return [ok,bad,reel.lines.every(([,line])=>lines.has(line)),poses.size>reel.seconds,!Prologue.active,!!$('#annalsIndex')]
   }finally{renderer.render=render}
  },n)
  assert.deepEqual(result,[true,false,true,true,true,true],'film '+n+' framing, music, captions, end and return')
  assert.deepEqual(await ev(()=>snapshotMap()),before)
 }
 await p.click('[data-annal="5"]')
 await p.click('#playThisChapter')
 await ev(()=>{frame(tick+=100);frame(tick+=500)})
 await p.keyboard.press('Space')
 const check=()=>ev(()=>[$('#dawnTrack div').style.transform,$('#filmPause').getAttribute('aria-label')])
 const pausedAt=await check()
 assert.equal(pausedAt[1],'继续动画')
 await ev(()=>{for(let i=0;i<6;i++)frame(tick+=500)})
 assert.deepEqual(await check(),pausedAt)
 await p.click('#filmPause')
 await ev(()=>{frame(tick+=500);frame(tick+=500)})
 assert.notEqual((await check())[0],pausedAt[0])
 await p.keyboard.press('Escape')
 await p.waitForSelector('#playThisChapter')
 assert.deepEqual(await ev(()=>snapshotMap()),before)
 await p.click('#annalsContents')
 await p.click('#annalsReplay')
 await ev(()=>{frame(tick+=100);for(let i=0;i<69;i++)frame(tick+=500)})
 assert(await p.isVisible('#dawnTitle'))
 await p.click('#skipPrologue')
 await p.waitForSelector('#annalsIndex')
 assert.deepEqual(await ev(()=>snapshotMap()),before)
 const queued=await ev(()=>{
  panel.close()
  Prologue.advance(0,2)
  const films=[]
  for(let i=0;i<2;i++){
   frame(tick+=50)
   films.push($('#prologue').dataset.film)
   $('#skipPrologue').click()
  }
  return [films,Prologue.pending,Prologue.active,panel.open]
 })
 assert.deepEqual(queued,[['2','3'],0,false,false])
 console.log('Seven complete reels, 185s, narrow and wide shots, pause, skip, queue, classic replay and unchanged map OK')
},800,500)
