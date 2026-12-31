// 玄翎 · Shared sculpt and face painting for the game, the album and the fitting room.
// Geometry is built once. Each actor has its own jaw, wing bends and eyelids.
function sculptXuanling(){
 const rx=.273,ry=.228,rz=.242,long=.445,deep=.274,wide=.235
 const opt={eye:[.653,.021,.244,.236],bill:[.064,.059],top:'#276684',cap:'#102643',milk:'#fff0cd',low:'#d6a875',eyeLight:'#ffc04a',ink:'#0d1526',plume:['#102441','#133a5d','#0d767d','#35ada6'],tip:'#f6ba60'}
 const palette=opt.plume,vec=V,C=c=>new T.Color(c),pow=Math.pow,ease=x=>clamp(x)**2*(3-2*clamp(x))
 const satin=new T.MeshStandardMaterial({vertexColors:true,roughness:.91,metalness:0,side:T.DoubleSide})
 const quills=satin.clone()
 // Each plume carries its own coordinates through the baked wing and all
 // three morph targets. Its shaft, fringe and barbs bend with the flight.
 quills.onBeforeCompile=shader=>{
  shader.vertexShader='attribute vec3 vane; varying vec3 plumeInk;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n plumeInk=vane;')
  shader.fragmentShader='varying vec3 plumeInk;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   float nib=abs(plumeInk.y),arc=plumeInk.x-.095*nib-.044*nib*nib;
   float aa=max(.006,fwidth(nib)*.65);
   float edge=smoothstep(.907-aa,.952+aa,nib);
   float spine=(1.-smoothstep(.009,.021+aa,nib))*smoothstep(.13,.48,arc)*(1.-smoothstep(.71,.98,arc));
   float barb=sin(arc*135.+.5*sin(57.*arc))*(1.-smoothstep(.003,.021,fwidth(arc)));
   diffuseColor.rgb*=1.+.088*barb;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.68,.3),spine*.34);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.008,.018,.027),edge*.88);
  `)
 }
 function grid(nx,ny,point){
  const g=new T.BufferGeometry(),ps=[],uv=[],cs=[],ix=[]
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
   const u=i/nx,v=j/ny,[p,c]=point(u,v)
   ps.push(...p.toArray());uv.push(u,v)
   if(c)cs.push(c.r,c.g,c.b)
   const k=j*(nx+1)+i
   if(i<nx&&j<ny)ix.push(k,k+nx+1,k+1,k+1,k+nx+1,k+nx+2)
  }
  g.setAttribute('position',new T.Float32BufferAttribute(ps,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  if(cs.length)g.setAttribute('color',new T.Float32BufferAttribute(cs,3))
  g.setIndex(ix);g.computeVertexNormals()
  return g
 }
 function painted(w,h,painter,clear=false){
  const c=document.createElement('canvas');c.width=w;c.height=h
  painter(c.getContext('2d'))
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return new T.MeshStandardMaterial({map,roughness:.82,side:T.DoubleSide,transparent:clear,depthWrite:!clear})
 }
 function grad(ctx,x1,y1,x2,y2,stops){
  const f=ctx.createLinearGradient(x1,y1,x2,y2)
  stops.forEach(([v,c])=>f.addColorStop(v,c));return f
 }
 function path(ctx,str,c,r=0){
  const p=new Path2D(str)
  if(r){ctx.lineCap=ctx.lineJoin='round';ctx.lineWidth=r;ctx.strokeStyle=c;ctx.stroke(p)}
  else{ctx.fillStyle=c;ctx.fill(p)}
 }
 function oval(ctx,x,y,a,b,c,angle=0){
  ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,a,b,angle,0,tau);ctx.fill()
 }
 function headPoint(a,l,inflate=0){
  const f=sin(l),s=cos(l),k=1-.069*f+.023*exp(-((f+.29)**2)/.067)
  return vec((rx+inflate)*cos(a)*s*(1-.036*f),(ry+inflate)*f,(rz+inflate)*sin(a)*s*k)
 }
 // The markings are painted on one continuous surface. Each eye is inset on a curved patch.
 const face=painted(2048,1024,c=>{
  c.translate(1024,512);c.scale(1024/PI,1024/PI)
  c.fillStyle=grad(c,0,-1.57,0,.38,[[0,opt.top],[.62,opt.cap],[1,palette[1]]]);c.fillRect(-3.16,-1.6,6.32,3.2)
  for(const side of [-1,1]){
   c.save();c.scale(side,1)
   c.fillStyle=grad(c,0,-.63,0,1.6,[[0,'#fff8df'],[.56,opt.milk],[1,opt.low]])
   const bib='M-.01 .192 Q.4 .36 .65 .309 Q1.15 .23 1.56 .056 Q1.23 .35 1.02 .41 Q1.78 .31 2.06 .23 Q1.69 .51 1.15 .68 Q2.19 .84 3.16 1.18 L3.16 1.61 H-.01 Z'
   path(c,bib,c.fillStyle)
   path(c,bib,'#24343c',.012)
   path(c,'M.287 -.145 Q.72 -.397 1.16 -.326 Q1.44 -.286 1.93 -.629 Q1.63 -.22 1.18 -.119 L1.53 -.127 Q1.28 .02 .89 .04 Z','#d34b2b')
   path(c,'M.231 -.245 Q.6 -.49 1.12 -.44 Q1.48 -.412 1.88 -.694 Q1.56 -.36 1.13 -.36 Q.62 -.432 .231 -.245','#ffcb66')
   path(c,'M.94 .234 C1.28 .15 1.79 -.13 2.21 -.153 Q1.71 -.009 .94 .234','#49aeae')
   path(c,'M.17 -.371 Q.68 -.92 1.21 -.63 C.61 -.78 .45 -.492 .17 -.371','#58a6ab')
   for(let j=0;j<3;j++)oval(c,1.019+.108*j,.307-.04*j,.04-.005*j,.018,'#ffd681',-.36)
   for(let j=0;j<9;j++){
    const x=1.7+.139*j
    path(c,'M'+x+' -.85 q-.093 .18 -.11 .308 q.072 -.099 .11 -.308','#c5ffff17')
   }
   c.restore()
  }
  path(c,'M0 -.224 Q-.146 -.435 -.069 -.754 L0 -1.13 L.069 -.754 Q.146 -.435 0 -.224','#ec6431')
  path(c,'M0 -.332 Q-.073 -.529 0 -.812 Q.073 -.529 0 -.332','#ffebac')
 })
 const skin=grid(96,56,(u,v)=>[headPoint((u-.5)*tau,(v-.5)*PI)])
 const [orbit,lat,ex,ey]=opt.eye
 const iris=painted(480,440,c=>{
  c.translate(220,221);c.scale(132,136)
  c.save();c.rotate(-.09)
  const line=opt.ink
  oval(c,0,0,1.015,1.067,line)
  path(c,'M-.9 -.31 C-.21 -1.64 .51 -.61 1.57 -1.12 Q1.31 -.61 .88 -.488 Q1.12 -.53 1.37 -.512 Q1.02 -.164 .69 -.12 L.2 -.61Z',line)
  oval(c,0,.028,.926,.938,grad(c,0,-.81,.06,1,[[0,'#100f22'],[.51,line],[.9,opt.eyeLight],[1,'#fff5aa']]))
  oval(c,-.073,-.092,.729,.801,'#0c1020')
  oval(c,0,-.355,.799,.536,grad(c,0,-.89,0,.03,[[0,'#83adf575'],[1,'#586da000']]))
  path(c,'M-.63 .537 Q-.06 1.11 .66 .485 Q.009 1.22 -.63 .537','#ffe5ad')
  oval(c,-.283,-.429,.231,.21,'#fffef6',-.4)
  oval(c,.223,-.59,.082,.078,'#fffdf4')
  oval(c,.362,.401,.084,.069,'#f6fffb')
  c.restore()
 },true)
 iris.roughness=.46;iris.metalness=0
 const eyelid=painted(420,140,c=>{
  c.translate(210,65);c.scale(135,130)
  path(c,'M-1.05 -.12 Q0 .403 1.06 -.21 Q.28 .67 -1.05 -.12',opt.ink)
 },true)
 const eyes=[-1,1].map(s=>{
  function curved(a,b,closed){
   return grid(30,closed?6:20,(u,v)=>{
    const q=(u-(closed?.5:.458))*a,r=(v-.498)*b
    return [headPoint(s*(orbit+q*ex),lat+r*ey,.0016+.012*clamp(1-q*q-r*r)**1.45)]
   })
  }
  return {center:headPoint(s*orbit,lat,.0136),open:curved(480/132,440/136,false),shut:curved(3.12,1.08,true)}
 })
 // Bill tips are in head and jaw space respectively. Keep both in contact with
 // the actual uneven stone as the grip turns through a bow and release.
 const upperTip=V(.557,.012,0),lowerTip=V(.249,-.004,0)
 function bill(half){
  const [bw,bh]=opt.bill,upper=half===1,tip=upper?upperTip:lowerTip
  return grid(32,36,(u,v)=>{
   const a=tau*v,k=pow(1-u,.69)*(1+.21*sin(u*PI))
   const f=sin(a),d=bh*k*(upper?1:.77)
   const x=tip.x-(upper?.222:.211)*(1-u)
   const y=tip.y+bh*(.39*(1-u)-.164*sin(u*PI)+.204*(u**3-1))+
    half*((f>0?f:.029*f)*d+.0014*(1-u))
   const z=cos(a)*bw*k*(upper?1:.88)
   const c=C(upper?'#ffe2aa':'#eea65f').lerp(C(upper?'#fffff0':'#fff6cc'),clamp(.09+u*.63+f*.64))
   if(f<=.01)c.copy(C('#71312a'))
   return [vec(x,y,z),c]
  })
 }
 // The downhill curve meets the keel in a single pear-shaped body.
 const breast=grid(144,80,(u,v)=>{
  const a=(u-.5)*tau,l=(v-.5)*PI,f=sin(l),z=cos(l)
  const x=long*z*cos(a)*(1-.129*f)+.076*f-.025
  const col=C(opt.low).lerp(C(opt.milk),clamp((f+1)*1.21))
  const bend=.27+.58*f+.026*cos(f*17+sin(abs(a)*18)*1.29)
  const side=ease((bend-cos(a))/.141)
  const cape=C(palette[1]).lerp(C(palette[2]),.58+.42*f)
  col.lerp(cape,side)
  col.multiplyScalar(.991+.027*cos(a*4+f*2)+.011*sin(f*45+cos(17*a+f*2)*1.4))
  const r=abs(a)
  if(r<1.1 && f<.39 && f>-.66){
   for(let j=0;j<3;j++){
    const center=.12+j*.236
    const x=(r-center)/.103,y=(f+.384-j*.102)/.154
    const mask=ease((1-x*x-(y-abs(x)*.68)**2)*1.9)
    const stain=mask*clamp(1-y)*.74
    if(stain>0)col.lerp(C('#f1bf5e'),stain)
   }
  }
  return [vec(x,deep*f,wide*z*sin(a)*(1-.19*f)),col]
 })
 // Each row uses the same quill topology when folded and in flight.
 const band=C('#ffefb4')
 function quill(roots,w,axis,start,end,style='',part=0){
  const line=new T.CatmullRomCurve3(roots.map(a=>vec(...a)),false,'catmullrom',.46)
  const run=vec(...axis).normalize(),A=C(start),B=C(end)
  const ribbon=style==='train',wing=style==='wing',fluff=style==='coat',crown=style==='crown'
  const feather=grid(18,12,(u,v)=>{
   const mid=line.getPoint(u),t=line.getTangent(u),d=run.clone().addScaledVector(t,-run.dot(t)).normalize()
   const n=t.clone().cross(d).normalize()
   let r=pow(Math.max(.00003,sin(PI*u)),ribbon?.81:fluff?.58:wing?.64:.78)
   r*=w*(ribbon?.56+.49*u:.79+.43*u)
   const c=cos(v*tau),h=sin(v*tau),f=abs(c)
   const point=mid.addScaledVector(d,r*c).addScaledVector(n,r*h*(fluff?.32:crown?.65:.213))
   const color=A.clone().lerp(B,ease(.048+u*.92-.146*f))
   const shaft=.64*(1-ease(f*7.4))*ease(u*5)*(1-ease((u-.78)*5))
   color.lerp(B,shaft*.66)
   color.multiplyScalar(.72+.27*abs(h)+.062*sin((u-.061*f)*103)+.036*sin(u*28+f*4))
   if(wing||ribbon||crown){
    const a=u-.057*f
    if(a>.859)color.lerp(band,.63*ease((a-.859)*13))
    if(a>.712&&a<.754&&(wing||ribbon)&&part%2===0)color.lerp(band,.69)
    if(crown&&u>.14&&u<.86)color.lerp(band,shaft*.58)
   }
   return [point,color]
  })
  const strokes=[]
  for(let j=0;j<=12;j++)for(let i=0;i<=18;i++)strokes.push(i/18,cos(j*tau/12),part)
  feather.setAttribute('vane',new T.Float32BufferAttribute(strokes,3))
  return feather
 }
 function bundle(parts){
  const root=new T.Group()
  for(const g of parts)root.add(new T.Mesh(g,satin))
  const geo=bakeParts(root)
  geo.computeVertexNormals()
  return geo
 }
 const crowns=[],cheeks=[],streamers=[]
 function crest(...args){crowns.push(quill(...args,'crown'))}
 crest([[.18,.156,0],[.048,.263,0],[-.213,.321,0],[-.396,.312,0],[-.542,.343,0]],.072,[0,1,0],'#b92a2b','#ff7633')
 for(let s of [-1,1]){
  crest([[.111,.194,s*.017],[-.018,.237,s*.091],[-.19,.264,.125*s],[-.38,.215,.158*s]],.056,[0,1,s*.97],'#ab1830','#ff7245')
  crest([[.02,.143,.158*s],[-.144,.179,.192*s],[-.315,.162,.197*s],[-.477,.111,.22*s]],.034,[0,1,0],'#1c3b5b','#40b1b0')
 }
 for(const s of [-1,1]){
  for(let j=0;j<3;j++){
   const l=.324-j*.045,h=.047-.054*j,z=rz*(.874-.029*j)
   cheeks.push(quill([[.079,h,z*s],[-.083,h-.013,z*1.06*s],[-l*.63,h+.012-.028*j,(z+.066)*s],[-l,h+.095-j*.073,(z+.102)*s]],
    .049,[.05,1,.16*s],j===0?opt.cap:palette[1],j===0?palette[3]:j===1?opt.tip:palette[2],'coat'))
  }
 }
 for(let j=-3;j<=3;j++){
  const f=j/3,k=abs(f),l=1.194*(1-.43*k+(abs(j)===1?.168:0))
  const lift=.098+.124*k
  const fans=[quill([[0,0,.039*f],[-l*.31,-.078,.147*f],[-l*.72,-.092+.037*k,.241*f],[-l,lift-.197,.313*f]],
   .103,[.1,.63*f+.074,1],palette[0],k<.1?palette[3]:palette[2],'train',j)]
  if(abs(j)===1)fans.push(quill([[-.04,0,.04*f],[-l*.42,.007,.24*f],[-l*.91,lift-.171,.49*f],[-l*1.18,lift+.127,.74*f]],
   .053,[0,j*.83,1],'#d94238','#ffbe49','train'))
  streamers.push(bundle(fans))
 }
 function wing(s){
  const a=wide*.43,rest=[],spread=[]
  for(let row=0;row<4;row++){
   const n=[10,9,8,5][row],w=[.054,.055,.061,.071][row]
   for(let j=0;j<n;j++){
    const t=j/(n-1),end=(.773-.42*t*t-.153*row+.069*t*row)
    const x0=.009+.022*row,y0=.061+.01*row-.143*t
    const y=.052-.265*t+.056*row+.037*t*t
    const z=.048+a*.446*sin(t*2.74)+row*.034
    const x1=-end,z1=.006+row*.033+.013*sin(PI*t)
    const p1=palette[[0,1,1,2][row]],p2=row===3?palette[3]:row===2?palette[2]:palette[1]
    rest.push(quill([[x0,y0,-.018*s],[x0-.126,y0+.016,s*z*.866],[-end*.65,y,s*(z*.84+z1*.16)],[x1,y+.06*(1-t)-.008*row,z1*s]],
      w,[.025,1,0],p1,p2,row<2?'wing':'coat',j))
   }
  }
  // Small mantle feather tips soften the shoulder joint.
  for(let j=0;j<4;j++){
   const t=j/3
   rest.push(quill([[.01,.091,-.025*s],[.049,.09-.063*t,.104*s],[-.035,.123-.149*t,.175*s],[-.207+.036*t,.135-.21*t,.182*s]],
    .062,[0,1,-.2*s],palette[1],palette[3],'coat'))
  }
  const span=1.37
  for(let row=0;row<3;row++){
   const n=14-row*2
   for(let i=0;i<n;i++){
    const t=i/(n-1),x=.035-.197*t-.047*t*row,y=.024*row-.041*t
    const d=span*(1-.205*row)*(.97-.65*t*t),tip=x+.102-.718*t+.094*row*t
    spread.push(quill([[.045-.152*t,y,0],[x+.026-.103*t,.067+y,s*d*.275],[x-.275*t,.107+y,s*d*.631],[tip,y-.086+.082*t,s*d]],
     (.103-row*.008)*(1+.43*t),[1,.074,.06*s],palette[row],palette[row+1],row===2?'coat':'wing',i))
    }
  }
  const g=bundle(spread),folded=bundle(rest)
  // Flex grows beyond the wrist. The wing keeps its volume while lifting.
  const wrist=g.clone(),p=wrist.attributes.position
  for(let i=0;i<p.count;i++){
   const reach=max(0,abs(p.getZ(i))-.47)
   p.setY(i,p.getY(i)+reach*reach*.32)
   p.setX(i,p.getX(i)-reach*reach*.19)
  }
  wrist.computeVertexNormals()
  for(const name of ['position','normal','color']){
   g.morphAttributes[name]=[folded.attributes[name],wrist.attributes[name]]
  }
  return g
 }
 return {skin,face,eyes,iris,eyelid,breast,satin,quills,upper:bill(1),lower:bill(-1),upperTip,lowerTip,
  cheek:bundle(cheeks),crowns,streamers,wings:[wing(-1),wing(1)]}
}
const xuanling=sculptXuanling()
