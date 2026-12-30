import {MOVES,FAMILY,WARMUP,keyName,realise,toAbc} from '../../theory/index.js';
import {REPS,SOLID,keyState,learntKeys,addRep,memoryResult,recallResult,nextFocus,setFocus} from '../../engine/moves.js';
import {playMove,stopMove} from '../../audio/moves.js';
import {UI,render} from '../../ui.js';
import {Notation} from '../Notation.jsx';

const kname=pc=>keyName(pc,'maj');
const which=(id,C)=>C.ver==='plain'&&MOVES[id].plain?'plain':'spiced';

/* The move on the staff, with plain/spiced switch, playback, loop with the click, and tempo. */
export function MoveView({id,pc,fixed}){const C=UI.card,M=MOVES[id],w=fixed||which(id,C);C.bpm=C.bpm||M.bpm;
  const chords=realise(id,pc,w);
  const stop=()=>{stopMove();C.playing=false;render();};
  const play=repeat=>{playMove(chords,{bpm:C.bpm,repeat,click:repeat});C.playing=repeat;render();};
  return <div className="cc">
    {!fixed&&M.plain?<div className="chips" role="group" aria-label="Version">{[['spiced','Spiced'],['plain','Plain']].map(([v,l])=><button key={v} className="chip" aria-pressed={String(w===v)} onClick={()=>{C.ver=v;stop();}}>{l}</button>)}</div>:null}
    <Notation abc={toAbc(chords,pc,{rn:true})} label={`${M.name} in ${kname(pc)}, ${w}`}/>
    <div className="met">
      <button className="btn sq" aria-label="Slower" onClick={()=>{C.bpm=Math.max(40,C.bpm-4);stop();}}>−</button>
      <div className="bpm"><small>BPM</small>{C.bpm}</div>
      <button className="btn sq" aria-label="Faster" onClick={()=>{C.bpm=Math.min(160,C.bpm+4);stop();}}>+</button>
      <button className="btn" onClick={()=>play(false)}>Hear it</button>
      {C.playing?<button className="btn primary" onClick={stop}>Stop</button>:<button className="btn primary" onClick={()=>play(true)}>Loop with click</button>}
    </div>
  </div>;}

/* Chord symbols only, for playing from memory. Shows the plain chords: you add the move. */
function MemoryView({id,pc}){const M=MOVES[id];const chords=realise(id,pc,M.plain?'plain':'spiced');
  return <div className="cc"><div className="eyebrow">{M.plain?'Play the move over these chords':'Play it over these chords'}</div><Notation abc={toAbc(chords,pc,{notes:false})} label={`Chord symbols for ${M.name} in ${kname(pc)}`}/></div>;}

function Head({eyebrow,title,sub}){return <div><div className="eyebrow">{eyebrow}</div><h2 className="ctitle mid">{title}</h2>{sub?<div className="keysub">{sub}</div>:null}</div>;}
function Reps({n}){return <div className="reps" role="img" aria-label={`${Math.min(n,REPS)} of ${REPS} clean reps`}>{Array.from({length:REPS},(_,i)=><i key={i} className={i<n?'on':''}/>)}</div>;}
const STAGES=[['read','Hear & read'],['copy','Copy'],['memory','From memory']];

