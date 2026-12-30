// Companion sculptures face +X like Jingwei. Body, fins, feet, ears, and tails
// are posed at their joints. Static pieces are fused before reaching the scene.
const spiritColors={gold:0xf5b744,ink:0x132a3a,red:0xd53f24,coral:0xfa7855,ivory:0xffe9ba,snow:0xfff5dd,teal:0x18776e,azure:0x247998}
function miniature(parent,x,y,z,fn){
 const model=new T.Group()
 fn(model)
 const m=solidColorMesh(parent,model)
 m.position.set(x,y,z);m.castShadow=true
 return m
}
function makeSpirit(index){
 const root=new T.Group(),body=group(root,0,0,0)
 const {gold:au,ink,red,coral,ivory,snow,teal,azure}=spiritColors
 const jade=0x46d2b8,rose=0xf68c86,fur=0xe66426,sea=0x174369
 const fork=[-1,1],tails=[],fins=[],legs=[],ears=[],eyes=[]
 const oval=(g,c,x,y,z,w,h,d=w)=>ball(g,c,x,y,z,w,h,d)
 function gaze(g,x,y,z,r,s,shy=0){
  const eye=miniature(g,x,y,z,p=>{
   for(const [n,c,offset]of [[1.18,ivory,0],[1,ink,.15],[.81,0x673723,.29],[.72,ink,.43]])
    oval(p,c,0,0,s*offset*r,r*n,r*n*1.13,r*.45)
   oval(p,snow,r*.29,r*.39,s*r*.83,r*.34,r*.34,r*.17)
   oval(p,au,-r*.33,-r*.42,s*r*.79,r*.15,r*.12,r*.16)
  })
  eye.rotation.y=s*shy;eyes.push(eye)
 }
 function bell(g,x,y,z,r){
  oval(g,au,x,y,z,r,r*.92)
  cyl(g,red,x,y+r*.76,z,r*.64,r*.86,r*.43,9)
  cyl(g,ink,x,y-r*.11,z,r*1.02,r*1.02,r*.12,11)
  oval(g,snow,x+r*.43,y+r*.41,z+r*.55,r*.186,r*.186)
 }
 function cloud(x,y,z){
  return miniature(root,x,y,z,g=>{
   oval(g,0x95dacf,0,0,0,.325,.036,.161)
   for(let i=0;i<7;i++){
    const r=.061+.038*sin(1.7*i)**2
    oval(g,i%2?snow:0xd7f5e5,-.267+.082*i,.026+.02*cos(3*i),.064*sin(i*3.54),r,.049,r)
   }
   for(const s of fork)silkStroke(g,au,[V(-.324,.072,.102*s),V(-.221,.025,.146*s),V(-.16,.049,.135*s),V(-.192,.078,.123*s)],.008)
   silkStroke(g,snow,[V(-.123,0,0),V(-.363,.061,0),V(-.425,.181,0),V(-.351,.162,0)],.026)
  })
 }
 let update=()=>{}
 if(index===1){
  const raft=cloud(0,-.229,0),head=group(body,.085,.132,0)
  miniature(body,0,0,0,g=>{
   oval(g,ivory,-.031,-.028,0,.186,.204,.162)
   oval(g,snow,.064,-.069,0,.123,.14,.133)
   oval(g,snow,-.219,.028,0,.082,.086)
   for(const s of fork){
    oval(g,ivory,-.085,-.122,.105*s,.121,.093,.089)
    oval(g,snow,.004,-.183,.131*s,.109,.037,.049)
    oval(g,rose,.081,-.178,.157*s,.026,.022,.022)
   }
   ring(g,red,.029,.048,0,.154,.034,26).rotation.z=.164
   bell(g,.185,.009,0,.044)
   silkStroke(g,red,[V(-.101,.064,-.05),V(-.234,.129,-.11),V(-.33,.064,-.129)],.023)
  })
  miniature(head,0,0,0,g=>{
   oval(g,snow,0,.018,0,.212,.184,.194)
   for(const s of fork){
    oval(g,ivory,.111,-.036,s*.102,.104,.101,.091)
    oval(g,0xffaa92,.133,-.028,s*.172,.048,.022,.016).rotation.y=s*.41
    silkStroke(g,0x803931,[V(.211,-.026,0),V(.214,-.049,.021*s),V(.203,-.041,.052*s)],.005)
   }
   oval(g,rose,.213,-.009,0,.016,.012,.019)
   ring(g,au,.188,.122,0,.038,.009,21).rotation.set(0,1.57,-.42)
   oval(g,red,.201,.118,0,.013,.021,.013)
  })
  for(const s of fork){
   gaze(head,.153,.038,s*.129,.032,s,.646)
   ears.push(miniature(head,-.04,.121,s*.068,g=>{
    oval(g,ivory,0,.166,0,.061,.212,.057)
    oval(g,rose,.043,.178,.006*s,.03,.158,.036)
    if(s===1){ring(g,au,0,.106,0,.064,.011,23);oval(g,jade,.009,.086,.062,.022,.032)}
   }))
   legs.push(miniature(body,.083,.012,.112*s,g=>oval(g,snow,.056,-.042,.008*s,.105,.049,.051)))
  }
  const pestle=miniature(body,.23,-.044,.05,g=>{
   cyl(g,0xa9683b,0,.046,0,.021,.019,.269,8)
   for(const s of fork)cyl(g,au,0,.044+s*.099,0,.025,.025,.026,8)
   oval(g,jade,0,.196,0,.042,.051)
  })
  miniature(root,.251,-.206,.063,g=>{
   cyl(g,teal,0,.072,0,.099,.058,.124,12);cyl(g,au,0,.14,0,.108,.107,.021,12)
   cyl(g,0x103d42,0,.154,0,.084,.084,.006,12)
  })
  update=(t,fly)=>{
   const hop=max(0,sin(t*3.7))**5
   body.position.y=.031+hop*.055;head.rotation.z=-.113+.13*sin(t*3.7)
   pestle.position.y=-.031+hop*.046+.039*sin(t*7.4);pestle.rotation.z=.19+.21*cos(t*3.7)
   ears.forEach((o,i)=>{o.rotation.set((i?1:-1)*(.275+.077*cos(t*3.7+i)),0,.27+fly*.67+.146*sin(t*3.7-i*.57))})
   legs.forEach((o,i)=>o.rotation.z=.12+.36*sin(t*7.4-i*.66))
   raft.rotation.z=.071*sin(t*2.13)
  }
 }else if(index===2){
  const tail=group(body,-.293,.036,0)
  miniature(body,0,0,0,g=>{
   loft(g,[[-.39,.021,.039,.041],[-.235,.026,.139,.156],[.048,.039,.223,.235],[.253,.013,.213,.194],[.377,.002,.144,.139],[.437,-.029,.032,.022]],sea)
   loft(g,[[-.279,-.012,.01,.012],[-.089,-.094,.072,.149],[.167,-.121,.107,.217],[.343,-.088,.095,.163],[.441,-.045,.025,.022]],0xa4eddc)
   for(const s of fork){
    silkStroke(g,au,[V(.441,-.023,0),V(.396,-.04,.108*s),V(.25,-.054,.198*s),V(.173,-.024,.221*s)],.009)
    for(let i=0;i<7;i++){
     const x=.196-i*.069
     oval(g,i%3?jade:au,x,.143+.031*sin(i*1.346),s*(.182-.012*i+.023*sin(i*1.2)),.018,.016,.011)
    }
    for(let i=0;i<4;i++)silkStroke(g,0x428f9a,[V(.31-.042*i,-.13,.15*s),V(.254-.038*i,-.179,.121*s),V(.239-.036*i,-.213,.048*s)],.005)
   }
   loft(g,[[-.227,.235,.004,.003],[-.172,.22,.045,.019],[-.116,.202,.045,.041],[-.031,.229,.002,.005]],azure,13)
   for(let j=-1;j<=1;j++)silkStroke(g,0x73ded5,[V(.014,.222,0),V(.026,.336,.071*j),V(.011,.324+.036*Number(!j),.114*j)],.013)
  })
  for(let s of fork){
   gaze(body,.262,.043,.197*s,.038,s,.224)
   fins.push(miniature(body,.04,-.044,.181*s,g=>{
    const f=group(g,0,0,0);f.rotation.y=-2.17*s
    loft(f,[[0,0,.045,.056],[.192,.024,.034,.083],[.351,.064,.012,.019],[.396,.106,.002,.002]],azure,15)
    silkStroke(f,au,[V(0,.031,0),V(.172,.059,-.046*s),V(.333,.085,-.017*s),V(.386,.102,0)],.007)
    for(let i=0;i<4;i++)oval(f,jade,.119+i*.045,.036+i*.01,.032*s,.019,.012)
   }))
   miniature(tail,0,0,0,g=>{
    oval(g,azure,-.158,.022,0,.211,.056,.06)
    const f=group(g,-.217,.021,0);f.rotation.y=-s*2.19
    loft(f,[[0,0,.044,.031],[.104,0,.056,.094],[.239,.023,.026,.048],[.33,.061,.006,.004]],0x37a6a5,13)
    silkStroke(f,au,[V(.023,.021,.029*s),V(.139,.035,.077*s),V(.321,.059,0)],.008)
   })
  }
  const drops=Array.from({length:6},(_,i)=>oval(body,0x78ede0,0,0,0,.017,.022))
  update=(t,fly)=>{
   const a=t*(3.8+fly)
   tail.rotation.z=.44*sin(a-.55);body.rotation.z=.093*cos(a)
   fins.forEach((o,i)=>o.rotation.x=(i?1:-1)*(.23+.46*sin(a+.37)))
   drops.forEach((d,i)=>{const v=(t*.94+i*.231)%1;d.position.set(.02-v*v*.205,.32+.217*sin(PI*v),(i%2?1:-1)*(.056+.214*v));d.scale.setScalar(.017*(1-v*v))})
  }
 }else if(index===3){
  const head=group(body,.254,.197,0)
  miniature(body,0,0,0,g=>{
   loft(g,[[-.316,.046,.032,.024],[-.173,.024,.124,.113],[.052,0,.151,.159],[.154,.051,.119,.114],[.233,.183,.074,.071]],teal,18)
   loft(g,[[-.172,-.022,.013,.027],[.03,-.071,.096,.129],[.164,.005,.098,.11],[.258,.129,.04,.051]],ivory,16)
   bell(g,.213,.008,0,.04)
   for(const s of fork)timber(g,au,V(.008,-.105,.067*s),V(-.116,-.173,.055*s),.017,.009)
  })
  miniature(head,0,0,0,g=>{
   oval(g,azure,0,.014,0,.13,.127,.132)
   oval(g,snow,.047,-.041,0,.106,.072,.109)
   loft(g,[[.107,.006,.046,.038],[.176,0,.026,.035],[.26,-.028,.006,.004]],au,14)
   for(let i=-1;i<=1;i++){
    silkStroke(g,au,[V(.042,.1,.027*i),V(-.088,.223,.054*i),V(-.23+.04*abs(i),.26,.114*i)],.009)
    oval(g,jade,-.221+.04*abs(i),.26,.112*i,.041,.024,.031)
   }
  })
  for(const s of fork){
   gaze(head,.054,.044,s*.115,.027,s,.24)
   fins.push(miniature(body,.077,.06,.119*s,g=>{
    for(let i=0;i<10;i++){
     const j=i/9
     const p=plume(g,i%2?teal:azure,i>6?au:jade,'wing',s,-.149*j,.034,0,.544-.215*j,.057,1.68)
     p.rotation.set(.77*s,-s*(1.83+j*1.25),-.12+j*.113,'YZX')
     const c=plume(g,0x52ceac,i%2?jade:au,'cover',s,-.106*j,.091,0,.297-.109*j,.049)
     c.rotation.copy(p.rotation)
    }
   }))
  }
  for(let i=-2;i<=2;i++)tails.push(miniature(body,-.194,.044,.038*i,g=>{
   const len=.742-.128*abs(i)
   plume(g,i%2?azure:teal,i%2?jade:au,'tail',i<0?-1:1,0,0,0,len,.062).rotation.y=PI
   for(const [r,c,h]of [[.064,au,.02],[.049,sea,.03],[.032,jade,.04]])
    oval(g,c,-len*.844,h,0,r,.021,r*.79)
  }))
  update=(t,fly)=>{
   const flap=sin(t*(5.7+fly*1.21))
   fins.forEach((o,i)=>o.rotation.x=(i?-1:1)*(.21+.69*flap))
   tails.forEach((o,i)=>o.rotation.set(0,(i-2)*.219,.12+.2*sin(t*3.64+i*.24)))
   head.rotation.y=.36*cos(t*2)
  }
 }else if(index===4){
  const raft=cloud(0,-.244,0),head=group(body,.165,.119,0)
  miniature(body,0,0,0,g=>{
   oval(g,fur,-.071,-.029,0,.227,.169,.164);oval(g,snow,.053,-.041,0,.138,.172,.153)
   ring(g,red,.079,.014,0,.147,.025,23).rotation.z=.384
   bell(g,.207,-.053,0,.032)
   for(let s of fork){
    oval(g,fur,-.137,-.109,.096*s,.117,.099,.093)
    oval(g,ivory,-.089,-.184,.079*s,.087,.038,.051)
   }
  })
  miniature(head,0,0,0,g=>{
   loft(g,[[-.188,.035,.041,.048],[-.092,.055,.165,.178],[.074,.061,.173,.189],[.154,.016,.101,.119],[.236,-.012,.017,.018]],fur)
   for(let s of fork){
    oval(g,snow,.072,-.012,.09*s,.137,.087,.114).rotation.z=.081
    for(let i=0;i<3;i++)loft(g,[[-.19,.063-i*.035,.002,.001],[-.066,.016-i*.031,.045,.035],[.097,-.023,.046,.03]],snow,13).position.z=s*(.177-i*.013)
    silkStroke(g,red,[V(.059,.117,.152*s),V(.031,.107,.179*s),V(-.019,.146,.176*s)],.011)
   }
   oval(g,snow,.167,-.018,0,.088,.06,.078)
   oval(g,ink,.244,.009,0,.024,.017,.025)
   oval(g,ivory,.131,.148,0,.037,.081,.041).rotation.z=.47
   oval(g,red,.157,.154,0,.022,.039,.019).rotation.z=.47
  })
  for(let s of fork){
   gaze(head,.116,.057,s*.155,.038,s,.489)
   ears.push(miniature(head,-.034,.111,s*.115,g=>{
    cyl(g,fur,0,.093,0,.007,.096,.243,5)
    cyl(g,red,.035,.094,0,.003,.065,.178,5)
    oval(g,snow,.019,.176,0,.027,.061,.022)
   }))
   legs.push(miniature(body,.097,-.055,.088*s,g=>{
    oval(g,fur,0,-.054,0,.047,.081,.043)
    oval(g,snow,.037,-.136,0,.071,.034,.043)
   }))
  }
  for(let i=-4;i<=4;i++){
   const len=.612-.041*abs(i)
   tails.push(miniature(body,-.157,-.045,.024*i,g=>{
    loft(g,[[-len,.101,.002,.002],[-len*.81,.047,.068,.064],[-len*.57,.021,.084,.076],[-len*.25,.014,.055,.049],[0,0,.035,.032]],i%2?0xd54922:fur,13)
    loft(g,[[-len-.034,.162,.001,.001],[-len*.946,.086,.046,.043],[-len*.786,.04,.075,.071],[-len*.652,.052,.052,.048]],snow,12)
    silkStroke(g,au,[V(-len*.711,.124,0),V(-len*.578,.108,.022),V(-len*.36,.068,.034)],.008)
   }))
  }
  update=(t,fly)=>{
   head.rotation.set(.072*sin(t*2),.24*sin(t*1.59),-.077+.089*cos(t*3))
   tails.forEach((o,j)=>{
    const i=j-4,d=abs(i),a=t*2.51+.624*i
    o.rotation.set(.147*sin(a),.249*i+.046*sin(a),-.965+.236*d+.125*cos(a)+fly*.22,'YZX')
   })
   ears.forEach((a,i)=>a.rotation.set((i?1:-1)*.42,0,.185+.19*max(0,sin(t*4-i))**7))
   legs.forEach((a,i)=>a.rotation.z=fly*.494*sin(t*7+i*PI));raft.rotation.z=.05*sin(t*2)
  }
 }
 function pose(t,fly=1){
  update(t,fly)
  for(const eye of eyes)eye.scale.y=1-.96*max(0,cos(t*2.45+index))**148
 }
 return {root,pose}
}

