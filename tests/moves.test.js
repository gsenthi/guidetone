// Checks the moves: spelling and voicing in all 12 keys, the notation they produce, and the learning loop.
import {describe,it,expect,beforeEach} from 'vitest';
import {MOVES,MOVE_ORDER,realise,bars,toAbc,keyAccidentals,abcPitch,spell} from '../src/theory/index.js';
import {state,setState,defaults} from '../src/engine/store.js';
import {KEY_PATH,REPS,currentKey,learntKeys,addRep,memoryResult,recallResult,dueRecalls,focusId,movePlan} from '../src/engine/moves.js';
import {dayNum} from '../src/engine/dates.js';

const KEYS=[...Array(12).keys()];
const names=v=>v.map(n=>n.name).join(' ');
const all=(fn)=>{for(const id in MOVES)for(const which of ['plain','spiced'])for(const pc of KEYS){const r=realise(id,pc,which);if(r)fn(r,id,which,pc);}};

describe('moves: spelling and voicing',()=>{
  it('every bar is four beats, and fills fit inside their chord',()=>{
    all((r,id,which)=>{for(const b of bars(r))expect(b.reduce((a,c)=>a+c.beats,0),`${id} ${which}`).toBe(4);
      for(const c of r)expect(c.fill.reduce((a,f)=>a+f.eighths,0)).toBeLessThan(c.beats*2);});
  });

  it('every note is spelt from its degree, with no double accidentals',()=>{
    all((r,id,which,pc)=>{for(const c of r)for(const n of [...c.lh,...c.rh,...c.fill]){
      expect(n.name,`${id} ${which} in ${pc}: ${c.name}`).not.toMatch(/[𝄫𝄪]/);
      expect(n.midi%12).toBe(n.pc);}});
  });

  it('the right hand sits above the left, within reach',()=>{
    all((r,id,which,pc)=>{for(const c of r){const lhTop=Math.max(...c.lh.map(n=>n.midi)),rh=c.rh.map(n=>n.midi);
      expect(Math.min(...rh),`${id} ${which} ${pc} ${c.name}`).toBeGreaterThan(lhTop);
      expect(Math.max(...rh)-Math.min(...rh)).toBeLessThanOrEqual(12);
      expect(c.lh[0].midi).toBeGreaterThanOrEqual(33);}});
  });

  it('extensions on the ii–V–I in C',()=>{
    const r=realise('ext251',0);
    expect(r.map(c=>c.name)).toEqual(['Dm11','G13','Cmaj9','C6/9']);
    expect(r.map(c=>names(c.rh))).toEqual(['C F G','B E A','B D E','A D E']);
    expect(names(r[1].lh)).toBe('G F');
  });

  it('sus chords are named as the IV over the V, and the 4th falls to the 3rd',()=>{
    const r=realise('sus',0);
    expect(r.map(c=>c.name)).toEqual(['Dm9','F/G','Fmaj7/G','G13sus4','G13','Cmaj9']);
    const [sus,res]=[r[3].rh,r[4].rh];expect(sus.find(n=>n.name==='C').midi-res.find(n=>n.name==='B').midi).toBe(1);
    expect(realise('sus',1).map(c=>c.name).slice(1,3)).toEqual(['G♭/A♭','G♭maj7/A♭']);
  });

  it('tritone sub: the bass falls by semitones and every right-hand voice moves by step',()=>{
    for(const pc of KEYS){const r=realise('ttslide',pc);
      for(const [a,b] of [[0,1],[1,2]]){expect(Math.abs(r[a].lh[0].midi-r[b].lh[0].midi)).toBe(1);
        r[a].rh.forEach((n,i)=>expect(Math.abs(n.midi-r[b].rh[i].midi),`key ${pc}`).toBeLessThanOrEqual(2));}
      // the slide chord is the I shape a semitone higher
      r[3].rh.forEach((n,i)=>expect(n.midi-r[4].rh[i].midi).toBe(1));}
    const c=realise('ttslide',0);expect(c[1].name).toBe('D♭9♯11');expect(names(c[1].lh)).toBe('D♭ C♭');expect(names(c[1].rh)).toBe('F G E♭');
  });

  it('gospel walk-up: the bass climbs I, 3, 4, ♯4, 5 in every key',()=>{
    for(const pc of KEYS){const b=realise('gospel',pc).map(c=>c.lh[0].midi);expect([b[1]-b[0],b[2]-b[1],b[3]-b[2],b[4]-b[3]],`key ${pc}`).toEqual([4,1,1,1]);}
    expect(realise('gospel',0).map(c=>c.name)).toEqual(['C','C/E','F','F♯°7','C/G','G7sus4','G7','Fm6/C','C']);
    expect(realise('gospel',11)[3].name).toBe('E♯°7');
    expect(names(realise('gospel',11)[3].rh)).toBe('G♯ B D');
  });

  it('upper-structure triads: E over G7, D over Cmaj7',()=>{
    const r=realise('upper',0);expect(names(r[1].rh)).toBe('E A♭ B');expect(names(r[3].rh)).toBe('D F♯ A');
  });

  it('secondary-dominant warm-up: the bass climbs by semitones',()=>{
    for(const pc of KEYS){const b=realise('secdom',pc).map(c=>c.lh[0].midi);for(let i=1;i<b.length;i++)expect(b[i]-b[i-1],`key ${pc} step ${i}`).toBeGreaterThanOrEqual(0);
      expect(b[b.length-1]-b[0]).toBe(12);}
    expect(realise('secdom',0).map(c=>c.name).slice(0,4)).toEqual(['Cmaj7','A7/C♯','Dm7','B7/D♯']);
  });

  it('borrowed ii–Vs: a minor 11 and a 13sus4 a whole step below, landing on your own I',()=>{
    const r=realise('borrow',0);
    expect(r.map(c=>c.name)).toEqual(['E♭m11','D♭13sus4','Cmaj9','Fm11','E♭13sus4','Cmaj9']);
    expect(names(r[0].rh)).toBe('D♭ G♭ A♭');expect(names(r[1].lh)).toBe('D♭ C♭');expect(names(r[1].rh)).toBe('G♭ B♭ E♭');
    for(const pc of KEYS){const c=realise('borrow',pc);for(const [m,s] of [[0,1],[3,4]])expect(((c[m].lh[0].midi-c[s].lh[0].midi)%12+12)%12,`key ${pc}`).toBe(2);
      expect(c[1].lh[0].midi-c[2].lh[0].midi,`♭II slides down a semitone, key ${pc}`).toBe(1);}
  });

  it('Mu chords: the 2nd sits a whole step under the 3rd, side by side, in every key',()=>{
    for(const pc of KEYS){const r=realise('mu',pc);for(const i of [0,2,4,5]){const [n2,n3]=r[i].rh;expect(n3.midi-n2.midi,`key ${pc} ${r[i].name}`).toBe(2);}
      const b=r.map(c=>c.lh[0].midi);expect([b[1]-b[0],b[2]-b[1],b[3]-b[2]],`bass walks I, 3, 4, 6 in key ${pc}`).toEqual([4,1,4]);}
    const c=realise('mu',0);expect(c.map(x=>x.name)).toEqual(['Cadd9','Cadd9/E','Fadd9','Fmaj9/A','Gadd9','Cadd9']);
    expect(names(c[0].rh)).toBe('D E G');expect(names(c[3].rh)).toBe('F G C E');expect(names(realise('mu',6)[2].rh)).toBe('D♭ E♭ G♭');
  });

  it('pentatonic fill: grace note from the ♭3, swoop down to the next chord',()=>{
    const c=realise('smash',0)[0];expect(c.grace.name).toBe('E♭');expect(names(c.fill)).toBe('E D C A');
    for(let i=1;i<c.fill.length;i++)expect(c.fill[i].midi).toBeLessThan(c.fill[i-1].midi);
  });
});

