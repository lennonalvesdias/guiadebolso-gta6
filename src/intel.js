(function(root){
'use strict';
const P='https://www.powerpyx.com/gta-6-',V='https://www.gtabase.com/gta-6/vehicles/';
const date='2026-11-28';
const rules=[
 {id:'registration',chapter:2,title:'Registro de carros sem rastreador',requires:['2:Moses'],source:P+'moses-take-a-vehicle-to-moses-walkthrough/',note:'O registro ainda depende do preço e de vaga.'},
 {id:'standard',chapter:3,title:'Registro de rastreador comum',manual:'standard',requires:['2:Moses'],source:P+'how-to-register-advanced-tracker-cars/',note:'Ocorre no começo do capítulo 3; confirme no jogo.'},
 {id:'cloner',chapter:3,title:'Clonador de chaves',requires:['3:Steal the Zorrusso for Randy'],source:P+'how-to-get-key-cloner/',note:'A ferramenta não libera por si só o registro de rastreadores avançados.'},
 {id:'advanced',chapter:3,title:'Registro de rastreador avançado',requires:['3:Steal the Zorrusso for Randy'],manual:'advanced',source:P+'how-to-register-advanced-tracker-cars/',note:'Confirme após completar a missão final da linha de Randy. Não basta receber o clonador.'}
];
const windows=[
 {id:'shirley-rum',chapter:1,title:'Get Shirley’s Rum',key:"1:Get Shirley's Rum",cutoff:'1:Tourist Trap',source:P+'get-shirleys-rum-walkthrough/',note:'Conclua antes de iniciar Tourist Trap; confirme se o pedido está disponível.'},
 {id:'shirley-scooter',chapter:1,title:'Steal the Scooter',key:'1:Steal the Scooter',requires:["1:Get Shirley's Rum"],cutoff:'1:Tourist Trap',source:P+'steal-the-scooter-walkthrough/',note:'Aguarde a solicitação após a primeira tarefa.'},
 {id:'yago',chapter:3,title:'Race Against Yago',key:'3:Race Against Yago',manual:'yago',source:P+'race-against-yago-walkthrough/',note:'Após Bumper to Bumper, aguarde a mensagem. Não há duração exata validada; marque se o convite apareceu.'},
 {id:'shayna',chapter:4,title:'This is a Free Call From…',key:'4:This is a Free Call From…',requires:['4:Lawyer Up'],manual:'shayna',source:P+'this-is-a-free-call-from-pick-up-shayna-walkthrough/',note:'Requer Lucia e a mensagem em Hamlet; faça enquanto o marcador estiver ativo.'}
];
const metrics=['speed','acceleration','handling','offroad','strength','storage','registration','sale'];
// Individual GTABase pages checked on the snapshot date. Null is unknown, not zero.
const vehicles=[
 {id:'purple-drank',legacy:"Progen Purple Drank Emerus",model:'Emerus',class:'Supercarro',area:'Waxman Island',speed:8.5,acceleration:8.4,handling:8.8,offroad:2.8,strength:3,storage:null,registration:29900,sale:32635,tracker:'none',entry:'unknown',source:V+'purple-drank-emerus',note:'A página informa segurança avançada, mas acesso por chave; confirme no WAiNK.'},
 {id:'royal-ruby',legacy:"Progen Royal Ruby Emerus",model:'Emerus',class:'Supercarro',area:'Rialto Islands',speed:8.6,acceleration:null,handling:null,offroad:null,strength:null,storage:2,registration:29900,sale:33000,tracker:'none',entry:'unknown',source:V+'royal-ruby-emerus',note:'Local diverge do catálogo legado; confira o mapa da fonte.'},
 {id:'tsunami',legacy:'Granforma Tsunami Zorrusso',model:'Zorrusso',class:'Supercarro',area:'Peacock Estates',speed:8.3,acceleration:8.6,handling:7.3,offroad:3.8,strength:4,storage:2,registration:null,sale:null,tracker:'unknown',entry:'cloner',source:V+'tsunami-zorrusso',note:'Preço e rastreador não publicados nesta ficha; não reutilizar valores legados como confirmados.'},
 {id:'andrew-thrax',legacy:"Truffade Andrew Node's Thrax",model:'Thrax',class:'Supercarro',area:'Starfish Island',speed:9.2,acceleration:8.9,handling:7.5,offroad:3.8,strength:3,storage:null,registration:70000,sale:null,tracker:'none',entry:'quest',source:V+'andrew-nodes-thrax',note:'Recompensa de atividade secreta; descrição de acesso diverge da classificação de segurança.'},
 {id:'gold-rope',legacy:'Pegassi Gold Rope Infernus',model:"Infernus '96",class:'Supercarro',area:'Ambrosia',speed:8.3,acceleration:8,handling:6.6,offroad:3.6,strength:3,storage:2,registration:34750,sale:9200,tracker:'advanced',entry:'cloner',source:V+'gold-rope-infernus',note:'Valor de venda atualizado; o catálogo legado divergia.'}
].map(v=>({...v,checked:date}));
const manualKeys=['standard','advanced','yago','shayna'];
function state(s){const v=s&&typeof s==='object'?s:{},manual={};for(const k of manualKeys)if(['yes','no'].includes(v.manual?.[k]))manual[k]=v.manual[k];return {version:1,manual,wishlist:Array.isArray(v.wishlist)?[...new Set(v.wishlist.filter(id=>vehicles.some(x=>x.id===id)))]:[],minimum:Number.isFinite(v.minimum)&&v.minimum>=0?v.minimum:0}}
const has=(done,key)=>!!done[key];
function progression(done={},chapter=1,manual={},configured=true){
 return rules.map(r=>{let status='unknown';if(configured){if(chapter<r.chapter||!r.requires.every(k=>has(done,k)))status='locked';else if(r.manual)status=manual[r.manual]==='yes'?'available':manual[r.manual]==='no'?'locked':'conditional';else status='available'}return {...r,status}})
}
function tasks(done={},chapter=1,manual={},configured=true){
 return windows.map(r=>{let status='unknown';if(configured){if(has(done,r.key))status='completed';else if(chapter<r.chapter)status='locked';else if(r.cutoff&&(has(done,r.cutoff)||chapter>r.chapter))status='expired';else if(r.requires&&!r.requires.every(k=>has(done,k)))status='locked';else if(r.manual)status=manual[r.manual]==='yes'?'missable':manual[r.manual]==='no'?'conditional':'unknown';else status='missable'}return {...r,status}})
}
function access(v,unlocks){const u=id=>unlocks.find(r=>r.id===id)?.status??'unknown';const entry=v.entry==='cloner'?u('cloner'):v.entry==='quest'?'conditional':'unknown';const reg=v.tracker==='none'?u('registration'):v.tracker==='advanced'?u('advanced'):v.tracker==='standard'?u('standard'):'unknown';return {entry,registration:reg,spawn:'unknown'}}
function rank(rows,metric){if(!metrics.includes(metric))return [];return rows.filter(r=>Number.isFinite(r[metric])).slice().sort((a,b)=>(metric==='registration'?a[metric]-b[metric]:b[metric]-a[metric])||a.id.localeCompare(b.id))}
function budget(cash,reserve,cost,minimum=0){if(![cash,cost,minimum].every(v=>Number.isFinite(v)&&v>=0))return {status:'unknown',remaining:null,total:null};const remaining=Math.round((cash-cost)*100)/100;return {status:remaining<0?'insufficient':remaining<minimum?'below-minimum':'ok',remaining,total:Number.isFinite(reserve)&&reserve>=0?Math.round((remaining+reserve)*100)/100:null}}
function validate(){const ids=new Set();for(const r of [...rules,...windows,...vehicles]){if(ids.has(r.id)||!/^https:\/\//.test(r.source))throw Error('Invalid id/source');ids.add(r.id)}for(const v of vehicles)for(const k of metrics)if(v[k]!==null&&(!Number.isFinite(v[k])||v[k]<0||(['speed','acceleration','handling','offroad','strength'].includes(k)&&v[k]>10)))throw Error('Invalid metric '+k);return true}
const api={rules,windows,vehicles,metrics,state,progression,tasks,access,rank,budget,validate};
if(typeof module==='object'&&module.exports)module.exports=api;else root.GTAIntel=api;
})(globalThis);
