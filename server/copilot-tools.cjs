'use strict';
const intel=require('../src/intel.js'),{recommend,norm}=require('../src/recommend.js');
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
const cash=x=>typeof x==='number'&&Number.isFinite(x)&&x>=0&&x<=1e12?x:null;
const strings=(x,max=500)=>Array.isArray(x)?[...new Set(x.filter(v=>typeof v==='string'&&v.length<=160))].slice(0,max):[];
const goals=['story','garage','utility','offroad','money','collector','free'];
function context(raw,catalog){
 const s=obj(raw),c=obj(s.companion),i=obj(s.intel),m=obj(s.m),marks=obj(s.c),chapters=catalog.chapters,all=chapters.flatMap(ch=>ch.m.map(n=>({c:ch.n,n,key:ch.n+':'+n}))),validKeys=new Set([...all.map(x=>x.key),...chapters.flatMap(ch=>(ch.opt||[]).map(n=>ch.n+':'+n))]);
 const done=Object.fromEntries(Object.entries(m).filter(([k,v])=>validKeys.has(k)&&v===1)),setup=s.setup===true,next=all.find(x=>!done[x.key]),chapter=setup?(next?.c??chapters.at(-1).n):1;
 const manual=Object.fromEntries(Object.entries(obj(i.manual)).filter(([k,v])=>['standard','advanced','yago','shayna'].includes(k)&&['yes','no'].includes(v)));
 const visible=r=>setup&&r.chapter<=chapter;
 const player={setup,spoil:s.spoil!==false,m:done,companion:{cash:cash(c.cash),reserve:cash(c.reserve),visited:strings(c.visited,7000),favorites:strings(c.favorites,7000)},intel:{minimum:cash(i.minimum)??0,wishlist:strings(i.wishlist,100),manual}};
 const campaign={chapter,next:setup?next:undefined,complete:all.filter(x=>done[x.key]).length,total:all.length,unlocks:intel.progression(done,chapter,manual,setup).filter(visible),tasks:intel.tasks(done,chapter,manual,setup).filter(visible),ownedNames:catalog.cars.filter(v=>marks[v.id]===1).map(v=>v.name)};
 return {player,campaign,allowCatalog:s.spoil===false||s.catalogConsent===true};
}
const str=(description,maxLength=120)=>({type:'string',description,maxLength});
const schema=(name,description,properties={})=>({type:'function',name,description,strict:true,parameters:{type:'object',properties,required:Object.keys(properties),additionalProperties:false}});
const tools=[
 schema('get_player_context','Read current campaign summary, unlocked resources and manually supplied balances.'),
 schema('check_missable_content','Read known mission windows only up to current chapter.'),
 schema('recommend_next_action','Rank grounded next actions. Region and origin are in-game Atlas values; empty strings if unknown.',{goal:{type:'string',enum:goals},area:str('Exact game region or empty'),origin:str('Exact Atlas record ID or empty')}),
 schema('compare_vehicles','Rank documented vehicle metrics for a chosen profile. Access and spawn are not guaranteed.',{profile:{type:'string',enum:['performance','escape','utility','offroad']},query:str('Vehicle name or empty')}),
 schema('check_vehicle_access','Check entry and registration prerequisites, price and evidence for a documented vehicle.',{id:str('Vehicle ID or exact documented name')}),
 schema('simulate_purchase','Simulate spending from cash only, not reserve. Currency is in-game dollars.',{cost:{type:'number',minimum:0,maximum:1e12}}),
 schema('search_atlas','Find documented locations with community confidence and exact source links; requires explicit catalog consent.',{query:str('Location, category or name'),area:str('Exact game region or empty')}),
 schema('plan_session','Plan up to eight unvisited points from an exact Atlas ID. Straight-line distance, no ETA.',{origin:str('Exact Atlas origin ID'),goal:{type:'string',enum:['garage','money','collector','free']},limit:{type:'integer',minimum:1,maximum:8}})
];
const deny=()=>({status:'unknown',reason:'O catálogo pode conter spoilers; requer autorização explícita do jogador.'});
const sourcePoint=r=>'https://fbritoferreira.github.io/gta6/?id='+encodeURIComponent(r[0]);
function execute(name,args,ctx,catalog){
 const spec=tools.find(t=>t.name===name);if(!spec||!args||typeof args!=='object'||Array.isArray(args))return {error:'Invalid tool call'};
 const props=spec.parameters.properties;if(Object.keys(args).length!==Object.keys(props).length)return {error:'Invalid arguments'};
 for(const [k,p] of Object.entries(props)){const v=args[k];if(p.type==='string'&&(typeof v!=='string'||v.length>(p.maxLength||120)||p.enum&&!p.enum.includes(v))||p.type==='number'&&(!Number.isFinite(v)||v<p.minimum||v>p.maximum)||p.type==='integer'&&(!Number.isInteger(v)||v<p.minimum||v>p.maximum))return {error:'Invalid arguments'}}
 const {player,campaign,allowCatalog}=ctx,c=player.companion,min=player.intel.minimum,rows=catalog.rows,vehicles=catalog.vehicles;
 const point=r=>({id:r[0],kind:r[1],name:r[2],area:r[3],confidence:r[6],availability:'unknown',source:sourcePoint(r)});
 const vehicle=v=>({id:v.id,name:v.legacy,area:v.area,metrics:Object.fromEntries(intel.metrics.map(k=>[k,Number.isFinite(v[k])?v[k]:null])),access:intel.access(v,campaign.unlocks),budget:intel.budget(c.cash,c.reserve,v.registration,min),source:v.source,note:v.note});
 switch(name){
 case 'get_player_context':return {configured:player.setup,chapter:player.setup?campaign.chapter:null,next:campaign.next?.n??null,complete:campaign.complete,total:campaign.total,cash:c.cash,reserve:c.reserve,minimum:min,unlocks:campaign.unlocks.map(r=>({id:r.id,title:r.title,status:r.status,source:r.source})),ownedCount:campaign.ownedNames.length};
 case 'check_missable_content':return {configured:player.setup,windows:campaign.tasks};
 case 'simulate_purchase':return intel.budget(c.cash,c.reserve,args.cost,min);
 case 'recommend_next_action':return {actions:recommend({player,campaign,vehicles,atlas:rows,categories:catalog.categories,goal:args.goal,area:args.area,origin:args.origin,limit:6,allowAtlas:allowCatalog,intel}).map(a=>a.kind==='point'?{...a,source:sourcePoint(rows.find(r=>r[0]===a.point))}:a)};
 case 'compare_vehicles':{if(!allowCatalog)return deny();const pool=vehicles.filter(v=>norm(v.legacy+' '+v.model).includes(norm(args.query)));return {results:intel.scoreRank(pool,intel.profiles[args.profile]).slice(0,6).map(x=>({...vehicle(pool.find(v=>v.id===x.id)),score:x.score})),coverage:pool.length,notice:'Incomplete metrics excluded; spawn not confirmed.'}}
 case 'check_vehicle_access':{if(!allowCatalog)return deny();const v=vehicles.find(v=>v.id===args.id||norm(v.legacy)===norm(args.id));return v?vehicle(v):{status:'unknown',reason:'Veículo não encontrado na base auditada.'}}
 case 'search_atlas':{if(!allowCatalog)return deny();const q=norm(args.query);return {results:rows.filter(r=>(!args.area||r[3]===args.area)&&norm(r[2]+' '+r[1]+' '+r[7]).includes(q)).slice(0,8).map(point),notice:'Disponibilidade desconhecida.'}}
 case 'plan_session':{if(!allowCatalog)return deny();const from=rows.find(r=>r[0]===args.origin);if(!from)return {status:'unknown',reason:'Origem não encontrada.'};const groups=new Map(catalog.categories.map(x=>[x.key,x.group])),seen=new Set(c.visited),pool=rows.filter(r=>r[3]===from[3]&&r[0]!==from[0]&&!seen.has('open-map:'+r[0])&&(args.goal==='garage'?r[1]==='vehicle':args.goal==='money'?['bank','gang','smash','store','safe','towatm','payday','treasure'].includes(r[1]):args.goal==='collector'?groups.get(r[1])==='Collectibles'&&r[1]!=='vehicle':true));const results=[];let prev=from;while(pool.length&&results.length<args.limit){pool.sort((a,b)=>Math.hypot(a[4]-prev[4],a[5]-prev[5])-Math.hypot(b[4]-prev[4],b[5]-prev[5])||a[0].localeCompare(b[0]));const r=pool.shift();results.push({...point(r),distance:Math.hypot(r[4]-prev[4],r[5]-prev[5])});prev=r}return {origin:point(from),results,notice:'Distância em unidades do mapa; não é ETA nem garantia de acesso.'}}
 default:return {error:'Unknown tool'};
 }
}
module.exports={context,tools,execute};
