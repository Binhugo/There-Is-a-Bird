// Small inline illustrations keep the game usable without a network connection.
const symbols={
 chart:'<path d="m2 5 6-2 8 3 6-2v15l-6 2-8-3-6 2zM8 3v15m8-12v15M5 14l4-5 3 4 2-2 4 4"/><circle cx="18.5" cy="8.5" r="1"/>',
 book:'<path d="M12 6q-5-4-10-2v15q5-2 10 2 5-4 10-2V4q-5-2-10 2v15M5 9q2-1 4 1m6 0q2-2 4-1"/>',
 sun:'<circle cx="12" cy="12" r="5" fill="#edbc66"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
 moon:'<path d="M21 14A9.4 9.4 0 0 1 10 3 9.5 9.5 0 1 0 21 14Z" fill="#f3da89"/><path d="M18 2v6m-3-3h6"/>',
 pause:'<path stroke-width="4" d="M8 4v16M16 4v16"/>',
 play:'<path fill="currentColor" d="M6 4v16l14-8z"/>',
 mute:'<path d="M11 4 6 9H2v6h4l5 5z M16 9l6 6m-6 0 6-6"/>',
 sound:'<path d="M11 4 6 9H2v6h4l5 5z M15 8q4 4 0 8m3-11q7 7 0 14"/>',
 settings:'<path d="M3 6h7m5 0h6M3 12h3m5 0h10M3 18h10m5 0h3"/><circle cx="12.5" cy="6" r="2.25"/><circle cx="8.5" cy="12" r="2.25"/><circle cx="15.5" cy="18" r="2.25"/>',
 camera:'<path d="M2 7h5l2-3h6l2 3h5v13H2z"/><circle cx="12" cy="13" r="4"/>',
 home:'<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/>',
 undo:'<path d="m8 4-6 6 6 6m-5-6h11c8 0 8 10 8 10"/>',
 lasso:'<path d="M7 16C-4 11 4 3 13 4c12 2 10 13-1 13M8 15c-3-1-5 3-1 4 5 2 6-6 2-5-2 1-1 7 6 6"/>',
 feather:'<path d="M3 22 16 8m-10 9C5 8 14 2 22 2c-1 5-3 8-7 11l-4 1 2 1q-3 3-7 2Z" fill="#f7cf75" stroke="#aa6531"/>',
 bird:'<path d="M2 5Q9 5 12 13 16 6 22 7q-5 3-8 9l-2 3-3-3Q6 9 2 5Z" fill="currentColor"/>',
 sprig:'<path d="M1 16c9-1 14-6 21-8m-14 6C5 13 2 8 2 4q7 1 6 10Zm3-2q2-7 8-9-1 5-8 9Zm1 1q5 0 9 4-5 2-9-4Z"/>',
 stop:'<rect x="5" y="5" width="14" height="14" rx="3" fill="currentColor"/>',
 leaf:'<path d="M3 20Q20 21 21 2 2 3 3 20Zm-1 2 13-13m-6 6v-4m0 4h5"/>'
}
const colorsArt={
 rock:'<path fill="#657e80" d="M1 16 6 7 14 4 22 11 23 17 14 21Z"/><path fill="#bac7b2" d="m1 16 5-9 8-3 3 7-8 2Z"/><path fill="#485f65" d="m17 11 5 0 1 6-9 4Z"/><path fill="#ece2bd" d="m6 7 8-3-3 4-5 2Z"/>',
 sand:'<path fill="#ce8e48" d="m1 16 10-9 4 1 8 9-5 3H5Z"/><path fill="#ffe8a4" d="m1 16 10-9 4 1 5 7-8 3Z"/><path fill="#eca552" d="m9 14 3-4 4 5Z"/><circle cx="3" cy="20" r="1.6" fill="#f4b949"/>',
 basalt:'<path fill="#263e50" d="M3 18 8 4 14 2 19 8 22 19 14 22Z"/><path fill="#91afa6" d="M3 18 8 4 14 2 11 11Z"/><path fill="#527e86" d="M11 11 14 2 19 8 14 21Z"/><path fill="#fcc765" d="m4 15 8-6 5 1 2-2-2 4-5-1Z"/>',
 twig:'<path stroke="#a77044" stroke-width="2.1" d="M3 22 17 6M9 15 8 7"/><path fill="#85b15b" d="M8 12Q0 7 3 2 11 5 8 12M13 11Q13 1 23 2Q22 10 13 11M11 14Q18 10 22 15Q17 19 11 14"/>',
 pine:'<path d="M11 23h2V11h-2Z" fill="#804634"/><path d="M2 19 12 7 22 19Z" fill="#185347"/><path d="M4 14 12 4 20 14Z" fill="#449471"/><path d="M6 9 12 1 18 9Z" fill="#95bf73"/>',
 maple:'<path fill="#db5026" d="m12 1 3 7 5-3-1 6 5 1-7 6h-5l1 5h-2v-5H7l-7-6 5-1-1-6 5 3Z"/><path fill="#f99c31" d="m12 1 3 7 5-3-1 6 5 1-12 4Z"/>',
 cherry:'<path fill="#e7858d" d="M12 21C6 25 2 19 5 14-2 11 1 4 8 6 9-1 16-1 17 6c7-2 9 7 2 8 4 6-3 11-7 7"/><circle cx="12" cy="12" r="5" fill="#ffc9ae"/><circle cx="12" cy="12" r="2.8" fill="#ce7524"/>'
}
function icon(name){
 return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" '+(colorsArt[name]?'':'stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"')+'>'+(colorsArt[name]||symbols[name]||'')+'</svg>'
}
function badge(name){return '<i>'+icon(name)+'</i>'}
for(const el of document.querySelectorAll('[data-i]'))el.innerHTML=icon(el.dataset.i)
function readLocal(k,def){
 try{return JSON.parse(localStorage.getItem(k))??def}catch{return def}
}
function setLocal(k,data){
 try{localStorage.setItem(k,JSON.stringify(data));return true}catch{return false}
}
const prefsKey='jingwei.16.settings'
const priorSettings=readLocal(prefsKey,{})
// Touch-capable laptops may report ten contacts while using a mouse.
const touchScreen=matchMedia('(pointer:coarse)').matches||/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)
const prefs={low:false,calm:false,...priorSettings}
if(!['auto','fine','low'].includes(prefs.quality)){
 prefs.quality=touchScreen&&typeof priorSettings.low!=='boolean'?'auto':prefs.low?'low':'fine'
}
prefs.low=prefs.quality==='low'
function storePrefs(){setLocal(prefsKey,{...prefs,low:prefs.quality==='low'})}

