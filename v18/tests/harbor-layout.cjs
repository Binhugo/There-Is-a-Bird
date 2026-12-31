// Inspect both in-game controls and the actual scrollable modal contents.
const run=require('./fixture.cjs')
run(async({open,p,assert,ev,shot})=>{
 await open('harbor')
 await ev(()=>{if(!paused)pause();arch.m.wallet=[987654,27981];arch.refresh();onresize=()=>{}})
 const screens=[[320,568],[360,667],[375,812],[390,844],[420,910],[480,860],[568,320],[667,375],[740,820],[820,1180],[1024,640],[1366,768]]
 const bad=[]
 for(const [width,height]of screens){
  await p.setViewportSize({width,height})
  const issues=await ev(()=>{
   const errors=[],w=arch.world
   const test=(label,root=panel)=>{
    const b=root.getBoundingClientRect()
    if(root.scrollWidth>root.clientWidth+1)errors.push([label,'overflow',root.scrollWidth-root.clientWidth])
    const ctrls=[...root.querySelectorAll('button,select')].filter(e=>e.offsetWidth&&e.offsetHeight)
    for(const el of ctrls){
     const a=el.getBoundingClientRect()
     if(a.left<b.left-1||a.right>b.right+1)errors.push([label,el.id||el.textContent.trim().slice(0,8),Math.round(a.left),Math.round(a.right)])
    }
   }
   panel.close()
   const hud=$('#voyageHUD').getBoundingClientRect(),clock=$('#clock').getBoundingClientRect()
   if(hud.left<clock.right&&hud.right>clock.left&&hud.top<clock.bottom&&hud.bottom>clock.top)errors.push(['HUD overlaps day control'])
   $('#tray').hidden=true;openTray(false);test('terrain',$('#tray'))
   const tray=$('#tray').getBoundingClientRect()
   if(tray.x<-.5||tray.right>innerWidth+.5)errors.push(['material tray viewport'])
   $('#tray').hidden=true
   for(let i=0;i<6;i++){
    if(i===5)openWardrobe();else arch.market(arch.origin,i)
    if(!i)for(const el of panel.querySelectorAll('details'))el.open=true
    test(['warehouse','routes','orders','ledger','league','wardrobe'][i])
   }
   arch.quotations(arch.origin);test('compare')
   arch.shipyard();test('treasure')
   arch.townList();test('upgrades')
   arch.planLane(w.tile(1,0));test('plan')
   arch.map(0,0);test('atlas')
   arch.plans();test('town')
   return errors.slice(0,15)
  })
  if(issues.length)bad.push([width,height,issues])
  if(width===390){
   await ev(()=>arch.market());await shot('有鸟焉-竖屏经营')
   await ev(()=>arch.market(arch.origin,1));await shot('有鸟焉-竖屏航线')
   await ev(()=>arch.market(arch.origin,4));await shot('竖屏海盟')
   await ev(()=>openWardrobe());await shot('竖屏同行')
   await ev(()=>arch.townList());await shot('竖屏营建簿')
   await ev(()=>arch.planLane(arch.world.tile(1,0)));await shot('有鸟焉-竖屏开航')
  }
 }
 console.log('Dock on '+screens.length+' viewports',JSON.stringify(bad))
 assert.equal(bad.length,0)
},390,844,{isMobile:true,hasTouch:true})

