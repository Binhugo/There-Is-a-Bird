// Preference is persistent. The performance tier is local to this play session.
const PaintQuality=(()=>{
 let level=prefs.low?2:0,prev=0,start=0,frames=0,slow=0,fast=0
 function reset(){prev=start=frames=slow=fast=0}
 function apply(n){
  reset()
  level=n
  prefs.low=n===2
  resolution()
  renderer.shadowMap.enabled=!prefs.low
  renderer.shadowMap.needsUpdate=true
 }
 function choose(choice){prefs.quality=choice;apply(choice==='low'?2:0)}
 function sample(now,playing){
  if(prefs.quality!=='auto')return
  if(!playing||prev&&now-prev>1500){reset();return}
  prev=now
  if(!start){start=now;return}
  frames++
  if(now-start<1850)return
  const ms=(now-start)/frames
  slow=ms>39?slow+1:0
  fast=ms<25?fast+1:0
  frames=0;start=now
  if(slow>=2&&level<2)apply(level+1)
  else if(fast>=6&&level>0)apply(level-1)
 }
 document.addEventListener('visibilitychange',reset)
 return {reset,choose,sample,tier:()=>level}
})()

// Shared pigment pass for lit solids in the island, film and dressing room.
// Coordinates come from the mesh before skinning/morphing. Filter fine strokes
// as they project below a pixel instead of adding a fixed screen-space grain.
;(()=>{
 const lib=THREE.ShaderLib
 const mark=`
 varying vec3 washCoord;
 float brushHash(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
 }
 float brushCloud(vec2 p){
  vec2 i=floor(p),s=fract(p);
  s=s*s*(3.-2.*s);
  return mix(mix(brushHash(i),brushHash(i+vec2(1.,0.)),s.x),
   mix(brushHash(i+vec2(0.,1.)),brushHash(i+1.),s.x),s.y)-.5;
 }
 `
 const shade=`
 {
  vec2 paper=vec2(washCoord.x+.46*washCoord.z,washCoord.y-.71*washCoord.z+.13*washCoord.x);
  float foot=length(fwidth(paper));
  float pool=brushCloud(paper*8.)*(1.-smoothstep(.04,.2,foot));
  float stroke=brushCloud(paper*vec2(37.,83.))*(1.-smoothstep(.006,.027,foot));
  float faceInk=abs(dot(normal,isOrthographic?vec3(0.,0.,1.):normalize(vViewPosition)));
  float inkAA=min(.17,.6*fwidth(faceInk)+.025);
  float bleed=.182+pool*.047+stroke*.031;
  float inkLine=1.-smoothstep(bleed-inkAA,bleed+inkAA,faceInk);
  #ifdef TERRAIN_WASH
   inkLine=0.;
  #endif
  float lightness=dot(outgoingLight,vec3(.24,.66,.10));
  vec3 dye=mix(outgoingLight,diffuseColor.rgb*clamp(.68+lightness,.51,1.26),.265);
  dye=mix(dye,vec3(dot(dye,vec3(.28,.59,.13))),.105);
  vec3 rice=vec3(.98,.86,.665);
  float tint=smoothstep(.005,.31,lightness);
  dye+=vec3(.012,.018,.016)+tint*rice*.041;
  dye*=1.+pool*.18+stroke*.17;
  dye=mix(dye,dye*vec3(.89,.985,.99),.38-pool*.4);
  vec3 rimDye=mix(vec3(.009,.024,.032),vec3(.084,.043,.023),smoothstep(.02,.48,dye.r-dye.g));
  outgoingLight=mix(dye,rimDye,.78*inkLine);
 }
 #include <opaque_fragment>
 `
 for(const name of ['standard','physical','phong','lambert']){
  const s=lib[name]
  s.vertexShader='varying vec3 washCoord;\n'+s.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n washCoord=position;\n #ifdef USE_MAP\n washCoord=vec3(uv,0.);\n #endif\n')
  s.fragmentShader=mark+s.fragmentShader.replace('#include <opaque_fragment>',shade)
 }
})()
