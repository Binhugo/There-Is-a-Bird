const T=THREE,$=s=>document.querySelector(s),V=(...p)=>new T.Vector3(...p)
const {sin,cos,PI,sqrt,exp,hypot,floor,min,max,abs}=Math,clamp=(x,a=0,b=1)=>max(a,min(b,x)),tau=PI*2
const rnd=randFrom(7631)
const scene=new T.Scene(),cam=new T.OrthographicCamera(-8,8,5,-5,.1,90)
const renderer=new T.WebGLRenderer({canvas:$('#seaCanvas'),antialias:true,alpha:false,powerPreference:'high-performance'})
function resolution(){renderer.setPixelRatio(min(prefs.low?.85:min(devicePixelRatio,1.8),2360/innerWidth,1750/innerHeight))}
resolution()
const ambient=new T.HemisphereLight(0xfff6e0,0xb5c9d5,1.75),sun=new T.DirectionalLight(0xffecd1,2.15)
sun.position.set(4.7,8,2.6)
const rimLight=new T.DirectionalLight(0xffdfa2,1.04)
rimLight.position.set(4,3,-5);scene.add(ambient,sun,rimLight)
renderer.shadowMap.enabled=!prefs.low
renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate=false
renderer.shadowMap.needsUpdate=true
sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-6.6,right:6.6,top:6.3,bottom:-6.3,near:.4,far:19})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.mapSize.set(1536,1536);sun.shadow.normalBias=.016;sun.shadow.bias=-.00035;sun.shadow.radius=2
function put(p,m,x,y,z){m.position.set(x,y,z);p.add(m);return m}
const group=(p,...a)=>put(p,new T.Group(),...a),mats={},sphere=new T.SphereGeometry(1,16,10),ico=new T.IcosahedronGeometry(1,0),gem=new T.IcosahedronGeometry(1,1)
function mesh(p,g,c,x,y,z,a=1,b=1,d=1){
 const mat=c.isMaterial?c:mats[c]??(mats[c]=new T.MeshStandardMaterial({color:c,roughness:.81}))
 let m=put(p,new T.Mesh(g,mat),x,y,z);m.scale.set(a,b,d);return m
}
const ball=(p,c,...a)=>mesh(p,sphere,c,...a),poly=(p,c,...a)=>mesh(p,ico,c,...a)
const cones=new Map()
function cyl(p,c,x,y,z,a,b,h,n=12){
 const key=[a,b,h,n].join(',')
 if(!cones.has(key))cones.set(key,new T.CylinderGeometry(a,b,h,n))
 return mesh(p,cones.get(key),c,x,y,z)
}
function ring(p,c,x,y,z,r,w,n=120){let m=mesh(p,new T.TorusGeometry(r,w,6,n),c,x,y,z);m.rotation.x=-PI/2;return m}
const gold=0xe1ac53
const N=180,L=N+1,len=L*L,base=new Float32Array(len),fill=new Float32Array(len),height=new Float32Array(len),plants=[],species=[]
const openShelf=endless?new Float32Array(len):null
const key='jingwei.sea.'+version+'.'+mode
function validate(data){
 if(!data||!Number.isSafeInteger(data.drops)||data.drops<0||!Number.isFinite(data.age)||data.age<0||
 !Array.isArray(data.fill)||data.fill.length!==len||!data.fill.every(v=>Number.isFinite(v)&&v>=0&&v<2.15)||
 !Array.isArray(data.plants)||data.plants.length>180||!data.plants.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&hypot(...p)<=5.66))return null
 if(data.map&&data.map!==mode)return null
 if(data.lots!==undefined&&(!Array.isArray(data.lots)||data.lots.length>40))return null
 if(chart&&!data.map)return null
 if(!Array.isArray(data.species)||data.species.length!==data.plants.length||!data.species.every(k=>Object.hasOwn(treeNames,k)))data.species=data.plants.map((p,i)=>i%3===2?'maple':'pine')
 return data
}
let arch=null
const saved=endless?null:loadMap()
let drops=saved?.drops||0,age=saved?.age||0
if(saved)fill.set(saved.fill)
function captureIsland(){
 const state=(replaying?restoreTerrain:fill).slice()
 if(mound)for(const [i,v] of mound.cells)state[i]=v
 return {map:mode,drops:drops-(mound?1:0),age,plants,species,lots,fill:state,journal,boundary:zoneData(),stoneType,treeType,bless:blessState,score:stamps[mode]}
}
function snapshot(){
 const data=captureIsland()
 data.fill=Array.from(data.fill)
 return JSON.stringify({...data,medals:stamps,atlas:discovered,feathers:FeatherPath.exportRecord()})
}
function save(){
 if(endless)return arch?.save()
 try{
  storeMap(captureIsland())
  if(seaNumber){
   const recents=readLocal('jingwei.16.tides',[])
   const ids=[mode,...(Array.isArray(recents)?recents:[]).filter(n=>typeof n==='string'&&/^tide-[0-9]{1,8}$/.test(n)&&n!==mode)]
   setLocal('jingwei.16.tides',ids.slice(0,6))
  }
 }catch{notice('未能自动保存，请在山海册导出当前进度')}
}
const ground=new T.PlaneGeometry(12,12,N,N);ground.rotateX(-PI/2)
const waterGeo=ground.clone(),colors=new T.BufferAttribute(new Float32Array(len*3),3)
ground.setAttribute('color',colors);waterGeo.setAttribute('level',new T.BufferAttribute(height,1))
waterGeo.setAttribute('dye',new T.BufferAttribute(new Float32Array(len*3),3))
const pos=ground.attributes.position
function hill(x,z,a,b,w,h){return exp(-(((x-a)/w)**2+((z-b)/h)**2))}
function storyFloor(x,z){
 let h=Math.fround(max(-.73,-.53+.14*sin(x*1.22+sin(z*2))+.09*cos(z*2+x*.6)+.055*sin(x*3+z*3)+.14*hill(x,z,.9,1,1.4,1.6)+.35*hill(x,z,3,-2,1.6,1.6)+.29*hill(x,z,-2,3,1.7,1.3)))
 h=Math.fround(min(-.115,h)+1.48*hill(x,z,-3,-1,2.1,2.15)+.75*hill(x,z,-2,-2.8,1.7,1.3)+.36*hill(x,z,-1.7,.4,1,1))
 h=Math.fround(h-.035*hill(x,z,.85,1,1.12,1.12))
 return h
}
for(let i=0;i<len;i++){
 let x=pos.getX(i),z=pos.getZ(i)
 base[i]=storyFloor(x,z)
 if(chart&&x>-.84){let a=clamp((x+.84)/.71);base[i]=base[i]*(1-a)+offshore(x,z,base[i])*a}
 if(openShelf)openShelf[i]=base[i]
 if(hypot(x,z)>5.55)base[i]=-.6
}
const indices=[]
for(let i=0;i<len-L;i++)if(i%L<N&&hypot(pos.getX(i)+1/30,pos.getZ(i)+1/30)<6.06)indices.push(i,i+L,i+1,i+1,i+L,i+L+1)
for(let i=0;i<len;i++){
 let r=hypot(pos.getX(i),pos.getZ(i))
 if(r>5.77){let f=(5.77+(r-5.77)*.23)/r;pos.setX(i,pos.getX(i)*f);pos.setZ(i,pos.getZ(i)*f)}
}
ground.setIndex(indices);waterGeo.setIndex(indices)
const index=(x,z)=>Math.round((z+6)*15)*L+Math.round((x+6)*15),H=(x,z)=>endless&&arch?arch.height(x,z):height[index(x,z)]??0
const landPalette=[[-1,0x2e9c9f],[-.36,0x60beb0],[-.15,0xc9dda7],[-.022,0xf6dea2],[.061,0xffdb8f],[.092,0xe7d181],[.119,0xadc769],[.25,0x85b954],[.6,0x599550],[.97,0x71885b],[1.6,0x67796c]].map(([h,c])=>[h,new T.Color(c)])
const landColor=new T.Color()
function canBuild(i){return base[i]<0||!!chart&&pos.getX(i)>-.36}
function terrain(cells){
 const count=cells?cells.length:len
 for(let k=0;k<count;k++){
  const i=cells?cells[k][0]:k
  let y=height[i]=base[i]+fill[i];pos.setY(i,y)
  let v=y+.012*sin(i*73.35),j=1
  while(j<landPalette.length-1&&v>landPalette[j][0])j++
  const [a,c]=landPalette[j-1],[b,d]=landPalette[j]
  landColor.copy(c).lerp(d,clamp((v-a)/(b-a))).multiplyScalar(.955+.045*sin(i*127))
  colors.setXYZ(i,landColor.r,landColor.g,landColor.b)
 }
 pos.needsUpdate=colors.needsUpdate=waterGeo.attributes.level.needsUpdate=true
 if(!cells)ground.computeVertexNormals()
}
terrain()
const seabed=mesh(scene,ground,new T.MeshStandardMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide}),0,0,0)
seabed.receiveShadow=true
const sea=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{keels:{value:Array.from({length:3},()=>new T.Vector4())},boats:{value:0},mistNight:{value:0},shift:{value:new T.Vector2()},surge:{value:seaRise},t:{value:0},light:{value:1},sunset:{value:0},pan:{value:0},grain:{value:0},splashAt:{value:new T.Vector3(0,0,10)}},vertexShader:`
varying vec3 swell;uniform vec3 splashAt;uniform float grain;
attribute float level;attribute vec3 dye;uniform vec2 shift;varying vec3 tintSea;varying vec3 v;uniform float t,surge;
void main(){
 tintSea=dye;
 v=vec3(position.x+modelMatrix[3].x,level-surge,position.z+modelMatrix[3].z);vec3 p=position;
 vec2 phase=v.xz+shift;
 // Intersecting trains of waves in chart space. Finite depth damps the
 // displacement on shallow reefs. The same phase is used on either side of a tile.
 vec3 phi=vec3(dot(phase,vec2(2.15,1.2))+t*1.36,
               dot(phase,vec2(-1.14,5.41))-t*1.82,
               dot(phase,vec2(4.24,3.41))+t*2.1);
 vec3 heights=sin(phi)*vec3(.023,.012,.008);
 vec3 slopes=cos(phi)*vec3(.023,.012,.008);
 float depthMix=smoothstep(.01,.27,surge-level);
 float waves=heights.x+heights.y+heights.z;
 float ring=length(v.xz-splashAt.xy)-splashAt.z*1.36;
 float rebound=sin(19.*ring)*.049*max(0.,1.-splashAt.z)*exp(-11.*ring*ring);
 waves+=rebound*(1.-grain*.46);
 swell=vec3(dot(slopes,vec3(2.15,-1.14,4.24)),dot(slopes,vec3(1.2,5.41,3.41)),waves)*depthMix;
 p.y=surge+swell.z;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`,
