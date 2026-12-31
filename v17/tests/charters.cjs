// Follow the actual simulation without animation. Starting capital pays for
// setup only. Production, loading, processing, elapsed time and arrivals are real.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const [R,E,G,F]=Function(['frontier','treasure','league','trade'].map(f=>fs.readFileSync(path.join(__dirname,'..',f+'.js'),'utf8')).join('\n')+'\nreturn [OceanRules,SeaTrade,Guild,Treasure]')()
const bed=()=>-.44
const create=o=>new R.Realm(41702,bed,o)
let w=create(),e=w.exchange,s=e.guild
const reload=()=>{
 const src=JSON.parse(JSON.stringify(w.data()))
 w=create(src);e=w.exchange;s=e.guild
 assert.deepEqual(w.m.trade,src.meta.trade)
}
const tick=n=>{for(let j=0;j<n;j++)w.pulse(1)}
const k=x=>e.get(x),a='0,0',b='1,0',c='0,1'
const unlock=(x,z)=>{if(!w.tile(x,z))assert.equal(w.unlock(x,z),'')}
function make(port,type,x=0,z=0,lv=1,material='rock'){
 const q=k(port),u=q.x*12+x,v=q.z*12+z
 for(let j=0;j<5&&w.at(u,v)<.04;j++)w.commit(w.brush(u,v,material))
 assert(w.build(u,v,type,.2))
 for(let i=1;i<lv;i++)assert(w.upgrade(q,q.lots.length-1))
 return q.lots.length-1
}
const start=(x,y,out,back=-1,store=true,reverseStore=true,ship=0)=>{
 assert.equal(e.commission(k(x),k(y),out,back,store,true,reverseStore,ship),'')
 return e.routes.at(-1)
}
const quit=()=>{for(const r of [...e.routes])assert(e.close(r))}
const plates=()=>[...w.tiles.values()].reduce((n,q)=>n+(q.port?.stock[6]||0),0)
w.give(6500,2400)
unlock(1,0);unlock(0,1)
for(const name of [a,b,c])make(name,7,name===a?3.45:name===b?-3.45:1.2,name===c?-3.2:0)
make(a,21,1,2,2,'sand');make(c,22,2,-2,1);w.plant(2.51,10.3,'maple')
make(b,23,-2,1);make(a,19,-1,1,2);make(a,24,2,-2)
make(a,25,2,1);make(a,26,2,3);make(b,17,3,1);make(b,13)
assert.equal(e.production(k(a))[4],4);assert.equal(e.production(k(c))[5],3)
assert(G.changePolicy(e,k(a),2));assert.equal(e.production(k(a))[4],5)
assert(!G.changePolicy(e,k(a),3));assert(G.changePolicy(e,k(b),2))
assert.equal(e.batches(k(b)),2)
assert.equal(e.exportPrice(k(a),k(c),1),e.price(k(c),1)+1)
assert(!G.equip(e,2,[1,2,0]));assert(G.equip(e,1,[1,1,0]))
assert(!G.accept(e,3,[a,b,b]))
assert(!G.accept(e,3,[a,b]))
assert(G.accept(e,3,[a,b,c]));assert(!G.accept(e,0,[a,b]))
tick(30)
assert.equal(s.bonds[1],2)
assert.equal(plates(),0)
start(a,b,4,6,true,false,2);start(c,b,5,-1,true,true,1)
tick(4);reload()
assert(s.active);assert(e.routes[0].qty>0&&e.routes[0].ship===2)
const sec=e.seconds(e.routes[0])
assert(sec>e.duration(k(a),e.charts.get(1).path,1,k(b)))
for(let t=0;t<300&&s.active;t++)tick(1)
assert.equal(s.active,null);assert.equal(s.completed,1);assert.equal(s.seals,5)
assert(s.crafted>=2);assert.equal(s.swift,1)
assert.equal(s.counts[3],1)
assert(G.equip(e,3,[1,2,1]));assert.equal(e.production(k(a))[0],3)
quit();reload()
assert(G.accept(e,1,[a,b]))
start(a,b,0,1,false,false)
for(let t=0;t<240&&s.active;t++)tick(1)
assert.equal(s.seals,7);assert.equal(s.streak,2);quit()
// Deliberately delay one shipment outside its bonus window.
assert(G.accept(e,0,[a,b]))
tick(G.current(e).span*30+1)
start(a,b,0,1,false,false);tick(18)
assert.equal(s.seals,8);assert.equal(s.streak,0);assert.equal(s.last.fast,false)
quit();reload()
// A destination filled after departure accepts only one crate. The rest goes
// back to the loading island and earns neither charter credit nor reputation.
assert(G.accept(e,0,[a,b]))
const cap=e.town(k(b)).capacity
k(b).port.stock[0]=cap-4
const line=start(a,b,0,-1,true)
assert(line.qty>=2)
k(b).port.stock[0]=cap-1
const source=k(a).port.stock[0],n=line.qty
e.step(0,e.seconds(line))
assert.equal(s.active.progress[0],1)
assert.equal(k(a).port.stock[0],source+n-1)
quit();assert.equal(s.active.progress[0],1)
k(b).port.stock[0]=0
start(a,b,0,1,false,false);tick(25)
assert.equal(s.active,null);quit()
assert(G.accept(e,3,[a,b,c]));start(a,b,4,6,true,false,2);start(c,b,5,-1,true,true,1)
for(let t=0;t<360&&s.active;t++)tick(1)
assert.equal(s.seals,14);quit()
assert(G.equip(e,4,[3,2,3]));assert(!G.equip(e,4,[3,5,3]))
const port=k(b).port,stock=port.stock
stock[4]=6;stock[5]=4;stock[6]=cap
const old=stock.slice()
assert.equal(e.process(k(b)),0);assert.deepEqual(stock,old)
stock[6]=cap-1;assert.equal(e.process(k(b)),1)
assert.deepEqual(stock.slice(4),[4,3,cap])
port.craft=false;stock[6]=0;assert.equal(e.process(k(b)),0);port.craft=true
// Formal archipelago shipyard; the material donation never exceeds a bill
// and a reserved crate is not spent. Exercise cross-island payments.
assert.equal(e.commission(k(a),k(b),0,-1,false,true,true,3),'船型无效')
for(let step=0;step<3;step++){
 assert.equal(F.finish(e,k(a)),false)
 const bill=F.stages[step].bill
 for(let i=0;i<2;i++){
  const name=i?b:a
  k(name).port.stock.fill(0)
  for(const [j,[g,n]]of bill.entries())if(j%2===i)k(name).port.stock[g]=n+2
  assert(F.donate(e,k(name)));assert(!F.donate(e,k(name)))
  for(const [j,[g]]of bill.entries())if(j%2===i)assert.equal(k(name).port.stock[g],2)
  reload()
 }
 assert(F.finish(e,k(a)));assert.equal(s.yard.level,step+1);reload()
}
assert.equal(F.donate(e,k(a)),false)
assert.deepEqual(s.yard.paid,[0,0,0])
assert.equal(e.payload(k(a),3),e.town(k(a)).load+5)
// Visit the seven biomes by sailing between real neighbouring docks.
const seen=new Map()
for(let i=0;i<=5&&seen.size<7;i++)for(let x=-i;x<=i&&seen.size<7;x++)for(let z=-i;z<=i&&seen.size<7;z++){
 if(Math.abs(x)+Math.abs(z)!==i)continue
 unlock(x,z)
 const key=R.key(x,z),q=k(key)
 if(!e.town(q).pier)make(key,7,0,0)
 if(!seen.has(e.climate(q)))seen.set(e.climate(q),key)
}
assert.equal(seen.size,7)
for(const dest of seen.values()){
 const v=k(dest)
 const src=[...w.tiles.values()].find(q=>E.distance(q,v)===1&&e.town(q).pier&&!e.preview(q,v).msg)
 assert(src)
 const g=e.special(src);src.port.stock[g]=4
 const boat=start(E.id(src),dest,g,-1,false,false,3)
 const prior=s.yard.sailed
 reload();e.step(0,e.seconds(e.routes[0]))
 assert.equal(s.yard.sailed,prior+1);quit()
}
assert.equal(s.yard.charts,127);assert(G.equip(e,4,[5,5,5]))
reload()
assert.equal(s.yard.charts,127)
const base=JSON.parse(JSON.stringify(w.data()))
for(const corrupt of [
 o=>o.meta.trade.guild.friend=9,o=>o.meta.trade.guild.wear=[1,2,7],o=>o.meta.trade.guild.yard.paid=[1,0,0],
 o=>o.meta.trade.guild.yard.charts=129,o=>o.tiles[0].port.stock.push(12),o=>o.tiles[0].port.policy=7,
 o=>o.meta.trade.guild.active={kind:1,keys:[a,b],start:0,progress:[62,5]},
 o=>o.meta.trade.guild.active={kind:0,keys:[a,a],start:0,progress:[1]},
 o=>o.meta.trade.guild.active={kind:3,keys:[a,b,c],start:0,progress:[1,0,1]}
]){
 const o=structuredClone(base);corrupt(o);assert.throws(()=>create(o))
}
console.log('Operating chain, full returns, late bonus, three-island charter, shipyard and seven real landfalls OK',
 JSON.stringify({completed:s.completed,crafted:s.crafted,marks:s.yard.charts,deliveries:s.yard.sailed}))
