import {MOVES,MOVE_ORDER,WARMUP,ORDER_INTRO,CYCLE4} from '../theory/index.js';
import {state,save} from './store.js';
import {dayNum} from './dates.js';

/* Progress on moves. Each move is learnt one key at a time, in an easy order round the keys (C, F, G, B♭, D …):
   copy it until there are 5 clean reps, then play it from memory. A key learnt from memory comes back for recall
   after a day, then at growing intervals. */
export const KEY_PATH=ORDER_INTRO;
export const REPS=5,SOLID=3;

export function moveState(id){const M=state.moves[id]||(state.moves[id]={keys:{}});return M;}
export function keyState(id,pc){const K=moveState(id).keys;return K[pc]||(K[pc]={reps:0,learnt:false,int:0,due:null,ok:0,miss:0});}
const peek=(id,pc)=>state.moves[id]?.keys?.[pc];
export const learntKeys=id=>KEY_PATH.filter(pc=>peek(id,pc)?.learnt);
export const currentKey=id=>KEY_PATH.find(pc=>!peek(id,pc)?.learnt)??KEY_PATH[0];
export const isSolid=id=>learntKeys(id).length>=SOLID;

/* The focus move: the one you chose, otherwise the first in the weekly order that isn't solid yet. */
export function focusId(){const f=state.focus;if(f&&MOVES[f]&&f!==WARMUP)return f;return MOVE_ORDER.find(id=>!isSolid(id))??MOVE_ORDER[MOVE_ORDER.length-1];}
export function setFocus(id){state.focus=id;save();}
export const nextFocus=()=>MOVE_ORDER.find(id=>id!==focusId()&&!isSolid(id));

export function addRep(id,pc,d){const k=keyState(id,pc);k.reps=Math.max(0,k.reps+d);save();}
/* Played from memory while learning. A miss sends you back to copying, two reps short. */
export function memoryResult(id,pc,ok){const k=keyState(id,pc),today=dayNum();
  if(ok){k.ok++;if(!k.learnt){k.learnt=true;k.int=1;k.due=today+1;}}
  else{k.miss++;k.reps=Math.min(k.reps,REPS-2);}
  k.last=today;save();}
/* Recall of a learnt key on a later day: the gap grows when you get it, and drops to a day when you don't. */
export function recallResult(id,pc,ok){const k=keyState(id,pc),today=dayNum();
  if(ok){k.ok++;k.int=Math.max(2,Math.round((k.int||1)*2.5));}else{k.miss++;k.int=1;}
  k.due=today+k.int;k.last=today;save();}

/* Learnt keys due for recall, oldest first, one per move before any move repeats. */
export function dueRecalls(limit=2,today=dayNum()){const due=[];
  for(const id of Object.keys(state.moves||{})){if(!MOVES[id]||id===focusId())continue;
    for(const pc of learntKeys(id)){const k=peek(id,pc);if(k.due!=null&&k.due<=today)due.push({id,pc,due:k.due});}}
  due.sort((a,b)=>a.due-b.due);const out=[],seen=new Set();
  for(const d of due)if(!seen.has(d.id)&&out.length<limit){out.push(d);seen.add(d.id);}
  for(const d of due)if(out.length<limit&&!out.includes(d))out.push(d);
  return out;}

/* Today's session: a two-minute warm-up in a key that moves round the circle of 4ths each day, ten minutes on
   the focus move in its current key, and recall of older moves from memory. */
export function movePlan(today=dayNum()){const id=focusId();
  return{warm:{id:WARMUP,pc:CYCLE4[((today%12)+12)%12]},focus:{id,pc:currentKey(id)},recalls:dueRecalls(2,today)};}
