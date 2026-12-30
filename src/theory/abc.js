/* Turns a realised move into ABC notation for abcjs: a grand staff with the key signature, chord symbols over the
   treble staff and Roman numerals under the bass. Accidentals follow engraving rules: shown when a note differs
   from the key signature or from an earlier accidental on the same line and octave in the bar. */
const SHARPS='FCGDAEB',FLATS='BEADGCF';
// Major key signatures by pitch class: + sharps, − flats (G♭ and D♭ rather than F♯ and C♯, as everywhere else)
const SIG={0:0,7:1,2:2,9:3,4:4,11:5,6:-6,1:-5,8:-4,3:-3,10:-2,5:-1};
const KEYS=['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'];
const ACC={'-2':'__','-1':'_','0':'=','1':'^','2':'^^'};

export function keyAccidentals(pc){const n=SIG[pc],out={};if(n>0)for(const l of SHARPS.slice(0,n))out[l]=1;if(n<0)for(const l of FLATS.slice(0,-n))out[l]=-1;return out;}
/* Pitch letter and octave in ABC: C is middle C, c the octave above, C, the octave below. */
export function abcPitch(n){const oct=Math.floor((n.midi-n.acc)/12)-1;
  return oct>=5?n.letter.toLowerCase()+"'".repeat(oct-5):n.letter+','.repeat(Math.max(0,4-oct));}
// Note lengths in quavers that can be written without a tie; anything else is split and tied.
const LENS=[8,6,4,3,2,1];
const split=n=>{const out=[];while(n>0){const l=LENS.find(x=>x<=n);out.push(l);n-=l;}return out;};
const len=l=>l===1?'':String(l);
// Chord symbols in ASCII: abcjs turns b and # into ♭ and ♯ itself. It reads 6/9 as a chord over a bass note
// called 9, so that slash becomes a fraction slash.
const sym=s=>s.replace(/♭/g,'b').replace(/♯/g,'#').replace('6/9','6⁄9');

/* One voice (RH or LH) of the staff, bar by bar. Each event is {notes, q (quavers), grace, text}. */
function voice(events,keyAcc){let out='',t=0,state={};
  const pitch=n=>{const k=n.letter+Math.floor((n.midi-n.acc)/12);const cur=state[k]??keyAcc[n.letter]??0;let s='';if(n.acc!==cur){s=ACC[n.acc];state[k]=n.acc;}return s+abcPitch(n);};
  for(const e of events){if(e.text)out+=e.text;if(e.grace)out+='{'+pitch(e.grace)+'}';
    const parts=split(e.q);parts.forEach((q,i)=>{
      const body=e.notes.length?(e.notes.length>1?'['+e.notes.map(pitch).join('')+']':pitch(e.notes[0])):'x';
      out+=body+len(q)+(i<parts.length-1&&e.notes.length?'-':'')+' ';});
    t+=e.q;if(t%8===0){out+='| ';state={};}}
  return out.replace(/\| $/,'|]');}

/* ABC for a realised move. opts.rn adds Roman numerals under the bass staff; opts.notes:false leaves the
   staves empty (chord symbols only), for playing from memory. */
export function toAbc(chords,pc,opts={}){const keyAcc=keyAccidentals(pc),rh=[],lh=[],showNotes=opts.notes!==false;
  for(const c of chords){const q=Math.round(c.beats*2),fq=c.fill.reduce((a,f)=>a+f.eighths,0);
    rh.push({notes:showNotes?c.rh:[],q:showNotes?q-fq:q,text:`"${sym(c.name)}"`});
    if(showNotes)c.fill.forEach((f,i)=>rh.push({notes:[f],q:f.eighths,grace:i===0?c.grace:null}));
    lh.push({notes:showNotes?c.lh:[],q,text:opts.rn?`"_${c.rn}"`:''});}
  return['X:1','M:4/4','L:1/8','%%score {RH | LH}','V:RH clef=treble','V:LH clef=bass',`K:${KEYS[pc]}`,
    '[V:RH] '+voice(rh,keyAcc),'[V:LH] '+voice(lh,keyAcc)].join('\n');}
