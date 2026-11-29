import '../src/session.js';
import type {AtlasRow,Category} from './types';
export type Position={x:number;y:number};
export type Session={area:string;objective:string;origin:string;manual:Position|null;queue:string[];done:string[];skipped:string[];started:number;paused:number;pausedMs:number;duration:number;count:number};
export type History={id:string;objective:string;area:string;started:number;ended:number;elapsedMs:number;duration:number;completed:number;skipped:number;planned:number};
type Engine={session:(raw:unknown,rows:AtlasRow[])=>Session;location:(raw:unknown)=>Position|null;elapsed:(s:Session,now:number)=>number;pause:(s:Session,now:number)=>Session;resume:(s:Session,now:number)=>Session;queue:(s:Session,rows:AtlasRow[],cats:Category[],visited:string[],from:AtlasRow|undefined,limit?:number,exclude?:string[])=>string[];origin:(s:Session,rows:AtlasRow[])=>AtlasRow|undefined;record:(s:Session,id:string,kind:'done'|'skipped')=>Session;close:(s:Session,now:number)=>History;replan:(s:Session,rows:AtlasRow[],cats:Category[],visited:string[])=>Session};
export const sessions=(globalThis as unknown as {GTASession:Engine}).GTASession;
export function history(raw:unknown):History[]{return Array.isArray(raw)?raw.filter((v):v is History=>!!v&&typeof v.id==='string'&&typeof v.objective==='string'&&typeof v.area==='string'&&['started','ended','elapsedMs','duration','completed','skipped','planned'].every(k=>typeof v[k]==='number'&&Number.isFinite(v[k])&&v[k]>=0)).slice(0,30):[]}
export function clock(ms:number){const secs=Math.floor(ms/1000);return Math.floor(secs/60).toString().padStart(2,'0')+':'+(secs%60).toString().padStart(2,'0')}
