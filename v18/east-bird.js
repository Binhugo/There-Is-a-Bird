// The small bird stays on the player's island. Build it only once that bay
// opens. Its route is the actual dry connection traced by Works.fledglingPath.
function makeNestling(){
 const root=group(scene,0,0,0),body=group(root,0,.035,0)
 const head=group(body,0,.26,.055),wings=[],eyes=[],wakes=[]
 const navy=0x183841,pine=0x237375,flax=0xffedbd,snow=0xfff9dd,gilt=0xf9ba59,russet=0xce482b
 const sleeper=group(scene,0,0,0)
 const ink=c=>new T.MeshBasicMaterial({color:c})
 const wood=group(sleeper,0,.01,0),straw=group(sleeper,0,.041,0)
 timber(wood,0x824526,V(-.38,.03,0),V(.37,.03,0),.093,.067,9)
 for(let i=-1;i<2;i+=2){
  timber(wood,0xaa6436,V(-.36,.015,i*.105),V(.31,.015,i*.105),.057,.037,8)
  if(i===1)timber(wood,0xf2bf76,V(-.381,.03,0),V(-.383,.03,0),.069,.058,9)
  const x=i*.22
  for(let k=0;k<3;k++)ring(wood,0xe4ad63,x+k*.017,.011,0,.147,.011,18).rotation.y=PI/2
 }
 for(let i=0;i<23;i++){
  const a=tau*i/23,rad=.19+.025*sin(i*3.4)
  const b=ball(straw,[0xac6d30,0x7f4922,0xe8ac56,0xf1c979][i%4],rad*cos(a),.048+.023*cos(i*4),rad*sin(a)*.84,.024,.023,.112)
  b.rotation.y=-a;b.rotation.x=sin(i*1.7)*.28
 }
 const leaf=ball(wood,0x83ad67,-.26,.112,.07,.117,.012,.039)
 leaf.rotation.z=-.47;leaf.rotation.y=.3
 for(let i=0;i<2;i++){
  const ripple=ring(sleeper,new T.MeshBasicMaterial({color:0xd0fff0,transparent:true,depthWrite:false}),0,0,0,1,.012,48)
  wakes.push(ripple)
 }
 ball(body,navy,0,.15,-.023,.177,.172,.192)
 ball(body,flax,0,.143,.064,.151,.157,.149)
 ball(head,navy,0,.047,0,.197,.166,.179)
 ball(head,snow,0,.002,.057,.188,.129,.153)
 for(let i=-1;i<=1;i++){
  const tuft=ball(head,i?russet:0xed6840,.048*i,.203,-.053,.036,.025,i?.096:.12)
  tuft.rotation.set(.47,i*-.31,0)
  const tail=ball(body,pine,i*.043,.144,-.198,.046,.031,.14)
  tail.rotation.set(.36,-i*.24,0)
 }
 for(let side of [-1,1]){
  ball(head,0xf89f6e,side*.136,-.019,.145,.035,.014,.015).rotation.y=side*.48
  const eye=group(head,side*.096,.037,.181)
  eyes.push(eye)
  ball(eye,0x603419,0,0,0,.033,.04,.02)
  ball(eye,ink(0x132831),0,.004,.009,.031,.034,.019)
  ball(eye,ink(0xfffef7),-.009,.015,.025,.011,.011,.008)
  const wing=group(body,side*.139,.217,-.006)
  wings.push(wing)
  ball(wing,pine,side*.021,-.049,-.024,.063,.092,.101)
  for(let i=0;i<4;i++){
   const plume=ball(wing,i===0?gilt:0x22535a,side*.036,-.084,-.031-i*.034,.036,.091-i*.006,.028)
   plume.rotation.x=.45+i*.19
  }
  ball(body,russet,side*.067,.006,.047,.041,.015,.059)
 }
 const bill=cyl(head,0xf4ad45,0,-.006,.235,.005,.045,.092,9)
 bill.rotation.x=PI/2;bill.scale.z=.58
 const lower=ball(head,russet,0,-.028,.226,.033,.013,.048)
 const point=V(),look=V()
 let t=0
 function display(on){root.visible=on;sleeper.visible=on}
 function pose(t,flight){
  head.rotation.y=.28*sin(t*2.7);head.rotation.z=.13*cos(3*t)
  head.rotation.x=.065*sin(t*4.1)
  body.position.y=.046+.009*sin(t*5)
  body.rotation.x=-.17*flight+.055*sin(t*4.9)
  lower.position.y=-.03-.012*max(0,sin(7*t))**8
  const blink=1-.94*max(0,cos(t*2.61))**108
  for(let i=0;i<2;i++){
   eyes[i].scale.y=blink
   wings[i].rotation.z=(i?1:-1)*(.087+.078*sin(t*4)+flight*(1.53+sin(22*t)*.9))
  }
 }
 function idle(atHome=false){
  const p=atHome?projectSites[3][2]:Works.docks[1],x=p[0],z=p[1]
  const water=sea.uniforms.surge.value
  const h=H(x,z),floating=h<water+.016
  display(true)
  t=time
  sleeper.position.set(x,max(water+.035,h+.024),z)
  // Ground the little raft when the embankment reaches the castaway.
  for(const a of [-.26,-.13,0,.13,.26])sleeper.position.y=max(sleeper.position.y,H(x+a,z)+.021)
  sleeper.rotation.z=floating?.05*sin(t*2.91):0
  wood.visible=!atHome&&floating
  straw.position.y=wood.visible?.083:.019
  for(let i=0;i<wakes.length;i++){
   const u=(t*.59+i*.5)%1,o=wakes[i]
   o.visible=floating&&!atHome;o.material.opacity=(1-u)*.73
   o.scale.setScalar(.29+.39*u)
  }
  root.position.copy(sleeper.position)
  root.position.y+=straw.position.y+(floating?.038+.016*sin(t*3):.026)
  if(atHome){
   sleeper.visible=false
   root.position.y=max(.04+H(x,z),skyLane.above(x,z)+.027)
  }
  root.rotation.y=atHome?.46+.21*sin(t):-.3+.15*sin(t);pose(t,0)
 }
 function start(line){
  idle();skyLane.refresh()
  const first=root.position.clone()
  const samples=line.filter((_,i)=>i%3===0||i===line.length-1).map(([x,z])=>V(x,max(.1,skyLane.above(x,z)),z))
  // Raise the flight path before roofs, trees or a steep crest. The final
  // perch takes the actual local canopy height rather than a fixed altitude.
  const arc=samples.map((v,i)=>{
   let floor=v.y
   for(let k=max(0,i-4);k<=min(samples.length-1,i+4);k++)floor=max(floor,samples[k].y-.076*abs(k-i))
   return V(v.x,floor+.065+.31*sin(PI*i/(samples.length-1)),v.z)
  })
  arc.unshift(first);arc.push(V(arc.at(-1).x,samples.at(-1).y+.027,arc.at(-1).z))
  return new T.CatmullRomCurve3(arc)
 }
 function fly(course,f){
  const u=easeWing((f-.115)/.765)
  const p=course.getPointAt(u,point),d=course.getTangentAt(u,look)
  root.position.copy(p)
  const wings=clamp(u*8)*clamp((1-u)*8)
  const yaw=Math.atan2(d.x,d.z)
  root.rotation.y=angleBlend(angleBlend(-.3,yaw,u*5),.46,(u-.8)*5)
  pose(t+f*6.8,wings)
  if(f>.25)sleeper.visible=false
  return p
 }
 return {idle,start,fly,display}
}
