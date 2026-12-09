// The sole attachment coordinate system for world, inventory and lab renderers.
// Coordinates are logical 64px; artwork is rendered at 3x resolution.
import {headGeometry,faceGeometry} from './player-head-fit.mjs';
export const playerFrameSize=192;
export const playerFrameCount=9; // idle + eight distinct walking poses
export const playerFeet=c=>c.gender==='neutral'?(c.species==='cat'?55:59):62;
// Keep pet limbs, cuffs, footwear and wrist equipment fitted to one build.
export const playerLimbScale=c=>c.gender==='neutral'?(c.species==='cat'?1.5:1.4):1;
export function playerPose(c,row=2,frame=0,mode='world'){
 const animal=c.gender==='neutral',cat=c.species==='cat',side=row===1||row===3,back=row===0;
 const phase=frame?((frame-1)/8)*Math.PI*2:0,walk=frame!==0;
 const stride=walk?Math.sin(phase):0,bob=walk?-.35*(1-Math.cos(phase*2)):0;
 const width=(c.body==='agile'?.92:1)*(c.gender==='female'?.95:1);
 const direction=back?2:side?1:0,mirror=row===1,feet=playerFeet(c);
 if(!animal){
  const torso={x:32,y:32.8+bob,w:(side?10.5:15.5)*width,h:14.8};
  const headShape=({bangs:[10,25],bob:[10.2,24.8],bangslong:[9,30.6],afro:[10,25],curly_long:[8.5,29]})[c.hair]??[8.5,27];
  const head=headGeometry(c,direction,headShape[0]+bob,headShape[1]);
  const arm=(sign,near)=>{
   const sway=stride*(near?-1:1),x=32+(side?(near?1:-1):sign*8.1*width);
   const shoulder=[x,35.2+bob];
   const elbow=[x+(side?sway*3.3:sign*.6),41.2+bob-(side?Math.abs(sway)*.3:Math.max(0,sway)*.7)];
   const hand=[x+(side?sway*5.9:sign*1.1),47.5+bob-(side?Math.abs(sway)*1.2:Math.max(0,sway)*1.25)];
   if(mode==='lab'){elbow[0]=32+sign*7.8*width;elbow[1]=42.5;hand[0]=32+sign*10.2*width;hand[1]=43.8;}
   const wrist=[hand[0]-(hand[0]-elbow[0])*.2,hand[1]-(hand[1]-elbow[1])*.2];
   return {shoulder,elbow,hand,wrist,near,sign};
  };
  const legs=[-1,1].map((sign,i)=>{
   const swing=stride*sign,hip=[32+(side?(i?1:-1):sign*3.4*width),46.3+bob];
   // Lift during the forward swing; the rearward-moving foot stays planted.
   const lift=walk?Math.max(0,Math.cos(phase)*sign)*2:0;
   const ankle=[hip[0]+(side?swing*5.3:sign*.1+swing*.35),59.8-lift];
   const knee=[hip[0]+(side?swing*2.6:0),52.7-lift*.65+bob*.3];
   return {hip,knee,ankle,bottom:feet-lift,near:i===1,sign,front:false};
  });
  return {animal,cat,side,back,direction,mirror,feet,bob,width,head,torso,arms:[arm(-1,false),arm(1,true)],legs,tail:[0,0],phase,frame,mode};
 }
 const head=headGeometry(c,direction,(cat?23.5:24)+bob,cat?22:23,side?43:32);
 const torso={x:side?29:32,y:(cat?35:37)+bob,w:(side?27:19)*width,h:cat?14.5:16};
 const legs=[];
 for(const near of [false,true])for(const front of [false,true]){
  // Diagonal fore/hind pairs move together, with alternating contact and lift.
  const swing=stride*(front===near?1:-1),lift=walk?Math.max(0,Math.cos(phase)*(front===near?1:-1))*(cat?1.6:1.4):0;
  const x=side?(front?39:20)+(near?1:-1):32+(near?1:-1)*(front?(cat?6.5:7.1):6.6)*width;
  const hip=[x,torso.y+(front?(side?6:4.2):8)];
  const ankle=[x+(side?swing*3.8:swing*.25),feet-1.6-lift-(side?0:(back?!front:front)?0:2)];
  if(mode==='lab'&&front){hip[0]=32+(near?1:-1)*7.3;hip[1]=torso.y+3;ankle[0]=32+(near?1:-1)*11;ankle[1]=torso.y+12;}
  legs.push({hip,knee:[(hip[0]+ankle[0])/2,(hip[1]+ankle[1])/2],ankle,bottom:ankle[1]+1.6,near,front,sign:near?1:-1});
 }
 const arms=legs.filter(l=>l.front).map(l=>({shoulder:l.hip,elbow:l.knee,hand:l.ankle,wrist:[l.ankle[0],l.ankle[1]-1.4],near:l.near,sign:l.sign}));
 return {animal,cat,side,back,direction,mirror,feet,bob,width,head,torso,arms,legs,tail:[side?17:back?32:41,torso.y+(back?12:6)],phase,frame,mode};
}

export function playerFace(c,row=2,frame=0,mode='world'){
 const p=playerPose(c,row,frame,mode),h=p.head,fit=faceGeometry(c,p);
 const transform=x=>p.mirror?64-x:x;
 const points=fit.points.map(([x,y])=>[transform(x),y]).sort((a,b)=>a[0]-b[0]);
 return {...fit,points,temples:fit.temples.map(([x,y])=>[transform(x),y]),eyes:points.map(p=>p[0]),y:points.reduce((s,p)=>s+p[1],0)/points.length,lens:fit.rx*2,bandX:transform(h.x)-h.w*.34,bandY:h.y+h.h*.43,bandWidth:h.w*.68};
}

// Tools replace only conflicting slots in the temporary preview, never the save.
export function labPreviewCharacter(character,prepared){
 const accessory=character.accessory;
 const wristConflict=prepared.includes('A03')&&['A03','A05'].includes(accessory);
 const faceConflict=prepared.includes('A04')&&['A01','A04'].includes(accessory);
 return {...character,weapon:prepared.some(id=>id==='T09'||id==='T06')?'none':character.weapon,accessory:wristConflict||faceConflict?'none':accessory};
}
