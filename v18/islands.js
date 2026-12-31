// Island objectives use four-way connectivity of the actual terrain, independent of camera and route.
const labels={link:'连屿',lagoon:'围湖',refuge:'护湾',peaks:'造峰',divide:'分流',surge:'越潮',orchard:'花信',pearls:'寻珠',mirrors:'双湖',ascend:'龙门'}
const cellsQueue=new Int32Array(len),visited=new Uint8Array(len)
const anchors=[],sanctuaries=[],treasureSites=[]
let highWater=true
let result=null,autoAward=false,freshPrize=null
function survey(start,deep=false,levels=height,path=null){
 const valid=i=>deep?levels[i]<-.018:levels[i]>dryLine
 visited.fill(0)
 if(!valid(start))return false
 let n=1,j=0
 cellsQueue[0]=start;visited[start]=1
 if(path)path[start]=-1
 while(j<n){
  let k=cellsQueue[j++]
  if(deep&&(k<L||k>=len-L||k%L===0||k%L===N))return path?k:true
  for(let direction=0;direction<4;direction++){
   if(direction===0&&k%L===0||direction===1&&k%L===N)continue
   const q=k+(direction===0?-1:direction===1?1:direction===2?-L:L)
   if(q<0||q>=len||visited[q]||!valid(q))continue
   if(path)path[q]=k
   visited[q]=1;cellsQueue[n++]=q
  }
 }
 return false
}
function judge(levels=height){
 const {pins,kind}=chart,wetSites=chart.refuges||[]
 survey(index(...pins[0]),false,levels)
 let joined=pins.map(v=>!!visited[index(...v)])
 const found=(chart.gems||[]).map(v=>!!visited[index(...v)])
 const summits=pins.filter(v=>levels[index(...v)]>.56).length
 const count=joined.filter(Boolean).length
 let main=count===pins.length,progress=(count-1)/(pins.length-1)
 let message='连通 '+count+' / '+pins.length+' 盏灯'
 let crossed=false
 if(kind==='divide'){
  crossed=joined[2]||joined[3]
  survey(index(...pins[2]),false,levels)
  joined[2]=true;joined[3]=!!visited[index(...pins[3])]
  const paired=Number(joined[1])+Number(joined[3])
  main=paired===2&&!crossed
  message=crossed?'两堤相接，请撤销分开':'金堤'+(joined[1]?'已通':'未通')+' · 朱堤'+(joined[3]?'已通':'未通')
  progress=crossed?0:paired/2
 }else if(kind==='surge'){
  message='最高潮位 · '+count+' / 3 盏灯'
 }else if(summitTrial){
  main=main&&summits===pins.length
  message='峰顶 '+summits+' / '+pins.length+' · '+(count===pins.length?'已连':'未连')
  progress=(progress+summits/pins.length)/2
 }else if(kind==='pearls'){
  const gems=found.filter(Boolean).length
  main=main&&gems===found.length
  message='灯 '+count+'/2 · 珠 '+gems+'/3'
  progress=(progress+gems/found.length)/2
 }
 const buds=(chart.beds||[]).map((k,i)=>plants.some(([x,z],j)=>species[j]===k&&hypot(x-pins[i][0],z-pins[i][1])<=.98))
 if(buds.length){
  const n=buds.filter(Boolean).length
  main=main&&n===buds.length
  message='灯 '+count+' / 3 · 花信 '+n+' / 3'
  progress=(progress+n/3)/2
 }
 let shallow=false,blocked=false,wetPass=[],linkedLakes=false
 if(wetSites.length){
  const close=kind==='lagoon'||kind==='mirrors'
  for(let i=0;i<wetSites.length;i++){
   const s=index(...wetSites[i]),wet=levels[s]<-.065,open=survey(s,true,levels)
   if(kind==='mirrors'&&i===0&&!open)linkedLakes=!!visited[index(...wetSites[1])]
   if(!wet)shallow=true
   if(!open&&!close)blocked=true
   wetPass.push(wet&&open!==close&&!linkedLakes)
  }
  const n=wetPass.filter(Boolean).length
  main=main&&n===wetSites.length
  progress=(progress+n/wetSites.length)/2
  if(shallow)message+=' · 水眼太浅'
  else if(kind==='mirrors')message=linkedLakes?'两湖相通，需隔开':'成湖 '+n+' / 2 · 灯 '+count+' / 3'
  else if(kind==='ascend')message+=' · 水路 '+n+'/2'
  else message+=close?(n?' · 已围成湖':' · 湖口未合'):n?' · 水路通畅':' · 水路闭合'
 }
 let trees=0
 for(let i=0;i<plants.length;i++)if(!chart.tree||species[i]===chart.tree)trees++
 const planted=trees>=chart.grove,efficient=drops<=chart.budget
 return {main,planted,efficient,joined,count:joined.filter(Boolean).length,message,trees,summits,
  stars:main?1+Number(planted)+Number(efficient):0,progress,found,buds,wetPass,crossed,shallow,blocked}
}
function updateIsland(){
 let before=result
 if(ready)traceDirty=true
 result=judge()
 const r=result
 stage=chart.kind==='ascend'?4:3;guide.visible=false
 $('#watch').hidden=stage<4;$('#route').hidden=true
 $('#chapter').textContent=chartId<0?'潮谱 · '+chart.seed:(chartId<6?'山海试炼 · ':'海上异闻 · ')+chartNumerals[chartId]
 $('#title').textContent=chart.name
 $('#goal').textContent=({link:'用陆地连通所有灯台',lagoon:'围住蓝色水眼，留一池水',peaks:'连通两灯，垒高两座峰',refuge:'连通灯台，留条出海水路',divide:'同色相连，两堤分开',surge:'修一条涨潮也能走的路',orchard:'连灯，按圈种桃、枫、松',pearls:'连灯寻三珠，保留水道',mirrors:'连灯，围出两座独立湖',ascend:'连通三峰，保留两条水路'})[chart.kind]
 $('#stats').textContent=r.message
 $('progress').value=r.main?1:clamp(r.progress,0,.92)
 $('#stars').hidden=false
 $('#stars').innerHTML=[[r.main,'达成海图目标'],[r.efficient,'用石 '+drops+' / '+chart.budget],[r.planted,(chart.tree?treeNames[chart.tree]:'树木')+' '+r.trees+' / '+chart.grove]].map(([pass,title])=>'<div class="'+(pass?'done':'')+'"><i>'+(pass?'◆':'◇')+'</i>'+title+'</div>').join('')
 $('#questDetail').hidden=false;$('#questDetail').textContent=r.main?'查看成绩 · '+'★'.repeat(r.stars):'提示与目标'
 $('#questDetail').onclick=()=>islandReport(r.main)
 $('#tip').textContent=r.main?(r.stars===3?'三星圆满 · 打开海图继续游历':r.planted?'已通关 · 可撤销或重试以节省石子':'已通关 · 再种'+(chart.grove-r.trees)+'棵'+(treeNames[chart.tree]||'树')+'可多得一星'):
 r.message.includes('太浅')?'水眼被填浅了，撤销并绕开水眼':
 chart.kind==='divide'?'金灯通金灯，朱灯通朱灯 · 堤与堤之间要留水':
 chart.kind==='surge'?'查看落潮找浅滩 · 用潮线找涨潮时会断开的低地':
 chart.kind==='orchard'?'在灯下彩圈里种树 · 粉桃、红枫、青松':
 chart.kind==='pearls'?'先用玄石托起三颗珠子 · 把珍珠与灯台连成一片':
 chart.kind==='mirrors'?'两座湖都要与外海隔开，蓝色潮线会指出缺口':
 chart.kind==='ascend'?'用玄石垒高三峰，给两只海龟都留一条出海水路':
 chart.kind==='lagoon'?'把月牙两端接起来，别让沙石盖住蓝色水眼':
 chart.kind==='peaks'?'点选玄石垒高灯台，再用海沙补平两峰间的低地':
 chart.kind==='refuge'?'绕过水眼，给海龟留一条游向外海的水路':'浅滩用海沙，深水用玄石 · 再点材料可更换'
 if(twig)$('#tip').textContent='在新岸边种'+(treeNames[chart.tree]||'树')+' · 树木不占用石数'
 if(twig&&chart.beds)$('#tip').textContent='灯顶一珠种碧桃 · 二珠种丹枫 · 三珠种青松'
 if(r.main){
  const best=stamps[mode]
  const better=!best||r.stars>best.stars||(r.stars===best.stars&&drops<best.stones)
  let unlockedPlan=null
  if(better){
   const previous=starSum()
   stamps[mode]={stars:r.stars,stones:drops};setLocal(profileKey,stamps)
   if(chartId>=0)FeatherPath.check()
   if(ready&&chartId>=0){
    unlockedPlan=plans.find(p=>p[2]>previous&&p[2]<=starSum())
    if(unlockedPlan)freshPrize=unlockedPlan
   }
  }
  if(ready&&before&&!before.main){
   continuous(false);order=null;clearWaiting();held=null
   autoAward=true;Score.cue(2,20)
  }else if(ready&&before&&before.stars<r.stars)notice(unlockedPlan?'新景物 · '+unlockedPlan[0]+'已解锁，可回岛营造':chart.name+' · '+'★'.repeat(r.stars))
 }
}
function islandReport(win){
 const r=result
 const hint={
  link:'地形要真的相连。按住水面连投或画出一条窄带，黄金灯火会从第一座灯台传到连上的小岛。',
  lagoon:'沿月牙岛缺口的外侧补石。若蓝圈仍有通向外海的水缝就不算围成。水眼被填浅时，先撤销。',
  peaks:'两盏灯各自的地面必须高过 0.56，金圈会跟着升高的地形消失。玄石适合堆高，海沙适合填缝。',
  divide:'每一对灯只能用自己的堤。两色连成一片时，撤销最后一颗石子或重试。两种灯座上的彩环用来辨色。',
  surge:'成陆高度按涨潮计算。切换潮位可看清路基，金色潮点代表还要加高，变绿即可通行。圈选连投会自动填到安全高度。',
  orchard:'先在各灯台附近填出陆地。点树枝，再点一次即可选择树种。树种与圈色相符时，圈会亮起金光。集齐三种后再种两棵任意树木可得林荫星。',
  pearls:'把贝壳托出海面后，还要让它与第一盏灯相连，珍珠才会泛起金光。蓝色水眼需要保留一条出海水路。',
  mirrors:'蓝色潮线标出缺口。沿每个月牙缺口外侧垫沙，让两座湖都封闭，中心的蓝圈仍要有水。',
  ascend:'先用玄石点击三座灯台，直到三个金圈消失。再用海沙修通山脊，潮线会标出两个水眼的出海口。',
  refuge:'既要有一条相连的陆路，又要给蓝圈留一条水路。海沙范围大，靠近水眼时换用窄而高的玄石。'
 }[chart.kind]
 const best=stamps[mode]
 let actions='<button onclick="panel.close()" class="on">'+(win?'继续造景':'回到海面')+'</button>'
 if(win&&chartId>=0&&chartId<charts.length-1)actions+='<button onclick="goMap(\''+(classicTrial?'classic-':'isle-')+(chartId+2)+'\')">下一张海图</button>'
 if(win&&freshPrize)actions+="<button onclick=\"goMap('free')\">去自由造境</button>"
 if(seaNumber)actions+='<button onclick="randomSea()">换一片海</button>'
 actions+='<button onclick="openCharts()">海图</button><button onclick="restartMap()">重试</button>'
 dialogView(win?chart.name+' · 潮平':'本关目标',chart.scene,
 '<p>'+chart.desc+'</p><div class="rules">'+[
 [r.main,'主愿',r.message],[r.efficient,'巧石','用石不超过 '+chart.budget+' 颗，已投 '+drops+' 颗'],
 [r.planted,'林荫','在新陆地种 '+chart.grove+' 棵'+(treeNames[chart.tree]||'任意树木')+'，已种 '+r.trees+' 棵']
 ].map(([ok,n,s])=>'<section class="'+(ok?'met':'')+'">'+(ok?'◆ ':'◇ ')+n+'　'+s+'</section>').join('')+'</div>'+
 '<p class="hint">完成主愿可通关，巧石与林荫各加一星。超过石数仍能继续。左下角「潮线」可标出参考堤线和当前水路。'+(best?'历史最佳 '+best.stars+' 星 · '+best.stones+' 石。':'')+'</p>'+
 (chartId>=0?(win?FeatherPath.banner():FeatherPath.next(false)):'')+
 (win&&freshPrize?'<div class="gift">'+portrait(freshPrize[4])+'<span>已解锁 · '+freshPrize[0]+'<br><small>'+freshPrize[1]+'</small></span></div>':'')+
 '<p class="hint">'+(chartId>=0&&win?plansText()+'。可回纪事或自由造境中营造。':'')+'</p><p>'+(win?'<b class="medal">'+'★'.repeat(r.stars)+'☆'.repeat(3-r.stars)+'</b>':hint)+'</p><div class="actions">'+actions+'</div>')
}
function buildIsle(){
 if(!chart)return
 $('#trace').hidden=false;$('#trace').onclick=toggleTrace
 for(let [x,z]of chart.pins){
  const idx=anchors.length
  let tower=group(scene,x,0,z)
  cyl(tower,0x797d69,0,.065,0,.198,.244,.133,8)
  cyl(tower,0xb84924,0,.288,0,.056,.078,.37,8)
  cyl(tower,gold,0,.43,0,.16,.09,.076,8)
  let glow=new T.MeshBasicMaterial({color:0xfebf4a})
  mesh(tower,gem,glow,0,.557,0,.115,.156,.115)
  cyl(tower,0x18494e,0,.743,0,.021,.195,.156,6)
  poly(tower,gold,0,.85,0,.039,.073,.039)
  const halo=ring(scene,new T.MeshBasicMaterial({color:0xffed94}),x,0,z,.26,.016,40)
  const aura=glowSprite(tower,0,.566,0,.83,0xffb941)
  const tint=chart.beds?[0xff97c9,0xef502c,0x1dc093][idx]:chart.kind==='divide'&&idx>1?0xff5842:0xffcf50
  let signal=null
  if(chart.beds||chart.kind==='divide'){
   const paint=new T.MeshBasicMaterial({color:tint})
   ring(tower,paint,0,.167,0,.195,.024,24)
   cyl(tower,paint,0,.414,0,.151,.154,.078,8)
   signal=ring(scene,paint,x,.05,z,chart.beds?.98:.368,.026,64)
   if(chart.beds){
    const g=group(tower,0,1.031,0)
    for(let k=0;k<=idx;k++)poly(g,paint,(k-idx/2)*.123,0,0,.057,.101,.057)
   }
  }
  anchors.push({x,z,tower,glow,halo,aura,tint,signal})
 }
 for(let [x,z]of chart.gems||[]){
  const site=group(scene,x,.061,z),shell=new T.Group()
  for(let i=-4;i<=4;i++){
   const u=group(shell,0,0,.079);u.rotation.y=i*.267
   const f=ball(u,i%2?0xf3a598:0xffddd2,0,.037,-.11,.045,.037,.159)
   f.rotation.x=-.41
  }
  solidColorMesh(site,shell)
  const pearl=mesh(site,sphere,new T.MeshStandardMaterial({color:0xfff5ed,roughness:.18,metalness:.161}),0,.21,0,.109,.109,.109)
  const glow=glowSprite(site,0,.19,0,.643,0xffdd8f)
  const ringlet=ring(site,new T.MeshBasicMaterial({color:0xffdfde}),0,0,0,.306,.017,48)
  treasureSites.push({x,z,site,pearl,glow,ringlet})
 }
 if(seaRise){
  const btn=$('#surgeView');btn.hidden=false
  btn.onclick=()=>{
   highWater=!highWater;btn.textContent=highWater?'查看落潮':'查看涨潮'
   btn.setAttribute('aria-pressed',!highWater);clearPreview()
   notice((highWater?'潮水涨起':'潮水退去')+' · 通关以最高潮位为准')
  }
 }
 for(let [x,z]of chart.refuges||[]){
  let beacon=group(scene,x,.063,z)
  let mat=new T.MeshBasicMaterial({color:0x94faff})
  ring(beacon,mat,0,0,0,.403,.022,52)
  ring(beacon,mat,0,0,0,.342,.007,52)
  const turtle=tinyTurtle(beacon)
  sanctuaries.push({beacon,mat,turtle})
 }
}
function animateIsle(){
 if(!chart)return
 if(seaRise){
  const u=sea.uniforms.surge,goal=highWater?seaRise:0
  u.value=abs(u.value-goal)<.001?goal:u.value+(goal-u.value)*.17
 }
 treasureSites.forEach(({x,z,site,pearl,glow,ringlet},i)=>{
  const found=result.found[i]
  site.position.y=max(.056,H(x,z)+.019)
  pearl.position.y=.171+.043*sin(time*2.46+i)
  glow.visible=found;ringlet.rotation.z=time
  ringlet.material.color.setHex(found?0xffdf75:0xffdde7)
  pearl.material.color.setHex(found?0xffd073:0xfff3f0)
 })
 anchors.forEach(({x,z,tower,glow,halo,aura,tint,signal},i)=>{
  tower.position.y=H(x,z)-.026
  glow.color.setHex(result.joined[i]?tint:0x617781)
  if(signal){
   signal.position.y=chart.beds?.071:max(.064,H(x,z)+.032)
   signal.material.color.setHex(result.buds[i]?0xffec6e:tint)
  }
  aura.visible=result.joined[i];aura.material.opacity=.46+.09*sin(3*time)
  halo.visible=summitTrial&&H(x,z)<=.56
  halo.position.y=.56+.012*sin(time*2)
 })
 sanctuaries.forEach(({beacon,mat,turtle})=>{
  const {x,z}=beacon.position
  beacon.position.y=max(.042,H(x,z)+.05)
  mat.color.setHex(H(x,z)<-.065?0x93fcff:0xff8051)
  turtle.position.set(.118*cos(time),.04+.024*sin(time*2),.118*sin(time))
  turtle.rotation.y=-time-PI/2
 })
}
function goMap(place){
 if(place===mode){panel.close();return}
 location.hash=place
}
addEventListener('hashchange',async()=>{if(location.hash.slice(1)!==requested){await Promise.all([save(),Score.leave()]);location.reload()}})
// An in-game reset or import must reopen the chosen map even when that
// operation, or the preceding session, has just completed the fifth wish.
function reloadCurrentMap(){
 if(!requested&&storySea&&familiar())history.replaceState(history.state,'','#story')
 location.reload()
}
function restartMap(){
 if(confirm('清空本张海图的建造进度重新开始？最佳成绩会保留。')){
  try{East.discard();localStorage.setItem(key,'null');localStorage.setItem(key+'.fresh','true');reloadCurrentMap()}catch{notice('存储不可用')}
 }
}
function randomSea(){goMap('tide-'+(10000+Math.floor(Math.random()*89999)))}
// The map cards are small woodcut landscapes, with actual beacon counts and routes.
function mapPicture(c){
 const id=charts.findIndex(a=>a.name===c.name),sky=['#acdcd2','#f4c1a4','#8ec9d0','#9ea7c6','#b4ccd1','#414d70'][id%6],night=id%6===5
 const tree=['#23705c','#f08385','#25716c','#abc379','#22535b','#a2746b'][id%6]
 const u='mapSea'+id,px=x=>32+34*x/(c.scale||1),pz=z=>43.5+7*z/(c.scale||1)
 let seed=randFrom(73+id),plot='<defs><linearGradient id="'+u+'" x1="0" x2=".24" y1="0" y2="1"><stop stop-color="'+sky+'"/><stop offset=".58" stop-color="'+c.tint+'"/><stop offset="1" stop-color="#174956"/></linearGradient></defs>'
 plot+='<rect width="200" height="80" fill="url(#'+u+')"/><circle cx="'+(id%2?47:145)+'" cy="17" r="10" fill="#fff3c1" opacity=".84"/>'
 for(let j=0;j<2;j++){
  let hills='M-2 28'
  for(let i=0;i<34;i++)hills+=' L'+(i*6.2)+' '+(19+j*5+5*Math.sin(i*.58+id)+seed()*5)
  plot+='<path fill="#264f58" d="'+hills+'H-2Z" opacity="'+(.15+j*.11)+'"/>'
 }
 for(let j=0;j<30;j++){
  let x=seed()*194,y=27+seed()*49,w=2+seed()*18
  plot+='<path d="M'+x+' '+y+'q'+w/2+' -2 '+w+' 0" fill="none" stroke="#fff7d3" stroke-opacity="'+(seed()*.38+.15)+'" stroke-width=".75"/>'
 }
 for(let j=0;j<4;j++)plot+='<path d="M'+(65+j*9)+' '+(10+seed()*7)+'q3 -1 4 2q1 -3 4 -2" stroke="#19444d" fill="none" opacity=".63" stroke-width=".8"/>'
 if(c.kind==='lagoon'){
  for(let [w,k] of [[20,'#f7e5ad'],[16,'#829d67']])plot+='<path d="M55 52C53 20 138 20 142 52" stroke="'+k+'" stroke-width="'+w+'" fill="none" stroke-linecap="round"/>'
 }
 if(c.kind==='mirrors')for(let [x,z] of c.refuges){
  for(let [w,color]of [[10,'#f9d897'],[7,'#679267']])plot+='<path d="M'+(px(x)-20)+' '+(pz(z)+3)+'a20 12 0 1 1 40 0" stroke="'+color+'" fill="none" stroke-width="'+w+'" stroke-linecap="round"/>'
 }
 if(c.kind==='surge')for(let i=0;i<3;i++)plot+='<path d="M'+(11+i*51)+' '+(41+i*9)+'q12 2 20 -7t14 2q-5 -4 -10 3t-24 5" stroke="#c2f6ed" fill="#a9f2f0" fill-opacity=".43" stroke-linecap="round" stroke-width="2"/>'
 if(c.kind==='divide')for(let i=0;i<2;i++){
  const [[a,b],[d,e]]=c.pins.slice(i*2)
  plot+='<path d="M'+px(a)+' '+pz(b)+' Q96 '+(i?22:64)+' '+px(d)+' '+pz(e)+'" stroke="'+(i?'#ff9572':'#ffe29c')+'" stroke-linecap="round" stroke-dasharray="3 4" stroke-width="2.2" fill="none"/>'
 }
 if(c.kind==='ascend')plot+='<g fill="#fbd18d"><path d="M5 14q11 7 23 -1T57 10l9 -4 -2 7 7 1 -9 5 -7 -5q-12 -6 -25 2T5 14M34 13l-6 -10 11 5 5 -6 1 8Z"/><path d="M63 17q12 -4 12 2" stroke="#efae55" fill="none"/></g>'
 for(let [x,z]of c.refuges||[])plot+='<g transform="translate('+px(x)+' '+pz(z)+')"><ellipse rx="13" ry="5" fill="#0eb3c1" stroke="#f2fff1"/><ellipse rx="8" ry="3" fill="#307c9e" stroke="#a1fff3"/></g>'
 for(const [x,z]of c.pins.slice().sort((a,b)=>a[1]-b[1])){
  let b=px(x),h=pz(z),ix=c.pins.findIndex(p=>p[0]===x&&p[1]===z)
  const lamp=c.beds?['#ffb1d2','#fd7253','#50ebbf'][ix]:c.kind==='divide'&&ix>1?'#ff7151':'#ffed9e'
  plot+='<g transform="translate('+b+' '+h+')"><ellipse rx="23" ry="7" cy="2" fill="none" stroke="#bdf5df" stroke-width=".65"/><ellipse rx="19" ry="6" cy="1" fill="#f5cd83"/><path d="M-18 0L-13 -4 -7 -5 -2 -10 4 -9 16 -4 18 0Q0 7 -18 0Z" fill="#87ac65"/>'
  if(id===4||id===11){
   plot+='<path d="M-16 -1L-4 -23 1 -20 4 -14 12 -17 17 0Z" fill="#3e6867"/><path d="M-16 -1L-4 -23 1 -20 4 -14 -5 -10Z" fill="#76958c"/><path d="M-9 -13L-4 -23 1 -20 4 -14 -1 -16 -4 -13 -6 -15Z" fill="#fffbe8"/>'
  }else{
   for(let j=0;j<3;j++){
    let a=-13+j*5,y=-3-seed()*6
    plot+='<path stroke="#553c2d" d="M'+a+' -1v-7"/>'+(c.beds&&ix<2?'<circle cx="'+a+'" cy="'+y+'" r="4.7" fill="'+(ix?'#ec693f':'#ffb4be')+'"/>':id===1?'<circle cx="'+a+'" cy="'+y+'" r="5" fill="'+(j===1?'#fab5a8':tree)+'"/>':'<path d="M'+(a-4)+' -4l4 '+(y-1)+' 4 '+(1-y)+'Z" fill="'+tree+'"/>')
   }
  }
  plot+='<path d="M8 0V-14" stroke="#732e1b" stroke-width="2"/><circle cx="8" cy="-10" r="7" fill="#ffcf5c" opacity=".45"/><rect x="5" y="-14" width="6" height="8" rx="2" fill="'+lamp+'"/><path d="M2 -13l6 -5 6 5z" fill="#183e41"/><path d="M7 6l-1 3h5l-2 -3M7 11h3" stroke="#fec770" opacity="'+(night?.95:.57)+'"/></g>'
 }
 for(let [x,z]of c.gems||[])plot+='<g transform="translate('+px(x)+' '+pz(z)+')"><circle r="7" fill="#fff5ba" opacity=".23"/><circle r="3.8" fill="#faf8e4" stroke="#ffcd7e"/><path d="M-6 2q6 10 12 0q-6 5 -12 0Z" fill="#ff9e97"/></g>'
 return '<svg viewBox="0 0 200 80" aria-hidden="true" preserveAspectRatio="none">'+plot+'</svg>'
}
function openCharts(page=chartId>=6?1:0,legacy=classicTrial){
 if(typeof page!=='number')page=chartId>=6?1:0
 const edition=legacy?'classic-':'isle-',collection=legacy?classicCharts:classicCharts.map(enlarge)
 let total=chartRecords(edition).reduce((a,b)=>a+b,0)
 let html='<div class="modes">'+[['story',storyRank()?'继续主线':'山海纪事',East.card()],['free','自由造境','四倍全海 · 开局尽览']].map(([id,n,s])=>'<button class="'+(id===mode?'on':'')+'" onclick="goMap(\''+id+'\')">'+badge(id==='story'?'book':'sprig')+'<span><b>'+n+'</b><small>'+s+'</small></span></button>').join('')+'</div>'
 html+=oceanCard()+trialCard()
 html+='<div class="isleTop"><h3>'+(legacy?'经典试炼':'群岛试炼')+'</h3><button class="edition" onclick="openCharts('+page+','+!legacy+')">'+(legacy?'返回拓境版':'经典试炼')+'</button><span>已收集 '+total+' / 36 星</span></div><div class="islePages"><button id="volume1" class="'+(!page?'on':'')+'" onclick="openCharts(0,'+legacy+')">上卷 · 初渡</button><button id="volume2" class="'+(page?'on':'')+'" onclick="openCharts(1,'+legacy+')">下卷 · 异闻</button></div><p class="prize">'+plansText()+' · 回到纪事或自由造境，点「营造」布置新岛</p>'+FeatherPath.next(false)+'<div class="mapGrid">'
 collection.forEach((c,i)=>{
  if(floor(i/6)!==page)return
  let id=edition+(i+1),record=stamps[id]
  html+='<button class="chartTile '+(mode===id?'current':'')+'" id="to'+i+'" onclick="goMap(\''+id+'\')">'+mapPicture(c)+'<span><b>'+c.name+'</b><small>'+labels[c.kind]+'</small></span><span class="score">'+'★'.repeat(record?.stars||0)+'☆'.repeat(3-(record?.stars||0))+'<small>'+(record?'最佳 '+record.stones+' 石':c.budget+' 石目标')+'</small></span></button>'
 })
 html+='</div><div class="isleTop"><h3>潮汐漫游</h3><small>同一潮谱，地形相同</small></div><div class="actions tides"><button class="on" onclick="goMap(\'tide-'+dailyKey()+'\')">今日海域</button><button onclick="randomSea()">随机海域</button><input aria-label="潮谱编号" id="tideCode" placeholder="输入潮谱编号" inputmode="numeric" maxlength="8"><button onclick="travelCode()">前往</button></div>'
 const ids=readLocal('jingwei.16.tides',[])
 if(Array.isArray(ids)&&ids.length){
  html+='<div class="actions tides">'+ids.filter(x=>typeof x==='string'&&/^tide-[1-9][0-9]{0,7}$/.test(x)).map(x=>'<button onclick="goMap(\''+x+'\')">'+x.slice(5)+' · '+(stamps[x]?.stars||0)+' 星</button>').join('')+'</div>'
 }
 html+='<p class="hint">每张海图独立保存。先接通灯台，再试着少用石头、多种树。撤销或重试不会清除最佳成绩。</p>'
 dialogView('东海舆图',chart?chart.name:free?'自由造境':endless?'无尽海域':'山海纪事',html,true)
}
function travelCode(){
 const code=$('#tideCode')
 if(!/^[1-9][0-9]{0,7}$/.test(code.value.trim())){code.setCustomValidity('请输入 1 至 8 位正整数');code.reportValidity();code.oninput=()=>code.setCustomValidity('');return}
 goMap('tide-'+code.value.trim())
}
