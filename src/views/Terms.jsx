import {TERMS,TERM_CATS,MOVES,CYCLE4,keyName,chordsInKey,voiceTexture} from '../theory/index.js';
import {hearSeq} from '../audio/synth.js';
import {UI,render} from '../ui.js';
import {openMove} from './MoveSession.jsx';

const BY_ID=Object.fromEntries(TERMS.map(x=>[x.id,x]));
/* An example progression spelt in the chosen key, with its Roman numerals, and a way to hear it. */
function Example({ex,pc}){const chords=chordsInKey(ex,pc,'maj').map(c=>({...c,beats:ex.length>4?2:4}));
  return <div className="row" style={{alignItems:'stretch'}}><div className="exrow">{chords.map((c,i)=><div key={i} className="bc"><span className="brn2">{c.rn}</span><span className="bname">{c.sym}</span></div>)}</div>
    <button className="btn" onClick={()=>hearSeq(chords,voiceTexture(chords,'shells'),84)}>Hear it</button></div>;}

/* A quick-reference dictionary: search, filter by area, and see examples in any key. */
export function Terms(){const T=UI.terms||(UI.terms={q:'',cat:'all',pc:0});const q=T.q.trim().toLowerCase();
  const list=TERMS.filter(x=>(T.cat==='all'||x.cat===T.cat)&&(!q||(x.term+' '+x.def).toLowerCase().includes(q)));
  const jump=id=>{T.q='';T.cat='all';render();setTimeout(()=>document.getElementById('t-'+id)?.scrollIntoView({behavior:'smooth',block:'start'}));};
  return <>
    <h2 className="sec">Terms</h2>
    <p className="lede">A quick reference for the words that come up. Examples are spelt in the key you pick.</p>
    <div className="set" style={{gap:14,paddingBlock:'0 14px'}}>
      <input className="search" type="search" placeholder="Search, e.g. tritone or diatonic" aria-label="Search terms" value={T.q} onChange={e=>{T.q=e.target.value;render();}}/>
      <div className="chips" role="group" aria-label="Area">{[['all','All'],...Object.entries(TERM_CATS)].map(([k,l])=><button key={k} className="chip" aria-pressed={String(T.cat===k)} onClick={()=>{T.cat=k;render();}}>{l}</button>)}</div>
      <div className="field"><span className="lab">Examples in</span><div className="keys">{CYCLE4.map(pc=><button key={pc} className="keybtn" aria-pressed={String(T.pc===pc)} onClick={()=>{T.pc=pc;render();}}>{keyName(pc,'maj')}</button>)}</div></div>
    </div>
    <div className="termlist">{list.length?list.map(x=><article key={x.id} id={'t-'+x.id} className="term">
      <div className="eyebrow">{TERM_CATS[x.cat]}</div><h3>{x.term}</h3><p>{x.def}</p>
      {x.ex?<Example ex={x.ex} pc={T.pc}/>:null}
      {x.move||x.also?<div className="row" style={{marginTop:8}}>
        {x.move?<button className="btn" onClick={()=>openMove(x.move,T.pc)}>{`Practise: ${MOVES[x.move].name}`}</button>:null}
        {x.also?<span className="hint">{'See also: '}{x.also.map((id,i)=><span key={id}>{i?', ':''}<button className="linkbtn" onClick={()=>jump(id)}>{BY_ID[id].term}</button></span>)}</span>:null}
      </div>:null}
    </article>):<div className="empty">{`Nothing matches “${T.q}”.`}</div>}</div>
  </>;}
