import type {Character} from './character';
import type {Gear} from './catalog-wear';
import {catalogItem} from './catalog.mjs';
import {playerPose,playerFace} from './character-pose.mjs';
type Pose=ReturnType<typeof playerPose>;
type Point=number[];
const line=(ctx:CanvasRenderingContext2D,points:Point[],color:string,width:number)=>{
 ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke();
};
export function paintWristBand(ctx:CanvasRenderingContext2D,wrist:Point,elbow:Point,color='#367cc4',scale=1,ring=false){
 ctx.save();ctx.translate(wrist[0],wrist[1]);ctx.rotate(-Math.atan2(wrist[0]-elbow[0],wrist[1]-elbow[1]));
 const w=(ring?1.1:2.05)*scale,h=(ring?.45:.85)*scale;
 ctx.fillStyle='#263942';ctx.beginPath();ctx.ellipse(0,0,w+.35,h+.35,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(0,0,w,h,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#d9f3f7';ctx.fillRect(-.45*scale,-.6*scale,.9*scale,1.05*scale);ctx.restore();
}
export function paintPlayerGlasses(ctx:CanvasRenderingContext2D,c:Character,p:Pose,safety=false){
 const fit=playerFace(c,p.side?3:p.back?0:2,0,p.mode); // canonical right-facing drawing space
 const h=p.head,cy=fit.y+p.bob,eyes=fit.eyes;
 const color=safety?'#3c7c8a':'#37444d';
 if(p.back){line(ctx,[[h.x-h.w*.41,h.y+h.h*.62],[h.x+h.w*.41,h.y+h.h*.62]],safety?'#395361':'#737d81',safety?1.8:.55);return;}
 const rx=(p.side?2.1:2.9)*(p.animal?.8:1),ry=safety?2.1:1.8;
 line(ctx,[[h.x-h.w*.43,cy-.6],[eyes[0],cy-.1]],color,safety?1.25:.65);
 if(!p.side)line(ctx,[[eyes[1],cy-.1],[h.x+h.w*.43,cy-.6]],color,safety?1.25:.65);
 for(const x of eyes){
  ctx.beginPath();ctx.ellipse(x,cy,rx,ry,0,0,Math.PI*2);ctx.fillStyle=safety?'#5bcfe12b':'#b7def318';ctx.fill();ctx.lineWidth=safety?1.05:.55;ctx.strokeStyle=color;ctx.stroke();
  line(ctx,[[x-rx*.45,cy-ry*.5],[x+rx*.05,cy-ry*.65]],'#f4ffff',.35);
 }
 if(!p.side)line(ctx,[[eyes[0]+rx,cy-.3],[eyes[1]-rx,cy-.3]],color,.7);
}
function imageAt(ctx:CanvasRenderingContext2D,im:HTMLCanvasElement,x:number,y:number,w:number,h:number){ctx.drawImage(im,x-w/2,y,w,h);}
// Back items are occluded by the body; hands and paws are drawn over the grip.
export function paintBackEquipment(ctx:CanvasRenderingContext2D,c:Character,p:Pose,g:Gear){
 if(g.accessory&&catalogItem(c.accessory)?.base==='backpack'){
  const x=p.side?(p.animal?p.torso.x:26):32,y=p.animal?p.torso.y-7:34+p.bob;
  if(p.side||!p.back)imageAt(ctx,g.accessory,x,y,p.side?10:16,p.animal?12:17);
 }
 if(p.animal&&g.weapon){
  const shield=catalogItem(c.weapon)?.base==='shield',x=p.side?p.torso.x:32,y=p.torso.y-2;
  ctx.save();ctx.translate(x,y+4);ctx.rotate(p.side?-.65:-.45);imageAt(ctx,g.weapon,0,shield?-7:-15,shield?15:19,shield?15:23);ctx.restore();
 }
}
export function paintTorsoEquipment(ctx:CanvasRenderingContext2D,c:Character,p:Pose,g:Gear){
 const a=catalogItem(c.accessory),im=g.accessory,t=p.torso;
 if(p.animal&&g.weapon){
  // Visible harness secures a pet's carried weapon; it never floats beside a paw.
  line(ctx,[[t.x-t.w*.32,t.y+2],[t.x+t.w*.3,t.y+t.h-1]],'#604c35',2);
  line(ctx,[[t.x-t.w*.32,t.y+2],[t.x+t.w*.3,t.y+t.h-1]],'#c6a16b',.8);
  ctx.fillStyle='#e3c887';ctx.fillRect(t.x-1,t.y+t.h*.48,2,2);
 }
 if(!a||!im)return;
 if(a.base==='backpack'){
  if(p.back)imageAt(ctx,im,32,t.y-1,p.animal?15:17,p.animal?13:18);
  else if(!p.side)for(const sign of [-1,1])line(ctx,[[32+sign*5.5,t.y+1],[32+sign*6,t.y+t.h-2]],'#a17c4c',1.4);
 }
 if(a.base==='badge'&&!p.back)imageAt(ctx,im,t.x+(p.side?1:3),t.y+(p.animal?5:4),3.5,4);
 if(a.base==='necklace'){
  if(p.back){line(ctx,[[29,t.y+1],[35,t.y+1]],'#c3a67d',.5);return;}
  line(ctx,[[t.x-4,t.y+1],[t.x,t.y+5],[t.x+4,t.y+1]],'#c3a67d',.6);
  imageAt(ctx,im,t.x+(p.side?2:0),t.y+2,p.side?3.5:6,6);
 }
}
export function paintHandEquipment(ctx:CanvasRenderingContext2D,c:Character,p:Pose,g:Gear,arm:Pose['arms'][number]){
 if(!arm.near)return;
 if(!p.animal&&g.weapon){
  const base=catalogItem(c.weapon)?.base,shield=base==='shield',bow=base==='bow';
  // Catalogue diagonal weapons pivot at the handle, not at the image centre.
  const w=shield?16:bow?17:21,h=shield?17:bow?24:25;
  const grip=shield?[.5,.55]:bow?[.5,.48]:[.18,.82];
  const sway=Math.atan2(arm.hand[0]-arm.elbow[0],arm.hand[1]-arm.elbow[1]);
  ctx.save();ctx.translate(arm.hand[0],arm.hand[1]);ctx.rotate((shield?0:bow?.12:-.48)+sway*.24);
  ctx.drawImage(g.weapon,-grip[0]*w,-grip[1]*h,w,h);ctx.restore();
 }
 const a=catalogItem(c.accessory);
 if(a?.base==='bracelet'||a?.base==='ring')paintWristBand(ctx,a.base==='ring'?[arm.hand[0]+.5,arm.hand[1]+.7]:arm.wrist,arm.elbow,a.id==='A03'?'#367cc4':'#c49a4c',p.animal?.85:1,a.base==='ring');
}
export function paintFaceEquipment(ctx:CanvasRenderingContext2D,c:Character,p:Pose,g:Gear){
 const a=catalogItem(c.accessory),h=p.head;if(!a)return;
 if(a.base==='glasses')paintPlayerGlasses(ctx,c,p,a.id==='A04');
 if(a.base==='headband'){
  const y=h.y+h.h*.43;
  line(ctx,[[h.x-h.w*.43,y],[h.x+h.w*.43,y]],'#a33038',2.1);
  line(ctx,[[h.x-h.w*.4,y-.45],[h.x+h.w*.4,y-.45]],'#e6776a',.7);
  if(p.side||p.back)line(ctx,[[h.x-h.w*.4,y],[h.x-h.w*.47,y+4]],'#a33038',1.6);
 }
 if(a.base==='earrings'&&g.accessory){
  for(const sign of p.side?[-1]:[-1,1]){
   const x=h.x+sign*h.w*(p.side?.03:.36);ctx.drawImage(g.accessory,0,0,g.accessory.width*.5,g.accessory.height,x-1,h.y+h.h*.72,2.5,4.8);
  }
 }
}
