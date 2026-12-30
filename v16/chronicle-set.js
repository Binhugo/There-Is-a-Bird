// Independent stage props. Animated pivots stay separate; small fixed parts
// are assembled once so a village need not cost hundreds of draws per house.
function storyTools(root){
 const seed=randFrom(6312)
 const bake=(dest,tmp)=>{const g=bakeParts(tmp);g.computeVertexNormals();return mesh(dest,g,cutMat,0,0,0)}
 const coral=0xb93626,jade=0x0c5857,silk=0xffe7b2,amber=0xf6bf56,hair=0x191e2a,skin=0xf0b47b
 function figure(child){
  const person=group(root,0,0,0),torso=new T.Group(),face=new T.Group(),head=group(person,0,1.57,0)
  const main=child?0xc83824:0x165556,deep=child?0x801625:0x0a323f,trim=child?0xed7739:0x982e1b
  const bead=child?0x22a99b:0xd53019,gold=0xf1b246,glint=0xffdd8b,ink=0x121424
  const ivory=0xffecc7,skinTone=child?0xffc792:0xe8a36e
  const smooth=new T.SphereGeometry(1,36,24)
  const soft=(p,c,x,y,z,a,b,d)=>mesh(p,smooth,c,x,y,z,a,b,d)
  // Rings follow the drape of the garment. Adjacent rows of a contrasting
  // colour form the woven trim without coincident meshes or hard cylinder caps.
  function cloth(parent,rows,pleat=0,sleeve=false){
   const points=[],tint=[],tri=[],n=64
   rows.forEach(([y,w,d,color],i)=>{
    const c=new T.Color(color)
    for(let j=0;j<n;j++){
     const a=j*tau/n,fold=cos(12*a+2*y)*pleat,light=.94+fold*4+.06*cos(3*a)
     const x=w*sin(a)*(1+fold),z=d*cos(a)*(1+fold)
     if(sleeve)points.push(x,-z,y)
     else points.push(x,y,z)
     tint.push(c.r*light,c.g*light,c.b*light)
     const f=i*n+j,g=i*n+(j+1)%n
     if(i)tri.push(f-n,g-n,f,f,g-n,g)
    }
   })
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
   geo.setAttribute('color',new T.Float32BufferAttribute(tint,3))
   geo.setIndex(tri);mesh(parent,geo,silkMat,0,0,0)
  }
  cloth(torso,[
   [.012,.414,.306,deep],[.038,.427,.318,deep],[.043,.429,.319,gold],[.055,.429,.319,glint],
   [.059,.429,.319,trim],[.119,.424,.314,trim],[.123,.423,.313,gold],[.132,.422,.313,gold],
   [.136,.421,.312,deep],[.235,.399,.3,main],[.525,.32,.245,main],[.875,.241,.18,deep],
   [.916,.236,.178,deep],[1.081,.269,.181,main],[1.225,.317,.179,main],[1.28,.319,.149,main],
   [1.318,.264,.122,main],[1.359,.102,.096,deep],[1.355,.001,.001,deep]
  ],.019)
  cloth(torso,[
   [.856,.25,.191,deep],[.866,.259,.197,gold],[.877,.26,.198,gold],[.884,.26,.198,trim],
   [.948,.26,.198,trim],[.954,.26,.198,gold],[.965,.259,.197,gold],[.97,.243,.178,deep]
  ])
  cyl(torso,skinTone,0,1.347,0,.105,.097,.217,32)
  for(const s of [-1,1]){
   const v=V(s*.121,1.342,.055),k=V(s*.105,1.242,.146)
   const collar=s===1?[v,k,V(-.028,1.119,.181),V(-.2,.963,.11)]:[v,k,V(-.022,1.119,.172)]
   silkStroke(torso,ivory,collar,.037)
   silkStroke(torso,gold,collar.map(q=>q.clone().add(V(s*.028,-.021,.025))),.009)
  }
  for(let j=0;j<12;j++){
   const a=j*tau/12
   const leaf=ball(torso,gold,.421*sin(a),.169,.314*cos(a),.011,.029,.011)
   leaf.rotation.y=a
  }
  ball(torso,gold,0,.915,.194,.083,.071,.035)
  ball(torso,bead,0,.915,.213,.059,.052,.027)
  for(const s of [-1,1]){
   const knot=V(.038*s,.872,.216),bend=V(.056*s,.803,.217),tip=V(.069*s,.735,.235)
   silkStroke(torso,gold,[knot,bend,tip],.009)
   ball(torso,bead,tip.x,tip.y,tip.z,.021,.029,.021)
   timber(torso,trim,tip,V(.091*s,.527,.262),.014,.039,16)
  }
  if(child){
   // The spring blossom she picked on the mountain.
   silkStroke(torso,0x357454,[V(.022,.775,.391),V(-.021,1.03,.404),V(-.136,1.168,.398)],.008)
   soft(torso,0x2f9869,-.002,1.086,.402,.084,.025,.017).rotation.z=.41
   soft(torso,0x5b9c54,-.099,1.022,.395,.082,.026,.024).rotation.z=-.38
   for(let i=0;i<5;i++){
    const a=i*tau/5
    ball(torso,0xffceb0,-.136+.053*cos(a),1.168+.053*sin(a),.398,.058,.039,.031).rotation.z=a
   }
   ball(torso,gold,-.136,1.168,.426,.034,.035,.022)
  }
  solidColorMesh(person,torso)
  // Each arm bends at the elbow. The wrist is inside the lined cuff and the
  // cupped palm carries a moving perch, so the bird can settle as the arm folds.
  const hand=V(),arms=[]
  for(const s of [-1,1]){
   const upper=new T.Group(),fore=new T.Group(),palm=new T.Group()
   soft(upper,main,0,0,.128,.13,.14,.266)
   soft(upper,main,0,0,.348,.146,.144,.148)
   cloth(fore,[
    [-.11,.014,.014,main],[-.048,.122,.116,main],[.022,.152,.147,main],
    [.165,.159,.174,main],[.238,.166,.19,deep],[.247,.168,.192,gold],
    [.257,.168,.193,gold],[.262,.168,.193,trim],[.302,.169,.196,trim],
    [.306,.17,.196,glint],[.318,.169,.196,gold],[.32,.155,.177,gold],
    [.318,.149,.17,deep],[.279,.137,.162,deep],[.254,.106,.137,trim],[.24,.011,.01,deep]
   ],.012,true)
   soft(fore,ivory,0,0,.263,.091,.083,.11)
   // A mitten silhouette with one broad, soft contact patch for the talons.
   const receiving=!child&&s===1
   if(receiving){
    const mitt=smooth.clone(),p=mitt.attributes.position
    for(let i=0;i<p.count;i++){
     const y=p.getY(i)
     if(y>.64)p.setY(i,.64+.10*(1-exp(-9*(y-.64))))
    }
    mesh(palm,mitt,skinTone,0,0,.075,.112,.106,.139)
   }else soft(palm,skinTone,0,0,child?.072:.064,child?.084:.101,child?.083:.098,child?.096:.119)
   const shoulder=V(s*.269,1.227,0)
   const arm=solidColorMesh(person,upper),sleeve=solidColorMesh(person,fore),grasp=solidColorMesh(person,palm)
   arm.position.copy(shoulder)
   if(!child&&s===1)sleeve.name='YandiCuff'
   const vector=V()
   function point(m,a,b,length){
    vector.subVectors(b,a)
    m.scale.z=vector.length()/length
    vector.normalize()
    m.rotation.set(-Math.asin(clamp(vector.y,-1,1)),Math.atan2(vector.x,vector.z),0,'YXZ')
   }
   arms.push((t,r,heart)=>{
    const open=!child&&s===1?r:0
    const sway=.011*sin(t*1.79+s)*(1-open)
    const elbow=sleeve.position,wrist=grasp.position
    if(child){
     elbow.set(.381*s,.917+sway+.044*s,.121)
     wrist.set(.167*s,.932+s*.069,.36)
    }else if(s<0){
     elbow.set(-.391-.014*heart,.874+.045*heart+sway,.046+.062*heart)
     wrist.set(-.446+.218*heart,.556+.374*heart+sway,.181+.155*heart+.092*sin(PI*heart))
    }else{
     elbow.set(.384+.026*open,.872+.15*open+sway,.034+.164*open)
     wrist.set(.438+.032*open,.546+.66*open+sway,.176+.547*open+.198*sin(PI*open))
    }
    point(arm,shoulder,elbow,.348)
    point(sleeve,elbow,wrist,.32+.055*open)
    if(child)grasp.rotation.set(.008,-s*1.26,s*1.36,'YXZ')
    else if(s<0)grasp.rotation.set(1.14-1.43*heart,.13+1.12*heart,-.97-.42*heart,'YXZ')
    else{
     const rest=1-easeWing(open/.84)
     grasp.rotation.set(1.11*rest,-.13*rest,1.09*rest,'YXZ')
     hand.set(0,.077,.077).applyQuaternion(grasp.quaternion).add(wrist)
    }
   })
  }
  // Cheeks use a soft vertex tint on the face itself. The brows, hairline and
  // gilded crown curve around the skull and stay attached through a head turn.
  const skinGeo=smooth.clone(),points=skinGeo.attributes.position,colors=[]
  const cheek=new T.Color(child?0xff7153:0xbf572d),baseTone=new T.Color(skinTone),c=new T.Color()
  for(let i=0;i<points.count;i++){
   const x=abs(points.getX(i)),y=points.getY(i),z=points.getZ(i)
   const warm=exp(-((x-.54)**2+(y+.24)**2)*14)*max(0,z)
   c.copy(baseTone).lerp(cheek,(child?.76:.5)*warm)
   colors.push(c.r,c.g,c.b)
  }
  skinGeo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  mesh(face,skinGeo,silkMat,0,0,0,.244,.277,.222)
  soft(face,hair,0,.081,-.043,.261,.261,.238)
  soft(face,ink,0,-.088,-.154,.216,.332,.131)
  const eyes=[],beard=group(head,0,-.161,.164)
  for(const s of [-1,1]){
   ball(face,skinTone,s*.234,-.035,-.008,.043,.065,.035)
   ball(face,gold,s*.25,-.095,.003,.019,.023,.018)
   const side=[V(s*.177,.182,.124),V(s*.218,.067,.085),V(s*.198,-.106,.106)]
   filament(face,side,hair,ink,.04,.007,18,10)
   filament(face,side.map(p=>p.clone().add(V(.004*s,.014,.029))),0x574035,hair,.005,.001)
   const brow=[V(s*.033,.065,.199),V(s*.065,.068,.207),V(s*.106,.072,.2),V(s*.158,.056,.165),V(s*.182,.059,.141)]
   filament(face,brow,hair,ink,child?.011:.017,.002,18,10)
   const eye=group(head,.103*s,-.002,.199),iris=new T.Group()
   eye.rotation.y=s*.426
   ball(iris,ink,0,0,0,.033,.04,.014)
   ball(iris,0x69331d,0,-.004,.004,.029,.033,.012)
   ball(iris,0x101421,.001,.004,.008,.025,.031,.011)
   ball(iris,0xfff9e8,-.008,.012,.019,.009,.009,.004)
   ball(iris,glint,.012,-.021,.016,.004,.004,.002)
   silkStroke(iris,ink,[V(-.03,.014,.003),V(0,.039,.004),V(.03,.014,.003)],.0045,10)
   solidColorMesh(eye,iris);eyes.push(eye)
   if(child){
    soft(face,hair,s*.239,.218,-.037,.127,.133,.118)
    ball(face,coral,s*.183,.17,.061,.094,.041,.069).rotation.z=s*.64
    ball(face,gold,s*.248,.201,.078,.024,.026,.018)
    filament(face,[V(s*.244,.163,.062),V(s*.293,.034,-.038),V(s*.266,-.201,-.097),V(s*.28,-.32,-.065)],coral,trim,.021,.005)
    ball(face,bead,s*.247,-.125,.018,.016,.031,.017)
    for(let i=0;i<4;i++){
     const x=(.018+.05*i)*s
     filament(face,[V(x,.236,.134),V(x+.017*s,.152,.192-i*.013),V(x+.053*s,.099,.191-i*.017)],hair,ink,.044,.005,16,10)
    }
   }else{
    // Sun-deer antlers grow out of the headband, tapering to ivory tips.
    filament(face,[V(s*.147,.214,0),V(s*.233,.31,-.035),V(s*.282,.432,-.082),V(s*.236,.533,-.09)],0x48251d,glint,.047,.002,26,12)
    filament(face,[V(s*.25,.345,-.047),V(s*.336,.37,-.022),V(s*.414,.446,-.01)],0xa05623,ivory,.025,.002,18,10)
    filament(face,[V(0,-.086,.211),V(s*.084,-.093,.217),V(s*.156,-.144,.173),V(s*.181,-.133,.156)],hair,ink,.029,.002)
    filament(face,[V(s*.193,-.084,.102),V(s*.163,-.157,.141),V(s*.093,-.203,.18),V(0,-.207,.189)],hair,ink,.027,.032)
   }
  }
  if(!child){
   soft(face,skinTone,0,-.047,.209,.03,.042,.03)
   const tuft=new T.Group()
   soft(tuft,hair,0,-.047,.019,.115,.066,.049)
   for(let i=-3;i<=3;i++){
    const a=i/3
    filament(tuft,[V(.074*a,-.013,.018),V(.072*a,-.06,.056),V(.03*a,-.151,.078),V(.042*a,-.248+.036*abs(a),.102)],i%2?hair:ink,0x442c29,.03,.003)
   }
   ball(tuft,gold,0,-.154,.081,.048,.016,.029)
   solidColorMesh(beard,tuft)
   silkStroke(face,0x68231d,[V(-.055,-.129,.191),V(0,-.142,.193),V(.055,-.129,.191)],.006,12)
   cloth(face,[
    [.129,.254,.228,deep],[.136,.274,.242,gold],[.15,.275,.242,glint],
    [.155,.275,.242,trim],[.204,.273,.234,0x691c18],[.217,.271,.23,gold],
    [.23,.269,.229,glint],[.234,.245,.215,deep]
   ])
   for(let j=-3;j<=3;j++){
    const a=j*.322
    const stud=poly(face,gold,.274*sin(a),.183,.242*cos(a),.021,.023,.01)
    stud.rotation.y=a
   }
   poly(face,gold,0,.22,.235,.075,.128,.028)
   soft(face,bead,0,.216,.25,.04,.064,.025)
   ball(face,glint,-.012,.241,.272,.008,.013,.005)
  }else{
   silkStroke(face,0x96302a,[V(-.037,-.112,.199),V(0,-.125,.201),V(.037,-.112,.199)],.006,12)
   poly(face,coral,0,.097,.212,.013,.024,.008)
   head.scale.setScalar(1.11)
  }
  solidColorMesh(head,face)
  const tear=child?null:ball(head,new T.MeshBasicMaterial({color:0xbdeef4,transparent:true}),-.108,-.04,.2,.007,.016,.006)
  function pose(t,turn,tilt,grief=0,reach=0,heart=0){
   for(const bend of arms)bend(t,clamp(reach),clamp(heart+grief))
   if(tear){
    tear.visible=grief>0
    const y=-.037-.125*grief,x=-.112-.019*grief
    tear.position.set(x,y,.005+.222*sqrt(1-(x/.244)**2-(y/.277)**2))
    tear.material.opacity=.86*sin(PI*grief)
   }
   beard.rotation.x=-tilt-.12
   head.rotation.set(tilt+.021*sin(t*1.62),turn+.035*sin(t*1.25),.018*cos(t*1.74),'YXZ')
   for(const eye of eyes)eye.scale.y=(1-.86*grief)*(1-.97*Math.pow(max(0,cos(t*1.76+(child?0:.55))),170))
  }
  pose(0,0,0)
  return {person,head,hand,pose}
 }
 function base(parent,x,z,r,h,grass=true){
  return stageHeadland(parent,x,z,r,h,grass,seed,bake)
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
