// Capture representative states with a private, temporary browser profile.
const run=require('./fixture.cjs')
run(async({open,p,ev,shot,assert})=>{
 await open()
 await ev(()=>{timeLock=1;seasonLock=0;time=1.6;camera(1)})
 await shot('初见东海',420)
 await ev(()=>{
  // Build the first stretch by the same stone brushes as the player.
  for(let i=0;i<4;i++){build(.85,1,'rock');evolve(.55)}
  for(let [x,z,k]of [[.73,.91,'pine'],[1.08,1.06,'maple'],[.78,1.27,'cherry']])if(validTree(x,z))plant(x,z,0,k)
  ui()
  for(let i=1;i<=4;i++){
   const [x,z]=route[i]
   for(let n=0;n<6&&H(x,z)<.1;n++){build(x,z,'rock');evolve(.65)}
  }
  for(let n=0;n<30;n++){flight(.06);evolve(.06)}
  for(let [x,z,k]of [[1.4,.17,'cherry'],[1.75,-.29,'pine'],[1.94,-.63,'maple']])if(validTree(x,z))plant(x,z,0,k)
  for(let n=0;n<40;n++){flight(.06);evolve(.06)}
  ui()
  const [x,z]=destination()
  enqueue({x,z,twig:false,type:'rock'})
  for(let i=0;i<500&&!(phase==='out'&&timer/duration>=.55);i++){time+=.035;flight(.035);evolve(.035)}
  beat=4.76;flight(0);seasonLock=0;timeLock=1
  clearTimeout(toast);$('#note').style.opacity=0;pause()
 })
 await shot('筑堤途中',400)
 await ev(()=>{enterLens();target.copy(birdPos);target.y+=.06;zoom=2.6;yaw=.31;pitch=.41;camera(1);$('#lensbar').hidden=true})
 await shot('精卫衔石',300)
 await ev(()=>{leaveLens();$('#home').click();timeLock=2;seasonLock=2;camera(1)})
 await shot('秋日长堤',350)
 await ev(()=>{timeLock=3;seasonLock=3;camera(1)})
 await shot('月照雪山',350)
 console.log('Visible story state',await ev(()=>[stage,reached,drops,plants.length,phase]))
},1600,960)
