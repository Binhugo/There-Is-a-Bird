const run=require('./fixture.cjs')
run(async({p,open,ev,shot})=>{
 await open('free')
 await ev(()=>{
  pause()
  const renderer2=new T.WebGLRenderer({antialias:true})
  renderer2.setSize(1440,920);renderer2.setClearColor(0xb4ddce);renderer2.autoClear=false
  const cvs=renderer2.domElement;document.body.append(cvs)
  cvs.style='position:fixed;inset:0;z-index:99999;display:block'
  const stage2=new T.Scene()
  const a=new T.DirectionalLight(0xfff1ce,2.65),b=new T.DirectionalLight(0xffedbc,1.41)
  a.position.set(2,5,3);b.position.set(-4,2,-2)
  stage2.add(new T.HemisphereLight(0xfff9ed,0xc0cbdc,1.88),a,b)
  function pose(i,obj,dir,r,c){
   stage2.add(obj)
   const cam2=new T.OrthographicCamera(-r,r,r*460/480,-r*460/480,.01,60)
   cam2.position.copy(V(...dir).normalize().multiplyScalar(20)).add(c);cam2.lookAt(c)
   renderer2.setViewport(i%3*480,i<3?460:0,480,460)
   renderer2.render(stage2,cam2);stage2.remove(obj)
  }
  window.previewAnimal=wyrm=>{
   renderer2.clear()
   for(let i=0;i<6;i++){
    if(!wyrm){
     const fly=i===0||i===1?0:i===2?.36:1
     bird.pose(2.17,fly,[0,0,1,1.2,0,-1.4][i],i===2?.75:0,i===5?1:0,false,i===4?1:0)
     bird.pivot.position.setScalar(0);bird.pivot.rotation.set(0,0,0);stone.visible=i===5
     pose(i,bird.pivot,[[.24,.37,1],[1,.31,.28],[0,.27,1],[.55,.23,1],[.39,1,.23],[1,.14,.35]][i],[1.02,1.06,1.26,1.32,1.86,1.67][i],V(-.16,.47,0))
    }else{
     time=i*1.8;dragon.update()
     const focus=dragon.head
     if(i<3){
      let m=focus.clone();m.position.setScalar(0);m.rotation.set(0,0,0)
      pose(i,m,[[.65,.39,.84],[0,.1,1],[1,.27,0]][i],.794,V(0,.086,0))
     }else{
      const obj=dragon.root,c=dragon.joints[22].position,d=V(...[[.5,.11,1],[0,1,0],[1,.47,0]][i-3])
      d.applyAxisAngle(V(0,1,0),time*.32)
      pose(i,obj,d.toArray(),2.96,c)
     }
    }
   }
  }
  previewAnimal(false)
 })
 await shot('精卫动作',80)
 await ev(()=>previewAnimal(true))
 await shot('应龙动作',80)
},1440,920)