fragmentShader:`
varying vec3 swell;uniform vec4 keels[3];uniform int boats;uniform float mistNight;
uniform vec2 shift;varying vec3 tintSea;varying vec3 v;uniform float t,light,sunset,pan,grain;uniform vec3 splashAt;
float hash(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
void main(){
 vec2 p=v.xz+shift;float d=-v.y;
 float t0=t*.31;
 vec2 refractP=p+swell.xy*.31;
 float broad=.5+.5*sin(dot(refractP,vec2(.736,.58))+.4*sin(p.y*1.57-t*.37)+t*.57);
 float r=noise(p*1.56+vec2(.36,-.65)*t0);
 float f=noise(p*vec2(3.7,17.)+vec2(t*.36,-t*.83)+r*2.8);
 float a=noise(p*vec2(2.,9.)+vec2(-.29,.39)*t+r*1.9);
 float scale=sin(3.*p.x+3.*r+t0)*sin(p.y*3.+a+t0);
 vec3 col=mix(vec3(.42,.91,.81),vec3(.027,.707,.692),smoothstep(.045,.31,d+.026*scale));
 col=mix(col,vec3(.035,.444,.553),smoothstep(.30,.63,d+.043*scale));
 col=mix(col,vec3(.042,.29,.46),smoothstep(.58,.87,d));
 col+=.068*(r-.5)+.045*(f-.5)+.025*scale;
 // Broken caustics under the surface shift against the direction of the swell.
 vec2 lens=refractP+vec2(.031*a,.089*r);
 float caustic=abs(sin(lens.x*8.5+r*5.4+t0)+sin(lens.y*9.-r*4.1+a+t0));
 float glimmer=abs(cos(lens.x*11.-lens.y*2.1+a+t0*.7)+sin(lens.y*7.-t0*.86+3.*r));
 float pool=(1.-smoothstep(.003,.19,caustic))+.54*(1.-smoothstep(.0,.121,glimmer));
 col+=vec3(.087,.116,.086)*pool*(1.-smoothstep(.22,.62,d))*(.62+.38*broad);
 col+=vec3(.014,.056,.058)*(2.2*swell.y+.56*(broad-.53));
 col=mix(col,vec3(.032,.301,.441),.29*smoothstep(.369,.776,d)*(1.-broad));
 float edge=d+.017*sin(t*1.95+p.x*5.)+.031*(f-.5)-swell.z*.68;
 float foam=1.-smoothstep(.007,.034,edge);
 float phase=fract(t*.28+r*.15);
 float fleck=smoothstep(.24,.65,a+.16*f);
 foam+=.73*(1.-smoothstep(.002,.012,abs(edge-.046-.024*sin(t*1.8))))*fleck;
 foam+=.58*phase*(1.-smoothstep(.0,.013,abs(edge-.142*(1.-phase))))*fleck;
 // A retreating lace of white water with gaps on the shallows.
 float breakers=1.-smoothstep(.0,.008+f*.008,abs(edge-.085-.024*sin(2.9*p.x+1.8*p.y+t*1.88+r)));
 foam+=.35*breakers*smoothstep(.35,.71,r+.11*f);
 vec2 uv=mat2(cos(pan),sin(pan),-sin(pan),cos(pan))*v.xz;
 float beam=pow(max(0.,1.-abs(uv.x-2.65+.32*uv.y+.24*(r-.5))*.42),3.);
 float glint=beam*smoothstep(.28,1.,a+f*.27)*.32;
 vec2 face=mat2(cos(pan),sin(pan),-sin(pan),cos(pan))*swell.xy;
 float sparkle=pow(max(0.,1.-10.*length(face-vec2(.026+.031*(a-.5),.062))),5.);
 float shine=smoothstep(.734,.899,f*.59+a*.41+.23*face.y)*(.28+.43*smoothstep(.35,.7,r)+.68*beam);
 shine+=sparkle*(.25+.75*f)*(.62+1.56*beam);
 glint+=smoothstep(.49,.89,beam+.19*(broad-.6))*smoothstep(.036,.122,face.y+f*.074)*.146;
 float foamWake=0.;
 for(int i=0;i<3;i++){
  if(i>=boats)break;
  vec4 boat=keels[i];
  vec2 gap=v.xz-boat.xy;
  float stern=.36-dot(gap,boat.zw);
  float lateral=abs(dot(gap,vec2(-boat.w,boat.z)));
  float reach=smoothstep(.0,.33,stern)*(1.-smoothstep(.37,2.34,stern));
  float bow=lateral-.106-.27*stern-.026*sin(t*4.5-stern*6.);
  float curling=1.-smoothstep(.019,.093,abs(bow-.06*(r-.5)));
  float trail=(1.-smoothstep(.0,.22,lateral))*smoothstep(.51,.73,a+.13*f);
  foamWake+=reach*(curling*(.51+.46*f)+.5*trail);
 }
 foam+=foamWake;
 float rad=distance(v.xz,splashAt.xy),age=splashAt.z;
 float delta=abs(rad-age*1.38);
 float curl=abs(rad+.038*(a-.5)+.037*(r-.5)-age*.84);
 foam+=.46*(1.-smoothstep(.004,.031,curl))*max(0.,1.-age*.89);
 float sediment=(1.-smoothstep(.02,.19+min(age,1.)*(.61+.18*grain),rad+.11*(f-.5)))*max(0.,1.-age*.85);
 vec3 dust=mix(vec3(.36,.62,.63),vec3(.99,.814,.44),.55+.41*grain);
 col+=tintSea*(.55+.45*smoothstep(.06,.64,d));
 col=mix(col,dust,sediment*(.42+.36*f));
 foam+=.65*(1.-smoothstep(.02,.08,delta))*max(0.,1.-splashAt.z);
 vec3 sky=mix(vec3(.86,1.,.96),vec3(1.,.827,.577),sunset);
 col=mix(col,sky,clamp(foam+shine,0.,1.));
 col=col*vec3(light,light*.88+.12,light*.70+.3);
 col+=glint*mix(vec3(.55,.86,1.),vec3(1.,.63,.24),sunset)*(.6+.4*light);
 col+=sunset*vec3(.17,.038,.009)*a;
 // Moon path, phosphorescence at the tips of waves and in a moving wake.
 float spark=smoothstep(.706,.878,a*.67+.33*r)*smoothstep(.036,.092,d)*(.65+.35*sin(t*2.+p.y*4.));
 col+=mistNight*(vec3(.026,.36,.423)*(spark+min(1.,foamWake)+max(0.,foam)*.19)+beam*vec3(.064,.11,.14)*(.55+.45*f));
 col+=vec3(.42,.21,.032)*sunset*glint;
 gl_FragColor=vec4(col,clamp(.435+d*.72+foam*.35+shine,.44,.954));
}`})
const ocean=mesh(scene,waterGeo,sea,0,0,0);ocean.renderOrder=1
const shadeMat=new T.MeshBasicMaterial({color:0x14352e,opacity:.18,transparent:true,depthWrite:false})
function shadow(parent,x,y,z,w,d,mat=shadeMat){
 const m=mesh(parent,new T.CircleGeometry(1,24),mat,x,y,z,w,d,1);m.rotation.x=-PI/2;m.renderOrder=2;return m
}

