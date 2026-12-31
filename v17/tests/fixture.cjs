const {chromium}=require("playwright"),assert=require("node:assert/strict"),path=require('node:path'),url=require('node:url')
const root=path.resolve(__dirname,'..')
require("fs").mkdirSync(path.join(root,"screens"),{recursive:true})
async function setup(test,w=1366,h=830,opts={}){
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--no-default-browser-check']})
 try{
 const ctx=await b.newContext({viewport:{width:w,height:h},...opts})
 let p=await ctx.newPage(),errors=[]
 p.setDefaultTimeout(15000)
 p.on('pageerror',e=>{if(!errors.includes(e.message))console.log(e.stack?.slice(0,640));errors.push(e.message)})
 p.on('console',m=>{if(m.type()==='error'){if(!errors.includes(m.text()))console.log(m.text().slice(-720));errors.push(m.text())}})
 const ev=(fn,a)=>p.evaluate(fn,a),shot=async(name,ms=300)=>{await p.waitForTimeout(ms);await p.screenshot({path:path.join(root,'screens',name+'.jpg'),quality:93})}
 const pageUrl=url.pathToFileURL(path.join(root,'../有鸟焉-V1.7.html')).href
 async function open(hash='story',entry=pageUrl){
  await p.goto(entry+'#'+hash)
  // The previous map stays live until its save and audio fade are complete.
  await p.waitForFunction(()=>!document.querySelector('#boot')&&typeof last!=='undefined'&&last>0&&
   (typeof requested!=='string'||requested===location.hash.slice(1)))
 }
 await test({p,ev,shot,open,errors,pageUrl,assert,b})
 assert.deepStrictEqual(errors,[])
 }finally{await b.close()}
}
module.exports=setup
