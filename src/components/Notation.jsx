import {useEffect,useRef,useState} from 'react';

/* A grand staff drawn by abcjs from ABC text. Notes and symbols take the page's ink colour, so the staff
   follows light, dark and black & white looks. On a narrow screen it wraps to two bars a line so it stays
   readable. abcjs loads on first use, in its own chunk. */
let lib=null;const load=()=>lib||(lib=import('abcjs').then(m=>m.default||m));
const perLine=()=>window.innerWidth<600?2:4;
export function Notation({abc,label}){const ref=useRef(null);const[bars,setBars]=useState(perLine);
  useEffect(()=>{const on=()=>setBars(perLine());window.addEventListener('resize',on);return()=>window.removeEventListener('resize',on);},[]);
  useEffect(()=>{let live=true;load().then(abcjs=>{const el=ref.current;if(!live||!el)return;
    abcjs.renderAbc(el,abc,{responsive:'resize',foregroundColor:'currentColor',paddingtop:0,paddingbottom:0,paddingleft:0,paddingright:0,
      staffwidth:bars===2?380:760,wrap:{minSpacing:1.6,maxSpacing:2.8,preferredMeasuresPerLine:bars}});});return()=>{live=false;};},[abc,bars]);
  return <div className="notation" ref={ref} role="img" aria-label={label}/>;}
