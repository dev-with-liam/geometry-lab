import type {ReactNode} from 'react';
import WrongAnswerHint from './WrongAnswerHint';
import NarratedTutor from './NarratedTutor';
import {useRef,useState} from 'react';
import {Check,Lightbulb,Play} from 'lucide-react';
import {questions,questionHref,gradeLabel,checkQuestion,displayAnswer,expectedUnit,explanation,usesPi,type Question} from './questions';
import type {Progress} from './progress';
import WorksheetDiagram from './WorksheetDiagram';
import FormulaHelp from './FormulaHelp';
export default function PracticeWorkspace({question:q,progress:p,update}:{question:Question;progress:Progress;update:(p:Progress)=>void}) {
 const [value,setValue]=useState(''),[unit,setUnit]=useState(''),[feedback,setFeedback]=useState<ReactNode>(''),[work,setWork]=useState(''),[tutorOpen,setTutorOpen]=useState(false),[tutorSession,setTutorSession]=useState(0),[manualHint,setManualHint]=useState(false);
 const videoButton=useRef<HTMLButtonElement>(null);
 const answerInput=useRef<HTMLInputElement>(null);
 const wrongCount=p.attempts.filter(a=>!a.correct).length;
 function closeTutor(){setTutorOpen(false);(answerInput.current??videoButton.current)?.focus();}
 function submit(e:React.FormEvent){
  e.preventDefault();
  if(!unit){setFeedback('Choose a unit before checking your answer.');return;}
  const result=checkQuestion(q,value,unit);
  if(!result.valid){setFeedback(result.message);return;}
  const mistakes=wrongCount+(result.correct?0:1),showTutor=!result.correct&&mistakes>=3;
  setFeedback(result.correct?result.message:<WrongAnswerHint question={q} value={value} unit={unit} number={mistakes}/>);
  if(showTutor){setTutorSession(n=>n+1);setTutorOpen(true);}else if(result.correct)setTutorOpen(false);
  update({...p,hints:result.correct?p.hints:Math.max(p.hints,Math.min(2,mistakes)),revealed:p.revealed||showTutor,stage:result.correct?'explain':'explore',attempts:[...p.attempts,{value,unit,correct:result.correct,hints:p.hints,revealed:p.revealed}]});
 }
 const explained=p.stage==='explain'||p.stage==='done';const next=questions[questions.findIndex(item=>item.id===q.id)+1];
 return <section className="workspace practice-workspace worksheet"><div className="workspace-top"><a href="#/">All questions</a><span className="pill">{q.shape} · {q.topic} · {gradeLabel(q.grade)}</span></div><div className="lesson-title"><div><span className="eyebrow">{p.stage==='done'?'QUESTION COMPLETE':`QUESTION ${questions.findIndex(item=>item.id===q.id)+1} OF ${questions.length}`}</span><h1>{q.title}</h1><p>{q.prompt}</p>{q.context&&<div className="real-world-note"><span>GEOMETRY IN REAL LIFE</span><p>{q.context}</p></div>}</div></div>
 <div className="example-video-entry"><div><strong>Need an example?</strong><p id="example-video-help">Watch an animated, narrated walkthrough of this exact problem. It includes the answer and counts as help.</p></div><button ref={videoButton} className="primary" aria-expanded={tutorOpen} aria-describedby="example-video-help" onClick={()=>{setTutorSession(n=>n+1);setTutorOpen(true);if(!explained)update({...p,revealed:true});}}><Play size={18} aria-hidden="true"/>{tutorOpen?'Restart example video':'Watch example video'}</button></div>
 {tutorOpen&&<NarratedTutor key={`${q.id}-${tutorSession}`} question={q} onClose={closeTutor}/>}
 <div className="lesson-grid worksheet-sheet"><div className="worksheet-question"><WorksheetDiagram question={q}/><FormulaHelp key={q.id} question={q}/><label className="worksheet-work">Show your work <span>(optional)</span><textarea value={work} onChange={e=>setWork(e.target.value)} placeholder="Write your formula and calculation here."/></label></div><aside className="answer-panel"><span className="eyebrow">{explained?'CONNECT THE DOTS':'YOUR TURN'}</span><h2>{p.stage==='done'?'Nice work!':explained?'Here’s why it works.':q.scaling?'What is the multiplier?':`What is the ${q.topic.toLowerCase()}?`}</h2>{!explained&&<form noValidate onSubmit={submit}><div className="answer-fields"><label>Your answer<input ref={answerInput} value={value} inputMode="decimal" onChange={e=>setValue(e.target.value)} aria-describedby="practice-feedback"/></label><label>Unit<select value={unit} onChange={e=>setUnit(e.target.value)}><option value="">Choose</option><option>cm</option><option>cm²</option><option>cm³</option>{q.scaling&&<option>times</option>}</select></label></div><button className="primary full">{p.stage==='explore'?'Check again':'Check my answer'}</button></form>}
 <div id="practice-feedback" role="status" className={feedback?'feedback':''}>{feedback}</div>{wrongCount>=3&&!tutorOpen&&<button className="button full" onClick={()=>{setTutorSession(n=>n+1);setTutorOpen(true);}}>Watch the narrated explanation</button>}
 {explained?<><div className="explanation"><div className="volume-result">{q.topic} {usesPi(q)?'≈':'='} {displayAnswer(q)} {expectedUnit(q)}</div><p>{explanation(q)}</p></div>{p.stage!=='done'?<button className="primary full" onClick={()=>update({...p,stage:'done'})}>Finish question <Check size={16}/></button>:<><p>{p.revealed?'Completed with a worked solution.':p.hints?'Completed with hints.':'Question completed.'}</p>{next?<a className="button primary full" href={questionHref(next)}>Next question</a>:<a className="button primary full" href="#/progress">See my progress</a>}<a className="button full" href="#/">Choose another topic</a></>}</>:<><div className="hint-area"><button className="text-button" disabled={p.hints===2} onClick={()=>{setManualHint(true);update({...p,hints:Math.min(2,p.hints+1)});}}><Lightbulb size={18}/>{p.hints===2?'Both hints opened':'A little hint, please'}</button>{manualHint&&p.hints>0&&<p>{q.hints[p.hints-1]}</p>}</div><button className="text-button" onClick={()=>{setTutorOpen(false);setFeedback('Let’s work through it together. This counts as completion with help.');update({...p,stage:'explain',revealed:true});}}>Show me how it works</button></>}
 </aside></div></section>;
}
