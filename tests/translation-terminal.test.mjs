import test from 'node:test';
import assert from 'node:assert/strict';
import {route,walkable} from '../src/navigation.mjs';
import {stageProps} from '../src/stage-props.mjs';
import {translationAvailable,translationLabel,supportedTranslationStages} from '../src/translation-availability.mjs';
import {activityRows,progressSummary} from '../src/learning-progress.mjs';
test('each lower-right translation terminal is reachable from the central plaza',()=>{
 for(let stage=1;stage<=12;stage++){const p=stageProps[stage-1].pcApproach,area=`stage-${stage}`;assert.ok(p.x>768&&p.y>520);assert.ok(walkable(p.x,p.y,area));assert.deepEqual(route(768,520,p.x,p.y,area).at(-1),p);}
});
for(const stage of [7,9,10,11,12])test(`Stage ${stage} translation requires live server support`,()=>{
 assert.equal(translationAvailable(`stage-${stage}`,[1,2,3]),false);
 assert.equal(translationAvailable(`stage-${stage}`,supportedTranslationStages({apiVersion:26,translationStages:[stage]})),true);
});
test('Stage 8 has no translation and no experiment in its completion denominator',()=>{
 const stages=supportedTranslationStages({apiVersion:26,translationStages:[1,7,8,9,10,11,12]});assert.equal(stages.includes(8),false);
 for(const advertised of [[],stages,[8]])assert.equal(translationAvailable('stage-8',advertised),false);
 assert.equal(translationLabel('stage-8',stages),'원서 번역 퀴즈 · 없음');
 const rows=activityRows({},7);assert.equal(rows.find(r=>r.id==='translation').available,false);assert.equal(progressSummary(rows).total,3);assert.deepEqual(rows.filter(r=>r.required).map(r=>r.id),['review']);
});
