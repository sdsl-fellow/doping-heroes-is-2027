// Pure game rules shared with the new Apps Script deployment. The server owns time and RNG.
export const MINI_REWARD=10;
export const CHEST_REWARD=5;
export const miniKinds=['rps','duel','trivia'];
export const triviaBank=[
 {q:'스마트폰에서 연산을 수행하는 핵심 부품은?',options:['프로세서','진동 모터','스피커'],a:0,why:'프로세서에는 수많은 반도체 트랜지스터가 집적되어 있습니다.'},
 {q:'LED에서 E는 어떤 단어인가요?',options:['Emitting','Energy','Electron'],a:0,why:'LED는 Light-Emitting Diode입니다.'},
 {q:'태양전지는 주로 무엇을 전기 에너지로 바꾸나요?',options:['빛','소리','기압'],a:0,why:'태양전지는 빛을 흡수해 생성한 전하를 이용합니다.'},
 {q:'집적 회로를 뜻하는 약자는?',options:['IC','AC','LCD'],a:0,why:'IC는 Integrated Circuit입니다.'},
 {q:'USB 메모리에 일반적으로 사용되는 저장 소자는?',options:['플래시 메모리','백열등','스피커'],a:0,why:'플래시 메모리는 전원이 없어도 데이터를 유지합니다.'},
 {q:'클린룸에서 방진복을 입는 주요 목적은?',options:['입자 오염 방지','정전기 생성','웨이퍼 착색'],a:0,why:'작은 입자도 미세 공정의 결함을 만들 수 있습니다.'},
 {q:'반도체 웨이퍼는 보통 어떤 형태인가요?',options:['얇고 둥근 판','길고 속이 빈 관','구형 공'],a:0,why:'웨이퍼는 단결정 잉곳 등을 얇게 잘라 얻는 기판입니다.'},
 {q:'다이오드의 대표적인 기능은?',options:['정류','기계적 회전','소리 녹음'],a:0,why:'다이오드는 한 방향으로 전류가 잘 흐르는 성질을 이용합니다.'}
];
export function koreaDay(now=Date.now()) {return new Date(now+9*3600000).toISOString().slice(0,10);}
export function hashSeed(text){let h=2166136261;for(const ch of text)h=Math.imul(h^ch.charCodeAt(0),16777619);return h>>>0;}
export function dailyEvents(now=Date.now(),salt='demo'){
 const day=koreaDay(now),start=Date.parse(day+'T00:00:00+09:00'),seed=hashSeed(salt+day);
 const spots=[{x:420,y:390,hint:'북쪽 길 · 결정 동굴과 에너지 밴드 계곡 사이'}, {x:768,y:555,hint:'대륙 중앙의 갈림길'}, {x:1090,y:615,hint:'가운데 동쪽 길'}, {x:420,y:790,hint:'남서쪽 길'}, {x:1090,y:785,hint:'남동쪽 길'}];
 return Array.from({length:1+seed%2},(_,i)=>{const n=hashSeed(salt+day+':'+i);return {id:day+':'+i,start:start+(i?18:11)*3600000+(n%181)*60000,end:start+(i?18:11)*3600000+(n%181)*60000+7200000,...spots[n%spots.length],coins:CHEST_REWARD};});
}
export function newMini(kind,now,random=Math.random,id='match'){
 if(!miniKinds.includes(kind))throw new Error('미니게임 종류를 확인해 주세요.');
 const order=triviaBank.map((_,i)=>i); // Fisher–Yates, independent of sort stability.
 for(let i=order.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
 const trivia=order.slice(0,3).map(index=>{const choices=[0,1,2];for(let j=2;j>0;j--){const k=Math.floor(random()*(j+1));[choices[j],choices[k]]=[choices[k],choices[j]];}return {index,choices};});
 return {id,day:koreaDay(now),kind,turn:0,status:'playing',wins:0,losses:0,hp:3,doctorHp:3,energy:0,doctorEnergy:0,trivia,history:[],reward:0};
}
export function playMini(input,move,random=Math.random){
 const game=JSON.parse(JSON.stringify(input));
 if(game.status!=='playing')return game;
 let message='';
 if(game.kind==='rps'){
  const choices=['rock','paper','scissors'];if(!choices.includes(move))throw new Error('가위·바위·보 중 선택해 주세요.');
  const opponent=choices[Math.floor(random()*3)],n=(choices.indexOf(move)-choices.indexOf(opponent)+3)%3;
  if(n===1)game.wins++;if(n===2)game.losses++;
  const names={rock:'바위',paper:'보',scissors:'가위'};
  message=`나: ${names[move]} · Dr. 세미: ${names[opponent]} · ${n===0?'무승부':n===1?'승리':'패배'}`;
  if(game.wins===2)game.status='won';else if(game.losses===2)game.status='lost';
  else if(game.turn>=14)game.status=game.wins>game.losses?'won':game.wins<game.losses?'lost':'draw';
 }else if(game.kind==='duel'){
  if(!['attack','defend','charge'].includes(move))throw new Error('행동을 선택해 주세요.');
  const opponent=['attack','defend','charge'][Math.floor(random()*3)];
  const damage=(action,energy,other)=>action==='attack'?(other==='defend'?0:energy>=2?2:1):0;
  const toDoctor=damage(move,game.energy,opponent),toPlayer=damage(opponent,game.doctorEnergy,move);
  game.hp=Math.max(0,game.hp-toPlayer);game.doctorHp=Math.max(0,game.doctorHp-toDoctor);
  game.energy=move==='charge'?Math.min(2,game.energy+1):move==='attack'?0:game.energy;
  game.doctorEnergy=opponent==='charge'?Math.min(2,game.doctorEnergy+1):opponent==='attack'?0:game.doctorEnergy;
  const names={attack:'공격',defend:'방어',charge:'충전'};
  message=`나: ${names[move]} · Dr. 세미: ${names[opponent]} · 받은 피해 ${toPlayer}, 준 피해 ${toDoctor}`;
  if(!game.hp&&!game.doctorHp)game.status='draw';else if(!game.doctorHp)game.status='won';else if(!game.hp)game.status='lost';
  else if(game.turn>=14)game.status=game.hp>game.doctorHp?'won':game.hp<game.doctorHp?'lost':'draw';
 }else{
  if(!['0','1','2'].includes(String(move)))throw new Error('보기를 선택해 주세요.');
  const item=game.trivia[game.turn],question=triviaBank[item.index],correct=item.choices[Number(move)]===question.a;
  if(correct)game.wins++;
  message=(correct?'정답! ':'다시 기억해 보세요. ')+question.why;
  if(game.turn===2)game.status=game.wins>=2?'won':'lost';
 }
 game.turn++;game.history=[...game.history,message].slice(-15);
 if(game.status==='won')game.reward=MINI_REWARD;
 return game;
}
export function publicMini(game){
 if(!game)return null;
 const {trivia,...publicGame}=game;
 if(game.kind==='trivia'&&game.status==='playing'){
  const item=trivia[game.turn],q=triviaBank[item.index];publicGame.question={text:q.q,options:item.choices.map(i=>q.options[i])};
 }
 return publicGame;
}
