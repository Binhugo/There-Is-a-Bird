// Quick travel is based on global coordinates. Only the six rows being viewed
// are attached to the DOM. Filtering never generates sea grids for distant islands.
Object.assign(Archipelago.prototype,{
 rename(q){
  dialogView('为这片海命名',this.coord(q.x,q.z)+' · '+this.world.info(q).name,
   '<form id="nameEntry"><label for="placeName">海域名称</label><input class="seaSearch" id="placeName" maxlength="9" autocomplete="off" placeholder="留空可恢复原名"><p id="nameRule" class="hint">可用一至九个汉字、字母或数字，也可用空格、短横和间隔号。</p>'+
   '<div class="actions"><button class="on" id="acceptName" type="submit">保存名称</button><button id="cancelName" type="button">取消</button></div></form>')
  const name=$('#placeName');name.value=q.alias;name.focus();name.select()
  $('#cancelName').onclick=()=>this.map(q.x,q.z)
  $('#nameEntry').onsubmit=e=>{
   e.preventDefault()
   const raw=name.value.trim(),clean=OR.safeName(raw)
   if(raw&&!clean){$('#nameRule').textContent='名称包含无法显示的符号，请换个名字。';return}
   q.alias=clean;this.world.mark(q);this.gates();this.refresh();this.save();this.map(q.x,q.z)
  }
 },
 ports(){
  const w=this.world
  const tabs=['全部','收藏','未圆满','商埠','奇观','灯路']
  dialogView('航簿','无尽海域 · '+w.tiles.size+' 片',
   '<input id="findPort" class="seaSearch" aria-label="检索海域" placeholder="查找海域名、方位或坐标，如 2,-1" autocomplete="off">'+
   '<div id="portTabs" class="actions">'+tabs.map((a,i)=>'<button data-tab="'+i+'">'+a+'</button>').join('')+'</div>'+
   '<div id="portList"></div><div class="actions" id="portPages"><button id="previousPort">上页</button><span id="countPorts"></span><button id="nextPort">下页</button></div>'+
   '<div class="actions"><button class="on" onclick="arch.map()">回到舆图</button><button onclick="panel.close()">回到海面</button></div>',true)
  let page=0,filter=0
  const items=Array.from(w.tiles.values()).reverse()
  const search=$('#findPort'),list=$('#portList')
  const tabsUI=Array.from(document.querySelectorAll('#portTabs button'))
  function text(s){return s.toLowerCase().replace(/[·\s]/g,'').replaceAll('，',',')}
  const redraw=()=>{
   const str=text(search.value),coords=/^-?\d+,-?\d+$/.test(str)
   const match=items.filter(q=>{
    if(filter===1&&!q.starred||filter===2&&q.done||filter===3&&!OR.business(q)||filter===4&&!q.wonder||filter===5&&!q.lit)return false
    if(!str)return true
    if(coords)return str===OR.key(q.x,q.z)
    const original=OR.climates[OR.biome(q.x,q.z,w.m.seed)][0]
    return text([q.alias,original,this.coord(q.x,q.z),OR.key(q.x,q.z)].join(' ')).includes(str)
   })
   tabsUI.forEach((b,i)=>b.classList.toggle('on',i===filter))
   const pages=max(1,Math.ceil(match.length/6))
   page=clamp(page,0,pages-1)
   $('#previousPort').disabled=page===0;$('#nextPort').disabled=page+1>=pages
   $('#countPorts').textContent='共 '+match.length+' 片 · '+(page+1)+' / '+pages+' 页'
   list.replaceChildren()
   if(!match.length)list.innerHTML='<p class="hint">这里还没有海域。可在舆图中收藏常访的岛屿。</p>'
   for(let q of match.slice(page*6,page*6+6)){
    const el=document.createElement('article'),region=OR.climates[OR.biome(q.x,q.z,w.m.seed)][0]
    const tags=[q.alias?region:'',q.done?'三愿圆满':'',OR.business(q)?'商埠':'',q.wonder?'奇观':'',q.lit?'已点灯':''].filter(Boolean)
    el.className='portLine'
    el.innerHTML='<button class="portStar" aria-label="切换收藏">'+(q.starred?'★':'☆')+'</button><div><b>'+w.name(q)+'</b><small>'+this.coord(q.x,q.z)+'　('+q.x+','+q.z+')</small><small>'+tags.join(' · ')+'</small></div><button class="portMap">定位</button><button class="portGo on">'+(q===this.origin?'返回':'移驻')+'</button>'
    el.querySelector('.portStar').onclick=()=>{q.starred=!q.starred;w.mark(q);this.save();redraw()}
    el.querySelector('.portMap').onclick=()=>this.map(q.x,q.z)
    el.querySelector('.portGo').onclick=()=>q===this.origin?panel.close():this.setHome(q.x,q.z)
    list.appendChild(el)
   }
  }
  search.oninput=()=>{page=0;redraw()}
  tabsUI.forEach((b,i)=>b.onclick=()=>{page=0;filter=i;redraw()})
  $('#previousPort').onclick=()=>{page--;redraw()}
  $('#nextPort').onclick=()=>{page++;redraw()}
  redraw()
 }
})

