const run=require('./fixture.cjs')
run(async({p,ev,open,shot,assert})=>{
 const devices=[[320,568],[360,640],[390,844],[430,932],[540,720],[620,800],[768,1024],[921,720],[960,640],[1024,768],[1080,720],[1170,760],[1366,768],[1920,1080],[568,320],[640,360],[667,375],[736,414],[844,390],[915,412],[970,480]]
 let issues=[]
 for(let name of ['endless','isle-8','isle-12']){
  await p.setViewportSize({width:390,height:844});await open(name)
  if(name==='endless'){
   await ev(()=>arch.map());await shot('开海竖屏');await ev(()=>panel.close())
   await ev(()=>arch.plans());await shot('营造竖屏');await ev(()=>panel.close())
  }
  await shot('竖屏'+name)
  await ev(()=>{onresize=()=>{};if(endless){arch.m.wallet=[12345,1660];arch.refresh()} })
  for(let [width,height] of devices){
   await p.setViewportSize({width,height})
   const list=await ev(()=>{
    let sels=['nav','#extras','#view','#clock','header','aside','footer','#tip','#voyageHUD']
    const overlap=(a,b)=>a.width&&a.height&&b.width&&b.height&&a.bottom>b.top+2&&b.bottom>a.top+2&&a.right>b.left+2&&b.right>a.left+2
    const warnings=[]
    for(let i=0;i<sels.length;i++){
     const el=$(sels[i]),a=el.getBoundingClientRect()
     if(!a.width||!a.height)continue
     if(a.left<-1||a.top<-1||a.right>innerWidth+1||a.bottom>innerHeight+1)warnings.push(sels[i]+' viewport')
     for(let j=0;j<i;j++)if(overlap(a,$(sels[j]).getBoundingClientRect()))warnings.push(sels[i]+' and '+sels[j])
    }
    if(seaRise&&overlap($('#questDetail').getBoundingClientRect(),$('#surgeView').getBoundingClientRect()))warnings.push('buttons overlap')
    if(document.body.scrollWidth>innerWidth+1)warnings.push('page overflow')
    return warnings
   })
   if(list.length)issues.push([name,width,height,list])
  }
 }
 console.log('Sea/levels layouts:',devices.length*3,JSON.stringify(issues))
 assert.equal(issues.length,0)
})
