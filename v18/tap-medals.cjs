// Source for the six TapTap achievement icons. Build with node tap-medals.cjs (requires sharp).
const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp')
const dir=path.resolve(__dirname,'../.taptap')
fs.mkdirSync(path.join(dir,'icons'),{recursive:true})
const medals=[
 ['first_shore','石出沧海','在山海纪事中填出第一片陆地','#f89855','#823b48'],
 ['three_trees','海上春生','在山海纪事中种下三棵树','#3fa888','#114353'],
 ['eight_lights','八灯照夜','在山海纪事中连通八盏海灯','#5658a5','#19244e'],
 ['isle_stars','星落群岛','群岛试炼累计获得十二颗星','#438fc4','#313166'],
 ['first_trade','风起双港','在正式无尽海域首次通过航线运货到港','#1497a6','#123f58'],
 ['gold_ship','金翎破浪','在正式无尽海域将金翎宝船建至三阶','#d95d46','#612945']
]
const line=(d,fill='none',stroke='none',w=3)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>'
const group=(x,y,s,z)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+z+'</g>'
const circle=(x,y,r,f,s='none',w=3)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>'
const gold='url(#gold)',white='#ffefbb',teal='#143852',red='#dd5137'
const star=(x,y,s)=>group(x,y,s,line('M0 -72 Q6 -14 56 0 Q6 10 0 72 Q-7 10 -56 0 Q-6 -14 0 -72',gold,white)+line('M0 -40 L6 0 0 38 -6 0Z',white))
const tree=(x,y,s,c)=>group(x,y,s,line('M-8 0L0 -149L8 0Z','#512a2c',gold)+[0,1,2].map(i=>group(0,-55-45*i,1-i*.16,line('M0 -82 Q-34 -28 -74 -6Q-34 15 0 -4Q34 15 74 -6 Q34 -28 0 -82Z',c,white,4)+line('M0 -78Q30 -30 65 -8Q43 1 0 -6Z','#133b4a66'))).join(''))
const lamp=(x,y,s)=>group(x,y,s,line('M0 -85V105 M-46 -79H46M-42 62H42 M-15 78H15','none',gold,11)+line('M-38 -70Q-106 -7 -39 52L39 52Q106 -7 38 -70Z','url(#light)',gold,6)+line('M-12 -67Q-65 -20 -10 50 M12 -67Q65 -20 10 50','none',white,4)+star(0,-8,.42))
const ship=(big)=>line('M-35 61V-138 M50 60V-91','none',gold,9)+line('M-44 -122Q-63 -48 -126 13L-44 29Z',white,gold,4)+line('M-28 -113Q38 -62 40 15L-28 28Z',big?'#ff9b23':red,white,4)+line('M59 -79Q99 -28 126 0L59 23Z',gold,white)+line('M-32 -142Q3 -162 39 -138Q11 -142 -32 -115Z',red,gold)+line('M-168 13Q-5 71 160 4L117 77Q0 105 -118 72Z',big?'#883649':teal,gold,10)+line('M-126 47Q-10 86 117 42','none',gold,6)+star(1,-26,.43)+(big?line('M130 25Q175 -13 121 -26L165 -46 187 -29 157 21Z',gold,white,4)+star(89,-119,.39)+star(-119,-85,.35):'')
const mot=[
 circle(6,-42,101,gold)+line('M-161 97L-97 32L-38 9L20 -64L71 2L109 11L157 97Z','#235568',white,5)+line('M20 -64L62 39L-19 97L157 97L109 11L71 2Z','#13334a')+line('M-36 6L20 -64L46 -26L24 -19L17 -31L-2 -9Z',white)+tree(-58,48,.54,'#168a77')+star(124,-89,.37),
 circle(4,-21,99,'#ffe19b')+tree(-91,88,.73,'#e9763b')+tree(84,91,.8,'#399977')+tree(0,107,1.17,'#157675'),
 lamp(-125,12,.48)+lamp(125,12,.48)+lamp(0,-14,1.31)+star(96,-116,.34)+star(-101,-92,.2),
 star(0,-23,1.88)+star(-103,42,.93)+star(104,42,.93)+star(101,-114,.26)+star(-77,-89,.26),
 circle(0,-16,116,'#f5ba62')+ship(false),ship(true)
]
function artwork(i,a,b){
 const waves=[0,1,2].map((v)=>line('M20 '+(326+v*30)+' q45 -24 90 0t90 0t90 0t90 0t105 0V472H20Z',['#248d97','#156380','#143a58'][v],v===0?white:'#75d9cc',5)).join('')
 return '<svg width="512" height="512" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg" stroke-linejoin="round" stroke-linecap="round"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="'+b+'"/><stop offset="1" stop-color="'+a+'"/></linearGradient><linearGradient id="gold" x2=".32" y2="1"><stop stop-color="#fff6bf"/><stop offset=".45" stop-color="#ffbc4a"/><stop offset=".7" stop-color="#f69835"/><stop offset="1" stop-color="#ffdc7d"/></linearGradient><radialGradient id="light"><stop stop-color="#ffffba"/><stop offset="1" stop-color="#e93623"/></radialGradient><clipPath id="cut">'+circle(256,256,208,white)+'</clipPath></defs>'+
 circle(256,256,247,teal,gold,8)+circle(256,256,232,teal,'#f3a94e',2)+circle(256,256,212,'url(#sky)',gold,7)+
 '<g clip-path="url(#cut)">'+[0,1].map(n=>group(n?520:0,n?186:128,n?-1:1,line('M8 62H165 Q187 62 177 45 Q165 37 158 49 H118 C116 5 59 11 68 48H8','none','#fff4b744',6))).join('')+
 group(256,246,1,mot[i])+waves+'</g>'+[0,90,180,270].map(r=>'<g transform="rotate('+r+' 256 256)">'+line('M192 34L237 29 256 13 275 29 320 34 273 39 256 57 239 39Z',gold,teal)+circle(256,34,7,red,white)+'</g>').join('')+
 group(256,415,.49,line('M-155 2H-35L0 -23L35 2H155L35 9L0 32L-35 9Z',gold)+circle(0,5,8,teal))+'</svg>'
}
const achievements=medals.map(([display_id,title,sub_title])=>({display_id,title,sub_title,is_step:false,icon_file:'icons/'+display_id+'.png'}))
Promise.all(medals.map((m,i)=>sharp(Buffer.from(artwork(i,m[3],m[4]))).png().toFile(path.join(dir,achievements[i].icon_file)))).then(async()=>{
 fs.writeFileSync(path.join(dir,'achievements.json'),JSON.stringify({achievements},null,2))
 const icons=await Promise.all(achievements.map(async(m,i)=>({input:await sharp(path.join(dir,m.icon_file)).resize(160).png().toBuffer(),left:160*(i%3),top:160*Math.floor(i/3)})))
 await sharp({create:{width:480,height:320,channels:3,background:'#203546'}}).composite(icons).png().toFile(path.join(dir,'badges.png'))
})

