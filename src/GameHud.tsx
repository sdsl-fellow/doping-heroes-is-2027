import type {ReactNode} from 'react';
import {Avatar} from './Avatar';
import type {Character} from './character';
import './reference-ui.css';

export function GameIcon({kind}:{kind:string}){
 const paths:Record<string,ReactNode>={
  character:<><path d="M8 27V15C8 5 24 5 24 15v12l-6-3V13h-4v11Z"/><path d="M8 17h6m4 0h6M16 5v5"/></>,
  inventory:<><path d="m11 5 10 0-2 7c11 10 8 17-3 17S2 22 13 12Z"/><path d="M11 12h10M16 17v7m-3-3h6"/></>,
  quests:<><path d="M8 5h18v4H12v15c0 5-8 5-8 0h16v3H9M25 5v16H12"/><path d="M15 12h7m-7 5h6"/></>,
  map:<><path d="m3 7 8-3 10 4 8-3v22l-8 3-10-4-8 3Z"/><path d="M11 4v22M21 8v22"/></>,
  rank:<><path d="m4 10 7 6 5-11 5 11 7-6-3 16H7Z"/><path d="M7 29h18"/><circle cx="4" cy="8" r="2"/><circle cx="16" cy="4" r="2"/><circle cx="28" cy="8" r="2"/></>,
  guide:<><circle cx="16" cy="16" r="13"/><path d="M12 11c0-5 9-5 9 0 0 4-5 4-5 8"/><circle cx="16" cy="24" r="1"/></>,
  students:<><circle cx="12" cy="10" r="4"/><circle cx="24" cy="12" r="3"/><path d="M4 28v-7c0-7 16-7 16 0v7Zm18-9c7 0 8 3 8 9h-7"/></>,
  coin:<><circle cx="16" cy="16" r="12"/><circle cx="16" cy="16" r="8"/><path d="M16 10v12"/></>,
  key:<><circle cx="11" cy="10" r="6"/><path d="m15 15 12 12m-4-4-3 3m-1-7-3 3"/></>,
  location:<><path d="M25 12c0 7-9 16-9 16S7 19 7 12a9 9 0 1 1 18 0Z"/><circle cx="16" cy="12" r="3"/></>,
  talk:<><path d="M3 14C3 1 29 1 29 14c0 8-9 11-14 10l-6 5 1-7C5 21 3 18 3 14Z"/><circle cx="10" cy="14" r="1"/><circle cx="16" cy="14" r="1"/><circle cx="22" cy="14" r="1"/></>
 };
 return <svg className={'game-icon game-icon-'+kind} viewBox="0 0 32 32" aria-hidden="true" fill="currentColor" stroke="#785730" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round">{paths[kind]??paths.guide}</svg>;
}
type Props={character:Character;name:string;level:string;coins:number;hasKey:boolean;area:string;location:string;progress:number;doping:string;taskLabel:string;taskProgress:string;demo:boolean;admin:boolean;disabled:boolean;map:ReactNode;message:string;alert:boolean;onMap:()=>void;onTask:()=>void;onMenu:(id:string)=>void;onTalk:()=>void;onDirection:(x:number,y:number)=>void};
export function GameHud(p:Props){
 const menus=[['character','캐릭터'],['inventory','인벤토리'],['quests','퀘스트'],['map','전체 지도'],['rank','Rank'],['guide','도움말'],...(p.admin?[['students','수강생 현황']]:[])];
 return <div className={'reference-hud'+(p.admin?' instructor':'')+(p.area==='adventure'?' continent':'')}>
  <section className="reference-status gold-panel" aria-label="캐릭터 상태">
   <button className="reference-portrait" onClick={()=>p.onMenu('character')} aria-label="캐릭터 꾸미기"><Avatar character={p.character} size={66}/></button>
   <strong className="reference-name">{p.name}</strong><span className="reference-level">{p.level}</span>
   <span className="reference-coins"><GameIcon kind="coin"/>{p.coins.toLocaleString()}</span>
   <label className="reference-experience" title={p.doping+' cm⁻³'}>도핑 경험치 <progress aria-label={'도핑 경험치 '+p.doping+' cm⁻³'} max={1} value={p.progress}/></label>
   <span className={'reference-key'+(!p.hasKey?' empty':'')}><GameIcon kind="key"/>{p.hasKey?'열쇠 보유':'열쇠 없음'}</span>
  </section>
  <button className="reference-location gold-pill" onClick={p.onMap}><GameIcon kind="location"/><span className="location-name">{p.location}</span>{p.demo&&<small>체험</small>}</button>
  <aside className="reference-map-column">
   <button className="reference-minimap gold-panel" aria-label="전체 지도 열기" onClick={p.onMap}><span>{p.location}</span>{p.map}</button>
   <button className="reference-task gold-pill" onClick={p.onTask}><span className="task-check">{p.taskProgress.split('/')[0]===p.taskProgress.split('/')[1]?'✓':'◇'}</span><span>{p.taskLabel}</span><b>{p.taskProgress}</b><span className="task-chevron">⌄</span></button>
  </aside>
  <div className="reference-direction" aria-label="터치 방향키">{[{x:0,y:-1,k:'up',rotate:0},{x:-1,y:0,k:'left',rotate:270},{x:0,y:1,k:'down',rotate:180},{x:1,y:0,k:'right',rotate:90}].map(v=><button key={v.k} className={v.k} aria-label={v.k+' 이동'} disabled={p.disabled} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);p.onDirection(v.x,v.y);}} onPointerUp={()=>p.onDirection(0,0)} onPointerCancel={()=>p.onDirection(0,0)} onLostPointerCapture={()=>p.onDirection(0,0)}><svg viewBox="0 0 24 24" style={{transform:`rotate(${v.rotate}deg)`}} aria-hidden="true"><path d="M12 4 22 20H2Z"/></svg></button>)}</div>
  {p.message&&<div className={'reference-message gold-pill'+(p.alert?' alert':'')} role={p.alert?'status':undefined}>{p.message}</div>}
  <button className="reference-talk gold-pill" onClick={p.onTalk} disabled={p.disabled}><GameIcon kind="talk"/>대화</button>
  <nav className="reference-menu gold-panel" aria-label="게임 메뉴">{menus.map(([id,label])=><button key={id} onClick={()=>p.onMenu(id)}><GameIcon kind={id}/><span>{label}</span></button>)}</nav>
 </div>;
}
