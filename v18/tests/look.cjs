const run=require('./fixture.cjs')
run(async({p,ev,shot,open})=>{
 let [mode='story',name='start',evalString='void 0']=process.argv.slice(2)
 await open(mode)
 await ev(s=>eval(s),evalString)
 await shot(name,850)
 console.log(await ev(()=>[renderer.info.render,renderer.info.memory]))
},+process.argv[5]||1366,+process.argv[6]||830)

