// Miniature buildings. Reuse one baked shell for every instance of a kind and rank.
// The moving assemblies stay separate so a wind vane can turn without moving its plinth.
const lotStages=[
 ['渔火门','双檐船楼'],['木料架','水磨阁'],['玉石台','矿晶塔'],['飞桥廊','重檐驿'],['观星台','斗星阁'],['云柱','日月相环'],
 ['晒盐棚','引水高架'],['晾锦架','织霞楼'],['竹茶廊','春茶阁'],['副窑','琉璃烟囱'],['外仓','层仓'],['花灯街','彩楼'],['修船架','龙骨棚'],['花墙院','合院阁'],
 ['砗磲架','明珠亭'],['漆坛廊','枫林阁'],['嵌珠廊','镶金宝阁'],['观风台','候风环'],['税关门','海关楼'],['鸟栖架','凤巢亭']
]
const stageShells=new Map()
function harborArchitecture(k,l,base){
 const key=k*10+l
 if(stageShells.has(key))return stageShells.get(key)
 const wall=new T.Group(),rotor=new T.Group(),ink=0x1b4245,jade=0x28766a,red=0xa23526,orange=0xea5b2b,ivory=0xffe7ad,
  wood=0x79452b,amber=0xf6bf5f,glaze=0x51c7b6,blue=0x306583,pearl=0xfff2e9,violet=0xab739c,honey=0xc78a4f
 const sm=(p,c,x,y,z,w,h,d=w)=>mesh(p,gem,c,x,y,z,w,h,d)
 const post=(x,z,h,w=.022,c=red,y=.07)=>{
  cyl(wall,c,x,y+h*.5,z,w,w*1.18,h,7)
  for(const a of [.044,h-.04])cyl(wall,gold,x,y+a,z,w*1.4,w*1.4,.02,7)
 }
 function lantern(x,y,z,c=orange,s=1){
  cyl(wall,wood,x,y+.081*s,z,.006,.006,.115*s,5)
  sm(wall,c,x,y,z,.046*s,.063*s)
  for(const d of [-1,1])cyl(wall,amber,x,y+d*.053*s,z,.033*s,.03*s,.015,7)
  cyl(wall,red,x,y-.098*s,z,.007,.013,.068*s,5)
 }
 function roof(x,y,z,w,d,c=jade){
  const g=group(wall,x,y,z),h=.21*w
  box(g,amber,0,-.02,0,w,.032,d)
  for(let s of [-1,1]){
   for(let i=0;i<4;i++){
    const u=i*.25,v=u+.25,a=h*(1-u)**1.64,b=h*(1-v)**1.64
    box(g,i===3?ink:c,0,(a+b)*.5,s*d*(u+v)*.25,w*(.86+.15*v),.041,d*.14).rotation.x=s*Math.atan((a-b)/(d*.125))
   }
   for(let i=-3;i<=3;i++)timber(g,c,V(i*.113*w,h,0),V(i*.15*w,.016,s*d*.5),.012,.016,6)
   timber(g,ink,V(0,h,0),V(s*w*.49,h+.034,0),.036,.018,7)
   poly(g,gold,s*w*.468,h+.06,0,.023,.043,.021)
   for(const j of [-1,1]){
    timber(g,ink,V(j*w*.36,h*.82,0),V(j*w*.557,.098,s*d*.55),.022,.025,6)
    timber(g,gold,V(j*w*.37,.002,s*d*.477),V(j*w*.555,.094,s*d*.55),.014,.01,5)
   }
  }
 }
 function room(x,y,z,w,d,h,col=jade){
  box(wall,ivory,x,y+h*.5,z,w,h,d)
  box(wall,red,x,y,z,w+.05,.079,d+.06)
  for(const s of [-1,1]){
   for(const j of [-1,1])post(x+s*w*.48,z+j*d*.5,h,.019,red,y)
   const front=z+s*(.5*d+.014)
   box(wall,ink,x,y+h*.54,front,w*.75,h*.64,.031)
   box(wall,amber,x,y+h*.54,front+s*.015,w*.7,h*.53,.012)
   for(let i=-2;i<=2;i++)box(wall,red,x+i*.125*w,y+h*.54,front+s*.023,.012,h*.59,.017)
   box(wall,wood,x+s*(.5*w+.012),y+h*.45,z,.025,h*.51,d*.6)
   for(let j=-1;j<=1;j++)box(wall,amber,x+s*(.5*w+.027),y+h*.45,z+j*d*.145,.01,h*.37,d*.096)
  }
  roof(x,y+h+.04,z,w+.19,d+.19,col)
 }
 function barrel(x,z,y=.092,c=red,s=.084){
  cyl(wall,c,x,y+s*.87,z,s,s*.82,s*1.7,9)
  for(let i of [.16,1.44])cyl(wall,gold,x,y+s*i,z,s*1.04,s*1.04,.014,9)
  cyl(wall,wood,x,y+s*1.78,z,s*.88,s,.026,8)
 }
 function branch(x,z,h,col){
  timber(wall,wood,V(x,.08,z),V(x+.03,h,z),.037,.018)
  for(let i=0;i<6;i++){
   const a=i*2.4,r=.117*(1-i*.138),xx=x+r*cos(a),zz=z+r*sin(a),yy=h+.041*i-.066
   timber(wall,wood,V(x+.016,h-.155,z),V(xx,yy,zz),.013,.011)
   poly(wall,col[i%3],xx,yy,zz,.136-i*.009,.086,.114).rotation.y=a
  }
 }
 function shell(p,x,y,z,s=1){
  const g=group(p,x,y,z);g.scale.setScalar(s)
  for(let j=0;j<2;j++){
   const half=group(g,0,0,-.065);half.rotation.x=j?-1.08:.19
   for(let i=-3;i<=3;i++){
    const f=group(half,0,0,0);f.rotation.y=i*.29
    sm(f,i%2?violet:0xf9c5bb,0,0,.092,.038,.032,.119)
    sm(f,i%2?pearl:0xfadbc3,0,.017,.097,.03,.023,.107)
   }
  }
  sm(g,pearl,0,.095,.059,.069,.07)
  sm(g,glaze,.041,.09,.08,.03,.022)
 }
 function embankment(x,z,w,d){
  box(wall,ink,x,.113,z,w,.075,d);box(wall,0x4ab6ad,x,.156,z,w-.043,.025,d-.044)
  for(const s of [-1,1])box(wall,honey,x,.168,z+s*(d/2-.011),w,.049,.034)
  for(let i=0;i<4;i++)box(wall,0xd0fff1,x+.207*sin(i*4),.172,z+d*.29*cos(i*1.43),w*.139,.01,.019)
 }
 // The original port and craft silhouettes are preserved as the ground floor.
 let pivot=base?.pivot,bulb=base?.bulb,motion=base?.moving
 if(base)mesh(wall,base.body,cutMat,0,0,0)
 else{
  box(wall,0x6f6453,0,-.092,0,.817,.272,.771)
  for(let i=-4;i<=4;i++)box(wall,i%2?0xbf8d5b:0xd6a971,.092*i,.056,0,.089,.058,.802)
  for(let j of [-1,1])box(wall,ink,.411*j,.065,0,.034,.07,.82)
  bulb=[-.293,.446,.31,.68]
  if(k===21){
   embankment(0,.072,.791,.628)
   for(let j of [-1,1]){
    post(j*.307,-.194,.525,.025,wood)
    shell(wall,.227*j,.239,.136,.78)
   }
   box(wall,ink,0,.592,-.193,.743,.054,.061)
   for(let i=-2;i<=2;i++){
    cyl(wall,ivory,i*.112,.437,-.179,.005,.005,.3,5)
    for(let j=0;j<4;j++)sm(wall,[pearl,0xb5f5e6,0xffd2bc][(i+2+j)%3],i*.112,.297+.064*j,-.179,.029,.033)
   }
   pivot=[0,.344,.018];shell(rotor,0,0,0,1.06);bulb=[0,.448,.105,.68]
  }else if(k===22){
   for(const s of [-1,1]){
    const x=s*.18
    branch(x,-.155,.532+s*.067,[0xc44321,0xe67a21,0xeca133])
    for(let i=0;i<3;i++)timber(wall,ivory,V(x-.027,.26+i*.048,-.13),V(x+.056,.24+i*.048,-.133),.009)
    cyl(wall,ink,x,.236,-.099,.068,.044,.069,9)
    barrel(x,.209,.094,s<0?red:ink,.104)
   }
   pivot=[.182,.234,-.107];sm(rotor,red,.008,0,.071,.017,.04)
   lantern(-.34,.338,.166);bulb=[-.34,.338,.166,.63]
  }else if(k===23){
   room(.036,.12,-.145,.514,.317,.362,blue)
   box(wall,wood,0,.191,.247,.751,.157,.221)
   for(let j=-1;j<=1;j++){
    box(wall,ink,.236*j,.291,.232,.209,.104,.145)
    box(wall,gold,.236*j,.332,.232,.219,.021,.149)
    box(wall,red,.236*j,.362,.232,.216,.043,.153)
    box(wall,glaze,.236*j,.315,.316,.063,.063,.022).rotation.z=.78
   }
   lantern(-.315,.466,.137)
   pivot=[.024,.615,.119];box(rotor,ink,0,0,0,.255,.255,.033).rotation.z=.785
   for(let j=0;j<6;j++)sm(rotor,j%2?pearl:glaze,.064*cos(j*1.047),.064*sin(j*1.047),.033,.028,.055,.018).rotation.z=j*1.047-1.57
   sm(rotor,gold,0,0,.037,.043,.042,.027)
  }else if(k===24){
   for(let j=0;j<3;j++)cyl(wall,[ink,honey,red][j],0,.106+j*.062,0,.386-j*.05,.404-j*.05,.078,8)
   for(let s of [-1,1])for(let t of [-1,1])timber(wall,red,V(.21*s,.19,.21*t),V(.12*s,.831,.12*t),.042,.031)
   cyl(wall,ink,0,.776,0,.301,.21,.108,8)
   cyl(wall,amber,0,.839,0,.321,.321,.041,8)
   cyl(wall,wood,0,1.01,0,.018,.031,.326,8);pivot=[0,1.075,0]
   box(rotor,gold,0,0,0,.749,.029,.033)
   for(let s of [-1,1]){
    box(rotor,orange,.309,s*.054,0,.17,.052,.034).rotation.z=s*.689
    box(rotor,glaze,-.234,s*.059,0,.158,.098,.034).rotation.z=-s*.31
   }
   sm(rotor,orange,0,.089,0,.061,.092);bulb=[0,1.16,0,.74]
  }else if(k===25){
   room(0,.121,-.107,.591,.354,.44,red)
   for(const s of [-1,1]){
    post(s*.327,.257,.451);lantern(s*.327,.381,.276)
    for(let i=0;i<4;i++)box(wall,amber,s*.168,.122+i*.035,.293,.106,.031,.078).rotation.y=i*.2
   }
   pivot=[.01,.536,.302]
   box(rotor,wood,0,0,0,.452,.022,.022)
   for(const s of [-1,1]){
    for(const j of [-1,1])timber(rotor,gold,V(s*.189,0,0),V(s*.189+j*.073,-.163,0),.005)
    cyl(rotor,amber,s*.189,-.17,0,.091,.04,.04,9)
   }
  }else{
   branch(-.229,-.09,.51,[0xffa58b,0xe5655f,0xfcc484])
   for(const s of [-1,1])post(.124+s*.102,-.096,.62,.026)
   room(.14,.391,-.094,.313,.282,.249)
   sm(wall,ink,.135,.493,.061,.064,.082,.023)
   box(wall,amber,.131,.399,.108,.245,.034,.17)
   embankment(0,.274,.64,.216)
   pivot=[.051,.321,.188]
   sm(rotor,ivory,0,0,0,.126,.075,.074);sm(rotor,ink,.078,.071,.005,.073,.069)
   sm(rotor,gold,.138,.076,.003,.055,.022,.025)
   for(let s of [-1,1])sm(rotor,jade,-.036,.026,s*.053,.104,.044,.049).rotation.z=-.371
   sm(rotor,red,-.144,.041,0,.111,.032,.054).rotation.z=-.37
   lantern(-.307,.384,.135)
  }
  motion=bakeParts(rotor)
 }
 if(l>1){
  // Bronze footing and railing connect new terraces to the same footprint.
  for(const s of [-1,1]){
   box(wall,amber,s*.42,.103,0,.025,.042,.822)
   for(let j of [-1,1])post(s*.397,j*.389,.186,.017,wood)
   box(wall,red,s*.399,.21,0,.022,.022,.792)
  }
  if([7,8,14,15,17,20,22,23,25,26].includes(k)){
   const config={7:[-.092,-.172,.706],8:[-.066,-.097,.71],14:[-.063,-.115,.639],15:[.074,-.117,.686],17:[-.016,-.079,.725],20:[.119,-.158,.685],22:[0,-.215,.653],23:[.036,-.145,.609],25:[0,-.107,.674],26:[.14,-.094,.755]}
   const [x,z,y]=config[k],tint=k===23?blue:k===25||k===22?red:jade
   if(l===3){
    room(x,y,z,k===26?.281:.368,.254,.252,tint)
    for(let j of [-1,1])lantern(x+j*.221,y+.19,z+.164,k%2?orange:glaze,.86)
    sm(wall,gold,x,y+.494,z,.037,.072)
   }
   if(k===14||k===15||k===25||k===23){
    const z=.368
    for(let j of [-1,1])post(j*.354,z,.538)
    box(wall,wood,0,.608,z,.78,.04,.034)
    for(let j=-2;j<=2;j++){
     const c=k===15?jade:k===14?[orange,glaze,ivory][(j+2)%3]:k===23?blue:red
     box(wall,c,j*.126,.547,z,.115,.127,.017)
     box(wall,gold,j*.126,.504,z+.012,.113,.013,.016)
    }
   }else if(k===20||k===26||k===22){
    for(let j of [-1,1]){
     post(.35*j,.329,.462)
     lantern(j*.351,.453,.338)
    }
    roof(0,.553,.31,.764,.232,k===22?red:jade)
   }else{
    for(let j=0;j<3;j++){
     if(k===8)cyl(wall,wood,.287,.276+j*.065,.282,.046,.046,.262,8).rotation.x=PI/2
     else barrel((k===17?.284:-.301),.294,.164+j*.129,j%2?red:wood,.068)
    }
    roof(.257,.684,-.053,.319,.441,k===17?blue:jade)
    post(.35,.115,.592)
   }
  }else if(k===9||k===11||k===12||k===24){
   const high=[9,11,12,24].indexOf(k),y=[.666,1.05,.858,.789][high]
   const rad=k===24?.354:.384
   for(let j=0;j<8;j++){
    const a=j*tau/8,x=rad*cos(a),z=rad*sin(a)
    post(x,z,.243,.017,ink,y-.205)
    if(j%2===1){
     post(x,z,y-.174,.018,k===12?glaze:wood)
     lantern(x,y-.221,z,k===9?glaze:orange,.796)
    }
   }
   ring(wall,gold,0,y,0,rad,.023,32)
   if(l===3){
    const h=[1.236,1.437,1.306,1.148][high]
    for(let s of [-1,1]){
     post(s*.343,-.223,h,.022)
     sm(wall,glaze,s*.343,h+.11,-.223,.054,.084)
    }
    ring(wall,amber,0,h,-.223,.341,.016,38).rotation.x=0
    for(let j=0;j<9;j++)sm(wall,j%2?glaze:ivory,.343*cos(j*PI/8),h+.343*sin(j*PI/8),-.223,.036,.042)
   }
  }else if(k===13||k===21){
   for(let j of [-1,1]){
    post(j*.359,-.24,.639)
    lantern(j*.347,.573,-.096,k===13?amber:pearl)
   }
   roof(0,.723,-.232,.804,.38,k===13?0x3b8183:blue)
   if(l===3){
    if(k===21)shell(wall,0,.971,-.208,1.281)
    else{
     for(let s of [-1,1])post(.273*s,-.232,.292,.023,wood,.794)
     box(wall,wood,0,1.088,-.241,.661,.082,.193)
     box(wall,glaze,0,1.126,-.241,.619,.025,.138)
     for(let j=-2;j<=2;j++)box(wall,ivory,j*.142,1.19,-.247,.071,.132,.015)
    }
   }
  }else if(k===16){
   for(let j=0;j<(l===3?2:1);j++){
    const x=j?-.298:.271,z=-.236
    cyl(wall,0x91442a,x,.373,z,.089,.158,.562,10)
    for(let a=0;a<4;a++)cyl(wall,a%2?ink:amber,x,.658+.083*a,z,.092,.096,.091,9)
   }
   if(l===3){
    cyl(wall,red,-.086,.959,-.066,.079,.099,.348,10)
    for(let i=0;i<4;i++)cyl(wall,i===1?glaze:amber,-.086,1.006+i*.056,-.066,.132-.009*i,.089,.047,9)
    roof(-.086,1.212,-.066,.4,.375,blue)
   }
  }else if(k===10||k===18||k===19){
   const h=k===10?.503:k===18?.826:.788
   for(let s of [-1,1]){
    for(let t of [-1,1])post(s*.358,t*.299,h)
    box(wall,wood,.352*s,h+.07,0,.054,.051,.683)
    lantern(s*.36,h-.073,.314,k===19?glaze:orange)
   }
   if(l===3){
    const y=k===10?.39:k===18?.808:1.067
    roof(0,y+.14,-.036,.811,k===19?.529:.696,k===18?red:jade)
    if(k===18)for(let i=-2;i<=2;i++)lantern(.136*i,.847,.332,i%2?amber:orange,.784)
    if(k===19)for(let s of [-1,1])post(.355*s,-.299,1.116)
   }
  }
 }
 const v={body:bakeParts(wall),moving:motion,bulb,pivot}
 stageShells.set(key,v)
 return v
}
function stageArchitecture(k,l=1){
 if(k<7||l===1&&k<21)return structure(k)
 return stageShells.get(k*10+l)||harborArchitecture(k,l,k<21?structure(k):null)
}
function newIndustryMotion(k,obj,t){
 if(k===21){obj.rotation.y=.4*sin(t);obj.position.y=.326+.035*sin(2.7*t)}
 if(k===22)obj.position.y=.252-.118*((t*.7)%1)
 if(k===23)obj.rotation.y=t*.62
 if(k===24)obj.rotation.y=(endless&&arch?-Guild.weather(arch.world.exchange)*PI/2:0)+sin(1.45*t)*.119
 if(k===25)obj.rotation.z=.128*sin(t*1.8)
 if(k===26){obj.position.y=.328+.137*max(0,sin(3.6*t))**6;obj.rotation.z=.157*sin(t*4)}
}
