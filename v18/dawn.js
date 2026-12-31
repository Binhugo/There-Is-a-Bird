// The prologue shares the renderer and Jingwei rig, never the playable terrain
// or its simulation. The sky and the sea are sampled along the actual camera ray.
function makeDawn(factory){
 const set=new T.Scene(),lens=new T.PerspectiveCamera(36,1,.04,180),random=randFrom(8692)
 const sunDir=V(.128,.102,-1).normalize()
 const u={clock:{value:0},gloom:{value:0},lightDir:{value:sunDir},
  plume:{value:new T.Vector4()},wake:{value:V()},
  rice:skyUniform.uDay,indigo:skyUniform.uNight,horizon:{value:0},saffron:{value:0},
  shallows:{value:null},shore:{value:0},skim:{value:new T.Vector4()},
  basis:{value:new T.Matrix3()},extent:{value:new T.Vector2()},ringAt:{value:V()}}
 const view=new T.ShaderMaterial({depthWrite:false,depthTest:false,uniforms:u,
 vertexShader:`varying vec2 st;
 void main(){st=position.xy;gl_Position=vec4(st,1.,1.);}`,
 fragmentShader:`varying vec2 st;
 uniform mat3 basis;
 uniform vec2 extent;
 uniform vec3 lightDir,ringAt,wake;
 uniform vec4 plume;
 uniform float clock,gloom,horizon,saffron,shore;
 uniform sampler2D rice,indigo,shallows;
 uniform vec4 skim;
 float hash(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float grain(vec2 p){
  vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);
  return mix(mix(hash(i),hash(i+vec2(1,0)),q.x),mix(hash(i+vec2(0,1)),hash(i+1.),q.x),q.y);
 }
 float cloud(vec2 p){
  return .54*grain(p)+.26*grain(2.2*p+24.)+.14*grain(5.1*p-3.)+.06*grain(11.*p);
 }
 // Paired capillary crests. Later crests travel a little more slowly:
 // the rings spread as they fade instead of turning into one expanding disc.
 vec3 pulse(vec2 gap,float age,float speed,float flutter,float fade){
  vec3 result=vec3(0.);
  float r=length(gap);
  for(int i=0;i<3;i++){
   float n=float(i),t=max(0.,age-.14*n);
   float path=t*speed*(1.-.14*n);
   float d=r-path+flutter*(.006+.007*path);
   float width=.013+.009*path;
   float amp=smoothstep(0.,.085,t)*exp(-t*fade-n*.44)/(1.+.84*path);
   float crest=1.-smoothstep(.0,width,abs(d));
   float trough=1.-smoothstep(.0,width*2.,abs(d+width*1.3));
   float wake=1.-smoothstep(.0,width*.4,abs(d-width*1.62));
   result+=amp*vec3(crest,trough,wake);
  }
  return result;
 }
 void main(){
  vec3 d=normalize(basis*vec3(st*extent,-1.));
  float h=max(0.,d.y),r=distance(d,lightDir);
  vec3 gold=vec3(1.,.86,.59);
  // Sample the game's painted mountain-and-pine panorama along the lens
  // ray. The horizon stays level when the bird banks or the camera pitches.
  float a=clock*.024;
  float az=atan(d.x,-d.z);
  vec2 q=vec2(az*3.1-a,h*16.+.9);
  vec2 paper=vec2(.5+.493*sin(az*1.17+horizon),min(.995,.307+h*1.76));
  vec3 day=texture2D(rice,paper).rgb,night=texture2D(indigo,paper).rgb;
  day=mix(day,day*vec3(1.08,.72,.61)+vec3(.057,.008,.01),saffron*.82);
  float ink=smoothstep(.012,.13,h);
  float vapor=cloud(q*vec2(.82,.42)+vec2(0.,grain(q)*.21));
  vec3 paperColor=mix(day,night,gloom);
  vec3 haze=mix(mix(vec3(1.,.891,.70),vec3(1.,.633,.45),saffron),vec3(.43,.65,.72),gloom);
  vec3 c=mix(haze,paperColor,.42+.58*ink);
  c+=vec3(.14,.11,.088)*smoothstep(.47,.78,vapor)*(.61+.39*ink)*(1.-gloom);
  vec3 sunlight=mix(vec3(1.,.68,.28),vec3(.5,.81,1.),gloom);
  float openSky=smoothstep(.027,.124,d.y);
  c+=sunlight*(.43*exp(-r*11.)+.12*exp(-r*3.5))*(1.-.5*gloom);
  c=mix(c,mix(vec3(1.,.966,.738),vec3(.97,.997,1.),gloom),(1.-smoothstep(.041,.042,r))*openSky);
  c+=.088*sunlight*(1.-smoothstep(.0,.001,abs(r-.046)))*openSky;
  vec3 airColor=c;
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
   float beam=exp(-angle*angle/(.002+.024*abs(d.y)))*(.62-.22*gloom);
   float glowFalloff=1.-.61*plume.w*(1.-smoothstep(.47,1.43,length(hit-plume.xy)));
   beam*=glowFalloff;
   float z=length(hit-ringAt.xy);
   float wave=z-ringAt.z*1.37;
   float strength=step(0.,ringAt.z)*exp(-1.12*max(0.,ringAt.z)-wave*wave*4.5);
   ripple+=sin(32.*wave)*strength*.34;
   vec3 deep=mix(vec3(.126,.344,.397),vec3(.319,.627,.595),.47+.39*v+.21*w);
   if(shore>0.){
    vec2 loc=hit/${(2*spec.half).toFixed(4)}+.5;
    if(all(lessThan(abs(loc-.5),vec2(.49)))){
     float bed=texture2D(shallows,loc).r;
     float beach=smoothstep(.19,.94,bed)*shore;
     deep=mix(deep,mix(vec3(.354,.733,.689),vec3(.796,.879,.782),smoothstep(.78,1.,bed)),beach);
     float wash=bed+.023*sin(1.4*t+hit.x*3.1+2.7*hit.y)+.027*ripple;
     float lace=1.-smoothstep(.002,.017,abs(wash-.922));
     lace+=.53*(1.-smoothstep(.002,.014,abs(wash-.869)))*smoothstep(.12,.72,v);
     deep=mix(deep,vec3(1.,.982,.888),lace*beach);
     deep+=vec3(.3,.25,.13)*beach*smoothstep(.89,.98,bed+.037*sin(t*1.7+bed*31.)+.08*ripple);
    }
   }
   deep+=vec3(.045,.122,.12)*sin(p.y*.63+3.5*v+t)*.36;
   c=mix(deep,haze*.82,clamp(exp(4.9*d.y)+ripple*.51,0.,1.));
   c+=vec3(.13,.25,.235)*ripple+vec3(.62,.39,.22)*beam*.65;
   c=mix(c,c*vec3(1.28,.76,.72)+vec3(.22,.082,.035),saffron*.74);
   float sheen=smoothstep(.176,.294,ripple+beam*.107);
   c+=mix(vec3(.78,.894,.83),gold,beam)*sheen*(.25+beam*.68)*glowFalloff;
   c+=gold*(.21+.58*beam)*smoothstep(.68,.9,f*.75+w*.25)*glowFalloff;
   float flutter=(v-.5)*1.91+.72*(w-.5);
   vec3 rings=vec3(0.);
   if(ringAt.z>=0.&&ringAt.z<5.)rings=1.6*pulse(hit-ringAt.xy,ringAt.z,1.46,flutter,.83);
   if(skim.w>0.){
    vec2 off=hit-skim.xy;
    vec2 d1=vec2(cos(skim.z),-sin(skim.z));
    vec2 l=vec2(dot(off,d1),dot(off,vec2(-d1.y,d1.x)));
    c*=1.-.31*skim.w*exp(-5.1*l.x*l.x-2.1*l.y*l.y);
    float track=abs(l.y)-.43+.24*l.x;
    c+=vec3(.52,.86,.74)*.25*skim.w*exp(-abs(track+.04*flutter)*26.+min(0.,l.x)*1.82)*smoothstep(.01,.27,-l.x);
   }
   if(plume.w>0.){
    vec2 axis=vec2(cos(plume.z),-sin(plume.z));
    vec2 across=vec2(-axis.y,axis.x);
    vec2 delta=hit-plume.xy;
    float along=dot(axis,delta);
    float side=dot(across,delta)-.034*along;
    // Light scattered by the water immediately below the feather.
    float shadow=dot(vec2(along-.06,side)*vec2(2.29,6.),vec2(along-.06,side)*vec2(2.29,6.));
    c=mix(c,vec3(.065,.178,.202),.58*plume.w*exp(-shadow));
    if(wake.z>=0.){
     rings+=pulse(hit-wake.xy,wake.z,.82,flutter,.92);
     rings+=.81*pulse(delta+axis*.39,wake.z-.31,.7,flutter,1.32);
     // Once the feather settles its tip trails a much fainter moving meniscus.
     float s=mod(max(0.,wake.z-.74),1.39);
     rings+=.74*(1.-smoothstep(.73,1.36,s))*pulse(delta-axis*.423,s,.52,flutter,1.27);
     float lip=length(vec2((along-.052)*.31,side))-.138-.008*flutter;
     float rim=smoothstep(.0,.38,wake.z)*(1.-smoothstep(.001,.013,abs(lip)));
     c+=gold*rim*(.18+.25*f);
    }
   }
   c*=1.-.36*rings.y;
   c+=mix(vec3(.48,.94,.92),gold,beam)*(.96*rings.x+.31*rings.z)*(.48+.79*f);
   c=mix(c,airColor,max(exp(29.*d.y),smoothstep(22.,51.,far)));
  }
  c=mix(c,c*vec3(.63,.806,.9),gloom*.65);
  c+=(hash(gl_FragCoord.xy)-.5)*.025;
  gl_FragColor=vec4(c,1.);
 }`})
 const sky=mesh(set,new T.PlaneGeometry(2,2),view,0,0,0)
 sky.frustumCulled=false;sky.renderOrder=-100
 const fillLight=new T.HemisphereLight(0xfff3dd,0x83b7bb,1.91)
 const keyLight=new T.DirectionalLight(0xffeedb,2.11),rim=new T.DirectionalLight(0xffc477,3.3)
 keyLight.position.set(4,6,3);rim.position.set(2,2,-5)
 set.add(fillLight,keyLight,rim)
 // A wind-shaped tree over the ledge. Static fragments are batched together.
 const coast=new T.Group(),ledge=1.82
 function twig(a,b,width,n){
  // Keep the innermost twigs behind the full wing envelope, including launch.
  b.z=min(b.z,-1.14-1.05*clamp((b.x+2.3)/1.8))
  const mid=a.clone().lerp(b,.57);mid.y-=.128*n
  const stem=new T.CatmullRomCurve3([a,mid,b])
  let from=a
  const pieces=2+n*2
  for(let k=1;k<=pieces;k++){
   const to=stem.getPoint(k/pieces)
   const r=width*(1-.58*k/pieces)
   timber(coast,k<pieces*.55?0x543721:0x765036,from,to,r+width*.58/pieces,r)
   if(k<pieces)mesh(coast,gem,0x66422b,to.x,to.y,to.z,r,r,r)
   from=to
  }
  if(n>0){
   for(let j=0;j<3;j++){
    const start=j===1?mid:b
    const slant=((j-1)*.61+random()*.4)*n
    twig(start,start.clone().add(V(slant,.15+random()*.57*n,(random()-.54)*1.1*n)),width*.52,n-1)
   }
  }else{
   for(let i=0;i<21;i++){
    const a=random()*tau,s=.12+random()*.41
    const leaf=poly(coast,[0x175956,0x396b50,0x79934e,0xa2a754,0xbdaa50][floor(random()*5)],b.x+s*cos(a),b.y+random()*.18,min(-1.46,b.z+s*sin(a)),.14+random()*.135,.023,.091)
    leaf.rotation.set(random(),a,.22+random()*.63)
   }
  }
 }
 twig(V(-2.7,.14,-1.69),V(-2.78,3.52,-1.67),.27,3)
 for(let i=0;i<78;i++){
  const x=-random()*4.5-.3,z=(random()-.54)*2.1
  const height=(1-random()*.4)*min(2.7,1+.36*abs(x))*(1-.53*abs(z))
  mesh(coast,gem,[0x2a5352,0x466356,0x68664f,0x2c4749][i%4],x,height*.38,z,.45,height*.69,.52).rotation.y=i
  poly(coast,0x697c45,x,height,z,.37,.152,.4)
 }
 // The moss shelf has a level walkable core broad enough for the beak,
 // both feet and the pebble. Broken edges step down towards the water.
 const ledgeGeo=new T.BufferGeometry(),shelf=[],facesRock=[],patina=[],chisel=randFrom(2327)
 const rows=[[0,0,0x9eaa61],[.87,0,0x87994a],[.98,-.026,0x818c39],[1,-.094,0x61682e],
  [1.02,-.117,0x8d8052],[1.06,-.31,0x726a50],[.95,-.68,0x526054],[1.1,-1.45,0x345450],[1.18,-1.82,0x274744]]
 const count=27
 for(let row=0;row<rows.length;row++){
  const [r,y,c]=rows[row]
  for(let i=0;i<count;i++){
   const a=tau*i/count,rough=r*(.975+sin(a*6+.3)*.021+chisel()*.049)
   shelf.push(-.198+1.295*rough*cos(a),ledge+y-(row<2?0:chisel()*min(.21,.21*abs(y))),.7*rough*sin(a))
   patina.push(...new T.Color(c).multiplyScalar(.88+.23*chisel()).toArray())
   if(!row)continue
   const p=row*count+i,q=row*count+(i+1)%count
   facesRock.push(p-count,q,p)
   if(row>1)facesRock.push(p-count,q-count,q)
  }
 }
 ledgeGeo.setAttribute('position',new T.Float32BufferAttribute(shelf,3))
 ledgeGeo.setAttribute('color',new T.Float32BufferAttribute(patina,3))
 ledgeGeo.setIndex(facesRock)
 mesh(coast,ledgeGeo,cutMat,0,0,0)
 for(let i=0;i<173;i++){
  const x=-1.2+random()*2.05,z=(random()-.5)*1.09
  if(abs(z)<.358&&x>-.57||hypot(x+.24,z*1.6)>.97)continue
  const y=ledge+.022*random()
  const green=i%3===0?0x305d46:0xacac55
  poly(coast,green,x,y,z,.041,.065*random()+.01,.033)
  for(let j=-1;j<=1;j++)poly(coast,green,x+j*.018,y+.026,z,.008,.028+.025*chisel(),.013).rotation.z=-j*.57
  if(i%5===0){
   for(let j=0;j<5;j++)poly(coast,i%2?0xe46e3c:0xffde77,x+.022*cos(j*tau/5),y+.064,z+.022*sin(j*tau/5),.021,.022,.021)
   poly(coast,0xffed95,x,y+.076,z,.017,.016,.017)
  }
 }
 for(let i=0;i<54;i++){
  const a=random()*tau,x=-.198+1.29*cos(a),z=.696*sin(a)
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
 // The same actor survives a replay. Read the equipped set again on each pose
 // and use the shot's motion clock, including slow motion and still frames.
 function poseStar(t,fly,beat,bow,carry,sprig=false,glide=0,bank=0){
  star.pose(t,fly,beat,bow,carry,sprig,glide,bank)
  dressBird(star,Wardrobe.current().wear,t,fly,bank)
 }
 set.add(star.pivot)
 star.pivot.rotation.order='YZX'
 const stone=mesh(set,stoneGeo,orePaint(0x936548),0,0,0,.129,.106,.117)
 // The sea is drawn in the sky shader and has no depth of its own.
 // Write depth just at the splash so the stone sinks through the surface.
 const waterline=mesh(set,new T.PlaneGeometry(6,6),new T.MeshBasicMaterial({colorWrite:false}),0,0,0)
 waterline.rotation.x=-PI/2
 waterline.renderOrder=-99
 waterline.visible=false
 const shade=shadow(set,0,ledge+.003,0,.48,.26,shadeMat.clone())
 // One warped ribbon per barb. Slits are cut into the two vanes independently.
 // In particular, the calamus and the leading edge do not touch the sea at
 // the same instant. Their contacts drive different wave packets below.
 const plumeRoot=group(set,0,0,0),points=[],paints=[],index=[],fleck=randFrom(7040)
 function shaft(f){
  return V(-.597+1.17*f,.009+.013*sin(f*PI)+.021*f**7+.026*(1-f)**8,.081*f*f-.049*f)
 }
 function barb(f,d,side){
  const q=.126+.874*f
  const k=q+(.177+.16*f)*(1-q)*d
  const v=shaft(k)
  const w=Math.pow(max(0,sin(PI*f)),.764)
  v.z+=side*(side<0?.135:.164)*w*d*(1+.124*cos(f*9))
  v.y+=w*d*(.024*sin(PI*d)-.014*d+.007*sin(11*f+side))
  return v
 }
 function vertex(v,color){
  points.push(v.x,v.y,v.z)
  paints.push(color.r,color.g,color.b)
 }
 function faces(a,b,c,d,front){
  if(front)index.push(a,c,b,b,c,d)
  else index.push(a,b,c,b,d,c)
 }
 const ochre=new T.Color(0xfba745),quill=new T.Color(0xffedaf)
 for(let i=0;i<=40;i++){
  const f=i/40,root=shaft(f),radius=(.0084*(1-f)+.0013)*min(1,.36+14*f)
  for(let j=0;j<10;j++){
   const a=tau*j/10
   vertex(root.clone().add(V(0,radius*cos(a),radius*sin(a))),quill.clone().lerp(ochre,f*f))
   if(i===40)continue
   const k=i*10+j,next=i*10+(j+1)%10
   faces(k,k+10,next,next+10,true)
  }
 }
 for(const side of [-1,1]){
  const rootColor=new T.Color(side>0?0xae220e:0xd32c12)
  const warm=new T.Color(side>0?0xfe5f29:0xff9c39)
  const n=94,steps=7
  for(let i=0;i<n;i++){
   const split=side>0?[13,22,41,66,84]:[19,36,55,75]
   const gap=split.includes(i)?.66:fleck()*.083
   const barbLength=1-fleck()*(.013+.063*max(0,1-i/19))
   const tint=.77+fleck()*.33
   const start=points.length/3
   for(let j=0;j<=steps;j++)for(let edge=0;edge<2;edge++){
    const d=j/steps
    const f=(i+(edge?1-gap*d*d:0))/n
    const v=barb(f,d*barbLength,side)
    const band=clamp((f-.788)*77)*(1-clamp((f-.803)*77))
    const color=rootColor.clone().lerp(warm,.067+.49*d+.24*sin(9*f))
    color.lerp(ochre,.85*band+.92*clamp((f-.901)*13))
    color.multiplyScalar(tint*(edge===0?.72:1))
    vertex(v,color)
    if(edge||j===steps)continue
    const k=start+j*2
    faces(k,k+1,k+2,k+3,side>0)
   }
  }
 }
 const vane=new T.BufferGeometry()
 vane.setAttribute('position',new T.Float32BufferAttribute(points,3))
 vane.setAttribute('color',new T.Float32BufferAttribute(paints,3))
 vane.setIndex(index);vane.computeVertexNormals()
 mesh(plumeRoot,vane,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.63,metalness:.06}),0,0,0)
 const dew=group(plumeRoot,0,0,0)
 const bead=new T.MeshStandardMaterial({color:0x94caaf,transparent:true,opacity:.77,roughness:.18})
 const glint=new T.MeshBasicMaterial({color:0xfffbe4,transparent:true})
 for(const [f,d,s,r] of [[.45,.49,1,.013],[.485,.59,1,.006],[.723,.64,-1,.008],[.66,.52,-1,.004]]){
  const v=barb(f,d,s)
  ball(dew,bead,v.x,v.y+r*.48,v.z,r,r*.72,r)
  ball(dew,glint,v.x-r*.32,v.y+r*1.04,v.z+r*.26,r*.32,r*.18,r*.32)
 }
 // Project the actual feather beneath the horizon. A small horizontal shear
 // on the reflected rays breaks the mirror as it would on a shallow swell.
 const mirrored=group(set,0,0,0)
 mirrored.scale.y=-1
 const reflection=mesh(mirrored,vane,new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,
  uniforms:{clock:u.clock,plume:u.plume},
  vertexShader:`attribute vec3 color;
   varying vec3 paint;
   varying float depth;
   uniform float clock;
   void main(){
    vec4 p=modelMatrix*vec4(position,1.);
    depth=-p.y;
    p.x+=.006*sin(62.*p.z+13.*p.x+clock*4.);
    p.z+=.008*sin(35.*p.x+18.*p.z+clock*2.6);
    p.y-=.003+.006*cos(46.*p.z+clock*4.);
    gl_Position=projectionMatrix*viewMatrix*p;
    paint=sqrt(color)*vec3(.74,.63,.57)+vec3(.03,.11,.13);
   }`,
  fragmentShader:`varying vec3 paint;
   varying float depth;
   uniform vec4 plume;
   uniform float clock;
   void main(){
    vec2 p=gl_FragCoord.xy;
    float flecks=.76+.24*sin(.47*p.y+clock*3.+cos(.073*p.x-clock));
    gl_FragColor=vec4(paint,.35*plume.w*flecks*exp(-depth*9.));
   }`
 }),0,0,0)
 reflection.renderOrder=1
 const support=new T.Matrix4(),touch=V()
 function keel(){
  // Use every vertex of the actual mesh as a support point, so any pitch
  // and roll still leave the lowest barb in contact with the surface.
  const a=support.makeRotationFromQuaternion(plumeRoot.quaternion).elements
  let y=Infinity,j=0
  for(let i=0;i<points.length;i+=3){
   const h=points[i]*a[1]+points[i+1]*a[5]+points[i+2]*a[9]
   if(h<y){y=h;j=i}
  }
  return touch.fromArray(points,j).applyQuaternion(plumeRoot.quaternion)
 }
 plumeRoot.rotation.set(.19,0,-.087,'YZX')
 const tip=keel().clone(),contactRotation=new T.Euler(),contactPoint=V()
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
  star.pivot.rotation.set(bank,-.17*(1-fly)+.157*fly+1.05*ease(land),.19*fly*sin(x*1.8),'YZX')
  const pick=ease((t-20.32)/.925)*(1-ease((t-21.33)/.78))
  const carry=ease((t-20.39)/.43)*(1-ease((t-drop-.018)/.126))
  poseStar(t-11,fly,x*11.4,pick,carry,false,fly*(.48+.42*cos(x*2.08)),bank)
 }
 // Compute a fixed release point from the moving beak, even when a slow
 // display skips the frame containing the release. The stone then falls freely.
 const rest=V(),launch=V(),restAngle=new T.Quaternion(),launchAngle=new T.Quaternion()
 // Align the uneven sides of the stone to the tips of the two mandibles.
 // Open the bill before it reaches the stone to avoid sweeping through it.
 const dimensions=stone.scale.clone().multiplyScalar(.957)
 wing(21.245);star.grip.getWorldPosition(rest);star.grip.getWorldQuaternion(restAngle)
 stone.position.copy(rest);stone.quaternion.copy(restAngle);stone.scale.copy(dimensions)
 // A low pad of moss follows the measured bottom of the irregular stone.
 // It rests at precisely the height reached by the open bill, not in the rock.
 const seat=new T.Box3().setFromObject(stone,true).min.y
 mesh(cliff,gem,0x81843e,rest.x,ledge-.006,rest.z,.163,seat-ledge+.006,.134)
 const rockShadow=shadow(cliff,rest.x,seat+.001,rest.z,.142,.109,shadeMat.clone())
 wing(drop);star.grip.getWorldPosition(launch);star.grip.getWorldQuaternion(launchAngle)
 const flightTime=sqrt(launch.y/6.7),slow=1.92,splashAt=drop+flightTime*slow
 // Clear the lower mandible before it closes, then coast under gravity.
 const forward=s=>1.94*s+.31*(1-exp(-17*s))
 const strike=launch.clone().add(V(forward(flightTime),-launch.y,-.31*flightTime))
 const look=V(),origin=V()
 function shot(x,y,z,dx,dy,dz){
  look.set(x,y,z)
  const distance=max(1,.99/lens.aspect)
  origin.set(dx,dy,dz).multiplyScalar(distance).add(look)
 }
 function stageStone(t){
  star.pivot.visible=true
  star.pivot.scale.setScalar(1)
  wing(t)
  shade.visible=t<22.63
  shade.position.set(star.pivot.position.x,ledge+.003,star.pivot.position.z)
  shade.material.opacity=.25*(1-ease((t-22.1)/.45))
  stone.visible=t<splashAt+.048
  waterline.visible=t>=drop&&t<splashAt+.7
  waterline.position.copy(strike)
  stone.scale.copy(dimensions)
  if(t<drop){
   const settling=1-ease((t-21.18)/.088)
   star.grip.getWorldQuaternion(stone.quaternion).slerp(restAngle,settling)
   star.grip.getWorldPosition(stone.position)
   stone.position.lerp(rest,settling)
   stone.position.y=max(rest.y,stone.position.y)
  }else{
   const s=(t-drop)/slow
   stone.position.copy(launch).add(V(forward(s),-6.7*s*s,-.31*s))
   stone.quaternion.copy(launchAngle);stone.rotateZ(-s*6)
  }
  rockShadow.material.opacity=.31*(1-ease((t-21.34)/.28))
  if(t>=splashAt)u.ringAt.value.set(strike.x,strike.z,t-splashAt)
  spray.forEach((o,j)=>{
   const s=t-splashAt,travel=s*(.28+.14*(j%7)),y=s*(1.27+.386*(j%6))-5.4*s*s
   o.visible=y>0&&s>=0
   if(o.visible)o.position.set(strike.x+travel*cos(j*2.4),y,strike.z+travel*sin(j*2.4))
  })
 }
 function feather(t,x,z,contact=8.1,yaw=-.41){
  const s=t-contact,air=max(0,-s),afloat=max(0,s)
  const flutter=ease(air/1.38),settle=ease(afloat/.42)
  const quiet=exp(-afloat*2.71)
  const pitch=-.087*quiet*cos(afloat*6.3)+.016*sin(afloat*2.6)+flutter*(.24*sin(air*2.86)-.086)
  const roll=.19*quiet*cos(afloat*6.3)+.049*sin(afloat*3.1)+flutter*(.64+.39*sin(air*2.34))
  const turn=yaw+.123*sin(s*1.15)*exp(-afloat*.6)+.017*afloat
  const current=(.022*afloat+.057*(1-exp(-afloat*1.75)))
  const cx=x+current+.154*sin(s*1.52)*flutter-air*.14
  const cz=z+.091*sin(air*1.63)*flutter+.044*sin(afloat*1.83)
  const height=air*(.297+.034*sin(air*2.23))
  plumeRoot.visible=true
  plumeRoot.rotation.set(roll,turn,pitch,'YZX')
  plumeRoot.scale.setScalar(1)
  const low=keel()
  plumeRoot.position.set(cx,height-low.y+.0015,cz)
  dew.visible=s>.02
  bead.opacity=.76*settle;glint.opacity=settle
  mirrored.visible=height<.42
  reflection.position.copy(plumeRoot.position)
  reflection.quaternion.copy(plumeRoot.quaternion)
  u.plume.value.set(cx,cz,turn,1-ease(height/.42))
  // The initial impact stays in world space while the quill drifts away.
  if(s>=0){
   support.makeRotationFromEuler(contactRotation.set(.19,yaw,-.087,'YZX'))
   const impact=contactPoint.copy(tip).applyMatrix4(support)
   u.wake.value.set(x+impact.x,z+impact.z,s)
  }
 }
 factory?.({set,lens,u,sunDir,star,poseStar,stone,shade,cliff,plumeRoot,motes,spray,wing,rest,launch,strike,shot,look,origin,ledge,fillLight,keyLight,rim,feather,flyStart,drop,splashAt,slow,stageStone})
 return (t,calm,director)=>{
  lens.aspect=innerWidth/innerHeight
  const portrait=clamp((1-lens.aspect)*1.6)
  const dark=ease((t-6.7)/3.35)*(1-ease((t-10.62)/1.05))
  u.horizon.value=0;u.saffron.value=0;u.shore.value=u.skim.value.w=0
  sunDir.set(.136-.074*portrait,.149,-1).normalize()
  u.clock.value=t;u.gloom.value=dark;u.ringAt.value.set(0,0,-1)
  waterline.visible=mirrored.visible=false;u.plume.value.w=0;u.wake.value.z=-1;rockShadow.material.opacity=0
  for(const o of spray)o.visible=false
  if(director)director(t,calm)
  else{
   cliff.visible=star.pivot.visible=stone.visible=t>=11.7
   shade.visible=t>=11.7&&t<23
   plumeRoot.visible=t<11.7
   if(t<11.7){
    const x=ease((t-.4)/8.4),low=ease((t-4.2)/5.3)
    const pitch=mix(.13,.584,low),approach=ease((t-7.65)/3.89)
    const radius=mix(17.5,2.11+.18*portrait,x)-(.375-.21*portrait)*approach
    // Stay above the surface as the view tracks the red feather into the mist.
    shot(-.35+.365*x+.117*approach,.032+.16*(1-x),.74*x,
     (1-x)*2.6-.48*approach,radius*pitch,radius)
    feather(t,-.066,.747,8.1,-.48)
   }else{
    stageStone(t)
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
     const x=launch.x+forward(dt),z=launch.z-.31*dt,y=launch.y-6.7*dt*dt
     shot(mix(bird.x+.17,x,focus)+1.7*sail,mix(bird.y+.024,y+.15,focus)+.18*advance+2.5*sail,
      mix(bird.z,z,focus)-2*sail,
      mix(-.2,pull*(.16-.27*advance),focus),
      mix(1.4,pull*(.62-.45*advance-.19*sail)+y*.45,focus),
      mix(4.98,pull,focus))
    }
   }
   motes.forEach(([o,a,b,c],j)=>{
    o.visible=t>11.7&&t<26.3&&!calm
    if(!o.visible)return
    o.position.set(a*16-4+.47*(t-12),b*4+.4+.25*sin(t+a*40),c*5-3.8)
    o.rotation.set(c*t,j,t*.96)
   })
  }
  lens.position.copy(origin);lens.lookAt(look);lens.updateProjectionMatrix();lens.updateMatrixWorld()
  const half=Math.tan(lens.fov*PI/360)
  u.extent.value.set(lens.aspect*half,half)
  u.basis.value.setFromMatrix4(lens.matrixWorld)
  renderer.render(set,lens)
 }
}
