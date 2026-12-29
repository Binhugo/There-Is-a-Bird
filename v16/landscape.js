// Geometry shared by the home island, planted trees, and the small island shrines.
const landscape=group(scene,0,0,0)
const cubeGeo=new T.BoxGeometry(1,1,1)
function box(p,c,x,y,z,w,h,d){return mesh(p,cubeGeo,c,x,y,z,w,h,d)}
function timber(p,c,a,b,width,tip=width,n=7){
 const m=cyl(p,c,0,0,0,tip,width,a.distanceTo(b),n)
 m.position.lerpVectors(a,b,.5);m.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());return m
}
const cutMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.86,flatShading:true,side:T.DoubleSide})
// Bake small, static parts into one low-poly mesh with vertex colours.
const seasonalMesh=new WeakMap()
function bakeParts(root){
 const points=[],paints=[],ids=[],v=V(),fibres=[]
 let hasFibres=false
 root.updateMatrixWorld(true)
 root.traverse(o=>{
  if(!o.isMesh)return
  let start=points.length/3,geo=o.geometry,P=geo.attributes.position,C=geo.attributes.color,original=seasonalMesh.get(geo)
  for(let i=0;i<P.count;i++){
   v.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld);points.push(v.x,v.y,v.z)
   if(original)paints.push(original[i*3],original[i*3+1],original[i*3+2])
   else if(C)paints.push(C.getX(i),C.getY(i),C.getZ(i))
   else paints.push(o.material.color.r,o.material.color.g,o.material.color.b)
  }
  if(geo.attributes.vane){
   const f=geo.attributes.vane
   while(fibres.length<start*3)fibres.push(0)
   for(let i=0;i<f.count;i++)fibres.push(f.getX(i),f.getY(i),f.getZ(i))
   hasFibres=true
  }
  if(geo.index)for(let i=0;i<geo.index.count;i++)ids.push(start+geo.index.getX(i))
  else for(let i=0;i<P.count;i++)ids.push(start+i)
 })
 const g=new T.BufferGeometry()
 if(hasFibres){
  while(fibres.length<points.length)fibres.push(0)
  g.setAttribute('vane',new T.Float32BufferAttribute(fibres,3))
 }
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('color',new T.Float32BufferAttribute(paints,3));g.setIndex(ids);g.computeBoundingSphere()
 return g
}
const paletteByTree={
 pine:[0x155950,0x247361,0x479763,0x87ae5c],
 maple:[0xa13323,0xc34a21,0xe76a2c,0xffad49],
 cherry:[0xc55753,0xea8580,0xffb09f,0xffd8ba],
 laurel:[0x337042,0x5f9549,0x94b75a,0xc2cb6b]
}
const woodShapes={}
function makeCanopy(kind,variant){
 const temp=new T.Group(),set=paletteByTree[kind],r=randFrom(105+variant*37)
 const bark=kind==='pine'?0x614338:0x633932
 const lean=(r()-.5)*.21
 timber(temp,bark,V(0,-.025,0),V(lean,.52,0),.077,.043)
 if(kind==='pine'){
  for(let j=0;j<4;j++){
   let y=.42+j*.187,w=.335-.053*j
   let core=cyl(temp,set[j],lean,y,0,.014,w*.96,.43-j*.034,7);core.rotation.y=j*1.47
   for(let i=0;i<5;i++){
    let a=i*tau/5+j*1.37,w1=w*(.42+.18*r()),d=w*.61
    let tip=poly(temp,set[j],lean+cos(a)*d,y-.095+r()*.035,d*sin(a),w1,.089,w1)
    tip.rotation.z=.22*cos(a);tip.rotation.x=-.22*sin(a)
   }
  }
 }else{
  for(let j=0;j<6;j++){
   const a=j*2.39+variant,d=j===5?.04:.205+r()*.087
   let x=lean+d*cos(a),z=d*sin(a),y=j===5?1.18:.7+.29*r()
   timber(temp,bark,V(lean*.63,.31,0),V(x*.86,y-.02,z*.85),.039,.017,5)
   const w=.225+.077*r()
   let cap=poly(temp,set[j===5?2:j%3],x,y,z,w,w*.8,w)
   cap.rotation.set(r()*.4,r()*2,r()*.4)
   for(let k=0;k<3;k++){
    const b=k*2.1+a
    poly(temp,set[j===5?3:1+(j+k)%3],x+cos(b)*w*.52,y+.03+r()*.078,z+sin(b)*w*.52,w*.62,w*.49,w*.62)
   }
   if(kind==='cherry')for(let n=0;n<6;n++)poly(temp,0xffe9ce,x+.22*cos(n*2.4),y+.132*r(),z+.22*sin(n*2.4),.032,.025,.032)
  }
 }
 return bakeParts(temp)
}
function tree(x,z,size,kind='pine',p=scene){
 if(typeof kind==='boolean')kind=kind?'maple':'pine'
 const variant=Math.abs(Math.round(x*65+z*19))%3,k=kind+variant
 if(!woodShapes[k])woodShapes[k]=makeCanopy(kind,variant)
 let g=mesh(p,woodShapes[k],cutMat,x,H(x,z)-.03,z)
 g.rotation.y=sin(x*53+z)*2.4;g.scale.setScalar(size);g.castShadow=g.receiveShadow=true
 g.userData.kind=kind
 return g
}
function makePagoda(p,x,y,z,s,levels=2){
 let g=group(p,x,y,z);g.scale.setScalar(s);g.rotation.y=.28
 const wood=0x942e1e,roof=0x1a4044
 for(let j=0;j<3;j++)box(g,0xb6a786,0,j*.064,0,1.12-j*.095,.092,1.12-j*.095)
 for(let tier=0;tier<levels;tier++){
  let house=group(g,0,.2+tier*.87,0);house.scale.setScalar(1-tier*.12)
  box(house,0xf1cb88,0,.311,0,.661,.613,.661)
  for(let i=0;i<4;i++){
   let face=group(house,0,0,0);face.rotation.y=i*PI/2
   for(let u of [-1,1]){
    box(face,wood,u*.371,.31,.371,.075,.65,.075)
    box(face,0x792d1e,u*.146,.31,.333,.032,.51,.024)
    cyl(face,wood,u*.52,.48,.51,.021,.021,.19,6)
    poly(face,0xed5425,u*.52,.388,.51,.068,.101,.068)
    cyl(face,gold,u*.52,.28,.51,.011,.005,.098,5)
   }
   for(let j=0;j<3;j++)box(face,wood,0,.18+.13*j,.335,.65,.021,.021)
   box(face,wood,0,.57,.41,.932,.085,.079)
   box(face,gold,0,.63,.445,1.07,.035,.041)
   for(let j=0;j<5;j++){
    let w=.658-j*.095
    box(face,j%2?0x285554:roof,0,.68+.076*j,w*.893,w*2,.095,.197)
   }
   timber(face,0x315854,V(.07,1,.07),V(.64,.73,.64),.04,.034,6)
   timber(face,roof,V(.59,.73,.59),V(.795,.88,.795),.061,.015)
   poly(face,gold,.782,.881,.782,.042,.051,.042)
  }
 }
 const top=.2+(levels-1)*.87+(1-(levels-1)*.12)*1.035
 cyl(g,roof,0,top,0,.08,.36,.28,4).rotation.y=PI/4
 cyl(g,gold,0,top+.28,0,.01,.051,.4)
 poly(g,gold,0,top+.25,0,.097,.09,.097)
 return g
}
// A shallow jade bowl engraved with clouds, gilt wave ridges and pearl studs.
const glaze=new T.MeshStandardMaterial({color:0x165655,metalness:.14,roughness:.31,side:T.DoubleSide})
const trim=new T.MeshStandardMaterial({color:0xe9b856,roughness:.31,metalness:.23})
if(!endless){
mesh(scene,new T.CylinderGeometry(6.11,5.86,.72,180,1,true),glaze,0,-.39,0)
cyl(scene,0x1d615c,0,-.77,0,5.92,5.58,.16,160)
cyl(scene,0x104544,0,-.921,0,5.58,5.33,.19,160)
for(let [y,r,w,c] of [[-.012,6.058,.066,trim],[-.103,6.105,.033,glaze],[-.177,6.076,.017,trim],[-.648,5.913,.021,trim],[-.717,5.891,.044,trim],[-.856,5.575,.024,trim],[-1.01,5.353,.026,trim]])ring(scene,c,0,y,0,r,w,180)
function ribbon(p,c,r,w){
 let points=[]
 for(let i=0;i<768;i++){
  let a=i*tau/768,y=-.406+.107*sin(a*24+p)+.032*sin(a*48),d=6.147+y*.347+r
  points.push(V(d*sin(a),y,d*cos(a)))
 }
 mesh(scene,new T.TubeGeometry(new T.CatmullRomCurve3(points,true),768,w,4,true),c,0,0,0)
}
ribbon(0,trim,.002,.012);ribbon(3.14,0x66a496,.002,.017)
const stud=new T.OctahedronGeometry(1)
for(let i=0;i<96;i++){
 let a=tau*i/96
 let m=mesh(landscape,stud,i%2?0xfcd384:gold,6.023*sin(a),-.407,6.023*cos(a),i%2?.036:.083,i%2?.04:.127,.042);m.rotation.y=a
}
}
const mountainMoss=[0x406d47,0x658449,0x90ac56]
const cliffs=[0x49666a,0x476166,0x69837e,0x5d7871,0x879681]
const naturalSkyline=[]
function mountain(x,z,w,h,shift,shade=0){
 naturalSkyline.push([x+shift*h,z,h+.15,w*.54])
 const g=group(landscape,x,0,z)
 for(let i=0;i<14;i++){
  let a=i*2.39996,r=i===0?0:w*(.25+.53*rnd()),xx=r*cos(a),zz=r*sin(a)
  let top=h*(i===0?1:1-.45*(r/w)-rnd()*.16)
  const width=w*(i===0?.54:.23+rnd()*.21)
  let stem=cyl(g,cliffs[(shade+i)%5],xx+shift*top*.5,top*.49,zz,width*.5,width*1.29,top,6+floor(rnd()*3))
  stem.rotation.z=-shift;stem.rotation.y=rnd()*.7
  let tx=xx+shift*top
  poly(g,mountainMoss[i%3],tx,top-.015,zz,width*.63,.081+width*.25,width*.63)
  for(let j=0;j<2;j++){
   let ang=3.14159*rnd()
   poly(g,mountainMoss[(j+i)%3],tx+cos(ang)*width*.4,top-.08,zz+sin(ang)*width*.43,width*.33,.12,width*.33)
  }
  if(i%4===1){
   let sapling=tree(x+tx,z+zz,.185+rnd()*.26,'pine',landscape)
   sapling.position.y=top+.02
  }
 }
}
mountain(-3.94,-1.52,.71,2.4,-.083,1)
mountain(-3.26,-2.07,.92,3.09,.025)
mountain(-2.15,-2.79,.71,2.68,.064,2)
mountain(-1.25,-2.68,.55,1.97,.035)
mountain(-4.26,-.78,.54,1.47,-.052)
mountain(-2.33,-1.74,.53,1.84,.055,1)
mountain(-3.64,-.51,.63,1.42,-.076,2)
// Wind-scoured stone terrace under the tiled lookout.
cyl(landscape,0x647872,-3.17,2.93,-2.05,.39,.446,.42,9)
poly(landscape,0x819b56,-3.17,3.10,-2.05,.464,.119,.465)
for(let k=0;k<10;k++){
 let a=k*tau/10
 poly(landscape,mountainMoss[k%3],-3.17+.34*cos(a),3.09,-2.05+.34*sin(a),.123,.081,.132)
}
makePagoda(landscape,-3.17,3.16,-2.05,.488,2)
naturalSkyline.push([-3.17,-2.05,4.357,.435])
const mainland=(x,z)=>base[index(x,z)]??0
const nest=V(-1.56,mainland(-1.56,.22)+.25,.22)
mesh(landscape,gem,0x7c8172,nest.x,nest.y-.208,nest.z,.591,.264,.43)
mesh(landscape,gem,0x8ba458,nest.x-.07,nest.y-.081,nest.z,.461,.087,.352)
for(let i=0;i<10;i++)poly(landscape,0xcbad7d,nest.x+.12+rnd()*.352,nest.y-.041,nest.z+rnd()*.28,.069,.069,.092)
// The brook descends along the cliff face and joins the tide at the sand line.
const brook=[[-3.04,2.61,-1.62,.121],[-3.01,2.52,-1.16,.18],[-2.97,2.38,-1.01,.19],[-2.94,1.23,-.83,.28],[-2.94,1.163,-.61,.26],[-3.02,1.062,-.37,.168],[-3.09,.899,-.09,.153],[-3.03,.778,.10,.149],[-2.95,.59,.43,.127],[-2.91,.403,.77,.153],[-2.95,.213,.99,.14],[-3.11,.152,1.28,.207],[-3.16,.047,1.52,.19],[-3.17,.011,1.83,.24]]
function streamX(z){
 let j=1
 while(j<brook.length-1&&brook[j][2]<z)j++
 let a=brook[j-1],b=brook[j],t=clamp((z-a[2])/(b[2]-a[2]))
 return a[0]*(1-t)+t*b[0]
}
const ribbonGeom=new T.BufferGeometry(),pp=[],vv=[],tris=[]
let meters=0
for(let j=0;j<brook.length;j++){
 let [x,y,z,w]=brook[j]
 if(j)meters+=V(x,y,z).distanceTo(V(...brook[j-1]))
 const surface=max(y,mainland(x,z)+.047)
 for(let i=0;i<5;i++){
  let xx=x+w*(i*.5-1)
  pp.push(xx,max(surface,mainland(xx,z)+.03),z);vv.push(i*.25,meters)
  let k=j*5+i
  if(i<4&&j<brook.length-1)tris.push(k,k+5,k+1,k+1,k+5,k+6)
 }
 for(let s of [-1,1]){
  let d=w+.072
  if(j!==2&&j<12)poly(landscape,cliffs[j%5],x+s*d,surface-.05,z,.13,.132,.164)
 }
}
ribbonGeom.setAttribute('position',new T.Float32BufferAttribute(pp,3));ribbonGeom.setAttribute('uv',new T.Float32BufferAttribute(vv,2));ribbonGeom.setIndex(tris)
const waterfall=mesh(scene,ribbonGeom,new T.ShaderMaterial({
 side:T.DoubleSide,uniforms:sea.uniforms,
 vertexShader:'varying vec2 u; void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform float t,light; varying vec2 u;void main(){
 float fall=1.-smoothstep(1.47,2.48,u.y);
 float m=u.y-(.83+.56*fall)*t,warp=sin(m*6.+u.x*8.)+cos(m*4.9-u.x*5.);
 float h=sin(29.*u.x+.73*warp+sin(m*3.1)),f=pow(abs(h),9.)*.21*(1.+sin(m*11.+h));
 float waves=sin(35.*m+warp*1.48+sin(5.8*u.x));
 f=mix(.041*warp+.13*pow(abs(waves),4.),f,fall);
 f+=.11*(1.-smoothstep(.16,.41,abs(u.x-.5)));
 f+=.33*(1.-smoothstep(.09,.36,abs(u.y-2.07+.07*warp)));
 f+=.21*(1.-smoothstep(.0,.085,abs(abs(u.x-.5)-.38+.031*warp)));
 float white=f+.4*pow(abs(2.*u.x-1.),4.)+smoothstep(.53,1.3,u.y)*(1.-smoothstep(1.98,2.24,u.y))*.44;
 vec3 c=mix(vec3(.062,.618,.661),vec3(.95,1.,.965),clamp(white,0.,1.));
 gl_FragColor=vec4(c*vec3(light,.3+light*.7,.4+light*.6),1.);}`
}),0,0,0)
const mistDrops=[]
for(let i=0;i<26;i++)mistDrops.push(mesh(scene,gem,new T.MeshBasicMaterial({color:i%3?0xe9fff7:0xace8e4,transparent:true,opacity:.42,depthWrite:false}),0,0,0,.035,.058,.035))
for(let i=0;i<250;i++){
 let x=-5.05+rnd()*4.88,z=-4.31+rnd()*6.16,y=mainland(x,z)
 if(hypot(x+1.55,z-.22)<.91||abs(streamX(z)-x)<.41||hypot(x,z)>5.63)continue
 if(y>.12&&x<-.58&&i<148){
  let size=(.345+rnd()*.581)*(z>0?.8:1),type=rnd()
  tree(x,z,size,type<.13?'cherry':type<.22?'maple':type<.39?'laurel':'pine',landscape).position.y=y-.03
 }else if(y>-.08&&y<.095){
  let r=.045+rnd()*.158
  let rock=poly(landscape,cliffs[i%5],x,y,z,r*1.21,r,r);rock.rotation.y=i
 }
}
for(const [x,z,k,s]of [[-2.32,-.175,'cherry',.755],[-3.56,.37,'cherry',.66],[-4.12,-.11,'maple',.643],[-1.68,-1.57,'cherry',.66],[-1,-2.05,'pine',.69],[-4.64,-.97,'pine',.533]])tree(x,z,s,k,landscape)
for(let i=0;i<24;i++){
 let a=i*2.4,d=.21+.19*sin(i*9.131)
 const xx=-3.14+cos(a)*d,zz=1.59+.58*d*sin(a)
 if(abs(xx+3.14)>.16)poly(landscape,cliffs[i%5],xx,mainland(xx,zz)-.01,zz,.11,.077,.093)
}
for(let i=0;i<88;i++){
 let a=rnd()*tau,r=5.51*sqrt(rnd()),x=r*cos(a),z=r*sin(a)
 if(mainland(x,z)<-.13)poly(landscape,0x528583,x,mainland(x,z),z,.139,.081,.115)
}
for(let i=0;i<850;i++){
 let x=-5+rnd()*5,z=-4.2+rnd()*6.3,y=mainland(x,z)
 if(y<.082||y>.72||hypot(x-nest.x,z-nest.z)<.48||abs(x-streamX(z))<.24)continue
 let r=.034+.082*rnd()
 poly(landscape,i%3?0x71933f:0xb7c94f,x,y+.01,z,r,r*.89,r)
 if(i%3===0)poly(landscape,i%2?0xffebcd:0xffb535,x,y+r*.88,z,.035,.037,.035)
}
const fixedScene=mesh(scene,bakeParts(landscape),cutMat,0,0,0)
fixedScene.castShadow=fixedScene.receiveShadow=true
landscape.clear();scene.remove(landscape)
function streamFlow(time){
 for(let i=0;i<mistDrops.length;i++){
  let t=(time*(.9+i%3*.13)+i*.618)%1
  const m=mistDrops[i],s=(.028+.018*sin(i*37))*(1-t*t)
  m.position.set(-2.935+(.13+.23*t)*cos(i*3.79),1.182+(.18+.087*sin(i))*sin(t*PI),-.87+.22*t+.05*sin(i))
  m.material.opacity=.77*(1-t);m.scale.set(s,s*1.56,s)
 }
}


// Keep the baked geometry. A vertex tint layer changes leaves, rock caps and snow between seasons.
const knownLeaves=new Map()
for(const [name,colors] of Object.entries(paletteByTree))colors.forEach((c,j)=>knownLeaves.set(c,[name,j]))

let lastTint=-1
function tintCanopy(geometry,s){
 if(!seasonalMesh.has(geometry))seasonalMesh.set(geometry,geometry.attributes.color.array.slice())
 let raw=seasonalMesh.get(geometry),attr=geometry.attributes.color,P=geometry.attributes.position,c=new T.Color(),snow=new T.Color(0xe4f2ea)
 let ember=[0x973e25,0xce4821,0xeb7421,0xffb33f]
 for(let i=0;i<attr.count;i++){
  c.fromArray(raw,i*3)
  let hex=c.getHex(),leaf=knownLeaves.get(hex),y=P.getY(i)
  if(leaf){
   let [species,shade]=leaf
   if(s===1){
    if(species==='cherry')c.setHex(paletteByTree.laurel[shade])
    else c.offsetHSL(.018,.055,-.021)
   }
   if(s===2&&species!=='pine')c.setHex(ember[shade]).offsetHSL(species==='laurel'?.046:-.015,.01,0)
   if(s===3){
    c.setHex(paletteByTree.pine[shade])
    c.lerp(snow,shade>=2?.86:.42+.1*sin(i*1.73))
   }
  }else if(s===3&&y>.05){
   if(mountainMoss.includes(hex)||hex===0xffe9ce)c.lerp(snow,.89)
   else if(cliffs.includes(hex)&&y>1.55)c.lerp(snow,clamp((y-1.55)*.39,0,.63))
   else if(hex===0x285554||hex===0x1a4044)c.lerp(snow,.62)
  }else if((s===1||s===2)&&hex===0xffe9ce)c.setHex(s===1?0xfff0ac:0xffc444)
  attr.setXYZ(i,c.r,c.g,c.b)
 }
 attr.needsUpdate=true
}
function refreshTint(){
 if(lastTint!==season){tintCanopy(fixedScene.geometry,season);lastTint=season}
 for(let g of Object.values(woodShapes))if(g.userData.season!==season){tintCanopy(g,season);g.userData.season=season}
}

