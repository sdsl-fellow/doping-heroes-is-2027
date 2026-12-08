import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {koreaDay,dailyEvents,newMini,playMini,publicMini,triviaBank} from '../src/daily-games.mjs';
import {walkable} from '../src/navigation.mjs';

const source=fs.readFileSync('google-apps-script/Code_2027.gs','utf8');
function fixture(){
 let now=Date.parse('2026-12-08T03:00:00Z'),reads=0;
 const props=new Map([['ROOT_STUDENT_ID','099746'],['ROOT_NAME','관리자'],['APPLICATION_ID','doping-heroes-is-2027'],['AUTH_SECRET','test-only-secret']]);
 const sheets=new Map();
 function sheet(name,data){const value={data,getLastRow:()=>data.length,getRange(r,c,n=1,m=1){reads++;const range={getValues:()=>Array.from({length:n},(_,i)=>Array.from({length:m},(_,j)=>data[r-1+i]?.[c-1+j]??'')),getDisplayValues:()=>range.getValues().map(row=>row.map(String)),setNumberFormat:()=>range,setValue:v=>range.setValues([[v]]),setValues:rows=>{rows.forEach((row,i)=>{data[r-1+i]??=[];row.forEach((v,j)=>data[r-1+i][c-1+j]=v)});return range;}};return range;}};sheets.set(name,value);return value;}
 const c=vm.createContext({Date:class extends Date{static now(){return now;}},Math:Object.create(Math),console,PropertiesService:{getScriptProperties:()=>({getProperty:key=>props.get(key)||null})},LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})},SpreadsheetApp:{flush(){}},Utilities:{getUuid:()=>`match-${now}`,formatDate:date=>new Date(date).toISOString()}});
 vm.runInContext(source,c);
 const save=c.normalizeSave_({coins:70,area:'adventure'},'20270001','학생');
 const headers=['studentId','name','doping','type','coins','items','saveJson','revision','updatedAt','createdAt','pinSalt','pinHash'];
 const students=sheet('Students',[headers,['20270001','학생',1e13,'n',70,'',JSON.stringify(save),1,'2026-12-08 12:00:00','created','PRIVATE-SALT','PRIVATE-HASH']]);
 sheet('Roster',[['studentId','name'],['20270002','미접속'],['20270001','학생'],['099746','관리자']]);
 sheet('Activity2027',[['studentId','lastSeen'],['20270001','2026-12-08 12:00:00']]);
 let auth={studentId:'20270001',role:'student'};
 c.verifyToken_=()=>auth;c.studentsSheet_=()=>students;c.rosterSheet_=()=>sheets.get('Roster');c.requiredSheet_=name=>sheets.get(name);
 c.koreaTimestamp_=()=>new Date(now).toISOString();c.readStages_=()=>Array(12).fill(true);c.audit_=()=>{};
 c.learningQuizBank_=()=>[{questionId:'review-one'}];c.translationBank_=()=>[{questionId:'translation-one'}];
 return {c,students,props,get reads(){return reads;},setNow:v=>now=v,setAuth:v=>auth=v,save:()=>c.parseStoredSave_(students.data[1][6],'20270001','학생'),revision:()=>students.data[1][7],call(args){return c.dailyAction2027_({token:'test-token',baseRevision:students.data[1][7],...args});}};
}

test('Korean day rollover and randomized supply windows remain bounded and walkable',()=>{
 assert.equal(koreaDay(Date.parse('2026-12-08T14:59:59Z')),'2026-12-08');
 assert.equal(koreaDay(Date.parse('2026-12-08T15:00:00Z')),'2026-12-09');
 for(let d=0;d<366;d++){
  const now=Date.parse('2027-01-01T03:00:00Z')+d*86400000,events=dailyEvents(now,'test-only-secret');
  assert.ok(events.length>=1&&events.length<=2);
  for(const event of events){assert.equal(event.end-event.start,7200000);assert.ok(walkable(event.x,event.y,'adventure'));assert.equal(koreaDay(event.end-1),koreaDay(now));}
  if(events.length===2)assert.ok(events[0].end<=events[1].start);
 }
});

test('minigames terminate and trivia payload never exposes answers or future questions',()=>{
 const trivia=newMini('trivia',Date.now(),()=>.25,'test');
 const exposed=publicMini(trivia);assert.equal(exposed.trivia,undefined);assert.deepEqual(Object.keys(exposed.question).sort(),['options','text']);
 for(const kind of ['rps','duel']){let g=newMini(kind,Date.now(),()=>0);for(let turn=0;turn<15;turn++)g=playMini(g,kind==='rps'?'rock':'defend',()=>0);assert.notEqual(g.status,'playing');assert.equal(playMini(g,'invalid').turn,g.turn);}
});

