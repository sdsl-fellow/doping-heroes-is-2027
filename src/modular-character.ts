import type {Character} from './character';
import {catalogItem} from './catalog.mjs';
import {playerArt} from './player-art.mjs';
import {petGarmentArt} from './pet-garment-art.mjs';
import {legacyHeadRects,playerHeadArt} from './player-head-fit.mjs';
import {playerFrameSize,playerPose,playerLimbScale} from './character-pose.mjs';
import {loadGear} from './catalog-wear.ts';
import {paintBackEquipment,paintTorsoEquipment,paintHandEquipment,paintFaceEquipment} from './player-equipment.ts';

type Art=HTMLCanvasElement;
type Pose=ReturnType<typeof playerPose>;
const images=new Map<string,Promise<HTMLImageElement>>();
const sheets=new Map<string,Promise<Art>>();
const cutouts=new Map<string,Art>();
const sleeveFabrics=new WeakMap<Art,Art>();
function canvas(w:number,h:number){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function image(name:string){
 if(!images.has(name))images.set(name,new Promise((resolve,reject)=>{
  const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>{images.delete(name);reject(new Error('캐릭터 그림을 불러오지 못했습니다. 새로고침해 주세요.'));};
  im.src=name==='legacy-heads'?'./art-hero-v01/heads.png':name==='pet-garments'?'./art-player-v03/pet-garments.png':'./art-player-v02/'+name+'.png';
 }));return images.get(name)!;
}
const rgb=(hex:string)=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
function part(name:string,im:HTMLImageElement,row:number,col:number,c?:Character){
 const key=[name,row,col,c?.skin,c?.hairColor].join('|');if(cutouts.has(key))return cutouts.get(key)!;
 const r=name==='legacy-heads'?legacyHeadRects[row][col]:name==='pet-garments'?petGarmentArt.rects[row][col]:(playerArt[name as keyof typeof playerArt].rects[row][col]);
 const out=canvas(r[2],r[3]),ctx=out.getContext('2d')!;
 const flip=col===1&&(name==='heads'||name==='legacy-heads'||name==='dog'&&row===1);
 if(flip){ctx.translate(r[2],0);ctx.scale(-1,1);}
 ctx.drawImage(im,r[0],r[1],r[2],r[3],0,0,r[2],r[3]);ctx.setTransform(1,0,0,1,0,0);
 if(c){
  const p=ctx.getImageData(0,0,out.width,out.height),skin=rgb(c.skin),hair=rgb(c.hairColor);
  for(let i=0;i<p.data.length;i+=4){
   if(p.data[i+3]<8){p.data[i+3]=0;continue;}
   const [r,g,b]=[p.data[i],p.data[i+1],p.data[i+2]];
   const head=name==='heads'||name==='legacy-heads',human=name==='human';
   const y=Math.floor(i/4/out.width)/out.height;
   const skinPixel=(human&&(row===1||row===2||row===5)||head&&col!==2&&y>.39)&&r>150&&g>r*.65&&b>g*.65&&r>b*1.12;
   let target:number[]|undefined,shade=1;
   if(skinPixel&&c.skin!=='#ffe1be'){target=skin;shade=r/255;}
   else if(head&&!skinPixel&&r>g*1.14&&g>b*1.1&&c.hairColor!=='#77452f'){target=hair;shade=Math.min(1.5,r/155);}
   else if(name==='cat'&&!['#f1d37e','#77452f'].includes(c.hairColor)&&r>g*1.14&&g>b*1.14){target=hair;shade=Math.min(1.25,r/185);}
   if(target)for(let j=0;j<3;j++)p.data[i+j]=Math.min(255,Math.round(target[j]*shade));
  }
  ctx.putImageData(p,0,0);
 }
 cutouts.set(key,out);if(cutouts.size>120)cutouts.delete(cutouts.keys().next().value!);return out;
}
function section(im:Art,x:number,y:number,w:number,h:number){const c=canvas(Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));c.getContext('2d')!.drawImage(im,x,y,w,h,0,0,c.width,c.height);return c;}
function at(ctx:CanvasRenderingContext2D,im:Art,x:number,y:number,w:number,h:number){ctx.drawImage(im,x-w/2,y,w,h);}
function bone(ctx:CanvasRenderingContext2D,im:Art,a:number[],b:number[],w:number,hand=false,handOnly=false){
 const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy),h=hand?(length+.7)/.82:length+1.3;
 ctx.save();ctx.translate(a[0],a[1]);ctx.rotate(-Math.atan2(dx,dy));
 if(handOnly)ctx.drawImage(im,0,im.height*.77,im.width,im.height*.23,-w/2,-.6+h*.77,w,h*.23);
 else ctx.drawImage(im,-w/2,-.6,w,h);ctx.restore();
}
function drawHead(ctx:CanvasRenderingContext2D,c:Character,p:Pose,head:Art,hat?:Art){
 const h=p.head,w=h.w,hood=catalogItem(c.hat)?.id==='H09';
 ctx.save();
 if(hat){
  ctx.beginPath();
  if(hood){if(p.back){ctx.restore();return;}ctx.ellipse(h.x+(p.side?5:0),h.y+h.h*.67,p.side?8:10,p.side?9:9.5,0,0,Math.PI*2);}
  else ctx.rect(h.x-19,h.y+h.h*.29,38,40);
  ctx.clip();
 }
 at(ctx,head,h.x,h.y,w,h.h);ctx.restore();
}
function drawHat(ctx:CanvasRenderingContext2D,c:Character,p:Pose,hat?:Art){
 if(!hat)return;const h=p.head,hood=catalogItem(c.hat)?.id==='H09';
 const w=hood?(p.animal?27:31):p.animal?26:30;
 const height=hood?h.h+2:Math.min(23,hat.height/hat.width*w);
 const brim=p.animal&&!p.cat?.30:.47;
 const y=hood?h.y-1:Math.max(1.4,h.y+h.h*brim-height);
 at(ctx,hat,h.x+(p.side&&!hood?1.1:0),y,w,height);
}
function sleeve(ctx:CanvasRenderingContext2D,im:Art,arm:Pose['arms'][number],c:Character,p:Pose){
 const short=['C01','C07'].includes(catalogItem(c.outfit)?.id??''),armor=catalogItem(c.outfit)?.id==='C10';
 const limbScale=playerLimbScale(c),w=(p.animal?(p.cat?5:6.1):short?5.1:armor?6:4.9)*p.width*limbScale;
 // The isolated sleeve artwork has an empty mannequin opening. Only its
 // exterior fabric belongs on a worn sleeve; that dark oval must never cover
 // the continuous arm/foreleg underneath. Fit the fabric to the same bones.
 if(!sleeveFabrics.has(im))sleeveFabrics.set(im,section(im,im.width*.25,im.height*.18,im.width*.5,im.height*(armor?.12:.28)));
 const fabric=sleeveFabrics.get(im)!;
 const tube=(a:number[],b:number[],top:number,bottom:number,cap:boolean,hem:boolean)=>{
  const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy);
  ctx.save();ctx.translate(a[0],a[1]);ctx.rotate(-Math.atan2(dx,dy));
  ctx.beginPath();ctx.moveTo(-top/2,0);
  if(cap)ctx.bezierCurveTo(-top/2,-2,top/2,-2,top/2,0);
  else ctx.lineTo(top/2,0);
  ctx.bezierCurveTo(top/2,length*.4,bottom/2,length*.8,bottom/2,length);
  ctx.quadraticCurveTo(0,length+.45,-bottom/2,length);
  ctx.bezierCurveTo(-bottom/2,length*.8,-top/2,length*.4,-top/2,0);ctx.closePath();
  ctx.save();ctx.clip();
  ctx.drawImage(fabric,-top/2,-1.5,top,length+2.5);
  const shade=ctx.createLinearGradient(-top/2,0,top/2,0);
  shade.addColorStop(0,'rgba(42,30,27,.20)');shade.addColorStop(.3,'rgba(255,255,255,.10)');shade.addColorStop(.65,'rgba(255,255,255,0)');shade.addColorStop(1,'rgba(42,30,27,.22)');
  ctx.fillStyle=shade;ctx.fillRect(-top/2,-2,top,length+3);ctx.restore();
  if(hem){
   // A narrow seam crosses the fabric. The limb remains visible immediately
   // below it, with no opaque cuff interior or detached lower-arm overlay.
   ctx.beginPath();ctx.moveTo(-bottom/2,length-.35);ctx.quadraticCurveTo(0,length+.05,bottom/2,length-.35);
   ctx.strokeStyle=armor?'#b4914b':'rgba(67,51,44,.38)';ctx.lineWidth=armor?.48:.25;ctx.stroke();
   ctx.beginPath();ctx.moveTo(-bottom/2+.15,length-.8);ctx.quadraticCurveTo(0,length-.4,bottom/2-.15,length-.8);
   ctx.strokeStyle='rgba(255,255,255,.3)';ctx.lineWidth=.2;ctx.stroke();
  }
  ctx.restore();
 };
 if(short||armor){
  const reach=p.animal?.94:.68;
  const end=[arm.shoulder[0]+(arm.elbow[0]-arm.shoulder[0])*reach,arm.shoulder[1]+(arm.elbow[1]-arm.shoulder[1])*reach];
  const cuff=(p.animal?(p.cat?3.5:4.3):4.1)*p.width*limbScale;
  tube(arm.shoulder,end,w,cuff,true,true);return;
 }
 // Overlap the two fabric segments at the elbow, with a cuff only at the wrist.
 const middle=arm.elbow,overlap=[middle[0]+(arm.wrist[0]-middle[0])*.08,middle[1]+(arm.wrist[1]-middle[1])*.08];
 tube(arm.shoulder,overlap,w,w*.82,true,false);
 tube(middle,arm.wrist,w*.82,(p.animal?(p.cat?3.4:4.2):3.7)*p.width*limbScale,false,true);
}

