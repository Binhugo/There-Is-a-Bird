// Actual WebGL frames, no composite or external assets. A small sample harbour
// is assembled in disposable browser storage using the normal terrain and price rules.
const run=require('./fixture.cjs')
run(async({p,ev,open,shot,assert})=>{
 await open('endless')
 await ev(()=>{timeLock=1;seasonLock=0;enterLens();$('#lensbar').hidden=true;changeTake('bird');focusTake.fixed=true;focusTake.u=.481})
 await shot('衔石东行',480)
 await ev(()=>{focusTake.u=diveAt+focusTake.air/6.96+.029})
 await shot('点水入海',440)
 await ev(()=>{changeTake('dragon');focusTake.fixed=true;focusTake.u=.465})
 await shot('应龙行雨',470)
 await ev(()=>{focusTake.u=.126;zoom=3.42;yaw=1.08;pitch=.221})
 await shot('龙鳞与金须',430)
 const island=await ev(()=>{
  leaveLens();if(!paused)pause();arch.pulse(30*123)
  function raise(x,z,goal=.672){
   for(let j=0;j<7&&H(x,z)<goal;j++){arch.startDrop(x,z,'sand');if(!mound)break;arch.rise(.61)}
  }
  for(const [x,z]of [[.59,1.44],[.96,.7],[1.31,1.03],[3.94,1.03],[4.29,.7],[4.52,1.5]])raise(x,z,.691)
  for(const [x,z]of [[.19,.857],[.15,1.96],[.71,2.13],[.538,-.21],[.92,-.64],[.66,-1.22],[3.7,-2.54],[4.26,-2.21],[3.46,-1.9],[4.24,-.42],[4.76,.15],[4.7,1.9],[4.29,2.349],[4.09,2.78],[-1.45,3.48]])raise(x,z,.365)
  function site(x,z,k){
   if(arch.space(x,z,k))return
   arch.choose(k);arch.construct(x,z)
  }
  site(.6,1.45,7);site(4.23,.76,8);site(4.55,1.983,11);site(.567,-.619,10);site(4.119,-.556,9)
  const w=arch.world,c=arch.origin
  const bridge=w.connect(1.34,1.02,3.86,1.01)
  arch.syncCrossings()
  for(let i=0;i<2;i++){w.upgrade(c,0);w.upgrade(c,1)}
  arch.syncBuildings()
  for(let [x,z,k] of [[.08,1.8,'cherry'],[.123,1.114,'pine'],[.18,.61,'pine'],[.85,.485,'cherry'],[1.15,1.75,'pine'],[.36,2.3,'pine'],[.702,2.204,'cherry'],[.27,-1.22,'cherry'],[4.69,.176,'cherry'],[3.916,.21,'pine'],[4.811,1.253,'cherry'],[4.077,1.426,'maple'],[4.418,2.83,'maple'],[3.95,2.433,'pine'],[4.37,-2.154,'maple'],[3.251,-1.89,'cherry']])if(arch.canPlant(x,z))arch.plant(x,z,k)
  if(c.done&&!arch.checkWonder(3.7,-2.54)){arch.choose(-3);arch.erect(3.7,-2.54)}
  arch.syncTrees();arch.refresh();time=10.6;timeLock=1;seasonLock=0;skyTime()
  zoom=1.931;yaw=-.34;pitch=.498;target.set(2.49,.38,.462);center.copy(target);camera(1)
  enterLens();$('#lensbar').hidden=true;clearTimeout(toast);$('#note').style.opacity=0
  return [bridge,w.markets.size,c.done,c.wonder?.length,c.lots.length,c.trees.length,w.m.drops]
 })
 console.log('Hand-built harbour',island)
 assert(island[0]&&island[1]===1&&island[4]>=3)
 await shot('飞虹人家',1550)
 await ev(()=>{timeLock=0;time=13.3;zoom=1.21;pitch=.589;yaw=.17;target.set(1.2,.71,0);center.copy(target);camera(1)})
 await shot('朝霞满屿',610)
 await ev(()=>{timeLock=3;seasonLock=2;zoom=1.834;pitch=.482;yaw=.37;target.set(2.46,.49,.31);center.copy(target);camera(1)})
 await shot('夜航渔火',620)
},1680,1016)
