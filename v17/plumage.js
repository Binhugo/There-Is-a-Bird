// Shared by Jingwei and Yinglong. Section rings are swept along each feather's
// curved shaft. The two vanes have unequal widths and a solid, arched cross-section.
const featherBank=new Map()
const silkMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.64,metalness:.034,side:T.DoubleSide})
const beastColors={ink:0x0a1f32,blue:0x234f65,plume:0x156871,sea:0x42b1a5,leaf:0x1c7e7e,red:0xce391e,flame:0xff7543,ivory:0xffedba,amber:0xf6ba50}
function solidColorMesh(parent,root,mat=silkMat){
 const geo=bakeParts(root)
 geo.computeVertexNormals()
 return mesh(parent,geo,mat,0,0,0)
}
function smoothVane(baseColor,tipColor,style='wing',side=1){
 const key=[baseColor,tipColor,style,side].join('.')
 if(featherBank.has(key))return featherBank.get(key)
 const geo=new T.BufferGeometry(),pos=[],paint=[],idx=[],barbs=[]
 const baseC=new T.Color(baseColor),tipC=new T.Color(tipColor||baseColor),c=new T.Color()
 const warm=new T.Color(0xffce71),deep=new T.Color(0x102638),sheen=new T.Color(0x78d3c1)
 const main=style==='wing'||style==='tail',tuft=style==='tuft',horn=style==='flame'
 const n=main?22:style==='down'?10:16,k=style==='down'?8:12
 for(let a=0;a<=n;a++){
  const t=a/n,curve=t*t
  const spread=powPlume(sin(PI*t),tuft?.52:main?.56:.66)*(.69+.56*t)
  const axis=side*(horn?sin(t*PI*1.74)*.48*t:curve*.45)
  const rise=(tuft?.57:horn?.91:.26)*sin(t*PI)-curve*(main?.14:.22)
  for(let b=0;b<k;b++){
   const s=cos(tau*b/k),y=sin(tau*b/k),outer=s*side>0
   let w=max(.006,spread)*(outer?.86:1.04)
   if(main&&(a===15||a===19||a===21)&&!outer)w*=.81
   const f=abs(s)
   pos.push(t, rise+w*(y*.219-.169*s*s),axis+w*s)
   barbs.push(t,s,style==='tail'?3:main?2:1)
   c.copy(baseC)
   if(main||style==='cover'){
    c.lerp(deep,.22*(1-t)+.46*f*f)
    if(!outer)c.lerp(sheen,.095*(1-f))
    if(y>.64)c.lerp(sheen,.078*sin(PI*t))
   }
   if(horn)c.lerp(tipC,t*t)
   else if(tipColor){
    const q=t-(main?.784:.72)-.087*f
    c.lerp(tipC,.98*clamp(q*20))
    if(main&&q<-.013&&q>-.085)c.lerp(deep,.67)
    if(t>.907)c.lerp(warm,.42*clamp(10*(t-.90)))
   }
   if(main&&b===3&&a>1&&a<n-3)c.lerp(warm,.23)
   if(!main&&style!=='cover')c.multiplyScalar(.86+.17*t+.081*y)
   paint.push(c.r,c.g,c.b)
   if(a<n){
    const u=a*k+b,v=a*k+(b+1)%k
    idx.push(u,u+k,v,v,u+k,v+k)
   }
  }
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(paint,3))
 geo.setAttribute('vane',new T.Float32BufferAttribute(barbs,3))
 geo.setIndex(idx);geo.computeVertexNormals()
 featherBank.set(key,geo);return geo
}
function powPlume(v,n){return Math.pow(max(v,0),n)}
function plume(parent,base,tip,style,side,x,y,z,l,w,thick=1){
 return mesh(parent,smoothVane(base,tip,style,side),silkMat,x,y,z,l,w*thick,w)
}
// Loft a body, bill, or brow along +X from [x, axisY, height, width].
function loft(parent,sections,color,segments=24){
 const coords=[],faces=[]
 const spl=new T.CatmullRomCurve3(sections.map(v=>V(v[0],v[1],v[2])),false,'catmullrom',.37)
 const wid=new T.CatmullRomCurve3(sections.map(v=>V(v[0],v[1],v[3])),false,'catmullrom',.36)
 const n=sections.length*3
 for(let i=0;i<=n;i++){
  const {x,y,z}=spl.getPoint(i/n),w=wid.getPoint(i/n).z
  for(let j=0;j<segments;j++){
   const a=j/segments*tau
   coords.push(x,y+max(z,.001)*sin(a),max(w,.001)*cos(a))
   if(i===n)continue
   const b=i*segments+j,c=i*segments+(j+1)%segments
   faces.push(b,b+segments,c,c,b+segments,c+segments)
  }
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(coords,3))
 geo.setIndex(faces);geo.computeVertexNormals()
 return mesh(parent,geo,color,0,0,0)
}
function silkStroke(parent,color,path,thick,segments=15){
 const g=new T.TubeGeometry(new T.CatmullRomCurve3(path),segments,thick,6,false)
 return mesh(parent,g,color,0,0,0)
}
function jewelEye(parent,scale=1){
 const g=group(parent,0,0,0);g.scale.setScalar(scale)
 const root=new T.Group()
 ball(root,0x0a141e,0,0,0,.083,.079,.032)
 ball(root,0xffc55d,.001,.004,.009,.073,.071,.03)
 ball(root,0x87411e,.006,.002,.016,.061,.064,.029)
 ball(root,0x15202a,.009,.007,.024,.05,.055,.026)
 ball(root,0x060c19,.012,.004,.026,.038,.044,.03)
 ball(root,0xffffff,.026,.029,.055,.016,.017,.007)
 silkStroke(root,0xffbf56,[V(-.042,-.024,.034),V(-.027,-.044,.034),V(.003,-.052,.034),V(.031,-.041,.035)],.0035,10)
 ball(root,0xf9d994,-.012,-.018,.051,.006,.006,.006)
 solidColorMesh(g,root)
 return g
}


