import {useEffect,useId,useRef,useState} from 'react';
import {BookOpen,Layers,PenLine} from 'lucide-react';
import type {Lesson} from './lessonTypes';
import './lesson-media.css';

type Phase='Explore'|'Example'|'Try';
type Frame={phase:Phase;title:string;lines:string[]};
type Playback='idle'|'playing'|'paused';
const phaseVisuals={Explore:BookOpen,Example:Layers,Try:PenLine};

export function lessonFrames(lesson:Lesson):Frame[]{
 const frames:Frame[]=[
  {phase:'Explore',title:'Learning goal',lines:[lesson.objective]},
  ...(lesson.sections?.length?lesson.sections:[{heading:'Lesson notes',text:lesson.explanation}])
   .map(({heading,text})=>({phase:'Explore' as const,title:heading,lines:[text]}))
 ];
 if(lesson.studyGuide){
  frames.push({phase:'Explore',title:'How to reason through this topic',lines:[lesson.studyGuide.method,lesson.studyGuide.check]});
  if(lesson.studyGuide.extension)frames.push({phase:'Explore',title:lesson.studyGuide.extension.title,lines:[lesson.studyGuide.extension.text]});
 }
 if(lesson.workedExamples?.length){
  for(const sample of lesson.workedExamples){
   frames.push({phase:'Example',title:sample.title,lines:[sample.problem]});
   sample.steps.forEach((step,index)=>frames.push({phase:'Example',title:'Step '+(index+1)+' of '+sample.steps.length,lines:[step]}));
   frames.push({phase:'Example',title:'Model answer',lines:[sample.answer]});
  }
 }else if(lesson.example){
  frames.push({phase:'Example',title:'Worked example',lines:[lesson.example]});
 }
 if(lesson.paperTask)frames.push({phase:'Try',title:'Independent task',lines:[lesson.paperTask]});
 if(lesson.practiceText)frames.push({phase:'Try',title:'Text for the practice questions',lines:[lesson.practiceText]});
 lesson.questions.forEach((question,index)=>frames.push({
  phase:'Try',title:'Practice question '+(index+1),
  lines:[question.prompt,...question.options.map((option,i)=>'Option '+(i+1)+'. '+option)]
 }));
 return frames;
}

function chunks(text:string){
 const result:string[]=[];
 let current='';
 for(const word of text.split(/\s+/).filter(Boolean)){
  if(current&&current.length+word.length+1>180){result.push(current);current='';}
  current=current?current+' '+word:word;
 }
 if(current)result.push(current);
 return result;
}

function onDeviceVoices(){
 if(!('speechSynthesis' in window)||!('SpeechSynthesisUtterance' in window))return [];
 return window.speechSynthesis.getVoices().filter(voice=>voice.localService);
}

