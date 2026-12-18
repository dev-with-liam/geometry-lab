import { Check, Circle, GraduationCap } from 'lucide-react';
import {gradeOptions,type Grade} from './GradeSelector';
import {questions,topics,questionHref,gradeLabel,shapes,type ShapeFilter} from './questions';
import ShapeIcon from './ShapeIcon';
import type {Progress} from './progress';
import type {PracticeProgress} from './practiceProgress';
export default function QuestionSidebar({route,grade,onGrade,shape,onShape,progress,practice}:{route:string;grade:Grade;onGrade:(g:Grade)=>void;shape:ShapeFilter;onShape:(shape:ShapeFilter)=>void;progress:Progress;practice:PracticeProgress}) {
 const visible=questions.filter(q=>(grade==='all'||q.grade===grade)&&(shape==='all'||q.shape===shape));
 const completed=questions.filter(q=>(q.id==='a02'?progress:practice[q.id])?.stage==='done').length;
 return <aside className="question-sidebar"><div className="sidebar-title"><GraduationCap size={21}/><h2>Practice questions</h2></div><p className="sidebar-progress">{completed} of {questions.length} completed</p>
 <label htmlFor="sidebar-grade">Filter questions by grade</label><select id="sidebar-grade" value={grade} onChange={e=>onGrade(e.target.value as Grade)}>{gradeOptions.map(g=><option key={g.id} value={g.id}>{g.label}</option>)}</select>
 <label htmlFor="sidebar-shape">Filter questions by shape</label><select id="sidebar-shape" value={shape} onChange={e=>onShape(e.target.value as ShapeFilter)}><option value="all">All shapes</option>{shapes.map(s=><option key={s}>{s}</option>)}</select><nav aria-label="Practice questions">{topics.map(topic=>{const list=visible.filter(q=>q.topic===topic);return list.length>0&&<section key={topic}><h3>{topic}<span>{list.length}</span></h3>{list.map(q=>{const p=q.id==='a02'?progress:practice[q.id];const status=p?.stage==='done'?'Completed':p&&(p.stage!=='predict'||p.hints>0)?'In progress':'Not started';return <a key={q.id} href={questionHref(q)} aria-current={route===questionHref(q).slice(1)?'page':undefined}><ShapeIcon shape={q.shape}/><span>{q.title}<small>{q.shape} · {gradeLabel(q.grade)}<br/>{status}</small></span>{status==='Completed'?<Check size={16} aria-hidden="true"/>:<Circle size={9} aria-hidden="true"/>}</a>;})}</section>;})}</nav>
 {visible.length===0&&<div className="sidebar-empty"><p>No questions match this grade and shape.</p><button onClick={()=>{onGrade('all');onShape('all');}}>Show all questions</button></div>}
 <p className="sidebar-note">Pick any question. Your progress is saved as you go.</p></aside>;
}
