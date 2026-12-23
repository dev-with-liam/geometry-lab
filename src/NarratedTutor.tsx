import {useEffect,useMemo,useRef,useState} from 'react';
import {Pause,Play,RotateCcw,Volume2,VolumeX,X} from 'lucide-react';
import type {Question} from './questions';
import {tutorLesson} from './tutorLesson';
import TutorArt from './TutorArt';

type AudioState='ready'|'speaking'|'paused'|'finished'|'unavailable'|'blocked';
export function narrationDuration(text:string,rate:number){return Math.max(6000,Math.min(35000,text.split(/\s+/).length/2.5*1000/rate));}
function savedSound(){try{return localStorage.getItem('geometry-lab-tutor-sound')!=='off';}catch{return true;}}
export default function NarratedTutor({question,onClose,autoPlay=true}:{question:Question;onClose:()=>void;autoPlay?:boolean}){
 const lesson=useMemo(()=>tutorLesson(question),[question]);
 const [index,setIndex]=useState(0),[playing,setPlaying]=useState(autoPlay),[revision,setRevision]=useState(0),[progress,setProgress]=useState(0),[complete,setComplete]=useState(false);
 const [sound,setSound]=useState(savedSound),[rate,setRate]=useState(1),[voiceURI,setVoiceURI]=useState(''),[voices,setVoices]=useState<SpeechSynthesisVoice[]>([]);
 const [reduced,setReduced]=useState(()=>document.documentElement.dataset.reducedMotion==='true'||(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches));
 const supported=typeof window!=='undefined'&&'speechSynthesis' in window&&'SpeechSynthesisUtterance' in window;
 const [audioState,setAudioState]=useState<AudioState>(supported?'ready':'unavailable');
 const elapsed=useRef(0),speechDone=useRef(!sound||!supported),started=useRef(false),speaking=useRef(false),utterance=useRef<SpeechSynthesisUtterance|null>(null),generation=useRef(0),heading=useRef<HTMLHeadingElement>(null);
 const step=lesson.steps[index],duration=narrationDuration(step.narration,rate);
 useEffect(()=>{heading.current?.focus({preventScroll:true});heading.current?.scrollIntoView?.({block:'start',behavior:'instant'});},[]);
 useEffect(()=>{if(!supported)return;const update=()=>setVoices(window.speechSynthesis.getVoices().filter(v=>v.lang.toLowerCase().startsWith('en')));update();window.speechSynthesis.addEventListener?.('voiceschanged',update);return()=>window.speechSynthesis.removeEventListener?.('voiceschanged',update);},[supported]);
 // One speech session belongs to one step. Invalidating its token precedes cancellation,
 // so delayed native end/error events cannot advance a new lesson or a closed player.
 useEffect(()=>{
  const token=++generation.current;elapsed.current=0;started.current=false;speaking.current=false;speechDone.current=!sound||!supported;setProgress(reduced?1:0);setComplete(false);
  if(supported){window.speechSynthesis.cancel();window.speechSynthesis.resume();}
  if(sound&&supported){
   const speech=new SpeechSynthesisUtterance(step.narration);speech.lang='en-US';speech.rate=rate;const voice=window.speechSynthesis.getVoices().find(v=>v.voiceURI===voiceURI);if(voice)speech.voice=voice;
   speech.onstart=()=>{if(generation.current!==token)return;speaking.current=true;setAudioState('speaking');};
   speech.onend=()=>{if(generation.current!==token)return;speechDone.current=true;speaking.current=false;setAudioState('finished');};
   speech.onerror=()=>{if(generation.current!==token)return;speechDone.current=true;speaking.current=false;setAudioState('blocked');};
   utterance.current=speech;setAudioState('ready');
  }else{utterance.current=null;setAudioState(supported?'ready':'unavailable');}
  return()=>{generation.current++;utterance.current=null;if(supported)window.speechSynthesis.cancel();};
 },[step.narration,revision,sound,supported,voiceURI,rate,reduced]);
 useEffect(()=>{
  if(!supported||!sound||speechDone.current)return;
  if(playing){if(!started.current&&utterance.current){started.current=true;try{window.speechSynthesis.speak(utterance.current);}catch{speechDone.current=true;setAudioState('blocked');}}else{window.speechSynthesis.resume();if(speaking.current)setAudioState('speaking');}}
  else if(started.current){window.speechSynthesis.pause();setAudioState('paused');}
 },[playing,index,revision,sound,supported,voiceURI,rate,reduced]);
 useEffect(()=>{
  if(!playing)return;
  let advancing=false;
  const timer=setInterval(()=>{
   elapsed.current+=50;
   setProgress(reduced?1:Math.min(1,elapsed.current/duration));
   if(sound&&supported&&!speechDone.current&&((!speaking.current&&elapsed.current>4500)||elapsed.current>Math.max(60000,duration*3))){
    generation.current++;window.speechSynthesis.cancel();speechDone.current=true;setAudioState('blocked');
   }
   if(elapsed.current>=duration&&speechDone.current&&!advancing){
    advancing=true;clearInterval(timer);
    if(index<lesson.steps.length-1)setIndex(i=>i+1);else{setPlaying(false);setComplete(true);setProgress(1);}
   }
  },50);
  return()=>clearInterval(timer);
 },[playing,index,revision,sound,supported,voiceURI,rate,reduced,duration,lesson.steps.length]);
 function go(next:number){setIndex(next);setRevision(r=>r+1);setPlaying(true);}
 function toggleSound(){const next=!sound;setSound(next);try{localStorage.setItem('geometry-lab-tutor-sound',next?'on':'off');}catch{/* Sound remains usable without storage. */}}
 return <section className="narrated-tutor" aria-labelledby="tutor-title" data-reduced-motion={reduced}>
 <header className="tutor-header"><div><span className="eyebrow">LET’S WORK THROUGH IT TOGETHER</span><h2 id="tutor-title" ref={heading} tabIndex={-1}>A step-by-step explanation</h2><p>{question.title} · {lesson.steps.length} steps</p></div><button aria-label="Close explanation and try the answer" onClick={onClose}><X size={19}/></button></header>
 <div className="tutor-body"><div className="tutor-screen"><span className="tutor-step-badge">Step {index+1} of {lesson.steps.length} · {complete?'Complete':playing?'Playing':'Paused'}</span><TutorArt question={question} step={step} progress={progress}/><div className="tutor-visual-progress" aria-label="Step progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress*100)}><span style={{width:`${progress*100}%`}}/></div></div><div className="tutor-caption" aria-live="polite" aria-atomic="true"><span className="eyebrow">STEP {index+1}</span><h3>{step.title}</h3><p>{step.narration}</p><div className="tutor-calculation">{step.calculation}</div></div></div>
 <div className="tutor-controls"><button className="primary" onClick={()=>complete?go(0):setPlaying(p=>!p)}>{playing?<Pause size={17}/>:<Play size={17}/>} {complete?'Replay explanation':playing?'Pause explanation':'Play explanation'}</button><button disabled={index===0} onClick={()=>go(index-1)}>Previous</button><button disabled={index===lesson.steps.length-1} onClick={()=>go(index+1)}>Next</button><button onClick={()=>go(index)}><RotateCcw size={16}/>Replay this step</button><button aria-pressed={sound} disabled={!supported} onClick={toggleSound}>{sound&&supported?<Volume2 size={17}/>:<VolumeX size={17}/>} {sound&&supported?'Sound on':'Sound off'}</button><button className="tutor-return" onClick={onClose}>Try my answer</button></div>
 <div className="tutor-audio-settings"><label>Voice<select value={voiceURI} disabled={!supported} onChange={e=>setVoiceURI(e.target.value)}><option value="">Device default (English)</option>{voices.map(v=><option key={v.voiceURI} value={v.voiceURI}>{v.name}</option>)}</select></label><label>Speed<select value={rate} onChange={e=>setRate(Number(e.target.value))}><option value="0.8">Slower · 0.8×</option><option value="1">Normal · 1×</option><option value="1.2">Faster · 1.2×</option></select></label><label className="tutor-motion"><input type="checkbox" checked={reduced} onChange={e=>setReduced(e.target.checked)}/>Less motion</label></div>
 <p className="tutor-audio-status" role="status">{!supported?'Spoken audio is unavailable in this browser. The complete captions and visual explanation still work.':audioState==='blocked'?'Audio could not start. Press Replay this step to try again, or continue with the captions.':!sound?'Sound is off. Captions explain every step.':audioState==='paused'?'Narration paused.':audioState==='speaking'?'Narration is playing with your device’s voice.':'Narration uses your device’s voice. Changing voice or speed restarts the current step.'}</p>
 <details className="tutor-transcript"><summary>Read all explanation steps</summary><ol>{lesson.steps.map((s,i)=><li key={i}><strong>{s.title}</strong><p>{s.narration}</p><p className="tutor-transcript-math">{s.calculation}</p></li>)}</ol></details>
 </section>;
}
