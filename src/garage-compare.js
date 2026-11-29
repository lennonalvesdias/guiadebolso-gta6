(function(root){
'use strict';
const metrics=['speed','acceleration','handling','offroad','strength','storage','registration','sale'];
const num=x=>typeof x==='number'&&Number.isFinite(x)&&x>=0?x:null;
function comparison(target,owned,weights){const result=[];for(const row of owned){if(row.id===target.id)continue;const values=Object.fromEntries(metrics.map(k=>{const a=num(target.vehicle?.[k]),b=num(row.vehicle?.[k]);return [k,{target:a,owned:b,delta:a===null||b===null?null:a-b}]}));const active=Object.entries(weights).filter(([k,w])=>metrics.slice(0,6).includes(k)&&Number.isFinite(w)&&w>0),complete=active.length>0&&active.every(([k])=>values[k].delta!==null);let score=null;if(complete){const total=active.reduce((s,[,w])=>s+w,0);score=active.reduce((s,[k,w])=>s+w*values[k].delta/(k==='storage'?Math.max(1,values[k].target,values[k].owned):10),0)/total*100}result.push({id:row.id,values,score,netCost:values.registration.target!==null&&values.sale.owned!==null?values.registration.target-values.sale.owned:null})}return result.sort((a,b)=>a.score===null?(b.score===null?a.id.localeCompare(b.id):1):b.score===null?-1:b.score-a.score||a.id.localeCompare(b.id))}
function slotAssessment(summary,alreadyRegistered){if(alreadyRegistered)return 'already';if(summary.unconfirmed||summary.unknown&&!summary.manual||!summary.manual&&summary.capacity===0)return 'unknown';return summary.free>0?'free':'full'}
const api={comparison,slotAssessment};if(typeof module==='object'&&module.exports)module.exports=api;else root.GTAGarageCompare=api;
})(globalThis);
