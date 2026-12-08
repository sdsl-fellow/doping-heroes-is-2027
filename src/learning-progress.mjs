import {readingSourceIds} from './reading-sources.mjs';
import {bookSources} from './book-progress.mjs';
import {requiredStageExperiments} from './stage-experiments.mjs';
import {stageDefinitions} from './maps.mjs';

// Counterclockwise from the upper left. The north path is always the exit.
/** @type {Record<string,{x:number,y:number}>} */
export const learningPoints = {
  preview:{x:400,y:300}, reading:{x:320,y:650}, experiment:{x:768,y:870},
  translation:{x:1216,y:650}, review:{x:1136,y:300}, board:{x:768,y:520}
};
export const learningDirections = ['preview','reading','experiment','translation','review'];
export function activityRows(save, stage, counts={}) {
  const sources=readingSourceIds(stage), read=new Set(bookSources(save));
  const needs=requiredStageExperiments[stage]??[];
  const translation=counts.translation?.[stage+1];
  const review=counts.review?.[stage+1];
  const reviewDone=(save?.stage_quiz_completed??[]).includes(stage)||(save?.completed??[]).includes(stageDefinitions[stage]?.questId);
  const row=(id,label,done,total,available=true,required=false)=>({id,label,done,total,available,required,complete:available&&total>0&&done>=total});
  return [
    row('preview','예습 퀴즈',(save?.preview_completed??[]).includes(stage)?3:0,3),
    row('reading','낡은 책 읽기',sources.filter(id=>read.has(id)).length,sources.length),
    row('experiment','실험 과제',needs.filter(id=>(save?.puzzle_completed??[]).includes(id)).length,needs.length,needs.length>0,needs.length>0),
    row('translation','번역 퀴즈',translation?.done??0,translation?.total??null,stage!==7),
    row('review','복습 퀴즈',reviewDone?(review?.total??1):(review?.done??0),review?.total??(reviewDone?1:null),true,true)
  ];
}
export function progressSummary(rows){
  const active=rows.filter(r=>r.available);
  return {done:active.filter(r=>r.complete).length,total:active.length,cleared:rows.filter(r=>r.required).every(r=>r.complete)};
}