// Managing an existing tree never harvests timber or advances a planting order.
Object.assign(Archipelago.prototype,{
 treeHit(p){
  let best=.268,id=-1
  for(let i=0;i<trees.length;i++){
   const [a,b]=plants[i],t=trees[i]
   const d=min(hypot(a-p.x,b-p.z),ray.ray.distanceToPoint(t.position.clone().add(V(0,.418,0))))
   if(d<best){best=d;id=i}
  }
  return id
 },
 editTree(id){
  const ref=this.treeRefs[id]
  if(!ref)return
  const {q,i}=ref,[x,z,k]=q.trees[i]
  const other=Object.keys(treeNames).filter(key=>key!==k)
  dialogView(treeNames[k],this.world.name(q)+' · 林木养护',
   '<p><b>'+Ecology.status(this.world,q,i)+'</b></p>'+
   '<p>移栽至相邻已开辟海域免费，树龄随树保留，林下花鸟随当地草木渐变。原地改种花费 1 灵木，新树重新生长。</p>'+
   '<p class="hint">移栽和改种会更新驻地三愿。已圆满的海域保留奖励。养护已有树木不重复收获灵木或增加新植委托进度。</p>'+
   '<div class="actions"><button id="moveTree" class="on">移栽</button>'+other.map(type=>'<button data-graft="'+type+'" '+(this.m.wallet[1]?'':'disabled')+'>改种'+treeNames[type]+'</button>').join('')+
   '<button onclick="panel.close();material(false)">完成</button></div>')
  $('#moveTree').onclick=()=>{this.choose(-4);this.movingTree=ref}
  for(const el of panel.querySelectorAll('[data-graft]'))el.onclick=()=>{
   if(!this.world.pay([0,1]))return
   Ecology.graft(this.world,q,i,el.dataset.graft)
   this.world.mark(q);this.world.check(q)
   this.finishTree(x+q.x*12-this.ox,z+q.z*12-this.oz,el.dataset.graft)
  }
 },
 transplant(x,z){
  if(!this.movingTree||mound||phase!=='idle')return notice('请等精卫返航')
  if(!this.canPlant(x,z))return notice('请在填出的新岸上选一处空地')
  const {q,i}=this.movingTree,dest=this.get(x,z)
  const old=q.trees[i]
  Ecology.move(this.world,q,i,dest,x+this.ox-12*dest.x,z+this.oz-12*dest.z)
  this.world.exchange.planted(q);this.world.exchange.planted(dest)
  this.world.mark(q);this.world.mark(dest);this.world.check(dest)
  this.finishTree(x,z,old[2])
 },
 finishTree(x,z,k){
  this.world.exchange.planted(this.get(x,z));panel.close();this.syncTrees();skyLane.dirty=true;material(false);this.save()
  renderer.shadowMap.needsUpdate=true;scatter(x,z,k);this.floatReward(x,z,treeNames[k]+' · 已安植')
 }
})
