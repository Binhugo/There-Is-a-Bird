const panel=$('#panel'),free=mode==='free',route=Array.from({length:8},(_,i)=>[.85+i*.32,1-i*.41])
let reached=0,stage=-1,season=0,weather=[],lights=[],dragon=[],visitors=[],ready=false
const guide=group(scene,0,0,0),jade=0x99ffe2
ring(guide,new T.MeshBasicMaterial({color:jade}),0,0,0,.22,.022)
const lantern=mesh(guide,new T.OctahedronGeometry(.115),new T.MeshBasicMaterial({color:0xfff2a7}),0,.26,0,1,1.7,1)
const tale=[
['沧海一粟','让第一片陆地露出海面','女娃游于东海，溺而不返。发鸠山上，一只白喙赤足的小鸟第一次振翅。'],
['草木初生','在新岛上种下三棵树','浪花间露出一小块干燥的岩石。精卫从西山衔来一枝新绿。'],
['百鸟来仪','连起前三盏海灯','第三株幼苗舒展枝叶时，林间传来一声回应。从今天起，精卫有了同行者。'],
['潮生长堤','将海堤延伸至第六盏灯','潮水退去，石缝中留下贝壳。远处的灯火照亮一条通往深海的路。'],
['应龙归海','连通最后两盏海灯','云层深处传来雷声。海面下，一道金色的脊背沿着堤岸游动。'],
['山海相逢','东海长堤已成 · 自由建造','浪花越过长堤，落在精卫的赤足旁。她听见岸上的雏鸟在叫自己的名字。山海未尽，精卫不息。']]
function pathLength(sample=H){
 let n=0
 for(let j=0;j<route.length;j++){
 let [x,z]=route[j],ok=true
 for(let k=0;k<=10;k++){
 let t=j?k/10:0
 if(sample(x-.32*t,z+.41*t)<.018){ok=false;break}
 }
 if(!ok)break
 n++
 }
 return n
}
function destination(){
 let j=min(7,reached),[x,z]=route[j]
 if(j)for(let i=10;i>=0;i--){
 let t=i/10
 if(H(x-.32*t,z+.41*t)<.018)return [x-.32*t*.72,z+.41*t*.72]
 }
 return [x,z]
}
function storyStep(land,trees,lights){
 return !land?0:trees<3?1:version<4?2:lights<3?2:lights<6?3:lights<8?4:5
}
function updateStory(){
 const before=stage
 reached=pathLength()
 stage=storyStep(hasLand,plants.length,reached)
 if(free)stage=5;$('#watch').hidden=stage<4
 guide.visible=version>=4&&!free&&stage>=2&&stage<5
 if(guide.visible){
 const [x,z]=destination()
 guide.position.set(x,max(.065,H(x,z)+.07),z)
 }
 if(version>=4){
 $('#chapter').textContent=free?'无拘 · 东海':stage===5?'终章 · 东海':'第'+ '一二三四五'[stage]+'愿 · 东海'
 $('#title').textContent=free?'自由造境':tale[stage][0]
 $('#goal').textContent=free?'随心造岛，点木成林':tale[stage][1]
 $('progress').value=stage===0?min(.93,drops/3):stage===1?plants.length/3:free?1:reached/8
 if(stage>=2)$('#stats').textContent=(free?'造地 '+drops+' 次':'海灯 '+reached+' / 8')+' · 林木 '+plants.length+' 棵'
 if(stage===1&&!twig)$('#tip').textContent='先补一颗石子扩大岛面，再切换树枝种树'
 if(stage===0)$('#tip').textContent='点击金圈投石 · 长按连续填海'
 if(guide.visible&&!twig)$('#tip').textContent='点击玉色光圈筑堤 · 点「引路」自动填至下一处'
 if(free)$('#tip').textContent='自由造境 · 点击直接造地或种树'
 if(stage===5&&!free)$('#tip').textContent='长堤已成 · 打开山海册回顾旅程'
 }
 if(version>=4&&twig&&stage===1)$('#tip').textContent='点击新岛种树 · 种不下时切换石子扩岛'
 $('#route').hidden=!guide.visible
 if(guide.visible)$('#route').innerHTML='<button class="on" onclick="lead()">引路　'+(reached+1)+' / 8</button>'
 if(ready&&before!==stage&&!free&&version>=7){
 if(stage===4||stage===5)Score.cue(2,22)
 if(stage===5){if(!zone){continuous(false);order=null;}clearTimeout(toast);$("#note").style.opacity=0;setTimeout(()=>showBook(true),20)}
 else notice(tale[stage][0]+' · '+tale[stage][1])
 }
}
function lead(){
 if(!guide.visible)return
 if(paused)pause()
 if(follow||watch)$('#home').click()
 material(false)
 const [x,z]=destination()
 if(job&&phase!=='idle'&&!job.twig&&hypot(job.x-x,job.z-z)<.05){continuous(true);return}
 order={x,z,twig:false,type:stoneType};mark(x,z);continuous(true)
}
function download(blob,name){
 let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function backup(){if(endless)return arch.export();download(new Blob([snapshot()],{type:'application/json'}),'有鸟焉-V1.6-'+mode+'.json')}
function restore(){
 if(endless)return arch.import()
 let input=document.createElement('input');input.type='file';input.accept='.json'
 input.onchange=async()=>{
 try{
 let file=input.files[0];if(file.size>2800000)throw Error()
 let data=validate(JSON.parse(await file.text()))
 if(!data)throw Error()
 if(confirm('覆盖当前地图进度？海图最佳成绩和生灵图鉴会合并保留。')){storeMap(data);if(!mergeCollection(data))alert('地图已导入，存储空间不足，未能合并全部收藏。');location.reload()}
 }catch{alert('无法读取进度，请选择本作导出的 JSON 文件并允许本地存储。')}
 };input.click()
}


function initWorld(){
 ready=true;createPearls();relics()
 $('#book').onclick=()=>{$('#book').classList.remove('unread');showBook()}
 $('#auto').hidden=false
 
 if(!chart&&!endless&&version>=4&&!free)for(let [x,z] of route){
 let l=group(scene,x,0,z);lights.push(l)
 cyl(l,0x704022,0,.19,0,.018,.029,.42,7)
 ball(l,new T.MeshBasicMaterial({color:0xae7458}),0,.42,0,.084,.126,.084)
 cyl(l,0x46423b,0,.55,0,.019,.112,.075,6)
 cyl(l,gold,0,.29,0,.067,.026,.066,6);glowSprite(l,0,.42,0,.82,0xffb64d)
 }
 if(version>=3){
 for(let i=0;i<9;i++){
 let b=group(scene,0,0,0)
 ball(b,0xf5b735,0,0,0,.017,.019,.071)
 for(let s of [-1,1]){
 let w=group(b,0,0,0)
 const wing=new T.Group()
 mesh(wing,gem,0x742f24,s*.089,0,.041,.087,.012,.062).rotation.y=-s*.58
 mesh(wing,gem,i%2?0xffbc54:0xffee99,s*.082,.003,.042,.078,.012,.055).rotation.y=-s*.58
 mesh(wing,gem,0xe55129,s*.065,0,-.042,.057,.011,.049)
 poly(wing,0xffd375,s*.053,.007,-.038,.04,.009,.031)
 for(let j=0;j<4;j++)poly(wing,0xfffcdf,s*(.077+.02*j),.011,.092-j*.016,.007,.005,.007)
 poly(wing,0x431f2a,s*.112,.014,.043,.017,.005,.018)
 poly(wing,0xffeecd,s*.112,.018,.043,.008,.002,.008)
 mesh(w,bakeParts(wing),cutMat,0,0,0)
 timber(w,0x673d27,V(0,.009,.057),V(s*.044,.027,.117),.004,.002,4)
 }
 visitors.push(b)
 }
 }
 if(version>=5){
 let points=new T.BufferGeometry(),data=new Float32Array(360*3)
 for(let i=0;i<data.length;i+=3){let a=rnd()*tau,r=5.6*sqrt(rnd());data[i]=r*sin(a);data[i+1]=rnd()*5;data[i+2]=r*cos(a)}
 points.setAttribute('position',new T.BufferAttribute(data,3))
 weather=new T.Points(points,new T.PointsMaterial({size:2.6,sizeAttenuation:false,color:0xffffff,transparent:true,opacity:.85}))
 scene.add(weather)
 }
 dragon=makeYinglong()
}
function animateWorld(){
 drift();guide.rotation.y=time*1.5;lantern.position.y=.27+.062*sin(time*3)
 lights.forEach((l,i)=>{
 l.visible=stage>=2;l.position.y=max(0,H(l.position.x,l.position.z))
 l.children[1].material.color.setHex(i<reached?0xffc044:0x668286)
 l.scale.setScalar(i<reached?1:.63);l.children[4].visible=i<reached;l.children[4].material.opacity=.32+.36*(1-frameLight)
 })
 visitors.forEach((b,i)=>{
 b.visible=trees.length>i/2
 if(!b.visible)return
 let a=time*(1.5+i*.04)+i*2.34,p=trees[i%trees.length].position
 b.position.set(p.x+.51*sin(a),p.y+.65+.22*cos(a*2),p.z+.43*cos(a))
 b.rotation.y=a+PI/2;b.children[1].rotation.z=sin(time*24);b.children[2].rotation.z=-sin(time*24)
 })
 if(version>=5){
 weather.visible=!prefs.calm&&season!==1;weather.material.color.setHex([0xffcacc,0xffffff,0xf69d39,0xffffff][season])
 const p=weather.geometry.attributes.position
 for(let i=0;i<p.count;i++)p.setY(i,((i*3.87-time*(.53+.13*sin(i)))%5+5)%5)
 p.needsUpdate=true;weather.position.x=.28*sin(time*.85);weather.material.opacity=season===3?.71:.50

 }
 dragon.update()
}


const quests=[
 [-1.5,3.42,'潮音螺','让珠光处露出海面','潮声从远方传来。精卫习得疾风，飞行加快。'],
 [3.5,2.42,'扶桑种','在珠光旁种下两棵树','两株幼木相望，白花在枝头绽放。'],
 [.24,-3.86,'昆仑玉','让珠光处形成高地','金玉重见天日。此后石子能抬升更多土地。']
]
let pearls=[],unlocked=[],previousCount=-1
function createPearls(){
 if(endless||chart||version<10||free)return
 quests.forEach(([x,z],j)=>{
 let root=group(scene,x,0,z)
 ring(root,new T.MeshBasicMaterial({color:0xffcf87}),0,0,0,.32,.017)
 let gemRoot=group(root,0,.35,0)
 if(!j){
 for(let i=0;i<9;i++)ball(gemRoot,i%2?0xffac7c:0xffddad,0,.025*i,0,.16-i*.015,.055,.125-i*.009)
 }else if(j===1){
 cyl(gemRoot,gold,0,0,0,.016,.02,.25)
 for(let i=0;i<6;i++){let petal=ball(gemRoot,0xfffbcb,.103*cos(i*PI/3),.103*sin(i*PI/3),0,.11,.058,.045);petal.rotation.z=i*PI/3}
 ball(gemRoot,gold,0,0,.036,.07,.07,.06)
 }else ring(gemRoot,0x39e3ab,0,0,0,.135,.054).rotation.x=.24
 pearls.push(root)
 })
}
function foundRelics(sample,forest){
 return quests.map(([x,z],j)=>j===0?sample(x,z)>.025:j===1?forest.filter(([a,b])=>hypot(x-a,z-b)<.86).length>=2:sample(x,z)>.59)
}
function relics(){
 if(endless||chart||!ready||version<10||free||stage!==5)return
 const old=unlocked
 unlocked=foundRelics(H,plants)
 let count=unlocked.filter(Boolean).length
 let i=unlocked.findIndex(v=>!v)
 $('#title').textContent=count===3?'山海藏珍':'东海寻珍'
 $('#goal').textContent=i<0?'三宝归位 · 自由建造':quests[i][3]
 $('#stats').textContent='珍宝 '+count+' / 3　·　树木 '+plants.length+' 棵'
 $('progress').value=count/3
 $('#tip').textContent=i<0?'长堤已成，三宝归位 · 山海册可保存风景':quests[i][2]+' · '+['在海螺下方填海','先填出一座小岛，再在花旁种树','向同一处反复投石，堆成山峰'][i]
 if(unlocked[1])trees.forEach(g=>{
 if(g.userData.flowers||hypot(g.position.x-3.5,g.position.z-2.42)>.86)return
 g.userData.flowers=true
 for(let i=0;i<10;i++)ball(g,0xfff7de,.31*cos(i*2.4),.66+.25*sin(i*3.7),.31*sin(i*2.4),.071,.055,.071)
 })
 if(previousCount>=0&&count>previousCount){
 let j=unlocked.findIndex((ok,k)=>ok&&!old[k]);notice('寻得'+quests[j][2]+' · '+quests[j][4]);tone(980,.5,.05,1760)
 }
 previousCount=count
 pearls.forEach((p,j)=>{p.visible=j===i||unlocked[j];p.children[0].visible=!unlocked[j];p.position.y=max(0,H(p.position.x,p.position.z))+.056})
}
function drift(){
 pearls.forEach((p,i)=>{
 if(stage!==5)p.visible=false
 p.children[1].rotation.y=time*.87
 p.children[1].position.y=.25+.045*sin(time*2+i)
 })
}

