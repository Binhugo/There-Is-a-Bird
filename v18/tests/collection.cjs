const run=require('./fixture.cjs')
run(async({open,p,ev,assert,shot})=>{
 await open('free')
 const s=await ev(()=>{
  const probe=new Float32Array(len)
  for(const v of ['full','empty','sparse','striped']){
   for(let i=0;i<len;i++)probe[i]=v==='empty'||v==='sparse'&&i%3276!==0||v==='striped'&&i%2===0?0:.1+(i%25)*.06
   const res=unpackGrid(packGrid(probe))
   if(res.some((x,i)=>x!==probe[i]))throw Error('grid mismatch '+v)
  }
  if(validate({...JSON.parse(snapshot()),map:'isle-3'}))throw Error('cross-map import should be rejected')
  // A transferred record may be older on one chart and better on another.
  stamps={'isle-1':{stars:2,stones:5},'isle-3':{stars:3,stones:8}}
  setLocal(profileKey,stamps)
  for(let x=.3;x<3.95;x+=.54)for(let z=-.7;z<1.9;z+=.55){build(x,z,'sand');evolve(.7)}
  for(const [x,z,k] of [[.65,.8,'pine'],[1.2,1.1,'pine'],[2.12,1,'cherry'],[2.5,1.52,'cherry'],[3.1,-.2,'maple'],[3.6,-.14,'maple']]){
   if(validTree(x,z))plant(x,z,0,k)
  }
  ui();timeLock=3;skyTime();animateNature();save()
  return [seenCount(),plants.length,starSum(),drops]
 })
 console.log('collected by garden',s)
 const data=await ev(()=>JSON.parse(snapshot()))
 data.medals['isle-1']={stars:1,stones:3}
 data.medals['isle-3']={stars:3,stones:6}
 data.medals['isle-4']={stars:3,stones:4}
 data.medals['isle-6']={stars:20,stones:3}
 data.atlas.turtle=true
 await p.click('#book')
 const fc=p.waitForEvent('filechooser')
 await p.getByText('导入进度',{exact:true}).click()
 p.once('dialog',async d=>d.accept())
 const ls=p.waitForEvent('load')
 await (await fc).setFiles({name:'record.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
 await ls
 await p.waitForFunction(()=>typeof last==='number'&&last>0)
 assert.deepEqual(await ev(()=>[stamps['isle-1'].stars,stamps['isle-3'].stones,stamps['isle-4'].stars,!!stamps['isle-6'],discovered.turtle,starSum(),drops]),[2,6,3,false,true,8,s[3]])
 await p.click('#book');await p.click('.discover');await shot('生灵图鉴')
 await p.getByText('返回山海',{exact:true}).click()
 await p.click('#chart')
 await p.fill('#tideCode','177');await p.getByText('前往',{exact:true}).click()
 await p.waitForFunction(()=>typeof mode!=='undefined'&&mode==='tide-177'&&typeof last==='number'&&last>0)
 assert.deepEqual(await ev(()=>[chart.seed,chart.kind,drops,starSum()]),[177,'refuge',0,8])
 await ev(()=>{build(.74,1.16);evolve(.58)})
 await p.click('#chart');await p.locator('.modes button').first().click()
 await p.waitForFunction(()=>typeof mode!=='undefined'&&mode==='story'&&typeof last==='number'&&last>0)
 assert.deepEqual(await ev(n=>[mode,drops,starSum(),seenCount()>=n,readLocal('jingwei.16.tides',[])[0]],s[0]),['story',0,8,true,'tide-177'])
 await p.click('#chart');await p.locator('.tides button').filter({hasText:'177 ·'}).click()
 await p.waitForFunction(()=>typeof mode!=='undefined'&&mode==='tide-177'&&typeof last==='number'&&last>0)
 assert.equal(await ev(()=>drops),1)
 console.log('compact grid, collection merge, chart isolation, tide code and history OK')
})
