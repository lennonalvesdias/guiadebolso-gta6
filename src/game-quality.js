(function(root){
'use strict';
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const wordMatch=(hay,needle)=>(' '+hay+' ').includes(' '+needle+' ');
function vehiclePoints(v,rows){const name=norm(v.legacy),model=norm(v.model),pool=rows.filter(r=>r[1]==='vehicle'),exact=pool.filter(r=>norm(r[2])===name);if(exact.length)return {ids:exact.map(r=>r[0]),match:'exact'};const fallback=pool.filter(r=>model&&wordMatch(norm(r[2]),model));return {ids:fallback.map(r=>r[0]),match:fallback.length?'model':'none'}}
function validateCampaign(chapters,rules,windows){const keys=new Set(chapters.flatMap(c=>[...c.m,...c.opt].map(n=>c.n+':'+n)));const missing=[...rules,...windows].flatMap(r=>[...(r.requires||[]),r.key,r.cutoff].filter(k=>k&&!keys.has(k)).map(k=>({id:r.id,key:k})));if(missing.length)throw Error('Unknown campaign keys '+JSON.stringify(missing));return true}
const api={vehiclePoints,validateCampaign};if(typeof module==='object'&&module.exports)module.exports=api;else root.GTAQuality=api;
})(globalThis);