export default function LessonMedia({lesson}:{lesson:Lesson}){
 const frames=lessonFrames(lesson),[index,setIndex]=useState(0);
 const [voices,setVoices]=useState(onDeviceVoices),[selectedVoice,setSelectedVoice]=useState('');
 const [rate,setRate]=useState(.9),[playback,setPlayback]=useState<Playback>('idle'),[audioError,setAudioError]=useState('');
 const generation=useRef(0),utterance=useRef<SpeechSynthesisUtterance|null>(null),titleId=useId();
 const voice=voices.find(item=>item.voiceURI===selectedVoice)
  ||voices.find(item=>item.lang.toLowerCase().replace('_','-')==='en-gh')
  ||voices.find(item=>/^en\b/i.test(item.lang))||voices[0];
 const frame=frames[index];
 const stop=()=>{
  generation.current++;
  if(utterance.current)window.speechSynthesis.cancel();
  utterance.current=null;
  setPlayback('idle');
 };
 useEffect(()=>{
  if(!('speechSynthesis' in window))return;
  const synth=window.speechSynthesis,refresh=()=>setVoices(onDeviceVoices());
  refresh();
  synth.addEventListener('voiceschanged',refresh);
  return ()=>{
   synth.removeEventListener('voiceschanged',refresh);
   generation.current++;
   if(utterance.current)synth.cancel();
  };
 },[]);
 const move=(to:number)=>{
  if(to===index||!frames[to])return;
  stop();setAudioError('');setIndex(to);
 };
 const play=()=>{
  if(!voice)return;
  stop();setAudioError('');
  const run=generation.current;
  const synth=window.speechSynthesis;
  if(synth.paused)synth.resume();
  const queue=chunks([frame.title,...frame.lines].join('. '));
  const speak=(offset:number)=>{
   if(generation.current!==run)return;
   const text=queue[offset];
   if(!text){utterance.current=null;setPlayback('idle');return;}
   const next=new SpeechSynthesisUtterance(text);
   next.voice=voice;next.lang=voice.lang;next.rate=rate;
   next.onend=()=>speak(offset+1);
   next.onerror=event=>{
    if(generation.current!==run)return;
    utterance.current=null;setPlayback('idle');
    if(event.error!=='interrupted'&&event.error!=='canceled')setAudioError('Audio could not play. Use the transcript or try another installed voice.');
   };
   utterance.current=next;
   synth.speak(next);
  };
  setPlayback('playing');speak(0);
 };
 const togglePause=()=>{
  if(playback==='playing'){window.speechSynthesis.pause();setPlayback('paused');}
  else if(playback==='paused'){window.speechSynthesis.resume();setPlayback('playing');}
 };
 return <section className="lesson-media" aria-labelledby={titleId}>
  <div className="panel media-controls">
   <h2 id={titleId}>Audio and visual lesson</h2>
   <p>Go through the lesson one step at a time. Play audio when you want it, or follow the matching text.</p>
   <nav aria-label="Jump to a lesson part" className="media-phases">
    {(['Explore','Example','Try'] as const).map(phase=>{
     const target=frames.findIndex(item=>item.phase===phase);
     const Icon=phaseVisuals[phase];
     return target>=0&&<button key={phase} type="button" className="secondary" aria-current={frame.phase===phase?'step':undefined} onClick={()=>move(target)}><Icon size={22} aria-hidden="true"/>{phase}</button>;
    })}
   </nav>
   <div className="media-buttons">
    <button type="button" className="primary" disabled={!voice||playback!=='idle'} onClick={play}>Play audio</button>
    <button type="button" className="secondary" disabled={playback==='idle'} onClick={togglePause}>{playback==='paused'?'Resume':'Pause'}</button>
    <button type="button" className="secondary" disabled={playback==='idle'} onClick={stop}>Stop</button>
   </div>
   <div className="media-settings">
    {voices.length>0&&<label>Device voice <select aria-label="Device voice" value={voice?.voiceURI||''} disabled={playback!=='idle'} onChange={event=>setSelectedVoice(event.target.value)}>{voices.map(item=><option key={item.voiceURI} value={item.voiceURI}>{item.name} ({item.lang})</option>)}</select></label>}
    <label>Reading speed <select aria-label="Reading speed" value={rate} disabled={playback!=='idle'} onChange={event=>setRate(Number(event.target.value))}><option value="0.75">Slower</option><option value="0.9">Steady</option><option value="1.1">Faster</option></select></label>
   </div>
   <p role="status">{audioError||(!voice?'Audio needs an installed device voice. The written transcript is available.':playback==='playing'?'Reading aloud.':playback==='paused'?'Audio paused.':'Audio is ready.')}</p>
  </div>
  <div className="panel media-reader">
   <div className="media-navigation">
    <button type="button" className="secondary" disabled={index===0} onClick={()=>move(index-1)}>Previous step</button>
    <label className="media-step-select">Lesson step <select aria-label="Lesson step" value={index} onChange={event=>move(Number(event.target.value))}>{frames.map((item,i)=><option key={i} value={i}>{i+1}. {item.title}</option>)}</select></label>
    <button type="button" className="secondary" disabled={index===frames.length-1} onClick={()=>move(index+1)}>Next step</button>
   </div>
   <progress className="media-progress" aria-label="Visual lesson position" value={index+1} max={frames.length}/>
   <p role="status">Step {index+1} of {frames.length}. {frame.title}.</p>
   <article className="media-frame" aria-label="Current lesson step">
    <h2>{frame.title}</h2>
    {frame.lines.map((line,i)=><p className="lesson-text" key={i}>{line}</p>)}
   </article>
   <details className="media-transcript"><summary>Read the full transcript</summary>
    <ol>{frames.map((item,i)=><li key={i}><h3>{item.title}</h3>{item.lines.map((line,j)=><p key={j} className="lesson-text">{line}</p>)}</li>)}</ol>
   </details>
  </div>
 </section>;
}
