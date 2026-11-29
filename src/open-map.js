(function(root){
'use strict';
const BASE='https://fbritoferreira.github.io/gta6/',SYSTEM='open-gta6-map-1024-y-down';
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
function normalize(locations,places,categories,revision){
 if(!Array.isArray(locations)||!Array.isArray(places)||!Array.isArray(categories?.kinds)||!/^[a-f0-9]{40}$/.test(revision))throw Error('Invalid upstream schema/revision');
 const kinds=new Map(categories.kinds.map(c=>[c.key,{key:c.key,name:c.name,group:c.group}]));
 const seen=new Set(),rows=[],byName=new Map(),report={locations:locations.length,places:places.length,aliases:0,duplicates:0,invalid:0};
 for(const [input,isPlace] of [[locations,false],[places,true]])for(const p of input){
  if(!p||typeof p.id!=='string'||!p.id.trim()||typeof p.name!=='string'||!p.name.trim()||!kinds.has(p.kind)||!Number.isFinite(p.x)||!Number.isFinite(p.y)||p.x<0||p.x>1024||p.y<0||p.y>1024){report.invalid++;continue}
  if(isPlace&&p.same_as&&seen.has(p.same_as)){report.aliases++;continue}
  if(seen.has(p.id)){report.duplicates++;continue}
  const key=p.kind+'|'+norm(p.name);
  if(isPlace&&(byName.get(key)||[]).some(q=>Math.hypot(q[0]-p.x,q[1]-p.y)<=1)){report.duplicates++;continue}
  seen.add(p.id);
  if(!isPlace){const list=byName.get(key)||[];list.push([p.x,p.y]);byName.set(key,list)}
  const confidence=['official','press','community','unverified'].includes(p.confidence)?p.confidence:'unknown';
  rows.push([p.id,p.kind,p.name,String(p.area||p.region||'Não informada'),p.x,p.y,confidence,String(p.type||p.service||'')]);
 }
 rows.sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);
 return {meta:{schemaVersion:1,source:'open-gta6-map',revision,coordinateSystem:SYSTEM,license:'https://creativecommons.org/licenses/by/4.0/',attribution:'Open GTA 6 Map (fbritoferreira and contributors), CC BY 4.0; adapted fields and duplicate filtering.',report,categories:[...kinds.values()]},rows};
}
function validate(meta,rows){
 if(meta?.schemaVersion!==1||meta.coordinateSystem!==SYSTEM||!Array.isArray(rows)||!Array.isArray(meta.categories)||!/^[a-f0-9]{40}$/.test(meta.revision))throw Error('Invalid snapshot');
 const seen=new Set(),kinds=new Set(meta.categories.map(c=>c.key));
 for(const r of rows){if(!Array.isArray(r)||r.length!==8||typeof r[0]!=='string'||!r[0]||seen.has(r[0])||!kinds.has(r[1])||typeof r[2]!=='string'||!r[2]||typeof r[3]!=='string'||!Number.isFinite(r[4])||!Number.isFinite(r[5])||r[4]<0||r[4]>1024||r[5]<0||r[5]>1024||!['official','press','community','unverified','unknown'].includes(r[6])||typeof r[7]!=='string')throw Error('Invalid row '+r?.[0]);seen.add(r[0])}
 if(rows.length!==meta.report.locations+meta.report.places-meta.report.aliases-meta.report.duplicates-meta.report.invalid)throw Error('Snapshot count mismatch');
 return rows;
}
const id=r=>'open-map:'+r[0],url=r=>BASE+'?id='+encodeURIComponent(r[0]);
function filter(rows,opts={}){
 const {query='',kind='',area='',group='',confidence='',categories=[],favorites=[],visited=[],onlyFavorites=false,hideVisited=false}=opts;
 const groupKinds=new Set(categories.filter(c=>c.group===group).map(c=>c.key)),fav=new Set(favorites),vis=new Set(visited);
 const words=norm(query).split(/\s+/).filter(Boolean);
 return rows.filter(r=>(!kind||r[1]===kind)&&(!area||r[3]===area)&&(!group||groupKinds.has(r[1]))&&(!confidence||r[6]===confidence)&&(!onlyFavorites||fav.has(id(r)))&&(!hideVisited||!vis.has(id(r)))&&words.every(w=>norm(r[2]+' '+r[3]+' '+r[7]+' '+r[1]).includes(w)));
}
function nearest(origin,rows,limit=5){
 if(!origin)return [];
 const left=rows.filter(r=>r[0]!==origin[0]).slice(),out=[];let prev=origin;
 while(left.length&&out.length<limit){left.sort((a,b)=>Math.hypot(a[4]-prev[4],a[5]-prev[5])-Math.hypot(b[4]-prev[4],b[5]-prev[5])||a[0].localeCompare(b[0]));const r=left.shift();out.push({row:r,distance:Math.hypot(r[4]-prev[4],r[5]-prev[5])});prev=r}
 return out;
}
const api={BASE,SYSTEM,normalize,validate,id,url,filter,nearest};
if(typeof module==='object'&&module.exports)module.exports=api;else root.OpenMap=api;
})(globalThis);
