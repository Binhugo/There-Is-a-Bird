// The same sea grid is used by the story, garden, and short island puzzles.
// Each puzzle supplies its own submarine shelves, survey points, and scoring rules.
const classicCharts=[
 {name:'两岸初晴',scene:'碧湾',kind:'link',pins:[[.32,1.34],[3.17,.84]],shelf:[[1.7,1.05,2,.67,.24]],budget:6,grove:1,tint:'#458983',desc:'从一座灯台出发，在浅滩搭起石桥。两座灯台之间有路就行，不必走直线。'},
 {name:'三屿桃花',scene:'花汀',kind:'link',pins:[[.55,2.18],[3.64,1.02],[1.65,-1.73]],shelf:[[1.92,.53,1.76,1.94,.17]],budget:12,grove:3,tree:'cherry',tint:'#ac6864',desc:'三座沙洲之间暗藏浅脊。修出一条三岔堤，再把桃花带到新岸上。'},
 {name:'灵龟洄湾',scene:'潮沟',kind:'refuge',pins:[[.2,.49],[3.94,.08]],refuges:[[2.04,.28]],shelf:[[1.87,-.76,2.5,.64,.29],[2.26,1.5,2,.62,.15]],budget:9,grove:2,tint:'#337283',desc:'让两灯相连，也要让海龟能游回外海。绕过蓝色水眼，留出一条有水的路。'},
 {name:'月牙藏海',scene:'泻湖',kind:'lagoon',pins:[[.63,1.11],[3.26,1.11]],refuges:[[1.94,.24]],shelf:[],budget:5,grove:2,tree:'pine',tint:'#44628a',desc:'补上月牙岛朝南的缺口。蓝色水眼须留在堤内，与外海隔开又不被填平。'},
 {name:'双峰望雪',scene:'松岭',kind:'peaks',pins:[[.54,1.5],[2.14,-1.9]],shelf:[[1.26,-.1,.91,1.72,.18]],budget:10,grove:2,tree:'maple',tint:'#827a67',desc:'在两盏山灯下各堆一座高峰，让峰顶超过金色标线。两峰间还要修通山脊。'},
 {name:'万家潮灯',scene:'星津',kind:'refuge',pins:[[.22,2.95],[3.56,1.96],[3.12,-2.02],[.23,-1.61]],refuges:[[1.83,.48]],shelf:[[1.75,2.38,2.42,.85,.21],[3.27,.12,.84,2.51,.23],[1.6,-1.71,1.9,.68,.17]],budget:16,grove:4,tint:'#475479',desc:'四座灯台都要能步行到达。海龟仍要从水眼游回外海，留意最后一段堤是否封住了水道。'},
 {name:'鸳鸯分汊',scene:'双汀',kind:'divide',pins:[[.43,1.19],[3.98,.63],[.78,-.78],[3.51,-1.79]],shelf:[[2.36,1.09,2,.65,.219],[1.89,-1.23,2.12,.49,.273]],budget:12,grove:3,tree:'cherry',tint:'#40837d',desc:'金灯和朱灯各有来路。筑两条互不接触的堤，让同色灯台成对连通。若两色串了岸，退回一步，在窄处改用玄石。'},
 {name:'潮头高渡',scene:'鲸涌',kind:'surge',tide:.164,pins:[[.24,1.96],[2.53,.13],[3.61,-1.99]],shelf:[[1.59,1.19,1.68,.94,.249],[3.21,-.92,.82,2.01,.215]],budget:13,grove:3,tree:'pine',tint:'#3c6c98',desc:'台旁可切换潮位。落潮时能走通的沙洲，涨潮后可能断成两段。把三灯间的整条路垫到最高潮位以上。'},
 {name:'三时花信',scene:'花坞',kind:'orchard',pins:[[.52,1.75],[3.59,1.15],[1.69,-1.83]],beds:['cherry','maple','pine'],shelf:[[2.2,.11,1.77,2.04,.218]],budget:13,grove:5,tint:'#bc756b',desc:'三盏花灯各候一季。看灯顶的珠子，在一珠粉圈种碧桃、二珠红圈种丹枫、三珠青圈种青松，再把灯台连通。枝叶只长在你亲手填出的土地上。'},
 {name:'鲛人遗珠',scene:'珠渊',kind:'pearls',pins:[[.28,2.36],[4.19,-.59]],gems:[[1.57,1.42],[2.36,-.85],[3.39,-1.61]],refuges:[[3.08,.49]],shelf:[[1.5,1.25,1.36,.91,.214],[2.96,-1.07,1.29,1.02,.149]],budget:14,grove:3,tint:'#73577e',desc:'三枚明珠沉在贝壳中。垫高贝壳下的海床，把它们和两座灯台连成一片陆地。留住海龟通往外海的水路。'},
 {name:'双月镜湖',scene:'并蒂',kind:'mirrors',pins:[[.31,.34],[2.31,.31],[4.33,.34]],refuges:[[1.23,-.28],[3.39,-.28]],shelf:[],budget:6,grove:3,tree:'maple',tint:'#386283',desc:'补上两段月牙的缺口，让水眼与外海隔开。湖中要留水，两个湖也不能互通。先沿潮线查看还在漏水的地方。'},
 {name:'应龙问海',scene:'云阙',kind:'ascend',pins:[[.25,2.55],[3.9,1.19],[1.55,-2.49]],refuges:[[1.56,.47],[3.69,-1.47]],shelf:[[2.04,2.13,2.19,.64,.242],[2.92,-.46,.87,2.63,.245],[1.94,-2.04,1.14,.89,.148]],budget:19,grove:5,tint:'#644f78',desc:'应龙飞过三座山灯。先把灯台各自垒高至金圈上方，再修一条山脊，让三峰相连。两个水眼都必须保有通往外海的水路。'}
]
function randFrom(n){let x=(n|0)||1;return ()=>{x=(Math.imul(1664525,x)+1013904223)>>>0;return x/4294967296}}
function dailyKey(){
 const d=new Date()
 return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()
}
function newSea(n){
 let rand=randFrom(n),offset=rand()*.52
 let pins=[[.1+rand()*.65,.9+rand()*1.77],[3.35+rand()*.58,rand()*2-.7],[.55+rand()*2.1,-1.3-rand()*1.55]]
 const reef=n%2===1
 return {name:'潮汐漫游',scene:'潮谱 '+n,kind:reef?'refuge':'link',pins,refuges:reef?[[1.92,.18]]:[],
  shelf:[[1.25,offset,1.65,1.2,.21],[2.92,-.4,1.1,2,.12]],budget:reef?18:16,grove:2,tree:['pine','cherry','maple'][n%3],tint:'#336761',seed:n,
  desc:'循着浅色海水接通三盏灯。'+(reef?'还要给蓝色水眼留出通往外海的水路。':'不同的潮谱会改变沙洲与灯台的位置。')}
}
// Keep the original hash for navigation. Only a bare launch uses the saved default.
const featherPathKey='jingwei.16.featherPath'
const requested=location.hash.slice(1)
const familiar=()=>readLocal('jingwei.18.tutorial',false)===true||readLocal(featherPathKey,null)?.wishes===5
const entryMap=requested||(familiar()?'endless':'story')
const seaNumber=/^tide-[1-9][0-9]{0,7}$/.test(requested)?Number(requested.slice(5)):0
const classicTrial=/^classic-(?:[1-9]|1[0-2])$/.test(requested)
const chartId=classicTrial?Number(requested.slice(8))-1:/^isle-(?:[1-9]|1[0-2])$/.test(requested)?Number(requested.slice(5))-1:-1
const scaleTable=[1.2,1.2,1.35,1.35,1.5,1.35,1.35,1.5,1.2,1.35,1.35,1.5]
function mapSpec(id){
 const big=id==='story'||id==='free',n=/^isle-(?:[1-9]|1[0-2])$/.test(id)?Number(id.slice(5))-1:-1
 const scale=big?2:n<0?1:Math.sqrt(scaleTable[n])
 const span=Math.round(90*scale)
 return {span,width:2*span+1,half:span/15,trees:big?600:180,props:big?150:40,
   radius:big?10.41:n<0?5.65:5.65*Math.sqrt(1+.79*(scaleTable[n]-1))}
}
// Make the outlying shelves real alternatives. The original floor function is
// sampled in survey coordinates so the lagoon mouths and dividing straits scale too.
function enlarge(c,i){
 const scale=Math.sqrt(scaleTable[i]),move=([x,z])=>[x*scale,z*scale]
 const d={...c,scale,budget:[7,13,11,6,11,19,12,13,15,16,6,22][i]}
 for(const k of ['pins','refuges','gems'])if(c[k])d[k]=c[k].map(move)
 d.desc+=' '+['可沿北侧沙脊绕行。','外湾有一片桃林浅滩。','北侧较浅，南堤也可通行。','沿月牙外沿补缺，勿填水眼。','峰间偏东有一条缓坡。','可从东岸或西岸绕行。','两条脊之间是分水沟。','顺东侧浅脊试筑高堤。','先连花坞，再往外扩园。','连珠时从水眼西侧经过。','分别补好两个南口。','高堤宜绕过两处蓝色潮眼。'][i]
 return d
}
const charts=classicTrial?classicCharts:classicCharts.map(enlarge)
const chart=seaNumber?newSea(seaNumber):charts[chartId]||null
const summitTrial=chart?.kind==='peaks'||chart?.kind==='ascend'
const seaRise=chart?.tide||0,dryLine=.025+seaRise
const chartNumerals=['壹','贰','叁','肆','伍','陆','柒','捌','玖','拾','拾壹','拾贰']
const trialHarbor=entryMap==='harbor',endless=entryMap==='endless'||trialHarbor
const mode=endless||chart||entryMap==='free'?entryMap:'story'
const spec=mapSpec(mode),largeSea=mode==='story'||mode==='free',storySea=mode==='story'
const profileKey='jingwei.18.chart'
function classicRecords(old){
 return Object.fromEntries(Object.entries(cleanMedals(old)).map(([k,v])=>[k.replace(/^isle-/,'classic-'),v]))
}
let stamps={...classicRecords(readLocal('jingwei.16.chart',{})),...cleanMedals(readLocal(profileKey,{}))}
const treeNames={pine:'青松',maple:'丹枫',cherry:'碧桃'}
const chartRecords=(prefix='isle-')=>charts.map((_,i)=>stamps[prefix+(i+1)]?.stars||0)
const rewardRecords=()=>chartRecords().map((n,i)=>Math.max(n,stamps['classic-'+(i+1)]?.stars||0))
function offshore(x,z,h){
 if(!chart)return h
 const original=chart.scale?classicCharts[chartId]:chart
 x/=chart.scale||1;z/=chart.scale||1
 const [u,v]=[x-1.94,z-.24]
 let d=-.51+.08*Math.sin(2.6*x+z+chartId)+.052*Math.cos(2.44*z-x)
 if(chart.seed)d+=.06*Math.sin(x*2+chart.seed+z)
 for(const [a,b,w,r,f]of chart.shelf)d+=f*Math.exp(-(((x-a)/w)**2+((z-b)/r)**2))
 if(chart.scale){const [a,b,w,r]=[[1.8,.38,2,.4],[3,1.9,1,.9],[1.84,1.58,2,.45],[1.94,1.8,1,.28],[1.82,-.12,.55,1.9],[.16,1.1,.44,2],[2.2,1.44,2,.42],[2.75,1.3,.62,1.86],[2.45,-.6,.8,1.35],[2.2,.38,.55,1.56],[2.2,1.2,1.3,.32],[1.3,.8,.72,2.5]][chartId];d+=.19*Math.exp(-(((x-a)/w)**2+((z-b)/r)**2))}
 d=Math.min(-.085,d)
 if(chart.kind==='lagoon'){
  const rim=Math.abs(Math.hypot(u,v)-1.53)
  d=Math.max(d,-.51+.82*Math.exp(-(rim**2)/.23)*Math.min(1,Math.max(0,(1.3-v)*1.7)))
 }
 if(chart.kind==='mirrors'){
  for(const [cx,cz]of original.refuges){
   const rim=Math.abs(Math.hypot(x-cx,z-cz)-1.081)
   d=Math.max(d,-.51+.83*Math.exp(-(rim**2)/.139)*Math.min(1,Math.max(0,(.764-z+cz)*3.5)))
  }
 }
 for(const [a,b]of original.pins){
  let r=Math.hypot(x-a,z-b)
  d=Math.max(d,-.51+(.68+seaRise)*Math.exp(-r*r/.55))
 }
 for(const [a,b]of original.refuges||[])d-=.33*Math.exp(-((x-a)**2+(z-b)**2)/(chart.kind==='mirrors'?.21:.44))
 return Math.max(-.8,Math.min(.45,d))
}


// Optional hints show a possible alignment, leaving material and drop positions up to the player.
function surveyLines(){
 if(!chart)return []
 const c0=chart.scale?classicCharts[chartId]:chart,[a,b,c,d]=c0.pins
 if(chart.seed)return chart.kind==='refuge'?[[a,[2,1.39],[3.12,1.06],b,[3.12,-1.13],c]]:[[a,b,c]]
 const paths=[
  [[a,b]],
  [[a,[1.84,.63],b],[c,[1.84,.63]]],
  [[a,[1.48,-.72],[2.65,-.74],b]],
  [[a,[1.94,1.55],b]],
  [[a,b]],
  [[a,b,c,d]],
  [[a,b],[c,d]],
  [[a,b,c]],
  [[a,[2,.53],b],[c,[2,.53]]],
  [[a,...(c0.gems||[]),b]],
  [[a,[1.23,.89],b,[3.39,.89],c]],
  [[a,[2.63,2],b,[2.61,-.6],c]]
 ][chartId]
 return chart.scale?paths.map(path=>path.map(([x,z])=>[x*chart.scale,z*chart.scale])):paths
}