describe('moves: notation',()=>{
  it('key signatures',()=>{expect(keyAccidentals(11)).toEqual({F:1,C:1,G:1,D:1,A:1});expect(keyAccidentals(6)).toEqual({B:-1,E:-1,A:-1,D:-1,G:-1,C:-1});});
  it('pitches: middle C is C, the octaves either side c and C,',()=>{
    const n=(name,midi)=>({letter:name[0],acc:name.length>1?(name[1]==='#'?1:-1):0,midi});
    expect(abcPitch(n('C',60))).toBe('C');expect(abcPitch(n('C',72))).toBe('c');expect(abcPitch(n('C',48))).toBe('C,');
    expect(abcPitch(n('Cb',59))).toBe('C');expect(abcPitch(n('B#',60))).toBe('B,');
  });
  it('accidentals against the key signature and earlier in the bar',()=>{
    const abc=toAbc(realise('gospel',11),11);
    expect(abc).toContain('K:B');expect(abc).toContain('"E#°7"[GB=d]4');
    const smash=toAbc(realise('smash',0),0);expect(smash).toContain('{_e}=e d c A');
  });
  it('every move in every key gives one line per staff with whole bars',()=>{
    all((r,id,which,pc)=>{const abc=toAbc(r,pc,{rn:true});const lines=abc.split('\n').filter(l=>l.startsWith('[V:'));
      expect(lines.length).toBe(2);for(const l of lines)expect(l.trim().endsWith('|]'),`${id} ${which} ${pc}`).toBe(true);
      expect(abc).not.toContain('undefined');});
  });
  it('6/9 survives as a chord symbol',()=>{expect(toAbc(realise('ext251',0),0)).toContain('"C6⁄9"');});
});

