// Real offline Chrome playback. Observe gain ramps and wrap each decoded clip
// past its endpoint on a separate, sample-accurate offline audio clock.
const run=require('./fixture.cjs')
run(async({open,ev,p,assert,shot})=>{
 p.setDefaultTimeout(35000)
 await p.context().setOffline(true)
 await p.addInitScript(()=>{
  const make=AudioContext.prototype.createBufferSource
  window.voices=[]
  AudioContext.prototype.createBufferSource=function(){
   const s=make.call(this),connect=s.connect
   s.connect=function(n){window.voices.push({s,n});return connect.call(s,n)}
   return s
  }
 })
 await open('story')
 assert(await ev(()=>Score.status().enabled))
 const wait=id=>p.waitForFunction(n=>Score.status().id===n&&Score.status().gain>.98&&sound.state==='running',id)
 await p.click('#sound')
 await wait(0)
 await shot('东海听音')
 assert.equal(await ev(()=>voices.length),1)
 await p.click('#closeMusic')
 await p.click('#build')
 await p.waitForFunction(()=>Score.status().id===1&&Score.status().gain>.15)
 const gains=await ev(()=>voices.slice(-2).map(x=>x.n.gain.value))
 assert(gains.every(x=>x>0&&x<1))
 assert(Math.abs(gains.reduce((n,x)=>n+x*x,0)-1)<.04)
 await wait(1)
 await ev(()=>{panel.close();timeLock=3;skyTime()})
 await wait(4)
 await ev(()=>{watch=true})
 await wait(2)
 await ev(()=>{watch=false;timeLock=1;skyTime();Score.cue(3,12)})
 await wait(3)
 assert.deepEqual(await ev(()=>voices.map(v=>v.s.loop)),[true,true,true,true,true])
 const decoded=await ev(async()=>{
  const out=[]
  for(const {s} of voices){
   const buf=s.buffer,rate=buf.sampleRate,span=rate>>2
   const ctx=new OfflineAudioContext(2,span*2,rate),copy=ctx.createBufferSource()
   copy.buffer=buf;copy.loop=true;copy.connect(ctx.destination);copy.start(0,(buf.length-span)/rate)
   const x=(await ctx.startRendering()).getChannelData(0)
   const edge=Math.abs(x[span]-x[span-1])
   let maxError=0
   const expected=buf.getChannelData(0)
   for(let i=0;i<span*2;i++)maxError=Math.max(maxError,Math.abs(expected[(buf.length-span+i)%buf.length]-x[i]))
   out.push([buf.duration,edge,maxError])
  }
  return out
 })
 console.log('Ramps',gains,'[duration, loop seam, dropped-sample error]',decoded)
 for(const [duration,edge,err] of decoded)assert(duration>105&&duration<=123&&edge<.035&&err<.0002)
 await p.click('#sound');await p.click('[data-score="0"]');await wait(0)
 await p.click('#effectToggle')
 await ev(()=>{const v=$('#musicVolume');v.value=26;v.dispatchEvent(new Event('input'))})
 await p.click('#musicToggle')
 assert(!await ev(()=>Score.status().enabled))
 await p.reload()
 await p.waitForFunction(()=>typeof last==='number'&&last>0)
 assert.deepEqual(await ev(()=>[Score.status().enabled,Score.status().level,Score.status().effects,Score.status().id]),[false,26,true,-1])
 await p.click('#sound');await p.click('#musicToggle');await wait(0)
 await p.click('#scoreAuto');await p.click('#closeMusic')
 await ev(()=>goMap('harbor'))
 await p.waitForFunction(()=>typeof last==='number'&&last>0&&typeof arch==='object'&&trialHarbor&&arch?.inited)
 await p.click('#tradeDesk')
 await wait(1)
 await p.click('[data-port-tab="1"]');await wait(3)
 await p.click('#panel .dialogHead button')
 await p.click('#sound')
 await p.setViewportSize({width:320,height:568})
 assert(await ev(()=>$('#musicBox').scrollWidth<=$('#musicBox').clientWidth+1))
 await p.click('[data-score="4"]');await wait(4)
 await p.click('#scoreAuto')
 console.log('Default music, automatic and manual playback, offline decoding, sound settings, map changes and small UI OK')
},1280,800)
