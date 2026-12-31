// The harbor chart samples the same edited lattice as the ship. Distances
// outside shipyard range use a schematic so the view never loads a whole world.
function drawLaneChart(arch,a,b,path){
 const c=$('#shippingChart'),g=c.getContext('2d'),w=arch.world
 const {width,height}=c.getBoundingClientRect(),scale=min(devicePixelRatio,2)
 c.width=width*scale;c.height=height*scale;g.scale(scale,scale)
 const outOfRange=SeaTrade.distance(a,b)>5
 const mooring=(q,v)=>{
  const list=q.lots.filter(r=>r[2]===7).map(([x,z])=>[q.x*12+x,q.z*12+z])
  if(!v)return list[0]
  const d=([x,z])=>hypot(x-v[0],z-v[1])
  return list.sort((x,y)=>d(x)-d(y))[0]
 }
 const p=mooring(a,path?.pts[0]),q=mooring(b,path?.pts.at(-1)),P=[p,q,...(path?.pts||[])]
 const X=P.map(v=>v[0]),Z=P.map(v=>v[1]),cx=.5*(min(...X)+max(...X)),cz=.5*(min(...Z)+max(...Z))
 const zoom=min(width/(max(...X)-min(...X)+4.9),height/(max(...Z)-min(...Z)+4.2),43)
 const at=([x,z])=>[width/2+(x-cx)*zoom,height/2+(z-cz)*zoom]
 const stroke=(points,color,size=1,dash=[])=>{
  g.beginPath();for(const [u,v]of points)g.lineTo(u,v)
  g.setLineDash(dash);g.strokeStyle=color;g.lineWidth=size;g.stroke();g.setLineDash([])
 }
 const gradient=g.createLinearGradient(0,0,0,height)
 gradient.addColorStop(0,'#174752');gradient.addColorStop(1,'#0e353e')
 g.fillStyle=gradient;g.fillRect(0,0,width,height)
 const coasts=[],structures=[],scope=new Set(w.cache.keys())
 const palette=[[-1,14,56,74],[-.47,24,89,105],[-.31,30,116,125],[-.15,54,142,142],[-.065,97,169,148],
 [-.012,164,205,161],[.018,247,222,157],[.055,229,193,117],[.126,181,167,93],[.28,121,151,86],[.67,66,116,75],[1.85,44,92,81]]
 if(!outOfRange)try{
  const left=max(min(a.x,b.x)-1,OR.sector(cx-width/zoom/2)),right=min(max(a.x,b.x)+1,OR.sector(cx+width/zoom/2))
  const top=max(min(a.z,b.z)-1,OR.sector(cz-height/zoom/2)),bottom=min(max(a.z,b.z)+1,OR.sector(cz+height/zoom/2))
  for(let z=top;z<=bottom;z++)for(let x=left;x<=right;x++){
   const island=w.tile(x,z)
   if(!island)continue
   const view=w.view(island),tile=document.createElement('canvas')
   const n=tile.width=tile.height=clamp(Math.ceil(zoom*12*scale),80,558)
   const ctx=tile.getContext('2d'),buff=ctx.createImageData(n,n),heights=new Float32Array(OR.COUNT)
   for(let j=0;j<heights.length;j++)heights[j]=view.base[j]+view.values[j]/OR.SCALE
   for(let i=0;i<n*n;i++){
    const u=((i%n)+.5)*120/n,v=(floor(i/n)+.5)*120/n
    const j=floor(v)*121+floor(u),dx=u%1,dy=v%1
    const a1=heights[j]*(1-dx)+heights[j+1]*dx,a2=heights[j+121]*(1-dx)+heights[j+122]*dx
    const h=a1*(1-dy)+a2*dy
    let m=1
    while(m<palette.length-1&&h>palette[m][0])m++
    const lo=palette[m-1],hi=palette[m],w=clamp((h-lo[0])/(hi[0]-lo[0]))
    const light=clamp(1+(a2-a1)*.69+(heights[j]-heights[j+1])*.98,.71,1.22)
    const line=h<-.058&&abs(h*6.5-Math.round(h*6.5))<.022?8:0
    const ix=4*i
    for(let k=1;k<=3;k++)buff.data[ix+k-1]=(lo[k]+(hi[k]-lo[k])*w)*light+line
    buff.data[ix+3]=255
   }
   ctx.putImageData(buff,0,0)
   const [px,pz]=at([x*12-6,z*12-6])
   g.drawImage(tile,px,pz,zoom*12+.7,zoom*12+.7)
   g.strokeStyle='#e3faef19';g.lineWidth=.7;g.strokeRect(px,pz,zoom*12,zoom*12)
   for(const [u,v,r,s]of island.links)coasts.push([[x*12+u,z*12+v],[x*12+r,z*12+s]])
   for(const [u,v,k]of island.lots)if(k!==7)structures.push(at([x*12+u,z*12+v]))
  }
 }finally{w.evict(scope)}
 g.lineCap='round';g.lineJoin='round'
 const rand=OR.random(223)
 for(let i=0;i<width*.21;i++){
  const x=rand()*width,z=rand()*height
  stroke([[x,z],[x+2+rand()*13,z+.15]],'#f4f8d321',.9)
 }
 for(const [x,y]of structures){
  g.fillStyle='#ebcb88';g.fillRect(x-3,y-2,6,5)
  stroke([[x-4,y-2],[x,y-5],[x+4,y-2]],'#7c5237',2)
 }
 for(const road of coasts){stroke(road.map(at),'#44322c',5);stroke(road.map(at),'#eab373',3)}
 if(path){
  const pts=path.pts.map(at)
  stroke([at(p),pts[0]],'#ffebb1a3',1.5,[1,4]);stroke([at(q),pts.at(-1)],'#ffebb1a3',1.5,[1,4])
  stroke(pts,'#103b40a8',6);stroke(pts,'#ffe195',2.5,[4,5])
  const [u,v]=at(SeaTrade.cursor(path,.5))
  g.save();g.translate(u,v);g.scale(q[0]<p[0]?-1:1,1)
  g.fillStyle='#763d2c';g.beginPath();g.moveTo(-16,1);g.lineTo(17,0);g.lineTo(9,8);g.lineTo(-9,8);g.closePath();g.fill()
  stroke([[-16,1],[-6,4],[10,3],[17,0]],'#ffc958',2.2)
  stroke([[0,-20],[0,2]],'#5b3320',2)
  g.fillStyle='#f68a45';g.beginPath();g.moveTo(-1,-18);g.quadraticCurveTo(-13,-12,-12,-1);g.lineTo(3,-2);g.fill()
  g.fillStyle='#ffe4a3';g.beginPath();g.moveTo(6,-12);g.lineTo(14,-2);g.lineTo(5,-2);g.fill()
  g.restore()
 }
 function pin(pt,port,label,color){
  const [x,z]=at(pt)
  g.fillStyle=color;g.strokeStyle='#fff4c6';g.lineWidth=2
  g.beginPath();g.arc(x,z,5.5,0,tau);g.fill();g.stroke()
  g.fillStyle='#10363ceb';g.font='bold 12px "Microsoft YaHei",sans-serif';g.textAlign='center'
  const name=label+' · '+w.name(port),len=min(width*.42,g.measureText(name).width+19)
  const u=clamp(x,len/2+9,width-len/2-9),v=z<40?z+27:z-25
  g.beginPath();g.roundRect(u-len/2,v-12,len,24,8);g.fill()
  g.strokeStyle='#ffdda977';g.lineWidth=.9;g.stroke()
  g.fillStyle='#fff5d9';g.fillText(name,u,v+4,len-15)
 }
 pin(p,a,'起','#267052');pin(q,b,'抵','#d35739')
 g.save();g.translate(width-25,24);g.strokeStyle='#fff2c3a1';g.lineWidth=1
 g.beginPath();g.arc(0,0,11,0,tau);g.stroke()
 stroke([[-13,0],[13,0]],'#fff2c380',.75);stroke([[0,-13],[0,13]],'#fff2c380',.75)
 g.fillStyle='#fff0b7';g.beginPath();g.moveTo(0,-11);g.lineTo(4,4);g.lineTo(0,1);g.lineTo(-4,4);g.fill()
 g.restore()
}

