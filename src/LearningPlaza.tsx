import {useState} from 'react';
import {previewBank} from './preview-bank.mjs';
import {activityRows,progressSummary} from './learning-progress.mjs';
import type {Save} from './save';
import type {ActivityCounts} from './cloud';

export function LearningPlaza({save,stage,counts,onOpen}:{save:Save;stage:number;counts:ActivityCounts;onOpen:(id:string)=>void}){
 const rows=activityRows(save,stage,counts),summary=progressSummary(rows);
 return <section className="learning-plaza"><div className="learning-summary"><span>학습 활동</span><strong>{summary.done}<small> / {summary.total} 완료</small></strong><progress value={summary.done} max={summary.total}/></div>
  <p className="muted">원하는 곳부터 자유롭게 학습하세요. 완료한 영역에는 등불이 켜집니다.</p>
  <ol className="learning-rows">{rows.map((row,i)=><li key={row.id}><button disabled={!row.available} onClick={()=>onOpen(row.id)}><span className={row.complete?'completion-check complete':'completion-check'}>{row.complete?'✓':String(i+1).padStart(2,'0')}</span><span>{row.label}{row.required&&<small>클리어 조건</small>}</span><b>{!row.available?'없음':row.complete?'완료':row.total===null?'확인 중':row.done>0?'진행 중':'시작 전'}</b><small>{row.available&&row.total!==null?`${row.done}/${row.total}`:''}</small></button></li>)}</ol>
  <div className="clear-requirement">클리어 조건: {rows.filter(r=>r.required).map(r=>r.label).join(' + ')}<strong>{summary.cleared?'✓ 달성':'아직 미달성'}</strong></div>
 </section>;
}
export function PreviewQuiz({stage,completed,onComplete}:{stage:number;completed:boolean;onComplete:()=>void}){
 const questions=previewBank[stage], [index,setIndex]=useState(0),[choice,setChoice]=useState<number|null>(null),[solved,setSolved]=useState<number[]>([]),[feedback,setFeedback]=useState('');
 const question=questions[index],done=solved.includes(index);
 const check=()=>{if(choice===question.answer){const next=[...new Set([...solved,index])];setSolved(next);setFeedback(question.explanation);if(next.length===questions.length&&!completed)onComplete();}else setFeedback('다시 생각해 보세요. '+question.explanation);};
 return <section className="preview-quiz"><p>본격적으로 읽기 전에 핵심 개념 3개를 확인해 보세요. 예습은 선택 활동이며 코인·도핑 보상은 없습니다.</p>{completed&&<p className="success">✓ 예습 완료 기록이 있습니다.</p>}<div className="choices stage-quiz-tabs-single-row">{questions.map((_,i)=><button key={i} aria-pressed={index===i} onClick={()=>{setIndex(i);setChoice(null);setFeedback('');}}>{solved.includes(i)?'✓ ':''}문제 {i+1}</button>)}</div><h3>생각 열기 · {index+1}/3</h3><p className="question">{question.question}</p><div className="answers">{question.options.map((option:string,i:number)=><button disabled={done} key={option} aria-pressed={choice===i} onClick={()=>setChoice(i)}><b>{i+1}</b>{option}</button>)}</div><button className="primary" disabled={choice===null||done} onClick={check}>{done?'✓ 정답입니다':'정답 확인'}</button>{feedback&&<p role="status">{feedback}</p>}{done&&index<2&&<button onClick={()=>{setIndex(index+1);setChoice(null);setFeedback('');}}>다음 문제</button>}{solved.length===3&&<p className="success">✓ 예습을 마쳤습니다. 예습 영역의 등불이 켜집니다.</p>}</section>;
}
