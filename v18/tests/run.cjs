const {spawnSync}=require('node:child_process')
const {join}=require('node:path')
const cases=['east-area','east-solve','east-crossing','east-tools','east-boundary','east-saves','east-load','east-mobile','growth','grove','quality','season','tap-cloud','tap-safe','test','qa','extra','migration-test','islands','actions','rewards','mobile','collection','layout','balance',
 'realm','offline','ocean','objectives','bridges','wonders','navigation','gardener','load','saves','motion','director','coasts','seams','campaign','screensizes','commerce','convoy','materials','old-sea','harbor','tutorial','voyage-camera','harbor-layout','prosperity','endurance',
 'charters','old-trade','finery','guild-ui','shipwright','touch-wardrobe','wardrobe','prizes','score','autoplay','prologue','chapters','bird-rig','flight-clearance','feather','yandi','follow','xuanling','orbit','touch-orbit','atelier-orbit','dragon-clearance','dragon-dress','dragon-crossing']
let failed=[]
for(const t of cases){
 console.log('\n--- '+t+' ---',new Date().toISOString())
 const result=spawnSync(process.execPath,[join(__dirname,t+'.cjs')],{stdio:'inherit',timeout:540000})
 if(result.status!==0){failed.push(t);console.error('Failed:',t,result.status,result.error?.message||'')}
}
console.log('Suites',cases.length,'failed',failed.length,...failed)
if(failed.length)process.exitCode=1
