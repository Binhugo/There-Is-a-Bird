function dialogView(title,eyebrow,body,wide=false){
 panel.classList.toggle('wide',wide)
 panel.innerHTML='<div class="dialogHead"><div><small>'+eyebrow+'</small><h2>'+title+'</h2></div><button aria-label="关闭" onclick="panel.close()">×</button></div><div class="content">'+body+'</div>'
 if(!panel.open)panel.showModal()
 panel.scrollTop=0
}
function showBook(end=false){
 if(endless)return arch.book()
 let pages=tale.map(([title,g,text],i)=>'<section class="'+(i>stage?'locked':'')+'"><strong>'+ (i>stage?'未至 · '+title:title)+'</strong>'+(i>stage?g:text)+'</section>').join('')
 let place=chart?chart.name:free?'自由造境':'山海纪事'
 const prefix=chart?'试炼 · '+chart.scene:place
 dialogView(end?'长堤已成，山海相逢':'山海册',prefix,
 '<p class="summary">衔石 '+drops+' 次　林木 '+plants.length+' 棵　历时 '+floor(age/60)+' 分</p>'+
 (mode==='story'?FeatherPath.banner():'')+
 (end?'<p>'+tale[5][2]+'</p>':'')+
 (!chart&&!free?'<details '+(end?'open':'')+'><summary>心愿与故事　'+(stage+1)+' / 6</summary>'+pages+'</details>':'')+
 (!chart&&!free&&stage===5?'<details><summary>东海寻珍</summary>'+quests.map((q,j)=>'<section><strong>'+q[2]+'</strong>'+(unlocked[j]?q[4]:q[3])+'</section>').join('')+'</details>':'')+
 '<button class="discover" onclick="showAtlas()">'+badge('leaf')+'生灵图鉴　'+seenCount()+' / '+bestiary.length+'　›</button>'+
 '<details><summary>材料与树木</summary><section>点已选材料换品种。海沙铺得宽，适合填浅水。玄石堆得高，可垒峰或填深沟。石子介于两者之间。<br>点已选树枝可换青松、碧桃或丹枫。不同的树会吸引不同生灵。山海纪事里，三棵树引来伙伴后，每投六颗石子能召来一次东风，强化接下来的三颗石子。</section></details>'+
 '<details><summary>典籍与制作</summary><section>故事取材于《山海经·北山经》。筑堤、海灯、珍宝及岛屿试炼为游戏改编。三维渲染采用 Three.js r160，遵循 MIT 许可。</section></details>'+
 '<div class="actions"><button class="on" onclick="panel.close()">返回山海</button><button onclick="openCharts()">海图</button>'+
 (chart?'<button onclick="islandReport(result.main)">本关目标</button>':'<button onclick="switchSea()">'+(free?'回到纪事':'自由造境')+'</button>')+
 '<button onclick="replay()">造岛回放</button><button onclick="photo()">保存风景</button>'+
 '<button onclick="backup()">导出进度</button><button onclick="restore()">导入进度</button><button onclick="skyOptions()">时辰与季节</button></div>'+
 '<p class="hint">进度保存在当前浏览器。每份进度含当前海图、最佳成绩和生灵图鉴。导入时，成绩取最佳，图鉴合并。照片不含游戏界面。切换浏览器或移动文件前，请先导出。</p>')
}
function switchSea(){goMap(free?'story':'free')}
function portrait(id){return '<img class="portrait '+id+'" src="'+portraits[id]+'" alt="" draggable="false">'}
function showAtlas(){
 const cards=bestiary.map(([id,name,tip,origin])=>'<div class="animal '+(discovered[id]?'found':'')+'">'+portrait(id)+'<span><b>'+name+'</b><small>'+(discovered[id]?'已相遇':'待发现')+'</small></span><p>'+(discovered[id]?origin+' ':'')+tip+'</p>'+
 (canVisit(id)?'<button onclick="visit(\''+id+'\')">寻踪 ›</button>':'')+'</div>').join('')
 dialogView('生灵图鉴','东海札记 · '+seenCount()+' / '+bestiary.length,'<div class="wildGrid">'+cards+'</div><div class="actions"><button onclick="showBook()">回到山海册</button><button class="on" onclick="panel.close()">返回山海</button></div>',true)
}

