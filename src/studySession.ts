import {questionById,studyBank,studyTopics,type StudyTopic} from './studyBank';
export type StudyMode='practice'|'assessment'|'mock';
export interface StudySession {
 version:1;mode:StudyMode;ids:string[];index:number;answers:Record<string,string>;
 checked:string[];hints:string[];flags:string[];startedAt:number;deadline:number|null;submitted:boolean;expired:boolean;
}
export const sessionKey=(mode:StudyMode)=>`geometry-lab-study-v1-${mode}`;
export function selectQuestions(mode:StudyMode,topic:StudyTopic|'All topics'='All topics',random:()=>number=Math.random){
 const groups=studyTopics.filter(t=>topic==='All topics'||t===topic).map(t=>{
  const items=studyBank.filter(q=>q.topic===t).map(q=>q.id);
  for(let i=items.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[items[i],items[j]]=[items[j],items[i]];}
  return items;
 });
 const count=mode==='mock'?18:mode==='assessment'?12:6;
 const ids:string[]=[];
 for(let round=0;round<6&&ids.length<count;round++)for(const group of groups){if(ids.length<count&&group[round])ids.push(group[round]);}
 return mode==='practice'?ids.sort((a,b)=>['Foundation','Apply','Challenge'].indexOf(questionById.get(a)!.level)-['Foundation','Apply','Challenge'].indexOf(questionById.get(b)!.level)):ids;
}
export function createSession(mode:StudyMode,ids:string[],timed=false,now=Date.now()):StudySession {
 return {version:1,mode,ids,index:0,answers:{},checked:[],hints:[],flags:[],startedAt:now,deadline:mode==='mock'&&timed?now+20*60*1000:null,submitted:false,expired:false};
}
export function expireSession(s:StudySession,now=Date.now()):StudySession {
 return !s.submitted&&s.deadline!==null&&now>=s.deadline?{...s,submitted:true,expired:true}:s;
}
export function readSession(mode:StudyMode):{session:StudySession|null;unavailable:boolean}{
 try{
  const raw=localStorage.getItem(sessionKey(mode));if(!raw)return {session:null,unavailable:false};
  const s=JSON.parse(raw) as StudySession;
  if(!s||s.version!==1||s.mode!==mode||!Array.isArray(s.ids)||!s.ids.length||s.ids.length>studyBank.length||new Set(s.ids).size!==s.ids.length||!s.ids.every(id=>questionById.has(id))||!Number.isInteger(s.index)||s.index<0||s.index>=s.ids.length||typeof s.submitted!=='boolean'||typeof s.expired!=='boolean'||!Number.isFinite(s.startedAt)||s.startedAt<0||!(s.deadline===null||(mode==='mock'&&Number.isFinite(s.deadline)&&s.deadline===s.startedAt+1200000))||!s.answers||typeof s.answers!=='object'||Array.isArray(s.answers)||!Object.entries(s.answers).every(([id,a])=>s.ids.includes(id)&&questionById.get(id)!.choices.includes(a))||![s.checked,s.hints,s.flags].every(list=>Array.isArray(list)&&list.every(id=>s.ids.includes(id)))||!s.checked.every(id=>s.answers[id]!==undefined))return {session:null,unavailable:false};
  return {session:expireSession(s),unavailable:false};
 }catch{return {session:null,unavailable:true};}
}
export function saveSession(s:StudySession){try{localStorage.setItem(sessionKey(s.mode),JSON.stringify(s));return true;}catch{return false;}}
export function isCorrect(s:StudySession,id:string){return (s.mode!=='practice'||s.checked.includes(id))&&s.answers[id]===questionById.get(id)?.answer;}
export function sessionScore(s:StudySession){return s.ids.filter(id=>isCorrect(s,id)).length;}
export function topicScores(s:StudySession){return studyTopics.map(topic=>{const ids=s.ids.filter(id=>questionById.get(id)!.topic===topic);return {topic,total:ids.length,correct:ids.filter(id=>isCorrect(s,id)).length};}).filter(t=>t.total>0);}

export function clearStudySessions(){try{for(const mode of ['practice','assessment','mock'] as const)localStorage.removeItem(sessionKey(mode));return true;}catch{return false;}}
