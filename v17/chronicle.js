// Shot boundaries and the music in-point are in seconds. The unabridged text stays in Annals.
const Reels=[
 {seconds:20,track:0,start:0,cuts:[],lines:[
  [0,'上古之时，北有山焉，名曰发鸠。'],[3.6,'其上多柘木，漳水出焉。'],
  [6.8,'有鸟焉，文首，白喙，赤足。'],[10.4,'「精卫，精卫。」'],
  [13.7,'山民闻其声，遂以其鸣名之。'],[17,'然此鸟昔日，亦有其名。']]},
 {seconds:25,track:4,start:7,cuts:[16.6,21],lines:[
  [0,'炎帝有女，名曰女娃。'],[3.3,'「日出之地，亦有山川草木乎？」'],
  [6.8,'「东有大海，浩瀚无涯。」'],[9.9,'一日，女娃循日光而去。'],
  [13.1,'忽有长风骤起，黑云蔽日。'],[16.6,'女娃游于东海，溺而不返。'],
  [21,'是夜，山中唯有风声。']]},
 {seconds:26,track:0,start:28,cuts:[6,12.6],lines:[
  [0,'一羽随波，浮沉几度。'],[3.2,'其灵不灭，化而为鸟。'],
  [6,'柘木之间，忽闻清鸣。'],[9.2,'炎帝循声而至。'],
  [12.6,'「女娃？」'],[15.4,'鸟闻其声，敛翼而下，栖于帝掌。'],
  [19.1,'「精卫。」'],[21.7,'帝遂知之，泣下沾襟。']]},
 {seconds:25,track:3,start:12,cuts:[5.5,13.4,19.7],lines:[
  [0,'翌日，天未明。'],[2.6,'精卫往西山，衔一细石。'],
  [5.5,'越千重云岫，投于东海。'],[9.8,'一石入海，沧海无痕。'],
  [13.4,'朝往暮还，寒暑无间。'],[16.8,'每逢西归，声彻林谷。'],
  [19.7,'唯有东行之时，从无一声。'],[22.5,'盖其口中，常衔木石。']]},
 {seconds:28,track:1,start:17,cuts:[7.2,16.8,22.4],lines:[
  [0,'岁月流转，海上一石初露。'],[3.7,'一雏失群，双翼尽湿。'],
  [7.2,'幸有此石，得免于溺。'],[10.7,'精卫栖于其侧，张翼蔽雨。'],
  [14,'此为海上第一处归宿。'],[16.8,'石积成礁，礁连成洲。'],
  [20,'朽木生根，荒石覆青。'],[22.4,'春有百鸟来栖。'],[25.1,'精卫，仍往来于山海之间。']]},
 {seconds:30,track:2,start:4,cuts:[7.7,14.8,21.8],lines:[
  [0,'东海之渊，有神龙焉。'],[3.7,'闻木石相击，遂破浪而起。'],
  [7.7,'「汝之双翼，不过数寸。」'],[11,'「此海万里，汝何以填之？」'],
  [14.8,'「今有一石，便可栖一鸟。」'],[18.4,'「若有一洲，便可庇百鸟。」'],
  [21.8,'「若有千山万岛……」'],[25.2,'应龙振翼入云，自此护其归途。']]},
 {seconds:31,track:4,start:49,cuts:[7.3,14.5,21.4],lines:[
  [0,'昔日孤礁，已成群岛。'],[3.5,'岛上有林，林间有屋，岸边有舟。'],
  [7.3,'每至黄昏，舟人便点起海灯。'],[11,'为一只迟归的小鸟，照亮归途。'],
  [14.5,'有人问，东海可曾填平？'],[18,'无人能答。'],
  [21.4,'东方既白，林间又有鸟东去。'],[25,'沧海未平，山河已生。'],[28,'天地之间，犹有鸟焉。']]}
]

