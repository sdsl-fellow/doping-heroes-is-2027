// Included in the generated standalone Code_2027.gs. Do not deploy this file separately.
function setupDopingHeroes2027(){
 const props=PropertiesService.getScriptProperties(),sheet=SpreadsheetApp.getActiveSpreadsheet();
 if(!sheet)throw new Error('새 비공개 운영 시트에서 실행하세요.');
 const students=sheet.getSheetByName(STUDENTS_SHEET);
 if(props.getProperty('APPLICATION_ID')!==APPLICATION_ID&&students&&students.getLastRow()>1)throw new Error('기존 학생 기록이 있는 시트입니다. 2027 게임은 새 빈 운영 시트에 설치하세요.');
 requireRootConfiguration_();
 setupDopingHeroes();
 ensureSheet_(sheet,'Activity2027',['studentId','lastSeen']);
 props.setProperty('APPLICATION_ID',APPLICATION_ID);
 return '2027 전용 운영 시트 준비 완료. 학습 콘텐츠 시트는 별도로 연결하세요.';
}
function assert2027_(){
 if(PropertiesService.getScriptProperties().getProperty('APPLICATION_ID')!==APPLICATION_ID)throw apiError_('NOT_CONFIGURED','새 운영 시트에서 setupDopingHeroes2027을 먼저 실행하세요.');
}
function touchSeen2027_(studentId){
 // A separate ID-keyed table avoids changing the original Students / PIN schema.
 const lock=LockService.getScriptLock();lock.waitLock(10000);
 try{
  const sheet=requiredSheet_('Activity2027'),row=findStudentRow_(sheet,studentId);
  if(row)sheet.getRange(row,2).setValue(koreaTimestamp_());
  else{const at=sheet.getLastRow()+1;sheet.getRange(at,1).setNumberFormat('@').setValue(studentId);sheet.getRange(at,2).setValue(koreaTimestamp_());}
 }finally{lock.releaseLock();}
}
function dailyView2027_(save){
 const now=Date.now(),day=koreaDay(now),secret=PropertiesService.getScriptProperties().getProperty('AUTH_SECRET');
 return {day,serverTime:now,game:save._daily?.day===day?publicMini(save._daily):null,events:dailyEvents(now,secret).filter(e=>e.start<=now&&now<e.end).map(e=>({...e,claimed:(save._chest_claims||[]).includes(e.id)}))};
}
function dailyAction2027_(request){
 const auth=verifyToken_(request.token),lock=LockService.getScriptLock();lock.waitLock(10000);
 try{
  const sheet=studentsSheet_(),row=findStudentRow_(sheet,auth.studentId);if(!row)throw apiError_('ACCOUNT_NOT_FOUND','계정을 찾지 못했습니다.');
  const v=sheet.getRange(row,1,1,STUDENT_HEADERS.length).getValues()[0],at=h=>STUDENT_HEADERS.indexOf(h);
  const save=parseStoredSave_(v[at('saveJson')],auth.studentId,String(v[1]));let revision=Number(v[at('revision')])||1;
  const reply=()=>({...studentResponse_(auth.studentId,save.name,save,revision,null,false),daily:dailyView2027_(save)});
  if(request.action==='dailyState')return reply();
  const now=Date.now(),day=koreaDay(now),previous=save._daily;
  // Replays after a lost response are read-only, even if their revision is old.
  if(request.action==='dailyStart'&&previous?.day===day)return reply();
  if(request.action==='dailyMove'&&previous?.day===day&&previous.id===request.matchId&&Number.isInteger(request.turn)&&request.turn<previous.turn)return reply();
  if(request.action==='chestClaim'&&(save._chest_claims||[]).includes(String(request.eventId)))return reply();
  if(Number(request.baseRevision)!==revision)return {...reply(),ok:false,error:{code:'REVISION_CONFLICT',message:'저장 기록이 바뀌었습니다. 최신 기록을 반영한 뒤 다시 시도해 주세요.'}};
  if(request.action==='dailyStart'){
   if(!miniKinds.includes(request.kind))throw apiError_('INVALID_GAME','미니게임 종류를 확인하세요.');
   save._daily=newMini(request.kind,now,Math.random,Utilities.getUuid());
  }else if(request.action==='dailyMove'){
   if(!previous||previous.day!==day||previous.id!==request.matchId)throw apiError_('MATCH_EXPIRED','오늘의 경기를 다시 확인해 주세요.');
   if(previous.status!=='playing')return reply();
   if(!Number.isInteger(request.turn)||request.turn!==previous.turn)throw apiError_('INVALID_TURN','현재 차례를 다시 확인해 주세요.');
   const next=playMini(previous,String(request.move),Math.random);save._daily=next;
   if(next.status==='won')save.coins=Math.min(1000000000,save.coins+next.reward);
  }else if(request.action==='chestClaim'){
   if(save.area!=='adventure')throw apiError_('EVENT_UNAVAILABLE','모험 대륙에서 상자를 찾아주세요.');
   const secret=PropertiesService.getScriptProperties().getProperty('AUTH_SECRET'),event=dailyEvents(now,secret).find(e=>e.id===request.eventId&&e.start<=now&&now<e.end);
   if(!event)throw apiError_('EVENT_UNAVAILABLE','지금 획득할 수 있는 상자가 아닙니다.');
   save._chest_claims=(save._chest_claims||[]).filter(id=>id.startsWith(day));
   if(save._chest_claims.length>=2)throw apiError_('DAILY_LIMIT','오늘 보급 보상을 모두 받았습니다.');
   save._chest_claims.push(event.id);save.coins=Math.min(1000000000,save.coins+CHEST_REWARD);
  }else throw apiError_('UNKNOWN_ACTION','지원하지 않는 일일 활동입니다.');
  revision++;
  writeStudentProgress_(sheet,row,auth.studentId,save.name,save,revision,koreaTimestamp_(),v[at('createdAt')],v[at('pinSalt')],v[at('pinHash')]);
  return reply();
 }finally{lock.releaseLock();}
}
function normalizeQuizSolved2027_(input){
 const result={};for(let stage=1;stage<=12;stage++)result[stage]=stringList_(input?.[stage],100,80);return result;
}
function persistQuizAnswer2027_(auth,stage,id){
 const lock=LockService.getScriptLock();lock.waitLock(10000);
 try{
  const sheet=studentsSheet_(),row=findStudentRow_(sheet,auth.studentId);if(!row)throw apiError_('ACCOUNT_NOT_FOUND','계정이 없습니다.');
  const v=sheet.getRange(row,1,1,STUDENT_HEADERS.length).getValues()[0],at=h=>STUDENT_HEADERS.indexOf(h),save=parseStoredSave_(v[at('saveJson')],auth.studentId,String(v[1]));
  const solved=save._quiz_solved[stage]||[];let revision=Number(v[at('revision')])||1;
  if(!solved.includes(id)){
   save._quiz_solved[stage]=[...solved,id].slice(-100);revision++;
   writeStudentProgress_(sheet,row,auth.studentId,save.name,save,revision,koreaTimestamp_(),v[at('createdAt')],v[at('pinSalt')],v[at('pinHash')]);
  }
  return studentResponse_(auth.studentId,save.name,save,revision,null,false);
 }finally{lock.releaseLock();}
}
function activityBanks2027_(stages){
 const banks={translation:{},review:{}};
 for(const stage of stages){
  try{banks.review[stage]=learningQuizBank_(stage).map(q=>q.questionId);}catch(e){if(!['CONTENT_EMPTY','NOT_CONFIGURED','CONTENT_SHEET','CONTENT_SETUP'].includes(e.code))throw e;banks.review[stage]=[];}
  if(TRANSLATION_STAGES.includes(stage)){try{banks.translation[stage]=translationBank_(stage).map(q=>q.questionId);}catch(e){if(!['TRANSLATION_EMPTY','NOT_CONFIGURED','CONTENT_SHEET','CONTENT_SETUP'].includes(e.code))throw e;banks.translation[stage]=[];}}
 }
 return banks;
}
function activityCounts2027_(save,banks){
 const result={translation:{},review:{}};
 for(const key of ['translation','review'])for(const stage of Object.keys(banks[key])){
  const bank=banks[key][stage],ids=key==='translation'?(save?.translation_solved||[]):(save?._quiz_solved?.[stage]||[]);
  const completed=key==='review'&&((save?.stage_quiz_completed||[]).includes(Number(stage)-1)||(save?.completed||[]).includes(stageQuestIds[Number(stage)-1]));
  result[key][stage]={done:completed?bank.length:bank.filter(id=>ids.includes(id)).length,total:bank.length};
 }
 return result;
}
function activityProgress2027_(request){
 const auth=verifyToken_(request.token),sheet=studentsSheet_(),row=findStudentRow_(sheet,auth.studentId);
 if(!row)throw apiError_('ACCOUNT_NOT_FOUND','계정이 없습니다.');
 const v=sheet.getRange(row,1,1,STUDENT_HEADERS.length).getValues()[0],save=parseStoredSave_(v[6],auth.studentId,String(v[1]));
 const stage=Number(save.area.replace('stage-','')),stages=Number.isInteger(stage)&&stage>=1&&stage<=12?[stage]:[];
 return {ok:true,activity:activityCounts2027_(save,activityBanks2027_(stages))};
}
function adminRoster2027_(request){
 const auth=verifyToken_(request.token);if(auth.role!=='root'||auth.studentId!==ROOT_STUDENT_ID)throw apiError_('FORBIDDEN','관리자만 수강생 기록을 조회할 수 있습니다.');
 const stage=Math.max(0,Math.min(11,Number(request.stage)||0)),search=String(request.search||'').trim().toLowerCase().slice(0,80);
 const offset=Math.max(0,Math.floor(Number(request.offset)||0)),limit=Math.min(20,Math.max(1,Math.floor(Number(request.limit)||20)));
 const table=studentsSheet_(),roster=rosterSheet_(),activity=requiredSheet_('Activity2027');
 const stored=table.getLastRow()>1?table.getRange(2,1,table.getLastRow()-1,STUDENT_HEADERS.length).getValues():[];
 const known=new Map(stored.map(v=>[canonicalStudentId_(v[0]),v]));
 const visits=activity.getLastRow()>1?activity.getRange(2,1,activity.getLastRow()-1,2).getValues():[];
 const lastSeen=new Map(visits.map(v=>[canonicalStudentId_(v[0]),seoulCellTime_(v[1])]));
 const rows=roster.getLastRow()>1?roster.getRange(2,1,roster.getLastRow()-1,2).getValues():[];
 const banks=activityBanks2027_([stage+1]);
 const unique=new Map();for(const row of rows){const id=canonicalStudentId_(row[0]);if(id&&id!==ROOT_STUDENT_ID&&!unique.has(id))unique.set(id,String(row[1]||''));}
 let entries=[...unique].map(([studentId,name])=>{
  const row=known.get(studentId),save=row?parseStoredSave_(row[6],studentId,name):null;
  return {studentId,name,save:save?translationPublicSave_(save):null,registered:!!row,lastSeen:lastSeen.get(studentId)||null,updatedAt:row?seoulCellTime_(row[8]):null,activity:activityCounts2027_(save,banks)};
 }).filter(entry=>(entry.studentId+' '+entry.name).toLowerCase().includes(search));
 if(request.status==='complete'||request.status==='incomplete')entries=entries.filter(e=>Boolean(e.save&&completionIds(e.save).includes(stageQuestIds[stage]))===(request.status==='complete'));
 entries.sort((a,b)=>String(b.lastSeen||'').localeCompare(String(a.lastSeen||''))||a.studentId.localeCompare(b.studentId));
 return {ok:true,roster:{entries:entries.slice(offset,offset+limit),total:entries.length,updatedAt:koreaTimestamp_()}};
}
