export type Stage = 'predict'|'explore'|'explain'|'done';
export interface Attempt {value:string;unit:string;correct:boolean;hints:number;revealed:boolean}
export interface Progress {schema:1;content:'a02-v1';stage:Stage;attempts:Attempt[];hints:number;revealed:boolean}
export const fresh = ():Progress => ({schema:1,content:'a02-v1',stage:'predict',attempts:[],hints:0,revealed:false});
export const storageKey='geometry-lab-progress';
export function loadProgress():{progress:Progress;unavailable:boolean} {
 try {const raw=localStorage.getItem(storageKey); if(!raw)return {progress:fresh(),unavailable:false}; const p=JSON.parse(raw);
 if(p.schema!==1||p.content!=='a02-v1'||!['predict','explore','explain','done'].includes(p.stage)||!Number.isInteger(p.hints)||p.hints<0||p.hints>2||typeof p.revealed!=='boolean'||!Array.isArray(p.attempts)||!p.attempts.every((a:Attempt)=>typeof a.value==='string'&&typeof a.unit==='string'&&typeof a.correct==='boolean'&&Number.isInteger(a.hints)&&a.hints>=0&&a.hints<=2&&typeof a.revealed==='boolean'))return {progress:fresh(),unavailable:false};
 return {progress:p,unavailable:false};
 }catch{return {progress:fresh(),unavailable:true};}
}
export function saveProgress(p:Progress) {try{localStorage.setItem(storageKey,JSON.stringify(p));return true;}catch{return false;}}
