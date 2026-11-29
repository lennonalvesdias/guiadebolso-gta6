'use strict';
const adapter=require('./open-map.js');
const fields=['id','kind','name','area','x','y','confidence','type'];
function compare(before,after){
 adapter.validate(before.meta,before.rows);adapter.validate(after.meta,after.rows);
 const old=new Map(before.rows.map(r=>[r[0],r])),next=new Map(after.rows.map(r=>[r[0],r]));
 const added=[],removed=[],changed=[],identityRisks=[];
 for(const [id,r] of next){const p=old.get(id);if(!p){added.push({id,kind:r[1],name:r[2]});continue}const keys=fields.filter((k,i)=>p[i]!==r[i]);if(keys.length){changed.push({id,fields:keys,before:p,after:r});if(keys.includes('kind')||Math.hypot(p[4]-r[4],p[5]-r[5])>32)identityRisks.push(id)}}
 for(const [id,r] of old)if(!next.has(id))removed.push({id,kind:r[1],name:r[2]});
 const oldCats=new Map(before.meta.categories.map(c=>[c.key,c])),newCats=new Map(after.meta.categories.map(c=>[c.key,c]));
 const categoryChanges=[...new Set([...oldCats.keys(),...newCats.keys()])].filter(k=>JSON.stringify(oldCats.get(k))!==JSON.stringify(newCats.get(k)));
 const warnings=[];
 if(after.meta.report.invalid)warnings.push('Linhas inválidas na origem');
 if(after.rows.length<1000||after.rows.length<before.rows.length*.95)warnings.push('Redução inesperada do catálogo');
 if(removed.length)warnings.push('IDs removidos: revisar favoritos e visitas');
 if(identityRisks.length)warnings.push('Mudança de categoria ou deslocamento relevante');
 if(categoryChanges.length)warnings.push('Mudança de taxonomia');
 if(after.meta.license!==before.meta.license)warnings.push('Licença divergente');
 return {schemaVersion:1,from:before.meta.revision,to:after.meta.revision,before:before.rows.length,after:after.rows.length,added,removed,changed,identityRisks,categoryChanges,warnings,hasChanges:added.length+removed.length+changed.length+categoryChanges.length>0,blocked:warnings.length>0};
}
function markdown(r){return ['# Knowledge review','', 'Origem: Open GTA 6 Map (CC BY 4.0). Revisão humana obrigatória.','', 'Revisões: '+r.from+' → '+r.to,'','Registros: '+r.before+' → '+r.after,'','Adicionados: '+r.added.length+' | Removidos: '+r.removed.length+' | Alterados: '+r.changed.length,'','Bloqueios: '+(r.warnings.join('; ')||'nenhum'),'','Dados completos no artefato knowledge-review.json.'].join('\n')}
module.exports={compare,markdown};
