import React,{useEffect,useMemo,useRef,useState} from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import data from './generated/atlas.json';
import {norm,plan,pointId} from './domain';
import {toggle} from './state';
import type {AtlasRow,Progress,Snapshot} from './types';
// JSON imports infer arrays rather than fixed tuples. Narrow every row at the boundary.
function isAtlasRow(row:unknown):row is AtlasRow {
 return Array.isArray(row)&&row.length===8&&[0,1,2,3,6,7].every(i=>typeof row[i]==='string')&&[4,5].every(i=>typeof row[i]==='number'&&Number.isFinite(row[i])&&row[i]>=0&&row[i]<=1024);
}
function parseSnapshot(input:typeof data):Snapshot {
 const rows=input.rows.map((row,i)=>{if(!isAtlasRow(row))throw Error('Atlas: invalid row '+i);return row});
 return {meta:input.meta,rows};
}
const snapshot=parseSnapshot(data),rows=snapshot.rows,categories=snapshot.meta.categories;
const BASE='https://fbritoferreira.github.io/gta6/';
const groupNames:Record<string,string>={Collectibles:'Colecionáveis',Activities:'Atividades',Crime:'Crime no jogo',Places:'Locais e serviços',Other:'Outros'};
const cat=new Map(categories.map(c=>[c.key,c]));
const areas=[...new Set(rows.map(r=>r[3]))].sort((a,b)=>a.localeCompare(b));
const palette:Record<string,string>={Collectibles:'#fac477',Activities:'#a2b9f4',Crime:'#f28ba9',Places:'#80d9cb',Other:'#c1bdca'};
const color=(r:AtlasRow)=>palette[cat.get(r[1])?.group||'Other']||palette.Other;
const position=(r:AtlasRow):L.LatLngTuple=>[-r[5],r[4]];
const link=(r:AtlasRow)=>BASE+'?id='+encodeURIComponent(r[0]);
type SetProgress=(fn:(s:Progress)=>Progress)=>void;
function NativeMap({points,selected,onSelect,origin,route,style}:{points:AtlasRow[];selected:AtlasRow|undefined;onSelect:(r:AtlasRow)=>void;origin:AtlasRow|undefined;route:AtlasRow[];style:'night'|'day'}){
 const target=useRef<HTMLDivElement>(null),map=useRef<L.Map|null>(null),tiles=useRef<L.TileLayer|null>(null),layers=useRef<L.LayerGroup|null>(null),line=useRef<L.LayerGroup|null>(null),selection=useRef(onSelect);
 const [tileError,setTileError]=useState(false);selection.current=onSelect;
 useEffect(()=>{
  if(!target.current)return;
  const bounds=L.latLngBounds([-1024,0],[0,1024]);
  const m=L.map(target.current,{crs:L.CRS.Simple,minZoom:-2,maxZoom:7,zoomSnap:.5,zoomDelta:1,preferCanvas:true,maxBounds:bounds.pad(.25),maxBoundsViscosity:.75,attributionControl:true,zoomControl:true});
  m.attributionControl.setPrefix(false);
  m.fitBounds(bounds,{padding:[12,12]});map.current=m;
  layers.current=L.layerGroup().addTo(m);line.current=L.layerGroup().addTo(m);
  const resize=new ResizeObserver(()=>m.invalidateSize({pan:false}));resize.observe(target.current);
  return()=>{resize.disconnect();m.remove();map.current=null;layers.current=null;line.current=null;tiles.current=null};
 },[]);
 useEffect(()=>{
  const m=map.current;if(!m)return;
  if(tiles.current)tiles.current.remove();
  setTileError(false);
  const bounds=L.latLngBounds([-1024,0],[0,1024]);
  const layer=L.tileLayer('',{tileSize:256,minZoom:-2,minNativeZoom:-2,maxNativeZoom:5,maxZoom:7,noWrap:true,bounds,attribution:'Map data &amp; tiles: <a href="https://github.com/fbritoferreira/gta6" target="_blank" rel="noopener noreferrer">Open GTA 6 Map</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>'});
  layer.getTileUrl=(p:L.Coords)=>BASE+(p.z<0?'tiles-low':'tiles')+'/'+style+'/'+p.z+'/'+p.z+','+p.y+','+p.x+'.webp';
  layer.on('tileerror',()=>setTileError(true));layer.addTo(m);tiles.current=layer;
  return()=>{layer.remove()};
 },[style]);
 useEffect(()=>{
  const m=map.current,g=layers.current;if(!m||!g)return;
  const paint=()=>{
   g.clearLayers();const bounds=m.getBounds().pad(.18),z=m.getZoom(),bins=new Map<string,AtlasRow[]>();
   for(const r of points){const pos=position(r);if(!bounds.contains(pos))continue;const p=m.project(pos,z),k=Math.floor(p.x/44)+':'+Math.floor(p.y/44);const a=bins.get(k)||[];a.push(r);bins.set(k,a)}
   for(const group of bins.values()){
    if(group.length===1){const r=group[0],marker=L.circleMarker(position(r),{radius:r[0]===selected?.[0]?9:5,weight:r[0]===selected?.[0]?3:1.5,color:'#131522',fillColor:color(r),fillOpacity:.95}).addTo(g);const t=document.createElement('span');t.textContent=r[2];marker.bindTooltip(t,{direction:'top'});marker.on('click',()=>selection.current(r))}
    else {const x=group.reduce((a,r)=>a+r[4],0)/group.length,y=group.reduce((a,r)=>a+r[5],0)/group.length;const icon=L.divIcon({className:'cluster',html:String(group.length),iconSize:[34,34],iconAnchor:[17,17]});L.marker([-y,x],{icon,keyboard:true,title:group.length+' pontos; aproximar'}).addTo(g).on('click',()=>{if(m.getZoom()<m.getMaxZoom())m.setView([-y,x],Math.min(m.getMaxZoom(),m.getZoom()+1));else selection.current(group[0])})}
   }
  };paint();m.on('moveend zoomend',paint);return()=>{m.off('moveend zoomend',paint);g.clearLayers()};
 },[points,selected]);
 useEffect(()=>{const m=map.current;if(m&&selected)m.setView(position(selected),Math.max(3,m.getZoom()),{animate:false})},[selected]);
 useEffect(()=>{const g=line.current;if(!g)return;g.clearLayers();if(origin){L.circleMarker(position(origin),{radius:9,color:'#10111b',fillColor:'#fff',fillOpacity:1}).addTo(g);if(route.length)L.polyline([position(origin),...route.map(position)],{color:'#ffb98b',weight:3,dashArray:'7 8',opacity:.9,interactive:false}).addTo(g);route.forEach((r,i)=>L.marker(position(r),{icon:L.divIcon({className:'route-pin',html:String(i+1),iconSize:[25,25],iconAnchor:[12,12]})}).addTo(g).on('click',()=>selection.current(r)))}} ,[origin,route]);
 return <div className="map-card"><div ref={target} className="native-map" aria-label="Mapa interativo nativo de Leonida"/>{tileError&&<p className="map-warning" role="status">Alguns tiles não carregaram. Marcadores e lista continuam disponíveis; tente novamente com internet.</p>}<button className="map-reset" onClick={()=>map.current?.fitBounds([[-1024,0],[0,1024]],{padding:[12,12]})}>Visão geral</button></div>;
}
export default function Atlas({s,set,explore}:{s:Progress;set:SetProgress;explore:boolean}){
 const [consent,setConsent]=useState(false),[q,setQ]=useState(()=>{const v=sessionStorage.getItem('atlas-query')||'';sessionStorage.removeItem('atlas-query');return v}),[group,setGroup]=useState(''),[kind,setKind]=useState(''),[area,setArea]=useState(''),[confidence,setConfidence]=useState(''),[fav,setFav]=useState(false),[remaining,setRemaining]=useState(explore),[limit,setLimit]=useState(30),[selected,setSelected]=useState<AtlasRow|undefined>(()=>{const id=sessionStorage.getItem('atlas-point');sessionStorage.removeItem('atlas-point');return rows.find(r=>r[0]===id)}),[origin,setOrigin]=useState<AtlasRow>(),[style,setStyle]=useState<'night'|'day'>('night'),[mode,setMode]=useState('free'),[routeLimit,setRouteLimit]=useState(5);
 const lastSpoil=useRef(s.spoil);useEffect(()=>{if(s.spoil&&!lastSpoil.current){setConsent(false)}lastSpoil.current=s.spoil},[s.spoil]);
 const allowed=!s.spoil||consent;
 const filtered=useMemo(()=>{if(!allowed)return [];const favorites=new Set(s.companion.favorites),visited=new Set(s.companion.visited),words=norm(q).split(/\s+/).filter(Boolean);return rows.filter(r=>(!group||cat.get(r[1])?.group===group)&&(!kind||r[1]===kind)&&(!area||r[3]===area)&&(!confidence||r[6]===confidence)&&(!fav||favorites.has(pointId(r)))&&(!remaining||!visited.has(pointId(r)))&&words.every(w=>norm(r[2]+' '+r[3]+' '+r[7]+' '+r[1]).includes(w)))},[allowed,group,kind,area,confidence,fav,remaining,q,s.companion]);
 const route=useMemo(()=>allowed?plan(origin,filtered.filter(r=>!s.companion.visited.includes(pointId(r))),routeLimit):[],[allowed,origin,filtered,s.companion.visited,routeLimit]);
 useEffect(()=>setLimit(30),[q,group,kind,area,confidence,fav,remaining]);
 const changeMode=(m:string)=>{setMode(m);setKind(m==='garage'?'vehicle':'');setGroup(m==='money'?'Crime':m==='collector'?'Collectibles':'');setRemaining(m!=='free');setFav(false);setQ('')};
 const mark=(r:AtlasRow,key:'favorites'|'visited')=>set(p=>({...p,companion:{...p.companion,[key]:toggle(p.companion[key],pointId(r))}}));
 const detail=(r:AtlasRow)=> <div className="point-detail"><div className="spread"><b>{r[2]}</b><span className="dot" style={{background:color(r)}}/></div><p>{r[3]} · {r[7]||cat.get(r[1])?.name||r[1]}</p><small>Disponibilidade desconhecida · {r[6]}</small><div className="row"><button aria-pressed={s.companion.favorites.includes(pointId(r))} onClick={()=>mark(r,'favorites')}>{s.companion.favorites.includes(pointId(r))?'★ Favorito':'☆ Favoritar'}</button><button aria-pressed={s.companion.visited.includes(pointId(r))} onClick={()=>mark(r,'visited')}>{s.companion.visited.includes(pointId(r))?'✓ Visitado':'Marcar visita'}</button><button onClick={()=>setOrigin(r)}>Usar como origem</button></div><a href={link(r)} target="_blank" rel="noopener noreferrer">Fonte original ↗</a></div>;
 return <><header className="page-title"><span className="eyebrow">OPEN WORLD / ATLAS</span><h1>{explore?'Planejar exploração':'Atlas de Leonida'}</h1><p>{rows.length.toLocaleString('pt-BR')} registros comunitários · {new Set(rows.map(r=>r[1])).size} categorias populadas.</p></header>{!allowed?<section className="panel"><h2>Proteção contra spoilers</h2><p>O mapa completo não tem disponibilidade por missão auditada. Pode revelar locais futuros. Nenhum marcador é exibido sem sua autorização.</p><button className="primary" onClick={()=>{setConsent(true)}}>Mostrar Atlas com possíveis spoilers</button></section>:<><section className="panel filters"><div className="spread"><h2>O que vamos fazer?</h2><span className="muted">{filtered.length.toLocaleString('pt-BR')} pontos</span></div><div className="pills">{[['free','Livre'],['garage','Garage Hunt'],['money','Money Run'],['collector','Collector Run']].map(([id,n])=><button key={id} aria-pressed={mode===id} onClick={()=>changeMode(id)}>{n}</button>)}</div><input type="search" aria-label="Buscar no Atlas" placeholder="Buscar nome, região ou tipo…" value={q} onChange={e=>setQ(e.target.value)}/><div className="row"><select aria-label="Grupo" value={group} onChange={e=>{setGroup(e.target.value);setKind('')}}><option value="">Todos os grupos</option>{[...new Set(categories.map(c=>c.group))].map(g=><option key={g} value={g}>{groupNames[g]||g}</option>)}</select><select aria-label="Categoria" value={kind} onChange={e=>setKind(e.target.value)}><option value="">Todas as categorias</option>{categories.filter(c=>!group||c.group===group).map(c=><option key={c.key} value={c.key}>{c.name}</option>)}</select></div><details><summary>Mais filtros</summary><div className="row"><select aria-label="Região" value={area} onChange={e=>setArea(e.target.value)}><option value="">Todas as regiões</option>{areas.map(a=><option key={a}>{a}</option>)}</select><select aria-label="Confiança" value={confidence} onChange={e=>setConfidence(e.target.value)}><option value="">Todas as evidências</option>{['community','official','press','unverified','unknown'].map(x=><option key={x}>{x}</option>)}</select></div></details><div className="row"><label className="check-row"><input type="checkbox" checked={fav} onChange={e=>setFav(e.target.checked)}/>Favoritos</label><label className="check-row"><input type="checkbox" checked={remaining} onChange={e=>setRemaining(e.target.checked)}/>Não visitados</label></div></section><section id="native-map-panel" className="panel map-panel"><div className="spread"><h2>Mapa nativo</h2><button onClick={()=>setStyle(style==='day'?'night':'day')}>{style==='day'?'☾ Noturno':'☀ Diurno'}</button></div><NativeMap points={filtered} selected={selected} onSelect={setSelected} origin={origin} route={route} style={style}/><p className="muted">Arraste, aproxime e toque nos agrupamentos. Trajetos em linha reta, não ruas ou ETA. Tiles online de Open GTA 6 Map, CC BY 4.0.</p>{selected&&detail(selected)}</section><section className="panel"><div className="spread"><h2>Roteiro</h2><select aria-label="Quantidade de paradas" value={routeLimit} onChange={e=>setRouteLimit(Number(e.target.value))}>{[3,5,8].map(n=><option key={n} value={n}>{n} paradas</option>)}</select></div><p>{origin?'Origem: '+origin[2]:'Escolha “Usar como origem” em um resultado.'}</p>{origin&&<button onClick={()=>setOrigin(undefined)}>Limpar origem</button>}{route.map((r,i)=><button className="list-button" key={r[0]} onClick={()=>{setSelected(r);document.getElementById("native-map-panel")?.scrollIntoView({block:"start"})}}><span className="number">{i+1}</span><span><b>{r[2]}</b><small>{r[3]}</small></span><span>⌖</span></button>)}<p className="muted">Heurística de vizinho mais próximo; não garante ganho financeiro, acesso ou tempo de deslocamento.</p></section><section className="panel"><h2>Resultados</h2>{filtered.slice(0,limit).map(r=><article className="atlas-result" key={r[0]}><button className="list-button" onClick={()=>{setSelected(r);document.getElementById("native-map-panel")?.scrollIntoView({block:"start"})}}><span className="dot" style={{background:color(r)}}/><span><b>{r[2]}</b><small>{r[3]} · {r[7]||cat.get(r[1])?.name||r[1]}</small></span><span>⌖</span></button><div className="row"><button aria-pressed={s.companion.favorites.includes(pointId(r))} onClick={()=>mark(r,'favorites')}>{s.companion.favorites.includes(pointId(r))?'★ Favorito':'☆'}</button><button aria-pressed={s.companion.visited.includes(pointId(r))} onClick={()=>mark(r,'visited')}>{s.companion.visited.includes(pointId(r))?'✓ Visitado':'Visita'}</button><button onClick={()=>setOrigin(r)}>Origem</button></div></article>)}{!filtered.length&&<p>Nenhum ponto corresponde aos filtros.</p>}{limit<filtered.length&&<button className="primary" onClick={()=>setLimit(x=>x+30)}>Mostrar mais 30</button>}</section></>}</>;
}
