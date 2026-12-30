// Bake collectible medallions from the same geometry, plumage and materials used in play.
const run=require('./fixture.cjs'),fs=require('fs'),path=require('path')
run(async({open,ev,assert})=>{
 await open('free',require('url').pathToFileURL(path.resolve(__dirname,'../index.html')).href)
 const items=await ev(onlyBirds=>{
  const render=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})
  render.setSize(184,184,false);render.setClearColor(0x000000,0)
  const set=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,.01,60)
  const key=new T.DirectionalLight(0xfff1ce,2.75),rim=new T.DirectionalLight(0xffedb1,1.3)
  key.position.set(2,5,3);rim.position.set(-4,2,-2)
  set.add(new T.HemisphereLight(0xfff9ed,0xc0cbdc,2.06),key,rim)
  const pics={}
  function iconView(id,model,dir,rotate=.0){
   model.visible=true;model.position.set(0,0,0);model.rotation.set(0,rotate,0)
   const layer=new T.Group();layer.add(model);set.add(layer)
   lens.position.copy(V(...dir).normalize().multiplyScalar(20));lens.lookAt(0,0,0);lens.updateMatrixWorld()
   layer.updateMatrixWorld(true)
   const bounds=new T.Box3(),p=V()
   model.traverseVisible(o=>{
    if(!o.isMesh)return
    const points=o.geometry.attributes.position
    for(let i=0;i<points.count;i++)bounds.expandByPoint(o.getVertexPosition(i,p).applyMatrix4(o.matrixWorld).applyMatrix4(lens.matrixWorldInverse))
   })
   const middle=bounds.getCenter(V()).applyMatrix4(lens.matrixWorld),size=bounds.getSize(V())
   layer.position.copy(middle).negate()
   const r=max(size.x,size.y)*.527
   lens.left=lens.bottom=-r;lens.right=lens.top=r;lens.updateProjectionMatrix()
   render.render(set,lens)
   pics[id]=render.domElement.toDataURL('image/webp',.92)
   set.remove(layer)
  }
  // Bake neutral unadorned actors, never the current player's carried items.
  const main=makeBird(),small=makeBird()
  main.pose(.42,0,0,0,0)
  iconView('bird',main.pivot,[1,.18,.638])
  small.pose(.71,1,1.16,0,0)
  iconView('sparrow',small.pivot,[1,.27,1.01])
  if(onlyBirds){render.dispose();return {...portraits,...pics}}
  iconView('fish',fish[2].clone(),[.23,.4,1])
  iconView('crab',creatures.crab.g.clone(),[-.45,.49,1])
  iconView('fox',creatures.fox.g.clone(),[.64,.38,1])
  iconView('fawn',creatures.fawn.g.clone(),[.44,.23,1])
  iconView('turtle',tinyTurtle(new T.Group()),[.5,.71,1])
  const butterfly=visitors[0].clone();butterfly.children[1].rotation.z=-.56;butterfly.children[2].rotation.z=.56
  iconView('butterfly',butterfly,[.21,1,.54])
  const firefly=new T.Group()
  ball(firefly,0xffda4f,0,0,0,.053,.067,.053)
  ball(firefly,0x2e5652,0,.068,0,.035,.053,.034)
  for(let s of [-1,1])ball(firefly,0xfdf1b0,.053*s,.062,0,.032,.079,.022).rotation.z=-s*.9
  iconView('glow',firefly,[.54,.3,1])
  iconView('dragon',dragon.head.clone(),[-.83,.38,.83])
  for(let i=1;i<=4;i++){
   const spirit=makeSpirit(i)
   spirit.pose(.28,.84)
   iconView('spirit'+i,spirit.root,[i===4?.79:.51,.197,1])
  }
  for(let i=0;i<plans.length;i++){
   const [name,desc,stars,r,tag]=plans[i],model=createLot([0,0,i,0])
   scene.remove(model);if(model.userData.glow)model.userData.glow.visible=false
   if(i===6)model.userData.turn.rotation.set(.25,.51,.22)
   iconView(tag,model,[.39,.47,1])
  }
  for(let i=0;i<OR.wonders.length;i++){
   const m=createMonument(new T.Group(),i)
   m.glow.visible=false
   iconView('wonder'+i,m.model,[.38,.45,1])
  }
  render.dispose()
  return pics
 },process.argv.includes('--jingwei'))
 assert.equal(Object.keys(items).length,48)
 console.log('Portraits',Object.keys(items).length,JSON.stringify(items).length)
 const file=path.join(__dirname,'../portraits.js')
 fs.writeFileSync(file,'// Rendered by tests/portraits.cjs from the game models.\nconst portraits='+JSON.stringify(items)+'\n')
})