// Each slot attaches to an articulated joint, including the independent head turn.
// Decoration geometry is cached on its owner and shared between successive outfits.
const outfitPaint=[null,[0xcb3424,0xff9752,0xffdc83],[0x137878,0x54dbc6,0xa1f9e4],[0x648ec8,0xc0dbff,0xfff8dc],[0xf4821a,0xffda69,0xffeeaa],[0x673cb7,0xcc9aff,0x9efffa]]
function silkRibbon(group,s,color,edge,length){
 const geometry=new T.BufferGeometry(),rgb=[],idx=[],rows=24
 const pos=new T.BufferAttribute(new Float32Array((rows+1)*12),3)
 for(let i=0;i<=rows;i++)for(let j=0;j<4;j++){
  const c=new T.Color(!j||j===3||i===rows-2||i===rows-4?edge:color)
  rgb.push(c.r,c.g,c.b)
  if(i<rows&&j<3){const v=4*i+j;idx.push(v,v+1,v+4,v+1,v+5,v+4)}
 }
 geometry.setAttribute('position',pos);geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geometry.setIndex(idx)
 const m=mesh(group,geometry,cutMat,0,.084,s*.064)
 m.frustumCulled=false
 return (t,fly,bank)=>{
  const a=t*(3.35+fly*2.32)+s*.57
  for(let i=0;i<=rows;i++){
   const u=i/rows,phase=a-u*7.8
   const y=.034+.113*sin(PI*u)+u*(.107*sin(phase)-.139*(1-fly))+.06*u*bank*s
   const z=s*(.385+.288*fly)*u+.058*sin(phase+.88)*u
   const angle=.17+.832*sin(phase*.76+s*.44)
   for(let j=0;j<4;j++){
    const w=[-1,-.755,.755,1][j]*s*(.026+.025*sin(u*PI)+.005*u)
    pos.setXYZ(i*4+j,-length*u+.017*sin(phase)*u+(i===rows&&j===1?.065:0),y+w*sin(angle),z+w*cos(angle))
   }
  }
  pos.needsUpdate=true
 }
}
function ornament(owner,slot,k){
 const root=group([owner.head,owner.body,owner.tail][slot],0,0,0)
 if(!k)return {root,pose(){}}
 const [dye,tone,shine]=outfitPaint[k],au=0xf7bb4c,wire=0xffdc83
 const motion=[],sides=[-1,1]
 if(slot===0){
  miniature(root,0,0,0,g=>{
   for(const s of sides){
    // Follow the brow under the three swept-back plumes. The temple pin
    // connects both the crest setting and the independently swinging drop.
    silkStroke(g,au,[V(.313,.207,0),V(.277,.231,.05*s),V(.238,.242,.085*s),
     V(.167,.232,.147*s),V(.109,.227,.162*s),V(.056,.217,.169*s),V(.005,.20,.169*s)],.011)
    const branch=group(g,.101,.235,s*.184)
    branch.rotation.set(s*(k===2?.36:.23),-.091*s,.086)
    branch.scale.setScalar(.86)
    ball(branch,au,0,0,0,.04,.036,.036)
    if(k===5){
     const curve=[]
     for(let i=0;i<6;i++){
      const a=i*.789,p=V(-.043*i,.038+.123*sin(a*.711),s*(.03+.059*sin(a)))
      curve.push(p);mesh(branch,gem,i%2?shine:tone,p.x,p.y,p.z,.024,.034,.025)
      if(i%2===1)plume(branch,dye,tone,'flame',s,p.x,p.y,p.z,.203,.033,1.323).rotation.set(s*.81,-s*2.734,.762-.068*i,'YZX')
     }
     silkStroke(branch,shine,curve,.008)
    }else if(k===1){
     for(let i=0;i<5;i++){
      const a=i*tau/5
      ball(branch,i%2?0xff8d6b:0xe44535,.058*cos(a),.058*sin(a),.034*s,.056,.037,.024).rotation.z=a
     }
     for(let j=0;j<3;j++)plume(branch,0x155856,0x93c368,'tuft',s,-.033,.014,.017*s,.193-j*.029,.036,1.47).rotation.set(.81*s,-s*(PI-.211),.57-j*.423,'YZX')
     ball(branch,wire,0,0,.072*s,.04,.04,.03)
    }else if(k===2){
     const pts=[V(),V(-.072,.059,.031*s),V(-.132,.097,.098*s),V(-.201,.208,.083*s)]
     silkStroke(branch,tone,pts,.021)
     for(let i=0;i<3;i++){
      const a=pts[i],b=V(a.x-.07,a.y+.089,s*.097),c=V(a.x-.091,a.y+.114,s*.105)
      silkStroke(branch,dye,[a,b,c],.014)
      ball(branch,shine,c.x,c.y,c.z,.022,.024,.022)
     }
     ball(branch,wire,-.128,.095,.09*s,.036,.04,.04)
    }else if(k===3){
     const p=[]
     for(let j=0;j<=16;j++){
      const a=.4+j*4.45/16
      p.push(V(.11*cos(a),.105+.117*sin(a),s*.036))
      if(j>0)timber(branch,shine,p[j-1],p[j],.002+.024*sin(j*PI/17),.002+.024*sin((j+1)*PI/17),10)
     }
     silkStroke(branch,au,[V(),V(.008,.048,s*.038),V(.008,.106,s*.044)],.006)
     ball(branch,tone,.008,.106,.044*s,.046,.046,.042)
     for(let i=0;i<3;i++)ball(branch,shine,.065+i*.027,.104+i*.041,.062*s,.011,.013,.01)
    }else{
     for(let i=0;i<4;i++){
      const a=.146+i*.384
      const p=plume(branch,dye,shine,'flame',s,-.057,.006,s*.024,.223+i*.023,.039,1.232)
      p.rotation.set(.935*s,-s*(PI-.285),a,'YZX')
     }
     ring(branch,au,0,.054,s*.058,.072,.012,24).rotation.x=0
     ball(branch,0xff711d,0,.054,s*.061,.059,.059,.037)
    }
    ball(g,tone,.005,.20,s*.177,.026,.032,.027)
   }
   ball(g,au,.309,.211,0,.039,.052,.045).rotation.z=.68
   mesh(g,gem,dye,.325,.223,0,.035,.043,.03).rotation.z=.68
  })
  for(const s of sides){
   const tassel=miniature(root,.005,.20,s*.2,g=>{
    cyl(g,au,0,-.046,0,.005,.006,.092,6)
    ball(g,shine,0,-.049,0,.017,.019,.019)
    mesh(g,gem,tone,0,-.117,0,.022,.046,.021)
   })
   motion.push((t,fly)=>{tassel.rotation.z=-.16-.184*cos(4.3*t+s)-.68*fly;tassel.rotation.x=-s*(.51-.18*fly)})
  }
 }else if(slot===1){
  miniature(root,0,0,0,g=>{
   for(const s of sides){
    const path=[V(.061,.152,s*.183),V(.099,.089,s*.214),V(.139,.032,s*.226),V(.187,-.023,s*.221),
     V(.238,-.062,s*.20),V(.294,-.096,s*.158),V(.338,-.107,s*.113),V(.36,-.114,s*.077),V(.377,-.12,0)]
    silkStroke(g,dye,path,.023,28)
    silkStroke(g,wire,path.map(v=>v.clone().add(V(.011,.017,.006*s))),.006,28)
    for(const v of path.slice(5,8))ball(g,shine,v.x+.015,v.y+.009,v.z+.011*s,.016,.017,.016)
   }
  })
  const brooch=miniature(root,.397,-.115,0,g=>{
   const med=group(g,.012,-.012,0)
   med.rotation.y=PI*.5
   ring(med,au,0,0,0,.068,.014,26).rotation.x=0
   if(k===1||k===4||k===5){
    for(let j=0;j<8;j++){
     const a=tau*j/8
     mesh(med,gem,k===1?dye:tone,.083*cos(a),.083*sin(a),-.007,k===1?.039:.054,.022,.019).rotation.z=a
    }
   }
   if(k!==3)ball(med,dye,0,0,.005,.058,.058,.036)
   ring(med,shine,0,0,.024,.042,.011,24).rotation.x=0
   if(k!==3)ball(med,tone,0,0,.041,.035,.035,.023)
   for(const s of [-1,0,1]){
    const h=.084-.023*abs(s),xx=.034*s
    cyl(med,wire,xx,-.061-h*.49,0,.005,.005,h,6)
    ball(med,shine,xx,-.064-h,0,.013,.019,.012)
    cyl(med,dye,xx,-.109-h,0,.008,.018,.061,8)
   }
  })
  brooch.scale.setScalar(.79)
  motion.push((t,fly,bank)=>{brooch.rotation.z=-.58-.087*fly+.065*sin(4.4*t);brooch.rotation.x=.064*sin(2*t)+.24*bank})
 }else{
  for(const s of sides){
   if(k===5)motion.push(silkRibbon(root,s,0x6e50b9,shine,1.449))
   if(k<3)motion.push(silkRibbon(root,s,dye,shine,k===1?1.32:1.548))
   else{
    for(let j=0;j<3;j++){
     const len=(k===3?1.12:1.39)-j*.13
     const piece=miniature(root,-.081,.047,s*.043,g=>{
      plume(g,dye,tone,'tail',s,0,0,0,len,.071,1.317).rotation.y=PI
      for(const [r,col,h]of [[.069,wire,.021],[.053,0x11414b,.036],[.031,shine,.042]])ball(g,col,-len*.828,h,0,r*1.34,.016,r*.812)
      silkStroke(g,shine,[V(-.14,.024,0),V(-len*.4,.055,0),V(-len*.732,.051,0)],.006)
     })
     motion.push((t,fly,bank)=>{
      piece.rotation.set(bank*.187,s*(j+1)*(.193+.063*fly),-.103+.096*sin(t*3+j*.47)+bank*s*.106,'YZX')
     })
    }
   }
   const knot=miniature(root,-.087,.082,s*.089,g=>{
    ring(g,tone,0,0,0,.048,.015,21).rotation.x=-.754*s
    ball(g,wire,.041,0,-s*.021,.033,.027,.035)
   })
   knot.rotation.y=-s*.7
  }
 }
 return {root,pose(t,fly,bank){for(const f of motion)f(t,fly,bank)}}
}
function dressBird(owner,wear,t,fly,bank){
 const library=owner.finery??=new Map()
 const pattern=wear[0]*36+wear[1]*6+wear[2]
 if(pattern!==owner.dressed){
  for(const part of library.values())part.root.visible=false
  owner.activeFinery=wear.map((k,i)=>{
   const id=i*6+k
   if(!library.has(id))library.set(id,ornament(owner,i,k))
   const p=library.get(id);p.root.visible=true;return p
  })
  owner.dressed=pattern
 }
 for(const p of owner.activeFinery)p.pose(t,fly,bank)
}
const travellingCourt=group(scene,0,0,0),travellers=[]
function flightCompanion(t,fly,bank,snap=false){
 const guild=Wardrobe.current(),j=guild.friend
 dressBird(bird,guild.wear,t,fly,bank)
 helper.pivot.visible=!j&&(Wardrobe.chosen()||(endless?arch.m.grove:plants.length)>=3)
 travellingCourt.visible=j!==0
 if(!j)return
 const pet=travellers[j]??=makeSpirit(j)
 if(pet.root.parent!==travellingCourt){
  travellingCourt.clear();travellingCourt.add(pet.root);snap=true
 }
 const a=bird.pivot.rotation.y,side=.634+.217*fly,k=-.628-.484*fly
 const x=birdPos.x+cos(a)*k-sin(a)*side,z=birdPos.z-sin(a)*k-cos(a)*side
 const y=max(birdPos.y+.916+.371*fly+.097*sin(2.82*t+j),H(x,z)+.353)
 const pos=travellingCourt.position
 if(snap||hypot(pos.x-x,pos.z-z)>2||prefs.calm)pos.set(x,y,z)
 else pos.lerp(V(x,y,z),.14)
 pet.root.scale.setScalar(j===3?.694:j===2?.777:.746)
 pet.root.rotation.set(.362*bank,a+.13*sin(t*2.221),.031*sin(t*2.867),'YZX')
 pet.pose(prefs.calm?0:t,fly)
}

