// Explicitly local playground. It never authenticates students or sends requests to production.
import {APP_ID} from './config';
import {defaultCharacter} from './character';
import {previewBank} from './preview-bank.mjs';
import {quests} from './quests';
import {weeklyQuests} from './adventure';
import {stageDefinitions,stageIndex} from './maps.mjs';
import {newMini,playMini,publicMini,koreaDay,dailyEvents,CHEST_REWARD} from './daily-games.mjs';
import {fromStoredSave,toStoredSave} from './completion-save.mjs';
import {conductivity} from './progression.mjs';
import type {Save} from './save';

const DB_KEY=APP_ID+':demo:database:v1';
const translations=[
 {english:'A semiconductor has an energy gap.',options:['반도체에는 에너지 갭이 있다.','반도체에는 원자가 없다.','반도체는 항상 절연체이다.'],answer:0},
 {english:'Electrons carry negative charge.',options:['전자는 양전하를 운반한다.','전자는 음전하를 운반한다.','전자에는 전하가 없다.'],answer:1},
 {english:'A transistor can act as a switch.',options:['트랜지스터는 빛만 저장한다.','트랜지스터는 항상 저항이 0이다.','트랜지스터는 스위치로 동작할 수 있다.'],answer:2}
];
function readDB():any {try{return JSON.parse(localStorage.getItem(DB_KEY)||'null')||{students:{},stages:Array(12).fill(true)};}catch{return {students:{},stages:Array(12).fill(true)};}}
function persist(db:any){localStorage.setItem(DB_KEY,JSON.stringify(db));}
function clone<T>(value:T):T{return JSON.parse(JSON.stringify(value));}
export function beginDemo(admin=false){
 const db=readDB(),id=admin?'099746':'DEMO-2027';
 if(!db.students[id])db.students[id]={revision:1,updatedAt:new Date().toISOString(),save:{version:3,item_schema:3,stage_layout:3,studentId:id,name:admin?'공수교대':'모험가',character:defaultCharacter,completed:[],readBooks:[],readBookSources:[],puzzle_completed:[],stage_quiz_completed:[],preview_completed:[],doping:1e13,type:'n',coins:0,purchased:[],quantities:{},purchaseCounts:{},area:'village'}};
 persist(db);return response(db,id,true);
}
function response(db:any,id:string,token=false):any {const s=db.students[id];return {ok:true,apiVersion:26,application:APP_ID,item_schema:3,stage_layout:3,translationStages:[1,2,3,4,5,6,7,9,10,11,12],stages:db.stages,serverTime:new Date().toISOString(),...(s?{student:{studentId:id,name:s.save.name,save:clone(s.save),revision:s.revision}}:{}),...(token?{token:'demo:'+id}:{})};}
function counts(s:any){return {translation:Object.fromEntries(stageDefinitions.filter(stage=>stage.index!==7).map(stage=>[stage.index+1,{done:(s.translation||{})[stage.index+1]?.length??0,total:3}])),review:Object.fromEntries(stageDefinitions.map(stage=>[stage.index+1,{done:s.review?.[stage.index+1]?.length??0,total:3}]))};}
function fail(code:string,message:string){return {ok:false,error:{code,message}};}
export async function demoRequest(body?:Record<string,any>):Promise<any>{
 const run=()=>{const db=readDB();if(!body)return response(db,'');
 const id=String(body.token??'').replace(/^demo:/,''),s=db.students[id];
 if(!s)return fail('UNAUTHORIZED','체험 모드에서 다시 시작해 주세요.');
 const act=body.action;
 const commit=()=>{s.revision++;s.updatedAt=new Date().toISOString();persist(db);return response(db,id);};
 const daily=()=>{const now=Date.now(),day=koreaDay(now);return {day,serverTime:now,game:s.daily?.day===day?publicMini(s.daily):null,events:dailyEvents(now).filter(e=>e.start<=now&&now<e.end).map(e=>({...e,claimed:(s.claimed||[]).includes(e.id)}))};};
 if(act==='load')return response(db,id);
 if(act==='save'){
  if(body.baseRevision!==s.revision)return {...response(db,id),...fail('REVISION_CONFLICT','더 최근의 체험 기록을 불러왔습니다.')};
  s.save=clone(fromStoredSave(body.save));return commit();
 }
 if(act==='setStage'){if(id!=='099746')return fail('FORBIDDEN','관리자만 변경할 수 있습니다.');db.stages[body.index]=body.released===true;persist(db);return response(db,id);}
 if(act==='activityProgress')return {...response(db,id),activity:counts(s)};
 if(act==='dailyState')return {...response(db,id),daily:daily()};
 if(['dailyStart','dailyMove','chestClaim'].includes(act)){
  if(body.baseRevision!==s.revision)return {...response(db,id),...fail('REVISION_CONFLICT','저장 기록을 갱신한 뒤 다시 시도해 주세요.')};
  if(act==='dailyStart'){
   if(s.daily?.day!==koreaDay())s.daily=newMini(body.kind,Date.now(),Math.random,crypto.randomUUID());
  }else if(act==='dailyMove'){
   if(!s.daily||s.daily.day!==koreaDay()||s.daily.id!==body.matchId)return fail('MATCH_EXPIRED','오늘 경기 상태를 다시 확인해 주세요.');
   if(s.daily.turn===body.turn&&s.daily.status==='playing'){s.daily=playMini(s.daily,body.move);if(s.daily.status==='won')s.save.coins+=s.daily.reward;}
  }else{
   const e=dailyEvents().find(e=>e.id===body.eventId&&e.start<=Date.now()&&Date.now()<e.end);
   if(!e||s.save.area!=='adventure')return fail('EVENT_UNAVAILABLE','현재 모험 대륙에서 획득할 수 있는 상자가 아닙니다.');
   s.claimed=(s.claimed||[]).filter((v:string)=>v.startsWith(koreaDay()));
   if(!s.claimed.includes(e.id)){s.claimed.push(e.id);s.save.coins+=CHEST_REWARD;}
  }
  return {...commit(),daily:daily()};
 }
 if(act==='adminRoster'){
  if(id!=='099746')return fail('FORBIDDEN','관리자 계정으로만 확인할 수 있습니다.');
  const entries=Object.entries(db.students).filter(([key])=>key!=='099746').map(([key,value]:[string,any])=>({studentId:key,name:value.save.name,save:value.save,lastSeen:value.updatedAt,updatedAt:value.updatedAt,registered:true,activity:counts(value)}));
  const filtered=entries.filter(e=>(e.name+' '+e.studentId).includes(String(body.search||''))).filter(e=>!['complete','incomplete'].includes(body.status)||e.save.completed.includes(stageDefinitions[Number(body.stage)||0].questId)===(body.status==='complete')).sort((a,b)=>b.lastSeen.localeCompare(a.lastSeen));
  return {ok:true,roster:{entries:filtered.slice(Number(body.offset)||0,(Number(body.offset)||0)+20),total:filtered.length,updatedAt:new Date().toISOString(),demo:true}};
 }
 if(act==='rank'){
  const entries=Object.entries(db.students).filter(([key])=>key!=='099746').map(([key,v]:[string,any])=>({rank:1,name:v.save.name,level:conductivity(v.save.doping,v.save.type),doping:v.save.doping,type:v.save.type,character:v.save.character,isMe:key===id})).sort((a,b)=>b.level-a.level);
  return {ok:true,rank:{metric:'level',entries,myRank:entries.find(e=>e.isMe)||null,excluded:id==='099746',total:entries.length,updatedAt:new Date().toISOString()}};
 }
 if(act==='learningStart'){
  const stage=Number(body.stage);s.sessions=s.sessions||{};
  if(body.kind==='experiment')return fail('DEMO_EXPERIMENT','로컬 공정 퍼즐을 이용해 주세요.');
  const tutorialBatch=stage===0&&body.kind==='tutorial';
  const bank=stage===0?(tutorialBatch?quests:[quests[Number(body.questId)]]):previewBank[stage-1];
  if(!bank||bank.some((q:any)=>!q))return fail('CONTENT_STAGE','문제 정보를 다시 확인해 주세요.');
  const rows=bank.map((q:any,i:number)=>{const questId=tutorialBatch?i:body.questId,sid=crypto.randomUUID(),qid=`demo-${stage}-${stage===0?questId:i}`;s.sessions[sid]={stage,index:i,questId,questionId:qid,answer:q.answer};return {questId,sessionId:sid,questionId:qid,title:stage===0?q.title:`체험 복습 ${i+1}`,question:q.question,options:q.options.map((text:string,j:number)=>({id:String(j),text})),dose:stage===0?[2e13,3e13,4e13][Number(questId)]:0,coins:stage===0?20:0};});
  // Bound demo session growth; unlike production this is a practice bank, not the class sheet.
  s.sessions=Object.fromEntries(Object.entries(s.sessions).slice(-60));persist(db);
  return {ok:true,content:stage===0&&!tutorialBatch?rows[0]:{questions:rows,total:rows.length}};
 }
 if(act==='learningAnswer'){
  const session=s.sessions?.[body.sessionId];if(!session)return fail('SESSION_EXPIRED','문제를 다시 불러와 주세요.');
  const correct=String(session.answer)===String(body.optionId),stage=session.stage,q=stage===0?quests[session.questId]:previewBank[stage-1][session.index];
  s.review=s.review||{};if(correct&&stage>0)s.review[stage]=[...new Set([...(s.review[stage]||[]),session.questionId])];persist(db);
  const quest=weeklyQuests.find(q=>q.id===stageDefinitions[stage-1]?.questId);
  return {ok:true,content:{correct,explanation:q.explanation,stageComplete:stage>0&&s.review[stage]?.length===3,coins:stage===0?20:quest?.coins,dose:stage===0?[2e13,3e13,4e13][session.questId]:quest?.dose}};
 }
 if(act==='translationStart'||act==='translationAnswer'){
  const stage=stageIndex(s.save.area)+1;if(stage<1||stage===8)return fail('NOT_AVAILABLE','이곳에는 번역 퀴즈가 없습니다.');
  s.translation=s.translation||{};const done=s.translation[stage]||[];
  if(act==='translationStart'){const index=[0,1,2].find(i=>!done.includes(i))??0;s.translationActive={stage,index};persist(db);}
  const a=s.translationActive;if(!a||a.stage!==stage)return fail('SESSION_EXPIRED','문제를 다시 불러와 주세요.');
  const q=translations[a.index],token=`demo-translation-${stage}-${a.index}`;
  const quiz:any={question:{id:token,kind:'sentence',english:q.english,options:q.options.map((text,i)=>({id:String(i),text}))},questionToken:token,review:done.includes(a.index)};
  if(act==='translationAnswer'){
   if(body.questionToken!==token)return fail('SESSION_EXPIRED','문제를 다시 불러와 주세요.');
   const correct=String(q.answer)===String(body.optionId),repeat=done.includes(a.index);
   if(correct)s.translation[stage]=[...new Set([...done,a.index])];persist(db);
   quiz.result={correct,selected:body.optionId,correctOption:String(q.answer),correctText:q.options[q.answer],explanation:'2027 화면 확인용 체험 문장입니다. 실제 강의 번역 문제는 새 학습 콘텐츠 시트를 연결하면 제공됩니다.',sourceId:'DEMO',sourceTitle:'체험 문장',sourcePage:0,dose:0,coins:0,repeat};
  }
  return {...response(db,id),quiz};
 }
 return fail('DEMO_ONLY','이 기능은 새 학습 서버를 연결하면 사용할 수 있습니다.');
 };
 if(navigator.locks)return navigator.locks.request(DB_KEY,run);
 return run();
}
