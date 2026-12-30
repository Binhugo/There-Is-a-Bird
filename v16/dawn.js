// The prologue shares the renderer and Jingwei rig, never the playable terrain
// or its simulation. The sky and the sea are sampled along the actual camera ray.
function makeDawn(){
 const set=new T.Scene(),lens=new T.PerspectiveCamera(36,1,.04,180),random=randFrom(8692)
 const sunDir=V(.128,.102,-1).normalize()
 const u={clock:{value:0},gloom:{value:0},lightDir:{value:sunDir},
  basis:{value:new T.Matrix3()},extent:{value:new T.Vector2()},ringAt:{value:V()}}
 const view=new T.ShaderMaterial({depthWrite:false,depthTest:false,uniforms:u,
 vertexShader:`varying vec2 st;
 void main(){st=position.xy;gl_Position=vec4(st,1.,1.);}`,
 fragmentShader:`varying vec2 st;
 uniform mat3 basis;
 uniform vec2 extent;
 uniform vec3 lightDir,ringAt;
 uniform float clock,gloom;
 float hash(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float grain(vec2 p){
  vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);
  return mix(mix(hash(i),hash(i+vec2(1,0)),q.x),mix(hash(i+vec2(0,1)),hash(i+1.),q.x),q.y);
 }
 float cloud(vec2 p){
  return .54*grain(p)+.26*grain(2.2*p+24.)+.14*grain(5.1*p-3.)+.06*grain(11.*p);
 }
 void main(){
  vec3 d=normalize(basis*vec3(st*extent,-1.));
  float h=max(0.,d.y),r=distance(d,lightDir);
  vec3 gold=vec3(1.,.86,.59);
  vec3 haze=mix(vec3(1.,.846,.655),vec3(.63,.76,.75),gloom);
  vec3 top=mix(vec3(.19,.531,.61),vec3(.075,.221,.29),gloom);
  vec3 c=mix(haze,top,1.-exp(-h*3.3));
  float a=clock*.036;
  vec2 q=vec2(atan(d.x,-d.z)*3.1-a,h*16.+.9);
  float veil=cloud(q+vec2(.8*grain(q*2.),grain(q*.7)*.55));
  c=mix(c,mix(vec3(1.,.933,.819),vec3(.3,.5,.55),gloom),smoothstep(.4,.78,veil)*.82);
  c+=vec3(1.,.55,.29)*(.46*exp(-r*9.)+.19*exp(-r*3.))*(1.-gloom*.83);
  c=mix(c,vec3(1.,1.,.84),1.-smoothstep(.043,.044,r));
  c+=.09*gold*(1.-smoothstep(.0,.0009,abs(r-.048)));
  c=mix(c,haze+.05,.39*smoothstep(.58,.72,cloud(q*vec2(1.3,5.)-.7*a)));
  if(d.y<0.){
   float far=cameraPosition.y/max(-d.y,.0001);
   vec2 hit=cameraPosition.xz+far*d.xz;
   vec2 p=hit*vec2(1.8,9.);
   float t=clock*1.14;
   float v=grain(p*.25+vec2(t*.62,t*.41));
   float w=grain(p*.76+vec2(-t*.51,t*.93)+v*2.);
   float f=grain(p*1.8+vec2(t*.27,-t*1.7)+w*1.6);
   float ripple=dot(vec3(v,w,f)-.5,vec3(.51,.33,.16));
   float angle=length(normalize(d.xz)-normalize(lightDir.xz));
   float beam=exp(-angle*angle/(.002+.024*abs(d.y)));
   float z=length(hit-ringAt.xy);
   float wave=z-ringAt.z*1.37;
   float strength=step(0.,ringAt.z)*exp(-1.12*max(0.,ringAt.z)-wave*wave*4.5);
   ripple+=sin(32.*wave)*strength*.34;
   vec3 deep=mix(vec3(.024,.243,.303),vec3(.085,.526,.538),.55+.42*v+.23*w);
   deep+=vec3(.045,.122,.12)*sin(p.y*.63+3.5*v+t)*.36;
   c=mix(deep,haze*.82,clamp(exp(4.9*d.y)+ripple*.51,0.,1.));
   c+=vec3(.2,.34,.32)*ripple+vec3(.62,.39,.22)*beam*.65;
   float sheen=smoothstep(.16,.255,ripple+beam*.12);
   c+=mix(vec3(.58,.87,.83),gold,beam)*sheen*(.36+beam*.82);
   c+=gold*(.29+.71*beam)*smoothstep(.68,.9,f*.75+w*.25);
   c+=vec3(.62,.89,.81)*strength*(1.-smoothstep(.0,.049,abs(wave+.018*sin(13.*hit.x))));
   c=mix(c,haze+.024,exp(40.*d.y));
  }
  c=mix(c,c*vec3(.63,.806,.9),gloom*.65);
  c+=(hash(gl_FragCoord.xy)-.5)*.017;
  gl_FragColor=vec4(c,1.);
 }`})
 const sky=mesh(set,new T.PlaneGeometry(2,2),view,0,0,0)
 sky.frustumCulled=false;sky.renderOrder=-100
 const fillLight=new T.HemisphereLight(0xfff3dd,0x83b7bb,1.91)
 const keyLight=new T.DirectionalLight(0xffeedb,2.11),rim=new T.DirectionalLight(0xffc477,3.3)
 keyLight.position.set(4,6,3);rim.position.set(2,2,-5)
 set.add(fillLight,keyLight,rim)
 // Ridges recessed into aerial perspective. Irregular fluting breaks up the
 // silhouettes and each shore dissolves into a layer of low-lying cloud.
 function range(z,span,amp,color){
  const geometry=new T.PlaneGeometry(span,1,276,10),p=geometry.attributes.position
  const tint=new Float32Array(p.count*3),ink=new T.Color(color),mist=new T.Color(0xffe2bc)
  const relief=random()*13
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),k=p.getY(i)+.5
   const a=7*x/span+relief,lane=x/span-.068
   const valley=clamp(abs(lane)*6.6,.05,1)
   const peak=Math.pow(.52+.24*cos(9*a)+.13*sin(16*a)+.057*sin(41*a)+.039*cos(74*a)+.044*random(),1.45)
   const height=amp*(.035+valley*(peak+.081))
   const y=height*k
   p.setXYZ(i,x,y,z+span*(.027*sin(a*4)+.025*cos(a*9)+.01*random()-.04*k))
   const c=ink.clone().multiplyScalar(.83+.22*random()+.144*cos(14*a+k))
   c.lerp(mist,.084+.81*exp(-5.3*y/amp)+.046*cos(y*4+2.4*a))
   c.toArray(tint,i*3)
  }
  geometry.setAttribute('color',new T.BufferAttribute(tint,3))
  mesh(set,geometry,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),0,0,0)
 }
 range(-82,205,24,0x779e99);range(-49,136,13,0x386f76);range(-29,88,8.4,0x155759)
 // A wind-shaped tree over the ledge. Static fragments are batched together.
 const coast=new T.Group(),ledge=1.82
 function twig(a,b,width,n){
  const mid=a.clone().lerp(b,.57);mid.y-=.14*n
  timber(coast,0x4f392a,a,mid,width,.73*width)
  timber(coast,0x765036,mid,b,width*.78,width*.39)
  if(n>0){
   for(let j=0;j<3;j++){
    const start=j===1?mid:b
    const slant=((j-1)*.61+random()*.4)*n
    twig(start,start.clone().add(V(slant,.15+random()*.57*n,(random()-.54)*1.1*n)),width*.52,n-1)
   }
  }else{
   for(let i=0;i<21;i++){
    const a=random()*tau,s=.12+random()*.38
    const leaf=poly(coast,[0x175956,0x396b50,0x79934e,0xa2a754,0xbdaa50][floor(random()*5)],b.x+s*cos(a),b.y+random()*.14,b.z+s*sin(a),.12+random()*.21,.034,.115)
    leaf.rotation.set(random(),a,.22+random()*.63)
   }
  }
 }
 twig(V(-2.7,.14,-1.69),V(-2.59,3.35,-1.56),.27,3)
 for(let i=0;i<78;i++){
  const x=-random()*4.5-.3,z=(random()-.54)*2.1
  const height=(1-random()*.4)*min(2.7,1+.36*abs(x))*(1-.53*abs(z))
  mesh(coast,gem,[0x2a5352,0x466356,0x68664f,0x2c4749][i%4],x,height*.38,z,.45,height*.69,.52).rotation.y=i
  poly(coast,0x697c45,x,height,z,.37,.152,.4)
 }
 mesh(coast,gem,0x536358,-.31,.76,-.12,1.29,1.06,.74)
 cyl(coast,0x8e835c,-.19,ledge-.12,0,1,1.11,.2,11).scale.z=.63
 cyl(coast,0x908e50,-.24,ledge-.035,0,1.025,1.04,.067,11).scale.z=.64
 for(let i=0;i<173;i++){
  const x=-1.2+random()*2.05,z=(random()-.5)*1.09
  if(abs(z)<.3&&x>-.5||hypot(x+.24,z*1.6)>.97)continue
  const y=ledge+.052*random()
  poly(coast,i%3===0?0x305d46:0xacac55,x,y,z,.045,.09*random()+.01,.045)
  if(i%5===0)poly(coast,i%2?0xe46e3c:0xffdb6c,x,y+.064,z,.04,.041,.045)
 }
 for(let i=0;i<54;i++){
  const a=random()*tau,x=-.31+.97*cos(a),z=.56*sin(a)
  const depth=.098+random()*.28
  mesh(coast,gem,i%3?0x65694e:0x54614c,x,ledge-depth-.09,z,.148,depth,.149)
  if(i%3===0){
   for(let j=0,d=.36+.44*random();j<9;j++){
    const k=j/9
    poly(coast,j%2?0x486842:0x809144,x+.077*cos(a)+.04*sin(j*2),ledge-k*d-.081,z+.061*sin(a),.092-.064*k,.142-.096*k,.061)
   }
  }
 }
 const cliff=mesh(set,bakeParts(coast),cutMat,0,0,0)
 cliff.geometry.computeVertexNormals()
 const star=makeBird()
 set.add(star.pivot)
 star.pivot.rotation.order='YZX'
 const stone=mesh(set,stoneGeo,orePaint(0x936548),0,0,0,.126,.107,.115)
 const shade=shadow(set,0,ledge+.003,0,.48,.26,shadeMat.clone())
 const plumeRoot=group(set,0,0,0)
 // Sweep the barbs back from the quill, with narrow gaps to catch the light.
 const pennant=new T.Group()
 function shaft(f){return V(-.63+f*1.13,.071*sin(f*PI)-.09*(1-f),.042*f*f)}
 const quill=Array.from({length:10},(_,i)=>shaft(i/9))
 for(let i=1;i<10;i++)timber(pennant,0xfcc577,quill[i-1],quill[i],.013-.001*i,.012-.001*i)
 for(let i=0;i<53;i++)for(const sign of [-1,1]){
  if((i===21||i===6)&&sign>0||i===35&&sign<0)continue
  const f=i/53,t=f*.75+.236
  const width=Math.pow(sin(PI*f),.66)*(sign<0?.135:.1)
  const root=shaft(t),tip=shaft(t+(1-t)*.28)
  tip.z+=width*sign
  tip.y+=.027*sin(PI*f)
  const m=mesh(pennant,gem,i>44||i%7===0?0xf28a36:sign<0?0xc6371f:0x9f1b15,0,0,0,root.distanceTo(tip)*.55,.008,.017)
  m.position.lerpVectors(root,tip,.5)
  m.quaternion.setFromUnitVectors(V(1,0,0),tip.clone().sub(root).normalize())
 }
 mesh(plumeRoot,bakeParts(pennant),cutMat,0,0,0).geometry.computeVertexNormals()
 const motes=[],spray=[]
 for(let i=0;i<58;i++){
  const m=poly(set,i%4?0xffca69:0xffebaa,0,0,0,.012,.022,.012)
  motes.push([m,random(),random(),random()])
 }
 for(let i=0;i<24;i++){
  const m=poly(set,0xe3f8ee,0,0,0,.012,.032,.012)
  spray.push(m)
 }
 const ease=easeWing,mix=(a,b,f)=>a+(b-a)*f
 const flyStart=22.13,drop=25.99
 function wing(t){
  const x=max(0,t-flyStart),fly=ease(x/.64),bank=.19*sin(x*2.27)*fly
  const land=clamp((t-drop)/3.6)
  star.pivot.position.set(2.5*x*ease(x/1.16),ledge+fly*(.65+.24*sin(x*1.82))+.16*x*land,-.39*x-.27*x*x*land)
  star.pivot.rotation.set(bank,-.39*(1-fly)+.157*fly+1.05*ease(land),.19*fly*sin(x*1.8),'YZX')
  const pick=ease((t-20.32)/.87)*(1-ease((t-21.27)/.74))
  const carry=ease((t-21.11)/.19)*(1-ease((t-drop)/.1))
  star.pose(t-11,fly,x*11.4,pick*.85,carry,false,fly*(.48+.42*cos(x*2.08)),bank)
 }
 // Compute a fixed release point from the moving beak, even when a slow
 // display skips the frame containing the release. The stone then falls freely.
 const rest=V(),launch=V()
 wing(21.24);star.grip.getWorldPosition(rest);rest.y=ledge+.099;rest.x=min(rest.x,.62)
 wing(drop);star.grip.getWorldPosition(launch)
 const flightTime=sqrt(launch.y/6.7),slow=1.92,splashAt=drop+flightTime*slow
 const strike=launch.clone().add(V(1.94*flightTime,-launch.y,-.31*flightTime))
 const look=V(),origin=V()
 function shot(x,y,z,dx,dy,dz){
  look.set(x,y,z)
  const distance=max(1,.99/lens.aspect)
  origin.set(dx,dy,dz).multiplyScalar(distance).add(look)
 }
 return (t,calm)=>{
  lens.aspect=innerWidth/innerHeight
  const portrait=clamp((1-lens.aspect)*1.6)
  const dark=ease((t-6.7)/3.35)*(1-ease((t-10.62)/1.05))
  sunDir.set(.136-.074*portrait,.097,-1).normalize()
  u.clock.value=t;u.gloom.value=dark;u.ringAt.value.set(0,0,-1)
  cliff.visible=star.pivot.visible=stone.visible=t>=11.7
  shade.visible=t>=11.7&&t<23
  plumeRoot.visible=t<9.98
  if(t<11.7){
   const x=ease((t-.4)/8.5),low=ease((t-4.2)/5.8)
   const pitch=mix(.13,.335,low)
   const radius=mix(17.5,2.81,x)
   // Track down from the horizon to the last feather on the water.
   shot(-.35+.41*x,.03+.16*(1-x),.63*x,(1-x)*2.6,radius*pitch,radius)
   const drift=min(t,9.32)
   plumeRoot.position.set(-1.26+.127*drift+.31*sin(drift*1.61),max(.015,2.57-t*.267+.115*sin(t*2.07)),.78+.15*sin(drift*1.36))
   plumeRoot.rotation.set(.94+sin(t*2.69)*.39,.16*cos(t*1.35),.21*sin(t*1.8)-.17,'YZX')
   plumeRoot.scale.setScalar(1-ease((t-9.3)/.68))
   if(t>9.31)u.ringAt.value.set(plumeRoot.position.x,plumeRoot.position.z,t-9.31)
  }else{
   wing(t)
   const approach=ease((t-11.7)/6.9),away=ease((t-19.2)/4.5)
   const flight=ease((t-flyStart)/2.7),turn=mix(-.37,.53,approach)-.57*away
   const bird=star.pivot.position
   const radius=mix(8.5,2.74,approach)+away*2.25
   const into=ease((t-23.5)/2.8)
   if(t<drop){
    const dx=-.27+.35*approach+.09*flight
    shot(bird.x+dx,bird.y+.32+.14*flight-.44*into,bird.z,radius*sin(turn),radius*(.166-.124*approach+.23*into),radius*cos(turn))
   }else{
    const advance=ease((t-splashAt)/4.6),sail=ease((t-28.9)/6)
    const pull=2.84+5.8*advance+9*sail
    const focus=ease((t-drop)/.65)
    const dt=clamp((t-drop)/slow,0,flightTime)
    const x=launch.x+1.94*dt,z=launch.z-.31*dt,y=launch.y-6.7*dt*dt
    shot(mix(bird.x+.17,x,focus)+1.7*sail,mix(bird.y+.024,y+.15,focus)+.18*advance+2.5*sail,
     mix(bird.z,z,focus)-2*sail,
     mix(-.2,pull*(.16-.27*advance),focus),
     mix(1.4,pull*(.62-.45*advance-.19*sail)+y*.45,focus),
     mix(4.98,pull,focus))
   }
   shade.material.opacity=.25*(1-ease((t-22.1)/.45))
   stone.visible=t<splashAt
   if(t<drop){
    stone.rotation.z=0
    star.grip.getWorldPosition(stone.position)
    stone.position.lerp(rest,1-ease((t-21.05)/.32))
   }else{
    const s=(t-drop)/slow
    stone.position.copy(launch).add(V(1.94*s,-6.7*s*s,-.31*s));stone.rotation.z=-s*6
   }
   if(t>=splashAt)u.ringAt.value.set(strike.x,strike.z,t-splashAt)
  }
  spray.forEach((o,j)=>{
   const s=t-splashAt,travel=s*(.28+.14*(j%7)),y=s*(1.27+.386*(j%6))-5.4*s*s
   o.visible=y>0&&s>=0
   if(o.visible)o.position.set(strike.x+travel*cos(j*2.4),y,strike.z+travel*sin(j*2.4))
  })
  motes.forEach(([o,a,b,c],j)=>{
   o.visible=t>11.7&&t<26.3&&!calm
   if(!o.visible)return
   o.position.set(a*16-4+.47*(t-12),b*4+.4+.25*sin(t+a*40),c*5-3.8)
   o.rotation.set(c*t,j,t*.96)
  })
  lens.position.copy(origin);lens.lookAt(look);lens.updateProjectionMatrix();lens.updateMatrixWorld()
  const half=Math.tan(lens.fov*PI/360)
  u.extent.value.set(lens.aspect*half,half)
  u.basis.value.setFromMatrix4(lens.matrixWorld)
  renderer.render(set,lens)
 }
}
