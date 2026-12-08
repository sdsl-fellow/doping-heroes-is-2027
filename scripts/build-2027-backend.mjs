import fs from 'node:fs';
let source=fs.readFileSync('google-apps-script/Code_v25_Stage2.gs','utf8');
const replace=(before,after)=>{if(!source.includes(before))throw new Error('Missing backend anchor: '+before.slice(0,70));source=source.replace(before,after);};
replace('const API_VERSION = 25;',"const API_VERSION = 26;\nconst APPLICATION_ID = 'doping-heroes-is-2027';");
replace("const RELEASE_LABEL = 'v25-stage12-learning-20261208';","const RELEASE_LABEL = '2027-improvement-v0.1';");
replace('function doGet() {\n  try {','function doGet() {\n  try {\n    assert2027_();');
replace('apiVersion: API_VERSION,','apiVersion: API_VERSION,\n      application: APPLICATION_ID,');
replace('request = parseRequest_(e);','request = parseRequest_(e);\n    assert2027_();\n    if(request.application!==APPLICATION_ID)throw apiError_(\'WRONG_APPLICATION\',\'2027 전용 요청이 아닙니다.\');');
replace("case 'checkStudent':", "case 'activityProgress': return jsonOutput_(activityProgress2027_(request));\n      case 'adminRoster': return jsonOutput_(adminRoster2027_(request));\n      case 'dailyState':\n      case 'dailyStart':\n      case 'dailyMove':\n      case 'chestClaim': return jsonOutput_(dailyAction2027_(request));\n      case 'checkStudent':");
replace('stage_quiz_rewards: normalizeStageQuizRewards_(source.stage_quiz_rewards),',`stage_quiz_rewards: normalizeStageQuizRewards_(source.stage_quiz_rewards),
    preview_completed: stageList(source.preview_completed),
    _daily: source._daily && typeof source._daily==='object' ? jsonClone_(source._daily) : null,
    _chest_claims: stringList_(source._chest_claims,2,40),
    _quiz_solved: normalizeQuizSolved2027_(source._quiz_solved),`);
replace('save.translation_solved = [];','save.translation_solved = [];\n    save._daily=null;save._chest_claims=[];save._quiz_solved={};');
replace('save.translation_solved = previousSave.translation_solved || [];',`save.translation_solved = previousSave.translation_solved || [];
    save._daily=previousSave._daily;save._chest_claims=previousSave._chest_claims;save._quiz_solved=previousSave._quiz_solved;
    save.preview_completed=stageList([...(previousSave.preview_completed||[]),...(save.preview_completed||[])]);`);
replace("audit_('LOGIN', studentId, {});","audit_('LOGIN', studentId, {});\n  touchSeen2027_(studentId);");
replace('function loadStudent_(request) {\n  const auth = verifyToken_(request.token);','function loadStudent_(request) {\n  const auth = verifyToken_(request.token);\n  touchSeen2027_(auth.studentId);');
replace('function translationPublicSave_(save){\n return save;\n}',"function translationPublicSave_(save){\n const view=jsonClone_(save);delete view._daily;delete view._chest_claims;delete view._quiz_solved;return view;\n}");
replace('const persisted=stageComplete?persistStageQuizCompletion_({...auth,tokenForRecheck:request.token},batch):{};',`const partial=correct?persistQuizAnswer2027_(auth,session.stage,q.questionId):{};
 const persisted=stageComplete?persistStageQuizCompletion_({...auth,tokenForRecheck:request.token},batch):partial;`);
const rules=fs.readFileSync('src/daily-games.mjs','utf8').replaceAll('export ','');
const extensions=fs.readFileSync('google-apps-script/Extensions2027.js','utf8');
fs.writeFileSync('google-apps-script/Code_2027.gs','// GENERATED: node scripts/build-2027-backend.mjs\n// Install only this file in a NEW Apps Script project; never replace the production deployment.\n'+source+'\n'+rules+'\n'+extensions);
console.log('Generated standalone 2027 backend.');
