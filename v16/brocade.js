// Parametric coordinates follow the shaft through every articulation. Fine
// barbs fade as they approach a pixel, leaving the larger painted motifs.
silkMat.roughness=.53
silkMat.defaultAttributeValues={vane:[0,0,0]}
silkMat.onBeforeCompile=shader=>{
 shader.vertexShader='attribute vec3 vane; varying vec3 filamentUV;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
  #include <begin_vertex>
  filamentUV=vane;
 `)
 shader.fragmentShader='varying vec3 filamentUV;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
  #include <color_fragment>
  vec3 fuv=filamentUV;
  float rachis=abs(fuv.y),unit=fuv.x;
  float cell=unit*39.-5.1*rachis+.49*sin(3.5*rachis+unit*7.);
  float keep=1.-smoothstep(.18,.57,fwidth(cell));
  float aa=max(.008,.51*fwidth(rachis));
  float plumed=step(.5,fuv.z);
  float flightPen=step(1.5,fuv.z);
  float tailPen=step(2.5,fuv.z);
  float barbs=cos(6.283185*cell);
  vec3 pigment=diffuseColor.rgb;
  pigment*=1.+keep*(.085*barbs-.09*pow(max(0.,-barbs),8.));
  float centerLine=(1.-smoothstep(.017-aa,.027+aa,rachis))*(1.-smoothstep(.71,.94,unit));
  vec3 stem=mix(vec3(.088,.49,.42),vec3(.99,.63,.21),flightPen);
  pigment=mix(pigment,stem,.37*centerLine);
  float chevron=abs(unit-.701-.089*rachis);
  float trim=1.-smoothstep(.003,.012+aa*.07,chevron);
  pigment=mix(pigment,vec3(1.,.59,.147),trim*flightPen*.76);
  float eyelet=length(vec2((unit-.724)*10.,fuv.y*1.59));
  float spot=tailPen*(1.-smoothstep(.56,.61+aa,eyelet));
  vec3 centerColor=mix(vec3(.026,.23,.246),vec3(.013,.058,.127),smoothstep(.09,.39,eyelet));
  pigment=mix(pigment,mix(centerColor,vec3(1.,.632,.13),smoothstep(.35,.46,eyelet)),spot);
  diffuseColor.rgb=mix(diffuseColor.rgb,pigment,plumed);
  // Negative tags are reserved for Jingwei's cap and breast. A staggered
  // scallop follows the curved front of each row down to the ivory bib.
  if(fuv.z<-.5){
   float head=step(1.5,-fuv.z);
   float edge=fuv.y-.026*cos(54.*fuv.x);
   float soft=clamp(fwidth(edge),.006,.085);
   float white=1.-smoothstep(-soft,soft,edge);
   float row=fuv.x*13.4+edge*.88;
   float arc=.22*cos(edge*26.+floor(row+.24)*3.14159);
   float fold=abs(fract(row+arc)-.5);
   float shade=(1.-smoothstep(.0,.15,fold))*(1.-smoothstep(.08,.51,fwidth(row)));
   float gold=1.-smoothstep(.019,.04+soft,abs(edge-.046));
   vec3 ivory=mix(vec3(.94,.636,.249),vec3(1.,.891,.62),smoothstep(.0,.93,-edge)+head*.22);
   ivory*=1.-.085*shade-.05*(1.-smoothstep(.071,.35,-edge));
   diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.045*shade),ivory,white);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.65,.413,.125),gold*.68*(1.-head));
  }
 `).replace('#include <opaque_fragment>',`
  float rimV=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
  float satin=pow(rimV,2.35)*(.39+.61*plumed);
  float sheenWave=.46+.54*sin(6.*dot(normal,vec3(.43,.65,.39))+unit*3.1);
  outgoingLight+=satin*mix(vec3(.038,.103,.166),vec3(.128,.249,.197),sheenWave);
  #include <opaque_fragment>
 `)
}
// Thin lacquer scrolls on the head are swept and baked with the rest of the cap.
function birdScroll(cap,torso,s){
 const p=(x,y,z)=>V(x,y,z*s)
 silkStroke(cap,0xffc156,[p(-.092,.127,.169),p(-.043,.109,.193),p(.009,.093,.204),p(.064,.096,.208),p(.084,.116,.207)],.0063,14)
 silkStroke(cap,0xf58f36,[p(.069,.106,.206),p(.033,.123,.215),p(.016,.145,.214),p(.029,.158,.213)],.0051,9)
 for(let i=0;i<3;i++){
  const a=ball(cap,0xffdd89,.029+.025*i,.061-.005*i,s*(.194+.004*i),.01-.001*i,.006,.006)
  a.rotation.z=-.28
 }
 for(let j=0;j<4;j++){
  const f=plume(torso,j%2?0xb32218:0xe45526,j===3?0xffda8b:0xf5ab39,'tuft',s,.207-.04*j,.181-.021*j,.144*s,.225,.032,1.6)
  f.rotation.set(s*.961,-s*(PI-.183),-.36+.111*j,'YZX')
 }
 // Ivory throat feathers fall in three staggered rows.
 for(let i=0;i<4;i++){
  const f=plume(torso,i%2?0xffdb8e:0xffe9ae,0xfff6cc,'down',s,.357-i*.027,-.078-.029*i,s*(.153+.013*sin(i*1.2)),.139+.009*i,.036,1.11)
  f.rotation.set(1.45*s,-s*(PI-.148),-.55+i*.047,'YZX')
 }
 const ringlet=group(torso,.345,-.089,s*.174)
 ringlet.rotation.y=s*.38
 ball(ringlet,0xffb63a,0,0,0,.022,.027,.011)
 ball(ringlet,0xc7321a,.001,.004,.007*s,.015,.019,.008)
}
function dragonScroll(skull,s){
 const p=(x,y,z)=>V(x,y,z*s)
 // Brow wisps and painted scales around the eye and jaw hinge.
 filament(skull,[p(.148,-.015,.235),p(.059,.003,.265),p(.009,.059,.272),p(.031,.103,.268),p(.068,.091,.271),p(.05,.063,.273)],0xffb645,0xffe190,.0096,.002,24)
 filament(skull,[p(.015,.045,.269),p(-.047,.043,.271),p(-.101,.093,.259),p(-.09,.119,.253)],0x57c4aa,0xffda7a,.011,.001,16)
 filament(skull,[p(.153,.17,.134),p(.048,.214,.195),p(-.073,.199,.207),p(-.18,.258,.241),p(-.223,.306,.254)],0xff993a,0xffdd7d,.017,.001,24)
 for(let j=0;j<4;j++){
  const x=.273+.041*j
  const g=ball(skull,j%2?0x5bbda7:0x359684,x,.022,s*(.151-.006*sin(j)),.027,.035,.009)
  g.rotation.z=.53
  ball(skull,0xfaca6c,x-.011,.027,s*(.157-.004*sin(j)),.008,.014,.006).rotation.z=.47
 }
 // A raised ridge runs along the muzzle, bright where it meets the nose.
 filament(skull,[p(.222,.153,.032),p(.279,.117,.046),p(.315,.102,.059),p(.393,.097,.048),p(.425,.096,.023)],0xfbb854,0xffdc87,.01,.002)
 const jewel=ball(skull,0xef8131,-.101,.251,.172*s,.043,.027,.048);jewel.rotation.z=.68
 for(let i=0;i<3;i++){
  const f=plume(skull,i?0xde4f2e:0x178e8c,i===2?0x77debb:0xffcd61,'tuft',s,-.111,.14+.033*i,s*(.162+i*.008),.289-i*.038,.05,1.21)
  f.rotation.set(s*.53,-s*(PI-.292),.408+.046*i,'YZX')
 }
}
