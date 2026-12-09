import test from 'node:test';
import assert from 'node:assert/strict';
import {learningPoints,stageEntrance,stageArrivalTarget,stageExit,atStageExit} from '../src/stage-space.mjs';
import {stageDefinitions,mapInfo} from '../src/maps.mjs';
import {route,clearSegment} from '../src/navigation.mjs';

test('south entry reaches the central plaza without triggering the return exit',()=>{
 assert.equal(atStageExit(stageEntrance.x,stageEntrance.y),false);
 assert.equal(atStageExit(stageExit.x,stageExit.y),true);
 assert.equal(atStageExit(stageExit.x+120,stageExit.y),false);
 for(const stage of stageDefinitions){
  assert.deepEqual(mapInfo(stage.area).spawn,stageEntrance);
  const path=route(stageEntrance.x,stageEntrance.y,stageArrivalTarget.x,stageArrivalTarget.y,stage.area);
  assert.deepEqual(path.at(-1),stageArrivalTarget);
  let previous=stageEntrance;
  for(const p of path){assert.ok(clearSegment(previous,p,stage.area));assert.equal(atStageExit(p.x,p.y),false);previous=p;}
  for(const p of Object.values(learningPoints)){
   const back=route(p.x,p.y,stageExit.x,stageExit.y,stage.area);
   assert.deepEqual(back.at(-1),stageExit);
  }
 }
});

test('learning stations run from lower left around the north to lower right',()=>{
 const {board,preview,reading,experiment,translation,review}=learningPoints;
 assert.ok(preview.x<board.x&&preview.y>board.y);
 assert.ok(reading.x<board.x&&reading.y<board.y);
 assert.equal(experiment.x,board.x);assert.ok(experiment.y<reading.y);
 assert.ok(translation.x>board.x&&translation.y<board.y);
 assert.ok(review.x>board.x&&review.y>board.y);
});
