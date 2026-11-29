(function(root){
'use strict';
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
function vehiclePoints(vehicle, rows) {
 const variant = norm(vehicle.legacy);
 const model = norm(vehicle.model);
 const points = rows.filter(row => row[1] === 'vehicle');
 const exact = variant ? points.filter(row => norm(row[2]) === variant) : [];
 if (exact.length) return {ids: exact.map(row => row[0]), match: 'exact'};

 const base = model ? points.filter(row => norm(row[2]) === model) : [];
 return {ids: base.map(row => row[0]), match: base.length ? 'model' : 'none'};
}
function validateCampaign(chapters,rules,windows){const keys=new Set(chapters.flatMap(c=>[...c.m,...c.opt].map(n=>c.n+':'+n)));const missing=[...rules,...windows].flatMap(r=>[...(r.requires||[]),r.key,r.cutoff].filter(k=>k&&!keys.has(k)).map(k=>({id:r.id,key:k})));if(missing.length)throw Error('Unknown campaign keys '+JSON.stringify(missing));return true}
const api={vehiclePoints,validateCampaign};if(typeof module==='object'&&module.exports)module.exports=api;else root.GTAQuality=api;
})(globalThis);
