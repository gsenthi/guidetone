import {useEffect} from 'react';
import {MOVES,FAMILY,CYCLE4,keyName} from '../theory/index.js';
import {state,save} from '../engine/store.js';
import {ymd} from '../engine/dates.js';
import {movePlan,learntKeys,focusId,setFocus} from '../engine/moves.js';
import {stopMove} from '../audio/moves.js';
import {UI,go,render,toast,wakeOn,wakeOff} from '../ui.js';
import {FocusCard,RecallCard,WarmupCard,MoveView} from '../components/cards/MoveCards.jsx';

const kname=pc=>keyName(pc,'maj');
const LABEL={warm:'Warm-up 2′',focus:'Focus 10′',recall:'Recall'};

export function startMoveSession(){const p=movePlan();
  UI.ms={steps:[{t:'warm',...p.warm},{t:'focus',...p.focus},...p.recalls.map(r=>({t:'recall',id:r.id,pc:r.pc}))],i:0,start:Date.now()};
  wakeOn();go('moves');}
function finishMoveSession(){const s=UI.ms;stopMove();wakeOff();if(!s)return go('today');
  const done=Math.min(s.i,s.steps.length);if(done>0){state.log.push({d:ymd(),min:Math.max(1,Math.round((Date.now()-s.start)/60000)),n:done});state.log=state.log.slice(-500);save();}
  UI.ms=null;go('today');if(done>0)toast('Session saved');}

/* Today's moves session: warm-up, the focus move, then recall. */
export function MoveSession(){const s=UI.ms;useEffect(()=>{if(!UI.ms)go('today');});if(!s)return null;
  const st=s.steps[s.i],next=()=>{s.i++;render();window.scrollTo(0,0);};
  const id=st?`ms:${s.i}:${st.t}:${st.id}:${st.pc}`:'ms:done';
  if(UI.cardId!==id){UI.cardId=id;UI.card={};stopMove();}
  return <>
    <div className="runhead"><div className="steps">{s.steps.map((x,i)=><span key={i} className={'step'+(i===s.i?' on':i<s.i?' done':'')}>{x.t==='recall'?`Recall · ${MOVES[x.id].name.split(' ').slice(0,2).join(' ')}`:LABEL[x.t]}</span>)}</div>
      <div className="row"><button className="btn ghost" onClick={finishMoveSession}>{st?'End session':'Finish'}</button></div></div>
    {!st?<div className="card done-panel"><div className="eyebrow">Done for today</div><h2 className="ctitle mid">Session done</h2>
        <p className="instr">{`${MOVES[focusId()].name}: ${learntKeys(focusId()).length} of 12 keys learnt so far. Tomorrow’s session picks up where you left off.`}</p>
        <div className="row"><button className="btn primary" onClick={finishMoveSession}>Finish</button></div></div>
      :st.t==='warm'?<WarmupCard key={id} pc={st.pc} onNext={next}/>
      :st.t==='focus'?<FocusCard key={id} id={st.id} pc={st.pc} onNext={next}/>
      :<RecallCard key={id} id={st.id} pc={st.pc} onNext={next}/>}
  </>;}

/* A move from the library, in any key, without recording anything. */
export function MovePractice(){const P=UI.mp;useEffect(()=>{if(!UI.mp)go('library');});if(!P)return null;const M=MOVES[P.id];
  const id=`mp:${P.id}:${P.pc}`;if(UI.cardId!==id){UI.cardId=id;UI.card={};stopMove();}
  return <>
    <div className="runhead"><div className="steps"><span className="step on">{M.name}</span></div><div className="row"><button className="btn ghost" onClick={()=>{stopMove();const back=P.back||'library';UI.mp=null;go(back);}}>Done</button></div></div>
    <article className="card"><div><div className="eyebrow">{FAMILY[M.fam]}</div><h2 className="ctitle mid">{M.name}</h2><div className="keysub">{`In ${kname(P.pc)} major`}</div></div>
      <p className="instr">{M.how}</p>
      <div className="field"><span className="lab">Key</span><div className="keys">{CYCLE4.map(pc=><button key={pc} className="keybtn" aria-pressed={String(P.pc===pc)} onClick={()=>{P.pc=pc;render();}}>{kname(pc)}</button>)}</div></div>
      <MoveView id={P.id} pc={P.pc}/>
      {M.fam!=='warmup'&&focusId()!==P.id?<div className="row"><button className="btn" onClick={()=>{setFocus(P.id);toast('Focus move changed');render();}}>Make this my focus</button></div>:null}
    </article></>;}
export function openMove(id,pc){UI.mp={id,pc,back:UI.view};go('move');}
