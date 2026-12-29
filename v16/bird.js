function makeBird(){
 const {ink,blue,plume:teal,sea,red,flame,ivory,amber}=beastColors
 const pivot=group(scene,0,0,0),body=group(pivot,0,0,0),head=group(body,.28,.13,0),tail=group(body,-.32,0,0)
 const jaw=group(head,.278,.025,0),grip=group(jaw,.25,.099,0)
 const wings=[],legs=[],eyes=[],tails=[],crown=[]
 const torso=new T.Group(),cap=new T.Group(),bill=new T.Group()
 // Nape and breast meet along a swept curve under the eye.
 loft(torso,[[-.523,.029,.002,.002],[-.42,.026,.103,.111],[-.23,.013,.203,.191],[0,0,.246,.238],[.204,-.006,.252,.224],[.345,.019,.197,.164],[.401,.077,.105,.101],[.417,.107,.02,.01]],ink)
 loft(torso,[[-.327,-.085,.012,.028],[-.144,-.128,.109,.151],[.06,-.14,.15,.198],[.246,-.104,.153,.209],[.379,-.045,.124,.167],[.447,.031,.093,.118],[.472,.089,.035,.074]],0xffe6ac)
 loft(cap,[[-.173,.038,.033,.014],[-.126,.053,.151,.129],[.004,.079,.213,.196],[.135,.092,.221,.214],[.251,.089,.177,.165],[.331,.077,.101,.095],[.353,.063,.011,.017]],ink)
 loft(cap,[[-.078,-.026,.018,.068],[.049,-.027,.097,.168],[.19,-.02,.107,.167],[.291,.004,.071,.116],[.323,.034,.039,.074]],ivory)
 loft(cap,[[.256,.076,.024,.071],[.303,.081,.059,.09],[.363,.071,.056,.076],[.466,.052,.037,.046],[.536,.033,.019,.02],[.557,.012,.003,.002]],0xfff7df,16)
 loft(cap,[[.288,.024,.008,.077],[.385,.019,.01,.061],[.496,.017,.007,.031],[.547,.012,.001,.004]],0x662a21,12)
 loft(bill,[[-.007,-.017,.04,.08],[.05,-.018,.036,.078],[.146,-.018,.022,.051],[.218,-.012,.018,.022],[.249,-.004,.004,.003]],0xffdfa2,16)
 for(let i=-2;i<=2;i++){
  let s=i<0?-1:1,d=abs(i)
  let f=plume(head,d%2?0xf16628:red,d%2?amber:flame,'flame',s,.194-d*.021,.277-d*.016,i*.049,.42-.064*d,.044,1.33)
  f.rotation.order='YZX';crown.push({i,f})
 }
 for(let i=-4;i<=4;i++){
  const s=i<0?-1:1,d=abs(i),f=group(tail,0,.018-.008*d,i*.018),tuft=new T.Group()
  const l=1.14-.137*d-.043*sin(d*.98)+(d===1?.101:0)
  plume(tuft,d%2?teal:ink,d===0||d===4?red:amber,'tail',s,0,0,0,l,.078,1.13)
  plume(tuft,d%2?0x249193:blue,d===0?amber:sea,'cover',s,0,.022,0,l*.63,.076)
  solidColorMesh(f,tuft)
  f.rotation.order='YZX';tails.push({i,f})
 }
 for(let s of [-1,1]){
  birdScroll(cap,torso,s)
  ball(cap,0x5d4230,.371,.087,.069*s,.024,.009,.006).rotation.z=-.23
  const mask=group(cap,.119,.13,.173*s);mask.rotation.y=s*.108
  ball(mask,red,-.046,.021,0,.18,.072,.036).rotation.z=-.265
  ball(mask,0xf3682e,.01,.055,.003*s,.098,.041,.031).rotation.z=-.29
  silkStroke(cap,amber,[V(-.133,.209,s*.111),V(-.029,.198,s*.189),V(.111,.235,s*.169),V(.197,.221,s*.159),V(.267,.174,s*.127)],.012)
  silkStroke(cap,0xffdd87,[V(-.079,.071,s*.171),V(.026,.032,s*.198),V(.144,.032,s*.193),V(.245,.061,s*.157)],.011)
  const base=group(head,.184,.128,s*.174);base.rotation.y=s===1?.358:PI-.358
  const eye=jewelEye(base,1.032);eyes.push(eye)
  for(let j=0;j<3;j++){
   const f=plume(cap,j===0?red:j===1?0xed883a:teal,j===0?flame:amber,'tuft',s,.06,.154-.042*j,s*.185,.265-.019*j,.033,1.37)
   f.rotation.set(s*1.22,-s*(PI-.038),.28-.183*j,'YZX')
   const tuft=plume(torso,j%2?0x296579:teal,j===1?amber:sea,'cover',s,.318-j*.038,.022-j*.044,s*(.184+.005*j),.192,.042)
   tuft.rotation.set(s*1.14,-s*(PI-.21),-.44+j*.123,'YZX')
   const dot=ball(torso,0xec9a3d,.326-j*.038,-.092-.039*j,s*[.178,.18,.166][j],.021,.012,.012)
   dot.rotation.z=-.49
  }
  for(let i=0;i<6;i++){
   const f=plume(torso,i%2?0x165068:blue,i%2?teal:0x297f86,'cover',s,-.022-i*.036,.203-i*.012,s*(.099+.016*i),.329-.011*i,.048,1.3)
   f.rotation.set(s*.85,-s*(PI-.064+.061*i),-.22-i*.008,'YZX')
  }
  const leg=group(body,-.048,-.166,s*.096),shank=group(leg,-.061,-.114,0),foot=group(shank,.057,-.088,0)
  const toes=new T.Group()
  legs.push({leg,shank,foot,s})
  ball(leg,ink,-.023,-.033,0,.059,.082,.055).rotation.z=-.38
  timber(leg,0xc7391d,V(-.018,-.04,0),V(-.061,-.114,0),.033,.022)
  ball(shank,red,0,0,0,.026,.026,.026)
  timber(shank,red,V(),V(.057,-.088,0),.021,.017)
  ball(toes,red,0,0,0,.048,.022,.036)
  for(let i=-1;i<=1;i++){
   const x=.119-.019*abs(i)
   silkStroke(toes,red,[V(.019,0,.01*i),V(.064,-.004,.029*i),V(x,-.017,.048*i)],.013,6)
   timber(toes,0x72321f,V(x-.008,-.015,.046*i),V(x+.021,-.047,.05*i),.014,.001)
  }
  silkStroke(toes,red,[V(),V(-.046,-.003,0),V(-.066,-.022,0)],.012,6)
  solidColorMesh(foot,toes)
  wings.push(featherWing(body,s,.088,.104,s*.18))
 }
 solidColorMesh(body,torso);solidColorMesh(head,cap);solidColorMesh(jaw,bill)
 function pose(t,fly,beat,bow,carry,sprig=false,glide=0,bank=0){
  const stay=(1-fly)*(1-bow)*(1-carry),drive=1-glide*.94
  const look=stay*(.38*sin(t*1.47)+.143*sin(t*2.64)+.22*max(0,cos(t*.84))**5)
  const preen=stay*max(0,cos(t*1.007-4.07))**17,hop=stay*max(0,sin(t*.835-1.2))**70
  const tuck=min(1,1.6*fly),wave=sin(beat-.82)*drive
  const flare=clamp(4*fly*(1-fly)),brake=flare*(1-bow),scan=stay*max(0,sin(t*.917+.8))**18
  body.rotation.x=-.236*bank+.022*wave*fly
  head.position.x=.28+.018*scan+.016*fly*glide;head.position.y=.13+.029*scan-.013*fly*wave-.019*brake
  body.position.y=.391+sin(t*3)*.013+fly*(.17+.049*wave)-.034*bow+.065*hop
  body.rotation.z=.137*(1-fly)-bow*.643-.056*fly*cos(beat)*drive+.053*preen+.071*brake-.039*glide*fly
  head.rotation.z=-.094-bow*.49+.041*sin(t*3)+carry*.08-.226*preen+.08*hop-.062*fly*wave-.11*brake-.081*scan+.077*glide*fly
  head.rotation.y=look-1.05*preen+bank*.31+.24*scan
  head.rotation.x=stay*.199*max(0,sin(t*.95))**3-.173*preen-bank*.31
  jaw.rotation.z=-.067-carry*(sprig?.067:.45)-bow*.13-.113*stay*max(0,sin(t*4))**19*max(0,sin(t*.78))
  grip.position.set(sprig?.176:.25,sprig?.046:.099,0)
  tail.rotation.z=.11+fly*(-.138+wave*.132)+bow*.4-.116*hop
  tail.rotation.y=.077*sin(t*2.23)+bank*.57
  tail.rotation.x=bank*-.49
  for(let e of eyes)e.scale.y=1.032-.982*max(max(0,cos(t*2.31-.58))**170,preen**4)
  for(let {leg,shank,foot,s} of legs){
   leg.rotation.z=-tuck*.58+.11*bow+hop*.27*s+brake*(.215+.094*s)
   shank.rotation.z=-1.22*tuck-.216*bow
   foot.rotation.z=-.082-.81*tuck+.29*bow+.05*s*sin(t*1.53)+.39*brake
   foot.rotation.y=s*(.08+.24*brake-.07*tuck)
  }
  for(let {f,i} of tails){
   f.rotation.y=PI+i*(.106+fly*(.103+.013*wave)+bow*.064+.01*sin(t*3)+flare*.094+glide*.014)
   f.rotation.x=.16*bank+.037*i*flare
   f.rotation.z=.043*sin(t*3.4+i*.37)+.034*fly*sin(beat-1.78-.43*abs(i))+.084*flare-fly*(.068*drive*sin(beat-1.32-.124*abs(i))+.017*abs(i))
  }
  for(let {f,i} of crown){
   f.rotation.y=PI+i*(.105+.018*scan+.04*flare)+.056*bank
   f.rotation.z=.283-.043*abs(i)+.061*sin(t*4-.27*i)+.09*bow-.165*fly+.067*wave*fly+.086*scan+.039*flare
  }
  for(let flap of wings)flap(fly,fly?beat:t*1.66,glide,bank)
 }
 return {pivot,pose,grip,body,head,tail}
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
