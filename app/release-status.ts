import {useEffect,useState} from 'react';
export function useReleaseStatus(){
 const [online,setOnline]=useState(navigator.onLine),[waiting,setWaiting]=useState<ServiceWorker|null>(null);
 useEffect(()=>{let live=true,reg:ServiceWorkerRegistration|undefined,install:ServiceWorker|null=null;const sync=()=>{if(live)setOnline(navigator.onLine)},refresh=()=>{if(live)setWaiting(reg?.waiting||null)},observe=()=>{install?.removeEventListener('statechange',refresh);install=reg?.installing||null;install?.addEventListener('statechange',refresh);refresh()};window.addEventListener('online',sync);window.addEventListener('offline',sync);if('serviceWorker' in navigator)navigator.serviceWorker.ready.then(r=>{if(!live)return;reg=r;r.addEventListener('updatefound',observe);observe()}).catch(()=>{});return()=>{live=false;window.removeEventListener('online',sync);window.removeEventListener('offline',sync);reg?.removeEventListener('updatefound',observe);install?.removeEventListener('statechange',refresh)}},[]);
 function update(){if(!waiting)return;if(!confirm('Atualizar agora? Seu progresso salvo será preservado.'))return;const reload=()=>location.reload();navigator.serviceWorker.addEventListener('controllerchange',reload,{once:true});waiting.postMessage({type:'LEONIDA_ACTIVATE'})}
 return {online,waiting:!!waiting,update};
}
