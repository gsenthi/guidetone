import {spell,pretty,hasDouble,nearest,MAJ_NAMES} from './notes.js';
import {vlCost} from './voicing.js';

/* Moves: short, playable ideas in the neo-soul / gospel style, written once in key-relative terms and
   spelt in any key by spell(). Each move has a plain version and a spiced one, so you hear what the move adds.

   Chord roots and fill notes are scale degrees of the key (KD); voicing tones are intervals above the
   chord's own root (CT). Names are templates: {R} is the chord root, {B} the bass note played, {R:b7} a tone of the
   chord, so a slash chord's name always matches the notes on the staff. */
const KD={'1':[1,0],'b2':[2,1],'2':[2,2],'b3':[3,3],'3':[3,4],'4':[4,5],'#4':[4,6],'b5':[5,6],'5':[5,7],'#5':[5,8],'b6':[6,8],'6':[6,9],'b7':[7,10],'7':[7,11]};
const CT={'1':[1,0],'b9':[9,1],'9':[9,2],'#9':[9,3],'b3':[3,3],'3':[3,4],'4':[4,5],'11':[11,5],'#11':[11,6],'b5':[5,6],'5':[5,7],'#5':[5,8],'b13':[13,8],'6':[6,9],'13':[13,9],'bb7':[7,9],'b7':[7,10],'7':[7,11]};
const toks=s=>s?s.split(' '):[];
// rn, root (key degree), name template, beats, LH intervals, RH intervals, extras
const C=(rn,root,name,beats,lh,rh,x={})=>({rn,root,name:name.includes('{')?name:'{R}'+name,beats,lh:toks(lh),rh:toks(rh),...x});

const PLAIN_251=[C('ii','2','m7',4,'1','b3 5 b7'),C('V7','5','7',4,'1','3 5 b7'),C('I','1','maj7',4,'1','3 5 7'),C('I','1','maj7',4,'1','3 5 7')];

