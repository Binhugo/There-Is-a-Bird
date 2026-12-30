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
function portrait(id){return '<img class="portrait '+id+'" src="'+portraits[id]+'" alt="" draggable="false">'}
function showAtlas(){
 const cards=bestiary.map(([id,name,tip,origin])=>'<div class="animal '+(discovered[id]?'found':'')+'">'+portrait(id)+'<span><b>'+name+'</b><small>'+(discovered[id]?'已相遇':'待发现')+'</small></span><p>'+(discovered[id]?origin+' ':'')+tip+'</p>'+
 (canVisit(id)?'<button onclick="visit(\''+id+'\')">寻踪 ›</button>':'')+'</div>').join('')
 dialogView('生灵图鉴','东海札记 · '+seenCount()+' / '+bestiary.length,'<div class="wildGrid">'+cards+'</div><div class="actions"><button onclick="showBook()">回到山海册</button><button class="on" onclick="panel.close()">返回山海</button></div>',true)
}

