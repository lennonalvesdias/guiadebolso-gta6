import raw from './generated/campaign.json';
import missionTitles from '../data/mission-titles-pt-br.json';
import type {Chapter,LegacyCar,Watch,Vehicle,Rule,Progress,AtlasRow} from './types';
import '../src/intel.js';
type Intel={profiles:Record<string,Record<string,number>>;scoreRank:(rows:Vehicle[],weights:Record<string,number>)=>{id:string;score:number}[];progression:(m:Record<string,number>,c:number,manual:Record<string,string>,setup:boolean)=>Rule[];tasks:(m:Record<string,number>,c:number,manual:Record<string,string>,setup:boolean)=>Rule[];access:(v:Vehicle,r:Rule[])=>{entry:string;registration:string;spawn:string};budget:(cash:number|null,reserve:number|null,cost:number|null,min:number)=>{status:string;remaining:number|null;total:number|null}};
export const intel=(globalThis as unknown as {GTAIntel:Intel}).GTAIntel;
export const chapters=raw.chapters as Chapter[],cars=raw.cars as LegacyCar[],watches=raw.watches as Watch[],vehicles=raw.vehicles as Vehicle[];
const localizedMissions: Readonly<Record<string,string>> = missionTitles;
export const missionTitle=(chapter:number,name:string)=>localizedMissions[chapter+':'+name]??name;
export const all=chapters.flatMap(c=>c.m.map(n=>({c:c.n,n,key:c.n+':'+n})));
export const context=(s:Progress)=>{const next=all.find(m=>!s.m[m.key]);const chapter=next?.c??5;return {next,chapter,complete:all.filter(m=>s.m[m.key]).length,total:all.length,unlocks:intel.progression(s.m,chapter,s.intel.manual,s.setup),tasks:intel.tasks(s.m,chapter,s.intel.manual,s.setup)}};
export const labels:Record<string,string>={available:'Liberado',locked:'Bloqueado',conditional:'Condicional',unknown:'Desconhecido',completed:'Concluído',missable:'Prioridade',expired:'Janela encerrada (se não concluído)'};
export const metricLabels:Record<string,string>={speed:'Velocidade',acceleration:'Aceleração',handling:'Dirigibilidade',offroad:'Off-road',strength:'Resistência',storage:'Armazenamento',registration:'Registro',sale:'Venda'};
export const norm=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
export const cash=(n:unknown)=>typeof n==='number'&&Number.isFinite(n)?'$ '+n.toLocaleString('pt-BR',{maximumFractionDigits:2}):'—';
export const pointId=(r:AtlasRow)=>'open-map:'+r[0];
export const metric=(v:Vehicle,k:string)=>typeof v[k]==='number'&&Number.isFinite(v[k])?v[k] as number:null;
export function rank(rows:Vehicle[],k:string){return rows.filter(v=>metric(v,k)!==null).slice().sort((a,b)=>(k==='registration'?1:-1)*((metric(a,k)??0)-(metric(b,k)??0))||a.id.localeCompare(b.id))}
export function plan(origin:AtlasRow|undefined,rows:AtlasRow[],limit=5){if(!origin)return [];const left=rows.filter(r=>r[0]!==origin[0]).slice(),result:AtlasRow[]=[];let p=origin;while(left.length&&result.length<limit){let best=0,d=Infinity;for(let i=0;i<left.length;i++){const x=Math.hypot(left[i][4]-p[4],left[i][5]-p[5]);if(x<d){d=x;best=i}}p=left.splice(best,1)[0];result.push(p)}return result}

export const atlasStats=raw.atlasStats;
