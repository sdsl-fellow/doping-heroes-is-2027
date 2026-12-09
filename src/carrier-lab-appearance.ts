import type {Character} from './character';
import {playerPose,playerLimbScale} from './character-pose.mjs';
import {paintPlayerGlasses} from './player-equipment.ts';

type Point=[number,number];
const ink='#182634';
function polygon(ctx:CanvasRenderingContext2D,points:Point[],fill:string){
 ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();
}
function line(ctx:CanvasRenderingContext2D,points:Point[],color:string,width:number){
 ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke();
}
function shade(color:string,amount:number){
 return '#'+[1,3,5].map(i=>Math.round(parseInt(color.slice(i,i+2),16)*amount).toString(16).padStart(2,'0')).join('');
}
// Attach to the illustrated body's logical 64-unit space.
function hands(c:Character):{left:Point;right:Point;wrist:Point;skin:string;scale:number}{
 const p=playerPose(c,2,0,'lab'),left=p.arms[0],right=p.arms[1];
 return {left:left.hand as Point,right:right.hand as Point,wrist:right.wrist as Point,skin:p.animal?(p.cat?'#f0d6ae':'#f5efdf'):c.skin,scale:p.animal?.8*playerLimbScale(c)*p.width:p.width};
}

function goggles(ctx:CanvasRenderingContext2D,c:Character){
 paintPlayerGlasses(ctx,c,playerPose(c,2,0,'lab'),true);
}


function bracelet(ctx:CanvasRenderingContext2D,wrist:Point,scale:number){
 ctx.save();ctx.translate(...wrist);ctx.scale(scale,scale);
 // Narrow sides curve behind the wrist; the blue band and silver snap cross its front.
 polygon(ctx,[[-2.8,-1.2],[-2,-1.8],[2,-1.8],[2.8,-1.2],[2.8,1],[2,1.8],[-2,1.8],[-2.8,1]],ink);
 polygon(ctx,[[-2.1,-.9],[-1.5,-1.2],[1.5,-1.2],[2.1,-.9],[2.1,.9],[1.5,1.1],[-1.5,1.1],[-2.1,.9]],'#2468c4');
 line(ctx,[[-1.9,-.8],[1.9,-.8]],'#67baff',.55);
 polygon(ctx,[[-.8,-.7],[.6,-.7],[1.1,-.2],[1.1,.7],[.5,1.1],[-.8,.7]],'#d4e6ec');
 ctx.fillStyle='#ffffff';ctx.fillRect(-.45,-.5,.7,.5);
 // A thin coiled lead hangs from the snap, not a second detached bracelet.
 line(ctx,[[1,1],[2.8,2],[3,4.2],[2.4,5.2]],ink,1.4);
 line(ctx,[[1,1],[2.8,2],[3,4.2],[2.4,5.2]],'#8eafb8',.6);
 for(let y=2.2;y<4.6;y+=.8)line(ctx,[[2.5,y],[3.35,y+.3]],'#dce9e9',.4);
 ctx.restore();
}

function fingers(ctx:CanvasRenderingContext2D,hand:Point,skin:string,scale:number,mirror=false,animal=false){
 ctx.save();ctx.translate(...hand);ctx.scale((mirror?-1:1)*scale,scale);
 if(animal){
  ctx.fillStyle=skin;ctx.strokeStyle=shade(skin,.63);ctx.lineWidth=.3;ctx.beginPath();ctx.ellipse(0,.2,2,1.8,0,0,Math.PI*2);ctx.fill();ctx.stroke();
  for(const x of [-.6,.6])line(ctx,[[x,.6],[x,1.5]],shade(skin,.7),.25);
  ctx.restore();return;
 }
 // Thumb and two finger segments cover the tool, with a dark crease at the grip.
 polygon(ctx,[[-2,-1.7],[-.7,-2],[1,-1],[1.4,.2],[.8,2],[-1.3,2],[-2,1]],shade(skin,.55));
 polygon(ctx,[[-1.6,-1.3],[-.6,-1.6],[.8,-.6],[.9,.4],[-1.1,.5]],shade(skin,.96));
 polygon(ctx,[[-1.6,1],[-.2,.7],[.8,1.1],[.6,1.7],[-1.2,1.7]],shade(skin,.83));
 line(ctx,[[-1.1,.55],[.2,.55]],shade(skin,.55),.4);
 ctx.restore();
}

function tweezers(ctx:CanvasRenderingContext2D,hand:Point,skin:string,scale:number,animal=false){
 ctx.save();ctx.translate(...hand);ctx.scale(scale,scale);
 // Two tapered gold tines meet at a spring end below the thumb.
 const tines:Point[][]=[[[1.4,2.7],[-1,-1],[-5.5,-9]],[ [1.4,2.7],[.2,-1],[-3.1,-9.7]]];
 for(const tine of tines)line(ctx,tine,'#352b26',2);
 for(const tine of tines)line(ctx,tine,'#c48c3e',1.2);
 for(const tine of tines)line(ctx,tine,'#ffe29a',.45);
 ctx.restore();
 fingers(ctx,hand,skin,scale,false,animal);
}

export function paintLabEquipment(ctx:CanvasRenderingContext2D,c:Character,prepared:string[],wafer?:HTMLCanvasElement){
 const {left,right,wrist,skin,scale}=hands(c);
 ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 if(prepared.includes('T09'))tweezers(ctx,left,skin,scale,c.gender==='neutral');
 // Draw the wrist band before the carried fragment; fingers remain above the fragment.
 if(prepared.includes('A03'))bracelet(ctx,wrist,scale);
 if(prepared.includes('T06')&&wafer){
  ctx.save();ctx.translate(right[0]+3*scale,right[1]-1.5*scale);ctx.rotate(-.18);
  ctx.drawImage(wafer,-3.5*scale,-3.8*scale,8*scale,7*scale);ctx.restore();
  fingers(ctx,right,skin,scale,true,c.gender==='neutral');
 }
 if(prepared.includes('A04'))goggles(ctx,c);
 ctx.restore();
}
