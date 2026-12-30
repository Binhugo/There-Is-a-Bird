// Each section gives x, axis height, back height, breast depth, breadth and
// the ivory edge. One continuous skin prevents the bib cutting into the back.
function jingweiCoat(parent,sections,head=false){
 const geo=new T.BufferGeometry(),coords=[],tints=[],uv=[],faces=[]
 const curve=(a,b)=>new T.CatmullRomCurve3(sections.map(k=>V(k[0],k[a],k[b])),false,'catmullrom',.37)
 const arch=curve(1,2),lower=curve(3,4),bib=curve(5,5),m=48,n=(sections.length-1)*5
 const ink=new T.Color(0x091f34),blue=new T.Color(head?0x193955:0x255567)
 const c=new T.Color()
 for(let i=0;i<=n;i++){
  const u=i/n,{x,y,z}=arch.getPoint(u),d=lower.getPoint(u),edge=bib.getPoint(u).y
  for(let j=0;j<m;j++){
   const a=j/m*tau,w=cos(a),h=sin(a)
   c.copy(ink).lerp(blue,.53*clamp(.35+.65*h+.07*cos(22.1*x+6*abs(w))))
   uv.push(x,h-edge,head?-2:-1)
   coords.push(x,y+h*max(.001,h>0?z:d.y),w*max(.001,d.z)*(1-.048*h))
   tints.push(c.r,c.g,c.b)
   if(i<n){
    const k=i*m+j,l=i*m+(j+1)%m
    faces.push(k,k+m,l,l,k+m,l+m)
   }
  }
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(coords,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(tints,3))
 geo.setAttribute('vane',new T.Float32BufferAttribute(uv,3))
 geo.setIndex(faces);geo.computeVertexNormals()
 mesh(parent,geo,silkMat,0,0,0)
}
// Lids cross the iris without squashing the eye socket or piercing the cap.
function jingweiEyes(){
 const shut={value:0},mat=new T.MeshStandardMaterial({roughness:.4})
 mat.onBeforeCompile=shader=>{
  shader.uniforms.closed=shut
  shader.vertexShader='varying vec3 socket;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsocket=position;')
  shader.fragmentShader='varying vec3 socket;uniform float closed;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 uv=socket.xy;
   float rad=length(uv),aa=clamp(fwidth(rad),.006,.13);
   float edge=abs(uv.y+.06*sin(uv.x*2.7)+.14*closed)-sqrt(max(.0,.83-uv.x*uv.x))*(1.-closed);
   vec3 dark=vec3(.003,.009,.019);
   vec3 amber=mix(vec3(.95,.47,.066),vec3(.23,.052,.006),.57+.43*uv.y);
   vec3 iris=mix(dark,amber,1.-smoothstep(.82-aa,.82+aa,rad));
   iris=mix(dark+vec3(.008,.024,.044)*max(0.,uv.y),iris,smoothstep(.62-aa,.63+aa,length(uv-vec2(.02,.07))));
   iris+=vec3(1.7,1.8,2.)*(1.-smoothstep(.144-aa,.144+aa,length(uv-vec2(-.21,.31))));
   iris+=vec3(1.,.68,.31)*(1.-smoothstep(.057-aa,.064+aa,length(uv-vec2(.19,-.27))));
   float rim=smoothstep(.8-aa,.85+aa,rad)*(1.-smoothstep(.93-aa,.96+aa,rad));
   vec3 lid=mix(dark,vec3(.02,.042,.068),smoothstep(.03,.127,edge));
   vec3 visible=mix(iris,lid,smoothstep(-aa,aa,edge));
   diffuseColor.rgb=mix(visible,vec3(.94,.49,.093),rim*(1.-closed)*.89);
  `)
 }
 return {mat,shut}
}
function makeBird(){
 const {ink,blue,plume:teal,sea,red,flame,ivory,amber}=beastColors
 const pivot=group(scene,0,0,0),body=group(pivot,0,0,0),head=group(body,.28,.13,0),tail=group(body,-.32,0,0)
 const jaw=group(head,.278,.025,0),grip=group(jaw,.25,.099,0)
 const wings=[],legs=[],tails=[],crown=[]
 const eyeGeo=new T.SphereGeometry(1,36,22)
 const torso=new T.Group(),cap=new T.Group(),bill=new T.Group()
 jingweiCoat(torso,[[-.524,.025,.004,.004,.003,-1],[-.419,.025,.104,.106,.113,-.91],
  [-.249,.013,.211,.215,.187,-.719],[-.087,.009,.242,.267,.229,-.42],
  [.067,.008,.253,.294,.238,-.272],[.197,.002,.262,.283,.227,-.102],
  [.291,.015,.254,.258,.204,.083],[.363,.024,.196,.214,.168,.368],
  [.412,.045,.162,.175,.142,.59],[.451,.077,.104,.118,.098,.73],[.475,.106,.016,.009,.014,.76]])
 jingweiCoat(cap,[[-.179,.039,.024,.043,.022,-.88],[-.129,.054,.146,.142,.132,-.651],
  [-.014,.068,.22,.191,.197,-.48],[.115,.078,.228,.212,.217,-.412],
  [.207,.079,.205,.204,.194,-.345],[.271,.078,.179,.168,.156,-.272],
  [.327,.072,.107,.089,.105,-.32],[.353,.064,.023,.024,.025,-.61]],true)
 const gaze=jingweiEyes()
 loft(cap,[[.256,.076,.024,.071],[.303,.081,.059,.09],[.363,.071,.056,.076],[.466,.052,.037,.046],[.536,.033,.019,.02],[.557,.012,.003,.002]],0xfff7df,16)
 loft(cap,[[.288,.024,.008,.077],[.385,.019,.01,.061],[.496,.017,.007,.031],[.547,.012,.001,.004]],0x662a21,12)
 loft(bill,[[-.028,-.008,.051,.079],[.029,-.017,.045,.081],[.146,-.018,.022,.051],[.218,-.012,.018,.022],[.249,-.004,.004,.003]],0xffdfa2,20)
 loft(bill,[[.008,.008,.012,.064],[.057,.015,.007,.068],[.176,.001,.003,.036],[.24,-.004,.001,.004]],0x743b27,12)
 for(let i=-2;i<=2;i++){
  let s=i<0?-1:1,d=abs(i)
  let f=plume(head,d%2?0xf16628:red,d%2?amber:flame,'flame',s,.179-d*.02,.268-d*.014,i*.041,.437-.054*d,.046,1.58)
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
  silkStroke(cap,0xffdd87,[V(-.079,.071,s*.171),V(.026,.032,s*.209),V(.144,.031,s*.213),V(.245,.061,s*.179)],.011)
  const base=group(head,.184,.129,s*.171);base.rotation.y=s===1?.36:PI-.36
  mesh(base,eyeGeo,gaze.mat,0,0,0,.081,.078,.054)
  for(let j=0;j<3;j++){
   const f=plume(cap,j===0?red:j===1?0xed883a:teal,j===0?flame:amber,'tuft',s,.06,.154-.042*j,s*.185,.265-.019*j,.033,1.37)
   f.rotation.set(s*1.22,-s*(PI-.038),.28-.183*j,'YZX')
   const dot=ball(torso,0xec9a3d,.326-j*.038,-.092-.039*j,s*[.178,.18,.166][j],.021,.012,.012)
   dot.rotation.z=-.49
  }
  // Overlapping scapulars follow the curve down from the raised nape.
  for(let i=0;i<6;i++){
   const r=i/5
   const f=plume(torso,i%2?0x175570:0x15465a,i<2?0x3c958a:0x257577,'cover',s,
    .093-.037*r,.243-.106*r*r,s*(.022+.161*r),.448-.056*r,.045,1.41)
   f.rotation.set(.77*r*s,-s*(PI-.138+.065*r),-.194-.043*r,'YZX')
   const lesser=plume(torso,i%2?0x105267:0x2b7880,i===0?amber:0x418d84,'cover',s,
    .18-.064*r,.262-.093*r*r,s*(.019+.156*r),.31-.024*r,.047,1.21)
   lesser.rotation.set(.76*r*s,-s*(PI-.084),-.122,'YZX')
  }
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
  wings.push(featherWing(body,s,.063,.115,s*.19))
 }
 solidColorMesh(body,torso);solidColorMesh(head,cap);solidColorMesh(jaw,bill)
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
  head.position.x=.28+.018*scan+.016*fly*glide;head.position.y=.13+.029*scan-.013*fly*wave-.019*brake
  body.position.y=.386+sin(t*3)*.007+fly*(.17+.044*wave)+.065*hop-.014*bow
  body.rotation.z=.131*(1-fly)-bow*(.302+.199*fly)-.042*fly*cos(beat-.09)*drive+.041*preen+.046*brake-.039*glide*fly
  head.rotation.z=-.089-bow*.236+.035*sin(t*3)*(1-bow)+carry*.067-.154*preen+.08*hop-.037*fly*wave-.086*brake-.064*scan+.066*glide*fly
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
  tail.rotation.z=.109+fly*(-.139+wave*.092)+bow*.187-.106*hop
  tail.rotation.y=.077*sin(t*2.23)+bank*.57
  tail.rotation.x=bank*-.49
  gaze.shut.value=max(max(0,cos(t*1.637-3.53))**104,preen**5)
  for(const side of legs)step(side,t,tuck,hop,brake)
  for(let {f,i} of tails){
   f.rotation.y=PI+i*(.106+fly*(.103+.013*wave)+bow*.064+.01*sin(t*3)+flare*.094+glide*.014)
   f.rotation.x=.16*bank+.037*i*flare
   f.rotation.z=.043*sin(t*3.4+i*.37)+.034*fly*sin(beat-1.78-.43*abs(i))+.084*flare-fly*(.068*drive*sin(beat-1.32-.124*abs(i))+.017*abs(i))
  }
  for(let {f,i} of crown){
   f.rotation.y=PI+i*(.105+.018*scan+.04*flare)+.056*bank
   f.rotation.z=.283-.043*abs(i)+.061*sin(t*4-.27*i)+.09*bow-.165*fly+.067*wave*fly+.086*scan+.039*flare
  }
  canopy.rotation.set(0,0,0)
  for(let flap of wings)flap(fly,beat,glide,bank,t,pivot.rotation.x)
 }
 return {pivot,pose,grip,body,head,tail,shelter}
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
