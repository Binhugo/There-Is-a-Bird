// The prologue is always available. The six completed bays unlock individual chapters.
const Annals=(()=>{
 const epigraph='有鸟焉，其状如乌，文首，白喙，赤足，名曰精卫，其鸣自詨。'
 const chapters=[
  ['序章','发鸠之山','',`上古之时，天地初定，山川有灵，万物各有所居。
北有山焉，名曰发鸠。其上多柘木，其下漳水生焉，东流而去，终年不息。
山中有鸟，其羽如墨，首生丹文，白喙赤足。每逢晨光初现，便振翼而东，至日暮方归。
山民常闻其声。
「精卫，精卫。」
故以其鸣，名之曰精卫。
然世人鲜知，此鸟昔日，亦有其名。
其名，女娃。`],
  ['第一章','女娃游海','发鸠浅湾 · 双礁成岸',`昔炎帝有幼女，名曰女娃。
女娃性灵，喜游山泽。春日采芳于野，夏日濯足于溪，常独坐山巅，望东方云水相接之处。
尝问其父。
「日出之地，亦有山川草木乎？」
帝笑而抚其首。
「东有大海，浩瀚无涯。待汝长成，自可往观。」
自此，女娃心向东海。
一日，天朗风清，群鸟东飞。女娃循日光而去，越重山，过长川，终于得见沧海。
其水苍茫，日月出没于其中，万里波涛，天地同色。
女娃大悦，遂游于海。
未几，长风骤起，黑云蔽日，沧海怒涛，顷刻如山。
及风息云散，海复如初。
唯女娃，溺而不返。
是夜，炎帝立于山前，自日暮至天明。
往昔每至黄昏，女娃归来，必隔林呼父。
而此夜，山中唯有风声。`],
  ['第二章','化鸟为灵','桃汀 · 临水植林',`不知几日，发鸠山上，柘木之间，忽有一鸟生焉。
其身甚小，其目甚明。
初振其翼，便望东海。
炎帝闻其鸣，循声而至。见一小鸟立于枝头，久久凝望于己。
帝试呼之。
「女娃？」
鸟闻其声，敛翼而下，栖于帝掌。
良久，低鸣一声。
「精卫。」
帝遂知之，泣下沾襟。
自此，女娃之身归于沧海，其灵化为精卫，居发鸠之山。
然每闻潮声，精卫必惊起，向东长鸣。
彼苍茫大海之下，长眠者岂独女娃一人。`],
  ['第三章','衔石东行','断礁水道 · 三灯越潮',`翌日，天未明。
精卫自柘林中飞起，往西山，衔一细石，越千重云岫，投于东海。
石入水中，微起一涟，顷刻无迹。
精卫复西去。
衔枯枝，拾砂砾，负风雨，渡沧溟。
朝往暮还，寒暑无间。
世人皆笑其微。
「以一鸟之力，衔方寸之石，欲平万里之海，何日可成？」
精卫无言，振翼而去。
山中人渐觉一事。
每逢精卫西归，必闻其鸣，声彻林谷。唯有东行之时，从无一声。
盖其东去，口中常衔木石。
纵有千言，亦不得鸣。`],
  ['第四章','沧海生洲','雏鸟湾 · 护岸救雏',`岁月流转，山中柘木几度枯荣。
东海之上，忽有一石，初露水面。
其大不过盈尺。
一日，海上骤雨，有雏鸟失群，双翼尽湿，力竭将坠。忽见浪间一石，遂落足其上，得免于溺。
精卫归来，见之，乃栖于其侧，张翼为之蔽雨。
自女娃溺海以来，此为东海之上，第一处因她而生的归宿。
此后，石积成礁，礁连成洲。
朽木生根，荒石覆青。
春有百鸟来栖，夏有群鱼绕岸，秋有丹林映水，冬有白雪满山。
昔日吞没生灵之地，渐有了草木与炊烟。
而精卫，仍往来于山海之间。`],
  ['第五章','应龙出渊','风潮海 · 六灯迎龙',`东海之渊，有神龙焉。
其身覆金鳞，背生双翼，能兴云布雨，世称应龙。
应龙潜于深渊，历千载而不出。忽闻海底木石相击之声，昼夜未绝，遂破浪而起。
见一小鸟，逆风而来。
应龙问曰。
「汝之双翼，不过数寸。此海之广，不知几万里。汝何以填之？」
精卫立于礁石之上，望向远方。
「昔我溺于此，举目四顾，无一处可以栖身。」
「今有一石，便可栖一鸟。」
「若有一洲，便可庇百鸟。」
「若有千山万岛……」
精卫未再言语。
应龙俯首，见新生之洲上，幼鸟初啼，林木方盛。
良久，振翼入云。
自此，每逢风急浪高，海上常有金影掠过，为精卫平息恶浪，护送归途。`],
  ['终章','山海无尽','归帆海 · 灯路与归航',`又不知过了多少岁月。
昔日孤礁，已成群岛。
岛上有林，林间有屋，岸边有舟。长堤横卧于碧波之上，万家灯火，遥相映照。
往来舟人，每至黄昏，便点起一盏海灯。
相传，那是为一只迟归的小鸟照亮归途。
有人问，东海可曾填平？
无人能答。
只是后来，海上遇风浪之人，往往能寻得一处避风的港湾。远渡重洋的飞鸟，也总能在暮色降临之前，寻得一枝可栖之木。
而在遥远的发鸠山上，柘木依旧青青。
每当东方既白，林间便有一鸟振翼而起。
白喙，赤足，首有丹文。
衔一枚小石，向东而去。
沧海未平，山河已生。
天地之间，犹有鸟焉。`]
 ]

 // A small painted frontispiece, shared by the book cover and its contents.
 const painting=`<svg class="annalsInk" viewBox="0 0 320 138" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
   <linearGradient id="annalsSky" x2="0" y2="1">
    <stop stop-color="#c8ddc8"/><stop offset=".62" stop-color="#fff0c9"/>
    <stop offset=".67" stop-color="#99c2ac"/><stop offset="1" stop-color="#428578"/>
   </linearGradient>
  </defs>
  <path fill="url(#annalsSky)" d="M0 0h320v138H0z"/>
  <circle fill="#ea8453" cx="227" cy="50" r="31"/>
  <path fill="#fff6d8" opacity=".7" d="M164 43q20-1 25-4t13 0l16 2zm67 9 35-3q9-10 20-1l31 3zM0 26q21 2 31-2t25-1l41 3z"/>
  <path fill="#709989" opacity=".48" d="M0 55l39 9 41-20 35 25 20-6 43 15 27-9 11 6 12-3 15 2 24-11 12-11 6 4 35-23v57H0Z"/>
  <path fill="#568c81" d="m0 50 27 5 13-6 26 17 17-1 36 14 10-2 23 8 40 6H0zm320 1-21 11-9-1-25 15-15 2-10 8-40 4h120Z"/>
  <path fill="#29665e" d="m0 67 17 10 28 4 25 12 42 6H0zm320-3-21 15-17 4-6 7-17 5 61 2Z"/>
  <path fill="none" stroke="#fff2c9" stroke-linecap="round" opacity=".8" d="M105 84h46m62 2h23M26 100h92m20-3h27m-9 10h38m-161 3h46m192-10h62m-55 13h22m-87 5h23m-44 9h45"/>
  <path fill="#ffe1a1" d="m199 92 61-1-43 4 29 2-33 2 22 4-18 1 32 6-41-5 14-2-23-5 24-4Z"/>
  <path fill="#1d504b" d="m0 88 14 9 9-2 13 14 31 4 16 11 61 14H0zm320 13-9 9-20 5-8 11-41 12h78Z"/>
  <g transform="translate(24 97)" fill="#153e3f">
   <path d="m-19-10 17-8v-3l-10 2 12-9-9 2 9-13 8 13-5-1 10 8-11-2 15 10-16-4 2 21h-7l3-21Z"/>
   <path transform="translate(21 12) scale(.68)" d="m-19-10 17-8v-3l-10 2 12-9-9 2 9-13 8 13-5-1 10 8-11-2 15 10-16-4 2 21h-7l3-21Z"/>
  </g>
  <g fill="#143f40">
   <path d="M170 55q18-43 46-47l-18 9 9-1-17 7 7 1-11 6q-3 14-10 24Z" fill="#376459"/>
   <path d="M151 56q20 1 30-11 12-11 18 2l9 2-9 3q-4 11-22 12l-23-2-33 12 15-9-26 4 26-10Z"/>
   <path d="M165 62Q139 61 129 38L117 34l5-1-14-6 8 1-17-11 20 7-9-9 28 15q22 3 33 23Z"/>
   <path fill="#f6cd80" d="m151 55-22-20 18 12-10-12q16 11 21 19l-17-14Z"/>
   <path fill="#bd4928" d="M179 48q4-7 14-4l-5-5-14-5 10 6-12-2 10 4zm-21 15-9 5 12-4 5-1zm8 1-6 5 11-5Z"/>
   <path fill="#fff8de" d="m197 47 12 2-12 2z"/><circle cx="192" cy="46" r="1.5" fill="#ffe5a2"/>
   <path d="m205 49 4-1 3 4-5 2-4-2Z" fill="#876239"/>
  </g>
 </svg>`
 const lock='<svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="4" y="8" width="12" height="10" rx="2"/><path d="M6 8V6a4 4 0 1 1 8 0v2m-4 4v2"/></svg>'
 const back='<button id="annalsBack" onclick="showBook()">回到山海册</button>'
 let hintTimer
 function reveal(rank){
  if(rank<1||rank>6)return
  const button=$('#book'),name=chapters[rank][1]
  button.classList.add('unread')
  button.dataset.chapter='新章 · '+name
  clearTimeout(hintTimer)
  hintTimer=setTimeout(()=>delete button.dataset.chapter,5400)
 }
 function entry(){
  delete $('#book').dataset.chapter
  return `<button id="annalsEntry" onclick="Annals.open()">${painting}
   <span><b>有鸟焉</b><small>故事全卷　已解锁 ${storyRank()+1} / 7</small></span><span aria-hidden="true">›</span></button>`
 }
 function open(){
  const count=storyRank()+1
  const rows=chapters.map(([num,title,goal],i)=>{
   const ready=i<count
   const movie=ready?`<button class="seeReel" data-reel="${i}" aria-label="播放《${title}》" onclick="Prologue.chapter(${i})">${badge('play')}动画</button>`:''
   return `<div class="annalsRow"><button data-annal="${i}" ${ready?'onclick="Annals.read('+i+')"':'disabled'}>
    <span>${num}</span><b>${title}</b>
    <span>${ready?'阅读':goal}</span>${ready?'<span aria-hidden="true">›</span>':lock}</button>${movie}</div>`
  }).join('')
  dialogView('有鸟焉','山海册　·　故事全卷　'+count+' / 7',`
   <div id="annalsIndex">
    <div class="annalsFront">
     ${painting}
     <blockquote>${epigraph}<cite>《山海经·北山经》</cite></blockquote>
     <p>女娃溺海，化鸟衔石，事见《北山经》。七章故事由本作据此演绎。</p>
    </div>
    <div class="annalsRows">${rows}</div>
   </div>
   <div class="annalsFoot">${back}<button id="annalsReplay" onclick="Prologue.replay()">${badge('play')}重看精简开场</button></div>
   ${count<7?'<p class="annalsHint">在「山海纪事」中每建成一片海湾，便可解锁下一章。</p>':''}`,true)
  panel.querySelector('[data-annal]').focus({preventScroll:true})
 }
 function read(i){
  if(!Number.isInteger(i)||i<0||i>storyRank()||i>=chapters.length)return
  const [num,title,,body]=chapters[i]
  const last=i===chapters.length-1
  const locked=!last&&i===storyRank()
  const paragraphs=(i===5?DragonDress.describeAscent(body):body).split('\n').map(line=>'<p'+(line.startsWith('「')?' class="annalsVoice"':'')+'>'+line+'</p>').join('')
  dialogView(title,'有鸟焉　·　'+num+'　'+(i+1)+' / 7',`
   <div class="annalsPage">
    <button id="playThisChapter" onclick="Prologue.chapter(${i},true)">${badge('play')}观看本章动画</button>
    <article id="annalsText" tabindex="-1" aria-label="${num}　${title}" ${last?'class="annalsEnd"':''}>${paragraphs}</article>
    <div class="annalsFoot">
     <button id="annalsPrev" ${i?'onclick="Annals.read('+(i-1)+')"':'disabled'}>上一章</button>
     <button id="annalsContents" onclick="Annals.open()">目录</button>
     <button id="annalsNext" ${last||locked?'disabled':'class="on" onclick="Annals.read('+(i+1)+')"'}>${last?'卷终':locked?lock+'下一章':'下一章'}</button>
    </div>
    ${locked?'<p class="annalsHint">解锁《'+chapters[i+1][1]+'》<br>'+chapters[i+1][2]+'</p>':''}
    ${back}
   </div>`)
  const article=panel.querySelector('#annalsText')
  article.focus({preventScroll:true})
  article.parentElement.onkeydown=e=>{
   if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault()
    read(i+(e.key==='ArrowLeft'?-1:1))
   }
  }
 }
 return {entry,open,read,reveal,heading:i=>chapters[i].slice(0,2).join(" · ")}
})()