// Direct the seven scenes against the same sea, keeping the actual camera,
// heightfield, weather and goods in transit entirely outside the film.
function makeChronicle(o,wash){
 const {set,star,stone,shade,cliff,plumeRoot,motes,spray,u,shot,fillLight,keyLight,rim}=o
 const R=group(set,0,0,0),kit=storyTools(R),bird=star.pivot,b=bird.position
 const rain=kit.drizzle()
 const shadowInk=shadeMat.clone(),haze=new T.FogExp2(0xfce8c8,.022)
 const shadowOfChick=shadow(R,0,.431,0,.25,.145,shadowInk)
 const E=(t,a,z)=>easeWing((t-a)/(z-a)),blend=(a,b,t)=>a+(b-a)*t
 let family,reef,harbor,dragon,shoals,chick,flight,branch,woods
 const glow=glowSprite(R,0,0,0,1,0xffdd7e)
 const drifting=new T.Group()
 for(let i=0;i<36;i++){
  const shade=i%4?0xfaa18b:0xffedcb
  poly(drifting,shade,0,0,0,.036,.015,.068)
 }
 R.add(drifting)
 function clear(){
  set.fog=null;R.visible=false;bird.scale.setScalar(1);wash.style.opacity=0
  fillLight.intensity=1.91;keyLight.intensity=2.11;rim.intensity=3.3
  if(dragon)dragon.root.visible=false
 }
 function light(n,warm=0){
  u.gloom.value=n
  wash.style.opacity=n*.47
  set.fog.color.setRGB(.93-.74*n,.82-.51*n,.64-.23*n)
  fillLight.intensity=1.91-.47*n
  keyLight.intensity=2.11-.55*n
  rim.intensity=3.3-.59*n+warm
 }
 function dust(t,h,petals=false){
  if(petals){
   drifting.visible=true
   drifting.children.forEach((m,i)=>{
    m.position.set((i*19.83+t*.43)%9-5,(63+6.07*i-.47*t)%6,i*2.64%4-2)
    m.rotation.set(t+i,1.4*t,i+sin(t))
   })
  }else for(const [m,x,y,z] of motes){
   m.visible=true
   m.position.set(4*x-2+.21*cos(t+8*z),h+((y*3+t*.42)%3),4*z-2)
   m.rotation.set(t,t*1.2+z,2*x)
  }
 }
 function archipelago(){
  if(!shoals){
   shoals=group(R,0,0,0)
   for(const [x,z,r,h]of [[-5.2,-4,2.1,1.16],[4.4,-6,2.45,1.32],[-1.7,-10,2.76,.72],[10,-8,2,.85],[-8.5,-12,1.6,.54]]){
    kit.base(shoals,x,z,r,h);kit.grove(shoals,x,z,r,h,13)
   }
  }
  shoals.visible=true
 }
 // A single supporting branch, framed by clusters of mulberry leaves.
 function mulberry(){
  if(branch){branch.visible=true;return}
  const limbs=new T.Group(),random=randFrom(57)
  function stem(a,b,r,s){
   timber(limbs,0x75432d,a,b,r,s,11)
   ball(limbs,0x704128,b.x,b.y,b.z,s,s,s)
  }
  // The long gold-tipped pair sweeps behind the bird on the -X, -Z diagonal.
  const fork=V(-.854,1.505,.012),tip=V(.95,1.52,-.04)
  stem(V(-1.26,-.18,-.84),fork,.273,.127)
  // Give both feet one continuous, gently flattened patch of bark. Otherwise
  // the rear toes hang over the far side in the low-angle shot.
  const log=new T.CatmullRomCurve3([fork,V(-.32,1.473,0),V(0,1.473,0),V(.38,1.474,0),tip])
  const bark=new T.TubeGeometry(log,88,.1,48,false)
  const p=bark.attributes.position,colors=[],grain=new T.Color(0x87492d)
  for(let i=0;i<p.count;i++){
   const t=floor(i/49)/88,mid=log.getPoint(t)
   const a=tau*(i%49)/48,y=cos(a),z=sin(a),x=mid.x
   const pad=1-E(abs(x),.171,.37)
   const ripple=cos(8*a+sin(3*a+5*x)+x*4)
   const r=(.127-.074*t)*(.99+.018*ripple+.043*cos(4*a-4*x))
   const h=blend(mid.y+r*y,1.474+.090*min(1,y*(y>0?1.98:1)),pad)
   const depth=mid.z+z*blend(r,.148,pad)
   p.setXYZ(i,x,h,depth)
   const crease=.081*cos(a*15+2*sin(x*4)+.4*ripple)+.067*ripple+.035*sin(31*a-12*t)
   const contact=exp(-((x+.027)**2/.0022+(abs(depth+.026)-.047)**2/.00079))
   const light=(.91+.16*y+crease)*(1-.55*contact)
   colors.push(grain.r*light,grain.g*light,grain.b*light)
  }
  bark.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  mesh(limbs,bark,silkMat,0,0,0)
  for(const [x,y,z]of [[.96,1.76,-.18],[1.24,1.66,.16],[.85,1.39,.22],[-1.26,2.56,-.198],[-.82,1.51,.471],[-.916,2.92,.132],[-1.42,1.94,-.21]]){
   const a=x>0?tip:fork,b=V(x,y,z)
   stem(a,b,x>0?.038:.063,.015)
   for(let j=0;j<15;j++){
    const angle=j*2.398,spread=.08+.15*random()
    const m=poly(limbs,[0x45805d,0x74a853,0x92a94c,0xb5bf66][j%4],
     x+spread*cos(angle),y+random()*.12,z+spread*sin(angle),spread*.73,.019,.055)
    m.rotation.set(random()*.51,-angle,random()*.88-.32)
   }
   for(let j=0;j<3;j++)for(let n=0;n<7;n++){
    const p=V(x+.081*j+.021*cos(n*2.4),y-.017*n-.075*j,z+.07+.021*sin(n*2.4))
    ball(limbs,j===1?0xa62b30:0x641c39,p.x,p.y,p.z,.029,.029,.029)
   }
  }
  branch=solidColorMesh(R,limbs)
 }
 function autumn(){
  if(woods){woods.visible=true;return}
  const grove=new T.Group(),random=randFrom(806)
  for(let i=0;i<30;i++){
   const x=1.19*(i%15)-8.3,z=i<15?-5.48:-8.37,y=1.03+random()*1.09
   const scale=.97+random()*.91
   mesh(grove,gem,i%2?0x365957:0x456356,x,-.31,z,1.52,y+.35,1.79)
   poly(grove,i%2?0x6b8846:0x82783f,x,y-.22,z,.88,.27,.96)
   mesh(grove,makeCanopy(i%4?'maple':'pine',i%3),cutMat,x,y-.21,z,scale,scale,scale)
  }
  woods=solidColorMesh(R,grove)
 }
 function coast(){
  if(!family){
   const land=group(R,0,0,0)
   kit.base(land,-.4,0,2.57,.83)
   const father=kit.figure(false),girl=kit.figure(true)
   land.add(father.person,girl.person)
   father.person.position.set(-.53,.83,0);father.person.rotation.y=.97
   father.person.scale.setScalar(1.43)
   girl.person.position.set(.8,.83,.31);girl.person.scale.setScalar(.76)
   const L=kit.lantern(land,-1.7,.83,.2,1.17)
   for(const [x,z,k,s]of [[-1.44,-1,'cherry',2.2],[-.26,-1.5,'pine',1.7],[1.01,-.83,'pine',.91]]){
    mesh(land,makeCanopy(k,1),cutMat,x,.83,z,s,s,s)
   }
   const feet=shadow(land,.8,.834,.31,.365,.277)
   shadow(land,-.53,.834,0,.68,.51)
   family={land,father,girl,L,feet}
  }
  family.land.visible=true;family.girl.person.visible=family.feet.visible=false
  family.father.person.rotation.y=.97;family.L.material.opacity=.18
  return family
 }
 function roost(){
  if(!reef){
   const islet=group(R,0,0,0),rock=kit.base(islet,0,0,1.19,.427,false)
   const flora=kit.grove(islet,-.24,-.08,.96,.425,12)
   reef={islet,rock,flora}
  }
  reef.islet.visible=true;reef.flora.visible=false
  reef.islet.scale.setScalar(1)
  return reef
 }
 function air(t,x,y,z,angle,size=1,carry=0){
  bird.visible=true;bird.scale.setScalar(size)
  const lean=.156*sin(1.76*t)
  b.set(x,y+.114*sin(2.51*t),z)
  bird.rotation.set(lean,angle,.042*sin(t*2.58),'YZX')
  o.poseStar(t,1,t*11.2,0,carry,false,.42+.39*sin(1.23*t),lean)
  if(carry){
   stone.visible=true
   star.grip.getWorldQuaternion(stone.quaternion)
   stone.scale.set(.129,.106,.117).multiplyScalar(.957*size)
   star.grip.getWorldPosition(stone.position)
  }
 }
 let passage
 function opening(t){
  if(!passage)passage=flightOverFajiu(o,R,kit)
  passage(t)
 }
 function girlAtSea(t){
  if(t<16.6||t>=21){
   const {father,girl,L,feet}=coast()
   const alone=t>=21
   feet.visible=girl.person.visible=!alone
   const k=E(t,0,9.9),turn=E(t,6.95,9.85)
   girl.pose(t,.12+.21*k,-.32+turn*.14)
   L.material.opacity=alone?.96:.18
   if(alone){
    father.person.rotation.y=1.89
    father.pose(t,.14,.063+.35*E(t,21,25),.64*E(t,21,25))
    light(.88)
    shot(-.57,2.48,.01,2.07,1.14,4.36+(t-21)*.65)
   }else{
    const leave=E(t,8.91,13.1),sky=E(t,9.1,16.6),wind=E(t,11.1,16.6)
    father.person.rotation.y=.86+.74*leave
    father.pose(t,.246+.181*leave,.285-.2*leave+.053*sin(t*1.44),0,0,E(t,4.72,7.33)*(1-E(t,8.73,11)))
    girl.person.rotation.y=-1.17+turn*3.12
    girl.person.position.set(.83+.55*leave,.83+.027*sin(leave*PI*4)**2,.35-.243*leave)
    feet.position.set(girl.person.position.x,.834,girl.person.position.z)
    if(t<12)dust(t,.8,true)
    light(wind*.92);rain(t,E(t,12,15))
    const wide=clamp((o.lens.aspect-.65)/.68)
    shot(.26+(.36+1.36*wide)*sky,2.3-.32*sky,0,1.21-1.91*k-1.03*sky,
     .59-.45*k+1.21*sky,6.16-1.47*k+1.37*sky)
   }
  }else{
   light(.9-.58*E(t,16.6,21))
   rain(t,1-E(t,16.6,19.8))
   o.feather(t,0,0,18.68)
   shot(.028,.146,0,-.54+.21*(t-16.6),1.25,2.71-.21*(t-16.6))
  }
 }
 function spirit(t){
  if(t<6){
   const k=E(t,1.6,5.9)
   light(.64*(1-k),k)
   o.feather(t,.03,.11,.32)
   glow.visible=true;glow.position.copy(plumeRoot.position)
   glow.scale.setScalar(.5+k*k*4);glow.material.opacity=k
   dust(t,0)
   shot(.213,.02,.09,.67-1.06*k,1.09+.64*k,1.35+.66*k)
  }else if(t<12.6){
   mulberry()
   const k=E(t,6,12.6)
   bird.visible=true;bird.scale.setScalar(.71)
   b.set(0,1.562,0);bird.rotation.set(0,-.77,0)
   o.poseStar(t+.3,0,0,.26*(1-E(t,6,8.16)),0)
   star.head.rotation.y+=.54*E(t,9,11.8)
   dust(t,1.27)
   shot(.061,1.834,0,1.18-.92*k,.19-.43*k,1.48+1.33*k)
  }else{
   const {father}=coast()
   const land=E(t,13,17.96)
   const wing=1-E(t,17,18.05)
   const reach=E(t,14.2,17.3)*(1-.15*E(t,21.7,25.8))
   father.pose(t,.09+.22*land,.018+.251*land+.132*E(t,20.8,25),E(t,21.67,24.91),reach)
   const hand=father.person.localToWorld(father.hand.clone())
   bird.visible=true;bird.scale.setScalar(.49)
   b.copy(hand).add(V((1-land)*3.31,1.06*(1-land)+.27*sin(PI*land),.31*(1-land)))
   bird.rotation.set(0,PI+.19,0)
   o.poseStar(t,wing,10.72*t,.18*E(t,19.1,20.7),0,false,.37*wing)
   const k=E(t,12.6,21.7)
   const lean=E(t,19.85,26),tall=clamp((1.28-o.lens.aspect)*2)
   shot(.395-.22*tall-.29*lean,2.803+.068*lean,0,
     .61-.89*k+1.77*lean,.089+.162*k+.15*lean,4.67-1.71*k+.73*tall+.7*lean)
   dust(t,1.37,true)
  }
 }
 function crossing(t){
  if(t<13.4){
   // Remap the beak's real release time to the stone close-up.
   const m=t<5.5?18.62+.8*t:23.02+1.06*(t-5.5)
   const fall=E(m,o.drop-.34,o.splashAt-.04)
   light(.56*(1-E(t,0,5.45)))
   cliff.visible=t<5.5
   o.stageStone(m)
   const k=E(t,0,5.5)
   if(t<5.5)shot(b.x+.124,b.y+.31,b.z,.44-k*.88,.29+.67*k,3.1+k*1.7)
   else{
    const d=max(0,m-o.splashAt)
    const follow=m<o.splashAt?stone.position:o.strike
    const x=blend(b.x+.13,follow.x,fall),y=blend(b.y+.29,follow.y+.17,fall),z=blend(b.z,follow.z,fall)
    shot(x,y,z,1.52-.22*(t-5.5),1.11+.78*fall+.46*d,4.78-fall*2.39+d*1.54)
   }
  }else{
   const back=t<19.7,k=back?t-13.4:t-19.7
   if(back){
    autumn();dust(t,1.83,true)
    u.saffron.value=.96
    light(.11+.29*E(k,0,6.3))
    air(t,(3-k)*1.61,2.97+.32*cos(k),-.31*k,PI-.18,.86)
    shot(b.x-.24,b.y+.49,b.z,2.43-.61*k,1.82-.23*k,6.28-.29*k)
   }else{
    light(.91-.27*E(k,0,5.3),.98);u.horizon.value=-1.76
    o.sunDir.set(-.29,.164,-1).normalize()
    air(t,(k-3)*1.82,.83+.14*cos(k),.91*k,-.46,.86,1)
    shot(b.x+.11,b.y+.53,b.z,4.84-.76*k,.11+.024*k,3.44+.52*k)
   }
  }
 }
 function refuge(t){
  const {islet,flora}=roost()
  if(t<16.8){
   const wet=1-E(t,12.9,16.74)
   light(.64*wet);rain(t,.93*wet)
   if(!chick)chick=kit.fledgling()
   const q=chick.chick,home=E(t,3.46,8.76),flight=1-home
   q.visible=t>2
   q.position.set(-.21-flight*3.33,.43+flight*(.84+.15*sin(t*3.23)),.551+.21*flight)
   shadowOfChick.visible=home>.84;shadowOfChick.position.x=q.position.x
   shadowOfChick.position.z=q.position.z;shadowInk.opacity=.23*E(home,.84,1)
   q.rotation.y=-.26-.12*home
   chick.head.rotation.z=.082*sin(t*4)-.28+.42*E(t,10,13.4)
   chick.flaps.forEach((f,j)=>f.rotation.x=(j?1:-1)*(.87*home+flight*sin(t*17)))
   const reach=E(t,8.2,11.31),flap=1-E(t,10.26,11.26)
   bird.visible=t>=7.2
   b.set(3.94*(1-reach)+.074,.438+1.61*(1-reach),-.136)
   bird.rotation.set(0,PI+.19,0)
   o.poseStar(t,flap,10.12*t,0,0,false,flap*.31)
   // Fold the far wing normally and keep the near wing as a canopy. The
   // young bird sits on the same rock, forward of Jingwei's planted feet.
   const cover=E(t,10.96,12.57)
   star.shelter(cover,t)
   shade.visible=reach>.92;shade.position.set(b.x,.432,b.z);shade.material.opacity=.24*E(reach,.92,1)
   if(t<7.2){
    const k=E(t,0,7.2)
    shot(-.08-1.37*k,.59+.19*k,.11,1.22-1.34*k,.49+1.22*k,3.42+3.12*k)
   }else{
    const k=E(t,7.2,16.8)
    shot(.04,.886,.028,-1.02+.84*k,.27+.34*k,5.35-2.39*k)
   }
  }else{
   const k=E(t,16.8,22.42)
   flora.visible=true;flora.scale.setScalar(max(.002,E(t,18.46,22.04)))
   islet.scale.set(1+1.43*k,1+.36*k,1+1.43*k)
   archipelago()
   if(t<22.4){
    u.ringAt.value.set(0,0,t-16.9)
    shot(0,.41+.56*k,0,1.47-3*k,1.19+1.7*k,4.8+3.6*k)
   }else{
    if(!flight){
     flight=Array.from({length:5},()=>kit.fledgling())
    }
    flight.forEach(({chick,flaps},i)=>{
     chick.visible=true;chick.scale.setScalar(.77)
     chick.position.set((t-25)*1.62-i*.76,2.63+i*.27+.18*sin(4*t+i),1.1-i*.65)
     flaps.forEach((f,j)=>f.rotation.x=(j?1:-1)*1.14*sin(t*14+i*.63))
    })
    dust(t,1,true)
    air(t,(t-25)*1.71,3.35,1.85,.054,.77)
    shot(.18+b.x*.72,3.16,1,.91,.35,6.41)
   }
  }
 }
 function encounter(t){
  if(!dragon)dragon=makeYinglong(R)
  const exit=E(t,21.8,29.9)
  const rise=E(t,0,6.5)
  const a=.45+.15*t,phase=.32*a+.37
  // Pose the spine in its local coordinate system before positioning the
  // entire dragon. The two actors always occupy distinct flight corridors.
  const root=dragon.root
  root.rotation.set(0,0,0);root.position.set(0,0,0);root.scale.setScalar(1)
  root.updateMatrixWorld(true);dragon.update(0,a,.45+t*.84)
  root.rotation.y=PI-phase-.26
  root.scale.setScalar(1.51)
  const y=2.058+.13*sin(1.37*t)+1.37*exit
  const aim=V(1.12+1.8*(1-rise)+2.76*exit,y+.23*(1-rise),-1.14-.64*exit)
  root.position.copy(aim).sub(dragon.joints[0].position.clone().applyQuaternion(root.quaternion).multiplyScalar(1.51))
  light(.67*(1-exit));rain(t,.57*(1-exit))
  const {islet}=roost()
  islet.position.set(-1.08,0,.19);islet.scale.set(.86,1.82,.86)
  bird.visible=true
  shade.visible=true;shade.position.set(-1.05,.782,.21);shade.material.opacity=.26
  b.set(-1.05,.783,.21);bird.rotation.set(0,.18,0)
  o.poseStar(t,0,0,.065*max(0,sin(2.3*t)),0)
  star.head.rotation.z+=.132
  if(t<7.7){
   const k=E(t,0,7.7)
   shot(1.83,1.31,-1.42,3.7-5.41*k,1.25+.94*k,10-4*k)
   u.ringAt.value.set(2.43,-1.06,t-1.48)
  }else if(t<14.8){
   const k=E(t,7.7,14.8)
   shot(.85-.51*k,1.89,-.92,-1.88-1.32*k,.25+.23*k,3.38+2.87*k)
  }else if(t<21.8){
   const k=E(t,14.8,21.8)
   shot(-.94+.49*k,1.23+.163*k,.08,1.4-1.69*k,.04+.23*k,2.74+2.21*k)
  }else{
   u.saffron.value=.18+.35*exit
   o.sunDir.set(.03,.132,-1).normalize()
   shot(.42+1.12*exit,1.55+.95*exit,-.6,-1.79+3.4*exit,1.76-2.67*exit,7.87+3.62*exit)
  }
 }
 function homeward(t){
  if(!harbor)harbor=kit.village()
  harbor.port.visible=true
  for(const ship of harbor.boats)ship.root.visible=t<21.4
  if(t<21.4){
   const dark=E(t,2,10)
   light(.69*dark)
   harbor.lights.forEach((l,i)=>{l.material.opacity=.07+.93*E(t,7.33+i*.47,8+i*.47);l.scale.setScalar(1.81+.16*sin(3.1*t+i))})
   harbor.boats.forEach(({root,body},i)=>{
    root.position.set((i?1:-1)*(5.31-t*.427),.045+.017*sin(2.5*t+i),i?1.76:3.14)
    body.rotation.x=.031*sin(2.4*t+i)
    body.rotation.z=.041*cos(t*1.51)
   })
   if(t<7.3){
    const k=E(t,0,7.3)
    shot(-1.17*k,.98,-2,3.53-6*k,4.69-2.68*k,12.7-3.14*k)
   }else if(t<14.5){
    const k=E(t,7.3,14.5)
    shot(-1.93+3.54*k,1.12,-2,1.51,1.41-.79*k,4.72+1.36*k)
   }else{
    const k=E(t,14.5,21.4)
    shot(.188,.99,-1.61,-3.1+5.37*k,2.83+2.81*k,8.72+4.43*k)
    air(t,1.55*(t-18.6),2.47,3.45,.18,.72)
   }
  }else{
   const k=E(t,21.4,31),s=t-21.4
   for(const lamp of harbor.lights)lamp.material.opacity=.1
   u.saffron.value=.64-.4*k
   o.sunDir.set(.17,.156,-1).normalize()
   air(t,-2.86+.94*s-.057*s*s,3.34+2.05*k,1.97-.54*s-.084*s*s,.55+1.13*E(s,0,9),.86,1)
   shot(b.x*(1-k),b.y+.26-1.68*k,b.z+.02+4.02*k,1.64-2.47*k,1.81-1.97*k,4.85+10.45*k)
  }
 }
 const scenes=[opening,girlAtSea,spirit,crossing,refuge,encounter,homeward]
 function draw(id,t,calm){
  clear();set.fog=haze;R.visible=true
  for(const child of R.children)child.visible=false
  if(reef)reef.islet.position.set(0,0,0)
  for(const e of [cliff,bird,stone,shade,plumeRoot,...spray])e.visible=false
  for(const [m]of motes)m.visible=false
  light(0)
  u.horizon.value=[0,.72,-.68,.22,1.93,-1.65,.41][id]
  u.saffron.value=[0,.39,.08,.17,0,.18,.57][id]
  if(reef&&(id===4||id===5))reef.rock.userData.grassCover(id===4?E(t,17.85,21.7):0)
  scenes[id](t)
 }
 return {draw,clear}
}
