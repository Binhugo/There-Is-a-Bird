// One continuous shot from the watchtower to open water. The island uses
// the playable map's original coastline, without player buildings or edits.
function flightOverFajiu(o,parent,kit){
 const {star,u,shot,sunDir}=o,root=group(parent,0,0,0)
 const coast=ground.clone(),pos=coast.attributes.position,colors=coast.attributes.color
 const depths=new Uint8Array(len),tint=new T.Color(),above=[]
 for(let i=0;i<len;i++){
  const x=pos.getX(i),z=pos.getZ(i),y=hypot(x,z)>5.55?-.6:storyFloor(x,z)
  depths[i]=Math.round(255*clamp(1+y*2.3))
  pos.setY(i,max(.001,y))
  const v=y+.011*sin(i*73.35)
  let j=1
  while(j<landPalette.length-1&&v>landPalette[j][0])j++
  const [a,c]=landPalette[j-1],[b,d]=landPalette[j]
  tint.copy(c).lerp(d,clamp((v-a)/(b-a))).multiplyScalar(.95+.05*sin(i*127))
  colors.setXYZ(i,tint.r,tint.g,tint.b)
 }
 const idx=coast.index.array
 for(let k=0;k<idx.length;k+=3){
  const a=idx[k],b=idx[k+1],c=idx[k+2]
  if(depths[a]===255||depths[b]===255||depths[c]===255)above.push(a,b,c)
 }
 coast.setIndex(above);coast.computeVertexNormals()
 const depthMap=new T.DataTexture(depths,L,L,T.RedFormat)
 depthMap.magFilter=depthMap.minFilter=T.LinearFilter
 depthMap.needsUpdate=true;u.shallows.value=depthMap
 mesh(root,coast,cutMat,0,0,0)
 mesh(root,fixedScene.geometry,cutMat,0,0,0)
 // The bowl's gold studs and the submerged pebbles belong below the water.
 const surface=mesh(root,new T.PlaneGeometry(14,14),new T.MeshBasicMaterial({colorWrite:false}),0,0,0)
 surface.rotation.x=-PI/2;surface.renderOrder=-98
 const cascade=new T.ShaderMaterial({
  vertexShader:waterfall.material.vertexShader,fragmentShader:waterfall.material.fragmentShader,
  uniforms:{light:{value:1},t:{value:0}},side:T.DoubleSide
 })
 mesh(root,ribbonGeom,cascade,0,0,0)
 const drops=mistDrops.map((drop,i)=>mesh(root,gem,drop.material.clone(),0,0,0,.02,.03,.02))
 const flecks=new T.Group()
 const paint=[0xf4b689,0xffdfab,0xf4906a,0xe7c571],random=randFrom(511)
 const petals=Array.from({length:64},(_,i)=>{
  const m=poly(flecks,paint[i%4],0,0,0,.015,.005,.034)
  return [m,random()*10,random()*3,random()*3.5]
 })
 root.add(flecks)
 const headlands=[
  [-.15,-12.5,1.73,.87],[11.77,-10,2.85,1.46],[1.8,-17.4,2.25,1.35]
 ]
 for(const [x,z,r,h]of headlands){
  kit.base(root,x,z,r,h)
  kit.grove(root,x,z,r,h,11)
 }
 // Each spline knot is two seconds apart. The body turns along the
 // tangent. The boom takes a different path so it can ease alongside.
 const line=keys=>new T.CatmullRomCurve3(keys.map(k=>V(...k)),false,'catmullrom',.5)
 const flight=line([[-9.5,4.26,-.24],[-7.29,3.74,-.12],[-5.16,2.84,.48],
  [-3.18,2.06,1.18],[-1.21,1.39,1.65],[.63,.68,1.63],[2.57,.26,1.18],
  [4.39,.57,.14],[5.75,1.31,-1.68],[6.19,1.63,-3.93],[5.86,1.91,-6.61]])
 const boom=line([[-5.32,2.81,4.03],[-3.71,2.11,4.69],[-1.39,1.13,4.46],
  [.11,.48,3.47],[.62,.17,2.91],[.73,.056,2.64],[.31,.36,2.81],
  [-.11,.61,2.91],[-.83,.35,3.31],[-.52,.023,4.21],[.69,.29,6.29]])
 const path=V(),lead=V(),offset=V()
 const E=(t,a,b)=>easeWing((t-a)/(b-a))
 return t=>{
  root.visible=true
  cascade.uniforms.t.value=t
  u.shore.value=1;u.saffron.value=.28+.31*E(t,12,20)
  sunDir.set(.26-.43*E(t,10,20),.161,-1).normalize()
  for(let i=0;i<drops.length;i++){
   const m=drops[i],u=(t*(.9+i%3*.13)+i*.618)%1,s=.021*(1-u*u)
   m.position.set(-2.935+(.13+.23*u)*cos(i*3.79),1.182+.2*sin(u*PI),-.79+.21*u+.06*sin(i))
   m.material.opacity=.77*(1-u);m.scale.set(s,1.82*s,s)
  }
  for(const [m,x,y,z]of petals){
   m.position.set(-7+(x+.42*t)%10,(y+30-.34*t)%3.4,z*.64-.33+.25*sin(t+x))
   m.rotation.set(y+t*1.79,z+t*1.67,x+cos(t+y))
  }
  const at=clamp(t/20)
  flight.getPoint(at,path);flight.getTangent(at,lead);boom.getPoint(at,offset)
  const angle=Math.atan2(-lead.z,lead.x)
  const bank=-.21*sin(.78*t)-.18*E(t,13,15.2)*(1-E(t,16.1,18.93))
  const glide=.14+.76*(.5+.5*cos(1.38*t+.87))
  const beats=9.5*t-1.84*sin(1.38*t+.87)
  const bird=star.pivot
  bird.visible=true;bird.scale.setScalar(.53)
  bird.position.copy(path);bird.position.y+=.044*sin(2*t+.32)+.012*sin(beats)
  bird.rotation.set(bank,angle,.56*Math.asin(lead.y)+.034*sin(beats),'YZX')
  o.poseStar(t,1,beats,0,0,false,glide,bank)
  star.head.rotation.z+=.11*sin(2.26*t)*E(t,7,9)*(1-E(t,10.8,13))
  u.skim.value.set(path.x,path.z,angle,1-E(path.y,.28,.87))
  const ahead=.17+.81*(1-E(t,0,6)),lift=.353-.48*(1-E(t,0,5))-.087*E(t,12.5,15.3)+.15*E(t,16,20)
  shot(path.x+ahead*lead.x,path.y+lift,path.z+ahead*lead.z,offset.x,offset.y,offset.z)
 }
}
