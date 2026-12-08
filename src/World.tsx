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
import {Character,characterSheet,defaultCharacter} from './character';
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
 if(!root.current)return;let disposed=false;const info=mapInfo(area),index=stageIndex(area),stage=index>=0?stageDefinitions[index]:null;const places=area==='adventure'?gatewayLocations:stage?[info.npc!]:npcLocations;const names=stage?[weeklyQuests.find(q=>q.id===stage.questId)!.name]:['길잡이 Dr. 세미','Mr. 모스','결정 동굴 안내자'];const passable=(x:number,y:number)=>walkable(x,y,area)&&(area!=='village'||y<825);const spawn=arrivalPoint(area,arrival);
 const interact=(i:number)=>{if(area==='village'&&i===2)return;area==='adventure'?live.current.onEnterStage(i):live.current.onTalk(stage?stage.questId:i);};

 class Campus extends Phaser.Scene{
  player?:Phaser.GameObjects.Sprite;label?:Phaser.GameObjects.Text;translationLabel?:Phaser.GameObjects.Text;markers:Phaser.GameObjects.Text[]=[];keys!:Record<string,Phaser.Input.Keyboard.Key>;path:{x:number;y:number}[]=[];pending:number|null=null;dir=2;skinKey='';generation=0;lastUpdate=0;touch={x:0,y:0};destination?:Phaser.GameObjects.Ellipse;busy=false;gate?:Phaser.GameObjects.Image;boat?:Phaser.GameObjects.Image;book?:Phaser.GameObjects.Image;speech?:Phaser.GameObjects.Container;knockIndex=-1;knockCount=0;knockDeadline=0;relockIndex=-1;relockTimer?:Phaser.Time.TimerEvent;relockRing?:Phaser.GameObjects.Graphics;stationLights:any[]=[];progressText?:Phaser.GameObjects.Text;supplyBox?:Phaser.GameObjects.Container;supplyId='';
  preload(){this.load.image('campus',info.image);this.load.spritesheet('journey-props','./journey-props.png',{frameWidth:512,frameHeight:512});if(stage){this.load.image('translation-pc','./translation-pc-v1.webp');this.load.image('experiment-table','./experiment-table-pixel-v1.png');this.load.image('book-table-one','./book-table-one-v1.png');this.load.image('book-table-two','./book-table-two-v1.png');}if(area==='adventure'){for(const stage of stageDefinitions)this.load.image('gateway-'+stage.index,stage.gatewayImage);}this.load.on('loaderror',()=>live.current.onError('맵을 불러오지 못했습니다. 새로고침해 주세요.'));}
  async sprite(c:Character,key:string,x:number,y:number,customSheet?:Promise<HTMLCanvasElement>){const sheet=await (customSheet??characterSheet(c));if(disposed)return;const texture=this.textures.addCanvas(key,sheet)!;for(let row=0;row<4;row++)for(let col=0;col<9;col++)texture.add(row*9+col,0,col*64,row*64,64,64);return this.add.sprite(x,y,key,18).setOrigin(.5,.95).setScale(1.7).setDepth(y);}
  create(){
   this.add.image(0,0,'campus').setOrigin(0).setDisplaySize(info.width,info.height);this.cameras.main.setBounds(0,0,info.width,info.height);this.cameras.main.setScroll(0,150);this.cameras.main.roundPixels=true;
   const resize=()=>{const w=this.scale.width,h=this.scale.height;this.cameras.main.setZoom(w<700?1.15:Math.max(w/info.width,h/info.height));};resize();this.scale.on('resize',resize);
   this.destination=this.add.ellipse(768,550,24,12,0xffedb0,.35).setStrokeStyle(2,0xffedb0).setVisible(false).setDepth(900);
   this.keys=this.input.keyboard!.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,E,SPACE',false) as Record<string,Phaser.Input.Keyboard.Key>;
   places.forEach((p,i)=>{if(area==='adventure'){
    const interior=gatewayInteriorPoints(i,p.x,p.y);
    if(interior.length)this.add.graphics().fillStyle(0x090d17,1).fillPoints(interior,true).setDepth(p.y-.1);
    this.add.image(p.x,p.y+8,'gateway-'+i).setOrigin(.5,1).setDisplaySize(112,112).setDepth(p.y);
    this.markers.push(this.add.text(p.x,p.y-113,`Stage ${i+1}.\n${stageDefinitions[i].name}`,{fontSize:'16px',color:'#fff3c3',backgroundColor:'#163e49dd',align:'center',padding:{x:7,y:6}}).setOrigin(.5,1).setDepth(1500));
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
   if(area==='village'&&i===0)doctorSprite().then(canvas=>{if(disposed)return;this.textures.addCanvas('dr-silicon',canvas);this.add.image(p.x,p.y,'dr-silicon').setOrigin(.5,.95).setScale(1.7).setDepth(p.y);}).catch(e=>live.current.onError(e.message));
   else{const c={...defaultCharacter,...(stage?stageNpcCostumes[index]:{gender:i===2?'female':'male',body:i===1?'sturdy':'agile',hair:i===0?'bangs':i===1?'bedhead':'bob',hairColor:i===0?'#dae0e5':i===1?'#77452f':'#b298d1',outfitColor:i===0?'#e6e9e5':i===1?'#438674':'#695c98'})} as Character;this.sprite(c,'npc-'+i,p.x,p.y,area==='village'?(i===1?merchantSprite():i===2?crystalGuideSprite():undefined):undefined).catch(e=>live.current.onError(e.message));}
   this.markers.push(this.add.text(p.x,p.y-109,'!',{fontFamily:'sans-serif',fontStyle:'bold',fontSize:'32px',color:'#ffe895',stroke:'#263145',strokeThickness:6}).setOrigin(.5).setDepth(1500).setVisible(!stage&&!(area==='village'&&i===2)));this.add.text(p.x,p.y+(stage?80:5),names[i],{fontSize:'16px',color:'#fff8dd',backgroundColor:'#152c36cc',padding:{x:8,y:4}}).setOrigin(.5,0).setDepth(1500);if(area==='village'&&i===2)return;this.add.zone(p.x,p.y-40,100,120).setInteractive({useHandCursor:true}).setDepth(1600).on('pointerdown',()=>{if(live.current.active)this.go(p.x,p.y+20,i);});});
   if(area==='village')for(const t of [{x:230,y:420,text:'도너 상점'},{x:1330,y:485,text:'실리콘 결정 동굴'}])this.add.text(t.x,t.y,t.text,{fontSize:'20px',color:'#fff4d4',stroke:'#1a3547',strokeThickness:6}).setOrigin(.5).setDepth(1500);
   this.add.text(info.exit.x,area==='village'?725:135,area==='village'?'↓ 나무 관문 · 터치해서 열기':stage?'↑ 모험 대륙으로 돌아가기':'↑ 세미 마을로 돌아가기',{fontSize:'18px',color:'#fff4d4',backgroundColor:'#193d43dd',padding:{x:12,y:10}}).setOrigin(.5).setDepth(1500).setInteractive().on('pointerdown',()=>{if(live.current.active)this.go(info.exit.x,area==='village'?795:info.exit.y,null);});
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
  createLearningPlaza(){
   const center=learningPoints.board;
   if(index!==0){
    const floor=this.add.graphics().setDepth(2);
    const palette=[0x645679,0x53746e,0x566b61,0x80705f,0x9c8258,0x567369,0x627f8b,0x526c82,0x6b637d,0x695b7a,0x5a6b72,0x597682];
    floor.lineStyle(112,0x1b2233,.8);
    for(const point of [learningPoints.preview,learningPoints.reading,learningPoints.experiment,learningPoints.translation,learningPoints.review,{x:768,y:90}])floor.lineBetween(center.x,center.y,point.x,point.y);
    floor.lineStyle(96,palette[index],.95);
    for(const point of [learningPoints.preview,learningPoints.reading,learningPoints.experiment,learningPoints.translation,learningPoints.review,{x:768,y:90}])floor.lineBetween(center.x,center.y,point.x,point.y);
    floor.fillStyle(palette[index],1).fillEllipse(center.x,center.y,440,330);
    for(const key of learningDirections){const p=learningPoints[key];floor.fillEllipse(p.x,p.y,265,175);floor.lineStyle(3,0xcec0a0,.5).strokeEllipse(p.x,p.y,250,162);}
    floor.lineStyle(2,0xd5ccba,.3).strokeEllipse(center.x,center.y,410,302).strokeEllipse(center.x,center.y,340,248);
   }
   const light=document.createElement('canvas');light.width=light.height=512;const ctx=light.getContext('2d')!;
   const glow=ctx.createRadialGradient(256,256,0,256,256,256);glow.addColorStop(0,'rgba(255,244,213,0.45)');glow.addColorStop(.4,'rgba(247,230,194,0.26)');glow.addColorStop(1,'rgba(247,230,194,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,512,512);this.textures.addCanvas('learning-light',light);
   const ids=[-5,-2,index===5?-3:-4,-6,0],labels=['① 예습 퀴즈','② 낡은 책 읽기','③ 실험 과제','④ 번역 퀴즈','⑤ 복습 퀴즈'];
   learningDirections.forEach((key,i)=>{
    const p=learningPoints[key],row=live.current.activities[i];
    const shadow=this.add.ellipse(p.x,p.y-24,290,180,0x0a1529,.22).setDepth(3);
    const glow=this.add.image(p.x,p.y-15,'learning-light').setDisplaySize(520,380).setAlpha(0).setDepth(4);
    const lantern=this.add.graphics().setDepth(p.y+1);const x=p.x-96,y=p.y-45;
    lantern.fillStyle(0x171c29).fillRect(x-3,y-30,6,64);lantern.fillStyle(0x76603e).fillEllipse(x,y+35,28,8);lantern.fillStyle(0x252c36).fillRoundedRect(x-13,y-35,26,36,5);lantern.lineStyle(2,0xb39a64,.9).strokeRoundedRect(x-13,y-35,26,36,5);lantern.fillStyle(0x51432f).fillTriangle(x-17,y-36,x+17,y-36,x,y-49);
    const bulb=this.add.ellipse(x,y-18,17,25,0xffe5a5,0).setDepth(p.y+2);
    const label=this.add.text(p.x,p.y+30,labels[i]+(!row?.available?' · 없음':''),{fontSize:'19px',fontStyle:'bold',color:'#f7ebca',backgroundColor:'#121e2dee',padding:{x:14,y:8}}).setOrigin(.5).setDepth(1500);
    const check=this.add.text(p.x-label.width/2-25,p.y+30,'✓',{fontSize:'26px',color:'#9fe276',stroke:'#102c20',strokeThickness:3}).setOrigin(.5).setDepth(1501).setVisible(false);
    this.stationLights.push({shadow,glow,bulb,label,check,complete:false});
    if(key==='reading'){
     const books=readingSourceIds(index).length;this.book=this.add.image(p.x,p.y,'book-table-'+(books>1?'two':'one')).setOrigin(.5,1).setDisplaySize(135,120).setDepth(p.y);
     if(books>2){const third=this.add.graphics().setDepth(p.y+1);third.fillStyle(0x452938).fillRoundedRect(p.x-10,p.y-69,27,42,3);third.lineStyle(2,0xd4af69).strokeRoundedRect(p.x-10,p.y-69,27,42,3);third.lineBetween(p.x-5,p.y-59,p.x+12,p.y-59);}
    }else if(key==='translation')this.add.image(p.x,p.y,'translation-pc').setOrigin(.5,1).setDisplaySize(116,116).setDepth(p.y);
    else if(key==='experiment'){
     if(index===0){const kit=this.add.graphics().setDepth(p.y);kit.fillStyle(0x49342c).fillRoundedRect(p.x-65,p.y-50,130,38,5);kit.fillStyle(0x896846).fillRoundedRect(p.x-70,p.y-72,140,34,6);kit.lineStyle(3,0xb7bcc5);for(let j=0;j<5;j++)kit.lineBetween(p.x-44+j*20,p.y-60,p.x-24+j*20,p.y-48);for(let j=0;j<6;j++){kit.fillStyle(0x434d64).fillCircle(p.x-47+j*19,p.y-58+(j%2)*10,9);kit.fillStyle(0xa6aebe).fillCircle(p.x-49+j*19,p.y-61+(j%2)*10,5);}this.add.text(p.x+40,p.y-87,'Si',{fontSize:'19px',color:'#e6e9ee',backgroundColor:'#28384b',padding:{x:6,y:4}}).setDepth(p.y+1);}
     else this.experimentTable(p.x,p.y);
    }else if(key==='preview'){
     const desk=this.add.graphics().setDepth(p.y);desk.fillStyle(0x433128).fillRect(p.x-53,p.y-30,12,30).fillRect(p.x+41,p.y-30,12,30);desk.fillStyle(0x926942).fillRoundedRect(p.x-67,p.y-49,134,26,5);desk.fillStyle(0x695036).fillRoundedRect(p.x-32,p.y-120,64,73,5);desk.lineStyle(3,0xc5a26d).strokeRoundedRect(p.x-32,p.y-120,64,73,5);desk.fillStyle(0xd6c7a2).fillRect(p.x-25,p.y-112,50,57);this.add.text(p.x,p.y-86,'?',{fontSize:'39px',color:'#524369'}).setOrigin(.5).setDepth(p.y+1);
    }
    const open=()=>{if(live.current.active&&!this.busy)this.go(p.x,p.y+10,ids[i]);};label.setInteractive({useHandCursor:true}).on('pointerdown',open);
    if(key!=='review')this.add.zone(p.x,p.y-35,155,150).setInteractive({useHandCursor:true}).setDepth(1601).on('pointerdown',open);
   });
   const pedestal=this.add.graphics().setDepth(center.y);
   pedestal.fillStyle(0x131b2a,.45).fillEllipse(center.x,center.y+17,140,35);pedestal.fillStyle(0x363445).fillRoundedRect(center.x-55,center.y-33,110,51,9);pedestal.lineStyle(3,0xbaa16c).strokeRoundedRect(center.x-55,center.y-33,110,51,9);pedestal.fillStyle(0x856944).fillRoundedRect(center.x-68,center.y-53,136,29,9);pedestal.fillStyle(0x25384b).fillRoundedRect(center.x-48,center.y-98,96,60,5);pedestal.lineStyle(3,0xcdb87d).strokeRoundedRect(center.x-48,center.y-98,96,60,5);pedestal.fillStyle(0xd9d5b9).fillRect(center.x-39,center.y-89,78,40);pedestal.lineStyle(1,0x64717a,.5);for(let i=0;i<5;i++)pedestal.lineBetween(center.x-32,center.y-82+i*7,center.x+31,center.y-82+i*7);
   this.add.text(center.x,center.y+42,'학습 진행판',{fontSize:'22px',fontStyle:'bold',color:'#ffedbc',backgroundColor:'#172333ee',padding:{x:12,y:7}}).setOrigin(.5).setDepth(1500);
   this.progressText=this.add.text(center.x,center.y+82,'터치해서 보기',{fontSize:'17px',color:'#f4e8ca',backgroundColor:'#182538dd',padding:{x:8,y:5},align:'center'}).setOrigin(.5).setDepth(1500);
   this.add.zone(center.x,center.y-12,180,210).setInteractive({useHandCursor:true}).setDepth(1602).on('pointerdown',()=>{if(live.current.active&&!this.busy)this.go(center.x,center.y+28,-7);});
  }
  activateStation(key:string){
   const props=live.current,row=props.activities.find(r=>r.id===key);
   if(key!=='board'&&!row?.available){props.onError('이 스테이지에는 해당 활동이 없습니다.');return;}
   if(key==='translation'&&!translationAvailable(area,props.translationStages)){props.onError('이 스테이지의 번역 퀴즈는 준비 중입니다.');return;}
   if(key==='board')props.onProgress();else if(key==='preview')props.onPreview();else if(key==='reading')this.readBook();else if(key==='translation')props.onTranslation();else if(key==='review')props.onTalk(stage!.questId);else if(key==='experiment')index===5?props.onMiniGame():props.onExperiment();
  }
  updatePlaza(){
   const rows=live.current.activities;
   this.stationLights.forEach((light,i)=>{const complete=!!rows[i]?.complete;if(light.complete!==complete){light.complete=complete;this.tweens.add({targets:light.glow,alpha:complete?1:0,duration:this.motion(650)});light.shadow.setAlpha(complete?.03:.22);light.bulb.setFillStyle(complete?0xffedbd:0x7b879a,complete?.95:.15);light.check.setVisible(complete);}});
   const available=rows.filter(r=>r.available);this.progressText?.setText(`터치해서 보기 · ${available.filter(r=>r.complete).length}/${available.length} 완료`);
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
   this.tweens.add({targets:this.player,x:p.x,y:p.y-43,scaleX:.16,scaleY:.16,alpha:0,duration:this.motion(1200),ease:'Sine.easeIn',onUpdate:tween=>{if(this.player)this.player.setFrame(1+Math.floor(tween.progress*10)%8);},onComplete:()=>{glow.destroy();const stillOpen=canEnterStage(live.current.completed,index,live.current.rootAccount,live.current.releasedStages[index]);if(!stillOpen){this.player?.setScale(startScale).setAlpha(1);this.label?.setAlpha(1);this.busy=false;live.current.onBusy(false);interact(index);return;}this.busy=false;live.current.onBusy(false);live.current.onEnterStage(index);}});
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
      this.tweens.add({targets:this.player,x:768,y:965,scaleX:.92,scaleY:.92,duration:this.motion(850),ease:'Sine.easeInOut',onUpdate:walkFrame,onComplete:()=>{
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
   if(next!==this.skinKey){this.skinKey=next;const token=++this.generation;this.sprite(props.character,'player-'+token,this.player?.x??spawn.x,this.player?.y??spawn.y).then(sprite=>{if(!sprite)return;if(token!==this.generation){sprite.destroy();return;}const entering=!this.player;this.player?.destroy();this.player=sprite.setDepth(playerDepth(area,sprite.y));if(entering&&area==='adventure'){if(destination!==null){this.path=routeToGateway(sprite.x,sprite.y,destination);this.pending=null;}else if(arrival===null)this.go(768,330,null);}this.cameras.main.startFollow(sprite,true,.12,.12);if(!this.label)this.label=this.add.text(0,0,'',{fontSize:'17px',color:'#fff9e4',backgroundColor:'#223644bb',padding:{x:7,y:3}}).setOrigin(.5);}).catch(e=>props.onError(e.message));}
   if(!this.player)return;const tutorialDone=[0,1,2].every(id=>props.completed.includes(id));this.speech?.setVisible(tutorialDone);if(area==='village')this.markers[0]?.setVisible(!tutorialDone);this.markers.forEach((m,i)=>m.setText(area==='adventure'?(!props.releasedStages[i]?'🔐 ':props.completed.includes(stageDefinitions[i].questId)?'✓ ':stageUnlocked(props.completed,i)?'':'🔒 ')+`Stage ${i+1}.\n${stageDefinitions[i].name}`:stage?(props.completed.includes(stage.questId)?'✓':'!'):i===0?([0,1,2].every(q=>props.completed.includes(q))?'✓':'!'):i===1?'$':'◈'));
   if(stage)this.markers.forEach(m=>m.setVisible(false));
   this.label?.setPosition(this.player.x,this.player.y-108).setText(props.name).setDepth(1600);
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
   const exiting=area==='village'?false:this.player.y<info.exit.y+30&&Math.abs(this.player.x-info.exit.x)<60;
   if(exiting){this.player.y=area==='village'?890:info.exit.y+100;this.path=[];props.onTravel();}

   this.player.setDepth(playerDepth(area,this.player.y)).setFrame(this.dir*9+(moving?1+Math.floor(time/110)%8:0));
   if(time-this.lastUpdate>160){props.onPosition(this.player.x,this.player.y);this.lastUpdate=time;}
   if(Phaser.Input.Keyboard.JustDown(k.E)||Phaser.Input.Keyboard.JustDown(k.SPACE))this.game.events.emit('talk');
  }
 }
 const game=new Phaser.Game({type:Phaser.AUTO,parent:root.current,backgroundColor:'#284d42',scene:Campus,pixelArt:false,antialias:true,scale:{mode:Phaser.Scale.RESIZE,width:root.current.clientWidth,height:root.current.clientHeight},input:{activePointers:3}});
 const listeners=[['lab-talk','talk'],['lab-navigate','navigate'],['lab-direction','direction'],['lab-map-target','map-target']].map(([dom,event])=>{const fn=(e:Event)=>game.events.emit(event,(e as CustomEvent).detail);window.addEventListener(dom,fn);return {dom,fn};});
 return()=>{disposed=true;listeners.forEach(({dom,fn})=>window.removeEventListener(dom,fn));game.destroy(true);};
 },[area]);
 return <div ref={root} className="world" role="application" aria-label="세미 월드. 맵 터치로 이동하고 NPC 터치로 대화합니다."/>;
}
