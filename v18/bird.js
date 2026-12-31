// All Jingwei actors use the same 玄翎 geometry, including the cinematic doubles.
function makeBird(){
 const {satin}=xuanling,red=0xd94430
 const pivot=group(scene,0,0,0),body=group(pivot,0,0,0),head=group(body,.097,.216,0),tail=group(body,-.263,.017,0)
 const jaw=group(head,.278,.025,0),grip=group(jaw,.25,.099,0)
 const face=group(head,.103,.058,0),legs=[]
 const skin=(root,g,mat=g.attributes.vane?xuanling.quills:satin)=>mesh(root,g,mat,0,0,0)
 skin(body,xuanling.breast)
 skin(face,xuanling.skin,xuanling.face)
 skin(face,xuanling.cheek)
 const upper=skin(head,xuanling.upper),lower=skin(jaw,xuanling.lower)
 // Keep the highlights fixed while a curved lid closes over each iris. Only
 // this uniform belongs to the actor; different birds can blink independently.
 const shut={value:0},gaze=xuanling.iris.clone()
 gaze.onBeforeCompile=shader=>{
  shader.uniforms.closeLid=shut
  shader.fragmentShader='uniform float closeLid;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   vec2 uv=(vMapUv-vec2(.458,.498))*vec2(3.636,3.235);
   float arc=uv.y+.19-.13*uv.x*uv.x;
   float edge=1.55*(1.-closeLid)-abs(arc);
   float aa=max(.016,fwidth(arc)*.55);
   diffuseColor.a*=smoothstep(-aa,aa,edge);
  `)
 }
 const eyes=xuanling.eyes.map(({open,shut})=>{
  const iris=skin(face,open,gaze),lid=skin(face,shut,xuanling.eyelid)
  iris.renderOrder=lid.renderOrder=2
  lid.visible=false
  return {iris,lid}
 })
 const crown=xuanling.crowns.map(g=>skin(face,g))
 const tails=xuanling.streamers.map(g=>skin(tail,g))
 const wings=xuanling.wings.map((g,i)=>{
  const s=i*2-1,base=group(body,.064,.051,s*.162)
  base.name='JingweiWing'
  const arm=skin(base,g)
  arm.rotation.order='YXZ'
  return (flight,beat,glide,turn,t,roll=0)=>{
   const drive=1-.94*glide,lift=sin(beat),pull=cos(beat),bank=turn*s
   const sweep=flight*flight*(3-2*flight),flex=.5-.5*cos(beat-.32)
   const arc=.197+drive*lift*(.842+.183*max(0,lift))+.035*glide+bank*.21
   const clear=max(0,s*roll-.36*bank)*drive*max(0,-lift)
   arm.morphTargetInfluences[0]=1-sweep
   arm.morphTargetInfluences[1]=sweep*(flex*drive*.81+.069)
   arm.rotation.x=-s*((arc+clear)*sweep-.021*(1-sweep)*cos(2.16*t))
   arm.rotation.y=-s*sweep*(.017+.126*drive*max(0,pull)-.06*drive*lift)
   arm.rotation.z=sweep*.058*drive*pull
  }
 })
 for(const s of [-1,1]){
  const leg=group(body,-.048,-.166,s*.096),shank=group(leg,-.061,-.114,0),foot=group(shank,.057,-.088,0)
  const toes=new T.Group()
  legs.push({leg,shank,foot,s})
  ball(leg,0xc37135,-.023,-.034,0,.053,.071,.046).rotation.z=-.38
  ball(leg,0xffd281,-.017,-.037,0,.049,.061,.045).rotation.z=-.38
  timber(leg,0xc7391d,V(-.018,-.04,0),V(-.061,-.114,0),.033,.022)
  ball(shank,red,0,0,0,.026,.026,.026)
  for(let j=0;j<3;j++){
   const k=(j+1)/4
   const band=ball(shank,j===0?0xf3a04c:0xf07133,k*.057,-.088*k,0,.022-j*.001,.006,.021-j*.001)
   band.rotation.z=.575
  }
  timber(shank,red,V(),V(.057,-.088,0),.021,.017)
  ball(toes,red,0,0,0,.048,.022,.036)
  timber(toes,0x73321f,V(-.064,-.018,0),V(-.084,-.032,0),.013,.001,7)
  for(let i=-1;i<=1;i++){
   const x=.119-.019*abs(i)
   silkStroke(toes,red,[V(.019,0,.01*i),V(.064,-.004,.029*i),V(x,-.017,.048*i)],.013,6)
   timber(toes,0x72321f,V(x-.008,-.015,.046*i),V(x+.021,-.029,.05*i),.014,.001)
  }
  silkStroke(toes,red,[V(),V(-.046,-.003,0),V(-.066,-.022,0)],.012,6)
  solidColorMesh(foot,toes)
 }
 const smooth=x=>clamp(x)**2*(3-2*clamp(x))
 const shinA=hypot(.061,.114),shinB=hypot(.057,.088)
 const hinge=Math.atan2(-.114,-.061),ankle=Math.atan2(-.088,.057)
 const centerStone=V(),canopy=body.getObjectByName('JingweiWing')
 // Lift the near wing before sweeping it forward. A dropped wrist lets the
 // primary tips turn down beyond the chick, leaving the elbow arched above it.
 function shelter(cover,t){
  if(cover<=0)return
  const lift=smooth(cover/.79),reach=smooth((cover-.31)/.69)
  wings[0](lift,.69+.048*sin(2.08*t),.22,0,t)
  canopy.rotation.y=-.89*reach
  canopy.rotation.x=.18*sin(PI*lift)+.06*reach
 }
 // Solve both leg joints in the sagittal plane so toes can hold the same
 // perch while the body breathes, bows or begins to spring upward.
 function step({leg,shank,foot,s},t,lift,hop,brake){
  const tilt=body.rotation.z,x=leg.position.x,y=leg.position.y
  const dx=-.055-body.position.x-(x*cos(tilt)-y*sin(tilt))
  const dy=.036+hop*.065-body.position.y-x*sin(tilt)-y*cos(tilt)
  const d=clamp(hypot(dx,dy),.05,shinA+shinB-.00001)
  const k=Math.atan2(dy,dx)-Math.acos(clamp((d*d+shinA*shinA-shinB*shinB)/(2*d*shinA),-1,1))
  const j=Math.acos(clamp((d*d-shinA*shinA-shinB*shinB)/(2*shinA*shinB),-1,1))
  leg.rotation.z=(k-hinge-tilt)*(1-lift)-.53*lift+.08*hop*s
  shank.rotation.z=(j+hinge-ankle)*(1-lift)-1.17*lift
  foot.rotation.z=-(leg.rotation.z+shank.rotation.z+tilt+.023)*(1-lift)-lift*(.83+.076*s*sin(3.4*t))+.19*brake
  foot.rotation.y=s*(.08+.17*brake-.024*lift)
 }
 function pose(t,fly,beat,bow,carry,sprig=false,glide=0,bank=0){
  const stay=(1-fly)*(1-bow)*(1-carry),drive=1-glide*.94
  const look=stay*(.337*sin(t*1.41)+.126*sin(t*2.29)+.194*max(0,cos(t*.84))**5)
  const preen=stay*max(0,cos(t*1.007-4.07))**17,hop=stay*max(0,sin(t*.835-1.2))**70
  const tuck=smooth(fly*1.35),wave=sin(beat-.82)*drive
  const flare=clamp(4*fly*(1-fly)),brake=flare*(1-bow),scan=stay*max(0,sin(t*.917+.8))**18
  body.rotation.x=-.236*bank+.022*wave*fly
  body.position.x=.012*stay*sin(t*1.81)+.024*bow
  head.position.x=.097+.018*scan+.133*fly+.115*bow*(1-fly)+.016*fly*glide
  head.position.y=.216+.029*scan-.066*fly-.013*fly*wave-.019*brake-.048*bow*(1-fly)
  body.position.y=.386+sin(t*3)*.007+fly*(.17+.044*wave)+.065*hop-.014*bow
  body.rotation.z=.047-.172*fly-bow*(.241+.138*fly)-.042*fly*cos(beat-.09)*drive+.041*preen+.046*brake-.039*glide*fly
  head.rotation.z=-.118+.217*fly-bow*(.236+.148*fly)+.035*sin(t*3)*(1-bow)+carry*.067-.154*preen+.08*hop-.037*fly*wave-.086*brake-.064*scan+.066*glide*fly
  head.rotation.y=.84*look-.71*preen+bank*.254+.18*scan
  head.rotation.x=stay*.199*max(0,sin(t*.95))**3-.173*preen-bank*.31
  jaw.rotation.z=-.054-carry*(sprig?.153:.542)-bow*.034*(1-carry)-.114*stay*max(0,sin(t*4))**19*max(0,sin(t*.78))
  grip.position.set(sprig?.205:.322,sprig?.032:.079,0)
  // The lower beak rotates away while the load remains centred between tips.
  if(bow>.24&&fly<.72){
   centerStone.copy(grip.position).applyQuaternion(jaw.quaternion).add(jaw.position)
    .applyQuaternion(head.quaternion).add(head.position).applyQuaternion(body.quaternion)
   body.position.y+=max(0,(sprig?.058:.115)-body.position.y-centerStone.y)*smooth((bow-.24)/.31)*(1-smooth(fly/.72))
  }
  tail.rotation.z=.012+fly*(.021+wave*.057)+bow*.12-.054*hop
  tail.rotation.y=.077*sin(t*2.23)+bank*.57
  tail.rotation.x=bank*-.49
  shut.value=smooth((max(cos(t*1.637-3.53),.922+.078*preen)-.973)/.022)
  for(const {iris,lid} of eyes){iris.visible=shut.value<.99;lid.visible=shut.value>.93}
  for(const side of legs)step(side,t,tuck,hop,brake)
  for(let j=0;j<tails.length;j++){
   const i=j-3,f=tails[j]
   f.rotation.y=i*(.079*fly+.052*flare+.025*bow+.008*sin(t*2.86))
   f.rotation.x=.14*bank+.041*i*flare
   f.rotation.z=.026*sin(t*3.4+i*.37)+.038*flare-.051*fly*drive*sin(beat-1.32-.124*abs(i))
  }
  for(let i=0;i<crown.length;i++){
   const f=crown[i]
   f.rotation.y=.043*bank+.02*sin(2.42*t+i*.18)
   f.rotation.z=.012+.026*sin(t*3.04-.21*i)+.076*bow+.066*fly+.041*wave*fly+.03*scan
  }
  canopy.rotation.set(0,0,0)
  for(const flap of wings)flap(fly,beat,glide,bank,t,pivot.rotation.x)
 }
 pose(0,0,0,0,0)
 return {pivot,pose,grip,body,head,tail,shelter,upper,lower,eyes}
}
function stoneShape(){
 const g=new T.IcosahedronGeometry(1,1),p=g.attributes.position,c=[]
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  const v=.971+.061*sin(x*5+y*8+z*4)+.043*sin(z*17-x*3)
  p.setXYZ(i,x*v,y*v,z*v)
  const seam=abs(y-.24*x+.094*sin(z*4))
  let d=seam<.083?1.361:.91+.128*sin(x*13.7+z*12.9)+.052*cos(y*9.1)
  c.push(d,d*.99,d*.956)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals()
 return g
}
const stoneGeo=stoneShape(),orePaints={}
function orePaint(c){return orePaints[c]??(orePaints[c]=new T.MeshStandardMaterial({color:c,vertexColors:true,flatShading:true,roughness:.95}))}
const bird=makeBird(),stone=mesh(bird.grip,stoneGeo,orePaint(0x907260),0,0,0,.129,.106,.117),branch=group(bird.grip,0,0,0)
cyl(branch,0x84522b,0,0,0,.023,.028,.48,7).rotation.x=PI/2
for(let s of [-1,1])poly(branch,0x8dc342,0,.032,s*.169,.072,.053,.128).rotation.x=s*.58
