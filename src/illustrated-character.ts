import type {Character} from './character';
import {catalogItem} from './catalog.mjs';
import {loadGear,paintCatalogEquipment,type Gear} from './catalog-wear.ts';

// Native 256 px frames, with the existing 64-unit attachment and movement space.
export const illustratedFrameSize=256;
type Rect=readonly [number,number,number,number];
const bodies:Rect[][]=[
 [[63,94,238,336],[407,95,220,336],[738,95,220,336]],
 [[114,591,125,346],[396,591,224,344],[737,590,215,344]],
 [[62,1105,240,340],[400,1106,221,343],[732,1106,224,342]],
];
const heads:Rect[][]=[
 [[65,9,245,216],[387,10,246,215],[713,9,246,216]],
 [[74,263,224,208],[393,267,228,203],[723,263,223,209]],
 [[56,514,258,205],[390,517,242,202],[709,514,251,206]],
 [[74,755,231,246],[390,757,236,245],[720,755,227,247]],
 [[48,1019,272,257],[385,1024,247,253],[701,1021,273,258]],
 [[65,1294,242,207],[377,1291,252,208],[716,1291,237,212]],
];
const styles=['bedhead','bangs','bob','bangslong','curly_long','afro'];
const garments:Rect[][]=[
 [[60,24,190,145],[379,21,114,147],[635,23,193,146]],
 [[45,193,219,153],[383,194,106,151],[622,194,218,151]],
 [[45,367,219,149],[380,368,106,157],[622,368,219,148]],
 [[47,543,215,151],[381,543,105,154],[624,545,214,146]],
 [[45,716,219,153],[381,718,105,156],[622,719,219,149]],
 [[46,892,217,153],[379,892,105,157],[622,892,218,153]],
 [[59,1075,191,145],[380,1073,112,145],[636,1075,190,145]],
 [[61,1233,189,176],[376,1233,124,175],[636,1233,189,175]],
 [[49,1422,211,151],[383,1422,104,151],[623,1424,212,149]],
 [[57,1599,195,167],[379,1596,110,166],[634,1600,194,166]],
];
const assets=new Map<string,Promise<HTMLImageElement>>();
const cache=new Map<string,Promise<HTMLCanvasElement>>();
function image(name:string){
 if(!assets.has(name))assets.set(name,new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>{assets.delete(name);reject(new Error('캐릭터 그림을 불러오지 못했습니다. 새로고침해 주세요.'));};im.src='./art-hero-v01/'+name+'.png';}));
 return assets.get(name)!;
}
function canvas(w:number,h:number){const el=document.createElement('canvas');el.width=w;el.height=h;return el;}
const rgb=(hex:string)=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
// Recolour the painted materials without replacing their shadows or highlights.
function part(im:HTMLImageElement,r:Rect,c:Character,kind:'head'|'body',direction:number,style=0){
 const out=canvas(r[2],r[3]),ctx=out.getContext('2d')!;ctx.drawImage(im,...r,0,0,r[2],r[3]);
 const p=ctx.getImageData(0,0,out.width,out.height),skin=rgb(c.skin),hair=rgb(c.hairColor);
 const outfit=catalogItem(c.outfit),shoes=catalogItem(c.shoes);
 for(let i=0;i<p.data.length;i+=4){
  if(!p.data[i+3])continue;
  const x=(i/4%out.width)/out.width,y=Math.floor(i/4/out.width)/out.height;
  const [red,green,blue]=[p.data[i],p.data[i+1],p.data[i+2]];
  let target:number[]|undefined,shade=1;
  if(kind==='head'){
   const long=style===3||style===4;
   const face=direction!==2&&(direction===1?x<.66:x>.14&&x<.9)&&y>(long?.36:.48)&&y<(long?.82:1);
   const skinPixel=face&&red>155&&green>red*.62&&blue>green*.62&&red>blue*1.15;
   if(skinPixel&&c.skin!=='#ffe1be'){target=skin;shade=red/255;}
   else if(!skinPixel&&red>green*1.17&&green>blue*1.12&&c.hairColor!=='#77452f'){
    target=hair;shade=Math.min(1.4,red/155);
   }
  }else{
   const skinPixel=red>155&&green>red*.61&&blue>green*.57&&red>blue*1.18&&(y<.08||y>.29&&y<.59);
   if(skinPixel&&c.skin!=='#ffe1be'){target=skin;shade=red/255;}
   // Blue vest carries the chosen clothing palette; hands and trousers are excluded.
   else if(y<.56&&blue>red*1.09&&blue>green*.98){target=rgb(outfit?.color??'#e6e9e5');shade=Math.min(1.12,Math.max(red,green,blue)/148);}
   else if(y>.72&&red>blue*1.2&&green>blue*1.06){target=rgb(c.shoes==='none'?c.skin:shoes?.color??'#564433');shade=Math.min(1.2,red/155);}
  }
  if(target)for(let j=0;j<3;j++)p.data[i+j]=Math.min(255,Math.round(target[j]*shade));
 }
 ctx.putImageData(p,0,0);return out;
}
function clothing(ctx:CanvasRenderingContext2D,c:Character,art:HTMLImageElement,direction:number,bob:number){
 const index=Math.max(0,Number(catalogItem(c.outfit)?.id.slice(1)??1)-1),r=garments[index][direction];
 const h=index===7?19.5:index===9?18:15.2,w=r[2]/r[3]*h;
 ctx.drawImage(art,...r,32-w/2,34+bob,w,h);
}
function footwear(ctx:CanvasRenderingContext2D,c:Character,g:Gear,body:HTMLCanvasElement,r:Rect,neck:number,scale:number,shoeHeight:number){
 // Follow each foot's actual stride silhouette, including alternating heights.
 const pixels=body.getContext('2d')!.getImageData(0,0,body.width,body.height).data;
 const split=Math.max(1,Math.min(r[2]-1,Math.round(neck-r[0])));
 for(const [lo,hi] of [[0,split],[split,r[2]]]){
  let left=hi,right=lo,top=r[3],bottom=-1;
  for(let y=Math.floor(r[3]*.76);y<r[3];y++)for(let x=lo;x<hi;x++)if(pixels[(y*r[2]+x)*4+3]>128){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);}
  if(bottom<0||right-left<8)continue;
  const ankle=62-shoeHeight,footY=(y:number)=>ankle+(y/r[3]-.76)/.24*shoeHeight;
  const x=32+(r[0]+left-neck)*scale,y=footY(top),w=(right-left+1)*scale,h=footY(bottom+1)-y;
  if(g.shoes){const im=g.shoes;ctx.drawImage(im,im.width*.48,0,im.width*.52,im.height,x,y,w,h);}
  else{ctx.fillStyle=c.skin;ctx.strokeStyle='#604333';ctx.lineWidth=.4;ctx.beginPath();ctx.roundRect(x+w*.17,ankle-.35,w*.66,Math.max(1,y+h*.75-ankle+.35),.7);ctx.fill();ctx.stroke();ctx.beginPath();ctx.ellipse(x+w/2,y+h*.72,w*.48,h*.28,0,0,Math.PI*2);ctx.fill();ctx.stroke();}
 }
}
export function illustratedCharacterSheet(c:Character):Promise<HTMLCanvasElement>{
 const key=JSON.stringify(c);if(cache.has(key))return cache.get(key)!;
 const result=Promise.all([image('bodies'),image('heads'),image('clothing'),loadGear(c)]).then(([bodyArt,headArt,clothingArt,gear])=>{
  const out=canvas(illustratedFrameSize*9,illustratedFrameSize*4),ctx=out.getContext('2d')!;
  ctx.scale(4,4);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  const style=Math.max(0,styles.indexOf(c.hair)),headHeight=[26,25,24.8,30.6,31.5,25][style],headTop=[9,10,10.2,9,9,10][style];
  const headParts=heads[style].map((r,d)=>part(headArt,r,c,'head',d,style));
  const bodyParts=bodies.map((row,d)=>row.map(r=>part(bodyArt,r,c,'body',d)));
  for(let row=0;row<4;row++)for(let f=0;f<9;f++){
   const direction=row===0?2:row===2?0:1,step=[0,1,1,0,2,2,2,0,1][f],bob=f===0?0:step===0?0:-.45;
   ctx.save();ctx.translate(f*64,row*64);ctx.beginPath();ctx.rect(0,0,64,64);ctx.clip();
   if(row===3){ctx.translate(64,0);ctx.scale(-1,1);}
   const body=bodyParts[direction][step],r=bodies[direction][step],scale=28.5/r[3],neck=[182,514,846][step];
   const width=(c.body==='agile'?.88:1.06)*(c.gender==='female'?.93:1);
   ctx.save();ctx.translate(32,0);ctx.scale(width,1);ctx.translate(-32,0);
   const x=32+(r[0]-neck)*scale,w=r[2]*scale,waist=47.75+bob;
   const shoeHeight=catalogItem(c.shoes)?.base==='boots'?5.2:3.8,ankle=62-shoeHeight;
   // Preserve the trouser silhouette through each stride. Low shoes occupy only
   // the foot, leaving a clearly visible calf instead of covering the whole leg.
   ctx.drawImage(body,0,0,r[2],r[3]*.5,x,33.5+bob,w,14.25);
   ctx.drawImage(body,0,r[3]*.5,r[2],r[3]*.26,x,waist,w,ankle-waist+.25);
   footwear(ctx,c,gear,body,r,neck,scale,shoeHeight);
   clothing(ctx,c,clothingArt,direction,bob);
   ctx.restore();
   const head=headParts[direction],headWidth=head.width/head.height*headHeight;
   ctx.drawImage(head,32-headWidth/2,headTop+bob,headWidth,headHeight);
   ctx.restore();
  }
  // Existing inventory IDs and attachment positions remain the save contract.
  paintCatalogEquipment(ctx,c,gear);
  // Store only three distinct poses per direction. The world reuses these for
  // its eight-step walking cycle, keeping mobile texture memory bounded.
  const packed=canvas(illustratedFrameSize*3,illustratedFrameSize*4),pc=packed.getContext('2d')!;
  for(let row=0;row<4;row++)[0,1,4].forEach((from,to)=>pc.drawImage(out,from*256,row*256,256,256,to*256,row*256,256,256));
  return packed;
 });
 cache.set(key,result);result.catch(()=>cache.delete(key));if(cache.size>8)cache.delete(cache.keys().next().value!);return result;
}
