import type {Progress} from './types';
export const KEY='gta6guia';
const obj=(v:unknown):Record<string,unknown>=>v!==null&&typeof v==='object'&&!Array.isArray(v)?v as Record<string,unknown>:{};
const marks=(v:unknown)=>Object.fromEntries(Object.entries(obj(v)).filter(([k,x])=>k!=='__proto__'&&k!=='constructor'&&k!=='prototype'&&x===1)) as Record<string,number>;
const list=(v:unknown)=>Array.isArray(v)?[...new Set(v.filter((x):x is string=>typeof x==='string'))]:[];
const money=(v:unknown)=>typeof v==='number'&&Number.isFinite(v)&&v>=0?v:null;
export function normalize(v:unknown):Progress {
 const x=obj(v),c=obj(x.companion),i=obj(x.intel);
 return {...x,m:marks(x.m),w:marks(x.w),c:marks(x.c),spoil:x.spoil!==false,setup:x.setup===true,pct:typeof x.pct==='number'&&Number.isFinite(x.pct)?Math.max(0,Math.min(100,x.pct)):null,ts:typeof x.ts==='number'&&Number.isFinite(x.ts)?x.ts:0,
 companion:{...c,version:1,favorites:list(c.favorites),visited:list(c.visited),origin:typeof c.origin==='string'?c.origin:'',cash:money(c.cash),reserve:money(c.reserve)},
 intel:{...i,version:1,manual:Object.fromEntries(Object.entries(obj(i.manual)).filter(([,x])=>x==='yes'||x==='no')) as Record<string,string>,wishlist:list(i.wishlist),minimum:money(i.minimum)??0}};
}
export function read(){try{return normalize(JSON.parse(localStorage.getItem(KEY)||'null'))}catch{return normalize(null)}}
export function write(s:Progress){const value=normalize({...s,ts:Date.now()});localStorage.setItem(KEY,JSON.stringify(value));return value}
export function backup(s:Progress){return JSON.stringify({format:'leonida-progress',version:1,exportedAt:new Date().toISOString(),progress:s},null,2)}
export function restore(raw:string){const v=JSON.parse(raw);if(v?.format!=='leonida-progress'||v.version!==1||!v.progress||typeof v.progress!=='object'||Array.isArray(v.progress)||!['m','c','w'].every(k=>v.progress[k]&&typeof v.progress[k]==='object'&&!Array.isArray(v.progress[k])))throw Error('Backup inválido ou incompatível');return normalize(v.progress)}
export function toggle(a:string[],id:string){return a.includes(id)?a.filter(x=>x!==id):[...a,id]}
