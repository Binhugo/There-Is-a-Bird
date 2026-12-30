// 应龙翼考 · Same shoulder rig, four separate wing constructions.
// Local path coordinates run from root to tip as [aft, span, height].
const makeYingWings=(()=>{
 const T=THREE, {sin,cos,abs,max,min,PI,floor,pow}=Math
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),P=([d,z,h=0])=>V(-d,h,z)
 const sat=x=>max(0,min(1,x)),smooth=x=>sat(x)**2*(3-2*sat(x))
 const mix=(a,b,u)=>a+(b-a)*u
 const names=['azure','scroll','vermilion','rim','flight','redwing','scale','silk','silkRed','cloud','veil','rib','primary','delicate','gold','umber']
 // One enamel atlas for both wings, the gallery and all film actors. Build on demand.
 function paint(){
  const ink='#0b263e',blue='#174f68',voidBlue='#0c3353',sea='#066674',jade='#229786'
  const light='#72d6bb',mist='#c3ecce',snow='#fff3ca',copper='#a94525',red='#c93622',ruby='#661836'
  const sun='#ffbe53',gold='#f3ad4d',pale='#ffecad'
  const tex=document.createElement('canvas'),W=1024,H=224
  tex.width=W*.75;tex.height=H*.75*names.length
  const c=tex.getContext('2d');c.scale(.75,.75)
  function grad(horizontal,palette){
   const g=c.createLinearGradient(0,0,horizontal?W:0,horizontal?0:H)
   palette.forEach((tone,i)=>g.addColorStop(i/(palette.length-1),tone));return g
  }
  function stroke(d,clr,size){
   c.strokeStyle=clr;c.lineWidth=size;c.lineCap='round';c.lineJoin='round';c.stroke(new Path2D(d))
  }
  function curve(d,clr){c.fillStyle=clr;c.fill(new Path2D(d))}
  function cloud(x,y,k,flip=1,bright=pale){
   c.save();c.translate(x,y);c.scale(k,k*flip)
   const line='M-233 42 C-153 60 -141 0 -93 -5 C-47 -11 -20 44 22 29 C76 11 63 -50 24 -51 C-20 -52 -21 -6 4 -5 Q30 -6 22 -22'
   stroke(line,ink,13);stroke(line,bright,6.8)
   stroke('M-69 -2 C-64 -61 -22 -83 22 -74 C88 -60 77 -19 113 -7 Q130 -1 194 -11',bright,5.7)
   stroke('M-12 26 C59 71 87 14 108 10 Q165 6 222 -29',bright,4.2)
   curve('M-230 43 Q-165 75 -113 33 Q-77 12 -29 36 C-110 -27 -128 74 -230 43',bright)
   c.restore()
  }
  function seal(x,y,w,h){
   c.save();c.translate(x,y);c.scale(w,h)
   for(const [s,fill] of [[1,ink],[.9,sun],[.677,sea],[.395,light]]){
    c.save();c.scale(s,s);curve('M-1 0 Q-.19 -.51 0 -1 Q.36 -.25 1 0 Q.27 .23 0 1 Q-.23 .31 -1 0',fill);c.restore()
   }
   c.restore()
  }
  names.forEach((kind,n)=>{
   c.save();c.translate(0,n*H);c.beginPath();c.rect(0,0,W,H);c.clip()
   const base={
    azure:[ink,blue,sea,jade,light],scroll:[ink,voidBlue,sea,jade,ink],vermilion:[ruby,copper,red,'#f66731',sun],
    rim:[ink,blue,sea,blue,jade],flight:[ink,voidBlue,blue,sea,'#49a89a'],redwing:[ruby,red,'#f75631',red,'#ffb349'],
    scale:[blue,sea,jade,light],silk:[ink,blue,jade,sea,light,blue,jade,mist],silkRed:[ink,ruby,red,'#e85121',gold],
    cloud:[blue,sea,jade,blue,voidBlue],veil:[ink,'#123d5e',sea,'#147d83',blue],rib:[ink,blue,blue,jade,sea],
    primary:[ink,blue,jade,light,sea,mist],delicate:[blue,jade,light,mist,snow],gold:[copper,gold,pale,sun,pale],umber:[ink,ruby,'#9e2831',red,copper]
   }
   c.fillStyle=grad(true,base[kind]);c.fillRect(0,0,W,H)
   const axial=grad(false,['#05112e80','#071e3a18','#ffffff19','#0c21421f','#030d2866'])
   c.fillStyle=axial;c.fillRect(0,0,W,H)
   if(['azure','redwing','flight','delicate','scale','primary','vermilion'].includes(kind)){
    for(let x=40;x<1050;x+=8){
     stroke('M'+x+' 112 q58 -19 109 -117 M'+x+' 112 q68 17 125 119','#fbffc52f',1.5)
    }
    curve('M26 112 Q330 86 992 111 Q606 114 12 121','#08233794')
    curve('M47 110 Q242 99 984 111 Q472 107 33 117',kind==='redwing'?pale:'#e0eedcd4')
    if(kind==='flight'||kind==='primary'||kind==='redwing'){
     const chalk='M745 -5 Q946 106 745 228 L1026 228 L1026 -5Z'
     curve(chalk,kind==='redwing'?gold:ink)
     stroke('M711 -5 Q925 106 711 228',gold,6)
     curve('M794 -5 Q990 109 794 228 L1026 228 L1026 -5Z',kind==='primary'?pale:kind==='redwing'?'#f88629':gold)
     curve('M891 -5 Q1009 109 891 228 L1026 228 L1026 -5Z',kind==='primary'?sea:pale)
    }
    if(kind==='scale'||kind==='vermilion')stroke('M748 0 Q1094 113 748 224',pale,10)
   }
   if(['scroll','cloud','silk','silkRed','rim','rib'].includes(kind)){
    const edge=kind==='rim'?16:kind==='silk'?10:8
    for(const y of [edge,H-edge]){
     stroke('M-3 '+y+' H1026',sun,edge*1.35)
     stroke('M-3 '+(y<H/2?edge*2.5:H-2.5*edge)+' H1026',pale,2)
    }
    if(kind==='scroll'||kind==='cloud'){
     cloud(302,119,1.03,1);cloud(727,101,1,-1)
     seal(497,103,43,39)
    }else if(kind==='silk'){
     stroke('M0 151 C161 -19 325 234 560 93 S879 231 1050 69','#c1ffecac',5.5)
     stroke('M0 162 C161 -8 325 245 560 104 S879 242 1050 80',pale,2.8)
     cloud(271,129,.659,1);cloud(766,92,.74,-1)
    }else if(kind==='silkRed'){
     curve('M0 93 C173 38 449 198 1024 56 Q594 192 0 132',sun)
    }else{
     stroke('M0 107 Q482 86 1018 114',pale,9);stroke('M0 122 Q350 112 1024 115',gold,7)
    }
   }
   if(kind==='veil'){
    for(let i=0;i<5;i++){
     cloud(78+197*i,116, .383,i%2?1:-1,'#b8edc3')
     stroke('M'+(18+197*i)+' 62 q85 -42 174 1','#fef1a46e',3)
    }
    for(const y of [18,206])stroke('M0 '+y+' H1024',gold,6)
   }
   if(kind==='umber'){
    stroke('M0 157 Q433 68 1024 117',gold,11)
    stroke('M0 141 Q433 53 1024 101',pale,4)
   }
   c.restore()
  })
  const atlas=new T.CanvasTexture(tex);atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=8
  return new T.MeshStandardMaterial({map:atlas,vertexColors:true,roughness:.571,metalness:.069,side:T.DoubleSide})
 }
 function sculpt(style){
  const A=style===0,B=style===1,C=style===2,D=style===3
  const silk=[]
  const pos=[],uv=[],colors=[],bones=[],weights=[],ix=[]
  function key(p){
   const d=-p.x,z=p.z
   return A?.313*z+.831*d:B?.893*z+.15*d:C?.861*d+.291*z:.703*z+.364*d
  }
  const ext=[3.58,3.22,5.38,3.15][style],N=C?11:6
  function add(p,u,v,row,brightness=1,ribbon=null){
   // Round the inner web over the shoulder before binding. Without this
  // hollow the longest remiges scrape the spine during the return stroke.
  if(B||D)p.z+=(B?.336:.293)*smooth(-p.x/.67)*smooth(1-p.z/1.51)
  if(p.x>0)p.x*=.243+.757*smooth((p.z-.38)/.96)
  pos.push(p.x,p.y,p.z)
   const yy=(row+.02+.96*sat(v))/names.length
   uv.push(.002+.996*sat(u),1-yy)
   colors.push(brightness,brightness,brightness)
   // Keep both edges of a ribbon on the same bone pair, even across a twist.
   const end=ribbon?ribbon.points.length-1:N-1,offset=ribbon?ribbon.offset:0
   const a=ribbon?u*end:end*sat((key(p)-.094)/ext),j=floor(a),ratio=ribbon?a-j:smooth(a-j)
   bones.push(j+offset,min(end,j+1)+offset,0,0);weights.push(1-ratio,ratio,0,0)
  }
  function sample(a,t){
   const i=min(a.length-2,floor((a.length-1)*t)),q=t*(a.length-1)-i
   const b=a[i],c=a[i+1],l=a[max(0,i-1)],r=a[min(a.length-1,i+2)]
   return b+.5*q*(c-l+q*(2*l-5*b+4*c-r+q*(3*(b-c)+r-l)))
  }
  // Solid, cambered feather or silk blade. Both faces get their own continuous patterned UVs.
  function sweep(points,width,paint,depth=.3,twist=[0,0],opt={}){
   const spline=new T.CatmullRomCurve3(points.map(P))
   const n=opt.steps||max(25,points.length*6),m=opt.ring||16,start=pos.length/3
   const base=names.indexOf(paint)
   const R=V(),U=V(),S=V(),Z=V()
   for(let j=0;j<=n;j++){
    const u=j/n,o=spline.getPoint(u),t=spline.getTangent(u)
    R.set(t.z,0,-t.x).normalize()
    if(opt.frame)R.copy(opt.frame).addScaledVector(t,-opt.frame.dot(t)).normalize()
    U.crossVectors(t,R).normalize()
    const angle=sample(twist,u),cc=cos(angle),ss=sin(angle)
    S.copy(R).multiplyScalar(cc).addScaledVector(U,ss)
    Z.copy(U).multiplyScalar(cc).addScaledVector(R,-ss)
    const w=max(.00048,sample(width,u))
    for(let i=0;i<m;i++){
     const a=i*2*PI/m,x=cos(a),y=sin(a),edge=abs(x)
     const off=w*(1-(opt.bias||0)*x)
     const k=opt.plain?1:.825+.304*(1-edge)**3
     const shade=opt.plain?1:.722+.286*abs(y)+.076*(1-edge)**5
     const point=o.clone().addScaledVector(S,x*off)
       .addScaledVector(Z,off*(depth*k*y+(opt.rise??.093)*(1-x*x)))
     add(point,u,(x+1)*.5,base,shade*(opt.gain||1),opt.ribbon)
     if(j<n){
      const b=start+j*m+i,c=start+j*m+(i+1)%m
      ix.push(b,c,b+m,c,c+m,b+m)
     }
    }
   }
  }
  const pinion=(path,r,paint,twist=0,depth=.235)=>sweep(path,[.042,r*.71,r,.977*r,.814*r,.466*r,.001],paint,depth,[0,twist*.617,twist],{bias:.081})
  const reed=(path,r,paint='gold')=>sweep(path,[r*.613,r,.873*r,.598*r,.03*r],paint,.94,[0,0],{plain:true,rise:0,ring:12})
  const lerp=(p,q,t)=>p.map((a,j)=>mix(a,q[j],t))

  if(A){
   // Western Han: an upswept shoulder ornament turning back into a cloud hook.
   const ends=[[3.89,1.49,1.31],[3.7,1.41,.886],[3.41,1.32,.556],[3.06,1.10,.231],[2.57,.753,.013],[1.93,.47,-.083]]
   ends.forEach(([d,z,h],i)=>{
    const q=i/5
    const a=[[.01,.02,.05],[.54,.52-.228*q,.34-.4*q],[d*.517,z*.773,.658-.645*q],[d*.815,z*.909,h*.739+.009],[d,z,h]]
    sweep(a,[.02,.193,.269,.236,.143,.001],['rim','flight','azure','vermilion','flight','rim'][i],.282,[.32,.6,.775,.96],{bias:-.16})
   })
   const main=[[-.19,.009,.091],[.077,.425,.337],[.748,.802,.816],[1.633,1.17,1.003],[2.619,1.365,.997],[3.303,1.533,1.204],[3.957,1.59,1.66]]
   sweep(main,[.072,.239,.327,.334,.272,.148,.001],'scroll',.298,[.36,.5,.87,.99,1.13,1.19],{rise:.19,steps:61,ring:20})
   reed([[-.18,.033,.1],[.04,.364,.501],[.67,.883,1.075],[1.493,1.308,1.261],[2.592,1.477,1.212],[3.392,1.603,1.386],[3.957,1.59,1.66]],.046)
   sweep([[-.2,.078,.082],[.074,.607,.198],[.733,.875,.361],[1.301,1.124,.52],[2.115,1.319,.537],[2.645,1.41,.667]],[.075,.218,.283,.222,.133,.006],'rim',.402,[0,.492,.833,1.068])
   // Large pierced C scroll, facing the viewer on the shoulder.
   const hook=[[.23,.424,.339],[.605,.882,.918],[1.31,1.18,1.594],[1.893,1.348,1.703],[2.264,1.443,1.47],[2.097,1.461,1.282],[1.84,1.384,1.358],[1.89,1.343,1.474]]
   sweep(hook,[.05,.123,.129,.122,.098,.078,.052,.002],'rim',.45,[.811,1.168,1.24,1.26,1.31],{frame:V(0,0,1),ring:20,steps:60})
   pinion([[-.092,.049,.008],[.341,.771,.215],[1.113,1.124,.178],[1.748,1.239,.314]],.178,'vermilion',.903)
   pinion([[-.084,.184,.061],[.347,.798,.351],[.859,1.064,.493],[1.325,1.221,.76]],.146,'scale',.711)
  }
  if(B){
   // Southern Dynasties: layered, individually curved bird remiges.
   const tips=[[-.176,3.433,.83],[.33,3.62,.701],[.894,3.609,.539],[1.481,3.435,.368],[1.984,3.126,.222],[2.287,2.699,.104],[2.426,2.239,.031],[2.463,1.797,-.027],[2.334,1.407,-.079],[2.14,1.076,-.114],[1.863,.78,-.14],[1.506,.537,-.152]]
   let quills=[]
   tips.forEach((end,i)=>{
    const q=i/(tips.length-1)
    const a=[-.082+.487*q,1.244-1.138*q,.273-.268*q]
    const b=lerp(a,end,.39),d=lerp(a,end,.762)
    b[0]-=.222*(1-q);b[1]+=.134*q;b[2]+=.011+.217*q
    d[0]-=.177*(1-q);d[1]+=.128*q;d[2]-=.06
    quills.push([a,b,d,end])
    pinion([[0,.039,.013],a,b,d,end],.318-.073*q,i<7?'flight':'primary',.314-.562*q,.176)
   })
   for(let it=0;it<2;it++)for(let i=10;i>=0;i--){
    const [a,b,d,e]=quills[i],q=i/11
    const start=lerp([-.047,.029,.077],a,.605),part=lerp(a,b,it?.51:.92),end=it?lerp(b,d,.163+.29*q):lerp(d,e,.051+.143*q)
    start[2]+=.125+.106*it;part[2]+=.119+.127*it;end[2]+=.048+.104*it
    part[0]-=.039
    pinion([[0,.003,.042],start,part,end],.254-.048*q-it*.038,it?i<7?'scale':'azure':i<8?'redwing':'vermilion',.227-.462*q,.241)
   }
   // Shorter underwing coverts follow the inside surface on the upstroke.
   for(let i=0;i<11;i++){
    const [a,b,d,e]=quills[i],q=i/11
    const start=lerp([-.073,.034,-.026],a,.72),part=lerp(a,b,.767),end=lerp(b,d,.77)
    start[2]-=.078;part[2]-=.133;end[2]-=.082
    pinion([[0,.03,0],start,part,end],.268-.073*q,i<8?'vermilion':'redwing',.162-.3*q,.191)
    const base=lerp(a,b,.153),high=lerp(b,d,.036)
    base[2]-=.18;high[2]-=.149
    pinion([[.01,.03,.006],[start[0],start[1],start[2]-.098],base,high],.207-.036*q,'azure',.17-.287*q,.24)
   }
   sweep([[-.022,.027,.081],[-.239,.54,.306],[-.454,1.232,.499],[-.443,1.87,.544],[-.296,2.431,.561],[-.193,2.941,.699]],[.116,.246,.254,.191,.15,.001],'rim',.527,[.02,.166,.321,.332])
   for(let i=0;i<6;i++){
    const q=i/5
    pinion([[-.052,.059,.117],[-.095+.326*q,.684-.421*q,.45-.168*q],[.153+.608*q,1.236-.783*q,.62-.342*q],[.239+.837*q,1.911-1.445*q,.662-.377*q]],.201,'azure',.2-.573*q,.32)
   }
   pinion([[-.099,.054,.111],[-.186,.706,.515],[-.049,1.111,.723],[.139,1.575,.76]],.235,'scroll',.3,.283)
  }
  if(C){
   // Independent bones along the actual rest curves leave each strip free to drift.
   // The shorter gold trim and shoulder scales share the first chain.
   function ribbon(path){
    const entry={offset:silk.reduce((n,p)=>n+p.points.length,0),points:path.map(P)}
    // A gust reaches equal distances at the same time on all three strips.
    entry.distance=[0]
    for(let i=1;i<entry.points.length;i++)
     entry.distance.push(entry.distance[i-1]+entry.points[i-1].distanceTo(entry.points[i]))
    silk.push(entry);return entry
   }
   const main=[[-.15,.051,.029],[-.103,.533,.316],[.32,1.046,.789],[1.013,1.455,1.062],[1.84,1.739,1.017],[2.579,1.984,.598],[3.271,2.04,.381],[3.976,2.164,.501],[4.731,2.446,1.072],[5.404,2.637,1.132],[5.804,2.683,.817]]
   sweep(main,[.11,.299,.423,.417,.367,.354,.326,.309,.263,.174,.005],'silk',.116,[.17,.345,.677,1.152,1.922,2.46,2.86,3.44,4.1,4.33,4.19],{steps:96,ring:28,rise:.085,ribbon:ribbon(main)})
   const band=[[-.103,.078,.021],[.055,.548,.185],[.601,1.1,.377],[1.122,1.164,.413],[1.874,1.257,.117],[2.48,1.464,-.013],[3.081,1.543,.193],[3.75,1.653,.846],[4.213,1.986,1.385],[4.785,2.387,1.532],[5.094,2.519,1.356]]
   sweep(band,[.078,.171,.203,.241,.224,.189,.163,.154,.122,.066,.002],'silkRed',.124,[.03,.643,1.282,1.763,2.249,2.882,3.281,3.826,4.266,4.261,3.798],{steps:90,ring:22,ribbon:ribbon(band)})
   const little=[[.032,.032,.054],[.482,.613,.148],[1.042,.72,.103],[1.765,.749,-.177],[2.401,.866,-.31],[3.174,1.111,-.134],[3.925,1.561,.502],[4.52,1.683,.615]]
   sweep(little,[.026,.197,.211,.163,.122,.13,.086,.001],'rim',.129,[.213,.917,1.1,.543,.218,-.357,-.995,-1.51],{steps:66,ribbon:ribbon(little)})
   reed([[-.124,.117,.086],[-.23,.696,.588],[.143,1.298,1.061],[.981,1.712,1.536],[1.849,1.671,1.463],[2.549,1.797,.986],[3.035,1.941,.796],[3.655,2.213,1.141]],.037)
   pinion([[-.199,.056,.027],[-.102,.704,.332],[.329,1.296,.668],[1.225,1.696,.969],[1.723,1.864,1.223]],.26,'cloud',.946,.413)
   pinion([[-.114,.063,.031],[.27,.872,.274],[.789,1.339,.43],[1.56,1.528,.399],[2.061,1.711,.501]],.226,'flight',.938,.299)
   pinion([[.002,.115,.04],[.427,.805,.183],[.944,1.132,.101],[1.589,1.324,-.103]],.141,'scale',.797)
  }

  if(D){
   // Ming-style membranes. Fingers, scallops and the gold hem share one surface.
   const hub=[.071,.432,.187]
   const tips=[[-.063,3.178,.713],[1.333,3.32,.269],[2.381,2.743,.055],[2.944,1.763,.076],[2.863,.781,.14],[1.464,.098,.061]]
   const elbows=[[-.423,1.866,.954],[.181,2.122,.772],[.802,1.986,.672],[1.451,1.536,.547],[1.694,.837,.419],[.818,.211,.207]]
   const ray=(i,r)=>lerp(lerp(hub,elbows[i],r),lerp(elbows[i],tips[i],r),r)
   const arc=(i,u,t)=>{
    const w=pow(max(0,sin(PI*u)),.81)
    const r=t*(1-[.173,.187,.182,.187,.214][i]*w)
    const q=lerp(ray(i,r),ray(i+1,r),u)
    q[2]-=.112*w*sin(r*PI)
    return q
   }
   const K=28,J=33
   for(let i=0;i<5;i++){
    const start=pos.length/3
    for(let j=0;j<=J;j++)for(let k=0;k<=K;k++){
     const u=k/K,r=max(.002,j/J)
     add(P(arc(i,u,r)),(i+u)/5,r,names.indexOf('veil'),.672+.333*sin(u*PI)+.08*r)
     if(j<J&&k<K){
      const a=start+(K+1)*j+k
      ix.push(a,a+K+1,a+1,a+1,a+K+1,a+K+2)
     }
    }
    const hem=Array.from({length:19},(_,j)=>arc(i,j/18,1))
    sweep(hem,[.018,.02,.018],'gold',.93,[0,0],{plain:true,ring:8,steps:40})
   }
   for(let i=0;i<6;i++){
    const path=Array.from({length:9},(_,j)=>ray(i,j/8))
    let b=lerp(path[7],path[8],1.748)
    b[2]+=.077;path.push(b)
    sweep(path,i===0?[.084,.162,.143,.086,.044,.001]:[.062,.08,.066,.062,.042,.001],'rib',.83,[.02,.116])
    reed(path.map(([d,s,h],i)=>[d,s,h+.07*(1-i/9)**.42]),.017)
   }
   const hook=[[-.065,.088,.035],[-.294,.761,.475],[-.564,1.534,.817],[-.495,2.162,.89],[-.221,2.557,.912],[-.034,2.398,.892],[-.105,2.217,.917]]
   sweep(hook,[.143,.217,.214,.18,.122,.075,.004],'umber',.595,[.02,.125,.15,.23])
   reed([[-.095,.068,.092],[-.42,.559,.461],[-.719,1.475,.865],[-.614,2.182,.911],[-.217,2.613,.939],[-.011,2.432,.925],[-.106,2.217,.917]],.043)
   sweep([[-.059,.035,.076],[-.222,.771,.563],[-.228,1.252,.759],[-.267,1.977,.891],[-.046,2.804,.862]],[.16,.282,.254,.173,.001],'scroll',.414,[.03,.169,.18])
   pinion([[-.072,.006,.071],[.039,.528,.39],[.216,.949,.542],[.35,1.563,.655]],.217,'rim',.126,.373)
   pinion([[.006,.048,.069],[.245,.37,.329],[.627,.74,.529],[1.19,.97,.514]],.18,'vermilion',-.116,.39)
   pinion([[.042,.02,.028],[.346,.275,.254],[.752,.418,.303],[1.293,.512,.353]],.163,'scale',-.26,.31)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(bones,4))
  g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
  g.setIndex(ix);g.computeVertexNormals()
  return {g,silk,N}
 }
 const shapes=new Map()
 let fabric
 return function makeYingWings(style,holder,joints){
  if(!Number.isInteger(style)||style<0||style>3)style=3
  const A=style===0,B=style===1,C=style===2,D=style===3
  if(!fabric)fabric=paint()
  if(!shapes.has(style))shapes.set(style,{...sculpt(style),users:0})
  const shape=shapes.get(style),{g,silk,N}=shape
  shape.users++
  const pEnd=P([[3.785,1.44,.722],[.41,3.419,.48],[5.446,2.437,.792],[1.501,3.351,.343]][style])
  const pair=[1,-1].map(s=>{
   const pivot=new T.Group(),wing=new T.SkinnedMesh(g,fabric),chain=[]
   wing.name='YingWing-'+('ABCD'[style])+(s>0?'-left':'-right')
   const ribbons=silk.map(({offset,points,distance})=>{
    for(let i=0;i<points.length;i++){
     const bone=new T.Bone()
     if(i)bone.position.subVectors(points[i],points[i-1])
     const parent=i?chain[offset+i-1]:wing
     parent.add(bone);chain.push(bone)
    }
    return {offset,distance,count:points.length,angle:new Float32Array(points.length*6)}
   })
   if(!C)for(let i=0;i<N;i++){
    const bone=new T.Bone()
    if(i)bone.position.copy(pEnd).multiplyScalar(1/(N-1))
    const parent=i?chain[i-1]:wing
    parent.add(bone);chain.push(bone)
   }
   wing.castShadow=wing.receiveShadow=true
   wing.bind(new T.Skeleton(chain));wing.frustumCulled=false
   pivot.position.set(0,.089,s*.228);pivot.scale.z=s
   pivot.add(wing);holder.add(pivot)
   return {s,pivot,chain,wing,ribbons,clearance:0}
  })
  // A wavetrain carried from shoulder to tip. Integrate critically damped angular
  // springs, never position springs: link lengths stay fixed when wind changes.
  const relative=new T.Matrix4(),point=V()
  const previous=new T.Quaternion(),desired=new T.Quaternion(),euler=new T.Euler()
  const start=A?14:D?16:15,amplitude=[.203,.742,0,.659][style],flare=[.163,.668,0,.652][style]
  let last=NaN
  // Feilian is tethered silk. Crosswind bends both sides in the same world
  // direction. Only the loose length responds; there is no power stroke.
  function streamSilk(side,dt,t,call){
   const {s,chain,ribbons}=side
   for(let i=0;i<ribbons.length;i++){
    const {offset,count,angle,distance}=ribbons[i]
    previous.identity()
    for(let j=0;j<count;j++){
     const d=distance[j],u=d/distance[count-1]
     const free=smooth((u-.11)/.79),tip=smooth((u-.47)/.53)
     const wind=t-d*.364+s*.197+i*.13*free
     const swell=1.86*wind+.46*sin(.812*wind+.39*s)
     const gust=3.56*wind+.73*sin(1.17*wind)+.9*i*tip
     const ripple=5.29*wind+.92*i+1.13*s
     const pressure=(.94+.18*sin(.91*wind+.53*s)+.21*call)*(1+.091*i)
     const cross=sin(1.39*wind+.47*sin(.82*wind))+.35*sin(gust+.86)
     const twist=free*(.241*sin(gust-.63)+.131*s*cross)+.16*tip*sin(ripple)
     const spread=.084+free*(.06+s*.154*cross+.046*cos(swell+.31*i))
     const bend=-.018+free*(.048-.066*call-pressure*(.287*sin(swell)+
       .126*sin(gust+.67*s)))-tip*.103*sin(ripple)
     const w=19-10*free-i*.51,decay=Math.exp(-w*dt)
     for(let a=0;a<3;a++){
      const n=6*j+a*2,target=a===0?twist:a===1?spread:bend
      if(dt<0){angle[n]=target;angle[n+1]=0;continue}
      const delta=angle[n]-target,v=angle[n+1],c=(v+w*delta)*dt
      angle[n]=target+(delta+c)*decay
      angle[n+1]=(v-w*c)*decay
     }
     desired.setFromEuler(euler.set(angle[j*6],angle[j*6+2],angle[j*6+4],'YXZ'))
     chain[offset+j].quaternion.multiplyQuaternions(previous.invert(),desired)
     previous.copy(desired)
    }
   }
  }
  // Estimate the inside of a turn from the actual spine. Rotate the inner
  // wing out past the turn; damp release only, so a sudden bank stays clear.
  function separate(dt,upstroke){
   if(!joints)return
   const right=pair[0]
   let r=0,l=0
   holder.updateWorldMatrix(true,false)
   relative.copy(holder.matrixWorld).invert().multiply(joints[0].parent.matrixWorld)
   const limit=A?3.81:B?2.45:C?5.63:2.97
   for(let i=start+4;i<joints.length&&i<start+limit*10;i+=2){
    point.copy(joints[i].position).applyMatrix4(relative)
    const d=-point.x
    if(d<.46||d>limit+.41)continue
    const taper=smooth((limit+.41-d)/.68)*smooth((d-.46)/.52)
    const inside=(A?.193:B?.18:C?.189:.118)*d-.174
    r=max(r,taper*(point.z-inside)/d)
    l=max(l,taper*(-point.z-inside)/d)
   }
   const ease=dt<0?0:Math.exp(-7*dt)
   for(const side of pair){
    const arc=Math.min(C?.82:.748,Math.atan(side===right?r:l)+(D?.082:B?.032:0)*upstroke)
    side.clearance=arc+max(0,side.clearance-arc)*ease
    side.pivot.position.z=side.s*((B?.267:.241)+(C?.184:.153)*side.clearance)
   }
  }
  function flap(t,k,glide,bank,call){
   const dt=t>=last&&t-last<.24?t-last:-1
   last=t
   if(C){
    separate(dt,0)
    for(const side of pair){
     // The socket follows the spine. Open it sideways only for turn clearance.
     side.pivot.rotation.set(-side.s*.059,side.s*side.clearance,0,'YXZ')
     streamSilk(side,dt,t,call)
    }
    return
   }
   separate(dt,sat(.48+.31*sin(k)+.34*cos(k)))
   const up=sin(k),follow=cos(k),drive=(1-.963*glide)*(1-.801*call)
   for(const side of pair){
    const {s,pivot,chain}=side
    // Long flight feathers lead the recovery, clearing the water at low altitude.
    const recover=(B?.168:D?.068:0)*drive*smooth(.5-.5*sin(k-.38))
    const pitch=(A?.023:.123)+amplitude*drive*up+.038*glide+flare*call+.019*sin(t*1.77)+s*bank*.31+recover
    pivot.rotation.set(-s*pitch,s*side.clearance,0,'YXZ')
    if(A){
     chain[0].rotation.set(-.022,.053+.058*drive*up+.158*call,-.011-.094*drive*up-.081*call)
     for(let j=1;j<N;j++){
      const u=j/(N-1),q=k-u*2.5
      chain[j].rotation.set( .031*cos(q),(.012+.037*sin(q))*(1-.63*glide),-.049*sin(q-.85)*(.84-.3*glide)-.019*drive*up*(1-u))
     }
    }else{
     const f=D?.778:1
     chain[0].rotation.set(-.021,-.037*(1+follow)*drive,.014-.048*drive*follow)
     chain[1].rotation.set(-.051+.137*follow*drive,-.032*(1+follow)*drive,0)
     chain[2].rotation.set(.071+f*drive*(.269*follow-.158*up)-.116*call,-.035*drive*(1+follow),-.034*drive*follow)
     chain[3].rotation.set(.084+f*.162*drive*cos(k-.54)-.074*call,-.026*drive*(1+follow),.019*sin(k-.83))
     chain[4].rotation.set(-.041+.097*drive*cos(k-1.21)-.019*glide+.049*sin(t*2.23),-.016,.021*sin(k-1))
    }
   }
  }
  flap.dispose=()=>{
   if(!pair.length)return
   for(const {pivot,wing} of pair){
    pivot.removeFromParent()
    wing.skeleton.dispose()
   }
   pair.length=0
   if(--shape.users===0){
    g.dispose()
    shapes.delete(style)
    if(!shapes.size){
     fabric.map.dispose()
     fabric.dispose()
     fabric=null
    }
   }
  }
  return flap
 }
})()