test('one total minigame per day, duplicate requests and stale answers cannot pay twice',()=>{
 const f=fixture();f.call({action:'dailyStart',kind:'trivia'});const started=f.revision();
 f.call({action:'dailyStart',kind:'duel',baseRevision:1});assert.equal(f.revision(),started);assert.equal(f.save()._daily.kind,'trivia');
 for(let turn=0;turn<3;turn++){
  const game=f.save()._daily,item=game.trivia[turn],move=String(item.choices.indexOf(triviaBank[item.index].a));
  const request={action:'dailyMove',matchId:game.id,turn,move,baseRevision:f.revision()};
  f.call(request);const revision=f.revision();f.call(request);assert.equal(f.revision(),revision);
 }
 assert.equal(f.save().coins,80);assert.equal(f.save()._daily.status,'won');
 f.call({action:'dailyStart',kind:'rps'});assert.equal(f.save().coins,80);assert.equal(f.save()._daily.kind,'trivia');
 const publicData=JSON.stringify(f.call({action:'dailyState'}));for(const secret of ['PRIVATE-HASH','PRIVATE-SALT','"trivia":','_daily','_quiz_solved'])assert.ok(!publicData.includes(secret));
 f.setNow(Date.parse('2026-12-09T03:00:00Z'));f.call({action:'dailyStart',kind:'rps'});assert.equal(f.save()._daily.kind,'rps');assert.equal(f.save().coins,80);
 assert.equal(f.call({action:'dailyMove',matchId:f.save()._daily.id,turn:0,move:'paper',baseRevision:1}).error.code,'REVISION_CONFLICT');
 assert.equal(f.save().coins,80);
});

test('supply claims require an active event in the adventure area and are idempotent',()=>{
 const f=fixture(),event=dailyEvents(Date.parse('2026-12-08T03:00:00Z'),'test-only-secret')[0];
 f.setNow(event.start-1);assert.throws(()=>f.call({action:'chestClaim',eventId:event.id}),e=>e.code==='EVENT_UNAVAILABLE');
 f.setNow(event.start);const result=f.call({action:'chestClaim',eventId:event.id});assert.equal(result.student.save.coins,75);
 const revision=f.revision();f.call({action:'chestClaim',eventId:event.id,baseRevision:1});assert.equal(f.revision(),revision);assert.equal(f.save().coins,75);
 f.setNow(event.end);assert.throws(()=>f.call({action:'chestClaim',eventId:'fake'}),e=>e.code==='EVENT_UNAVAILABLE');
 const g=fixture();g.setNow(event.start);const data=g.save();data.area='village';g.students.data[1][6]=JSON.stringify(data);
 assert.throws(()=>g.call({action:'chestClaim',eventId:event.id}),e=>e.code==='EVENT_UNAVAILABLE');
});

test('autosave cannot erase daily limits or partial quiz counts and leaves PIN columns intact',()=>{
 const f=fixture();f.call({action:'dailyStart',kind:'duel'});f.c.persistQuizAnswer2027_({studentId:'20270001'},1,'review-one');
 const current=f.save(),publicSave=f.c.translationPublicSave_(current);publicSave.preview_completed=[0];publicSave._daily=null;publicSave._quiz_solved={};
 const beforePin=f.students.data[1].slice(10);
 const result=f.c.saveStudent_({token:'test-token',save:publicSave,baseRevision:f.revision(),includeStages:false});assert.equal(result.ok,true);
 assert.equal(f.save()._daily.kind,'duel');assert.deepEqual(Array.from(f.save()._quiz_solved[1]),['review-one']);assert.deepEqual(Array.from(f.save().preview_completed),[0]);assert.deepEqual(f.students.data[1].slice(10),beforePin);
 const revision=f.revision();f.c.persistQuizAnswer2027_({studentId:'20270001'},1,'review-one');assert.equal(f.revision(),revision);
});

test('admin roster rejects students before reading records; includes never-started students without PIN fields',()=>{
 const f=fixture(),reads=f.reads;assert.throws(()=>f.c.adminRoster2027_({token:'test-token'}),e=>e.code==='FORBIDDEN');assert.equal(f.reads,reads);
 f.setAuth({studentId:'20270001',role:'root'});assert.throws(()=>f.c.adminRoster2027_({token:'test-token'}),e=>e.code==='FORBIDDEN');
 f.setAuth({studentId:'099746',role:'root'});const result=f.c.adminRoster2027_({token:'test-token',stage:0});
 assert.equal(result.roster.total,2);assert.equal(result.roster.entries[0].studentId,'20270001');assert.equal(result.roster.entries[1].registered,false);assert.equal(result.roster.entries[1].save,null);
 const output=JSON.stringify(result);for(const secret of ['PRIVATE-HASH','PRIVATE-SALT','pinHash','pinSalt','_daily','_quiz_solved'])assert.ok(!output.includes(secret));
});
