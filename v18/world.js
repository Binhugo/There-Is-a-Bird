const T=THREE,$=s=>document.querySelector(s),V=(...p)=>new T.Vector3(...p)
const {sin,cos,PI,sqrt,exp,hypot,floor,min,max,abs}=Math,clamp=(x,a=0,b=1)=>max(a,min(b,x)),tau=PI*2
const rnd=randFrom(7631)
const scene=new T.Scene(),cam=new T.OrthographicCamera(-8,8,5,-5,.1,90)
const renderer=new T.WebGLRenderer({canvas:$('#seaCanvas'),antialias:true,alpha:false,powerPreference:'high-performance'})
function resolution(){
 const cap=prefs.low?.85:PaintQuality.tier()===1?1.18:1.8
 const ratio=min(devicePixelRatio,cap,2360/innerWidth,1750/innerHeight)
 if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio)
}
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
if(largeSea){
 sun.position.multiplyScalar(1.9)
 Object.assign(sun.shadow.camera,{left:-11.2,right:11.2,top:11.2,bottom:-11.2,far:39})
}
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
const N=spec.span*2,L=N+1,len=L*L,base=new Float32Array(len),fill=new Float32Array(len),height=new Float32Array(len),plants=[],species=[]
const openShelf=endless?new Float32Array(len):null
const key=mapKey(mode)
function validate(data,expected=mode){
 const limits=mapSpec(expected)
 if(data?.width&&data.width!==limits.width||!safeVoyage(data?.voyage))return null
 if(!data||!Number.isSafeInteger(data.drops)||data.drops<0||!Number.isFinite(data.age)||data.age<0||
 !Array.isArray(data.fill)||data.fill.length!==limits.width**2||!data.fill.every(v=>Number.isFinite(v)&&v>=0&&v<2.15)||
 !Array.isArray(data.plants)||data.plants.length>limits.trees||!data.plants.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&hypot(...p)<=limits.radius+.01))return null
 if(data.map&&data.map!==expected)return null
 if(data.ecology!=null&&!Ecology.valid(data.ecology,data.plants.length,limits.half))return null
 if(data.lots!==undefined&&(!Array.isArray(data.lots)||data.lots.length>limits.props))return null
 if(expected!=='story'&&expected!=='free'&&!data.map)return null
 if(!Array.isArray(data.species)||data.species.length!==data.plants.length||!data.species.every(k=>Object.hasOwn(treeNames,k)))data.species=data.plants.map((p,i)=>i%3===2?'maple':'pine')
 return data
}
let arch=null
const saved=endless?null:loadMap()
const passage=newPassage(saved)
const sectors=new Uint8Array(len),insideRim=new Uint8Array(len)
let drops=saved?.drops||0,age=saved?.age||0
if(saved)fill.set(saved.fill)
function captureIsland(){
 const state=(replaying?restoreTerrain:fill).slice()
 if(mound)for(const [i,v] of mound.cells)state[i]=v
 return {map:mode,width:L,legacyBed:!!saved?.legacyBed,voyage:largeSea?{...passage,focus:[target.x,target.z]}:undefined,drops:drops-(mound?1:0),age,plants,species,ecology:Ecology.capture(),lots,fill:state,journal,boundary:zoneData(),zoneLine:zone?.line,zoneBay:zone?.step,stoneType,treeType,bless:blessState,score:stamps[mode]}
}
function snapshot(){
 const data=captureIsland()
 data.fill=Array.from(data.fill)
 return JSON.stringify({...data,medals:stamps,atlas:discovered,feathers:FeatherPath.exportRecord()})
}
function save(){
 if(endless)return arch?.save()
 if(islandReadError)return false
 try{
  storeMap(captureIsland())
  if(seaNumber){
   const recents=readLocal('jingwei.16.tides',[])
   const ids=[mode,...(Array.isArray(recents)?recents:[]).filter(n=>typeof n==='string'&&/^tide-[0-9]{1,8}$/.test(n)&&n!==mode)]
   setLocal('jingwei.16.tides',ids.slice(0,6))
  }
 }catch{notice('未能自动保存，请在山海册导出当前进度')}
}
const ground=new T.PlaneGeometry(spec.half*2,spec.half*2,N,N);ground.rotateX(-PI/2)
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
 const r=hypot(x,z)
 if(largeSea)base[i]=wideBed(x,z,base[i],saved?.legacyBed)
 if(r>(largeSea?spec.radius+.16:spec.radius-.1))base[i]=-.6
 insideRim[i]=r<(largeSea?spec.radius:spec.half-.04)?1:0
 if(storySea)sectors[i]=gulf(x,z)
}
const rimRadius=largeSea?spec.radius+.44:spec.half
const indices=[]
for(let i=0;i<len-L;i++)if(i%L<N&&hypot(pos.getX(i)+1/30,pos.getZ(i)+1/30)<rimRadius+.06)indices.push(i,i+L,i+1,i+1,i+L,i+L+1)
for(let i=0;i<len;i++){
 let r=hypot(pos.getX(i),pos.getZ(i))
 if(r>rimRadius-.23){let f=(rimRadius-.23+(r-rimRadius+.23)*.23)/r;pos.setX(i,pos.getX(i)*f);pos.setZ(i,pos.getZ(i)*f)}
}
ground.setIndex(indices);waterGeo.setIndex(indices)
const index=(x,z)=>abs(z)>spec.half||abs(x)>spec.half?-1:Math.round((z+spec.half)*15)*L+Math.round((x+spec.half)*15),H=(x,z)=>endless&&arch?arch.height(x,z):height[index(x,z)]??0
const landPalette=[[-1,0x366d72],[-.36,0x78aaa0],[-.15,0xbfd2b0],[-.022,0xe7cf9f],[.052,0xf9e4bc],[.091,0xe6d5a4],[.132,0xb8bc85],[.25,0x97ab71],[.6,0x6d926b],[.97,0x76876c],[1.6,0x67796c]].map(([h,c])=>[h,new T.Color(c)])
const landColor=new T.Color()
function canBuild(i,step=passage.cleared){return soilAt(i,step)&&(base[i]<0||!!chart&&pos.getX(i)>-.36)}
function terrain(cells){
 const count=cells?cells.length:len
 for(let k=0;k<count;k++){
  const i=cells?cells[k][0]:k
  let y=height[i]=base[i]+fill[i];pos.setY(i,y)
  let v=y+.012*sin(i*73.35),j=1
  if(largeSea&&fill[i]>0&&y>.04){
   const x=pos.getX(i),z=pos.getZ(i)
   v+=.07*sin(4.1*x+sin(5.3*z))+.045*cos(5.4*z+x*2.7)
  }
  while(j<landPalette.length-1&&v>landPalette[j][0])j++
  const [a,c]=landPalette[j-1],[b,d]=landPalette[j]
  landColor.copy(c).lerp(d,clamp((v-a)/(b-a))).multiplyScalar(.955+.045*sin(i*127))
  colors.setXYZ(i,landColor.r,landColor.g,landColor.b)
 }
 pos.needsUpdate=colors.needsUpdate=waterGeo.attributes.level.needsUpdate=true
 if(!cells){
  for(const attr of [pos,colors,waterGeo.attributes.level])attr.clearUpdateRanges?.()
  ground.computeVertexNormals()
 }
 else if(largeSea&&count){
  const a=cells[0][0],n=cells[count-1][0]-a+1
  for(const attr of [pos,colors,waterGeo.attributes.level])attr.addUpdateRange?.(a*attr.itemSize,n*attr.itemSize)
 }
}
terrain()
const seabed=mesh(scene,ground,new T.MeshStandardMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide}),0,0,0)
seabed.receiveShadow=true
// Pigment pools and paper tooth. Tileable mipmapped data lets distant
// speckles merge into broad washes without screen-space noise or shimmer.
function riceFibres(){
 const n=256,a=new Uint8Array(n*n*4),rand=randFrom(57312)
 for(let i=0;i<a.length;i++)a[i]=rand()*256
 const coat=new T.DataTexture(a,n,n)
 coat.wrapS=coat.wrapT=T.RepeatWrapping
 coat.minFilter=T.LinearMipmapLinearFilter;coat.magFilter=T.LinearFilter
 coat.generateMipmaps=true;coat.needsUpdate=true
 return coat
}
// The headland's baked stones don't deform the playable height field.
// Paint a compact distance mask instead, so breaking waves skirt their feet.
const reefSize=384,reefMap=new T.DataTexture(new Uint8Array(reefSize**2*4),reefSize,reefSize)
reefMap.magFilter=reefMap.minFilter=T.LinearFilter
reefMap.needsUpdate=true
function reefStone(x,z,w,d,turn){
 const step=12/reefSize,a=cos(turn),b=sin(turn),radius=max(w,d)+.23
 const lo=u=>max(0,floor((u+6-radius)/step)),hi=u=>min(reefSize,(u+6+radius)/step)
 for(let j=lo(z);j<hi(z);j++)for(let i=lo(x);i<hi(x);i++){
  const dx=(i+.5)*step-6-x,dz=(j+.5)*step-6-z
  const dist=(hypot((a*dx-b*dz)/w,(b*dx+a*dz)/d)-1)*d
  const k=4*(i+reefSize*j),field=reefMap.image.data
  field[k]=max(field[k],255*clamp(1.-dist/.225))
 }
}
const sea=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{bayStep:{value:storySea?passage.cleared:6},reefOffset:{value:new T.Vector2()},reefMask:{value:reefMap},pigment:{value:riceFibres()},detail:{value:1},keels:{value:Array.from({length:3},()=>new T.Vector4())},boats:{value:0},mistNight:{value:0},shift:{value:new T.Vector2()},surge:{value:seaRise},t:{value:0},light:{value:1},sunset:{value:0},pan:{value:0},grain:{value:0},splashAt:{value:new T.Vector3(0,0,10)}},vertexShader:`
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
uniform float bayStep;varying vec3 swell;uniform vec4 keels[3];uniform int boats;uniform float mistNight;
uniform sampler2D pigment;uniform float detail;
uniform sampler2D reefMask;uniform vec2 reefOffset;
uniform vec2 shift;varying vec3 tintSea;varying vec3 v;uniform float t,light,sunset,pan,grain;uniform vec3 splashAt;
float noise(vec2 p){return texture2D(pigment,p/256.).x;}
float stroke(float gap,float width,float pixel){
 return 1.-smoothstep(.1*width,width+pixel,abs(gap));
}
void main(){
 vec2 p=v.xz+shift;float d=-v.y;
 float t0=t*.31;
 vec2 refractP=p+swell.xy*.31;
 float broad=.5+.5*sin(dot(refractP,vec2(.736,.58))+.4*sin(p.y*1.57-t*.37)+t*.57);
 float r=noise(p*1.56+vec2(.36,-.65)*t0);
 float f=noise(p*vec2(3.7,17.)+vec2(t*.24,-t*.59)+r*1.63);
 float a=noise(p*vec2(2.,9.)+vec2(-.19,.29)*t+r*1.36);
 float scale=sin(3.*p.x+3.*r+t0)*sin(p.y*3.+a+t0);
 // Three washes of malachite over pale sand. Granulation is anchored to
 // chart coordinates, so a camera pan does not drag it along the surface.
 vec4 fibres=texture2D(pigment,p*.276)-.5;
 float wash=texture2D(pigment,p*.041+fibres.xy*.001).y-.5;
 vec3 col=mix(vec3(.796,.879,.782),vec3(.354,.733,.689),smoothstep(.028,.32,d+.025*scale));
 col=mix(col,vec3(.169,.526,.543),smoothstep(.265,.66,d+.043*scale));
 col=mix(col,vec3(.125,.372,.416),smoothstep(.59,.93,d));
 col+=.086*(r-.5)+.056*(f-.5)+.029*scale+.079*wash+.077*fibres.x+.041*fibres.y;
 // Broken caustics under the surface shift against the direction of the swell.
 vec2 lens=refractP+vec2(.031*a,.089*r);
 float caustic=abs(sin(lens.x*8.5+r*5.4+t0)+sin(lens.y*9.-r*4.1+a+t0));
 float glimmer=abs(cos(lens.x*11.-lens.y*2.1+a+t0*.7)+sin(lens.y*7.-t0*.86+3.*r));
 float pool=(1.-smoothstep(.003,.19,caustic))+.54*(1.-smoothstep(.0,.121,glimmer));
 col+=vec3(.089,.088,.071)*pool*(1.-smoothstep(.18,.55,d))*(.62+.38*broad)*detail;
 col+=vec3(.035,.044,.041)*(2.2*swell.y+.56*(broad-.53));
 // White linework traces the actual isobaths, including newly placed
 // stones and the advancing tide. Thin parallel strokes break into foam.
 float px=min(.014,fwidth(d)*.63);
 float lip=.015+.009*sin(1.32*t+2.8*p.x+1.5*p.y+r);
 float edge=d+.013*(f-.5)+.004*wash-.48*swell.z;
 float phase=fract(t*.19+r*.087);
 float fleck=smoothstep(.27,.72,a+.14*f);
 float foam=.9*stroke(edge-lip,.012+.005*f,px)+.32*(1.-smoothstep(.001,.04,d));
 float lace=.057+.021*sin(t*1.37+1.6*p.y-2.2*p.x+r);
 foam+=.77*stroke(edge-lace,.006,px)*(.25+.75*fleck);
 foam+=.81*phase*(1.-smoothstep(.78,1.,phase))*stroke(edge-.15*(1.-phase),.009,px)*fleck;
 float breakers=stroke(edge-lace*1.18-.041,.005+.006*f,px);
 foam+=.63*breakers*smoothstep(.38,.69,r+.11*f)*detail;
 col-=vec3(.095,.079,.058)*stroke(edge-lip-.022,.014,px);
 // Sparse contours at sea resemble a dry brush lifted at the ends.
 float dash=sin(p.y*21.+5.9*r+1.2*f+.43*sin(4.*p.x)-1.3*t);
 float strand=stroke(dash,.19,min(.46,fwidth(dash)*.6));
 foam+=detail*.58*strand*smoothstep(.53,.84,r*.39+.61*a)*smoothstep(.08,.26,d);
 float stone=texture2D(reefMask,(v.xz-reefOffset)/12.+.5).r;
 float lipRock=.78+.098*sin(t*2.2+r*8.)+.1*(f-.5);
 float wetStone=(1.-smoothstep(.04,.23,d));
 foam+=wetStone*(.93*stroke(stone-lipRock,.117,.04)+.63*fleck*stroke(stone-lipRock+.34,.069,.033));
 col*=1.-.16*wetStone*stone;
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
 vec3 sky=mix(vec3(1.,.982,.888),vec3(1.,.872,.688),sunset);
 glint*=.52;shine*=.36*detail;
 col=mix(col,sky,clamp(foam+shine,0.,1.));
 col=col*vec3(light,light*.88+.12,light*.70+.3);
 col+=glint*mix(vec3(.55,.86,1.),vec3(1.,.63,.24),sunset)*(.6+.4*light);
 col+=sunset*vec3(.17,.038,.009)*a;
 // Moon path, phosphorescence at the tips of waves and in a moving wake.
 float spark=smoothstep(.706,.878,a*.67+.33*r)*smoothstep(.036,.092,d)*(.65+.35*sin(t*2.+p.y*4.));
 col+=mistNight*(vec3(.026,.36,.423)*(spark+min(1.,foamWake)+max(0.,foam)*.19)+beam*vec3(.064,.11,.14)*(.55+.45*f));
 col+=vec3(.42,.21,.032)*sunset*glint;
 // Near the far side of the circular tray the view through the water
 // otherwise cuts across the opaque underside of the gold rim.
 float alpha=clamp(.33+d*.97+foam*.68+shine,.33,.97);
 ${endless?'':'alpha=mix(alpha,.995,smoothstep(3.55,4.91,length(v.xz))*smoothstep(.1,.46,d));'}
 if(bayStep<4.999){
  float theta=mod(1.5707963-atan(v.z,v.x)+6.2831853,6.2831853);
  float reach=length(v.xz);
  float edge1=theta-bayStep*1.25663706;
  float edge2=6.2831853-theta;
  float coast=reach-${innerReach.toFixed(4)};
  if(bayStep>.001)coast=min(coast,min(edge1,edge2)*reach);
  vec2 coord=v.xz+vec2(sin(t*.083+v.z*1.75),cos(v.x*.63+t*.125))*.245;
  float scroll=noise(coord*vec2(.32,1.19)+.016*t);
  float wash1=noise(coord*vec2(.46,.37)-.012*t);
  float linen=noise(coord*vec2(.83,3.21)+.018*t);
  float cloud=scroll*.43+wash1*.39+linen*.18;
  float mist=smoothstep(-.18,.66,coast+cloud-.49);
  float fade=smoothstep(.02,2.62,coast+cloud*2.1-.72);
  vec3 deepFog=mix(vec3(.18,.47,.49),vec3(.62,.77,.69),clamp(.32+wash1*.75,0.,1.));
  vec3 fog=mix(deepFog,vec3(.99,.936,.798),clamp(fade*(.44+.76*cloud)+.064*wash,0.,1.));
  float ridge=sin(v.z*6.3+scroll*4.5+sin(v.x*1.22)+.27*t);
  float edgeMist=stroke(ridge-.78,.033,.006)*.09;
  fog+=vec3(.93,.83,.62)*edgeMist+(.019*fibres.x+.027*(f-.5));
  col=mix(col,fog*(.48+.52*light),mist*.92);
  col+=vec3(.96,.75,.41)*.66*(1.-smoothstep(.0,.041,abs(coast)))*(.39+f*.5);
  alpha=mix(alpha,.997,mist);
 }
 gl_FragColor=vec4(col,alpha);
}`})
sea.extensions.derivatives=true
// The coloured ground stays a lit receiver of real shadows. A water mark
// follows the tide rather than a timer, and blends into rippled wet sand.
seabed.material.onBeforeCompile=shader=>{
 shader.defines.TERRAIN_WASH=1
 const u=sea.uniforms
 Object.assign(shader.uniforms,{soilPaper:u.pigment,soilShift:u.shift,soilTide:u.surge,soilClock:u.t,soilDetail:u.detail})
 shader.vertexShader='varying vec3 soilPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
  '#include <begin_vertex>\nsoilPoint=(modelMatrix*vec4(position,1.)).xyz;')
 shader.fragmentShader=`
 varying vec3 soilPoint;
 uniform sampler2D soilPaper;
 uniform vec2 soilShift;
 uniform float soilTide,soilClock,soilDetail;
 `+shader.fragmentShader.replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
 // Keep the raised material readable even when a newly made slope
 // happens to be almost parallel to the viewing direction.
 normal=normalize(mix(normal,viewMatrix[1].xyz,.51));
 `).replace('#include <color_fragment>',`#include <color_fragment>
 vec2 field=soilPoint.xz+soilShift;
 float above=soilPoint.y-soilTide;
 vec4 grit=texture2D(soilPaper,field*.32)-.5;
 float granule=texture2D(soilPaper,field*.036).g-.5;
 float beach=(1.-smoothstep(.061,.154,above)) * smoothstep(-.21,-.014,above);
 float wet=1.-smoothstep(.008,.035,above+.013*granule+.007*sin(soilClock*1.32+field.x*2.8+field.y*1.5));
 float ripple=sin(field.y*73.+19.*field.x+2.*sin(8.*field.x)+granule*1.7);
 float sand=beach*(grit.y*.23+.081*ripple)*soilDetail;
 diffuseColor.rgb*=1.+grit.x*.124+granule*.179+sand;
 diffuseColor.rgb*=mix(vec3(1.),vec3(.56,.68,.76),wet*beach);
 `)
}
const ocean=mesh(scene,waterGeo,sea,0,0,0);ocean.renderOrder=1
const shadeMat=new T.MeshBasicMaterial({color:0x14352e,opacity:.18,transparent:true,depthWrite:false})
function shadow(parent,x,y,z,w,d,mat=shadeMat){
 const m=mesh(parent,new T.CircleGeometry(1,24),mat,x,y,z,w,d,1);m.rotation.x=-PI/2;m.renderOrder=2;return m
}
