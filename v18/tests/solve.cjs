// Design check: build a simple hand-specified breakwater, only adding stones on its centre line.
// Executes the same level generator, flood-fill, terrain brush and score rules as the client.
const fs=require('fs'),path=require('path'),code=f=>fs.readFileSync(path.join(__dirname,'..',f+'.js'),'utf8')
const world=code('world'),islands=code('islands'),game=code('game'),journey=code('journey')
const raw=`
const version=18;const {PI,sqrt,min,max,exp,abs,sin,cos,floor,hypot}=Math,clamp=(x,a=0,b=1)=>max(a,min(b,x)),readLocal=(s,d)=>d
`+code('storage')+code('maps')+code('basin')+'\n'+world.slice(world.indexOf('const N='),world.indexOf('function validate'))+`
const lots=[],saved=null,unlocked=[],passage=newPassage(),sectors=new Uint8Array(len),insideRim=new Uint8Array(len)
let drops=0,stoneType='rock',blessState=0,free=false
const pos={getX:i=>(i%L-spec.span)/15,getZ:i=>(floor(i/L)-spec.span)/15}
`+world.slice(world.indexOf('function hill'),world.indexOf('const indices'))+world.slice(world.indexOf('const index='),world.indexOf('const landPalette'))+world.slice(world.indexOf('function canBuild'),world.indexOf('function terrain('))+islands.slice(0,islands.indexOf('function updateIsland'))+journey.slice(journey.indexOf('function raise'),journey.indexOf('let playLots'))+
code('studio').split('let stoneType=')[0]+code('studio').split('function clearWaiting(){waiting.length=0}')[1].split('function refreshTools')[0]
function plan(){
 const [a,b]=chart.pins,paths=surveyLines()
 const solution=[],samples=[]
 for(let line of paths){
  for(let i=0;i<line.length-1;i++){
   const m=line[i],n=line[i+1],len=Math.ceil(Math.hypot(m[0]-n[0],m[1]-n[1])*24)
   for(let j=0;j<=len;j++)samples.push([m[0]+(n[0]-m[0])*j/len,m[1]+(n[1]-m[1])*j/len])
  }
 }
 function drop(x,z,type='sand'){
  x=Math.round(x*1000)/1000;z=Math.round(z*1000)/1000
  raise(fill,x,z,liftPower(type),oreTypes[type].r)
  solution.push([x,z,type]);drops++
  for(let i=0;i<len;i++)height[i]=base[i]+fill[i]
 }
 height.set(base)
 if(summitTrial)for(const pin of chart.pins)drop(...pin,'basalt')
 if(chart.gems)for(const pin of chart.gems)drop(...pin,'basalt')
 while(drops<65&&!judge().main){
  let worst=null,s=-10
  for(let [x,z] of samples){
   const h=H(x,z)
   if(h>0.1+seaRise)continue
   let score=0
   for(let [u,v] of samples){
    const d=(u-x)**2+(v-z)**2
    if(d<1)score+=Math.min(Math.max(.067+seaRise-H(u,v),0),.213*Math.exp(-d*1.62))
   }
   if(score>s){worst=[x,z];s=score}
  }
  if(!worst)break
  drop(...worst,s<2?'basalt':'sand')
 }
 const gardens=[]
 if(chart.beds){
  for(let k=0;k<chart.beds.length;k++){
   let plot=null,dist=1
   for(let i=0;i<len;i++){
    const x=pos.getX(i),z=pos.getZ(i),[a,b]=chart.pins[k],d=hypot(x-a,z-b)
    if(height[i]>.065&&fill[i]>0&&d>.48&&d<.919&&abs(d-.682)<dist){
     plot=[x,z];dist=abs(d-.682)
    }
   }
   if(plot){plants.push(plot);species.push(chart.beds[k]);gardens.push([...plot,chart.beds[k]])}
  }
 }
 return {gardens,name:chart.name,seed:chart.seed,budget:chart.budget,drops,pass:judge().main,message:judge().message,solution}
}
const solve=new Function('location',raw+'\nreturn ('+plan.toString()+')()')
module.exports=solve
solve.east=(probe,arg)=>new Function('location','arg',raw+'\n'+code('straits')+'\nreturn ('+probe.toString()+')(arg)')({hash:'#story'},arg)
solve.grid=(id,probe)=>new Function('location',raw+'\nreturn ('+probe.toString()+')()')({hash:'#'+id})
solve.inspect=(number,probe)=>new Function('location',raw+'\nreturn ('+probe.toString()+')()')({hash:'#isle-'+number})
if(require.main===module){
 let results=[]
 for(let m=1;m<=12;m++)results.push(solve({hash:'#isle-'+m}))
 console.log(results.map(o=>[o.name,o.drops,o.budget,o.pass,o.message]))
 for(let j of [5,29,300,20261229,177]){let o=solve({hash:'#tide-'+j});console.log([o.seed,o.drops,o.budget,o.pass])}
}
