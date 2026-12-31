// A single clock drives both the score and the short action sounds. Audio is
// decoded on demand. Only the current cue and the tail of the last cue overlap.
const Score=(()=>{
 const names=['山海空灵','岛居春晓','应龙出海','千帆逐浪','月照潮汐']
 const places=['山海纪事 · 填海','造岛 · 经营','应龙 · 庆典','海上贸易 · 远航','月夜 · 取景']
 const key='jingwei.16.score',memory=key+'.positions',files=[]
 const pref=readLocal(key,{}),valid=(n,d,hi=100,lo=0)=>Number.isInteger(n)&&n>=lo&&n<=hi?n:d
 let enabled=pref?.enabled!==false,level=valid(pref?.level,49),fx=valid(pref?.fx,45),effects=pref?.effects===true
 let pin=valid(pref?.pin,-1,4,-1),cursor=[0,0,0,0,0]
 try{
  const prev=JSON.parse(sessionStorage.getItem(memory))
  if(Array.isArray(prev)&&prev.length===5)cursor=prev.map(n=>Number.isFinite(n)&&n>=0?n:0)
 }catch{}
 let master,voice=null,opening=-1,request=0,desired=-1,since=0,started=false,departing=false,failed=false,hideTimer
 let cinematic=null,filmPaused=false
 const cues=[0,0,0,0,0]
 function attach(i,str){files[i]=str}
 const vol=()=>enabled?Math.pow(level/100,1.45)*.68:0
 function cue(id,seconds=16){cues[id]=performance.now()+seconds*1000}
 function sceneId(){
  const now=performance.now()
  if(cinematic)return cinematic.id
  if(pin>=0)return pin
  if(watch||focusTake?.kind==='dragon'||now<cues[2])return 2
  if(frameMode||replaying)return 4
  if(arch?.chasing)return 3
  if(panel.open){
   const tab=panel.querySelector('.wharfTabs .on')
   if(tab)return tab.dataset.portTab==='0'?1:3
   if(panel.querySelector('.planPage,.quotes,.yard,.guildIntro,#openSector,.mapGrid'))return 3
   if(panel.querySelector('.drawing,.workshopView,.buildGrid,.quickShop,.townList'))return 1
  }
  if(building!==null||now<cues[1])return 1
  if(now<cues[3])return 3
  if(document.body.classList.contains('night'))return 4
  if(trialHarbor||seaNumber)return 3
  return free?1:0
 }
 function remember(){
  if(voice&&!voice.film)cursor[voice.id]=position(voice)
  try{sessionStorage.setItem(memory,JSON.stringify(cursor))}catch{}
 }
 function position(v){return (v.offset+Math.max(0,sound.currentTime-v.start))%v.duration}
 function gainTo(node,value,dt){
  if(!node)return
  const a=node.gain,t=sound.currentTime,v=a.value
  a.cancelScheduledValues(t);a.setValueAtTime(v,t);a.linearRampToValueAtTime(value,t+dt)
 }
 // Schedule equal-power ramps on the audio clock. The 3D frame rate can
 // fluctuate without interrupting the fades.
 function curve(bus,up,dt){
  const a=bus.gain,t=sound.currentTime,v=up?0:a.value
  a.cancelScheduledValues(t);a.setValueAtTime(v,t)
  for(let n=1;n<=40;n++){
   const x=n*Math.PI/80
   a.linearRampToValueAtTime(up?Math.sin(x):v*Math.cos(x),t+n*dt/40)
  }
 }
 function release(dt){
  if(!voice)return
  const v=voice;voice=null;if(!v.film)cursor[v.id]=position(v)
  curve(v.bus,false,dt)
  v.source.onended=()=>{v.source.disconnect();v.bus.disconnect()}
  v.source.stop(sound.currentTime+dt+.02)
 }
 function refresh(){
  const el=$('#sound'),on=enabled&&level>0
  const title=failed?'音乐暂不可用 · 点此重试':!on?'音乐已关闭 · 声音设置':sound?.state!=='running'?'音乐已开启 · 轻触画面播放':'正在播放 · '+names[voice?.id??sceneId()]
  if(el.title!==title){el.title=title;el.setAttribute('aria-label','音乐与音效 · '+title);el.querySelector('i').innerHTML=icon(on?'sound':'mute')}
  if(!$('#musicBox').open)return
  const status=failed?'浏览器无法解码，请重试':!on?'音乐已关闭':sound?.state!=='running'?'等待轻触播放':!voice?'正在载入…':names[voice.id]+'　·　'+(pin<0?'自动切换':'单曲循环')
  if($('#playingNow').textContent!==status)$('#playingNow').textContent=status
  for(const b of document.querySelectorAll('[data-score]')){
   const id=Number(b.dataset.score)
   b.classList.toggle('on',id===pin);b.setAttribute('aria-pressed',String(id===pin))
   b.classList.toggle('sounding',on&&id===voice?.id)
  }
  $('#musicToggle').textContent=enabled?'音乐已开':'音乐已关'
  $('#effectToggle').textContent=effects?'音效已开':'音效已关'
  $('#musicToggle').setAttribute('aria-pressed',String(enabled))
  $('#effectToggle').setAttribute('aria-pressed',String(effects))
  $('#musicVolume').value=level;$('#fxVolume').value=fx
  $('#musicValue').textContent=level+'%';$('#fxValue').textContent=fx+'%'
 }
 async function fadeTo(id){
  const token=++request
  opening=id
  try{
   const raw=atob(files[id]),bytes=new Uint8Array(raw.length)
   for(let j=0;j<raw.length;j++)bytes[j]=raw.charCodeAt(j)
   const buffer=await sound.decodeAudioData(bytes.buffer)
   if(token!==request||departing||!enabled||!level||document.hidden||id!==sceneId())return
   const source=sound.createBufferSource(),bus=sound.createGain(),offset=(cinematic?.offset??cursor[id])%buffer.duration
   source.buffer=buffer;source.loop=true;source.loopStart=0;source.loopEnd=buffer.duration
   bus.gain.value=0;source.connect(bus);bus.connect(master)
   const dt=cinematic?.fade??(voice?2.8:1.25)
   source.start(0,offset)
   release(dt)
   voice={source,bus,id,offset,start:sound.currentTime,duration:buffer.duration,film:!!cinematic}
   curve(bus,true,dt);failed=false
  }catch{if(token===request)failed=true}
  finally{if(token===request){opening=-1;refresh()}}
 }
 function sync(force=false){
  if(!started||departing||document.hidden)return
  const id=sceneId(),now=performance.now()
  if(desired!==id){desired=id;since=now;failed=false}
  if(sound?.state==='running'&&enabled&&level&&!failed&&voice?.id!==id&&opening===-1){
   if(force||!voice||now-since>=(id===2?300:1250))fadeTo(id)
  }
  refresh()
 }
 function wake(){
  if(!started||departing||document.hidden||filmPaused||!(enabled&&level||effects&&fx))return
  if(!sound){
   try{
    const C=window.AudioContext||window.webkitAudioContext
    if(!C){failed=true;refresh();return}
    try{sound=new C({sampleRate:32000})}catch{sound=new C()}
    master=sound.createGain();master.gain.value=vol();master.connect(sound.destination)
    sound.onstatechange=()=>sync()
   }catch{failed=true;refresh();return}
  }
  if(sound.state==='suspended'||sound.state==='interrupted')sound.resume().catch(()=>{})
  sync()
 }
 function change(){
  setLocal(key,{enabled,level,effects,fx,pin})
  muted=!effects||!fx;failed=false
  if(!enabled||!level){request++;opening=-1;release(.24)}
  gainTo(master,vol(),.23);wake();sync(true)
 }
 function open(){
  $('#musicBox').showModal();failed=false;wake();refresh()
 }
 function conceal(){
  clearTimeout(hideTimer);remember();gainTo(master,0,.2)
  hideTimer=setTimeout(()=>{if(document.hidden&&sound?.state==='running')sound.suspend().catch(()=>{})},240)
 }
 function reveal(){
  clearTimeout(hideTimer);departing=false;wake();gainTo(master,vol(),.65)
 }
 function leave(){
  if(!voice||sound.state!=='running'||document.hidden)return Promise.resolve()
  departing=true;remember();gainTo(master,0,.38)
  return new Promise(done=>setTimeout(done,400))
 }
 // Film starts and crossfades share the soundtrack clock. Keep the player's
 // pinned track and its place in the loop independent of the chapter cue.
 function prologue(on,id=0,offset=0,fade=1.25){
  cinematic=on?{id,offset,fade}:null
  request++;opening=-1;failed=false
  if(on&&voice?.id===id)release(.74)
  if(!on&&voice?.film){
   if(voice.id===sceneId()&&pin<0)voice.film=false
   else if(voice.id===sceneId())release(.74)
  }
  if(started){wake();sync(true)}
 }
 function hold(on){
  filmPaused=on
  if(on&&sound?.state==='running')sound.suspend().catch(()=>{})
  if(!on)wake()
 }
 function init(){
  started=true;muted=!effects||!fx
  $('#sound').onclick=open
  $('#closeMusic').onclick=()=>$('#musicBox').close()
  $('#scoreList').innerHTML=names.map((name,id)=>'<button data-score="'+id+'"><span>'+name+'</span><small>'+places[id]+'</small></button>').join('')
  for(const el of document.querySelectorAll('[data-score]'))el.onclick=()=>{
   pin=+el.dataset.score;enabled=true;if(!level)level=49;change()
  }
  $('#musicToggle').onclick=()=>{enabled=!enabled;if(!level)level=49;change()}
  $('#effectToggle').onclick=()=>{effects=!effects;if(!fx)fx=45;change();tone(880,.19,.04,1175)}
  $('#musicVolume').oninput=e=>{level=+e.target.value;enabled=level>0;change()}
  $('#fxVolume').oninput=e=>{fx=+e.target.value;effects=fx>0;change()}
  $('#fxVolume').onchange=()=>tone(880,.19,.04,1175)
  for(const e of ['pointerdown','click','touchend','keydown'])addEventListener(e,()=>{
   if(sound?.state!=='running')wake()
  },{capture:true,passive:true})
  document.addEventListener('visibilitychange',()=>document.hidden?conceal():reveal())
  addEventListener('pagehide',conceal)
  addEventListener('pageshow',e=>{if(e.persisted)reveal()})
  setInterval(()=>sync(),240)
  wake();refresh()
 }
 return {attach,init,prologue,hold,leave,cue,sceneId,fxVolume:()=>fx/100,status:()=>({id:voice?.id??-1,auto:pin<0,enabled,level,effects,fx,opening,failed,offset:voice?position(voice):0,loop:voice?.source.loop??false,duration:voice?.duration??0,gain:voice?.bus.gain.value??0})}
})()
