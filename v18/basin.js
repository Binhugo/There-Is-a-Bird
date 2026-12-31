// Six contiguous regions. The open centre never moves when another gulf is revealed.
// The coast advances clockwise from the southeast, 72 degrees per outer bay.
const innerReach=6.69
function gulf(x,z){
 if(x*x+z*z<=innerReach*innerReach)return 0
 const arc=(Math.PI*.5-Math.atan2(z,x)+2*Math.PI)%(2*Math.PI)
 return 1+Math.min(4,Math.floor(arc/(Math.PI*.4)))
}
function openAt(x,z,step=passage.cleared){
 return x*x+z*z<=spec.radius**2+.000001&&(!storySea||gulf(x,z)<=step)
}
function soilAt(i,step=passage.cleared){
 return insideRim[i]&&(!storySea||sectors[i]<=step)
}
function strokeNoise(i,legacy=false){
 const k=legacy?(Math.floor(i/L)-spec.span+90)*181+i%L-spec.span+90:i
 if(legacy||!largeSea)return .98+.06*Math.sin(k*1.2)
 const x=i%L,z=Math.floor(i/L)
 return 1+.017*Math.sin(x*.58+z*.22)+.009*Math.sin(z*.67-x*.31)
}
const seaNames=['发鸠浅湾','桃汀','断礁水道','雏鸟湾','风潮海','归帆海']
const projectSites=[
 [[.84,1],[3.9,2.9],[2.3,1.93]],
 [[4.04,6.72],[6.42,5.62],[3.95,8.77]],
 [[7.45,1],[9.1,-2.8],[5.55,-6.95]],
 [[2.15,-7.53],[-.64,-7.47],[-3.34,-7.38],[2.22,-9.25],[-1.18,-9.03]],
 [[-5.95,-6.27],[-9.3,-2.75],[-8.04,1.77],[-8.12,-4.88]],
 [[-6.75,5.74],[-1.62,9.26],[-4.8,7.12]]
]
const lightChain=[...projectSites[2],...projectSites[4].slice(0,3),...projectSites[5].slice(0,2)]
const seaEyes=[[-1.18,-9.03],[-9.12,.08],[-2.1,7.58]]
function wideBed(x,z,original,legacy){
 const r=Math.hypot(x,z)
 if(r<5.97&&legacy)return r>5.55?-.6:original
 if(r<5.56)return original
 // Blend the old sea into wide bands of sand, trenches and a sheltered lagoon.
 const m=clamp((r-5.56)/.94),s=gulf(x,z)
 let h=-.62+.105*sin(1.81*x+z*.63)+.056*cos(2.43*z-x)+.078*cos(x*.71+z*1.41)
 if(s===1)h+=.29*hill(x,z,5.3,6.9,2.35,2.3)
 else if(s===2)h+=.23*exp(-(((r-8.12)/.71)**2))-.2*(hill(x,z,8.15,-.78,1.35,.45)+hill(x,z,7.5,-4.72,.81,.69))
 else if(s===3)h+=.21*hill(x,z,0,-7.7,4,.84)
 else if(s===4)h+=.2*exp(-(((r-8.91)/.57)**2))-.09*hill(x,z,-7.2,-3,1.4,4)
 else if(s===5)h+=.21*exp(-(((r-8.56)/.98)**2))
 for(const [a,b]of projectSites[s])h=max(h,-.7+.58*hill(x,z,a,b,.78,.68))
 for(const [a,b]of seaEyes)h-=.48*hill(x,z,a,b,.53,.51)
 return original*(1-m)+clamp(h,-.84,-.105)*m
}
function newPassage(data){
 const d=data?.voyage||{},number=(n,a,b,f)=>Number.isFinite(n)&&n>=a&&n<=b?n:f
 const cleared=storySea?Math.trunc(number(d.cleared,0,6,0)):6
 const pending=cleared<6&&d.pending===cleared+1?d.pending:0
 return {cleared,pending,elapsed:pending?number(d.elapsed,0,90,0):0,
  legacy:!!d.legacy,heritage:number(d.heritage,0,5,0),oldRelics:number(d.oldRelics,0,3,0),
  roost:Math.trunc(number(d.roost,0,Math.min(6,cleared),0)),
  focus:Array.isArray(d.focus)&&d.focus.length===2&&d.focus.every(v=>Number.isFinite(v)&&Math.abs(v)<=12)?d.focus:null,
  play:number(d.play,0,1e9,0),splits:seaNames.map((_,i)=>i<cleared?number(d.splits?.[i],0,1e9,0):0)}
}
function safeVoyage(v){
 return !v||Number.isInteger(v.cleared)&&v.cleared>=0&&v.cleared<=6&&
  (v.pending===0||v.pending===v.cleared+1&&v.pending<=6)
}
