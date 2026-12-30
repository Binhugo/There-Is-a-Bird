// A flat landing shelf inside an irregular coastline. The sides, turf,
// weathered slabs and broken lines of sea foam share a single draw call.
function stageHeadland(parent,x,z,r,h,grass,seed,bake){
 const body=new T.Group(),g=new T.BufferGeometry(),xyz=[],rgb=[],ids=[]
 const n=43,turn=tau/n,phase=tau*seed(),wind=tau*seed()
 function vertex(a,y,d,c,m=1){
  xyz.push(d*cos(a),y,d*sin(a))
  new T.Color(c).multiplyScalar(m).toArray(rgb,rgb.length)
  return xyz.length/3-1
 }
 // One side is undercut and rocky; sand and gravel accumulate in the lee.
 const rim=Array.from({length:n},(_,j)=>{
  const a=(j+.38*seed())*turn
  const spur=.085*sin(3*a+wind)+.066*sin(5*a+phase)+.052*sin(2*a+phase)+.019*sin(11*a+wind)+.029*seed()
  const land=.834+clamp(spur,-.075,.168)
  const beach=grass?clamp(.45+.71*cos(a-wind)+.23*sin(3*a+phase)):0
  const foot=land+.115+.136*beach+.071*seed()+.041*sin(a*4+phase)
  return {a,land,foot,beach}
 })
 const rock=grass?0x697764:0x6a7775
 const rows=[
  [.21,1,grass?0x8fa954:0x878b81],
  [.59,1,grass?0x739b50:0x7c827d],
  [1,1,grass?0x8ba54c:0x758078],
  [.17,.95,grass?0x698738:0x687367],
  [.24,.86,grass?0x485e38:0x525f5d],
  [.18,.75,rock],
  [.37,.56,grass?0x4c5d4e:0x384f52],
  [.55,.28,grass?0x556355:0x425a5c],
  [.72,.135,grass?0x758369:0x334d51],
  [1,0,grass?0x67785f:0x2d5659]
 ]
 vertex(0,h,0,rows[0][2])
 for(let k=0;k<rows.length;k++){
  const [ratio,height,c]=rows[k]
  for(let j=0;j<n;j++){
   const {a,land,foot,beach}=rim[j]
   const lean=.067*sin(2*a+phase)+.055*sin(6*a+wind)
   const level=k<=2?1:k===9?0:min(.988,height+lean*((k===3||k===8)?.32:.85)+.052*(seed()-.5))
   const radius=k<=2?land*ratio:land+(foot-land)*ratio+.03*sin(3*a+1.6*k)+.021*seed()
   const hue=beach>.49&&k>=7?[0xac9c64,0xe0c182,0xe8d79c][k-7]:c
   const patch=sin(3*radius*cos(a)+phase)*cos(9*radius*sin(a)+wind)
   const tint=k<3?1+.22*patch+(.09+.071*grass)*(seed()-.5):.86+.27*seed()+.108*cos(5*a+wind+k*.43)
   const i=vertex(a,h*level,r*radius,hue,tint)
   const next=j===n-1?i+1-n:i+1
   if(k)ids.push(i-n,next,i,i-n,next-n,next)
   else ids.push(0,next,i)
  }
 }
 // Ragged quartz seams run obliquely into the slate; the centre is clear
 // of raised stones so the chick and the feet of the large bird sit flush.
 if(!grass)for(let j=0;j<5;j++){
  let a=wind+j*2.4,d=.748
  const length=4+floor(5*seed()),side=j%2?-1:1
  for(let q=0;q<=length;q++){
   const w=.014*(1-q/(length+1))
   const i=vertex(a-w,h+.0016,d*r,0x465656)
   vertex(a+w,h+.0016,d*r,0x586363)
   vertex(a+1.63*w,h+.0016,d*r,0x999782)
   if(q)ids.push(i-3,i,i+1,i-3,i+1,i-2,i-2,i+1,i+2,i-2,i+2,i-1)
   d-=.042+.027*seed();a+=side*(.21*seed()-.055)
  }
 }
 // Broad slanted blocks fractured along the tide line.
 const cluster=(a,d,y,w,b,tint)=>{
  const index=xyz.length/3
  const corners=[[-.73,-.73],[.54,-.85],[1,-.18],[.69,.82],[-.5,1],[-1,.33]]
  const slant=seed()*.85-.42
  for(let i=0;i<3;i++){
   for(const [l,m]of corners){
    const size=(.86+.23*seed())*[.63,1,.88][i]
    const u=l*w*size,v=m*b*size
    const angle=a+slant
    xyz.push(d*cos(a)+u*cos(angle)+v*sin(angle),
     i===2?0:y*((i?.72:1)+l*.046+m*.077-.058*seed()),
     d*sin(a)+u*sin(angle)-v*cos(angle))
    new T.Color(tint).multiplyScalar([1.03,.76,.49][i]*(.92+.12*seed())).toArray(rgb,rgb.length)
   }
  }
  for(let j=0;j<6;j++){
   const k=index+j,next=index+(j+1)%6
   if(j>0&&j<5)ids.push(index,k,next)
   for(let row=0;row<12;row+=6)ids.push(k+row,k+row+6,next+row,next+row,k+row+6,next+row+6)
  }
 }
 for(let j=0;j<n;j++){
  const {a,land,foot,beach}=rim[j]
  if(seed()<.21+.45*(1-beach)){
   const size=r*(.056+.12*seed())
   cluster(a,r*(foot-.08),h*(.19+.685*seed())*(1-.74*beach),size,.5*size+.11*r,[0x566d67,0x718078,0x536267,0x747569][j%4])
   if(j%3)cluster(a+.065,r*foot,h*(.08+.21*seed()),.57*size,.86*size,0x607476)
  }
  if(grass&&land>.815&&seed()<.93){
   const d=r*(land-.023),width=r*min(.438*(land-.766),.029+.017*seed())
   const x=d*cos(a),z=d*sin(a)
   for(let l=-2;l<3;l++){
    const leaf=poly(body,l%2?0x597f38:0xb2bc55,x+.36*l*width,h,z+.16*l*width,.23*width,width*(.61+seed()),.19*width)
    leaf.rotation.z=-.41*l
   }
   if(j%4===1)for(let k=0;k<3;k++)poly(body,k?0xfdda70:0xffefe0,x+width*(seed()-.5),h+width*(.64+.43*seed()),z+width*(seed()-.5),.31*width,.34*width,.31*width)
  }
  if(land>.822&&seed()<.67){
   for(let k=0;k<3;k++){
    const d=r*(land-.014-.018*seed()),u=a+seed()*.097,s=r*(.008+.022*seed())
    poly(body,k===2?0x9f9f7f:0x697666,d*cos(u),h,d*sin(u),s*1.55,s*.63,s).rotation.y=a+.59
   }
  }
 }
 // Small disconnected foam crests follow the coves. The water shader
 // continues to show through between strands and around the outcrops.
 for(let j=0;j<n;j+=4){
  const span=2+floor(4*seed()),off=seed()*.096
  for(let k=0;k<=span;k++){
   const {a,foot}=rim[(j+k)%n]
   const d=foot+off+.01*sin(a*5)
   const w=sin(k*PI/span)
   const i=vertex(a,.002,r*d,0x549b99)
   vertex(a,.003,r*(d+.022*w),0x94d4ca)
   if(k)ids.push(i-2,i-1,i,i-1,i+1,i)
  }
 }
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setIndex(ids)
 mesh(body,g,cutMat,0,0,0)
 const coast=bake(parent,body)
 coast.position.set(x,0,z)
 if(!grass){
  const {color,position}=coast.geometry.attributes
  const bare=color.array.slice(),green=bare.slice()
  for(let j=0;j<color.count;j++){
   const y=position.getY(j)/h
   if(y<.83)continue
   const c=new T.Color().fromArray(bare,3*j)
   const d=hypot(position.getX(j),position.getZ(j))/r
   const meadow=new T.Color(d>.64?0x7f9e48:0x8dad55)
   c.lerp(meadow,clamp((y-.83)/.17)*(.56+.34*seed())).toArray(green,3*j)
  }
  let amount=0
  coast.userData.grassCover=k=>{
   if(amount===k)return
   amount=k
   for(let i=0;i<bare.length;i++)color.array[i]=bare[i]+k*(green[i]-bare[i])
   color.needsUpdate=true
  }
 }
 return coast
}
