// The coasts share identical boundary vertices. Pigment fades out on those
// vertices, so paired shores meet without a visible seam.
const columnGeo=new T.CylinderGeometry(.68,1.29,1,7)
const districtHues=[[0,0,0],[.051,-.011,.053],[-.024,-.053,-.027],[.073,-.048,.034],[-.013,.101,.055],[.11,.067,-.049],[.046,-.035,.172]]
function coastalWater(geo,info){
 const attr=new T.BufferAttribute(new Float32Array(OR.COUNT*3),3)
 const [r,g,b]=districtHues[info.i]
 for(let k=0;k<OR.COUNT;k++){
  const i=k%OR.W,j=floor(k/OR.W)
  const w=easeWing(min(i,j,120-i,120-j)/19)
  attr.setXYZ(k,r*w,g*w,b*w)
 }
 geo.setAttribute('dye',attr)
}
const reefBeam=new T.CylinderGeometry(.6,1,1,6)
function provinceLandmarks(parent,v,crest){
 const {q,info}=v,{i,x0,z0}=info
 const r=OR.random(OR.mix(q.x,q.z,165))
 const jade=0x226666,red=0xcf3f24,oak=0x683e29,sand=0xe8af63
 const root=group(parent,x0,0,z0)
 function stem(p,c,a,b,w){
  const m=mesh(p,reefBeam,c,0,0,0,w,a.distanceTo(b),w)
  m.position.lerpVectors(a,b,.5);m.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize())
 }
 function pillar(x,y,z,color,h=.85){
  cyl(root,oak,x,y+h/2,z,.03,.052,h,7)
  cyl(root,gold,x,y+h,z,.067,.072,.054,8)
  ball(root,color,x,y+h+.103,z,.093,.129,.094)
  cyl(root,jade,x,y+h+.25,z,.025,.139,.097,6)
  poly(root,gold,x,y+h+.31,z,.034,.054,.032)
 }
 function crystal(x,z,y,h,c){
  const g=group(root,x,y,z);g.rotation.z=(r()-.52)*.86
  mesh(g,columnGeo,c,0,h*.436,0,h*.157,h*.904,h*.166)
  poly(g,0xf3f8dc,0,.859*h,0,h*.126,h*.228,h*.139)
 }
 if(i===1){
  // Lanterns and a moon gate among the flowering canopies.
  const g=group(root,.063,crest+.042,0)
  cyl(g,0x738674,0,-.154,0,.39,.451,.23,9)
  cyl(g,jade,0,0,0,.401,.491,.177,10)
  ring(g,red,0,.426,0,.365,.061,36).rotation.x=0
  ring(g,sand,0,.426,.048,.361,.013,42).rotation.x=0
  for(let s of [-1,1]){
   stem(g,red,V(.33*s,.041,0),V(.336*s,.606,0),.049)
   stem(g,jade,V(.19*s,.764,0),V(.504*s,.877,0),.06)
   ball(g,0xf05748,.429*s,.734,0,.068,.099,.064)
   poly(g,gold,.429*s,.631,0,.018,.053,.02)
   const support=crest-.34
   mesh(root,columnGeo,0x728c7f,.063+.543*s,(support-.19)/2,0,.273,support+.19,.27)
   mesh(root,gem,0x89a959,.063+.546*s,support,0,.292,.117,.278)
   const p=tree(.57*s,0,.729,'cherry',g);p.position.y=-.369
  }
  box(g,0x174044,0,.792,0,.719,.097,.247)
  box(g,gold,0,.846,0,.49,.034,.126)
 }else if(i===2){
  // Twin outcrops, old pines and a suspended plank footway.
  const h=(crest-.274)/.922
  mesh(root,columnGeo,0x506b65,1.137,.42*h,.414,.265,h,.316)
  poly(root,0x48884c,1.12,h*.922,.413,.283,.104,.257)
  const pine=tree(1.1,.412,.724,'pine',root);pine.position.y=h*.915
  for(let j=0;j<14;j++){
   const u=j/13,x=.081+u*.938,y=crest+.162-u*.427-.25*sin(PI*u),z=.032+.359*u
   const plank=box(root,j%2?0x945532:0x9e7042,x,y,z,.084,.037,.274)
   plank.rotation.y=-.32
   for(let s of [-1,1]){
    if(j%3===0)box(root,oak,x,y+.085,z+s*.13,.023,.235,.023)
    box(root,0xe2af6a,x,y+.19,z+s*.13,.101,.031,.032).rotation.z=-.258-.611*cos(PI*u)
   }
  }
  pillar(.1,crest,.057,0xfa914c,.442)
 }else if(i===3){
  for(let j=0;j<19;j++){
   const a=2.4*j,d=.29+.6*r()
   crystal(d*cos(a),d*sin(a),-.023,.56+r()*1.08,[0xca7034,0xf1a74a,0xe8682c][j%3])
  }
  mesh(root,gem,0x995330,0,crest-.303,0,.503,.295,.47)
  for(let j=0;j<6;j++){
   const a=j*2.41,h=crest+.072*sin(a)
   const tree1=tree(.276*cos(a),.182*sin(a),.464+.355*r(),'maple',root)
   tree1.position.y=h-.245
  }
 }else if(i===4){
  for(let j=0;j<22;j++){
   const a=j*2.4,d=.61+.576*r(),g=group(root,cos(a)*d,-.12,sin(a)*d)
   g.rotation.y=a+1.01
   const h=.423+.553*r(),c=[0xf5825d,0xe4686b,0xfdb38f,0xf4cd67][j%4]
   stem(g,c,V(),V(0,h,0),.051)
   ball(g,c,0,h,0,.052,.054,.052)
   for(let k=0;k<4;k++){
    const s=k%2?1:-1,up=h*(.16+.152*k),dx=(r()*.102+.091)*s
    stem(g,c,V(0,up,0),V(dx,up+.052,0),.043)
    stem(g,c,V(dx,up+.04,0),V(dx,up+.197,0),.034)
    poly(g,0xffd496,dx,up+.195,0,.048,.062,.043)
   }
  }
  mesh(root,gem,0xf8c995,0,crest-.078,0,.416,.21,.384)
  ball(root,0xd7fcdd,0,crest+.304,0,.26,.26,.26)
  ball(root,0xfaffee,-.102,crest+.446,.186,.066,.062,.057)
  for(let j=0;j<9;j++){
   const a=j*tau/9
   mesh(root,gem,0xffcfb0,.248*cos(a),crest+.067,.248*sin(a),.193,.122,.16)
  }
 }else if(i===5){
  for(let j=0;j<7;j++){
   const a=j*2.42,d=.94+.142*sin(j)
   const sandbar=mesh(root,gem,j%2?0xf4d08a:0xdfae68,d*cos(a),.026,d*sin(a),.866,.118+.13*r(),.491)
   sandbar.rotation.y=a
  }
  mesh(root,gem,0xedbb6a,0,crest*.464,0,.77,crest*.61,.5)
  for(let j=0;j<3;j++){
   const gg=group(root,-.432+j*.414,crest-(j===1?.027:.336),.014)
   cyl(gg,oak,0,.356,0,.017,.041,.951,8)
   for(let k=0;k<6;k++)box(gg,k===0?gold:j===1?red:0x2d737b,.029+k*.063,.717+.037*sin(k*.96),.036*sin(k*.841),.067,.216-.026*k,.024)
   poly(gg,gold,0,.837,0,.041,.069,.046)
  }
 }else if(i===6){
  for(let j=0;j<20;j++){
   const a=j*2.387,d=.45+r()*.836
   crystal(cos(a)*d,sin(a)*d,-.119,.461+r()*.906,[0x89c9da,0xb9eee7,0x62aac6][j%3])
  }
  mesh(root,gem,0xffffff,0,crest-.023,0,.39,.213,.35)
  pillar(-.093,crest+.129,0,0xffac5e,.569)
 }
}
