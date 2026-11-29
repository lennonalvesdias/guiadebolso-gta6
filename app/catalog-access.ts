import {useSyncExternalStore} from 'react';
let granted=false;
const listeners=new Set<()=>void>();
function publish(value:boolean){if(granted===value)return;granted=value;for(const f of listeners)f()}
const subscribe=(f:()=>void)=>{listeners.add(f);return ()=>{listeners.delete(f)}};
export const grantCatalog=()=>publish(true);
export const resetCatalog=()=>publish(false);
export function useCatalogAccess(spoiler:boolean){const consent=useSyncExternalStore(subscribe,()=>granted,()=>false);return {allowed:!spoiler||consent,consent,grant:grantCatalog}}
