import test from 'node:test';
import assert from 'node:assert/strict';
import {stageDefinitions,mapInfo} from '../src/maps.mjs';
import {stageProps} from '../src/stage-props.mjs';
import {stageNpcCostumes} from '../src/stage-npc-costumes.mjs';
import {catalogItem} from '../src/catalog.mjs';
import {route,walkable,clearSegment,stageBookPoint} from '../src/navigation.mjs';
import {learningPoints,learningDirections} from '../src/learning-progress.mjs';
test('five activity stations, central board and south exit are connected in all twelve stages',()=>{
 assert.equal(stageProps.length,12);assert.equal(stageNpcCostumes.length,12);
 assert.deepEqual(learningDirections,['preview','reading','experiment','translation','review']);
 const outfits=new Set();
 for(const stage of stageDefinitions){
  const start=mapInfo(stage.area).spawn;
  for(const target of [...Object.values(learningPoints),mapInfo(stage.area).exit]){
   assert.ok(walkable(target.x,target.y,stage.area));
   const path=route(start.x,start.y,target.x,target.y,stage.area);assert.deepEqual(path.at(-1),target);
   let previous=start;for(const point of path){assert.ok(clearSegment(previous,point,stage.area));previous=point;}
  }
  assert.deepEqual(stageBookPoint(stage.area),stageProps[stage.index].book);
  assert.deepEqual(mapInfo(stage.area).npc,learningPoints.review);
  const costume=stageNpcCostumes[stage.index];for(const slot of ['outfit','shoes','hat','accessory'])assert.equal(catalogItem(costume[slot])?.slot,slot);outfits.add(costume.outfit);
 }
 assert.ok(outfits.size>=7);
});
