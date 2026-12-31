// Miniatures share the jade tiles and vermilion joinery of the original port.
// Each lot has one static mesh, one articulated mesh and a lantern at dusk.
function townLot(kind){
 const body=new T.Group(),moving=new T.Group(),wood=0x81432b,iron=0x214143,honey=0xe9b261,
 red=0xb03924,ivory=0xffe1a1,green=0x277264,light=0x3f9a83,stone=0x858c80,verm=0xef5931
 let pivot=[0,0,0],bulb=[-.3,.42,.22,.5]
 function rod(a,b,r=.017,c=wood,p=body){return timber(p,c,V(...a),V(...b),r,r,6)}
 function keg(x,y,z,c=0xb26c3f,s=.08,p=body){
  cyl(p,c,x,y,z,s,.89*s,s*1.65,9)
  for(const j of [-1,1])cyl(p,j>0?honey:iron,x,y+j*.55*s,z,s*1.045,s*1.04,s*.16,9)
  cyl(p,ivory,x,y+.84*s,z,s*.81,s*.81,.012,9)
 }
 function tiles(x,y,z,w,d,h,c=green){
  const g=group(body,x,y,z)
  for(const s of [-1,1]){
   const eave=box(g,iron,0,0,s*d*.44,w*1.03,.055,.071)
   box(g,honey,0,-.031,s*d*.457,w*1.03,.018,.045)
   for(let i=0;i<3;i++){
    const u=(i+.5)/3,a=h*(1-u)**1.45
    box(g,i===2?c:green,0,a,d*.5*u*s,w*(.86+.15*u),.047,d*.19).rotation.x=s*Math.atan(2.9*h/d*(1-u)**.45)
   }
   for(let i=-4;i<=4;i++){
    const a=i*w*.105
    timber(g,c===green?light:c,V(a*.93,h+.016,0),V(a*1.15,.03,s*d*.5),.016,.022,6)
    poly(g,honey,a*1.15,.017,s*d*.5,.021,.019,.018)
   }
   for(const t of [-1,1]){
    timber(g,iron,V(t*w*.35,h*.86,0),V(t*w*.54,.073,s*d*.51),.033,.016)
    timber(g,honey,V(t*w*.42,.014,s*d*.45),V(t*w*.548,.089,s*d*.51),.017,.009)
   }
   timber(g,iron,V(0,h,0),V(w*.47*s,h*1.09,0),.044,.027)
   poly(g,gold,w*.465*s,h*1.19,0,.026,.052,.026)
  }
 }
 function hall(x,z,w,d,h=.39,c=green){
  const f=z+d*.5
  box(body,ivory,x,.072+h*.5,z,w,h,d)
  box(body,wood,x,.12,z,w+.032,.092,d+.031)
  for(let s of [-1,1]){
   for(let t of [-1,1])cyl(body,red,x+w*.5*s,h/2+.09,z+t*d/2,.021,.027,h,8)
   box(body,iron,x+s*w*.496,.138+h*.53,z,.023,h*.49,d*.69)
   for(let i=-2;i<3;i++)box(body,honey,x+s*w*.512,.142+h*.53,z+i*d*.12,.028,h*.42,.017)
  }
  box(body,wood,x,.079+h/2,f,w*.69,h,.029)
  box(body,0xffba48,x,.097+h*.62,f+.016,w*.58,h*.46,.016)
  for(let j=-2;j<=2;j++)box(body,red,x+j*w*.101,.109+h*.62,f+.029,.013,h*.56,.015)
  box(body,red,x,.109+h*.62,f+.039,w*.64,.02,.016)
  tiles(x,.102+h,z,w+.2,d+.23,.156,c)
 }
 function lantern(x,y,z){
  rod([x,y,z],[x,y+.12,z],.006)
  ball(body,verm,x,y,z,.048,.065,.048)
  for(let j of [-1,1])cyl(body,gold,x,y+j*.056,z,.032,.032,.012,7)
  cyl(body,red,x,y-.091,z,.005,.01,.061,5)
  bulb=[x,y,z,.6]
 }
 function banner(x,y,z,c){
  rod([x,.09,z],[x,y+.036,z],.012)
  rod([x-.032,y,z],[x+.16,y,z],.011,honey)
  pivot=[x+.078,y-.011,z]
  box(moving,c,0,-.11,0,.136,.22,.016)
  for(let j of [-1,1])box(moving,gold,0,-.11+j*.087,.01,.135,.012,.011)
  box(moving,ivory,0,-.106,.012,.065,.065,.013).rotation.z=PI*.25
  for(let i=-1;i<=1;i++)box(moving,red,.051*i,-.24,0,.026,.065,.021)
 }
 // The plinth extends below the mesh to keep the lots grounded on steep fills.
 box(body,0x716553,0,-.095,0,.804,.27,.751)
 for(let i=0;i<8;i++)box(body,i%2?0xd4ae7f:0xc49c70,0,.052,(i-3.5)*.1,.85,.055,.095)
 for(let s of [-1,1])box(body,stone,s*.409,.052,0,.046,.072,.818)
 if(kind===13){
  // Sun pans, glistening salt cones and a timber scoop wheel
  for(let i=0;i<2;i++)for(let j=0;j<2;j++){
   const x=i*.373-.189,z=j*.372-.18
   box(body,0x8a674e,x,.096,z,.368,.039,.36)
   box(body,[0x39aaa3,0x67cfc3,0xa5e6d7,0xe5f2de][i+2*j],x,.115,z,.326,.02,.317)
   for(let k=0;k<3;k++)box(body,0xe4fff2,x+.049*(k-1),.129,z+.091*cos(k*3),.108,.009,.018)
   if(j)for(let s of [-1,1])cyl(body,0xfffae4,x+s*.056,.173,z+s*.062,.013,.104,.117,9)
  }
  pivot=[-.149,.36,-.199]
  for(const s of [-1,1]){
   rod([-.15+.19*s,.105,-.086],[-.15,.387,-.086],.026)
   rod([-.15+.19*s,.105,-.313],[-.15,.387,-.313],.026)
   ring(moving,wood,0,0,s*.064,.19,.018,24).rotation.x=PI/2
  }
  for(let j=0;j<10;j++){
   const g=group(moving,0,0,0);g.rotation.z=j*tau/10
   box(g,honey,0,.21,0,.026,.063,.176)
   box(g,wood,0,.096,0,.019,.203,.021)
  }
  rod([-.15,.36,-.353],[-.15,.36,-.053],.031,honey)
  keg(.276,.189,-.248,red,.086);keg(.265,.174,-.058)
  lantern(.341,.38,-.225);rod([.341,.095,-.225],[.341,.51,-.225],.012)
 }else if(kind===14){
  hall(0,-.125,.61,.333,.411,0x334b67)
  for(const s of [-1,1])rod([s*.341,.09,.275],[s*.341,.524,.275],.021,wood)
  rod([-.398,.505,.275],[.398,.505,.275],.018,honey)
  pivot=[0,.511,.272]
  for(let i=0;i<4;i++){
   const c=[0xcd3d33,0xffbf58,0x2ba99c,0xb3485d][i],x=(i-1.5)*.151
   box(moving,c,x,-.144,0,.139,.289,.034)
   for(let j=0;j<3;j++)box(moving,i%2?red:ivory,x,-.052-j*.087,.02,.061,.061,.014).rotation.z=.785
   for(let j=-2;j<=2;j++)box(moving,honey,x+.026*j,-.307,0,.011,.066,.015)
  }
  lantern(-.331,.423,.09)
 }else if(kind===15){
  hall(.073,-.117,.51,.366,.421)
  for(let i=0;i<6;i++){
   const x=(i%3)*.233-.229,z=.182+floor(i/3)*.142
   box(body,wood,x,.119,z,.221,.091,.121)
   for(let j=0;j<5;j++)poly(body,j%2?0x58933a:0x96ba4e,x+.041*(j-2),.178+.02*sin(i*j),z+.022*cos(j*2),.063,.067,.085)
  }
  banner(-.345,.73,.107,0x1a6854);lantern(.293,.408,.146)
 }else if(kind===16){
  cyl(body,0x803f27,-.086,.232,-.066,.319,.334,.305,14)
  for(let j=0;j<4;j++)cyl(body,j%2?0xc67942:0xaa5531,-.086,.39+j*.06,-.066,.293-.057*j,.331-.057*j,.069,14)
  cyl(body,0x5e4134,-.086,.689,-.066,.078,.115,.271,9)
  for(let j=0;j<3;j++)cyl(body,stone,-.086,.66+j*.08,-.066,.1,.102,.031,9)
  box(body,iron,-.086,.217,.238,.312,.239,.092)
  pivot=[-.086,.109,.29];bulb=[-.086,.213,.324,.9]
  for(let j=-2;j<=2;j++)poly(moving,j%2?0xff6322:0xffc13b,j*.049,.068,.012,.047,.119-.016*abs(j),.038)
  for(let j=0;j<4;j++){
   const x=.274,z=.266-.201*j
   ball(body,j%2?0x75cdba:0x99e2d0,x,.174,z,.088,.094,.083)
   cyl(body,green,x,.263,z,.057,.038,.065,10)
   cyl(body,ivory,x,.293,z,.06,.06,.019,9)
  }
 }else if(kind===17){
  hall(-.016,-.079,.621,.418,.451,0x3d6568)
  for(let i=0;i<5;i++)keg((i%3-1)*.181,.158+floor(i/3)*.151,.257,i%2?0x985838:0xd59b56,.091)
  for(let j=0;j<3;j++)box(body,red,0,.573+j*.031,.053,.36-j*.04,.023,.022)
  banner(.226,.688,.23,0xba4827);lantern(-.33,.431,.131)
 }else if(kind===18){
  // Striped canopies, fruit piled in a row of trays
  for(let s of [-1,1]){
   for(let j of [-1,1])rod([s*.346,.077,j*.234],[s*.346,.552,j*.234],.024,red)
   for(let j=-4;j<=4;j++)box(body,j%2?ivory:verm,j*.092,.567,s*.162,.093,.047,.359).rotation.x=.391*s
   rod([s*.374,.673,0],[s*.374,.731,0],.019,honey)
  }
  rod([-.419,.658,0],[.419,.658,0],.026,iron)
  box(body,wood,0,.158,.158,.762,.15,.264)
  pivot=[0,.498,.334]
  for(let j=-4;j<=4;j++){
   box(moving,j%2?ivory:verm,.092*j,-.037,0,.092,.09,.026)
   for(let i=0;i<3;i++)poly(body,[0xffbb46,0xdf5026,0x8ca344][floor((j+4)/3)],j*.078,.251+.021*(i%2),.108+.06*i,.056,.062,.052)
  }
  lantern(-.32,.456,.234);lantern(.32,.456,.234)
 }else if(kind===19){
  for(let j=-3;j<=3;j++){
   const g=group(body,0,.148+.012*j*j,j*.116),d=.31-.014*j*j
   box(g,wood,0,0,0,2*d,.076,.104)
   for(let s of [-1,1])box(g,honey,s*d,.067,0,.04,.172,.103).rotation.z=-s*.371
  }
  for(let j=-1;j<=1;j++)box(body,red,0,.197,.139*j,.542,.037,.048)
  cyl(body,wood,-.304,.432,-.193,.028,.057,.728,8);pivot=[-.304,.712,-.193]
  rod([-.079,0,0],[.493,.204,0],.027,honey,moving)
  rod([0,.088,0],[.471,.198,0],.014,iron,moving)
  rod([.469,.19,0],[.469,-.196,0],.009,iron,moving)
  box(moving,wood,.469,-.193,0,.172,.144,.157)
  for(let j of [-1,1])box(moving,honey,.469+.048*j,-.191,0,.021,.154,.164)
  lantern(-.28,.604,-.172)
 }else{
  hall(.119,-.158,.414,.299,.455)
  hall(-.207,.079,.305,.309,.282,0x486883)
  for(let i=0;i<7;i++)cyl(body,wood,.396,.15,.069+.051*i,.014,.016,.135,6)
  for(let j=0;j<3;j++)poly(body,j%2?0xd36948:0x7a9d46,.249+.06*sin(j*3),.211+.048*j,.207+.049*cos(j*4),.116,.124,.113)
  pivot=[.131,.531,.067]
  for(let j=0;j<3;j++){const x=(j-1)*.094;ball(moving,verm,x,-.075,0,.037,.06,.041);cyl(moving,gold,x,-.139,0,.011,.013,.04,6)}
  bulb=[.131,.47,.103,.77]
 }
 return {body:bakeParts(body),moving:bakeParts(moving),pivot,bulb}
}
function townAnimate(k,g,m){
 const a=time*1.97+m.position.x
 if(k===13)g.rotation.z=-time*.77
 else if(k===16)g.scale.y=.85+.17*sin(a*5)+.078*cos(a*11)
 else if(k===19)g.rotation.y=-.82+.52*sin(a*.37)
 else g.rotation.x=-.19+.148*sin(a)+.09*sin(a*2.46)
}