describe('moves: learning loop',()=>{
  beforeEach(()=>setState(defaults()));
  it('starts on the first move in C, then moves round the keys',()=>{
    expect(focusId()).toBe(MOVE_ORDER[0]);expect(currentKey('ext251')).toBe(0);
    for(let i=0;i<REPS;i++)addRep('ext251',0,1);memoryResult('ext251',0,true);
    expect(learntKeys('ext251')).toEqual([0]);expect(currentKey('ext251')).toBe(KEY_PATH[1]);
  });
  it('a miss from memory sends you back two reps',()=>{
    for(let i=0;i<REPS;i++)addRep('sus',0,1);memoryResult('sus',0,false);
    expect(state.moves.sus.keys[0].reps).toBe(REPS-2);expect(state.moves.sus.keys[0].learnt).toBe(false);
  });
  it('recall comes due a day after learning, and the gap grows when you get it',()=>{
    memoryResult('sus',0,true);const k=state.moves.sus.keys[0];expect(k.due).toBe(dayNum()+1);
    expect(dueRecalls(2,dayNum()+1)).toEqual([{id:'sus',pc:0,due:dayNum()+1}]);
    recallResult('sus',0,true);expect(k.int).toBe(3);recallResult('sus',0,true);expect(k.int).toBe(8);
    recallResult('sus',0,false);expect(k.int).toBe(1);
  });
  it('three keys from memory makes a move solid, and the focus moves on',()=>{
    for(const pc of KEY_PATH.slice(0,3))memoryResult('ext251',pc,true);
    expect(focusId()).toBe(MOVE_ORDER[1]);
  });
  it('the plan: warm-up, focus, then recalls that are due',()=>{
    memoryResult('gospel',0,true);const p=movePlan(dayNum()+1);
    expect(p.focus).toEqual({id:'ext251',pc:0});expect(p.recalls).toEqual([{id:'gospel',pc:0,due:dayNum()+1}]);
    expect(MOVES[p.warm.id].fam).toBe('warmup');
  });
  it('spell() is what names the notes',()=>{expect(spell('Db',7,10).name).toBe('C♭');});
});
