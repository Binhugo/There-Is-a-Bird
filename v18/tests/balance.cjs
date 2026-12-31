// A reproducible sample of offline tide codes, using the same centre lines as the optional hints.
const solve=require('./solve.cjs'),assert=require('node:assert/strict')
const wanted=[1,2,5,29,300,20261229,177,12152745,86238913,99999999]
for(let i=0;i<310;i++)wanted.push(1+(i*37481723)%99999999)
const unique=[...new Set(wanted)],failed=[]
const low=[100,100],high=[0,0]
for(let code of unique){
 const a=solve({hash:'#tide-'+code}),k=code%2
 low[k]=Math.min(low[k],a.drops);high[k]=Math.max(high[k],a.drops)
 if(!a.pass||a.drops>a.budget)failed.push([code,a.pass,a.drops,a.budget])
}
console.log('Tides tested',unique.length,'ranges',low,high,'misses',failed)
assert.equal(failed.length,0)
