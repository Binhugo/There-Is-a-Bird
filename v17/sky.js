// Painted paper panorama, generated once per viewport aspect ratio.
let skyKey=''
const skyUniform={uDay:{value:null},uNight:{value:null},uFire:{value:0},uDark:{value:0},uTime:{value:0},uRatio:{value:1}}
const skyMaterial=new T.ShaderMaterial({
 uniforms:skyUniform,depthTest:false,depthWrite:false,
 vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,1.,1.);}',
 fragmentShader:`varying vec2 st;
 uniform sampler2D uDay,uNight;
 uniform float uDark,uFire,uTime,uRatio;
 void main(){
  vec3 a=texture2D(uDay,st).rgb,b=texture2D(uNight,st).rgb;
  float h=smoothstep(.3,.98,st.y);
  a=mix(a,a*vec3(1.06,.78,.67)+vec3(.075,.05,.044),uFire);
  vec3 c=mix(a,b,uDark);
  vec2 p=vec2((st.x-.772)*uRatio,st.y-.765);
  float r=length(p),sunR=min(.069,uRatio*.097);
  c+=vec3(1.,.78,.42)*exp(-r*9.)*(.19-.12*uDark);
  vec3 disc=mix(mix(vec3(1.,.862,.655),vec3(.993,.59,.397),uFire),vec3(.862,.972,1.),uDark);
  c=mix(c,disc,1.-smoothstep(sunR-.001,sunR+.001,r));
  c+=.065*(1.-smoothstep(.0,.0014,abs(r-sunR-.007)));
  c+=.009*h*sin(st.y*85.+sin(st.x*10.+uTime*.10));
  gl_FragColor=vec4(c,1.);
 }`
})
const skyLayer=mesh(scene,new T.PlaneGeometry(2,2),skyMaterial,0,0,0)
skyLayer.frustumCulled=false;skyLayer.renderOrder=-100
function paintSky(night,ratio){
 const surface=document.createElement('canvas')
 const width=surface.width=Math.min(2250,Math.ceil(1250*min(1.92,ratio))),height=surface.height=Math.ceil(width/ratio)
 const c=surface.getContext('2d'),r=randFrom(7177)
 const w=ratio*1000
 c.scale(width/w,height/1000)
 let fade=c.createLinearGradient(0,0,0,1000)
 ;(night?['#132d47','#31556c','#698995','#24475e']:['#d5ddd0','#f6ecd8','#f6e7cd','#ebdbbf']).forEach((v,i)=>fade.addColorStop([0,.37,.66,1][i],v))
 c.fillStyle=fade;c.fillRect(0,0,w,1000)
 if(night){
  const stars=randFrom(921)
  for(let i=0;i<320;i++){
   c.fillStyle='rgba(232,250,255,'+(.1+.8*stars())+')';c.beginPath()
   c.arc(stars()*w,stars()*490,.3+stars()*1.28,0,tau);c.fill()
  }
 }
 const brush=randFrom(1623)
 function pine(x,y,h){
  const lean=brush()*.23-.19
  c.beginPath();c.moveTo(x+h*lean,y-h);c.lineTo(x+h*.04,y)
  c.lineTo(x-h*.037,y);c.fill()
  for(let i=0;i<5;i++){
   const q=.055+i*.045,j=y-h*(1-i*.143),side=i%2?1:-1
   const u=x+(y-j)*lean
   c.beginPath();c.ellipse(u+q*h*.47*side,j,q*h,.068*h,-.21*side,0,tau);c.fill()
  }
 }
 // Split dry-brush ridges into tapered brush hairs, clipped to the
 // brushed silhouette. Seed separately so day and night share one skyline.
 function facets(terrain,layer){
  const dusk=night?'#0c2537':'#2d5653',warm=night?'#c9cdc2':'#fff0ce'
  c.save();c.clip()
  for(let i=2;i<terrain.length;i+=1+floor(brush()*6)){
   const [x,y]=terrain[i],slope=terrain[i][1]-terrain[i-2][1]
   const u=brush()*19-7,span=27+brush()*119
   const tone=brush()*.106+.046+.008*layer
   c.fillStyle=slope<1?dusk:warm;c.globalAlpha=tone
   c.beginPath();c.moveTo(x,y-8)
   c.quadraticCurveTo(x+u, y+span*.22,x+u*.93-22,y+span)
   c.lineTo(x+u*1.14-15,y+span*.38);c.lineTo(x+brush()*14,y-7)
   c.fill()
   for(let j=0;j<7;j++){
    c.strokeStyle=j%5?dusk:warm;c.lineWidth=.38+brush()*1.21
    let v=x+brush()*12,h=y+brush()*6
    c.beginPath();c.moveTo(v,h)
    for(let k=0;k<7;k++){
     h+=1+brush()*span*.09;v+=brush()*4-2.5+u*.11-k*.21
     c.lineTo(v,h)
    }
    c.stroke()
   }
  }
  c.restore()
 }
 function bank(n,x,y,light){
  c.save();c.fillStyle=light;c.globalAlpha=night?.10:.265
  for(let j=0;j<n;j++){
   let a=x+r()*w*.26,b=y+r()*42,sz=13+r()*37
   c.beginPath();c.ellipse(a,b,sz*(1.8+r()),sz*.33,0,0,tau);c.fill()
  }
  c.restore()
 }
 function vapor(x,y,sz){
  c.save();c.translate(x,y);c.scale(sz,sz)
  c.strokeStyle=night?'#d5e5dd3a':'#ffffebba';c.lineWidth=1.45
  c.beginPath();c.moveTo(-141,7);c.lineTo(-51,7);c.bezierCurveTo(-64,0,-55,-13,-42,-9)
  c.bezierCurveTo(-29,-33,5,-26,1,-9);c.bezierCurveTo(-2,2,-23,1,-17,-10);c.bezierCurveTo(-16,-15,-8,-15,-8,-10);c.stroke()
  c.beginPath();c.moveTo(-34,-2);c.bezierCurveTo(-32,3,-25,7,-15,7);c.lineTo(96,7);c.moveTo(-82,14);c.lineTo(43,14);c.stroke();c.restore()
 }
 for(let j=0;j<4;j++){
  let y=254+j*109
  let grad=c.createLinearGradient(0,y-113,0,y+240)
  let hue=(night?['#314965','#24465e','#183a51','#112e44']:['#adbeb0','#8da59a','#658c82','#48746d'])[j]
  grad.addColorStop(0,hue);grad.addColorStop(1,night?'#7194a300':'#fff2d201')
  const terrain=[],delta=2.5
  let amp=.56+r()*.3
  for(let x=-1;x<=w+delta;x+=delta){
   let u=x/max(700,w)*1500
   let k=y+83*sin(PI*x/w)+amp*(69*sin(u*.016+j*1.27)+38*sin(u*.034+1.6*j)+17*sin(u*.074+2.7*j)+8*sin(u*.145+j)+r()*6)
   k-=65*Math.pow(abs(x/w-.5)*2,2)
   terrain.push([x,k])
  }
  c.fillStyle=grad;c.beginPath();c.moveTo(0,1000)
  for(let [x,h]of terrain)c.lineTo(x,h)
  c.lineTo(w+delta,1000);c.closePath();c.fill()
  facets(terrain,j)
  c.save();c.lineWidth=.92;c.strokeStyle=night?'#dcd8ac37':'#3d635b64'
  c.beginPath()
  for(let [x,h]of terrain){if(brush()<.12)c.moveTo(x,h);else c.lineTo(x,h)}
  c.stroke()
  c.fillStyle=night?'#132c3a':'#234e47'
  c.globalAlpha=.49
  for(let [x,h]of terrain)if(r()<.43)pine(x,h+2,(6+r()*19)*(j+1)*.39)
  c.restore()
  let fog=c.createLinearGradient(0,y-80,0,y+255)
  fog.addColorStop(0,'#fff6d800');fog.addColorStop(.55,night?'#7898a230':'#fff7e16e');fog.addColorStop(1,'#fff6d800')
  c.fillStyle=fog;c.fillRect(0,y-80,w,335)
  bank(14,-62,y+61,night?'#bad4d8':'#fffbe6');bank(15,w*.76,y+91,night?'#bad4d8':'#fffbe6')
 }
 let low=c.createLinearGradient(0,644,0,1000);low.addColorStop(0,'#fff9e300');low.addColorStop(1,night?'#112c41':'#f8ecd7')
 c.fillStyle=low;c.fillRect(0,644,w,356)
 vapor(.224*w,164,.89);vapor(.889*w,288,.91);vapor(.088*w,656,1.16);vapor(.941*w,795,1)
 c.save()
 for(let i=0;i<8;i++){
  let x=.637*w+r()*.1*w,y=133+(x-.637*w)*.33+36*r(),s=2.8+r()*4
  c.strokeStyle=night?'#bed3d4a6':'#315d5d97';c.lineWidth=1.45
  c.beginPath();c.moveTo(x-s,y-s*.35);c.quadraticCurveTo(x-.8*s,y-.59*s,x,y);c.quadraticCurveTo(x+.65*s,y-.83*s,x+s,y-.61*s);c.stroke()
 }
 c.restore()
 // Pressed fibres on the paper. This texture is generated only on resize.
 c.save();c.strokeStyle=night?'#bad0cb':'#855a34'
 for(let i=0;i<Math.ceil(6500*ratio);i++){
  let x=r()*w,y=r()*1000,d=1+7*r()
  c.lineWidth=.28+r()*1.22;c.globalAlpha=.022+.049*r()
  c.beginPath();c.moveTo(x,y);c.lineTo(x+d,y+(r()-.5)*d);c.stroke()
 }
 c.restore()
 const data=c.getImageData(0,0,width,height)
 for(let i=0;i<data.data.length;i+=4){
  let tint=(r()-.5)*(night?8:15)
  for(let k=0;k<3;k++)data.data[i+k]=clamp(data.data[i+k]+tint,0,255)
 }
 c.putImageData(data,0,0)
 const tex=new T.CanvasTexture(surface)
 tex.minFilter=T.LinearFilter;tex.generateMipmaps=false
 return tex
}
function reshapeSky(){
 const ratio=innerWidth/innerHeight,k=ratio.toFixed(2)
 if(k===skyKey)return
 skyKey=k
 for(let slot of ['uDay','uNight']){
  skyUniform[slot].value?.dispose()
  skyUniform[slot].value=paintSky(slot==='uNight',ratio)
 }
 skyUniform.uRatio.value=ratio
}
const moments=['朝霞','晴昼','夕照','月夜'],seasons=['春','夏','秋','冬']
let timeLock=-1,seasonLock=-1,frameLight=1
let lastWeather=''
function skyTime(){
 const phaseOffset=chart?([12,23,32,50,20,69,8,28,16,58,68,52][chartId]??(seaNumber%77)):5
 const a=timeLock<0?((age+phaseOffset)%88)/88:[.076,.337,.632,.823][timeLock]
 season=seasonLock<0?(floor(age/88)+([0,0,1,2,3,1,0,1,0,2,3,2][chartId]??seaNumber%4))%4:seasonLock;refreshTint()
 const night=clamp((a-.634)*10)*clamp((1-a)*10)
 const sunset=.89*exp(-(((a-.617)/.069)**2))+.45*exp(-(((a-.045)/.04)**2))
 const moment=timeLock<0?(a<.185?0:a<.548?1:a<.69?2:3):timeLock
 const status=seasons[season]+' · '+moments[moment]
 if(status!==lastWeather){
  $('#day').textContent=status;lastWeather=status
  $('#skyButton i').innerHTML=icon(moment===3?'moon':'sun')
  document.body.classList.toggle('night',moment===3)
 }
 frameLight=1-.509*night-.127*sunset
 sea.uniforms.detail.value=prefs.low?.22:PaintQuality.tier()===1?.68:1
 sea.uniforms.reefOffset.value.set(fixedScene.position.x,fixedScene.position.z)
 sea.uniforms.t.value=prefs.calm?time*.24:time
 sea.uniforms.mistNight.value=night;sea.uniforms.light.value=frameLight;sea.uniforms.sunset.value=sunset
 sea.uniforms.pan.value=watch?yaw+time*.32:yaw
 sea.uniforms.splashAt.value.set(sx||0,sz||0,splash)
 skyUniform.uDark.value=night;skyUniform.uFire.value=sunset;skyUniform.uTime.value=time
 ambient.intensity=1.65-.56*night
 sun.intensity=2.03-1.32*night-.21*sunset
 rimLight.intensity=1.06-.52*night+sunset*.67
 sun.color.setHex([0xfff1d3,0xfff7df,0xffdeaf,0xe1efff][season]).lerp(new T.Color(0xffaa66),sunset).lerp(new T.Color(0x779cec),night)
 ambient.color.setHex(0xfff6df).lerp(new T.Color(0x86bcff),night)
 rimLight.color.setHex(0xffe2a8).lerp(new T.Color(0x7abafa),night)
}

