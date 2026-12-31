function dialogView(title,eyebrow,body,wide=false){
 panel.classList.toggle('wide',wide)
 panel.innerHTML='<div class="dialogHead"><div><small>'+eyebrow+'</small><h2>'+title+'</h2></div><button aria-label="关闭" onclick="panel.close()">×</button></div><div class="content">'+body+'</div>'
 if(!panel.open)panel.showModal()
 panel.scrollTop=0
}
function storyRank(){return FeatherPath.exportRecord().wishes}
function showBook(end=false){
 if(endless)return arch.book()
 const pages=tale.slice(0,5).map(([title,goal],i)=>'<section class="'+(i>stage?'locked':'')+'"><strong>'+(i<stage?'已成':i===stage?'当前':'未至')+' · '+title+'</strong>'+goal+'</section>').join('')
 let place=chart?chart.name:free?'自由造境':'山海纪事'
 const prefix=chart?'试炼 · '+chart.scene:place
 dialogView(end?'长堤已成，山海相逢':'山海册',prefix,
 '<p class="summary">衔石 '+drops+' 次　林木 '+plants.length+' 棵　历时 '+floor(age/60)+' 分</p>'+
 Annals.entry()+
 coastLeaf()+
 (mode==='story'?FeatherPath.banner():'')+
 (end?'<p>沧海未平，山河已生。终章《山海无尽》已开卷。</p><p>下次打开游戏将进入无尽海域。想继续寻珍，可从「海图」返回「山海纪事」。</p>':'')+
 (!chart&&!free?'<details><summary>主线心愿　'+stage+' / 5</summary>'+pages+'</details>':'')+
 (!chart&&!free&&stage===5?'<details><summary>东海寻珍</summary>'+quests.map((q,j)=>'<section><strong>'+q[2]+'</strong>'+(unlocked[j]?q[4]:q[3])+'</section>').join('')+'</details>':'')+
 '<button class="discover" onclick="showAtlas()">'+badge('leaf')+'生灵图鉴　'+seenCount()+' / '+bestiary.length+'　›</button>'+
 '<details><summary>材料与树木</summary><section>点已选材料换品种。海沙铺得宽，适合填浅水。玄石堆得高，可垒峰或填深沟。石子介于两者之间。<br>点已选树枝可换青松、碧桃或丹枫。不同的树会吸引不同生灵。山海纪事里，三棵树引来伙伴后，每投六颗石子能召来一次东风，强化接下来的三颗石子。</section></details>'+
 '<details><summary>典籍与制作</summary><section>精卫事本于《山海经·北山经》。父女相认、雏鸟得救、应龙相助与群岛灯火为本作演绎。三维渲染采用 Three.js r160，遵循 MIT 许可。</section></details>'+
 '<div class="actions"><button class="on" onclick="panel.close()">返回山海</button><button onclick="openCharts()">海图</button>'+
 (chart?'<button onclick="islandReport(result.main)">本关目标</button>':'<button onclick="switchSea()">'+(free?'回到纪事':'自由造境')+'</button>')+
 '<button onclick="replay()">造岛回放</button><button onclick="photo()">保存风景</button>'+
 '<button onclick="backup()">导出进度</button><button onclick="restore()">导入进度</button><button onclick="skyOptions()">时辰与季节</button></div>'+
 '<p class="hint">进度保存在当前浏览器。每份进度含当前海图、最佳成绩和生灵图鉴。导入时，成绩取最佳，图鉴合并。照片不含游戏界面。切换浏览器或移动文件前，请先导出。</p>')
}
function switchSea(){goMap(free?'story':'free')}

