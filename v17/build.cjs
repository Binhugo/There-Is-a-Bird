const fs=require('node:fs'),path=require('node:path')
process.chdir(__dirname)
const read=n=>fs.readFileSync(n,'utf8').replace(/^\uFEFF/,'')
const out=read('index.html').replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,n)=>'<style>'+read(n)+'</style>')
 .replace(/<script src="([^"]+)"><\/script>/g,(_,n)=>'<script>\n'+read(n).replace(/<\/script/gi,'<\\/script')+'\n</script>')
if(out.includes('<script src=')||out.includes('<link rel='))throw Error('External dependency')
fs.writeFileSync(path.resolve('..','有鸟焉-V1.7.html'),out+'\n<!--'+read('three.LICENSE')+'-->')

