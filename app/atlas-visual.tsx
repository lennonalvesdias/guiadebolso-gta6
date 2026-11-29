import {atlasPointTitle} from './atlas-labels';
import React,{useState} from 'react';
import './atlas-visual.css';
import data from '../data/atlas-visual-references.json';
import '../src/visual-evidence.js';
import type {AtlasRow} from './types';
type Ref={url:string;source:string;name:string};
const evidence=(globalThis as unknown as {GTAVisualEvidence:{reference:(data:unknown,row:AtlasRow,revision:string)=>Ref|null}}).GTAVisualEvidence;
export default function AtlasVisual({row,revision}:{row:AtlasRow;revision:string}){
 const [open,setOpen]=useState(false),[error,setError]=useState(false),[loaded,setLoaded]=useState(false);
 const ref=evidence.reference(data,row,revision);
 if(!ref)return <small className="visual-unavailable">Sem captura vinculada a este ponto na revisão atual.</small>;
 return <section className="atlas-visual-evidence"><button aria-expanded={open} onClick={()=>{setOpen(!open);setError(false);setLoaded(false)}}>{open?'Ocultar captura':'▧ Ver captura do jogo'}</button>{open&&<><figure>{error?<p role="status">Captura externa indisponível. Abra a fonte ou tente quando houver conexão.</p>:<>{!loaded&&<p role="status">Carregando captura da fonte…</p>}<img src={ref.url} alt={'Captura associada a '+atlasPointTitle(row)} referrerPolicy="no-referrer" onLoad={()=>setLoaded(true)} onError={()=>setError(true)}/></>}<figcaption>Captura associada ao ponto pela fonte comunitária. Pode mostrar o local, não o item isolado; não comprova acesso ou spawn atual. Open GTA 6 Map / Rockstar Games.</figcaption></figure><a href={ref.url} target="_blank" rel="noopener noreferrer">Abrir imagem original ↗</a><a href={ref.source} target="_blank" rel="noopener noreferrer">Ficha do ponto na fonte ↗</a></>}</section>
}
