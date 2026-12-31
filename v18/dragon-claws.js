// 应龙四爪 · 擒珠 / 镇岳 / 云团 / 钩月. Each foot is a single skinned surface.
// The wrist, hooks, overlapping guards and joint rings move on the same bones,
// so the entire grasp can animate without rebuilding geometry each frame.
function makeYingClaws(joints,id=0,solo=false){
 const B=id===0,D=id===1,cloud=id===2,hook=id===3
 const ink='#0b1930',deep='#10324b',base='#10526b',jade='#128888',wave='#59c5b4',rim='#a2e6cc'
 const ochre='#99431e',gold='#ffb745',pale='#ffe599',ivory='#fff8d9'
 const SS=t=>clamp(t)**2*(3-2*clamp(t))
 const sphere=new T.SphereGeometry(1,16,10)
 const material=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.478,metalness:.113,
   vertexColors:true,map:B||D?yingEnamel():null})
 const mounts=[]
 for(const rear of [false,true])for(const side of [-1,1]){
  if(solo&&(rear||side<0))continue
  const slot=group(joints[rear?39:14],0,0,0)
  slot.name='YingClaw'
  slot.userData={rear,side}
  const arm=group(slot,0,0,0)
  if(!solo){
   slot.rotation.y=-PI/2
   slot.scale.setScalar(.558)
   arm.position.set(0,B||D?-.054:-.046,side*(rear?.174:.212))
  }
  const scale=rear?((B||D)?.865:.885):1
  arm.scale.set(scale,scale,(B||D?side:1)*scale)
  const pose=makeFoot(arm,rear,side)
  mounts.push({slot,pose})
 }
 function pose(phase,beat,glide,call,display=solo){
  for(const paw of mounts)paw.pose(phase,beat,glide,call,display)
 }
 function dispose(){
  const released=new Set()
  function release(x){if(x&&!released.has(x)){released.add(x);x.dispose()}}
  for(const {slot} of mounts){
   slot.removeFromParent()
   slot.traverse(o=>{
    if(!o.isMesh)return
    release(o.skeleton)
    release(o.geometry)
    release(o.material.map)
    release(o.material)
   })
  }
  mounts.length=0
 }
 pose(0,0,0,0)
 return {pose,dispose,front:mounts.find(({slot})=>!slot.userData.rear&&slot.userData.side===1).slot}

 function yingEnamel(){
  const canvas=document.createElement('canvas');canvas.width=384;canvas.height=512
  const c=canvas.getContext('2d');c.scale(.5,.5);c.fillStyle='#fff';c.fillRect(0,0,768,1024)
  for(let i=12;i>=-2;i--)for(let j=-1;j<=9;j++){
   const x=(j+.5*(i%2))*96, y=i*84
   c.save();c.translate(x,y)
   const leaf=new Path2D('M-50 0 L-49 24 Q-48 65 0 91 Q48 65 49 24 L50 0 Z')
   const f=c.createLinearGradient(0,0,0,93)
   f.addColorStop(0,'#e0f2ef');f.addColorStop(.47,'#abc9ce');f.addColorStop(.99,'#f4fff4')
   c.fillStyle=f;c.fill(leaf)
   c.strokeStyle='#809aaa';c.lineWidth=3;c.stroke(leaf)
   c.strokeStyle='#fffcea';c.lineWidth=3.35
   c.stroke(new Path2D('M-43 34 Q-33 64 0 82 Q33 64 43 34'))
   c.restore()
  }
  // A white gutter serves untextured scales and nails.
  c.fillStyle="#fff";c.fillRect(0,0,768,64)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.wrapS=T.RepeatWrapping;map.anisotropy=4
  return map
 }

 function makeFoot(arm,rear,s){
  const nodes=[],parts=[],moves=[]
  function G(parent,x=0,y=0,z=0){
   const o=new T.Bone()
   o.position.set(x,y,z)
   o.userData.index=nodes.length
   nodes.push(o)
   if(parent)parent.add(o)
   return o
  }
  const shoulder=G(null)
  function part(parent,geometry,colour){
   const item={parent,geometry,tint:colour&&new T.Color(colour)}
   parts.push(item)
   return item
  }
  function oval(p,c,x,y,z,w,h,d){
   part(p,sphere.clone().scale(w,h,d).translate(x,y,z),c)
  }
  function band(p,h,w,d,t){
   part(p,new T.TorusGeometry(w,t,6,28).scale(1,d/w,1).rotateX(PI/2).translate(0,h,0),gold)
  }
  function bind(){
   const position=[],normal=[],color=[],uv=[],skin=[],index=[]
   const q=V()
   shoulder.updateMatrixWorld(true)
   for(const {geometry,parent,tint,rings} of parts){
    const src=geometry.attributes,start=position.length/3
    for(let i=0;i<src.position.count;i++){
     const bone=rings?rings[floor(i/(src.position.count/rings.length))]:parent
     q.fromBufferAttribute(src.position,i).applyMatrix4(parent.matrixWorld)
     position.push(q.x,q.y,q.z)
     q.fromBufferAttribute(src.normal,i).transformDirection(parent.matrixWorld)
     normal.push(q.x,q.y,q.z)
     if(tint)color.push(tint.r,tint.g,tint.b)
     else color.push(src.color.getX(i),src.color.getY(i),src.color.getZ(i))
     if(!tint&&src.uv)uv.push(src.uv.getX(i),.926*src.uv.getY(i))
     else uv.push(.5,.969)
     skin.push(bone.userData.index,0,0,0)
    }
    for(const i of geometry.index.array)index.push(i+start)
   }
   const geo=new T.BufferGeometry()
   geo.setIndex(index)
   for(const [attr,a,n] of [['position',position,3],['normal',normal,3],['color',color,3],['uv',uv,2]]){
    geo.setAttribute(attr,new T.Float32BufferAttribute(a,n))
   }
   const weights=new Float32Array(skin.length)
   for(let i=0;i<weights.length;i+=4)weights[i]=1
   geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(skin,4))
   geo.setAttribute('skinWeight',new T.BufferAttribute(weights,4))
   const foot=new T.SkinnedMesh(geo,material)
   foot.add(shoulder)
   foot.bind(new T.Skeleton(nodes))
   foot.frustumCulled=false
   foot.castShadow=foot.receiveShadow=true
   arm.add(foot)
   parts.length=0
  }
  function interp(profile,t){
   const x=clamp(t)*(profile.length-1),i=min(floor(x),profile.length-2),f=x-i
   const a=profile[max(0,i-1)],b=profile[i],c=profile[i+1],d=profile[min(profile.length-1,i+2)]
   return max(.00025,b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a))))
  }
  function pipe(parent,n,k,height,width,pal,armor=0){
   const geo=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array((n+1)*k*3),3),cols=[],ix=[]
   const lut=pal.map(c=>new T.Color(c)),offsets=[],pt=V()
   for(let i=0;i<=n;i++){
    const q=i/n
    // Round the shoulder cap only where it is exposed in the fitting mirror.
    const t=solo&&!parts.length&&q<.145?.145*Math.sqrt(1-(1-q/.145)**2):q
    const dy=interp(height,t),dz=interp(width,t)
    const f=q*(lut.length-1),idx=min(floor(f),lut.length-2)
    const tone=lut[idx].clone().lerp(lut[idx+1],f-idx)
    for(let j=0;j<k;j++){
     const a=tau*j/k,u=cos(a),v=sin(a),ii=i*k+j,jj=i*k+(j+1)%k
     const shoulder=max(0,u),ridge=armor*(.18*shoulder**9+.09*cos(4*a))
     offsets.push([dy*(u+ridge),dz*v])
     const c=tone.clone().multiplyScalar(.876+.132*u+.055*armor*cos(4*a))
     if(armor)c.lerp(new T.Color(pale),armor*.39*shoulder**29)
     cols.push(...c.toArray())
     if(i<n)ix.push(ii,jj,ii+k,ii+k,jj,jj+k)
    }
   }
   geo.setIndex(ix);geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));geo.setAttribute('position',pos)
   const obj=part(parent,geo)
   return {
    obj,
    ring(i,P,U,B){
     for(let j=0;j<k;j++){
      const idx=i*k+j,[h,w]=offsets[idx]
      pt.copy(P).addScaledVector(U,h).addScaledVector(B,w);pos.setXYZ(idx,pt.x,pt.y,pt.z)
     }
    },
    end(){pos.needsUpdate=true;geo.computeVertexNormals()}
   }
  }
  function sweep(parent,pts,h,w,palette,ridge=0){
   const curve=new T.CatmullRomCurve3(pts.map(p=>V(...p))),n=max(10,pts.length*3)
   const shape=pipe(parent,n,12,h,w,palette,ridge),B=V(0,0,1),U=V()
   for(let i=0;i<=n;i++){
    const q=i/n,tan=curve.getTangent(q)
    B.addScaledVector(tan,-B.dot(tan)).normalize();U.crossVectors(B,tan)
    shape.ring(i,curve.getPoint(q),U,B)
   }
   shape.end();return shape.obj
  }
  function plume(p,x,y,z,len,lift,wide,thick,flare,col){
   return sweep(p,[[x,y,z],[x-.39*len,y+lift*.23,z+flare*.28],[x-.77*len,y+lift*.48,z+flare*.88],[x-len,y+lift,z+flare]],
    [.011,wide*.83,wide,wide*.65,.001],[.015,thick,thick*.92,thick*.58,.001],col,.58)
  }
  function stripe(p,pts,w,color=gold){
   return sweep(p,pts,[.001,w,w,.001],[.001,w,w,.001],[ochre,color,pale],0)
  }
  // Each plate is a closed, double-curved shield with a keel, a rolled lip and an enamel inset.
  function shield(p,a,b,normal,w,h,rank=0){
   const start=V(...a),end=V(...b),X=end.clone().sub(start).normalize()
   const Z=X.clone().cross(V(...normal)).normalize(),Y=Z.clone().cross(X)
   const tints=[[deep,base,wave],[ink,deep,jade],[ink,base,jade],[deep,jade,rim],[ochre,gold,ivory],[deep,base,wave]][rank].map(c=>new T.Color(c))
   const ns=14,ms=16,co=[],pts=[],ix=[],geo=new T.BufferGeometry()
   const goldLine=new T.Color(gold),light=new T.Color(pale),obsidian=new T.Color(ink)
   for(let i=0;i<=ns;i++){
    const u=i/ns
    const radius=interp([.067,.77,.985,1,.934,.704,.443,.001],u)
    const center=start.clone().lerp(end,u)
    for(let j=0;j<ms;j++){
     const a=tau*j/ms,v=sin(a),z=abs(v),k=cos(a),back=k<0
     const ridge=(1-z)**4
     const mound=(back?.47*k:.81*(k+.42*ridge)*(.89+.11*cos(a*4)))-.65*z*z+.19
     const pt=center.clone().addScaledVector(Z,v*w*radius).addScaledVector(Y,(mound*radius+.29*sin(PI*u))*h)
     pts.push(...pt.toArray())
     const c=tints[0].clone().lerp(tints[1],SS(u*2.12)).lerp(tints[2],.65*SS((u-.42)*1.876))
     const edgeLine=u+.134*z
     c.multiplyScalar(.72+.32*max(0,k)+.145*cos(4*a)).lerp(obsidian,.54*SS((z-.851)*6.3))
     if(rank!==4){
      c.lerp(tints[2],.23*ridge)
      if(rank===1||rank===0){
       c.lerp(goldLine,1*SS((edgeLine-.881)*29)*SS((1.036-edgeLine)*27))
       if(z>.959&&u>.333)c.lerp(goldLine,.91*SS((u-.333)*3))
      }
      if(rank===0||rank===3)c.lerp(light,SS((ridge-.5)*2)*SS((u-.18)*3)*.67)
     }
     if(back)c.lerp(obsidian,.53)
     co.push(...c.toArray())
     const n=i*ms+j,l=i*ms+(j+1)%ms
     if(i<ns)ix.push(n,l,n+ms,n+ms,l,l+ms)
    }
   }
   geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
   geo.setAttribute('color',new T.Float32BufferAttribute(co,3));geo.setIndex(ix);geo.computeVertexNormals()
   part(p,geo)
  }
  // A ring of the finger has only one bone. Orient each ring to its local tangent.
  function flex(pivot,span,n,height,width,pal,ridge){
   const shape=pipe(pivot,n,10,height,width,pal,ridge)
   const P=V(),Y=V(0,1,0),Z=V(0,0,1),rings=[]
   for(let i=0;i<=n;i++){
    shape.ring(i,P.set(span*i/n,0,0),Y,Z)
    rings.push(G(pivot,P.x))
   }
   shape.obj.rings=rings
   shape.end()
   return {rings,tip:rings[n],bend(angle){
    P.set(0,0,0)
    for(let i=0;i<=n;i++){
     const a=angle(i/n),joint=rings[i]
     if(i)P.addScaledVector(Y.set(cos(a),sin(a),0),span/n)
     joint.position.copy(P)
     joint.rotation.z=a
    }
   }}
  }
  const animate=B||D?longClaw():shortClaw()
  bind()
  return animate

  function longClaw(){
   const wristAt=B?[.025,-.658,.253]:[-.015,-.579,.264]
   const path=B?
    [[.068,.321,.011],[.082,.134,.024],[.013,-.044,.063],[-.127,-.181,.121],[-.219,-.282,.144],[-.168,-.394,.164],[-.043,-.517,.199],wristAt]:
    [[.048,.335,.02],[.072,.145,.031],[.018,-.052,.077],[-.132,-.201,.153],[-.154,-.26,.163],[-.073,-.398,.227],wristAt]
   const radii=B?[.001,.151,.176,.152,.136,.133,.117,.099,.111]:[.001,.179,.224,.196,.192,.176,.147,.131]
   const shank=sweep(shoulder,path,radii,radii.map(x=>x*.965),[deep,base,jade,deep,base,jade,base])
   const geo=shank.geometry,uv=[],count=geo.attributes.position.count
   for(let i=0;i<count;i++)uv.push((i%12)/12,1-floor(i/12)/(count/12-1))
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   // Place the texture seam on the inner, hidden side of the arm.
   const idx=geo.index
   const n=count/12
   const originals=Object.entries(geo.attributes)
   for(const [tag,attr] of originals){
    const a=Array.from(attr.array)
    for(let i=0;i<n;i++)if(tag==='uv')a.push(1,1-i/(n-1));else for(let k=0;k<attr.itemSize;k++)a.push(attr.array[i*12*attr.itemSize+k])
    geo.setAttribute(tag,new T.Float32BufferAttribute(a,attr.itemSize))
   }
   for(let i=0;i<idx.count;i+=3)if([0,1,2].some(j=>idx.getX(i+j)%12===11)){
    for(let j=0;j<3;j++)if(idx.getX(i+j)%12===0)idx.setX(i+j,count+idx.getX(i+j)/12)
   }
   // Forearm scale rows grow directly from the outer radius. No separate metal rings.
   const wrist=G(shoulder,...wristAt),hand=G(wrist)
   for(const side of [-1,1]){
    const sideface=[.29,0,side]
    if(B){
     shield(shoulder,[-.274,-.317,.142+.086*side],[-.037,-.544,.21+.098*side],sideface,.104,.055,0)
     shield(shoulder,[-.219,-.254,.145+.099*side],[-.094,-.426,.174+.131*side],sideface,.11,.037,3)
     shield(shoulder,[-.042,-.46,.186+.066*side],[.024,-.651,.237+.076*side],sideface,.084,.044,1)
     shield(shoulder,[-.21,-.273,.159+.077*side],[-.414,-.116,.139+.193*side],sideface,.066,.044,0)
     // Forked fins rake backwards along the forearm like the barbs of the wing.
     for(let i=0;i<3;i++){
      const x=-.097+i*.026,y=-.437-i*.055,z=.195+side*(.069-.019*i)
      // Inner barbs follow the forearm, clear of the spine when the legs tuck.
      const l=(.583-i*.081)*(side>0?1:.54),h=(.358-.112*i)*(side>0?1:.4)
      plume(shoulder,x,y,z,l,h,.063-.006*i,.046,side>0?.123:.047,[ink,base,i===0?jade:wave,i===1?gold:rim])
     }
    }else{
     // Three overlapping faulds fan out toward the elbow, with an edged spur at the back.
     for(let i=0;i<3;i++){
      const x=-.051-i*.047,y=-.553+i*.111,z=.249-i*.028
      const R=.14+.022*i
      shield(shoulder,[x-.105,y+.201,z+side*R*.437],[x+.104,y-.037,z+side*R*.826],
        [.28,-.13,side],.148+.012*i,.075+i*.006,i===1?1:0)
      shield(shoulder,[x+.049,y+.079,z+side*R*.696],[x-.267-i*.03,y+.192+i*.024,z+side*R*.985],
        [-.07,.35,side],.085,.069,1)
     }
     const z=.184+side*.189
     if(side>0)sweep(shoulder,[[-.172,-.291,z-.063*side],[-.288,-.222,z],[-.381,-.113,z+.067*side],[-.511,.046,z+.151*side]],
       [.065,.071,.042,.019,.001],[.058,.057,.035,.017,.001],[ink,deep,ochre,gold,pale],.843)
    }
   }
   for(let i=0;i<(B?4:3);i++){
    const x=(B?.078:.119)-i*(B?.049:.055),y=(B?-.577:-.494)+i*(B?.054:.086),z=(B?.235:.25)-i*.018
    shield(shoulder,[x-.085,y+.112,z-.024],[x+.051,y-.092,z+.008],[1,.38,-.12],
      (B?.084:.143)+i*.007,B?.046:.066,i===0||D?0:2)
   }
   // A pronounced carpal ridge, a continuous web and inset flexor pads.
   const width=B?.171:.253
   sweep(hand,[[-.124,-.044,0],[-.066,-.061,0],[.018,-.065,0],[.11,-.061,0],[B?.188:.232,-.093,0]],
    B?[.008,.098,.115,.081,.002]:[.012,.123,.144,.123,.004],[.014,width*.75,width,width*.938,.001],
    [deep,base,jade,base,deep],.14)
   oval(hand,deep,.058,D?-.152:-.129,0,D?.141:.108,.053,width*.74)
   for(let j=-1;j<=1;j++){
    const z=j*width*.638
    shield(hand,[-.033,.024,.028*j],[B?.16:.215,.002,z],[-.21,1,j*.42],B?.051:.081,D?.057:.04,j?2:0)
   }
   // Raised lozenge on the outer elbow. The inlay and border share the same diamond profile.
   function boss(side){
    const mount=G(shoulder,B?-.119:-.124,B?-.454:-.347,(B?.196:.227)+side*(B?.135:.195))
    mount.rotation.z=.597
    const l=B?.103:.136
    for(const [q,off,w,pal] of [[1.117,0,.724,[ink,ink,base]],[1,.021,.624,[ochre,gold,pale]],[.804,.034,.556,[deep,ink,deep]],[.72,.043,.451,B?[deep,jade,rim]:['#661f2b','#d43b21','#ffab50']]]){
     const span=l*q, k=w*l
     sweep(mount,[[0,-span,side*off],[0,-span*.22,side*(off+.006)],[0,span,side*off]],
      [.0001,k*.54,k*.86,k,k*.66,k*.32,0],[.001,.012,.022,.018,.001],pal,.162)
    }
   }
   boss(1);boss(-1)


   function digit(idx,opposed=false){
    const k=abs(idx),yaw=opposed?PI-.054:-idx*(B?.633:.352)
    const start=opposed?[-.036,-.063,-.003]:[B?.092-.057*k:.126-.049*k,B?-.056:-.083,idx*(B?.096:.15)]
    const pivot=G(hand,...start)
    const span=opposed?.246:(B?.37-.046*k:.242-.019*k)
    const r=opposed?.066:(B?.072-.006*k:.095-.004*k)
    const n=15
    const shape=flex(pivot,span,n,[.901,1,.825,.94,.768,.797,.642].map(x=>x*r),
     [.921,.978,.812,.92,.731,.758,.628].map(x=>x*r),[base,jade,base,deep,jade,base],.049)
    const tip=G(shape.tip,0,.003,0)
    // The blade has a convex spine, concave inside cutting edge and a warm ivory point.
    const mul=opposed?.865:1-.064*k
    const talon=B?[[0,0,0],[.063,.004,0],[.131,-.024,0],[.177,-.091,0],[.189,-.154,0],[.171,-.214,0]]:
      [[0,0,0],[.094,.003,0],[.192,-.041,0],[.249,-.128,0],[.271,-.207,0],[.255,-.253,0]]
    const hr=B?[.041,.053,.048,.037,.022,.009,0]:[.061,.075,.062,.047,.034,.015,0]
    sweep(tip,talon,hr,hr.map(q=>q*(B?.738:.816)),['#4a2430','#d78237',gold,'#ffda7c','#fff2c1',ivory],D?.92:.593)
    tip.scale.setScalar(mul)
    for(let i=0;i<3;i++){
     const pad=G(shape.rings[3+i*4],0,r*(i===2?.649:.721),0),w=r*[.99,.921,.796][i],l=span*(B?.409:.557)
     shield(pad,[-l*.614,-.016,0],[l*.584,-.012,0],[0,1,0],w,.53*w,(i===2||D&&i===0)?0:i===1?3:2)
    }
    moves.push((grip,clock)=>{
     const g=SS((grip-.044*k-(opposed?.056:0))/.913)
     const spread=opposed?.082*g:idx*(B?.272:.134)*g
     pivot.rotation.y=yaw+spread
     shape.bend(u=>{
      const fold=.186+.339*SS((u-.105)/.305)+.475*SS((u-.533)/.31)
      const bend=opposed?-.297:B?.268-.112*k:.141-.101*k
      const arch=opposed?.57:B?.761:.592
      return bend-arch*(.37*u+.63*SS((u-.234)/.617))-.027*sin(clock+.611*idx)
          -g*fold*(opposed?.737:B?1.236:.866)
     })
     tip.rotation.z=(B?.109:.064)+g*(opposed?.193:.033)

    })
   }
   for(let j=-1;j<=1;j++)digit(j)
   if(B)digit(0,true)
   const energy=B&&!rear&&s===1?waterHeart(hand):null
   function waterHeart(parent){
    const bead=group(parent,.047,-.32,0)
    const bubble=new T.Mesh(new T.SphereGeometry(1,24,16),new T.ShaderMaterial({
     transparent:true,depthWrite:false,
     vertexShader:'varying vec3 N; varying vec3 E; void main(){vec4 v=modelViewMatrix*vec4(position,1.); N=normalize(normalMatrix*normal);E=-v.xyz;gl_Position=projectionMatrix*v;}',
     fragmentShader:'varying vec3 N; varying vec3 E; void main(){vec3 n=normalize(N); float f=clamp(dot(n,normalize(E)),0.,1.);float r=pow(1.-f,1.42);float h=pow(max(0.,dot(n,normalize(vec3(-.44,.55,.82)))),47.); vec3 tint=mix(vec3(.06,.57,.74),vec3(.57,.999,1.),pow(1.-clamp(n.y+.281,0.,1.),2.));vec3 c=tint+vec3(.93,1.,1.)*(r*1.39+h*1.45)+vec3(.14,.28,.29)*pow(f,11.);gl_FragColor=vec4(c,min(1.,.668+.532*r+.4*h));}'
    }))
    bead.add(bubble)
    const stream=group(bead,0,0,0),shimmer=new T.MeshBasicMaterial({color:'#adffff',transparent:true,opacity:.76,depthWrite:false})
    for(let j=0;j<8;j++){
     const a=j*2.41,r=1.153+.237*cos(a)
     const droplet=mesh(stream,sphere,shimmer,r*cos(a),.345*sin(3*a),r*sin(a))
     droplet.scale.setScalar(.045+.033*sin(5*a))
    }
    const ring=mesh(stream,new T.TorusGeometry(1.222,.014,5,36,3.79),shimmer,0,0,0)
    ring.rotation.x=1.212
    return (p,t)=>{
      bead.visible=p>.044
      bead.scale.setScalar(.117*SS((p-.056)/.71))
      bead.position.y=-.34+.036*p+.004*sin(4*t)
      stream.rotation.set(.2*cos(t),t*6.15,.24)
    }
   }
   return function pose(phase,beat,glide,call,display){
    const swing=sin(beat-.42*s-(rear?2.11:0)),push=sin(phase*2.51+s*.98)
    const action=D?SS((call-.075)/.86):clamp(call),bracing=sin(action*PI)
    const grip=display?action:clamp(.059+.055*swing+.216*glide+action*.957)
    const lift=D?.122*bracing-.067*grip:.039*bracing
    shoulder.position.y=lift
    shoulder.rotation.z=(display?0:(rear?-.593:-.104)+.113*push+.117*swing*(1-glide)-.305*glide+action*(rear?-.11:.244))+(D?.102*bracing:.036*grip)
    // These limbs are already mirrored by the arm's local scale.
    shoulder.rotation.x=display?0:.04*cos(beat*.78)-(rear?.166:.087)
    wrist.rotation.z=(rear?.103:.049)+.026*push-.032*swing+.135*glide+(D?.174*bracing-.195*grip:.059*grip)
    hand.rotation.y=display?0:-.107+.048*push
    hand.rotation.x=.037*cos(phase*3.97)
    for(const move of moves)move(grip,phase*3.521)
    if(energy)energy(action,phase)
   }
  }

  function shortClaw(){
   const wristPos=cloud?[-.072,-.535,.228]:[-.047,-.737,.198]
   const [wx,wy,wz]=wristPos
   const path=cloud?
    [[.06,.273,0],[.014,-.014,.04],[-.123,-.17,.133],[-.145,-.322,.184],[-.094,-.477,.216],wristPos]:
    [[.038,.231,0],[-.013,-.02,.045],[-.18,-.172,.089],[-.221,-.301,.135],[-.164,-.379,.166],[-.071,-.589,.197],wristPos]
   const thickness=cloud?[.003,.147,.18,.163,.135,.118,.139]:[.003,.152,.144,.103,.082,.065,.059,.062,.072]
   sweep(shoulder,path.map(([x,y,z])=>[x,y,z*s]),thickness,thickness.map(a=>a*.964),[ink,deep,base,jade,base],.017)
   const wrist=G(shoulder,wx,wy,wz*s),hand=G(wrist)
   if(cloud)oval(hand,base,.034,-.067,0,.176,.139,.199)
   else oval(hand,base,.014,-.053,0,.119,.075,.104)
   function toe(p,x,y,z,yaw,span,r,spread,bend,curve,nail,back=false){
    const pivot=G(p,x,y,z),n=11
    const w=cloud?[.75,1,1.09,1.07,.919,.62,.017]:[.89,.991,.814,.86,.696,.799,.557]
    const finger=flex(pivot,span,n,w.map(a=>a*r),w.map(a=>a*r*.94),[base,jade,jade,base],.04)
    const tip=G(finger.tip,0,.052*r,0)
    const rad=nail*r
    const clawPath=cloud?[[0,0,0],[.38,-.018,0],[.784,-.229,0],[1.03,-.529,0]]:
     [[0,0,0],[.433,-.023,0],[.94,-.246,0],[1.304,-.756,0],[1.364,-1.302,0],[1.108,-1.89,0],[.787,-2.183,0]]
    const clawW=cloud?[.43,.444,.317,.19,0]:[.323,.376,.325,.264,.17,.099,0]
    sweep(tip,clawPath.map(([x,y,z])=>[rad*x,rad*y,z]),clawW.map(a=>a*rad),clawW.map(a=>a*rad*.708),[ochre,gold,pale,ivory],.686)
    if(hook)for(let j=0;j<3;j++){
     oval(finger.rings[[2,5,7][j]],j===2?wave:jade,0,r*.763,0,span*.122,.308*r,r*.77)
    }
    if(cloud)oval(pivot,deep,.092,-.072,0,.071,.033,.06)
    moves.push((grip,clock)=>{
     const g=SS(grip+spread*.036*sin(clock))
     pivot.rotation.y=yaw+(back?-1:1)*spread*g*.231
     finger.bend(q=>bend+curve*(.47*q+.53*SS((q-.386)/.468))-.019*cos(clock+spread)
       -g*(cloud?.546:back?.48:.718)*(.159+.341*SS(q*3.9)+.5*SS((q-.437)/.364)))
     tip.rotation.z=(cloud?.052:.199)+g*(cloud?-.35:.144)
     tip.scale.setScalar(cloud?1-.753*g:1)
    })
   }
   if(cloud){
    // A padded, round forefoot, curled cloud fetlocks and almost retractile nails.
    band(wrist,.031,.154,.151,.017)
    for(const dir of [-1,1]){
     const g=G(wrist,rear?-.047:-.077,rear?.042:.074,(dir===s?.076:.049)*dir)
     for(const [x,y,q] of [[0,0,.077],[-.083,.022,.095],[-.145,.093,.061],[-.091,.129,.044]]){
      oval(g,jade,x,y,.015*dir,q,q*.93,q*.803)
     }
     stripe(g,[[.039,-.041,.054*dir],[-.08,-.04,.083*dir],[-.133,.02,.066*dir],[-.119,.078,.058*dir],[-.074,.07,.062*dir],[-.069,.028,.087*dir]],.012)
    }
    for(let j=-1;j<=1;j++){
     const k=abs(j)
     toe(hand,.103-.057*k,-.089,.116*j,-.314*j,.167-.011*k,.093-.008*k,j,-.018,-.283,.81)
    }
    oval(hand,deep,.024,-.172,0,.119,.052,.147)
    oval(hand,wave,.051,.036,0,.113,.048,.084)
   }else{
    // Narrow raptor shank, long heel sickle and forward hook.
    const cuff=G(wrist,-.049,.202,-.019*s);cuff.rotation.z=.372
    band(cuff,.018,.079,.081,.014)
    for(let j=0;j<3;j++){
     const f=rear?.73:1
     const p=G(cuff,-.018*f,.062*f,s*((rear?.012:-.036)+j*.051*f))
     plume(p,.007,.024,0,(.184+j*.026)*f,(.319-.108*j)*f,.061*f,.033,s*.087,[deep,base,jade,pale])
    }
    for(let j=0;j<4;j++){
     const x=G(cuff,.059,-.173+.046*j,0)
     oval(x,j===0?wave:jade,0,0,0,.018,.033,.046)
    }
    toe(hand,.055,-.042,.044,-.474,.228,.065,.74,.161,-.671,1.617)
    toe(hand,.042,-.049,-.046,.421,.246,.067,-.66,.119,-.562,1.865)
    toe(hand,-.051,-.048,-.014,PI-.024*s,.169,.068,.13,-.288,-.683,1.786,true)
   }
   return function pose(phase,beat,glide,call,display){
    const swing=sin(beat-.42*s-(rear?2.11:0)),push=sin(phase*2.51+s*.98)
    // A high curl on the back of the ankle needs extra room below the tail.
    shoulder.rotation.z=display?0:(rear?-.536:-.119)+.117*push+.15*swing*(1-glide)-(rear?.218:.293)*glide+call*(rear?-.086:.371)
    shoulder.rotation.x=display?0:s*(.047*cos(beat*.773)-(rear?.239:.11))
    wrist.rotation.z=(rear?.188:.048)+.049*push-.042*swing+.188*glide-(rear?.079:.18)*call
    hand.rotation.y=display?0:-s*.088+.052*push
    hand.rotation.x=.047*cos(phase*3.97)
    const grip=display?call:clamp(.048+.059*swing+.326*glide+call*.91)
    for(const move of moves)move(grip,phase*3.511)
   }
  }
 }
}
