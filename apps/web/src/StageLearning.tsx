import {BookOpen,FlaskConical,GraduationCap,Compass,Play} from 'lucide-react';
import './stage-learning.css';

export type LearningView='lower-primary'|'upper-primary'|'jhs'|'shs';
const stages=[
 {id:'lower-primary',label:'Basic 1–3',heading:'Pick an activity',description:'Read, count and explore one idea at a time.',icon:Play,links:[['Try a lesson','My subjects'],['See what to learn next','Learning roadmap']]},
 {id:'upper-primary',label:'Basic 4–6',heading:'Learn by trying',description:'Explore a worked example, then try a problem or an investigation.',icon:BookOpen,links:[['Explore subjects','My subjects'],['Try a virtual lab','Virtual labs'],['Follow your roadmap','Learning roadmap']]},
 {id:'jhs',label:'JHS',heading:'Prepare for independent study',description:'Practise across topics and use your recent work to choose what to review next.',icon:Compass,links:[['BECE practice','Practice & exams'],['Try a virtual lab','Virtual labs'],['See your roadmap','Learning roadmap']]},
 {id:'shs',label:'SHS',heading:'Plan your next study session',description:'Browse core and elective subjects, investigate a concept or work through a timed practice set.',icon:GraduationCap,links:[['Core and elective subjects','My subjects'],['WASSCE practice','Practice & exams'],['Virtual laboratories','Virtual labs']]},
] as const;

export function viewForLevel(level:string|undefined):LearningView|undefined{
 if(level&&/^Basic [1-3]$/.test(level))return 'lower-primary';
 if(level&&/^Basic [4-6]$/.test(level))return 'upper-primary';
 if(level?.startsWith('JHS '))return 'jhs';
 if(level?.startsWith('SHS '))return 'shs';
}
export function matchesView(level:string,view:LearningView){return viewForLevel(level)===view}

export default function StageLearning({view,onView,navigate}:{view:LearningView|undefined;onView:(view:LearningView)=>void;navigate:(page:string)=>void}){
 const current=stages.find(stage=>stage.id===view);
 const Icon=current?.icon??FlaskConical;
 return <section className="panel stage-learning" aria-label="Learning view">
  <fieldset className="stage-picker"><legend>Choose a learning view</legend>
   {stages.map(stage=><button type="button" key={stage.id} className={stage.id===view?'primary':'secondary'} aria-pressed={stage.id===view} onClick={()=>onView(stage.id)}>{stage.label}</button>)}
  </fieldset>
  {current&&<div className="stage-learning-intro">
   <Icon size={28} aria-hidden="true"/>
   <div><h2>{current.heading}</h2><p>{current.description}</p><div className="stage-learning-links">
    {current.links.map(([label,page])=><button type="button" className="secondary" key={page} onClick={()=>navigate(page)}>{label}</button>)}
   </div></div>
  </div>}
 </section>;
}