// Port development remains on the island when a building is relocated.
const portStandard=[]
function standardModel(stage){
 if(portStandard[stage])return portStandard[stage]
 const root=new T.Group(),height=.87+stage*.115
 for(let s of [-1,1]){
  const x=s*.396
  cyl(root,0x633d28,x,height/2,-.28,.011,.023,height,6)
  cyl(root,gold,x,height,-.28,.038,.022,.052,8)
  poly(root,0xe75531,x,height+.049,-.28,.041,.072,.04)
  box(root,gold,x,height-.053,-.28,.223,.021,.021)
  const cloth=group(root,x,height-.061,-.277)
  for(let i=0;i<7;i++)box(cloth,[0,0xc2452b,0x1f7b74,0x305078][stage],0,-.023-i*.045,.019*sin(i*.83),.158,.05,.014)
  for(let i=0;i<stage;i++)box(cloth,0xffd177,0,-.063-i*.089,.019+.019*sin((1+i*2)*.83),.053,.053,.009).rotation.z=PI/4
  for(let j=-1;j<2;j++)box(cloth,0xff9b42,j*.054,-.337,0,.022,.071,.013)
  if(stage>=2)ball(root,0xf7652a,x,height-.43,-.267,.048,.061,.041)
 }
 if(stage>=3){
  for(let i=-3;i<=3;i++){
   const x=i*.103,y=height-.213+.012*i*i
   ball(root,i%2?0xf25926:0xffc452,x,y,-.268,.043,.062,.043)
   cyl(root,gold,x,y+.071,-.268,.009,.009,.064,6)
   box(root,0x6e4038,x,y+.091,-.268,.118,.011,.011).rotation.z=i*.212
  }
 }
 return portStandard[stage]=bakeParts(root)
}
