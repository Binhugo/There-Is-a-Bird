// Independent stage props. Animated pivots stay separate; small fixed parts
// are assembled once so a village need not cost hundreds of draws per house.
function storyTools(root){
 const seed=randFrom(6312)
 const bake=(dest,tmp)=>{const g=bakeParts(tmp);g.computeVertexNormals();return mesh(dest,g,cutMat,0,0,0)}
 const coral=0xb93626,jade=0x0c5857,silk=0xffe7b2,amber=0xf6bf56,hair=0x191e2a,skin=0xf0b47b
 function figure(child){
  const person=group(root,0,0,0),torso=new T.Group(),face=new T.Group(),head=group(person,0,1.57,0)
  const main=child?coral:0x1c5253,trim=child?0xe67237:0x86291f
  const w=child?.9:1,bead=child?0x30bba0:0xf15026
  function fold(p,c,x,y,z,a,b,h){
   const m=cyl(p,c,x,y,z,a,b,h,22);m.scale.z=.74;return m
  }
  fold(torso,main,0,.47,0,.24,.434,.87)
  fold(torso,trim,0,.125,0,.408,.434,.114)
  for(let j=0;j<21;j++){
   const a=j*tau/21
   const edge=t=>V(.424*t*sin(a),.04+(1-t)*1.92,.32*t*cos(a))
   timber(torso,j%3===0?amber:trim,edge(.92),edge(.555),.011,.004)
   const p=edge(.951);poly(torso,amber,p.x,p.y,p.z,.018,.037,.018)
  }
  for(const y of [.083,.182,.89])fold(torso,amber,0,y,0,.447-.21*y,.45-.21*y,.025)
  fold(torso,main,0,1.105,0,.333*w,.228,.426)
  fold(torso,trim,0,.93,0,.263,.26,.136)
  cyl(torso,skin,0,1.33,0,.106,.118,.224)
  for(let s of [-1,1]){
   silkStroke(torso,silk,[V(-s*.142,1.333,0),V(0,1.199,.214),V(s*.194,1.032,.138)],.04,12)
   silkStroke(torso,amber,[V(-s*.174,1.334,0),V(0,1.165,.223),V(s*.201,1.018,.137)],.012,12)
   ball(torso,main,s*.256,1.241,0,.162,.137,.133)
   const near=s===1&&!child
   const elbow=V(s*.38,near?1:.92,.086)
   const end=V(s*(near?.47:.22),near?1.195:.931,near?.579:.275)
   timber(torso,main,V(s*.263,1.25,0),elbow,.145,.19)
   ball(torso,main,elbow.x,elbow.y,elbow.z,.19,.19,.18)
   timber(torso,main,elbow,end.clone().lerp(elbow,.027),.17,.208,18)
   timber(torso,amber,elbow.clone().lerp(end,.885),end.clone().lerp(elbow,.011),.207,.214,18)
   timber(torso,trim,elbow.clone().lerp(end,.92),end,.216,.219,18)
   if(near){
    ball(torso,skin,.47,1.205,.742,.107,.052,.185)
    for(let i=-1.5;i<=1.5;i++)ball(torso,skin,.47+i*.046,1.222,.877,.024,.032,.103-.013*abs(i))
    ball(torso,skin,.37,1.238,.762,.039,.036,.086).rotation.y=-.27
   }else ball(torso,skin,s*.154,.937,.302,.072,.066,.094)
  }
  ball(torso,amber,0,.939,.202,.09,.086,.035)
  ball(torso,bead,0,.94,.23,.058,.055,.028)
  for(let i=-1;i<=1;i++)timber(torso,trim,V(i*.03,.87,.218),V(i*.05,.603,.292),.012,.036)
  // Twin hair knots for Nüwa, a branching crown and tied beard for Yandi.
  ball(face,0xf7c28a,0,0,0,.243,.276,.222)
  ball(face,hair,0,.079,-.039,.263,.261,.237)
  ball(face,hair,0,-.113,-.161,.219,.304,.13)
  for(let s of [-1,1]){
   ball(face,skin,s*.236,-.035,-.006,.04,.071,.038)
   ball(face,hair,s*.217,.034,.043,.031,.129,.057)
   ball(face,child?0xcb623e:0x68392d,s*.116,-.07,.188,child?.04:.031,.014,.01)
   silkStroke(face,hair,[V(s*.049,child?.048:.077,.217),V(s*.105,.068,.203),V(s*.169,.057,.165)],child?.009:.016,9)
   if(child){
    ball(face,hair,s*.239,.213,-.027,.127,.128,.109)
    ball(face,coral,s*.177,.177,.058,.095,.04,.073).rotation.z=s*.67
    silkStroke(face,coral,[V(s*.247,.143,.054),V(s*.3,.017,-.028),V(s*.275,-.243,-.063)],.018)
    ball(face,amber,s*.271,-.239,-.068,.028,.044,.026)
    ball(face,bead,s*.228,-.105,.036,.019,.038,.021)
    for(let i=0;i<4;i++)ball(face,hair,s*(.045+.046*i),.172-.009*i,.166-.02*i,.086,.088,.055)
   }else{
    silkStroke(face,0x48312a,[V(s*.152,.247,0),V(s*.271,.352,-.06),V(s*.336,.541,-.12)],.032)
    filament(face,[V(s*.336,.541,-.12),V(s*.31,.61,-.12),V(s*.248,.69,-.103)],amber,silk,.032,.002)
    filament(face,[V(s*.258,.344,-.059),V(s*.394,.37,-.03),V(s*.48,.497,-.003)],0xc08036,silk,.033,.003)
    filament(face,[V(0,-.086,.206),V(s*.09,-.095,.212),V(s*.148,-.186,.19)],hair,0x392722,.037,.005)
    ball(face,amber,s*.239,-.101,.012,.022,.043,.019)
   }
  }
  if(!child){
   for(let i=-3;i<=3;i++)filament(face,[V(i*.046,-.157,.159-abs(i)*.013),V(i*.036,-.258,.234),V(i*.014,-.495+.027*abs(i),.262)],hair,0x463127,.055,.004)
   fold(face,0x8f321c,0,.199,0,.268,.279,.111)
   fold(face,amber,0,.25,0,.277,.277,.024)
   poly(face,amber,0,.237,.222,.084,.138,.034)
   poly(face,coral,0,.24,.248,.048,.083,.014)
   ball(face,skin,0,-.047,.211,.032,.047,.038)
  }else silkStroke(face,0x973825,[V(-.04,-.129,.195),V(0,-.14,.193),V(.04,-.129,.195)],.007,7)
  poly(face,coral,0,.104,.213,.016,.026,.011)
  bake(person,torso);bake(head,face)
  const eyes=[-1,1].map(s=>{
   const a=group(head,.104*s,-.001,.201)
   a.rotation.y=s*.42
   ball(a,hair,0,0,0,.033,.041,.016)
   ball(a,0xfff5cf,-.006,.013,.015,.01,.011,.004)
   return a
  })
  if(child)head.scale.setScalar(1.14)
  const tear=child?null:ball(head,new T.MeshBasicMaterial({color:0xc4fbff,transparent:true,opacity:.83}),-.11,-.04,.2,.008,.017,.007)
  return {person,head,hand:V(.47,1.26,.812),
   pose(t,turn,tilt,grief=0){
    if(tear){
     tear.visible=grief>0
     tear.position.set(-.11-grief*.019,-.042-grief*.128,.202-.053*grief*grief)
     tear.material.opacity=.9*sin(PI*grief)
    }
    head.rotation.set(tilt+.021*sin(t*1.62),turn+.035*sin(t*1.25),.017*cos(t*1.74),'YXZ')
    for(const eye of eyes)eye.scale.y=(1-.86*grief)*(1-.97*Math.pow(max(0,cos(t*1.76+(child?0:.55))),170))
   }}
 }
 function base(parent,x,z,r,h,grass=true){
  const earth=new T.Group()
  const top=grass?0x799252:0x887963
  cyl(earth,0x4b554c,0,h*.43,0,r*.84,r*1.07,h*1.08,17)
  cyl(earth,top,0,h-.059,0,r*.82,r*.842,.118,17)
  for(let i=0;i<33;i++){
   const a=i*tau/33,l=r*(.092+.13*seed())
   const k=h*(.65+.35*seed())
   mesh(earth,gem,i%3?0x56635a:0x646554,cos(a)*r*.918,k*.42,sin(a)*r*.918,l,k*.56,l)
   if(grass)poly(earth,i%2?0x769352:0x93aa55,r*.817*cos(a),k*.974,.817*r*sin(a),l*.82,.066,l*.86)
  }
  const rock=bake(parent,earth)
  rock.position.set(x,0,z)
  return rock
 }
 function grove(parent,x,z,r,h,number){
  const trees=new T.Group()
  for(let j=0;j<number;j++){
   const a=j*2.4+.6,rho=r*sqrt((j+.77)/number)*.756
   const s=(.32+seed()*.39)*min(r,2.19)
   mesh(trees,makeCanopy(j%6===0?'cherry':j%3?'pine':'maple',j%3),cutMat,cos(a)*rho,-.013,sin(a)*rho,s,s,s)
  }
  const m=bake(parent,trees);m.position.set(x,h,z)
  return m
 }
 function lantern(parent,x,y,z,size){
  const red=group(parent,x,y,z)
  red.scale.setScalar(size)
  cyl(red,0x583222,0,.36,0,.034,.045,.72)
  cyl(red,gold,0,.683,0,.07,.079,.04)
  ball(red,new T.MeshBasicMaterial({color:0xffb342}),0,.84,0,.121,.176,.121)
  cyl(red,0x315459,0,1.023,0,.031,.183,.106,8)
  poly(red,amber,0,1.089,0,.026,.053,.026)
  const light=glowSprite(red,0,.835,.06,.99,0xffae47)
  return light
 }
 function fledgling(){
  const chick=group(root,0,0,0),head=group(chick,.048,.265,0),flaps=[]
  ball(chick,0xb68950,0,.16,0,.156,.144,.14)
  ball(chick,0xffe0a7,.05,.14,0,.132,.114,.129)
  ball(head,0xd6ab6e,0,.053,0,.16,.148,.151)
  ball(head,0xffde9c,.067,.025,0,.11,.091,.128)
  for(let j=0;j<3;j++)poly(head,0x81532e,-.052+j*.04,.18,-.033+j*.03,.063,.063,.034).rotation.z=.94
  for(let s of [-1,1]){
   ball(head,0x1f1820,.091,.066,s*.111,.035,.039,.031)
   ball(head,0xfffcdf,.106,.08,s*.136,.009,.009,.008)
   ball(chick,0xed8f33,.031,.026,s*.061,.054,.019,.027)
   const wing=group(chick,0,.19,.112*s)
   flaps.push(wing)
   for(let i=0;i<4;i++)ball(wing,i%2?0x9f7645:0xb88f56,-.023-i*.033,0,s*(.057+i*.013),.063,.043,.114-i*.01)
  }
  cyl(head,0xee821c,.19,.035,0,.001,.045,.101,6).rotation.z=-PI/2
  return {chick,head,flaps}
 }
 function village(){
  const port=group(root,0,0,0),lights=[],boats=[]
  for(const [x,z,r,h,n]of [[-3.94,-1.25,2.37,.69,4],[3.41,-2.73,1.95,.88,3],[-.91,-6.1,1.69,.65,1]]){
   base(port,x,z,r,h)
   const palace=new T.Group()
   makePagoda(palace,x,h,z-.35,r*.408,n)
   for(let i=0;i<9;i++){
    const a=i*2.399,k=.61*r
    const s=.49+seed()*.43
    mesh(palace,makeCanopy(i%3?'pine':'cherry',i%3),cutMat,x+k*cos(a),h,z+k*sin(a),s,s,s)
   }
   bake(port,palace)
  }
  const pier=new T.Group()
  for(let i=0;i<24;i++){
   const x=-2.5+.2*i,y=.595+.29*sin(PI*i/23),z=-1.43-.055*i
   box(pier,0x99653c,x,y,z,.213,.081,.634).rotation.y=.25
   if(i%3===0){
    cyl(pier,0x663927,x,y*.5,z,.079,.101,y)
    lights.push(lantern(port,x,y+.037,z+.22,.48))
   }
  }
  bake(port,pier)
  for(const k of [-1,1]){
   const ship=merchantJunk()
   port.add(ship.root);ship.root.scale.setScalar(k>0?1.2:.84)
   ship.root.rotation.y=k>0?.055:PI-.21
   boats.push(ship)
  }
  return {port,boats,lights}
 }
 function drizzle(){
  const g=new T.BufferGeometry(),p=new T.BufferAttribute(new Float32Array(6*440),3)
  g.setAttribute('position',p)
  const rain=new T.LineSegments(g,new T.LineBasicMaterial({transparent:true,color:0xe1f8fb,depthWrite:false}))
  root.add(rain);rain.frustumCulled=false
  const seedArray=Array.from({length:440},()=>[seed(),seed(),seed()])
  return (t,c)=>{
   rain.visible=c>.02
   if(!rain.visible)return
   rain.material.opacity=.46*c
   for(let j=0;j<seedArray.length;j++){
    const [a,b,d]=seedArray[j],y=(b*9+900-t*(6.8+2*d))%9,x=a*19-9+y*.21,z=d*13-8
    p.setXYZ(j*2,x,y,z);p.setXYZ(j*2+1,x-.031,max(0,y-.151),z)
   }
   p.needsUpdate=true
  }
 }
 return {figure,base,grove,lantern,fledgling,village,drizzle}
}
