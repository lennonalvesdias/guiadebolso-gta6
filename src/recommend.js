(function(root){
'use strict';
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const money=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0?v:null;
const unique=a=>[...new Set(a)];
function recommend({player,campaign,vehicles,atlas=[],categories=[],goal='story',area='',origin='',limit=5,allowAtlas=false,intel}){
 const s=player||{},ctx=campaign||{},c=s.companion||{},i=s.intel||{},max=Math.min(10,Math.max(1,Math.floor(limit)||5)),configured=s.setup===true,chapter=configured?ctx.chapter:1;
 const actions=[],add=x=>actions.push(x);
 if(!configured)add({id:'setup',kind:'setup',priority:100,title:'Configure o progresso',reason:'O capítulo e os desbloqueios ainda não foram informados.',route:'missoes',status:'unknown'});
 if(configured)for(const r of (ctx.tasks||[]).filter(r=>r.status==='missable'&&r.chapter<=chapter))add({id:'task:'+r.id,kind:'task',priority:99,title:r.title,reason:r.note,route:'progresso',status:'missable',source:r.source});
 if(configured&&ctx.next)add({id:'story',kind:'story',priority:goal==='story'?90:50,title:ctx.next.n,reason:'Primeira missão principal não marcada no catálogo; confira o objetivo ativo no jogo.',route:'missoes',status:'conditional'});
 const cash=money(c.cash),reserve=money(c.reserve),minimum=money(i.minimum)??0,visited=new Set(c.visited||[]),favorites=new Set(c.favorites||[]),wishes=new Set(i.wishlist||[]);
 const desiredProfile=goal==='utility'?'utility':goal==='offroad'?'offroad':goal==='garage'?'escape':'performance';
 const ratings=new Map(intel.scoreRank(vehicles,intel.profiles[desiredProfile]||{}).map(x=>[x.id,x.score]));
 const garageNames=new Set((ctx.ownedNames||[]).map(norm)),vehicleResults=[];
 if(goal==='garage'||goal==='utility'||goal==='offroad'){
  for(const v of vehicles){
   const score=ratings.get(v.id);if(score===undefined||garageNames.has(norm(v.legacy)))continue;
   const access=intel.access(v,ctx.unlocks||[]),cost=money(v.registration),budget=intel.budget(cash,reserve,cost,minimum);
   const confirmed=configured&&access.registration==='available'&&budget.status==='ok'&&access.entry==='available';
   const blocked=access.registration==='locked'||access.entry==='locked'||budget.status==='insufficient'||budget.status==='below-minimum';
   // Never infer spawn or access from a location or a legacy price.
   const status=blocked?'locked':confirmed?'available':'conditional';
   const reason=[access.entry==='available'?'Ferramenta de acesso liberada':'Entrada: '+access.entry,'Registro: '+access.registration,'Orçamento: '+budget.status,'Spawn não confirmado'];
   vehicleResults.push({id:'vehicle:'+v.id,kind:'vehicle',priority:status==='available'?80:status==='conditional'?60:20,title:v.legacy,reason:reason.join(' · '),route:'inteligencia',status,source:v.source,score,cost,budget:budget.status,remaining:budget.remaining,area:v.area,wished:wishes.has(v.id)});
  }
  vehicleResults.sort((a,b)=>b.priority-a.priority||Number(b.wished)-Number(a.wished)||b.score-a.score||a.id.localeCompare(b.id));
  if(cash===null)add({id:'cash',kind:'setup',priority:85,title:'Informe seu saldo disponível',reason:'Sem saldo não é possível confirmar capacidade de registro.',route:'economia',status:'unknown'});
  if(!configured||!allowAtlas){ // vehicle names themselves may reveal future content
   add({id:'vehicle-consent',kind:'setup',priority:70,title:'Consultar veículos documentados',reason:'O catálogo pode conter conteúdo futuro. Autorize a consulta para receber recomendações.',route:'recomendacoes',status:'conditional'});
  }else actions.push(...vehicleResults.slice(0,3));
 }
 const spatial=[];
 if(allowAtlas&&area&&goal!=='story'){
  const group=new Map(categories.map(x=>[x.key,x.group])),from=atlas.find(r=>r[0]===origin&&r[3]===area);
  const kindMatch=r=>goal==='garage'||goal==='utility'||goal==='offroad'?r[1]==='vehicle':goal==='money'?['bank','gang','smash','store','safe','towatm','payday','treasure'].includes(r[1]):goal==='collector'?group.get(r[1])==='Collectibles'&&r[1]!=='vehicle':true;
  const pool=atlas.filter(r=>r[3]===area&&kindMatch(r)&&!visited.has('open-map:'+r[0])&&r[0]!==from?.[0]);
  for(const r of pool){const distance=from?Math.hypot(r[4]-from[4],r[5]-from[5]):null;spatial.push({id:'point:'+r[0],kind:'point',priority:40,title:r[2],reason:'Ponto não visitado · '+r[6]+' · disponibilidade desconhecida'+(distance===null?'':' · '+distance.toFixed(1)+' unidades do mapa'),route:'atlas',status:'unknown',point:r[0],distance,area:r[3],favorite:favorites.has('open-map:'+r[0])})}
  spatial.sort((a,b)=>Number(b.favorite)-Number(a.favorite)||(a.distance??Infinity)-(b.distance??Infinity)||a.id.localeCompare(b.id));actions.push(...spatial.slice(0,max));
 }else if(goal!=='story')add({id:'region',kind:'setup',priority:55,title:'Informe a região do jogo',reason:allowAtlas?'Escolha a região para localizar pontos pendentes.':'O Atlas requer consentimento para possíveis spoilers.',route:'recomendacoes',status:'unknown'});
 return actions.sort((a,b)=>b.priority-a.priority||(a.kind==='vehicle'&&b.kind==='vehicle'?(Number(b.wished)-Number(a.wished)||b.score-a.score):0)||0).slice(0,max);
}
const api={recommend,norm};if(typeof module==='object'&&module.exports)module.exports=api;else root.GTARecommend=api;
})(globalThis);
