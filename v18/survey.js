// Survey overlay previews exactly one stone on the current tide grid.
// It uses a scratch height array and never writes into the saved world.
const sampleLevel=height.slice()
const shorePreview=new T.BufferGeometry()
const shoreP=new T.BufferAttribute(new Float32Array(1500*3),3)
shorePreview.setAttribute('position',shoreP)
const contour=new T.Points(shorePreview,new T.PointsMaterial({size:2.65,sizeAttenuation:false,transparent:true,color:0xffffdc,opacity:.82,depthWrite:false}))
contour.frustumCulled=false;contour.renderOrder=8;contour.visible=false;scene.add(contour)
let hoverMemo=''
function forecast(x,z){
 const pivot=index(x,z),token=[x.toFixed(4),z.toFixed(4),stoneType,blessState,drops,species.length].join(':')
 if(!chart&&!topDown||mound||phase!=='idle'&&phase!=='back'||order){contour.visible=false;return ''}
 if(hoverMemo===token&&contour.visible){previewRing.material.color.copy(contour.material.color);return contour.userData.note}
 hoverMemo=token
 sampleLevel.set(height)
 const power=liftPower(),spread=oreTypes[stoneType].r
 const col=pivot%L,row=floor(pivot/L)
 let n=0
 for(let j=max(0,row-16);j<=min(N,row+16);j++)for(let k=max(0,col-16);k<=min(N,col+16);k++){
  const i=j*L+k,a=pos.getX(i),b=pos.getZ(i),d=hypot(x-a,z-b)
  if(d>=1||!canBuild(i))continue
  sampleLevel[i]=min(1.2,base[i]+fill[i]+power*exp(-d*d*spread)*strokeNoise(i))
  if(height[i]<=dryLine&&sampleLevel[i]>dryLine)shoreP.setXYZ(n++,a,seaRise+.052,b)
 }
 contour.visible=n>0
 shoreP.needsUpdate=true;shorePreview.setDrawRange(0,n)
 let note='',danger=false
 if(chart){
  const sim=judge(sampleLevel)
  if(sim.shallow){danger=true;note='小心 · 会填浅水眼'}
  else if(sim.blocked){danger=true;note='小心 · 会堵住水路'}
  else if(sim.crossed){danger=true;note='小心 · 会连上另一座堤'}
  else if(sim.main&&!result.main)note='这颗落下即可通关'
  else if(sim.count>result.count)note='将点亮 '+(sim.count-result.count)+' 盏灯'
 }
 contour.material.color.setHex(danger?0xff7952:0xfff2bd)
 previewRing.material.color.setHex(danger?0xff7047:0xfff2bd)
 contour.userData.note=note
 return note
}
let topDown=false,lastPose=null
function switchPlan(state=!topDown){
 if(state===topDown)return
 if(state){
  if(watch||follow)$('#home').click()
  lastPose=[zoom,yaw,pitch,target.clone()]
  pitch=1.567;yaw=0;zoom=Math.min(1,7.55/rimRadius);target.set(0,0,0)
 }else if(lastPose){
  ;[zoom,yaw,pitch]=lastPose;target.copy(lastPose[3]);lastPose=null
 }
 topDown=state
 $('#plan').classList.toggle('on',state)
 $('#plan').title=state?'退出俯视':'俯视规划'
 clearPreview()
}
function snap(x,z){
 if(!twig&&guide.visible&&hypot(x-guide.position.x,z-guide.position.z)<.29)return [guide.position.x,guide.position.z]
 if(!twig&&chart?.gems){
  for(let [a,b]of chart.gems)if(H(a,b)<=.025&&hypot(x-a,z-b)<.226)return [a,b]
 }
 if(!twig&&summitTrial){
  for(let [a,b]of chart.pins)if(H(a,b)<.56&&hypot(x-a,z-b)<.235)return [a,b]
 }
 if(!twig&&!chart&&!free&&stage===5){
  let i=unlocked.findIndex(v=>!v)
  if(i>=0&&hypot(x-quests[i][0],z-quests[i][1])<.26)return [quests[i][0],quests[i][1]]
 }
 return [x,z]
}


// Optional construction routes and a shortest currently swimmable channel.
// Survey uses the same grid thresholds as the score, including a minimum water depth.
const traceMax=17000,traceGeometry=new T.BufferGeometry()
const traceP=new T.BufferAttribute(new Float32Array(traceMax*3),3)
const tracePaint=new T.BufferAttribute(new Float32Array(traceMax*3),3)
traceGeometry.setAttribute('position',traceP);traceGeometry.setAttribute('tint',tracePaint)
const trailDots=new T.Points(traceGeometry,new T.ShaderMaterial({
 transparent:true,depthWrite:false,depthTest:false,uniforms:{size:{value:6}},
 vertexShader:`attribute vec3 tint;uniform float size;varying vec3 dye;
 void main(){dye=tint;gl_PointSize=size;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
 fragmentShader:`varying vec3 dye;void main(){
 float r=distance(gl_PointCoord,vec2(.5));
 if(r>.49)discard;
 vec3 c=mix(dye,vec3(.06,.20,.21),smoothstep(.27,.46,r));
 gl_FragColor=vec4(c,(1.-smoothstep(.42,.5,r))*.92);}`
}))
trailDots.visible=false;trailDots.renderOrder=12;trailDots.frustumCulled=false
scene.add(trailDots)
let traceEnabled=false,traceDirty=true
function toggleTrace(){
 traceEnabled=!traceEnabled
 $('#trace').classList.toggle('on',traceEnabled)
 $('#trace').setAttribute('aria-pressed',traceEnabled)
 traceDirty=true;drawTrace()
 if(traceEnabled)notice(seaRise?'金点还需垫高，绿点已高于最高潮位':'金点提示筑堤方向，绿点已经成陆'+(chart.refuges?.length?'，蓝点标出水路':''))
}
function drawTrace(){
 trailDots.visible=!!chart&&traceEnabled&&!frameMode&&!replaying
 if(!trailDots.visible)return
 const u=trailDots.material.uniforms
 u.size.value=clamp(5.75*zoom*innerWidth/1190,4,9)*renderer.getPixelRatio()
 if(!traceDirty)return
 traceDirty=false
 let count=0
 function pin(x,z,water=false){
  if(count>=traceMax||hypot(x,z)>spec.half-.14)return
  const y=H(x,z)
  traceP.setXYZ(count,x,max(seaRise,y)+.044,z)
  if(water)tracePaint.setXYZ(count,.19,.93,1)
  else if(y>dryLine)tracePaint.setXYZ(count,.5,1,.56)
  else tracePaint.setXYZ(count,1,.811,.266)
  count++
 }
 for(const line of surveyLines()){
  for(let j=1;j<line.length;j++){
   const [x,z]=line[j-1],[a,b]=line[j],n=Math.ceil(hypot(x-a,z-b)/.172)
   for(let k=0;k<n;k++){
    const xx=x+(a-x)*k/n,zz=z+(b-z)*k/n
    if(chart.pins.every(([p,q])=>hypot(xx-p,zz-q)>.25))pin(xx,zz)
   }
  }
 }
 for(const eye of chart.refuges||[]){
  const path=new Int32Array(len)
  let at=survey(index(...eye),true,height,path)
  if(at!==false){
   for(let i=0;at!==-1&&i<len;i++,at=path[at]){
    if(i%3===0)pin(pos.getX(at),pos.getZ(at),true)
   }
  }
 }
 traceGeometry.setDrawRange(0,count);traceP.needsUpdate=true;tracePaint.needsUpdate=true
}