export const MOVES={
  ext251:{fam:'colour',name:'Extensions on the ii–V–I',bpm:72,
    how:'Every chord gets its colour tones. The left hand plays root and 5th or root and 7th; the right hand plays a tight cluster of 7ths, 9ths, 11ths and 13ths. Listen to each right-hand voice move by a step: the 7th of the ii falls to the 3rd of the V, its 3rd falls to the 13th, its 11th rises to the 9th. End on a 6/9.',
    plain:PLAIN_251,
    spiced:[C('ii11','2','m11',4,'1 5','b7 b3 11'),C('V13','5','13',4,'1 b7','3 13 9'),C('Imaj9','1','maj9',4,'1 5','7 9 3'),C('I6/9','1','6/9',4,'1 5','6 9 3')]},
  sus:{fam:'colour',name:'Sus colours on the V',bpm:72,
    how:'A sus chord is the IV chord sitting over the V in the bass: F/G is G9sus4 and Fmaj7/G is G13sus4. Hold the sus, then let the 4th fall to the 3rd just before the I. That release, C to B over G, is the gospel sound. Try leaving the sus unresolved too.',
    plain:PLAIN_251,
    spiced:[C('ii9','2','m9',4,'1 b7','b3 5 9'),C('V9sus4','5','{R:b7}/{R}',2,'1','b7 9 11'),C('V13sus4','5','{R:b7}maj7/{R}',2,'1','b7 9 11 13'),C('V13sus4','5','13sus4',2,'1 b7','11 13 9'),C('V13','5','13',2,'1 b7','3 13 9'),C('Imaj9','1','maj9',4,'1 7','3 5 9')]},
  ttslide:{fam:'movement',name:'Tritone sub and slide chords',bpm:72,lhFollow:true,
    how:'Swap the V for the dominant a tritone away (♭II7, here with a ♯11). The bass now walks down by semitones and every right-hand voice moves by step. Then the slide: on the “and” of 4 in bar 3, play the Imaj9 shape a semitone higher and slide it down onto bar 4.',
    plain:PLAIN_251,
    spiced:[C('ii9','2','m9',4,'1 b7','b3 5 9'),C('♭II9♯11','b2','9♯11',4,'1 b7','3 #11 9'),C('Imaj9','1','maj9',3.5,'1 7','3 5 9'),C('slide','b2','maj9',.5,'1 7','3 5 9'),C('Imaj9','1','maj9',4,'1 7','3 5 9')]},
  gospel:{fam:'movement',name:'Gospel walk-up and the Amen cadence',bpm:76,lhFollow:true,lhStart:40,
    how:'The bass climbs I, 3, 4, ♯4, 5: the I chord moves to first inversion, a diminished chord fills the gap between IV and the I over its 5th, then a sus resolves into the V. Finish with the Amen cadence: the minor iv over the tonic in the bass, falling into I. Its ♭6 drops a semitone to the 5th.',
    plain:[C('I','1','',2,'1 5','3 5 1'),C('I','1','',2,'1 5','3 5 1'),C('IV','4','',2,'1 5','3 5 1'),C('IV','4','',2,'1 5','3 5 1'),C('I','1','',2,'1 5','3 5 1'),C('V','5','',2,'1 5','3 5 1'),C('I','1','',4,'1 5','3 5 1')],
    spiced:[C('I','1','',2,'1 5','3 5 1'),C('I/3','1','{R}/{B}',2,'3 1','5 1 3'),C('IV','4','',2,'1 5','3 5 1'),C('♯iv°7','#4','°7',2,'1 bb7','b3 b5 bb7'),C('I/5','1','{R}/{B}',2,'5 1','5 1 3'),C('V7sus4','5','7sus4',1,'1 b7','4 5 b7'),C('V7','5','7',1,'1 b7','3 5 b7'),C('iv6/1','4','{R}m6/{B}',2,'5 1','b3 6 1'),C('I','1','',2,'1 5','5 1 3')]},
  upper:{fam:'colour',name:'Upper-structure triads',bpm:72,
    how:'Keep the left hand on root and 7th and put a plain triad on top. An E triad over G7 gives G13♭9; a D triad over Cmaj7 gives Cmaj7♯11, the Lydian sound. (An A triad over G7 gives G13♯11: try swapping it in.) Think of the triad, not the extensions.',
    plain:PLAIN_251,
    spiced:[C('ii9','2','m9',4,'1 b7','b3 5 9'),C('V13♭9','5','13♭9',4,'1 b7','13 b9 3'),C('Imaj9','1','maj9',4,'1 7','3 5 9'),C('Imaj7♯11','1','maj7♯11',4,'1 7','9 #11 13')]},
  smash:{fam:'fills',name:'Pentatonic smash and swoop',bpm:68,
    how:'Hold each chord for two beats, then fill the gap with the major pentatonic of the key. Smash a grace note from the ♭3 into the 3rd, then swoop down so the line lands on the next chord. In bar 3 the line climbs instead. Keep the left hand steady; the fill is the decoration.',
    plain:[C('Imaj9','1','maj9',4,'1 7','3 5 9'),C('vi9','6','m9',4,'1 b7','b3 5 9'),C('ii9','2','m9',4,'1 b7','b3 5 9'),C('V13','5','13',4,'1 b7','3 13 9')],
    spiced:[C('Imaj9','1','maj9',4,'1 7','3 5 9',{grace:'b3',fill:'3 2 1 6'}),C('vi9','6','m9',4,'1 b7','b3 5 9'),C('ii9','2','m9',4,'1 b7','b3 5 9',{fill:'5 6 1 2',up:true}),C('V13','5','13',4,'1 b7','3 13 9',{grace:'b3',fill:'3 2 1 6'})]},
  borrow:{fam:'movement',name:'Borrowed ii–Vs into I',bpm:70,
    how:'Take a ii–V from another key, a minor 7th then a dominant 7th a 4th above it, and resolve it to your own I instead. From E♭: Fm7 to B♭7, the backdoor. From G♭: A♭m7 to D♭7, the tritone sub, which slides down a semitone into C. From D♭: E♭m7 to A♭7, a warm gospel resolution. Learn them plain first; the spiced version colours each pair (m9 to 13, m9 to 9♯11, and m11 to 13sus4).',
    plain:[C('iv7','4','m7',2,'1','b3 5 b7'),C('♭VII7','b7','7',2,'1','3 5 b7'),C('I','1','maj7',4,'1','3 5 7'),
      C('♭vi7','b6','m7',2,'1','b3 5 b7'),C('♭II7','b2','7',2,'1','3 5 b7'),C('I','1','maj7',4,'1','3 5 7'),
      C('♭iii7','b3','m7',2,'1','b3 5 b7'),C('♭VI7','b6','7',2,'1','3 5 b7'),C('I','1','maj7',4,'1','3 5 7')],
    spiced:[C('iv9','4','m9',2,'1 b7','b3 5 9'),C('♭VII13','b7','13',2,'1 b7','3 13 9'),C('Imaj9','1','maj9',4,'1 7','3 5 9'),
      C('♭vi9','b6','m9',2,'1 b7','b3 5 9'),C('♭II9♯11','b2','9♯11',2,'1 b7','3 #11 9'),C('Imaj9','1','maj9',4,'1 7','3 5 9'),
      C('♭iii11','b3','m11',2,'1 5','b7 b3 11'),C('♭VI13sus4','b6','13sus4',2,'1 b7','11 13 9'),C('I6/9','1','6/9',4,'1 5','6 9 3')]},
  parallel:{fam:'movement',name:'Chords from the parallel minor',bpm:70,
    how:'Stay in C major but borrow chords from C minor. The vi becomes ♭VI (A♭maj9); the IV turns minor for two beats (Fmaj9 to Fm6, the A falling to A♭); and the V is replaced by ♭III and ♭VII (E♭maj9, B♭13), which lift you back home. Each borrowed chord brings a flat from the minor key: listen for that darker colour, then the light when C major returns.',
    plain:[C('I','1','maj7',4,'1','3 5 7'),C('vi','6','m7',4,'1','b3 5 b7'),C('IV','4','maj7',4,'1','3 5 7'),C('iii','3','m7',2,'1','b3 5 b7'),C('V7','5','7',2,'1','3 5 b7'),C('I','1','maj7',4,'1','3 5 7')],
    spiced:[C('Imaj9','1','maj9',4,'1 7','3 5 9'),C('♭VImaj9','b6','maj9',4,'1 7','3 5 9'),C('IVmaj9','4','maj9',2,'1 7','3 5 9'),C('iv6','4','m6',2,'1 5','b3 6 1'),
      C('♭IIImaj9','b3','maj9',2,'1 7','3 5 9'),C('♭VII13','b7','13',2,'1 b7','3 13 9'),C('Imaj9','1','maj9',4,'1 7','3 5 9')]},
  mu:{fam:'colour',name:'Mu chords',bpm:72,lhFollow:true,lhStart:43,
    how:'A Mu chord (Steely Dan’s name for it) is a major triad with the 2nd added right next to the 3rd, a whole step below it: C D E G. That rub is the shimmer, so keep the 2 and 3 side by side in the right hand. Put the 3rd in the bass for a softer, rising version (Cadd9/E), and add the major 7th on top of that for the lush one (Fmaj9/A). The bass walks up I, 3, 4, 6, 5 and home.',
    plain:[C('I','1','',2,'1 5','3 5 1'),C('I','1','',2,'1 5','3 5 1'),C('IV','4','',4,'1 5','3 5 1'),C('IV','4','',2,'1 5','3 5 1'),C('V','5','',2,'1 5','3 5 1'),C('I','1','',4,'1 5','3 5 1')],
    spiced:[C('I add9','1','add9',2,'1 5','9 3 5'),C('I add9/3','1','{R}add9/{B}',2,'3','1 9 5'),C('IV add9','4','add9',4,'1 5','9 3 5'),
      C('IVmaj9/3','4','{R}maj9/{B}',2,'3','1 9 5 7'),C('V add9','5','add9',2,'1 5','9 3 5'),C('I add9','1','add9',4,'1 5','9 3 5')]},
  secdom:{fam:'warmup',name:'Secondary dominants with a chromatic bass',bpm:80,lhFollow:true,lhStart:40,
    how:'Walk up the diatonic chords of the key with the dominant of each one in between, in first inversion, so the bass climbs by semitones. Keep the right hand close: most voices hold or move by a step.',
    plain:null,
    spiced:[C('I','1','maj7',2,'1','3 5 7'),C('V7/ii','6','{R}7/{B}',2,'3','5 b7 1'),C('ii','2','m7',2,'1','b3 5 b7'),C('V7/iii','7','{R}7/{B}',2,'3','5 b7 1'),
      C('iii','3','m7',2,'1','b3 5 b7'),C('V7/IV','1','{R}7/{B}',2,'3','5 b7 1'),C('IV','4','maj7',2,'1','3 5 7'),C('V7/V','2','{R}7/{B}',2,'3','5 b7 1'),
      C('V','5','7',2,'1','3 5 b7'),C('V7/vi','3','{R}7/{B}',2,'3','5 b7 1'),C('vi','6','m7',2,'1','b3 5 b7'),C('V7/I','5','{R}7/{B}',2,'3','5 b7 1'),C('I','1','maj7',4,'1','3 5 7')]},
};
export const FAMILY={colour:'Colour',movement:'Movement',fills:'Fills',warmup:'Warm-up'};
/* The order focus moves arrive in: one a week, each building on the last. */
export const MOVE_ORDER=['ext251','sus','ttslide','gospel','upper','smash','borrow','parallel','mu'];
export const WARMUP='secdom';