// A single extra renderer is reused for every catalogue preview. Its animation
// loop ends as soon as the page changes, even if the player presses Escape.
const Atelier=(()=>{
 let gl=null,hen=null,sparrow=null,requestId=0
 const stage=new T.Scene(),lens=new T.OrthographicCamera(-2,2,1,-1,.02,50),pivot=group(stage,0,0,0)
 const sun=new T.DirectionalLight(0xffeed6,2.36),edge=new T.DirectionalLight(0xffe3ae,1.65)
 sun.position.set(4,6,4);edge.position.set(-4,2,-2)
 stage.add(new T.HemisphereLight(0xfff8eb,0xbdc8cf,1.92),sun,edge)
 const friends=[]
 // Store the triangle and barycentric coordinates instead of a fixed world
 // point. Even the moving tips of the wings remain under the original pin.
 function pinAt(e,canvas){
  const r=canvas.getBoundingClientRect(),x=2*(e.clientX-r.left)/r.width-1,y=1-2*(e.clientY-r.top)/r.height
  const ray=new T.Raycaster(),meshes=[]
  ray.setFromCamera({x,y},lens)
  pivot.traverseVisible(m=>{if(m.isMesh)meshes.push(m)})
  const hit=ray.intersectObjects(meshes,false)[0]
  if(!hit)return null
  const {object:m,face:{a,b,c}}=hit
  const v=V(),w=T.Triangle.getBarycoord(m.worldToLocal(hit.point),m.getVertexPosition(a,V()),m.getVertexPosition(b,V()),m.getVertexPosition(c,V()),V())
  return {x,y,locate(){
   return m.getVertexPosition(a,V()).multiplyScalar(w.x)
    .addScaledVector(m.getVertexPosition(b,v),w.y).addScaledVector(m.getVertexPosition(c,v),w.z).applyMatrix4(m.matrixWorld)
  }}
 }
 // Pull back only when the pinned silhouette would leave the panel. At an
 // extreme edge, allow the pin to slide rather than shrinking to a speck.
 function pinView(pin,r,y,ratio,flying){
  pivot.updateMatrixWorld(true)
  const point=pin.locate(),q=V(),box=new T.Box3()
  pivot.traverseVisible(m=>{
   if(!m.isMesh)return
   const count=m.geometry.attributes.position.count,step=max(1,floor(count/1100))
   for(let i=0;i<count;i+=step)box.expandByPoint(m.getVertexPosition(i,q).applyMatrix4(m.matrixWorld))
  })
  box.expandByScalar(.036*r)
  if(flying){
   // A wing may be tucked now but fully extended just after release.
   box.expandByPoint(q.set(-.93*r*ratio,y-.93*r,0))
   box.expandByPoint(q.set(.93*r*ratio,y+.93*r,0))
  }
  const {min:lo,max:hi}=box
  const span=max(r,(point.x-lo.x)/(ratio*max(.01,1+pin.x)),(hi.x-point.x)/(ratio*max(.01,1-pin.x)),
    (point.y-lo.y)/max(.01,1+pin.y),(hi.y-point.y)/max(.01,1-pin.y))
  const h=min(1.31*r,span),w=h*ratio
  const dx=clamp(point.x-w*pin.x,hi.x-w,lo.x+w),dy=clamp(point.y-h*pin.y,hi.y-h,lo.y+h)
  return {dx,dy:dy-y,scale:h/r}
 }
 function orbit(host,defaults,painter){
  cancelAnimationFrame(requestId)
  if(!gl){
   gl=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:false})
   gl.setClearColor(0x102c36,0)
   gl.domElement.title='拖动绕选中位置旋转，双击复位'
   gl.domElement.setAttribute('aria-label','拖动绕选中位置旋转，方向键调整角度，双击或按 Home 复位')
   gl.domElement.tabIndex=0
  }
  const canvas=gl.domElement
  host.appendChild(canvas)
  let {yaw,pitch}=defaults,drag=null,stamp=performance.now(),previous=-1,width=0,height=0
  let pin=null,view=null,subject=null
  function reset(){yaw=defaults.yaw;pitch=defaults.pitch;drag=pin=view=null}
  canvas.onpointerdown=e=>{
   if(drag||!e.isPrimary)return
   canvas.setPointerCapture(e.pointerId)
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch,hit:pinAt(e,canvas)}
  }
  canvas.onpointermove=e=>{
   if(drag?.id!==e.pointerId)return
   yaw=drag.yaw+(e.clientX-drag.x)*.014;pitch=clamp(drag.pitch-(e.clientY-drag.y)*.009,-.18,1.17)
   pin=drag.hit
   if(!pin)view=null
  }
  canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>{
   if(drag?.id===e.pointerId)drag=null
  }
  canvas.onkeydown=e=>{
   if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key))return
   e.preventDefault();e.stopPropagation()
   drag=pin=view=null
   if(e.key==='Home')return reset()
   if(e.key==='ArrowLeft'||e.key==='ArrowRight')yaw+=e.key==='ArrowLeft'?-.24:.24
   else pitch=clamp(pitch+(e.key==='ArrowUp'?.15:-.15),-.18,1.17)
  }
  canvas.ondblclick=reset
  function paint(now){
   if(!host.isConnected||!panel.open||canvas.parentNode!==host)return
   requestId=requestAnimationFrame(paint)
   if(now-previous<(drag?20:prefs.low?72:33))return
   previous=now
   const w=host.clientWidth,h=host.clientHeight
   if(!w||!h)return
   if(width!==w||height!==h){
    drag=pin=view=null
    width=w;height=h;gl.setPixelRatio(min(prefs.low?1:max(1.45,devicePixelRatio),2));gl.setSize(w,h,false)
   }
   const t=prefs.calm?.55:(now-stamp)*.001
   const [r,y,key,flying]=painter(t,yaw,pitch,w/h)
   if(key!==subject){subject=key;drag=pin=view=null}
   if(pin){view=pinView(pin,r,y,w/h,flying);if(!drag)pin=null}
   const radius=r*(view?.scale||1)
   lens.position.set(view?.dx||0,view?.dy||0,10)
   lens.left=-radius*w/h;lens.right=-lens.left;lens.bottom=-radius+y;lens.top=radius+y
   lens.updateProjectionMatrix()
   gl.render(stage,lens)
  }
  paint(performance.now())
 }
 function partner(j){
  if(j)return friends[j]??=makeSpirit(j)
  if(!sparrow){
   const a=makeBird();a.pivot.removeFromParent()
   sparrow={root:a.pivot,pose(t){a.pose(t,.71,t*6.8,0,0,false,.4,.11)}}
  }
  return sparrow
 }
 function wardrobe(host,draft){
  pivot.rotation.set(0,0,0);pivot.clear()
  if(!hen){hen=makeBird();hen.pivot.removeFromParent()}
  let last=-1,pet
  pivot.add(hen.pivot)
  orbit(host,{yaw:-.47,pitch:.204},(t,yaw,pitch,ratio)=>{
   const j=draft.friend,solo=draft.focus
   if(j!==last){pet?.root.removeFromParent();pet=partner(j);pivot.add(pet.root);last=j}
   const fly=draft.flying?1:0,flap=t*5.86+.175
   hen.pose(t,fly,flap,0,0,false,.45+.33*cos(t*1.47),.107*sin(t*1.52))
   dressBird(hen,draft.wear,t,fly,0)
   // Rotate around a point between the breast and train. Leave room for
   // both the long ribbons in profile and the wings seen from above.
   const cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch)
   const a=abs(cy),b=abs(sy),tailSpan=draft.wear[2]?(fly?.97:.77):.47
   const train=draft.wear[2]===2?1.56:1.46
   const across=max(1.42,train*a+tailSpan*b,fly*(1.65*b+.81*a))
   const above=max(1.045,.49*cp+abs(sp)*((train+.06)*b+tailSpan*a),fly*(1.29+abs(sp)*(.48*a+.29*b)))
   hen.pivot.position.set(.44*cy,.036-.517*cp+.44*sy*sp+.031*sin(t*2.67),0)
   hen.pivot.rotation.set(pitch,yaw,0,'XYZ');hen.pivot.visible=!solo
   const size=[.432,.887,.819,.731,.868][j]
   pet.root.scale.setScalar(size*(solo?2.117:.87));pet.root.visible=true
   const reverse=max(0,-cy),radius=max(above,across/ratio),center=fly?.319-.233*abs(sp):.094
   if(solo)pet.root.position.set(j===3||j===4?.248:.081,j===1?-.253:j===0?-.454:0,.12)
   else pet.root.position.set(max(.69-radius*ratio,(j===1?-.824:-.746)-.108*reverse-.22*fly*abs(sp)),
    min(radius+center-.584,.511+.143*reverse+.298*fly+.095*abs(sp))+.045*sin(t*2.49)-(j===0?.213:0),1.89)
   pet.root.rotation.set(pitch*.77,solo?yaw:yaw-.16,0,'XYZ')
   pet.pose(t+.48,.72)
   const key=[j,solo,fly,hen.dressed].join('/')
   return solo?[max(1.1,1.353/ratio),.014,key]:[radius,center,key,fly]
  })
 }
 function gallery(host,k){
  pivot.rotation.set(0,0,0);pivot.clear()
  const groups=[]
  for(let i=0;i<3;i++){
   const b=stageArchitecture(k,i+1),g=group(pivot,(i-1)*1.58,0,0),shell=group(g,0,-.613,0)
   mesh(shell,b.body,cutMat,0,0,0)
   const turn=b.moving&&mesh(shell,b.moving,cutMat,...b.pivot)
   cyl(shell,0xc89850,0,-.04,0,.642,.654,.056,32)
   cyl(shell,0x194a49,0,-.131,0,.641,.653,.137,32)
   groups.push({shell,turn,container:g})
  }
  orbit(host,{yaw:-.516,pitch:.416},(t,yaw,pitch,ratio)=>{
   for(const {shell,turn,container}of groups){
    shell.rotation.y=yaw;container.rotation.x=pitch
    if(turn){
     if(k>=21)newIndustryMotion(k,turn,t)
     else if(k===8||k===13)turn.rotation.z=-t*.821
     else if(k===9||k===11||k===12||k===19)turn.rotation.y=.57*sin(t*1.22)
     else if(k===16)turn.scale.y=.95+.126*sin(t*7.34)
     else turn.rotation.x=-.181+.164*sin(t*1.62)
    }
   }
   return [max(1.073,2.36/ratio),.067]
  })
 }
 function ship(host){
  pivot.clear()
  const p=junkParts(),body=mesh(pivot,p.flagship,cutMat,0,-.477,0)
  const sail=mesh(body,p.gilded,cutMat,0,0,0)
  const sea=group(pivot,0,-.495,0)
  for(let i=0;i<3;i++){
   const line=ring(sea,i===1?0xd2eed2:0x8cdfcb,0,i*.001,0,.71+.062*i,.008,53)
   line.scale.y=.516
  }
  orbit(host,{yaw:-.39,pitch:.233},(t,yaw,pitch,ratio)=>{
   pivot.rotation.set(pitch,yaw,0,'XYZ')
   body.position.y=-.465+.018*sin(t*2.64)
   body.rotation.set(.036*cos(t*1.63),0,.043*sin(t*2.11))
   sail.rotation.y=.11*sin(t*1.62)
   return [max(.736,.914/ratio),0]
  })
 }
 // Reuse the atelier's WebGL context and pinned drag controls. The displayed
 // actor is private to this mirror, so an unconfirmed fit cannot leak to sea.
 let specimen,detailFoot
 function yinglong(host,draft){
  pivot.clear();pivot.rotation.set(0,0,0)
  const close=draft.pose===3,top=draft.pose===1
  if(close){
   const shoulder=group(pivot,0,.622,-.349)
   const foot=makeYingClaws({14:shoulder},draft.claw,true)
   detailFoot=foot
   orbit(host,{yaw:-.78,pitch:.19},(t,yaw,pitch,ratio)=>{
    const grip=prefs.calm?.91:.5-.5*cos(2.159*t)
    foot.pose(.654*t,4.1*t+.84,0,grip)
    pivot.rotation.set(pitch,yaw,0,'XYZ')
    return [max(.821,.803/ratio),-.039,draft.claw]
   })
   return
  }
  specimen??=makeYinglong(pivot)
  if(specimen.root.parent!==pivot)pivot.add(specimen.root)
  const pose={glide:top?1:0,call:0,bank:0}
  specimen.root.position.set(1.842,.126,0)
  let previous=-1,clock=.164
  orbit(host,{yaw:top?-.194:-.38,pitch:top?1.166:.29},(t,yaw,pitch,ratio)=>{
   // Keep the same view while comparing wings. Calm mode uses a still pose.
   if(previous>=0)clock+=min(.083,t-previous)
   previous=t
   const key=draft.wing*4+draft.claw
   if(draft.wing!==specimen.wing||draft.claw!==specimen.claw)specimen.setLook(draft.wing,draft.claw)
   pose.call=draft.pose===2?(prefs.calm?1:.53-.47*cos(2.02*clock)):0
   pose.bank=.072*sin(1.32*clock)
   pivot.rotation.set(pitch,yaw,0,'XYZ')
   specimen.update(0,clock,clock,pose)
   const yp=abs(sin(pitch)),side=abs(sin(yaw))
   const r=max(1.996+.627*yp+.393*side*yp,(2.737+.37*side)/ratio)
   return [r,.104,key,true]
  })
 }
 function clearFoot(){
  if(detailFoot){detailFoot.dispose();detailFoot=null}
 }
 panel.addEventListener('close',clearFoot)
 return {wardrobe,gallery,ship,yinglong,clearFoot}
})()
