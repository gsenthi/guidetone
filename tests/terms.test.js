// Checks the Terms dictionary: ids and links are valid, and every example spells cleanly in all 12 keys.
import {describe,it,expect} from 'vitest';
import {TERMS,TERM_CATS,MOVES,QUAL,chordsInKey} from '../src/theory/index.js';

const ids=new Set(TERMS.map(t=>t.id));
describe('terms',()=>{
  it('ids are unique and every link points somewhere',()=>{
    expect(ids.size).toBe(TERMS.length);
    for(const t of TERMS){expect(TERM_CATS[t.cat],t.id).toBeTruthy();
      for(const a of t.also||[])expect(ids.has(a),`${t.id} → ${a}`).toBe(true);
      if(t.move)expect(MOVES[t.move],`${t.id} → ${t.move}`).toBeTruthy();}
  });
  it('examples use known chord qualities and spell without double accidentals in every key',()=>{
    for(const t of TERMS)if(t.ex)for(let pc=0;pc<12;pc++){for(const [, , ,q] of t.ex)expect(QUAL[q],`${t.id}: ${q}`).toBeTruthy();
      for(const c of chordsInKey(t.ex,pc,'maj'))expect(c.sym,`${t.id} in ${pc}`).not.toMatch(/[𝄫𝄪]/);}
  });
  it('examples in C say what the definitions say',()=>{
    const ex=id=>chordsInKey(TERMS.find(t=>t.id===id).ex,0,'maj').map(c=>c.sym);
    expect(ex('secdom')).toEqual(['Cmaj7','A7','Dm7','G7','Cmaj7']);
    expect(ex('tt')).toEqual(['Dm7','D♭7','Cmaj7']);
    expect(ex('backdoor')).toEqual(['Fm7','B♭7','Cmaj7']);
    expect(ex('borrowiiV')).toEqual(['A♭m7','D♭7','Cmaj7']);
    expect(ex('passdim')).toEqual(['Cmaj7','C♯°7','Dm7']);
    expect(ex('diatonic')).toEqual(['Cmaj7','Dm7','Em7','Fmaj7','G7','Am7','Bm7♭5']);
    expect(ex('modal')).toEqual(['Cmaj7','A♭maj7','Fm7','B♭7','Cmaj7']);
    expect(ex('ust')).toEqual(['G13♭9','Cmaj7']);
    expect(chordsInKey(TERMS.find(t=>t.id==='secdom').ex,7,'maj').map(c=>c.sym)).toEqual(['Gmaj7','E7','Am7','D7','Gmaj7']);
  });
});
