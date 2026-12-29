// Six miniature workshops. Static pieces are baked together. Only the features
// driven by wind, gears or the tide are separate meshes.
function workshop(kind){
 const body=new T.Group(),moving=new T.Group()
 const jade=0x1e605b,tile=0x163d45,lacquer=0x9c3724,timberBrown=0x845032,light=0xe0af6d,stone=0x939383,ivory=0xffe3a4
 let pivot=[0,0,0],bulb=null
 function pier(x,y,z,h=.48,r=.033,c=timberBrown){
  cyl(body,c,x,y,z,r,r*1.12,h,8)
  cyl(body,gold,x,y+h/2,z,r*1.12,r*1.14,.032,8)
 }
 function terrace(side=.76){
  box(body,0x756d5e,0,-.083,0,side+.06,.266,side+.02)
  box(body,stone,0,.046,0,side+.11,.074,side+.085)
  box(body,ivory,0,.088,0,side+.146,.021,side+.122)
  for(let s of [-1,1])for(let k=0;k<3;k++)box(body,0xbda786,k*.19-.19,.019,s*(side/2+.092),.18,.14,.09)
 }
 function roof(x,y,z,w,d){
  const g=group(body,x,y,z)
  for(let j=0;j<5;j++){
   let i=j/4
   box(g,j===0?tile:j%2?jade:0x306f66,0,j*.057,0,w-i*.18,.067,d*(1-.83*i))
   if(j===0)box(g,gold,0,-.036,0,w*.98,.025,d*.97)
  }
  for(let s of [-1,1]){
   timber(g,tile,V(s*w*.37,.236,0),V(s*(w*.54),.283,0),.053,.027)
   poly(g,gold,s*w*.531,.3,0,.027,.044,.025)
   for(let t of [-1,1])timber(g,jade,V(s*w*.348,.223,0),V(s*w*.58,.081,t*d*.51),.037,.02)
  }
  for(let k=0;k<=6;k++)for(let s of [-1,1])timber(g,0x348277,V((k-3)*w*.129,.256,0),V((k-3)*w*.161,.039,.47*d*s),.012)
 }
 function cabin(x,z,w=.51,d=.43){
  box(body,0xffdc98,x,.323,z,w,.46,d)
  for(let s of [-1,1]){
   for(let t of [-1,1])pier(x+s*w*.5,.31,z+d*t*.5,.497,.031,lacquer)
   box(body,timberBrown,x+s*w*.49,.26,z,.043,.12,d)
  }
  let f=z+d*.5+.01
  box(body,timberBrown,x,.294,f,w*.68,.367,.024)
  box(body,0xffbc4c,x,.388,f+.017,w*.55,.152,.025)
  for(let k=-2;k<=2;k++)box(body,lacquer,x+k*w*.103,.39,f+.038,.012,.174,.018)
  box(body,lacquer,x,.39,f+.049,w*.56,.012,.018)
  roof(x,.562,z,w+.22,d+.24)
 }
 function lamp(x,y,z){
  cyl(body,0xa02819,x,y+.1,z,.006,.007,.11,5)
  mesh(body,gem,0xe24723,x,y,z,.059,.083,.055)
  for(let s of [-1,1])cyl(body,gold,x,y+s*.075,z,.042,.046,.014,7)
  cyl(body,0xbe3418,x,y-.117,z,.007,.013,.074,5)
 }
 if(kind===7){
  for(let s of [-1,1])for(let t of [-1,1])pier(s*.334,-.026,t*.312,.38,.044)
  for(let i=0;i<12;i++)box(body,i%2?0xbe8854:0xd59e64,0,.077,i*.069-.384,.864,.057,.064)
  cabin(-.09,-.17,.486,.342)
  for(let s of [-1,1])pier(.37*s,.197,.362,.243,.028)
  lamp(-.374,.39,.148);bulb=[-.37,.395,.16,.64]
  const boat=group(body,.067,.138,.318)
  boat.rotation.y=.14
  mesh(boat,gem,timberBrown,0,0,0,.334,.094,.109)
  mesh(boat,gem,light,0,.05,0,.291,.05,.096)
  cyl(boat,lacquer,.07,.44,0,.008,.012,.814,5)
  for(let j=0;j<9;j++){
   const w=.237-.013*j
   box(boat,j%3===2?0xe17836:0xffcc75,.067-w*.5,.253+.055*j,.013+.07*sin(j*.356),w,.055,.019).rotation.y=-.21
  }
  for(let s of [-1,1])timber(boat,lacquer,V(.07,.85,0),V(s*.29,.084,0),.004)
  box(boat,0xc8321c,.13,.797,0,.124,.056,.012)
 }else if(kind===8){
  terrace();cabin(-.066,-.097,.502,.434)
  for(let j=0;j<3;j++){
   const x=.16+.088*j,z=.31
   cyl(body,0x854626,x,.161,z,.048,.048,.28,8).rotation.x=PI*.5
   cyl(body,light,x,.161,z+.14,.039,.039,.01,8).rotation.x=PI*.5
  }
  pivot=[-.147,.34,.30];bulb=[.219,.438,.22,.56]
  cyl(body,lacquer,-.147,.34,.22,.023,.031,.29,7).rotation.x=PI/2
  for(let s of [-1,1])ring(moving,timberBrown,0,0,s*.05,.243,.019,36).rotation.x=0
  for(let j=0;j<12;j++){
   let g=group(moving,0,0,0);g.rotation.z=j*PI/6
   box(g,0xdea351,0,.233,0,.084,.042,.142)
   if(j%2===0)box(g,lacquer,0,.124,0,.024,.24,.04)
  }
  poly(moving,gold,0,0,.05,.067,.067,.043);lamp(.218,.436,.22)
 }else if(kind===9){
  terrace(.695)
  for(let i=0;i<17;i++){
   const a=i*2.4,x=-.081+cos(a)*.234,z=-.046+sin(a)*.236
   poly(body,[stone,0x6c7667,0xb0b6a5][i%3],x,.092,z,.122,.125+.13*sin(i*.71)**2,.115)
  }
  for(let i=0;i<6;i++){
   let a=i*2.4,p=cyl(body,i%2?0x52c6b6:0xbff5d6,-.19+.124*sin(a),.268,-.19+.124*cos(a),.026,.09,.29+.19*sin(i)**2,5)
   p.rotation.z=.34*sin(i)
  }
  pier(.117,.584,-.103,.984,.059,lacquer)
  timber(body,timberBrown,V(.12,.45,-.1),V(-.272,.141,.223),.036)
  timber(body,timberBrown,V(.12,.45,-.1),V(.356,.141,-.311),.036)
  pivot=[.117,.873,-.103]
  box(moving,light,0,0,.074,.11,.089,.957)
  for(let s of [-1,1])timber(moving,timberBrown,V(0,.206,0),V(0,.043,s*.4),.021)
  cyl(moving,0x4c4330,0,-.154,.467,.009,.009,.333,6)
  mesh(moving,gem,0x3c8077,0,-.36,.467,.12,.124,.106)
  box(moving,stone,0,-.094,-.316,.174,.15,.168)
  bulb=[-.16,.37,-.043,.6]
 }else if(kind===10){
  terrace(.711)
  for(let i=0;i<4;i++){
   const x=.209*cos(i*PI/2+.785),z=.209*sin(i*PI/2+.785)
   pier(x,.48,z,.80,.032,lacquer)
   timber(body,timberBrown,V(x,.19,z),V(-x,.68,-z),.019)
  }
  roof(0,.87,0,.65,.525)
  cyl(body,tile,0,.72,0,.354,.284,.089,8)
  pier(0,1.167,0,.54,.018)
  pivot=[0,1.423,0]
  for(let s of [-1,1])lamp(.242*s,.671,.186)
  for(let j=0;j<9;j++)box(moving,j%4===0?ivory:0xe4421f,.027+j*.055,.032*sin(j*.69),.039*cos(.58*j),.059,.152-j*.008,.018)
  poly(body,gold,0,1.48,0,.041,.061,.04)
  bulb=[.231,.659,.18,.57]
 }else if(kind===11){
  terrace(.68)
  makePagoda(body,0,.073,0,.433,2)
  pivot=[0,1.336,0];bulb=[0,1.345,0,.73]
  ring(moving,gold,0,0,0,.27,.013,46).rotation.x=.36
  ring(moving,0x4fbcac,0,0,0,.234,.012,36).rotation.z=.689
  for(let j=0;j<5;j++){
   const a=j*tau/5
   poly(moving,ivory,.269*cos(a),.25*sin(a),.097*sin(a),.034,.041,.03)
  }
  mesh(moving,gem,0xffbd36,0,0,0,.121,.121,.121)
 }else{
  for(let j=0;j<4;j++)cyl(body,[stone,jade,gold,tile][j],0,-.031+j*.083,0,.454-j*.042,.486-j*.042,.114,10)
  for(let i=0;i<8;i++){
   const a=i*PI*.25
   pier(.358*cos(a),.294,.358*sin(a),.228,.029,lacquer)
  }
  for(let s of [-1,1]){
   let p
   for(let j=0;j<=23;j++){
    const a=j*.146-.83,r=.182+.098*sin(j*.13),q=V(s*r*cos(a),.28+j*.026,s*r*sin(a))
    if(p)timber(body,j%3?0x19766b:0xe5ad58,p,q,.031+.0021*j)
    if(j%2===0)poly(body,gold,q.x*1.23,q.y+.067,q.z*1.23,.036,.086,.023)
    p=q
   }
   mesh(body,gem,0x284964,p.x,p.y,p.z,.121,.106,.117)
   for(let t of [-1,1])timber(body,gold,p,V(p.x+s*.119,p.y+.201,p.z+t*.064),.023,.003)
  }
  pivot=[0,1.061,0];bulb=[0,1.065,0,.94]
  mesh(moving,gem,0x66ebc4,0,0,0,.142,.142,.142)
  ring(moving,gold,0,0,0,.226,.012,40).rotation.x=.81
 }
 return {body:bakeParts(body),moving:moving.children.length?bakeParts(moving):null,bulb,pivot}
}
const workTags=OceanRules.works.map(w=>w[4])
function improveVisual(m,rank,kind){
 if(rank<2)return
 m.scale.setScalar(1+.072*(rank-1))
 const hue=rank===2?0xffd690:0x7af9db
 for(const s of [-1,1]){
  const x=s*.399
  cyl(m,0x7c3824,x,.298,-.323,.011,.018,.72,6)
  box(m,rank===3?0x238976:0xcc4326,x,.428,-.318,.104,.318,.016)
  poly(m,hue,x,.652,-.32,.032,.065,.032)
  for(let i=0;i<rank;i++)poly(m,gold,x,.513-i*.078,-.299,.028,.033,.01)
 }
}

