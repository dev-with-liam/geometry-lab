import { fresh, type Progress } from './progress';
import {questions} from './questions';
export const practiceStorageKey='geometry-lab-questions-v1';
export type PracticeProgress = Record<string,Progress>;
export function loadPractice():{items:PracticeProgress;unavailable:boolean} {
 try {
  const raw=localStorage.getItem(practiceStorageKey);if(!raw)return {items:{},unavailable:false};
  const parsed=JSON.parse(raw);const items:PracticeProgress={};
  if(parsed.version!==1||!parsed.items||typeof parsed.items!=='object')return {items,unavailable:false};
  for(const q of questions.filter(q=>q.id!=='a02')){
   const p=parsed.items[q.id];
   if(p&&p.schema===1&&p.content===fresh().content&&['predict','explore','explain','done'].includes(p.stage)&&Number.isInteger(p.hints)&&p.hints>=0&&p.hints<=2&&typeof p.revealed==='boolean'&&Array.isArray(p.attempts)&&p.attempts.every((a:Progress['attempts'][number])=>a&&typeof a.value==='string'&&typeof a.unit==='string'&&typeof a.correct==='boolean'&&Number.isInteger(a.hints)&&a.hints>=0&&a.hints<=2&&typeof a.revealed==='boolean'))items[q.id]=p;
  }
  return {items,unavailable:false};
 }catch{return {items:{},unavailable:true};}
}
export function savePractice(items:PracticeProgress) {try{localStorage.setItem(practiceStorageKey,JSON.stringify({version:1,items}));return true;}catch{return false;}}