/* A note spelt for the staff: name for display, letter + accidental for notation, pitch class. */
function note(root,[d,s]){let n=spell(root,d,s);if(hasDouble(n.name))n={name:pretty(MAJ_NAMES[n.pc]),ascii:MAJ_NAMES[n.pc],pc:n.pc};
  return{name:n.name,letter:n.ascii[0],acc:[...n.ascii.slice(1)].reduce((a,c)=>a+(c==='#'?1:-1),0),pc:n.pc};}
/* A key degree as a chord root. A root with a double accidental falls back to the simpler name, and so does an
   F♭, C♭, E♯ or B♯ root whose chord would need one (C♭m6 becomes Bm6); otherwise the key's own spelling stands,
   so the ♯iv°7 of B major is E♯°7 (E♯ G♯ B D), not F°7. */
function keyDeg(key,tok,tones=[]){const[d,s]=KD[tok];let r=spell(key,d,s);
  const needs=hasDouble(r.name)||(/^(F♭|C♭|E♯|B♯)$/.test(r.name)&&tones.some(t=>hasDouble(spell(r.ascii,...CT[t]).name)));
  if(needs)r={name:pretty(MAJ_NAMES[r.pc]),ascii:MAJ_NAMES[r.pc],pc:r.pc};return r;}
const above=(prev,pc)=>prev+1+(((pc-(prev+1))%12)+12)%12;