/* Learning the focus move in one key: hear and read it, copy it to five clean reps, then play it from memory. */
export function FocusCard({id,pc,onNext}){const C=UI.card,M=MOVES[id],k=keyState(id,pc);C.stage=C.stage||(k.reps>=REPS?'memory':k.reps>0?'copy':'read');
  const to=s=>{stopMove();C.playing=false;C.stage=s;render();};
  const si=C.stage==='check'||C.stage==='done'?2:STAGES.findIndex(s=>s[0]===C.stage);
  let body;
  if(C.stage==='read')body=<><p className="instr">{M.how}</p><MoveView id={id} pc={pc}/>
    <p className="hint">Play the plain version first, then the spiced one, and listen for what changes. Read it through on the staff before you play.</p>
    <div className="row"><button className="btn primary big" onClick={()=>to('copy')}>Start copying →</button></div></>;
  else if(C.stage==='copy')body=<><MoveView id={id} pc={pc} fixed="spiced"/>
    <div className="field"><span className="lab">Clean reps</span><p className="help">Loop it slowly with the click. Count a rep only when it’s clean: right notes, in time, no stopping. Speed up only once it feels easy.</p>
      <div className="row"><Reps n={k.reps}/><span className="clock" style={{fontSize:18}}>{`${Math.min(k.reps,REPS)} / ${REPS}`}</span></div>
      <div className="row"><button className="btn primary" onClick={()=>{addRep(id,pc,1);render();}}>Clean rep +1</button><button className="btn ghost" onClick={()=>{addRep(id,pc,-1);render();}}>Undo</button></div></div>
    <div className="row"><button className="btn primary big" disabled={k.reps<REPS} onClick={()=>to('memory')}>Play it from memory →</button>{k.reps<REPS?<span className="hint">{`${REPS-k.reps} more to go`}</span>:null}</div></>;
  else if(C.stage==='memory')body=<><p className="instr">No notes now. Play the move over these chords, twice through, without looking back. Then check yourself against the answer.</p><MemoryView id={id} pc={pc}/>
    <div className="row"><button className="btn primary big" onClick={()=>to('check')}>Show the answer</button><button className="btn ghost" onClick={()=>to('copy')}>Back to copying</button></div></>;
  else if(C.stage==='check')body=<><MoveView id={id} pc={pc} fixed="spiced"/><div className="field"><span className="lab">Did you have it?</span><p className="help">Right voicings, the right moves between chords, in time. Be honest: a miss just means a few more reps.</p>
    <div className="row"><button className="btn primary" onClick={()=>{memoryResult(id,pc,true);C.got=true;to('done');}}>Got it</button><button className="btn" onClick={()=>{memoryResult(id,pc,false);C.got=false;to('copy');}}>Not yet</button></div></div></>;
  else{const n=learntKeys(id).length,nf=nextFocus();body=<><p className="instr">{n>=SOLID?`That’s ${n} keys from memory: this move is solid. It will keep coming back for recall.`:`Learnt in ${kname(pc)}. Tomorrow it moves on to the next key, and ${kname(pc)} comes back for recall.`}</p>
    <div className="row"><button className="btn primary" onClick={onNext}>Next →</button>{n>=SOLID&&nf?<button className="btn" onClick={()=>{setFocus(nf);onNext();}}>{`Make “${MOVES[nf].name}” my focus`}</button>:null}</div></>;}
  return <article className="card"><Head eyebrow={`Focus · ${FAMILY[M.fam]}`} title={M.name} sub={`In ${kname(pc)} major · ${learntKeys(id).length} of 12 keys learnt`}/>
    <div className="steps">{STAGES.map(([s,l],i)=><span key={s} className={'step'+(i===si?' on':i<si?' done':'')}>{l}</span>)}</div>{body}</article>;}

/* An older move from memory, in a key you've learnt it in. */
export function RecallCard({id,pc,onNext}){const C=UI.card,M=MOVES[id];
  const body=!C.shown?<><p className="instr">{`From memory: ${M.name}, in ${kname(pc)}. Play it twice through over these chords before you look.`}</p><MemoryView id={id} pc={pc}/>
      <div className="row"><button className="btn primary big" onClick={()=>{C.shown=true;render();}}>Show the answer</button></div></>
    :<><MoveView id={id} pc={pc} fixed="spiced"/><div className="field"><span className="lab">Did you have it?</span>
      <div className="row"><button className="btn primary" onClick={()=>{recallResult(id,pc,true);stopMove();onNext();}}>Got it</button><button className="btn" onClick={()=>{recallResult(id,pc,false);stopMove();onNext();}}>Not yet</button></div>
      <p className="help">Got it pushes it further away; not yet brings it back tomorrow.</p></div></>;
  return <article className="card"><Head eyebrow={`Recall · ${FAMILY[M.fam]}`} title={M.name} sub={`In ${kname(pc)} major`}/>{body}</article>;}

/* The two-minute warm-up. */
export function WarmupCard({pc,onNext}){const M=MOVES[WARMUP];
  return <article className="card"><Head eyebrow="Warm-up · 2 minutes" title={M.name} sub={`In ${kname(pc)} major`}/><p className="instr">{M.how}</p>
    <MoveView id={WARMUP} pc={pc}/><div className="row"><button className="btn primary big" onClick={()=>{stopMove();onNext();}}>Done →</button></div></article>;}
