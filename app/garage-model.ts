import '../src/garage.js';
import raw from '../data/garages.json';
import {cars,vehicles,context} from './domain';
import type {Progress} from './types';
export type Garage={id:string;name:string;area:string;slots:number|null;chapter:number|null;kind:string;requires?:string;guidePrice?:number;listPrice?:number;point?:string|null;source:string;priceSource?:string;note?:string};
export type Item={id:string;name:string;cls:string;area:string;spot:string;source?:string;vehicleId?:string};
export type CarState={status:string;garage:string};
export type GarageState={version:number;vehicles:Record<string,CarState>;properties:Record<string,string>;limit:number|null};
type Engine={catalog:(c:typeof cars,v:typeof vehicles)=>Item[];normalize:(raw:unknown,marks:Record<string,number>,items:Item[],garages:Garage[])=>GarageState;status:(g:Garage,s:GarageState,p:Progress)=>string;summary:(s:GarageState,g:Garage[],p:Progress)=>{known:number;unknown:number;registered:number;unconfirmed:number;capacity:number;manual:boolean;free:number;over:number;owned:number};setVehicle:(s:GarageState,id:string,status:string,garage?:string)=>GarageState;occupancy:(s:GarageState,id:string)=>number};
export const engine=(globalThis as unknown as {GTAGarage:Engine}).GTAGarage;
export const garages=raw.garages as Garage[],items=engine.catalog(cars,vehicles);
export const readGarage=(s:Progress)=>engine.normalize(s.garage,s.c,items,garages);
export const ownedNames=(s:Progress)=>{const g=readGarage(s);return items.filter(i=>['registered','personal','temporary','unconfirmed'].includes(g.vehicles[i.id]?.status)).map(i=>i.name)};
export function saveVehicle(s:Progress,id:string,status:string,garage=''):Progress{const next=engine.setVehicle(readGarage(s),id,status,garage),c={...s.c};if(cars.some(v=>v.id===id)){if(status==='none'||status==='sold')delete c[id];else c[id]=1}return {...s,c,garage:next}}
export const visibleGarage=(g:Garage,s:Progress,allowed:boolean)=>allowed||!!readGarage(s).properties[g.id]||(s.setup&&g.chapter!==null&&g.chapter<=context(s).chapter);