/* Spell and voice a move in a key. Returns the chords with LH, RH and fill notes placed on the keyboard:
   the bass sits around A2 (or follows the last bass note), the right hand sits above the left and moves as
   little as possible from chord to chord. Plain chords may be inverted; spiced voicings keep their written order. */
export function realise(id,pc,which='spiced'){const M=MOVES[id],key=MAJ_NAMES[pc],src=M[which];if(!src)return null;
  let prevBass=null,prevRH=null,prevTop=null;
  return src.map(ch=>{const r=keyDeg(key,ch.root,[...ch.lh,...ch.rh]);
    const lhN=ch.lh.map(t=>note(r.ascii,CT[t])),rhN=ch.rh.map(t=>note(r.ascii,CT[t]));
    const name=ch.name.replace(/\{([^}]+)\}/g,(_,t)=>t==='R'?r.name:t==='B'?lhN[0].name:note(r.ascii,CT[t.slice(2)]).name);
    let b=nearest(lhN[0].pc,M.lhFollow&&prevBass!=null?prevBass:(M.lhStart??45));while(b<33)b+=12;while(b>(M.lhFollow?57:52))b-=12;prevBass=b;
    const lh=[];lhN.forEach((n,i)=>lh.push({...n,midi:i?above(lh[i-1].midi,n.pc):b}));
    // keep the left hand below the right: if its top note would pass D4, take the whole hand down an octave
    if(lh[lh.length-1].midi>62&&b-12>=33){lh.forEach(n=>n.midi-=12);prevBass=b-12;}
    const lhTop=lh[lh.length-1].midi;let best=null;
    const orders=which==='plain'?rhN.map((_,k)=>[...rhN.slice(k),...rhN.slice(0,k)]):[rhN];
    for(const ord of orders)for(let m0=52;m0<=79;m0++){if((m0-ord[0].pc)%12)continue;if(m0<=lhTop)continue;const rh=[];ord.forEach((n,i)=>rh.push({...n,midi:i?above(rh[i-1].midi,n.pc):m0}));
      const top=rh[rh.length-1].midi;if(top>84)continue;const cost=(prevRH?vlCost(rh,prevRH):Math.abs(top-72)*2)+Math.abs(top-72)*.5;if(!best||cost<best.cost)best={rh,cost};}
    const rh=best.rh;prevRH=rh;prevTop=rh[rh.length-1].midi;
    let fill=[],grace=null;
    if(ch.fill){let ref=ch.up?prevTop-5:Math.min(prevTop+3,78);fill=toks(ch.fill).map(t=>{const[tok,len]=t.split(':');const n=note(key,KD[tok]);let m=nearest(n.pc,ref);while(m<60)m+=12;while(m>88)m-=12;ref=m;return{...n,midi:m,eighths:+(len||1)};});
      if(ch.grace){const g=note(key,KD[ch.grace]);grace={...g,midi:nearest(g.pc,fill[0].midi)};}}
    return{rn:ch.rn,name,beats:ch.beats,lh,rh,fill,grace,root:r.name};});}

/* Chords grouped into 4/4 bars. */
export function bars(chords){const out=[[]];let t=0;for(const c of chords){if(t>=4){out.push([]);t=0;}out[out.length-1].push(c);t+=c.beats;}return out;}
