import {stageArrivalTarget,stageExit,atStageExit} from './stage-space.mjs';
import {worldScale} from './world-scale.mjs';
import {referenceFrames} from './reference-assets.mjs';
import {learningPoints,learningDirections} from './learning-progress.mjs';
import {requiredStageExperiments} from './stage-experiments.mjs';
import {playerDepth} from './player-depth.mjs';
import {gatewayInteriorPoints} from './gateway-interior.mjs';
import {FET_GAME_POINT} from './fet-process.mjs';
import {STAGE_ONE_EXPERIMENT_POINT} from './stage-one-experiment.mjs';
import {stageProps} from './stage-props.mjs';
import {stageNpcCostumes} from './stage-npc-costumes.mjs';
import {canEnterStage,nextGatewayKnock} from './stage-release.mjs';
import {useEffect,useRef} from 'react';
import Phaser from 'phaser';
import {Character,characterSheet,characterFrameColumn,defaultCharacter} from './character';
import {doctorSprite} from './doctor-sprite';
import {merchantSprite} from './merchant-sprite';
import {crystalGuideSprite} from './crystal-guide-sprite';
import {weeklyQuests} from './adventure';
import {mapInfo,stageIndex,stageDefinitions,gatewayLocations,arrivalPoint,stageUnlocked} from './maps.mjs';
import type {Save} from './save';
import {npcLocations,adventureLocations,route,walkable,routeToGateway,stageBookPoint} from './navigation.mjs';
import {readingSourceIds} from './reading-sources.mjs';
import {translationAvailable,translationContentStages,translationLabel} from './translation-availability.mjs';
export function World({activities,supply,onPreview,onProgress,onSupply,rootAccount,releasedStages,translationStages,character,name,completed,area,arrival,destination,active,onTalk,onBook,onTranslation,onExperiment,onMiniGame,onBusy,onTravel,onReleaseStage,onRequestRelock,onEnterStage,onPosition,onError}:{activities:any[];supply:any;onPreview:()=>void;onProgress:()=>void;onSupply:()=>void;rootAccount:boolean;releasedStages:boolean[];translationStages:number[];character:Character;name:string;completed:number[];area:Save['area'];arrival:number|null;destination:number|null;active:boolean;onBook:()=>void;onTranslation:()=>void;onExperiment:()=>void;onMiniGame:()=>void;onBusy:(busy:boolean)=>void;onTravel:()=>void;onReleaseStage:(index:number)=>void;onRequestRelock:(index:number)=>void;onEnterStage:(index:number)=>void;onTalk:(i:number)=>void;onPosition:(x:number,y:number)=>void;onError:(text:string)=>void}){
 const root=useRef<HTMLDivElement>(null),live=useRef({activities,supply,onPreview,onProgress,onSupply,rootAccount,releasedStages,translationStages,character,name,completed,area,arrival,destination,active,onTalk,onBook,onTranslation,onExperiment,onMiniGame,onBusy,onTravel,onReleaseStage,onRequestRelock,onEnterStage,onPosition,onError});live.current={activities,supply,onPreview,onProgress,onSupply,rootAccount,releasedStages,translationStages,character,name,completed,area,arrival,destination,active,onTalk,onBook,onTranslation,onExperiment,onMiniGame,onBusy,onTravel,onReleaseStage,onRequestRelock,onEnterStage,onPosition,onError};
 useEffect(()=>{
 if(!root.current)return;let disposed=false;const info=mapInfo(area),index=stageIndex(area),stage=index>=0?stageDefinitions[index]:null;const places=area==='adventure'?gatewayLocations:stage?[info.npc!]:npcLocations;const names=stage?[weeklyQuests.find(q=>q.id===stage.questId)!.name]:['Dr. 세미','Mr. 모스','Ms. 캐리'];const passable=(x:number,y:number)=>walkable(x,y,area)&&(area!=='village'||y<825);const spawn=arrivalPoint(area,arrival);
 const interact=(i:number)=>{if(area==='village'&&i===2)return;area==='adventure'?live.current.onEnterStage(i):live.current.onTalk(stage?stage.questId:i);};

 class Campus extends Phaser.Scene{
  player?:Phaser.GameObjects.Sprite;playerShadow?:Phaser.GameObjects.Ellipse;label?:Phaser.GameObjects.Text;translationLabel?:Phaser.GameObjects.Text;markers:Phaser.GameObjects.Text[]=[];keys!:Record<string,Phaser.Input.Keyboard.Key>;path:{x:number;y:number}[]=[];pending:number|null=null;dir=2;skinKey='';generation=0;lastUpdate=0;touch={x:0,y:0};destination?:Phaser.GameObjects.Ellipse;busy=false;gate?:Phaser.GameObjects.Image;boat?:Phaser.GameObjects.Image;book?:Phaser.GameObjects.Image;speech?:Phaser.GameObjects.Container;knockIndex=-1;knockCount=0;knockDeadline=0;relockIndex=-1;relockTimer?:Phaser.Time.TimerEvent;relockRing?:Phaser.GameObjects.Graphics;stationLights:any[]=[];progressText?:Phaser.GameObjects.Text;supplyBox?:Phaser.GameObjects.Container;supplyId='';
  preload(){this.load.image('campus',info.image);this.load.image('learning-props','./art-v01-review/learning-props.png');this.load.image('characters','./art-v01-review/characters.png');this.load.spritesheet('journey-props','./journey-props.png',{frameWidth:512,frameHeight:512});if(stage){this.load.image('translation-pc','./translation-pc-v1.webp');this.load.image('experiment-table','./experiment-table-pixel-v1.png');this.load.image('book-table-one','./book-table-one-v1.png');this.load.image('book-table-two','./book-table-two-v1.png');}if(area==='adventure'){for(const stage of stageDefinitions)this.load.image('gateway-'+stage.index,stage.gatewayImage);}this.load.on('loaderror',()=>live.current.onError('맵을 불러오지 못했습니다. 새로고침해 주세요.'));}
  async sprite(c:Character,key:string,x:number,y:number,customSheet?:Promise<HTMLCanvasElement>){const sheet=await (customSheet??characterSheet(c));if(disposed)return;const texture=this.textures.addCanvas(key,sheet)!;const size=sheet.height/4;for(let row=0;row<4;row++)for(let col=0;col<9;col++)texture.add(row*9+col,0,characterFrameColumn(sheet,col)*size,row*size,size,size);return this.add.sprite(x,y,key,18).setOrigin(.5,(c.gender==='neutral'?(c.species==='cat'?55:59):62)/64).setScale((area==='adventure'?worldScale.character.adventure:worldScale.character.local)*64/size).setData('frameRatio',64/size).setDepth(y);}
  create(){
   for(const [key,f] of Object.entries(referenceFrames)){const tex=this.textures.get(f.texture);if(!tex.has(key))tex.add(key,0,f.x,f.y,f.w,f.h);}
   this.add.image(0,0,'campus').setOrigin(0).setDisplaySize(info.width,info.height);this.cameras.main.setBounds(0,0,info.width,info.height);this.cameras.main.setScroll(0,150);this.cameras.main.roundPixels=true;
   const resize=()=>{const w=this.scale.width,h=this.scale.height,mobile=w<700;this.cameras.main.setViewport(0,0,w,h).setZoom(Math.max(w/info.width,h/info.height,mobile?.9:0));};resize();this.scale.on('resize',resize);
   this.destination=this.add.ellipse(768,550,24,12,0xffedb0,.35).setStrokeStyle(2,0xffedb0).setVisible(false).setDepth(900);
   this.keys=this.input.keyboard!.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,E,SPACE',false) as Record<string,Phaser.Input.Keyboard.Key>;
   places.forEach((p,i)=>{if(area==='adventure'){
    const interior=gatewayInteriorPoints(i,p.x,p.y);
    if(interior.length)this.add.graphics().fillStyle(0x090d17,1).fillPoints(interior,true).setDepth(p.y-.1);
    this.add.image(p.x,p.y+8,'gateway-'+i).setOrigin(.5,1).setDisplaySize(112,112).setDepth(p.y);
    this.markers.push(this.caption(p.x,p.y-135,`🔒 Stage ${i+1}.\n${stageDefinitions[i].name}`,15));
    this.markers[i].setInteractive({useHandCursor:true}).on('pointerdown',()=>{
     if(!live.current.active||this.busy||!live.current.rootAccount)return;
     if(!this.player||Math.hypot(this.player.x-p.x,this.player.y-p.y)>=85){this.go(p.x,p.y,null);return;}
     if(!live.current.releasedStages[i])this.knock(i);else this.startRelockHold(i);
    });
    this.add.zone(p.x,p.y-48,100,108).setInteractive({useHandCursor:true}).setDepth(1600).on('pointerdown',()=>{
     if(!live.current.active||this.busy)return;const near=this.player&&Math.hypot(this.player.x-p.x,this.player.y-p.y)<85;
     if(!near){this.go(p.x,p.y,null);return;}
     if(live.current.rootAccount&&live.current.releasedStages[i]){this.startRelockHold(i);return;}
     this.tryGateway(i);
    });return;
   }
   const npcX=p.x+(stage?48:0);
   if(area==='village'||index===0){
    const frame=area==='village'?(i===0?'doctor':i===1?'merchant':'lumi'):'lumi';
    this.add.ellipse(npcX,p.y+1,45,13,0x111523,.22).setDepth(p.y-1);
    const f=referenceFrames[frame],h=worldScale.npcHeight;
    this.add.image(npcX,p.y,'characters',frame).setOrigin(.5,1).setDisplaySize(h*f.w/f.h,h).setDepth(p.y);
   }else{const c={...defaultCharacter,...stageNpcCostumes[index]} as Character;this.sprite(c,'npc-'+i,npcX,p.y).catch(e=>live.current.onError(e.message));}
   this.markers.push(this.add.text(p.x,p.y-109,'!',{fontFamily:'sans-serif',fontStyle:'bold',fontSize:'32px',color:'#ffe895',stroke:'#263145',strokeThickness:6}).setOrigin(.5).setDepth(1500).setVisible(!stage&&!(area==='village'&&i===2)));this.caption(npcX,index===0?p.y-worldScale.npcHeight-24:p.y+(stage?75:20),names[i],stage?14:16);if(area==='village'&&i===2)return;this.add.zone(npcX,p.y-40,100,120).setInteractive({useHandCursor:true}).setDepth(1600).on('pointerdown',()=>{if(live.current.active)this.go(p.x,p.y+20,i);});});
   if(area!=='village')this.caption(info.exit.x,stage?info.exit.y-156:105,stage?'모험 대륙으로':'세미 마을로',17).setInteractive({useHandCursor:true}).on('pointerdown',()=>{if(live.current.active)this.go(info.exit.x,info.exit.y,null);});
   if(area==='village'){
    const bubble=this.add.graphics().fillStyle(0xfff3cf,.98).lineStyle(2,0x795b37).fillRoundedRect(-125,-54,250,70,14).strokeRoundedRect(-125,-54,250,70,14).fillTriangle(-8,16,8,16,0,27);const words=this.add.text(0,-19,'무엇이 궁금하니?\n무엇이든 물어보렴',{fontSize:'17px',color:'#443421',align:'center',lineSpacing:5}).setOrigin(.5);this.speech=this.add.container(800,270,[bubble,words]).setDepth(1600).setVisible(false);
    this.gate=this.add.image(768,843,'journey-props',0).setDisplaySize(200,200).setDepth(850);
    this.boat=this.add.image(768,955,'journey-props',2).setDisplaySize(185,185).setDepth(950);
    this.add.zone(768,812,165,160).setInteractive({useHandCursor:true}).setDepth(1601).on('pointerdown',()=>{if(live.current.active&&!this.busy)this.go(768,795,-1);});
   }
   if(stage)this.createLearningPlaza();
   this.input.on('pointerdown',(p:Phaser.Input.Pointer,objects:unknown[])=>{if(!objects.length&&live.current.active){const point=this.cameras.main.getWorldPoint(p.x,p.y);this.go(point.x,point.y,null);}});
   this.input.on('pointerup',()=>this.finishRelockHold());
   this.game.events.on('talk',()=>{
    if(!this.player||!live.current.active)return;
    if(stage){
     const nearest=Object.entries(learningPoints).find(([key,p])=>Math.hypot(this.player!.x-p.x,this.player!.y-p.y)<115);
     if(nearest){this.activateStation(nearest[0]);return;}
     live.current.onError('학습 공간이나 중앙 진행판을 터치해 다가가세요.');return;
    }
    if(area==='adventure'){
     const supply=live.current.supply;
     if(supply&&!supply.claimed&&Math.hypot(this.player.x-supply.x,this.player.y-supply.y)<100){live.current.onSupply();return;}
     live.current.onError('입장하려면 관문을 직접 터치하세요.');return;
    }
    if(this.player.y>745){this.openGate();return;}
    const i=places.findIndex(p=>Math.hypot(this.player!.x-p.x,this.player!.y-p.y)<110);
    if(i>=0)interact(i);else live.current.onError('NPC를 터치하면 길을 따라 다가갑니다.');
   });
   this.game.events.on('navigate',(id:number)=>{const local=area==='adventure'?stageDefinitions.findIndex(s=>s.questId===id):stage?0:id;const p=places[local];if(p&&live.current.active)this.go(p.x,p.y+(area==='adventure'?0:20),area==='adventure'?null:local);});this.game.events.on('direction',(v:{x:number;y:number})=>{this.touch=v;});this.game.events.on('map-target',(p:{x:number;y:number})=>{if(live.current.active)this.go(p.x,p.y,null);});
  }
  caption(x:number,y:number,text:string,fontSize=18,sequence?:number){
   const label=this.add.text(x,y,text,{resolution:2,fontFamily:'Noto Sans KR, sans-serif',fontSize:fontSize+'px',fontStyle:'bold',color:'#fff2d0',padding:{left:sequence?fontSize+12:4,right:4,top:3,bottom:3},align:'center'}).setOrigin(.5).setDepth(1500);
   const w=label.width+26,h=label.height+9,plate=this.add.graphics().setDepth(1499);
   plate.fillStyle(0x10212d,.92).fillRoundedRect(x-w/2,y-h/2,w,h,h/2);plate.lineStyle(1.5,0xd0ad69,.95).strokeRoundedRect(x-w/2,y-h/2,w,h,h/2);plate.lineStyle(1,0x7e7555,.65).strokeRoundedRect(x-w/2+3,y-h/2+3,w-6,h-6,(h-6)/2);
   // Draw circled numerals explicitly; some Korean webfonts omit U+2460–2464.
   if(sequence){const cx=x-label.width/2+fontSize/2+3;plate.lineStyle(1.5,0xfff2d0,1).strokeCircle(cx,y,fontSize*.43);this.add.text(cx,y,String(sequence),{resolution:2,fontFamily:'sans-serif',fontSize:fontSize*.65+'px',fontStyle:'bold',color:'#fff2d0'}).setOrigin(.5).setDepth(1500);}
   return label;
  }
  prop(key:keyof typeof referenceFrames,x:number,y:number,width:number){const f=referenceFrames[key];return this.add.image(x,y,f.texture,key).setOrigin(.5,1).setDisplaySize(width,width*f.h/f.w).setDepth(y);}
  createLearningPlaza(){
   const center=learningPoints.board;
   if(index!==0){
    const floor=this.add.graphics().setDepth(2),palette=[0x645679,0x53746e,0x566b61,0x80705f,0x9c8258,0x567369,0x627f8b,0x526c82,0x6b637d,0x695b7a,0x5a6b72,0x597682];
    floor.lineStyle(112,0x1b2233,.8);for(const point of [...learningDirections.map(key=>learningPoints[key]),stageExit])floor.lineBetween(center.x,center.y,point.x,point.y);
    floor.lineStyle(96,palette[index],.95);for(const point of [...learningDirections.map(key=>learningPoints[key]),stageExit])floor.lineBetween(center.x,center.y,point.x,point.y);
    floor.fillStyle(palette[index],1).fillEllipse(center.x,center.y,440,330);for(const key of learningDirections){const p=learningPoints[key];floor.fillEllipse(p.x,p.y,265,175);floor.lineStyle(3,0xcec0a0,.5).strokeEllipse(p.x,p.y,250,162);}
    floor.lineStyle(2,0xd5ccba,.3).strokeEllipse(center.x,center.y,410,302).strokeEllipse(center.x,center.y,350,260);
   }
   for(const kind of ['light','shade']){const canvas=document.createElement('canvas');canvas.width=canvas.height=512;const ctx=canvas.getContext('2d')!,gradient=ctx.createRadialGradient(256,256,0,256,256,256);gradient.addColorStop(0,kind==='light'?'rgba(255,236,192,.36)':'rgba(4,12,30,.68)');gradient.addColorStop(.45,kind==='light'?'rgba(247,230,194,.22)':'rgba(4,12,30,.43)');gradient.addColorStop(1,kind==='light'?'rgba(247,230,194,0)':'rgba(4,12,30,0)');ctx.fillStyle=gradient;ctx.fillRect(0,0,512,512);this.textures.addCanvas('learning-'+kind,canvas);}
   const ids=[-5,-2,index===5?-3:-4,-6,0],labels=['예습 퀴즈','낡은 책 읽기','실험 과제','번역 퀴즈','복습 퀴즈'];
   learningDirections.forEach((key,i)=>{
    const p=learningPoints[key],row=live.current.activities[i];
    const shadow=this.add.image(p.x,p.y-20,'learning-shade').setDisplaySize(475,345).setAlpha(.6).setDepth(3);
    const glow=this.add.image(p.x,p.y-20,'learning-light').setDisplaySize(550,410).setAlpha(0).setDepth(4);
    const propWidth=worldScale.props[key as keyof typeof worldScale.props],lanternX=p.x-(key==='review'?126:propWidth/2+28),lampScale=worldScale.props.lantern/36;
    const lantern=this.prop('lantern',lanternX,p.y+2,worldScale.props.lantern).setTint(0x9ba5b9);
    const bulb=this.add.ellipse(lanternX,p.y-62*lampScale,13*lampScale,19*lampScale,0xffe5a5,0).setDepth(p.y+3);
    const label=this.caption(p.x,p.y+34,labels[i]+(!row?.available?' · 없음':''),19,i+1);
    const check=this.add.text(p.x-label.width/2-23,p.y+34,'✓',{resolution:2,fontFamily:'sans-serif',fontSize:'26px',color:'#a4df6c',stroke:'#203b26',strokeThickness:3}).setOrigin(.5).setDepth(1501).setVisible(false);
    let asset:Phaser.GameObjects.Image|undefined;
    if(key==='reading'){
     this.book=asset=this.prop('reading',p.x,p.y-4,worldScale.props.reading);
     if(readingSourceIds(index).length>2){const tex=this.textures.get('learning-props');if(!tex.has('extra-book'))tex.add('extra-book',0,592,146,190,125);this.add.image(p.x+41*worldScale.props.reading/190,p.y-95*worldScale.props.reading/190,'learning-props','extra-book').setDisplaySize(65*worldScale.props.reading/190,43*worldScale.props.reading/190).setDepth(p.y+1);}
    }else if(key==='translation')asset=this.prop('translation',p.x,p.y-4,worldScale.props.translation);
    else if(key==='experiment')asset=this.prop('experiment',p.x,p.y-4,worldScale.props.experiment);
    else if(key==='preview')asset=this.prop('preview',p.x,p.y-4,worldScale.props.preview);
    else if(key==='review')asset=this.prop('reading',p.x-42,p.y-4,worldScale.props.review).setDepth(p.y-1);
    asset?.setTint(0xb0b8cc);
    this.stationLights.push({shadow,glow,bulb,label,check,lantern,asset,complete:false});
    const open=()=>{if(live.current.active&&!this.busy)this.go(p.x,p.y+10,ids[i]);};label.setInteractive({useHandCursor:true}).on('pointerdown',open);
    this.add.zone(p.x+(key==='review'?-42:0),p.y-35,190,170).setInteractive({useHandCursor:true}).setDepth(1601).on('pointerdown',open);
   });
   this.prop('board',center.x,center.y+6,worldScale.props.board);
   this.caption(center.x,center.y+36,'학습 진행판',21);
   this.add.text(center.x,center.y+72,'터치해서 보기',{resolution:2,fontFamily:'Noto Sans KR, sans-serif',fontSize:'16px',fontStyle:'bold',color:'#201827',stroke:'#d6c4d6',strokeThickness:2}).setOrigin(.5).setDepth(1500);
   this.progressText=this.caption(center.x,center.y+104,'0/5 완료',17);
   this.add.zone(center.x,center.y-12,205,240).setInteractive({useHandCursor:true}).setDepth(1602).on('pointerdown',()=>{if(live.current.active&&!this.busy)this.go(center.x,center.y+28,-7);});
  }
  activateStation(key:string){
   const props=live.current,row=props.activities.find(r=>r.id===key);
   if(key!=='board'&&!row?.available){props.onError('이 스테이지에는 해당 활동이 없습니다.');return;}
   if(key==='translation'&&!translationAvailable(area,props.translationStages)){props.onError('이 스테이지의 번역 퀴즈는 준비 중입니다.');return;}
   if(key==='board')props.onProgress();else if(key==='preview')props.onPreview();else if(key==='reading')this.readBook();else if(key==='translation')props.onTranslation();else if(key==='review')props.onTalk(stage!.questId);else if(key==='experiment')index===5?props.onMiniGame():props.onExperiment();
  }
  updatePlaza(){
   const rows=live.current.activities;
   this.stationLights.forEach((light,i)=>{const complete=!!rows[i]?.complete;if(light.complete!==complete){light.complete=complete;this.tweens.add({targets:light.glow,alpha:complete?1:0,duration:this.motion(650)});light.shadow.setAlpha(complete?.05:.6);light.lantern.setTint(complete?0xffffff:0x9ba5b9);light.asset?.setTint(complete?0xffffff:0xb0b8cc);light.bulb.setFillStyle(complete?0xffedbd:0x7b879a,complete?.95:.15);light.check.setVisible(complete);}});
   const available=rows.filter(r=>r.available);this.progressText?.setText(`${available.filter(r=>r.complete).length}/${available.length} 완료`);
  }
  updateSupply(){
   const p=live.current.supply,key=p&&!p.claimed?p.id:'';if(key===this.supplyId)return;this.supplyBox?.destroy();this.supplyBox=undefined;this.supplyId=key;if(!key)return;
   const wood=this.add.graphics();wood.fillStyle(0x704722).fillRoundedRect(-30,-42,60,40,5);wood.fillStyle(0xb98a43).fillRoundedRect(-32,-48,64,18,6);wood.lineStyle(3,0xe2c57f).strokeRoundedRect(-30,-42,60,40,5);wood.fillStyle(0xe1c477).fillRect(-20,-47,6,44).fillRect(14,-47,6,44).fillRect(-5,-26,10,12);
   const label=this.add.text(0,-72,'Mr. 모스의 보급 상자',{fontSize:'16px',color:'#fff0bd',backgroundColor:'#1b2a35ee',padding:{x:8,y:6}}).setOrigin(.5);
   this.supplyBox=this.add.container(p.x,p.y,[wood,label]).setDepth(p.y+4).setSize(175,145).setInteractive({useHandCursor:true}).on('pointerdown',()=>{if(live.current.active&&!this.busy)this.go(p.x,p.y,-8);});
  }
  translationPc(x:number,y:number,label:string){
   const p={x,y};
    this.add.ellipse(p.x,p.y+4,70,20,0x8cdee4,.22).setDepth(p.y-1);
    this.add.image(p.x,p.y+8,'translation-pc').setOrigin(.5,1).setDisplaySize(104,104).setDepth(p.y);
    const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Fixed, interleaved anchors: each glyph only bobs gently in place.
    const letters=[
     {text:'A',x:-30,y:-128},{text:'가',x:-18,y:-106},
     {text:'B',x:6,y:-108},{text:'나',x:-6,y:-130},
     {text:'C',x:18,y:-129},{text:'다',x:30,y:-106}
    ];
    letters.forEach((letter,i)=>{
     const glyph=this.add.text(p.x+letter.x,p.y+letter.y,letter.text,{fontSize:'18px',fontStyle:'bold',color:i%2===0?'#aaf7ff':'#ffe6a3',stroke:'#183247',strokeThickness:3}).setOrigin(.5).setDepth(p.y+1);
     if(!reducedMotion){
      this.tweens.add({targets:glyph,y:glyph.y-(i%3+4),duration:1600+i*170,delay:i*230,yoyo:true,repeat:-1,ease:'Sine.easeInOut'});
     }
    });
    return this.add.text(p.x,p.y-160,label,{fontSize:'16px',color:'#f8edbb',backgroundColor:'#183e49ee',align:'center',padding:{x:10,y:7}}).setOrigin(.5).setDepth(1500);
  }
  experimentTable(x:number,y:number){
   // The same transparent pixel-art bench is used for every stage experiment.
   return this.add.image(x,y,'experiment-table').setOrigin(.5,1).setDisplaySize(110,90).setDepth(y-27);
  }
  go(x:number,y:number,npc:number|null){if(!this.player||this.busy)return;if(area==='village')y=Math.min(y,795);this.path=area==='adventure'&&npc!==null?routeToGateway(this.player.x,this.player.y,npc):route(this.player.x,this.player.y,x,y,area);this.pending=npc;const end=this.path.at(-1);if(end)this.destination?.setPosition(end.x,end.y).setVisible(true);}
  readBook(){
   if(this.busy||!this.book)return;this.busy=true;this.path=[];this.player?.setFrame(this.dir*9);live.current.onBusy(true);
   const texture=this.textures.get('journey-props');if(!texture.has('book-cover'))texture.add('book-cover',0,706,626,127,138);const lifted=this.add.image(this.book.x+14,this.book.y-75,'journey-props','book-cover').setDisplaySize(36,39).setDepth(1800);this.tweens.add({targets:lifted,y:lifted.y-55,scaleX:.65,scaleY:.65,duration:this.motion(450),ease:'Sine.easeOut',onComplete:()=>{lifted.destroy();this.busy=false;live.current.onBusy(false);live.current.onBook();}});
  }
  motion(duration:number){return window.matchMedia('(prefers-reduced-motion: reduce)').matches?1:duration;}
  knock(index:number){
   const next=nextGatewayKnock({index:this.knockIndex,count:this.knockCount,deadline:this.knockDeadline},index,performance.now());this.knockIndex=next.index;this.knockCount=next.count;this.knockDeadline=next.deadline;
   const p=gatewayLocations[index],ring=this.add.circle(p.x,p.y-50,20,0xffdc78,.28).setStrokeStyle(3,0xffdc78).setDepth(1700);this.tweens.add({targets:ring,scale:2.2,alpha:0,duration:this.motion(360),onComplete:()=>ring.destroy()});
   if(!next.released){live.current.onError(`관리자 관문 두드리기 ${this.knockCount}/7`);return;}
   this.knockCount=0;this.knockIndex=-1;live.current.onReleaseStage(index);
  }
  tryGateway(index:number){
   if(!canEnterStage(live.current.completed,index,live.current.rootAccount,live.current.releasedStages[index])){interact(index);return;}
   this.enterGateway(index);
  }
  startRelockHold(index:number){
   this.clearRelockHold();this.relockIndex=index;const p=gatewayLocations[index];this.relockRing=this.add.graphics().setDepth(1750);live.current.onError('관문을 5초 동안 누르면 다시 잠글 수 있습니다. 짧게 누르면 입장합니다.');
   this.relockTimer=this.time.delayedCall(5000,()=>{const selected=this.relockIndex;this.clearRelockHold();if(selected>=0)live.current.onRequestRelock(selected);});
   this.relockRing.lineStyle(5,0xffd87a,.9).strokeCircle(p.x,p.y-50,47);
  }
  finishRelockHold(){const selected=this.relockIndex;if(selected<0)return;this.clearRelockHold();this.tryGateway(selected);}
  clearRelockHold(){this.relockTimer?.remove(false);this.relockTimer=undefined;this.relockRing?.destroy();this.relockRing=undefined;this.relockIndex=-1;}
  enterGateway(index:number){
   if(this.busy||!this.player)return;this.player.setDepth(playerDepth(area,this.player.y));this.busy=true;this.path=[];this.pending=null;this.touch={x:0,y:0};this.destination?.setVisible(false);live.current.onBusy(true);
   const p=gatewayLocations[index],glow=this.add.circle(p.x,p.y-48,36,0xa7f4ff,.22).setStrokeStyle(3,0xffdf8a,.85).setDepth(p.y+1);this.cameras.main.shake(this.motion(180),.002);
   const startScale=this.player.scaleX;this.dir=0;this.tweens.add({targets:glow,scale:2.1,alpha:0,duration:this.motion(1150),ease:'Sine.easeOut'});
   this.tweens.add({targets:this.label,alpha:0,y:p.y-125,duration:this.motion(850)});
   this.tweens.add({targets:this.player,x:p.x,y:p.y-43,scaleX:.16*this.player.getData('frameRatio'),scaleY:.16*this.player.getData('frameRatio'),alpha:0,duration:this.motion(1200),ease:'Sine.easeIn',onUpdate:tween=>{if(this.player)this.player.setFrame(1+Math.floor(tween.progress*10)%8);},onComplete:()=>{glow.destroy();const stillOpen=canEnterStage(live.current.completed,index,live.current.rootAccount,live.current.releasedStages[index]);if(!stillOpen){this.player?.setScale(startScale).setAlpha(1);this.label?.setAlpha(1);this.busy=false;live.current.onBusy(false);interact(index);return;}this.busy=false;live.current.onBusy(false);live.current.onEnterStage(index);}});
  }
  openGate(){
   if(this.busy||!this.player||!this.gate||!this.boat)return;
   if(!live.current.rootAccount&&![0,1,2].every(id=>live.current.completed.includes(id))){live.current.onError('나무 관문이 잠겨 있어요. Dr. 세미의 첫걸음 3개를 완료해 열쇠를 받으세요.');return;}
   this.busy=true;this.path=[];this.pending=null;this.touch={x:0,y:0};live.current.onBusy(true);this.player.setFrame(18);
   const key=this.add.text(this.player.x+28,this.player.y-65,'🗝',{fontSize:'38px',color:'#ffe099'}).setOrigin(.5).setDepth(1800);
   this.tweens.add({targets:key,x:768,y:823,duration:this.motion(600),onComplete:()=>{
    this.tweens.add({targets:key,angle:90,duration:this.motion(450),onComplete:()=>{
     key.destroy();const closed=this.add.image(768,843,'journey-props',0).setDisplaySize(200,200).setDepth(851);this.gate!.setFrame(1);this.tweens.add({targets:closed,alpha:0,duration:this.motion(500),onComplete:()=>closed.destroy()});live.current.onError('찰칵! 나무 관문이 열렸어요. 배에 탑승합니다.');
     // Keep the passenger in front of the hull throughout both walking phases.
     this.player!.setDepth(980);this.boat!.setDepth(979);this.destination?.setVisible(false);
     const walkFrame=()=>{this.player!.setDepth(980).setFrame(19+Math.floor(this.time.now/110)%8);};
     this.tweens.add({targets:this.player,x:768,y:875,delay:this.motion(450),duration:this.motion(700),ease:'Linear',onUpdate:walkFrame,onComplete:()=>{
      // Walk from the stern onto the deck; shrink continuously, without a landing snap.
      this.tweens.add({targets:this.player,x:768,y:965,scaleX:.92*this.player!.getData('frameRatio'),scaleY:.92*this.player!.getData('frameRatio'),duration:this.motion(850),ease:'Sine.easeInOut',onUpdate:walkFrame,onComplete:()=>{
      this.player!.setDepth(980).setFrame(18);this.label?.setAlpha(.75).setDepth(981);this.boat!.setDepth(979);this.gate!.setDepth(850);
      const wakes=[0,1,2].map(i=>this.add.ellipse(768,974+i*9,80+i*34,14+i*4,0xc7f4ff,.42-i*.08).setStrokeStyle(2,0xe5fbff,.55).setDepth(978));
      const foam=[this.add.circle(704,970,8,0xe5fbff,.65),this.add.circle(832,970,8,0xe5fbff,.65)].map(v=>v.setDepth(978));
      this.tweens.add({targets:this.boat,angle:{from:-2,to:2},duration:this.motion(520),yoyo:true,repeat:6,ease:'Sine.easeInOut'});
      this.tweens.add({targets:wakes,scaleX:1.35,alpha:.12,duration:this.motion(850),yoyo:true,repeat:3,ease:'Sine.easeOut'});
      this.tweens.add({targets:foam,scale:1.8,alpha:.15,duration:this.motion(650),yoyo:true,repeat:4});
      live.current.onError('물살을 가르며 모험 대륙으로 출항합니다!');this.cameras.main.shake(this.motion(240),.0015);
      this.tweens.add({targets:[this.boat,this.player,this.label,...wakes,...foam].filter(Boolean),y:'+=450',duration:this.motion(4200),ease:'Sine.easeInOut',onComplete:()=>{live.current.onBusy(false);live.current.onTravel();}});
      }});
     }});
    }});
   }});
  }
  update(time:number,delta:number){
   const props=live.current,next=JSON.stringify(props.character);
   if(this.relockRing&&this.relockTimer&&this.relockIndex>=0){const p=gatewayLocations[this.relockIndex],progress=this.relockTimer.getProgress();this.relockRing.clear().lineStyle(7,0xffd87a,.95).beginPath().arc(p.x,p.y-50,48,-Math.PI/2,-Math.PI/2+Math.PI*2*progress,false).strokePath();}
   if(next!==this.skinKey){this.skinKey=next;const token=++this.generation;this.sprite(props.character,'player-'+token,this.player?.x??spawn.x,this.player?.y??spawn.y).then(sprite=>{if(!sprite)return;if(token!==this.generation){const key=sprite.texture.key;sprite.destroy();this.textures.remove(key);return;}const entering=!this.player;const previousKey=this.player?.texture.key;this.player?.destroy();if(previousKey)this.textures.remove(previousKey);this.player=sprite.setDepth(playerDepth(area,sprite.y));if(entering&&area==='adventure'){if(destination!==null){this.path=routeToGateway(sprite.x,sprite.y,destination);this.pending=null;}else if(arrival===null)this.go(768,330,null);}if(entering&&stage){this.dir=0;this.go(stageArrivalTarget.x,stageArrivalTarget.y,null);}if(!this.playerShadow)this.playerShadow=this.add.ellipse(sprite.x,sprite.y,24,7,0x111523,.24);this.cameras.main.startFollow(sprite,true,.12,.12);if(!this.label)this.label=this.add.text(0,0,'',{fontSize:'17px',color:'#fff9e4',backgroundColor:'#223644bb',padding:{x:7,y:3}}).setOrigin(.5);}).catch(e=>props.onError(e.message));}
   if(!this.player)return;this.playerShadow?.setPosition(this.player.x,this.player.y+1).setDisplaySize(this.player.displayWidth*.26,this.player.displayWidth*.075).setDepth(this.player.depth-.5).setAlpha(this.player.alpha*.24);const tutorialDone=[0,1,2].every(id=>props.completed.includes(id));this.speech?.setVisible(tutorialDone);if(area==='village')this.markers[0]?.setVisible(!tutorialDone);this.markers.forEach((m,i)=>m.setText(area==='adventure'?(!props.releasedStages[i]?'🔐 ':props.completed.includes(stageDefinitions[i].questId)?'✓ ':stageUnlocked(props.completed,i)?'':'🔒 ')+`Stage ${i+1}.\n${stageDefinitions[i].name}`:stage?(props.completed.includes(stage.questId)?'✓':'!'):i===0?([0,1,2].every(q=>props.completed.includes(q))?'✓':'!'):i===1?'$':'◈'));
   if(stage)this.markers.forEach(m=>m.setVisible(false));
   this.label?.setPosition(this.player.x,this.player.y-108).setText(props.name).setDepth(1600).setVisible(false);
   if(stage)this.updatePlaza();if(area==='adventure')this.updateSupply();
   if(stage&&this.translationLabel){const translationText=translationLabel(area,props.translationStages);if(this.translationLabel.text!==translationText)this.translationLabel.setText(translationText);}
   if(this.busy)return;
   if(!props.active){this.path=[];this.pending=null;this.touch={x:0,y:0};this.keys&&Object.values(this.keys).forEach(k=>k.reset());this.player.setFrame(this.dir*9);this.destination?.setVisible(false);return;}
   const k=this.keys;if(!k)return;let dx=Number(k.D.isDown||k.RIGHT.isDown)-Number(k.A.isDown||k.LEFT.isDown)+this.touch.x,dy=Number(k.S.isDown||k.DOWN.isDown)-Number(k.W.isDown||k.UP.isDown)+this.touch.y;
   const manual=!!(dx||dy);if(manual){this.path=[];this.pending=null;}else if(this.path.length){dx=this.path[0].x-this.player.x;dy=this.path[0].y-this.player.y;}
   const len=Math.hypot(dx,dy),step=manual?Math.min(delta,40)*.19:Math.min(len,Math.min(delta,40)*.19);let moving=false;
   if(len>.1){this.dir=Math.abs(dx)>Math.abs(dy)?dx>0?3:1:dy>0?2:0;const nx=this.player.x+dx/len*step,ny=this.player.y+dy/len*step;if(passable(nx,ny)){this.player.setPosition(nx,ny);moving=true;}else if(manual){if(passable(nx,this.player.y))this.player.x=nx;if(passable(this.player.x,ny))this.player.y=ny;}else this.path=[];if(!manual&&len<=step+1)this.path.shift();}
   if(!this.path.length){
    this.destination?.setVisible(false);
    if(this.pending!==null){const i=this.pending;this.pending=null;
     if(i===-1){if(this.player.y>750)this.openGate();}
     else if(i===-8){const p=props.supply;if(p&&Math.hypot(this.player.x-p.x,this.player.y-p.y)<100)props.onSupply();}
     else if(stage){const key=i===-2?'reading':i===-3||i===-4?'experiment':i===-5?'preview':i===-6?'translation':i===-7?'board':'review';const p=learningPoints[key];if(Math.hypot(this.player.x-p.x,this.player.y-p.y)<110)this.activateStation(key);}
     else if(places[i]&&Math.hypot(this.player.x-places[i].x,this.player.y-places[i].y)<100)interact(i);
    }
   }
   const exiting=stage?atStageExit(this.player.x,this.player.y):area==='adventure'&&this.player.y<info.exit.y+30&&Math.abs(this.player.x-info.exit.x)<60;
   if(exiting){this.player.y=stage?info.exit.y-100:info.exit.y+100;this.path=[];props.onTravel();}

   this.player.setDepth(playerDepth(area,this.player.y)).setFrame(this.dir*9+(moving?1+Math.floor(time/110)%8:0));
   if(time-this.lastUpdate>160){props.onPosition(this.player.x,this.player.y);this.lastUpdate=time;}
   if(Phaser.Input.Keyboard.JustDown(k.E)||Phaser.Input.Keyboard.JustDown(k.SPACE))this.game.events.emit('talk');
  }
 }
 const game=new Phaser.Game({type:Phaser.AUTO,parent:root.current,backgroundColor:'#131e2c',scene:Campus,pixelArt:false,antialias:true,scale:{mode:Phaser.Scale.RESIZE,width:root.current.clientWidth,height:root.current.clientHeight},input:{activePointers:3}});
 const listeners=[['lab-talk','talk'],['lab-navigate','navigate'],['lab-direction','direction'],['lab-map-target','map-target']].map(([dom,event])=>{const fn=(e:Event)=>game.events.emit(event,(e as CustomEvent).detail);window.addEventListener(dom,fn);return {dom,fn};});
 return()=>{disposed=true;listeners.forEach(({dom,fn})=>window.removeEventListener(dom,fn));game.destroy(true);};
 },[area]);
 return <div ref={root} className="world" role="application" aria-label="세미 월드. 맵 터치로 이동하고 NPC 터치로 대화합니다."/>;
}
