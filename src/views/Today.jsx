import {keyName} from '../theory/index.js';
import {state,save} from '../engine/store.js';
import {ITEMS,DNAME,DSHORT} from '../engine/catalogue.js';
import {ensurePlan,makePlan} from '../engine/planner.js';
import {go,render,toast} from '../ui.js';
import {startSession} from '../session.js';
import {MOVES,FAMILY} from '../theory/index.js';
import {movePlan,keyState,learntKeys,REPS} from '../engine/moves.js';
import {startMoveSession,openMove} from './MoveSession.jsx';

function KeyGlyph({pc}){const n=keyName(pc,'maj');return <div className="keyglyph">{n[0]}{n.length>1?<span className="acc">{n.slice(1)}</span>:null}</div>;}

/* The moves plan: two minutes of warm-up, ten on one focus move, then recall of older moves from memory. */
function MovesToday(){const p=movePlan(),F=MOVES[p.focus.id],k=keyState(p.focus.id,p.focus.pc),kn=pc=>keyName(pc,'maj');
  const stage=k.reps>=REPS?'play it from memory':k.reps>0?`copying, ${k.reps} of ${REPS} clean reps`:'hear it and read it';
  const blocks=[[2,'Warm-up',`${MOVES[p.warm.id].name} · in ${kn(p.warm.pc)}`,'Round the circle of 4ths, one key a day.',()=>openMove(p.warm.id,p.warm.pc)],
    [p.recalls.length?10:13,`Focus: ${F.name}`,`In ${kn(p.focus.pc)} · next step: ${stage}`,`${FAMILY[F.fam]} · ${learntKeys(p.focus.id).length} of 12 keys learnt from memory.`],
    ...(p.recalls.length?[[3,'Recall',p.recalls.map(r=>`${MOVES[r.id].name} in ${kn(r.pc)}`).join(' · '),'From memory first, then check.']]:[])];
  return <>
    <section className="hero">
      <div><div className="eyebrow">Focus key</div><KeyGlyph pc={p.focus.pc}/><div className="keysub">{`${kn(p.focus.pc)} major`}</div><p className="keywhy">{F.name}</p></div>
      <div className="planhead"><div className="eyebrow">{new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})}</div>
        <h1>15-minute session</h1>
        <div className="strip" role="img" aria-label="Session timeline">{blocks.map(([m,t],i)=><div key={i} style={{flex:`${m} 1 0`}}><b>{`${m}′`}</b><span>{t.split(':')[0]}</span></div>)}</div>
        <div className="row"><button className="btn primary big" onClick={startMoveSession}>Start session</button></div></div>
    </section>
    <div className="blocks">{blocks.map(([m,t,sub,why,open],i)=><article key={i} className="block"><div className="bmin">{`${m}′`}<small>{`block ${i+1}`}</small></div>
      <div><h3>{t}</h3><p className="bwhy">{why}</p><ul className="items"><li><b>{sub}</b>{open?<button className="nametag" onClick={open}>preview</button>:null}</li></ul></div></article>)}</div>
    <p className="hint" style={{marginTop:14}}>One move at a time, played rather than looked at. A key counts as learnt once you can play the move from memory; it then comes back for recall at growing intervals. Settings → Daily plan switches back to the classic drills.</p>
  </>;}

/* The day's plan: key of the day, the timeline of blocks and the items in each. */
export function Today(){if(state.settings.plan!=='classic')return <MovesToday/>;return <ClassicToday/>;}
function ClassicToday(){const p=ensurePlan(),s=state.session;
  return <>
    <section className="hero">
      <div><div className="eyebrow">Key of the day</div><KeyGlyph pc={p.key}/><div className="keysub">{`${keyName(p.key,'maj')} major · ${keyName((p.key+9)%12,'min')} minor`}</div><p className="keywhy">{p.keyWhy}</p></div>
      <div className="planhead"><div className="eyebrow">{new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})}</div>
        <h1>{`${p.len}-minute warm-up`}</h1>
        <div className="strip" role="img" aria-label="Session timeline">{p.blocks.map((b,i)=><div key={i} style={{flex:`${b.min} 1 0`}}><b>{`${b.min}′`}</b><span>{b.opener?'Opener':DSHORT[b.d]}</span></div>)}</div>
        <div className="row">{s?<button className="btn primary big" onClick={()=>go('session')}>Resume session</button>:<button className="btn primary big" onClick={startSession}>Start warm-up</button>}
          <button className="btn ghost" onClick={()=>{state.plan=makePlan(true,p.key);save();render();toast('Plan reshuffled');}}>Reshuffle</button>
          <div className="chips" role="group" aria-label="Session length">{[10,15,20,30].map(n=><button key={n} className="chip" aria-pressed={String(state.settings.len===n)} onClick={()=>{state.settings.len=n;state.plan=null;save();render();}}>{`${n} min`}</button>)}</div></div></div>
    </section>
    {s?<div className="banner"><span>{`Session in progress: block ${Math.min(s.bi+1,s.blocks.length)} of ${s.blocks.length}.`}</span><div className="row"><button className="btn" onClick={()=>go('session')}>Resume</button><button className="btn ghost" onClick={()=>{state.session=null;save();render();}}>Discard</button></div></div>:null}
    <div className="blocks">{p.blocks.map((b,i)=><article key={i} className="block"><div className="bmin">{`${b.min}′`}<small>{`block ${i+1}`}</small></div>
      <div><h3>{b.opener?'Opener: circle recall':DNAME[b.d]}</h3><p className="bwhy">{b.why}</p><ul className="items">{b.items.map((it,j)=><li key={j}><b>{ITEMS[it.id].label}</b><span className={'tag'+(it.isNew?' new':'')}>{it.why}</span></li>)}</ul></div></article>)}</div>
    <p className="hint" style={{marginTop:14}}>The plan rebuilds each day from what’s due, what you’ve found hard, and which areas you’ve been neglecting. Your ratings in the session feed tomorrow’s plan.</p>
  </>;}
