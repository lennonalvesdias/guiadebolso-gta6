import React,{useState} from 'react';
import {context} from './domain';
import type {Progress} from './types';
type SetProgress=(fn:(s:Progress)=>Progress)=>void;
const decisions=[
 {id:'tourist',chapter:1,mission:'Tourist Trap',title:'Antes de avançar',note:'Conclua os pedidos da Shirley antes de iniciar esta missão. Preserve um save separado.',options:['Checklist revisado','Ainda tenho pendências'],source:'https://www.powerpyx.com/gta-6-get-shirleys-rum-walkthrough/'},
 {id:'checking',chapter:2,mission:'Checking Out',title:'Transição de região',note:'A missão leva diretamente à etapa seguinte em Vice City. Revise os itens desejados e guarde um save separado.',options:['Checklist revisado','Ainda tenho pendências'],source:'https://www.powerpyx.com/gta-6-checking-out-move-to-vice-city-walkthrough/'},
 {id:'halifax',chapter:3,mission:'Dubious Provenance',title:'Decisão de negociação',note:'Aceitar entregar a estátua permite obter um relógio especial e abre objetivos adicionais. Registre sua escolha, sem presumir o desfecho.',options:['Aceitei entregar','Recusei'],source:'https://www.powerpyx.com/gta-6-dubious-provenance-visit-the-antique-store-walkthrough/'},
 {id:'ending',chapter:5,mission:'Protective Custody',title:'Decisão de final',note:'Há uma escolha que altera a sequência final. Preserve um save separado antes de continuar. Consulte a fonte somente se desejar detalhes do desfecho.',options:['Save separado preparado','Ainda não preparado'],source:'https://www.powerpyx.com/gta-6-all-endings-guide/'}
];
export default function Decisions({s,set}:{s:Progress;set:SetProgress}){
 const c=context(s),[revealed,reveal]=useState<string[]>([]);
 const history=(s.intel.decisions&&typeof s.intel.decisions==='object'?s.intel.decisions:{}) as Record<string,string>;
 return <section className="panel"><h2>Central de decisões</h2><p>Escolhas e preparação documentadas; detalhes ficam recolhidos. O registro não altera automaticamente as missões.</p>{decisions.filter(d=>!s.spoil||(s.setup&&d.chapter<=c.chapter)).map(d=><article className="rule" key={d.id}><div className="spread"><b>{d.title} · Cap. {d.chapter}</b><span className="status">{history[d.id]?'Registrado':'Pendente'}</span></div><button onClick={()=>reveal(x=>x.includes(d.id)?x.filter(k=>k!==d.id):[...x,d.id])}>{revealed.includes(d.id)?'Ocultar detalhes':'Revelar detalhes (spoilers)'}</button>{revealed.includes(d.id)&&<><b>{d.mission}</b><p>{d.note}</p><label>Minha escolha<select value={history[d.id]||''} onChange={e=>set(p=>({...p,intel:{...p.intel,decisions:{...(p.intel.decisions as Record<string,string>||{}),[d.id]:e.target.value}}}))}><option value="">Não informada</option>{d.options.map(o=><option key={o}>{o}</option>)}</select></label><a href={d.source} target="_blank" rel="noopener noreferrer">Fonte ↗</a></>}</article>)}</section>
}
