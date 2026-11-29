(function(root){
'use strict';
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function validate(data){
 if(data.schemaVersion!==1||!Array.isArray(data.sources)||!Array.isArray(data.locations))throw Error('Invalid catalog');
 const ids=new Set(),sources=new Set(data.sources.map(s=>s.id));
 for(const p of data.locations){
  if(!p.id||ids.has(p.id)||!p.name||!p.area||!['car','shop','home'].includes(p.kind)||!Number.isFinite(p.x)||!Number.isFinite(p.y)||!sources.has(p.sourceId)||p.coordinateSystem!=='gtamap-community-xy'||!/^https:\/\//.test(p.url)||!p.snapshot||p.availability!=='unknown')throw Error('Invalid point '+p.id);
  ids.add(p.id);
 }
 return data;
}
function state(s){
 const x=s&&typeof s==='object'?s:{};
 const clean=a=>Array.isArray(a)?[...new Set(a.filter(v=>typeof v==='string'))]:[];
 return {version:1,favorites:clean(x.favorites),visited:clean(x.visited),origin:typeof x.origin==='string'?x.origin:'',cash:Number.isFinite(x.cash)&&x.cash>=0?x.cash:null,reserve:Number.isFinite(x.reserve)&&x.reserve>=0?x.reserve:null};
}
function filter(points,opt={}){
 const {query='',kind='',region='',chapter=1,spoiler=true,favorites=[],visited=[],onlyFavorites=false,hideVisited=false}=opt;
 return points.filter(p=>(!kind||p.kind===kind)&&(!region||p.area===region)&&norm(p.name+' '+p.area).includes(norm(query))&&(!spoiler||(p.spoilerFloor===null&&p.kind!=='home')||(Number.isInteger(p.spoilerFloor)&&p.spoilerFloor<=chapter))&&(!onlyFavorites||favorites.includes(p.id))&&(!hideVisited||!visited.includes(p.id)));
}
function distance(a,b){if(a.coordinateSystem!==b.coordinateSystem)throw Error('Incompatible coordinates');return Math.hypot(a.x-b.x,a.y-b.y)}
function plan(origin,points,limit=5){
 if(!origin||!Number.isInteger(limit)||limit<1)return [];
 const remaining=points.filter(p=>p.id!==origin.id&&p.coordinateSystem===origin.coordinateSystem).slice(),out=[];
 let current=origin;
 while(remaining.length&&out.length<limit){
  remaining.sort((a,b)=>distance(current,a)-distance(current,b)||a.id.localeCompare(b.id));
  const next=remaining.shift();out.push({point:next,distance:distance(current,next)});current=next;
 }
 return out;
}
function campaign(chapters,done){
 const all=chapters.flatMap(c=>c.m.map(n=>({c:c.n,n})));
 const next=all.find(m=>!done[m.c+':'+m.n])||null;
 const chapter=next?.c??chapters.at(-1)?.n??1;
 return {completed:all.filter(m=>done[m.c+':'+m.n]).length,total:all.length,next,chapter,optional:(chapters.find(c=>c.n===chapter)?.opt||[]).filter(n=>!done[chapter+':'+n]),finished:!next};
}
const api={validate,state,filter,distance,plan,campaign};
if(typeof module==='object'&&module.exports)module.exports=api;else root.GTACore=api;
})(globalThis);
