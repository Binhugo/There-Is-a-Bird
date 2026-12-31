const run=require('./fixture.cjs')
run(async({open,p,ev,assert,shot})=>{
 await open('free')
 const cases=[[320,568],[360,640],[390,844],[430,932],[540,720],[620,800],[768,1024],[921,720],[960,640],[1024,768],[1080,720],[1170,760],[1366,768],[1920,1080],[568,320],[640,360],[667,375],[736,414],[844,390],[915,412],[970,480]]
 let issues=[]
 // Show the widest possible story controls as well as the free/playback buttons.
 await ev(()=>{onresize=()=>{};$('#blessing').hidden=false;$('#blessing span').textContent='风 4/6';$('#auto span').textContent='停止连投'})
 for(let [width,height] of cases){
  await p.setViewportSize({width,height})
  const bad=await ev(()=>{
   let selectors=['nav','#extras','#view','#clock','header','aside','footer','#tip']
   let overlap=[]
   for(let i=0;i<selectors.length;i++){
    const a=$(selectors[i]).getBoundingClientRect()
    if(a.width===0)continue
    if(a.left<-.5||a.right>innerWidth+.5||a.bottom>innerHeight+.5)overlap.push(selectors[i]+' viewport')
    for(let j=0;j<i;j++){
     const b=$(selectors[j]).getBoundingClientRect()
     if(a.bottom>b.top+1&&b.bottom>a.top+1&&a.right>b.left+1&&b.right>a.left+1)overlap.push(selectors[i]+' and '+selectors[j])
    }
   }
   return overlap
  })
  if(bad.length)issues.push([width,height,bad])
 }
 console.log('HUD sizes',cases.length,JSON.stringify(issues))
 assert.deepEqual(issues,[])
})
