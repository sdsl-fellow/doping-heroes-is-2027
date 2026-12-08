import {useRef,useState} from 'react';
import {MINI_REWARD} from './daily-games.mjs';
export function DailyMiniGame({data,onAction}:{data:any;onAction:(action:string,args?:Record<string,unknown>)=>Promise<any>}){
 const [busy,setBusy]=useState(false),[error,setError]=useState('');const pending=useRef(false);
 const act=async(action:string,args:Record<string,unknown>={})=>{if(pending.current)return;pending.current=true;setBusy(true);setError('');try{await onAction(action,args);}catch(e){setError(e instanceof Error?e.message:'경기 상태를 다시 확인해 주세요.');}finally{pending.current=false;setBusy(false);}};
 const game=data?.game,names:Record<string,string>={rps:'가위바위보',duel:'에너지 결투',trivia:'반도체 상식 퀴즈'};
 return <section className="daily-mini" aria-busy={busy}><div className="mini-intro"><span>DAILY CHALLENGE</span><h3>Dr. 세미와 한 판!</h3><p>세 종류 중 <strong>하루에 한 종류만</strong> 시작할 수 있어요.<br/>승리하면 <strong>{MINI_REWARD}코인</strong> · 한국 시간 자정에 새 기회</p></div>
 {!data&&<button disabled={busy} onClick={()=>void act('dailyState')}>오늘 경기 불러오기</button>}
 {data&&!game&&<><div className="mini-options">{[{kind:'rps',icon:'✌',text:'먼저 2승을 거두면 승리. 최대 15라운드.'},{kind:'duel',icon:'⚡',text:'체력 3. 공격·방어·충전으로 대결! 최대 15턴.'},{kind:'trivia',icon:'?',text:'반도체 상식 3문제 중 2문제를 맞히면 승리.'}].map(item=><article key={item.kind}><span className="mini-emblem">{item.icon}</span><h3>{names[item.kind]}</h3><p>{item.text}</p><button disabled={busy} onClick={()=>void act('dailyStart',{kind:item.kind})}>{names[item.kind]} 시작</button></article>)}</div><small>시작 버튼을 누르면 오늘의 기회가 사용됩니다. 창을 닫아도 같은 경기를 이어서 진행합니다. 패배·무승부에는 보상이 없습니다.</small></>}
 {game&&<><h3>{names[game.kind]} <small>{game.status==='playing'?`${game.turn+1}${game.kind==='trivia'?'/3문제':'라운드'}`:'경기 종료'}</small></h3>
 {game.kind==='rps'&&<div className="mini-score"><span>나 <b>{game.wins}</b></span><span>Dr. 세미 <b>{game.losses}</b></span></div>}
 {game.kind==='duel'&&<><div className="mini-score"><span>나 <b>{'♥'.repeat(game.hp)}{'♡'.repeat(3-game.hp)}</b><small>충전 {game.energy}/2</small></span><span>Dr. 세미 <b>{'♥'.repeat(game.doctorHp)}{'♡'.repeat(3-game.doctorHp)}</b><small>충전 {game.doctorEnergy}/2</small></span></div><p>공격: 피해 1 · 충전 2칸이면 피해 2 후 충전 소모<br/>방어: 이번 공격 차단 · 충전: 1칸 추가 · 행동은 동시에 적용됩니다.</p></>}
 {game.status==='playing'&&(game.kind==='trivia'?<><p className="question">{game.question.text}</p><div className="answers">{game.question.options.map((option:string,i:number)=><button key={i} disabled={busy} onClick={()=>void act('dailyMove',{matchId:game.id,turn:game.turn,move:String(i)})}>{option}</button>)}</div></>:<div className="mini-actions">{(game.kind==='rps'?[['scissors','✌ 가위'],['rock','✊ 바위'],['paper','✋ 보']]:[['attack','공격'],['defend','방어'],['charge','충전']]).map(([move,label])=><button key={move} disabled={busy} onClick={()=>void act('dailyMove',{matchId:game.id,turn:game.turn,move})}>{label}</button>)}</div>)}
 {game.history?.length>0&&<p className="mini-feedback" role="status">{game.history.at(-1)}</p>}
 {game.status!=='playing'&&<div className="mini-result"><strong>{game.status==='won'?`승리! +${game.reward}코인`:game.status==='draw'?'무승부':'이번에는 Dr. 세미의 승리'}</strong><p>오늘의 미니게임을 마쳤습니다. 내일 다시 만나요!</p></div>}</>}
 {error&&<p role="alert">{error}</p>}{busy&&<p role="status">경기 기록을 확인하고 있습니다…</p>}</section>;
}
