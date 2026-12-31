// Exercise the actual game's serialization, conflict resolution and local restore without a TapTap account.
const run=require('./fixture.cjs'),path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url')
const root=path.resolve(__dirname,'..'),source=fs.readFileSync(path.join(root,'tap-cloud.js'),'utf8')
run(async({open,p,ev,assert})=>{
 const game=pathToFileURL(path.join(root,'index.html')).href
 const content=source.replace('return {available,inspect:', 'return {capture,merge,validateSave,apply,summary,available,inspect:')
 await open('free',game)
 await p.addScriptTag({content})
 assert.equal(await ev(()=>TapCloud.available()),false)
 await assert.rejects(ev(()=>TapCloud.inspect()),/仅支持本机/)
 const result=await ev(async()=>{
  const c=TapCloud,d=await c.capture()
  const remote=structuredClone(d)
  remote.medals={'isle-1':{stars:2,stones:33}}
  remote.feathers.wishes=4
  remote.maps.story={...remote.maps.free,map:'story',voyage:{cleared:4,pending:0},drops:8}
  remote.dragon={claw:2,wing:1}
  remote.sea=new OR.Realm(117,homeFloor).data()
  remote.sea.meta.trade.guild.seals=remote.wardrobe.marks=3
  remote.wardrobe.pick={friend:1,wear:[1,1,1]}
  d.maps.free.drops=13
  d.medals={'isle-1':{stars:3,stones:36}}
  const combined=c.merge(c.validateSave(remote),d)
  await c.apply(combined,d)
  return [c.summary(combined),readLocal(key,null).drops,readLocal(mapKey('story'),null).drops,
   readLocal('jingwei.16.yinglong',null),readLocal(featherPathKey,null).wishes]
 })
 assert.deepEqual(result,['东海 4/6 · 群岛 3 星 · 无尽 1 域 · 0 石',13,8,{wing:1,claw:2},4])
 await assert.rejects(ev(async()=>TapCloud.validateSave({...await TapCloud.capture(),maps:{story:{map:'story'}}})),/不完整/)
 await p.goto('about:blank')
 await open('endless',game)
 await p.addScriptTag({content})
 assert.deepEqual(await ev(async()=>{
  const d=await TapCloud.capture()
  return [d.sea.meta.seed,d.maps.story.drops,d.maps.free.drops,d.dragon.claw,d.wardrobe.pick]
 }),[117,8,13,2,{friend:1,wear:[1,1,1]}])
 assert.equal(await ev(async()=>{
  const local=await TapCloud.capture(),partial=structuredClone(local),orig=Storage.prototype.setItem
  partial.medals={};partial.dragon.claw=3
  const before=localStorage.getItem(profileKey)
  Storage.prototype.setItem=function(k,v){if(k==='jingwei.16.yinglong')throw Error('quota');return orig.call(this,k,v)}
  try{await TapCloud.apply(partial,local);return false}
  catch(e){return e.message.includes('本机写入失败')&&localStorage.getItem(profileKey)===before}
  finally{Storage.prototype.setItem=orig}
 }),true)
 console.log('Tap cloud local archive round trip OK')
}).catch(e=>{console.error(e);process.exitCode=1})