// The folded wrist slides back against the flank. At full span the primaries
// splay out from the wrist, resting over the shorter secondaries of the arm.
function featherWing(parent,s,x,y,z,scale=1,wyrm=false){
 const {ink,blue,plume:teal,sea,red,flame,amber}=beastColors
 const base=group(parent,x,y,z),arm=group(base,0,0,0),wrist=group(base,0,0,0)
 base.scale.setScalar(scale)
 const shoulderSet=new T.Group(),hand=new T.Group(),primaries=[],blend=new T.Quaternion()
 if(!wyrm)base.name='JingweiWing'
 ball(shoulderSet,blue,.005,0,s*.23,.193,.083,.348)
 ball(shoulderSet,teal,.082,.033,s*.234,.125,.07,.257)
 // Rows of dark remiges, blue-green coverts, and a narrow gilt edge.
 for(let i=0;i<8;i++){
  const k=i/7
  let f=plume(shoulderSet,i%2?ink:blue,i<3?0x218079:amber,'wing',s,
   .04,-.038+i*.002,s*(i*.073-.018),.59+k*.14,.104-k*.01,1.2)
  f.rotation.set(-s*.09,-s*(PI-.09-k*.29),.04,'YXZ')
  f=plume(shoulderSet,i%2?teal:0x276f82,0x49b7ae,'cover',s,
   .095,.018,s*i*.072,.441+k*.063,.086,1.45)
  f.rotation.set(-s*.1,-s*(PI-.135-k*.29),.052,'YXZ')
  const p=plume(shoulderSet,i%2?0x278986:0x1f707b,i===0?red:amber,'cover',s,
   .13,.071,s*(i*.072+.003),.305,.075,1.54)
  p.rotation.set(-s*.18,-s*(PI-.236),-.036,'YXZ')
 }
 for(let i=0;i<6;i++){
  const p=plume(shoulderSet,i%2?0x3aafa5:0x2b9693,0,'tuft',s,.145,.087,s*(i*.084+.024),.184,.064,1.15)
  p.rotation.y=-s*(PI-.38);p.rotation.z=-.048
 }
 for(let i=0;i<7;i++){
  const f=plume(shoulderSet,i%2?blue:0x1d4256,i%2?0x568988:teal,'down',s,.131,-.073,s*(i*.077+.01),.469,.088)
  f.rotation.set(s*.216,-s*(PI-.18),-.067,'YZX')
  const p=plume(shoulderSet,i%2?0x215366:0x1e6071,i===0?red:0xd1a866,'down',s,.156,-.097,s*(i*.077+.002),.305,.069)
  p.rotation.set(s*.254,-s*(PI-.142),-.097,'YZX')
 }
 solidColorMesh(arm,shoulderSet)
 ball(hand,teal,0,0,s*.078,.153,.058,.181)
 for(let i=0;i<10;i++){
  const u=i/9,g=group(wrist,.132-.034*i,-.0039*i,s*(.002+.025*sin(u*PI)))
  const len=.87+.108*sin(.1+u*PI*1.52)-.164*u
  const root=new T.Group()
  plume(root,i%2?0x17334f:ink,i<3?red:amber,'wing',s,0,0,0,len,.085+.027*u,1.34)
  plume(root,i%2?0x236b7b:teal,i<3?0xeba44b:sea,'cover',s,-.014,.036,.007*s,len*.694,.092,1.19)
  plume(root,i%2?0x389e96:0x228088,i===0?red:amber,'cover',s,-.025,.066,.012*s,len*.384,.085,1.12)
  const covert=plume(root,i%2?0x214659:0x12394d,i%2?teal:0x417373,'down',s,-.013,-.047,-.002*s,len*.686,.081,1.12)
  covert.rotation.z=.031
  solidColorMesh(g,root)
  g.rotation.order='YZX'
  primaries.push(g)
 }
 for(let i=0;i<4;i++){
  const g=plume(hand,i===0?red:i%2?0xbd5736:teal,i===0?flame:amber,'cover',s,.106-i*.058,.082,0,.27-i*.016,.056,1.03)
  g.rotation.y=-s*(1.56+i*.243)
 }
 solidColorMesh(wrist,hand)
 arm.rotation.order='YXZ';wrist.rotation.order='YXZ'
 return (flight,beat,glide,turn=0,idleTime=0,roll=0)=>{
  const tuck=1-flight,drive=1-glide*.91,bank=turn*s
  const lift=sin(beat),thrust=cos(beat),upstroke=max(0,thrust-.24)*drive
  // The wrist starts folding before the arm. Limit the downward arc near
  // the body without flattening the upstroke, and settle continuously at rest.
  const settle=wyrm?lift:sin(1.66*idleTime)
  const reach=wyrm?.56:.692+.145*lift+.156*max(0,lift)**2
  const clearance=wyrm?0:max(0,s*roll-.36*bank)*drive*max(0,-lift)
  arm.rotation.x=-s*(-tuck*(.85+.047*settle)+flight*(.19+drive*lift*reach+glide*.087+bank*.23+clearance))
  arm.rotation.y=-s*(tuck*.422+flight*(.068+.17*upstroke-.09*drive*lift))
  arm.rotation.z=-tuck*.059+flight*(.056*drive*thrust)
  arm.scale.set(.685+.315*flight,1,.51+.49*flight)
  wrist.position.set(.04-.088*upstroke,.014,s*(.519-.083*upstroke)).applyQuaternion(arm.quaternion)
  wrist.position.x=wrist.position.x*flight-.264*tuck
  wrist.position.y=wrist.position.y*flight-.152*tuck
  wrist.position.z=wrist.position.z*flight+(wyrm?.071:.104)*s*tuck
  wrist.rotation.x=s*(1.106*tuck+flight*((wyrm?.37:.309)*drive*cos(beat-.39)-.046+.17*glide))
  wrist.rotation.y=-s*tuck*.061
  wrist.rotation.z=-.026*tuck+flight*(.063*drive*thrust-.05)
  wrist.quaternion.premultiply(blend.identity().slerp(arm.quaternion,flight))
  wrist.scale.setScalar(.587+.413*flight)
  primaries.forEach((g,i)=>{
   const q=i/9,wave=drive*sin(beat-.55-q*.85)
   g.rotation.y=-s*(PI-.05+q*.147)*tuck-s*flight*(1.457+1.207*q+.257*upstroke+.055*wave)
   g.rotation.z=tuck*(.163-q*.076)+flight*(.126*wave-.058*q-.082*upstroke)
   g.rotation.x=-s*(tuck*.04+flight*(.174+.225*drive*cos(beat-.48-.5*q)))
  })
 }
}

