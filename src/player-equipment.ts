import type {Character} from './character';
import type {Gear} from './catalog-wear';
import {catalogItem} from './catalog.mjs';
import {playerPose,playerLimbScale} from './character-pose.mjs';
import {faceGeometry} from './player-head-fit.mjs';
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
 const fit=faceGeometry(c,p),h=p.head;
 const color=safety?'#3c7c8a':'#37444d';
 // Ordinary glasses hook behind the ears; there is no band across the hair.
 if(p.back){if(safety){ctx.beginPath();ctx.moveTo(h.x-h.w*.34,h.y+h.h*.49);ctx.quadraticCurveTo(h.x,h.y+h.h*.58,h.x+h.w*.34,h.y+h.h*.49);ctx.strokeStyle='#42616a';ctx.lineWidth=1.25;ctx.stroke();}return;}
 const rx=fit.rx*(safety?1.12:1),ry=fit.ry*(safety?1.08:1),eyes=fit.points;
 for(let i=0;i<fit.temples.length;i++){
  const [x,y]=eyes[p.side?0:i],end=fit.temples[i],sign=p.side||i===0?-1:1;
  line(ctx,[[x+sign*rx,y-.2],[(x+sign*rx+end[0])/2,end[1]-.3],end],color,safety?.85:.38);
 }
 for(const [x,cy] of eyes){
  ctx.beginPath();if(safety)ctx.roundRect(x-rx,cy-ry,rx*2,ry*2,.85);else ctx.ellipse(x,cy,rx,ry,0,0,Math.PI*2);
  ctx.fillStyle=safety?'#68d3dc16':'#b7def308';ctx.fill();ctx.lineWidth=safety?.7:.4;ctx.strokeStyle=color;ctx.stroke();
  line(ctx,[[x-rx*.5,cy-ry*.69],[x-rx*.13,cy-ry*.83]],'#e7f8fa99',.2);
 }
 if(!p.side){const [a,b]=eyes;ctx.beginPath();ctx.moveTo(a[0]+rx,a[1]-.2);ctx.quadraticCurveTo((a[0]+b[0])/2,(a[1]+b[1])/2-.95,b[0]-rx,b[1]-.2);ctx.lineWidth=safety?.7:.4;ctx.strokeStyle=color;ctx.stroke();}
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
 if(a.base==='badge'&&!p.back)imageAt(ctx,im,t.x+(p.side?1:3),t.y+(p.animal&&!p.side?10:4),3.5,4);
 if(a.base==='necklace'){
  if(p.back){line(ctx,[[29,t.y+1],[35,t.y+1]],'#c3a67d',.5);return;}
  const x=p.animal?(p.side?p.head.x-2.7:32):t.x,y=p.animal?p.head.y+p.head.h*.93:t.y+1;
  line(ctx,[[x-3.5,y],[x,y+3.2],[x+3.5,y]],'#c3a67d',.5);
  imageAt(ctx,im,x+(p.side?1:0),y+1.5,p.side?3.2:4.8,4.5);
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
 if(a?.base==='bracelet'||a?.base==='ring')paintWristBand(ctx,a.base==='ring'?[arm.hand[0]+.5,arm.hand[1]+.7]:arm.wrist,arm.elbow,a.id==='A03'?'#367cc4':'#c49a4c',p.animal?.85*playerLimbScale(c)*p.width:1,a.base==='ring');
}
export function paintFaceEquipment(ctx:CanvasRenderingContext2D,c:Character,p:Pose,g:Gear){
 const a=catalogItem(c.accessory),h=p.head;if(!a)return;
 if(a.base==='glasses')paintPlayerGlasses(ctx,c,p,a.id==='A04');
 if(a.base==='headband'){
  const y=h.y+h.h*(p.animal&&!p.cat?.27:.43),half=h.w*(p.animal?.34:.40);
  ctx.beginPath();ctx.moveTo(h.x-half,y);ctx.quadraticCurveTo(h.x,y+1.4,h.x+half,y);ctx.strokeStyle='#a33038';ctx.lineWidth=p.animal?1.5:2;ctx.stroke();
  ctx.beginPath();ctx.moveTo(h.x-half,y-.3);ctx.quadraticCurveTo(h.x,y+1,h.x+half,y-.3);ctx.strokeStyle='#e6776a';ctx.lineWidth=.4;ctx.stroke();
  if(p.side||p.back)line(ctx,[[h.x-half,y],[h.x-half-1.2,y+3]],'#a33038',1.2);
 }
 if(a.base==='earrings'&&g.accessory){
  const anchors=p.animal?(p.cat?(p.side?[[.39,.32]]:[[.18,.3],[.81,.3]]):(p.side?[[.4,.76]]:[[.2,.76],[.81,.76]])):(p.side?[[c.hair==='curly_long'?.53:.49,.8]]:[[.22,.78],[.78,.78]]);
  for(const [u,v] of anchors){
   const x=h.x+(u-.5)*h.w;ctx.drawImage(g.accessory,0,0,g.accessory.width*.5,g.accessory.height,x-1,h.y+h.h*v,2.2,3.8);
  }
 }
}