export function modularCharacterSheet(c:Character,mode:'world'|'lab'|'portrait'='world'):Promise<Art>{
 const key=JSON.stringify([c,mode]);if(sheets.has(key))return sheets.get(key)!;
 const animal=c.gender==='neutral',limbScale=playerLimbScale(c),headInfo=playerHeadArt(c,0),headName=headInfo.name;
 const names=[...(animal?[c.species]:['human',headName]),...(catalogItem(c.outfit)?['garments',...(animal?['pet-garments']:[])]:[]),...(catalogItem(c.shoes)?['shoes']:[]),...(catalogItem(c.hat)?['hats']:[])];
 const result=Promise.all([Promise.all(names.map(async name=>[name,await image(name)] as const)),loadGear(c)]).then(([entries,gear])=>{
  const columns=mode==='world'?9:1;
  const art=Object.fromEntries(entries),out=canvas(playerFrameSize*columns,playerFrameSize*4),ctx=out.getContext('2d')!;
  ctx.scale(playerFrameSize/64,playerFrameSize/64);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  for(let row=0;row<4;row++){
   const direction=row===0?2:row===2?0:1,bodyName=animal?c.species:'human';
   const bits=Array.from({length:animal?5:6},(_,r)=>part(bodyName,art[bodyName],r,direction,c));
   const head=animal?bits[0]:part(headName,art[headName],headInfo.row,direction,c);
   const outfit=catalogItem(c.outfit),shoes=catalogItem(c.shoes),hat=catalogItem(c.hat);
   const garmentName=animal?'pet-garments':'garments';
   const garment=outfit?.slot==='outfit'?part(garmentName,art[garmentName],Number(outfit.id.slice(1))-1,direction):undefined;
   const armCloth=outfit?.slot==='outfit'?part('garments',art.garments,Number(outfit.id.slice(1))-1,direction+3):undefined;
   const foot=shoes?part('shoes',art.shoes,Number(shoes.assetCode.slice(1))-1,direction):undefined;
   const headwear=hat?part('hats',art.hats,Number(hat.assetCode.slice(1))-1,direction):undefined;
   const upperLeg=animal?bits[3]:direction===1?section(bits[3],0,bits[3].height*.28,bits[3].width,bits[3].height*.72):section(bits[3],0,bits[3].height*.28,bits[3].width*.49,bits[3].height*.72);
   for(let f=0;f<columns;f++){
    const p=playerPose(c,row,mode==='lab'?0:f,mode),t=p.torso;
    ctx.save();ctx.translate(f*64,row*64);ctx.beginPath();ctx.rect(0,0,64,64);ctx.clip();if(p.mirror){ctx.translate(64,0);ctx.scale(-1,1);}
    const drawLeg=(leg:Pose['legs'][number])=>{
     if(animal){bone(ctx,leg.front?bits[2]:bits[3],leg.hip,[leg.ankle[0],leg.bottom-.7],(p.cat?4.5:6)*limbScale*p.width);}
     else{bone(ctx,upperLeg,leg.hip,leg.knee,6.7*p.width);bone(ctx,bits[4],leg.knee,leg.ankle,6.2*p.width);}
     if(foot){
      if(!animal&&shoes?.id==='F02')at(ctx,bits[5],leg.ankle[0]+(p.side?.6:0),leg.bottom-3.2,p.side?6.3:4.8,3.2);
      const high=shoes?.base==='boots',height=animal?(high?3.9:2.6)*(1+(limbScale-1)*.5):high?5.6:p.side?3.8:4.5;
      const w=animal?(p.side?6:4.5)*limbScale*(p.cat?.8:1)*p.width:p.side?7.8:5.7;
      at(ctx,foot,leg.ankle[0]+(p.side?.5:0),leg.bottom-height,w,height);
     }else if(!animal)at(ctx,bits[5],leg.ankle[0]+(p.side?.6:0),leg.bottom-3,p.side?6.3:4.8,3);
    };
    const drawArm=(arm:Pose['arms'][number])=>{
     if(!animal){bone(ctx,bits[1],arm.shoulder,arm.elbow,4.2*p.width);bone(ctx,bits[2],arm.elbow,arm.hand,3.9*p.width,true);}
     if(armCloth)sleeve(ctx,armCloth,arm,c,p);
     paintHandEquipment(ctx,c,p,gear,arm);
     if(!animal&&arm.near&&gear.weapon)bone(ctx,bits[2],arm.elbow,arm.hand,3.9*p.width,true,true);
    };
    const drawTail=()=>{
     ctx.save();ctx.translate(p.tail[0]+(p.cat&&p.back?6:0),p.tail[1]);ctx.rotate((p.cat&&p.back?.38:0)+(f?.09*Math.sin(p.phase):0)*(p.side?1:.5));
     const tw=p.cat?(p.side?12:5.5):p.back?10:14,th=p.cat?(p.back?19:23):p.back?11:16;
     // The tabby's side-view tail root is at the bottom-left of its cutout.
     ctx.drawImage(bits[4],-tw*(p.cat&&p.side?.19:.5),-th+2,tw,th);ctx.restore();
    };
    paintBackEquipment(ctx,c,p,gear);
    if(animal&&!p.back)drawTail();
    const foreground=(leg:Pose['legs'][number])=>animal?(p.side?leg.near:p.back?!leg.front:leg.front):leg.near;
    p.legs.filter(l=>!foreground(l)).forEach(drawLeg);
    if(animal)p.arms.filter(a=>p.back||p.side&&!a.near).forEach(drawArm);
    if(!animal)drawArm(p.arms[0]);
    if(!animal){
     at(ctx,bits[3],32,44.5+p.bob,p.side?10:13.9*p.width,6.7);
     p.legs.filter(l=>l.near).forEach(drawLeg);
    }
    at(ctx,bits[animal?1:0],t.x,t.y,t.w,t.h);
    if(garment){
     const coat=outfit?.id==='C08',armor=outfit?.id==='C10',h=t.h+(animal?0:coat?4:armor?2:0);
     at(ctx,garment,t.x+(animal&&p.side?.8:0),t.y+(animal?.2:.3),t.w+(animal?(p.side?-1:0):1),h);
    }
    paintTorsoEquipment(ctx,c,p,gear);
    if(animal){p.legs.filter(foreground).forEach(drawLeg);if(!p.back)p.arms.filter(a=>!p.side||a.near).forEach(drawArm);}
    else drawArm(p.arms[1]);
    drawHead(ctx,c,p,head,headwear);
    drawHat(ctx,c,p,headwear);
    paintFaceEquipment(ctx,c,p,gear);
    if(animal&&p.back)drawTail();
    ctx.restore();
   }
  }
  return out;
 });
 sheets.set(key,result);result.catch(()=>sheets.delete(key));
 // Four 192px sheets use ~21 MB, including all eight walk phases and four views.
 if(sheets.size>4)sheets.delete(sheets.keys().next().value!);return result;
}
