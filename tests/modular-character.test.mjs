import test from 'node:test';
import assert from 'node:assert/strict';
import {playerPose,playerFeet,playerFace,labPreviewCharacter,playerFrameSize} from '../src/character-pose.mjs';
import {playerArt} from '../src/player-art.mjs';
import {catalog} from '../src/catalog.mjs';
const types=[{gender:'male',species:'dog'},{gender:'female',species:'dog'},{gender:'neutral',species:'dog'},{gender:'neutral',species:'cat'}];
test('all bodies walk with a planted foot, bounded hands and continuous attachments in every direction',()=>{
 assert.ok(playerFrameSize>=192);
 for(const type of types)for(const body of ['sturdy','agile'])for(const hair of ['bedhead','curly_long'])for(let row=0;row<4;row++){
  const c={...type,body,hair};const poses=Array.from({length:9},(_,i)=>playerPose(c,row,i));
  for(const p of poses){
   assert.ok(p.legs.some(l=>Math.abs(l.bottom-playerFeet(c))<.01),'a foot must remain planted');
   for(const l of p.legs)for(const point of [l.hip,l.knee,l.ankle])for(const n of point)assert.ok(Number.isFinite(n)&&n>0&&n<64);
   for(const a of p.arms){assert.ok(Math.hypot(a.hand[0]-a.wrist[0],a.hand[1]-a.wrist[1])<3);}
  }
  assert.ok(new Set(poses.slice(1).map(p=>JSON.stringify(p.legs))).size>=6,'walk cannot reuse only two poses');
  assert.equal(playerFace(c,0).eyes.length,2);assert.equal(playerFace(c,3).eyes.length,1);
  assert.equal(playerFace(c,1).eyes[0]+playerFace(c,3).eyes[0],64);
 }
});
test('every wearable ID resolves to the correct directional art without changing inventory IDs',()=>{
 for(const item of catalog){
  const atlas=item.slot==='outfit'?'garments':item.slot==='shoes'?'shoes':item.slot==='hat'?'hats':null;if(!atlas)continue;
  const index=Number((atlas==='garments'?item.id:item.assetCode).slice(1))-1;
  assert.equal(playerArt[atlas].rects[index].length,atlas==='garments'?6:3,item.id);
 }
});
test('lab equipment only suppresses conflicting preview slots, leaves stored character intact',()=>{
 const original={gender:'female',species:'cat',body:'agile',hair:'curly_long',weapon:'W05',accessory:'A05',outfit:'C08',hat:'H09',shoes:'F04'};
 const before=JSON.stringify(original),preview=labPreviewCharacter(original,['A03','A04','T09','T06']);
 assert.equal(preview.weapon,'none');assert.equal(preview.accessory,'none');assert.equal(JSON.stringify(original),before);
 assert.equal(labPreviewCharacter({...original,accessory:'A07'},['A04']).accessory,'A07');
 assert.equal(labPreviewCharacter({...original,accessory:'A01'},['A03']).accessory,'A01');
 assert.equal(labPreviewCharacter({...original,accessory:'A01'},['A04']).accessory,'none');
 for(const type of types){const p=playerPose({...original,...type},2,0,'lab');assert.ok(p.arms.every(a=>a.hand[1]<playerFeet({...original,...type})-6));}
});
