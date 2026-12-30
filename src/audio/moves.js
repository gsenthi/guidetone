import {audio,ctx,master,pianoNote,stopPlayback,loop,track} from './synth.js';
import {state} from '../engine/store.js';

/* Plays a realised move: left hand and right-hand voicing on each chord, fills in straight quavers, a grace note
   just before its fill, and optionally a soft click on 2 and 4. With repeat on it loops until stopped. */
function tick(t){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=1150;const a=.3*(state.settings.metVol??.8);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,a),t+.002);g.gain.exponentialRampToValueAtTime(.0001,t+.05);o.connect(g);g.connect(master);o.start(t);o.stop(t+.07);track(g,[o],t+.05);}
export function playMove(chords,{bpm=72,repeat=false,click=true}={}){const c=audio();if(!c)return;stopPlayback();const run=loop.n,beat=60/bpm;
  const pass=t0=>{let t=t0;for(const ch of chords){const dur=ch.beats*beat,fq=ch.fill.reduce((a,f)=>a+f.eighths,0),hold=dur-fq*beat/2;
      ch.lh.forEach(n=>pianoNote(n.midi,t,dur*.97,.42));ch.rh.forEach(n=>pianoNote(n.midi,t+.005,hold*.95,.4));
      let f=t+hold;if(ch.grace)pianoNote(ch.grace.midi,f-.05,.08,.35);ch.fill.forEach(n=>{pianoNote(n.midi,f,n.eighths*beat/2*.9,.45);f+=n.eighths*beat/2;});
      t+=dur;}
    if(click){const bars=Math.round((t-t0)/beat/4);for(let b=0;b<bars;b++){tick(t0+(b*4+1)*beat);tick(t0+(b*4+3)*beat);}}
    return t;};
  let t=c.currentTime+.1;const next=()=>{if(loop.n!==run)return;const end=pass(t);t=end;if(repeat)setTimeout(next,Math.max(50,(end-ctx.currentTime-.4)*1000));};
  next();}
export const stopMove=stopPlayback;
