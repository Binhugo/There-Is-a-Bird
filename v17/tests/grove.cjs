// Browser integration. This profile and clock are disposable.
const run=require('./fixture.cjs'),{pathToFileURL}=require('node:url'),path=require('node:path')
run(async({ev,open,shot,assert,p})=>{
 const source=pathToFileURL(path.resolve(__dirname,'../index.html')).href
 await open('free',source)
 const data=await ev(()=>{
  paused=true
  const start=Date.now()
  Date.now=()=>start
  timeLock=1;seasonLock=0
  const pts=[[2,.4,'cherry'],[2.88,.23,'cherry'],[1.32,-.21,'pine'],[1.97,-.61,'cherry'],[3.41,.97,'maple']]
  for(const [x,z] of pts){
   for(let i=0;i<6&&H(x,z)<.26;i++){build(x,z,'sand');evolve(.63)}
  }
  for(const [x,z,k] of pts){
   if(!validTree(x,z))throw Error('test planting spot '+x+' '+z+' '+H(x,z))
   plant(x,z,0,k)
  }
  evolve(1.78);ui();skyTime();animateWorld()
  yaw=-.51;zoom=3.36;pitch=.49;target.set(2.27,.91,.26);center.copy(target);camera(1)
  enterLens();$('#lensbar').hidden=true;clearTimeout(toast);$('#note').style.opacity=0
  function sample(){
   ShoreGrove.invalidate();animateNature()
   return Object.fromEntries(wildRoot.getObjectByName('林下花信').children.map(m=>[m.name,m.count]))
  }
  const young=sample()
  Date.now=()=>start+3600*1000*4
  time=3.32
  const full=sample()
  let maxRings=0,maxWings=0
  for(let i=0;i<52;i++){
   time=.16*i;animateNature()
   maxRings=Math.max(maxRings,wildRoot.getObjectByName('花漪').count)
   maxWings=Math.max(maxWings,wildRoot.getObjectByName('展羽').count)
  }
  prefs.calm=true
  const calm=sample()
  prefs.calm=false
  PaintQuality.choose('low');const low=sample()
  PaintQuality.choose('fine');time=11.76;sample()
  return {young,full,maxRings,maxWings,calm,low}
 })
 console.log(data)
 assert(data.young.香草>0)
 assert(data.full.香草>data.young.香草)
 assert(data.full.桃花>data.young.桃花)
 assert(data.full.归雀>0&&data.young.归雀===0)
 assert(data.full.落英>0&&data.maxRings>0&&data.maxWings>0)
 assert(data.low.桃花>0&&data.low.落英<data.full.落英&&data.low.香草<data.full.香草)
 assert(data.calm.落英===0&&data.calm.花漪===0&&data.calm.展羽===0)
 await shot('v17-桃花栖鸟')
 await open('isle-1',source)
 assert.equal(await ev(()=>{ShoreGrove.update();return wildRoot.getObjectByName('林下花信').visible}),false)
},1210,770)