// Read the same local habitat as the renderer, never the global trade totals.
function coastLeaf(){
 if(chart||trialHarbor)return ''
 const nearby=Ecology.view().filter(s=>s.i>=0)
 const best=nearby.sort((a,b)=>b.forest-a.forest||b.age-a.age||Number(b.k==='cherry')-Number(a.k==='cherry'))[0]
 const level=!best?0:best.forest>=.99?3:best.forest>0?2:1
 const verse=['潮退石初露','一枝生新叶','林间花渐繁','新洲有归鸟'][level]
 const hint=['圈填浅水，露出沙洲后种下两株相邻的碧桃。','再近植一株同种树，或将三棵树种在一起。','林下花草渐生，离岛后也会继续生长。','静看雀鸟起落。入夜后，两株碧桃间还会亮起流萤。'][level]
 const bloom=level>0?`<path d="M117 80Q104 57 116 44T112 20M111 56Q87 59 78 39M113 45Q130 46 142 30M109 37L94 26" fill="none" stroke="#654c37" stroke-width="3.4" stroke-linecap="round"/>
 ${[[76,38],[99,28],[118,19],[143,29],[129,39],[91,47]].map(([x,y],i)=>`<g transform="translate(${x} ${y}) rotate(${i*37})">
 <path fill="#668570" d="M0 3q-8-13-20-8Q-13 4 0 3M0 1q8-8 16-2Q9 6 0 1"/>
 ${level>=2?'<path fill="#e39176" d="M0 0C-18 1-8-14-2-7Q5-17 9-6Q18-1 8 3Q7 13 0 6Q-10 10-7 1Z"/><circle cy="-2" r="3" fill="#fff2b9"/>':''}</g>`).join('')}`:''
 const art=`<svg viewBox="0 0 190 100" aria-hidden="true"><circle cx="48" cy="32" r="17" fill="#f0b16d" opacity=".73"/>
 <path fill="#6c9992" opacity=".35" d="M0 66L14 53L26 59L48 42L60 56L94 39L103 52L137 28L147 45L164 35L190 56V85H0Z"/>
 <path d="M0 68Q70 62 190 67V100H0Z" fill="#99c4b8"/><path d="M14 74h45m66 16h53M41 95h66M21 84h102" stroke="#fff6db" stroke-width="2"/>
 <path fill="#44716a" d="M52 81L81 72L94 60L103 62L117 69L143 73L159 83Z"/><path fill="#e3cca0" d="M47 84Q85 79 90 71T128 72L160 80L169 83Z"/>${bloom}
 ${level===3?'<path d="M41 34q5-2 10 4q2-7 11-8M15 46q6-1 9 3q2-6 8-6" stroke="#264542" stroke-width="2" fill="none"/>':''}</svg>`
 return `<section class="coastLeaf">${art}<div><strong>海岸花信　·　${verse}</strong><span>${hint}</span></div>${best?`<button id="seekGrove" onclick="seekGrove(${best.i})">寻林</button>`:''}</section>`
}
function seekGrove(i){
 const spot=plants[i]
 if(!spot)return
 panel.close();$('#home').click()
 const [x,z]=spot
 target.set(x,H(x,z)+.55,z);pitch=.50;setZoom(3.48)
 if(prefs.calm)center.copy(target)
}
function portrait(id){return '<img class="portrait '+id+'" src="'+portraits[id]+'" alt="" draggable="false">'}
function showAtlas(){
 const cards=bestiary.map(([id,name,tip,origin])=>'<div class="animal '+(discovered[id]?'found':'')+'">'+portrait(id)+'<span><b>'+name+'</b><small>'+(discovered[id]?'已相遇':'待发现')+'</small></span><p>'+(discovered[id]?origin+' ':'')+tip+'</p>'+
 (canVisit(id)?'<button onclick="visit(\''+id+'\')">寻踪 ›</button>':'')+'</div>').join('')
 dialogView('生灵图鉴','东海札记 · '+seenCount()+' / '+bestiary.length,'<div class="wildGrid">'+cards+'</div><div class="actions"><button onclick="showBook()">回到山海册</button><button class="on" onclick="panel.close()">返回山海</button></div>',true)
}

