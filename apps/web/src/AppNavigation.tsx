import {useEffect,useRef} from 'react';
import {BarChart3,BookOpen,Bookmark,CalendarDays,CircleHelp,Compass,FlaskConical,GraduationCap,LayoutDashboard,LifeBuoy,Menu,MessageCircle,PanelLeftClose,PanelLeftOpen,RotateCcw,Settings,Search,ShieldCheck,Sparkles,X} from 'lucide-react';
import './app-navigation.css';

const groups=[
 {name:'Learn',links:[['Overview',LayoutDashboard],['Learning roadmap',Compass],['My subjects',BookOpen],['Educational search',Search],['Student studio',Sparkles]]},
 {name:'Practice',links:[['Virtual labs',FlaskConical],['Practice & exams',GraduationCap],['Revision notebook',RotateCcw]]},
 {name:'Track progress',links:[['Study planner',CalendarDays],['My progress',BarChart3],['Saved lessons',Bookmark]]},
 {name:'Help & account',links:[['How to use',CircleHelp],['Learning support',LifeBuoy],['Ask a question',MessageCircle],['Safety & family',ShieldCheck],['Settings & help',Settings],['Curriculum',BookOpen]]},
] as const;

export default function AppNavigation({page,lessonOpen,mobile,collapsed,onToggle,onClose,onNavigate,onChat,showTeaching=false,showAcademic=false,home='Overview',publicDemo=false}:{showAcademic?:boolean;publicDemo?:boolean;home?:string;showTeaching?:boolean;page:string;lessonOpen:boolean;mobile:boolean;collapsed:boolean;onToggle:()=>void;onClose:()=>void;onNavigate:(page:string)=>void;onChat:()=>void}){
 const drawer=useRef<HTMLElement>(null);
 useEffect(()=>{
  if(!mobile)return;
  const element=drawer.current;
  if(!element)return;
  const opener=document.activeElement as HTMLElement|null;
  element.querySelector<HTMLButtonElement>('.nav-close')?.focus();
  const closeWithFocus=()=>{onClose();opener?.focus()};
  const handle=(event:KeyboardEvent)=>{
   if(event.key==='Escape'){event.preventDefault();closeWithFocus();return}
   if(event.key!=='Tab')return;
   const items=Array.from(element.querySelectorAll<HTMLElement>('a[href],button:not(:disabled)'));
   const first=items[0],last=items.at(-1);
   if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus()}
   if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus()}
  };
  const wide=window.matchMedia('(min-width:761px)');
  const closeOnResize=()=>{if(wide.matches)onClose()};
  wide.addEventListener('change',closeOnResize);
  element.addEventListener('keydown',handle);
  return()=>{wide.removeEventListener('change',closeOnResize);element.removeEventListener('keydown',handle)};
 },[mobile,onClose]);
 return <>
  {mobile&&<button className="scrim" tabIndex={-1} aria-label="Dismiss navigation" onClick={()=>{onClose();document.getElementById('open-app-navigation')?.focus()}}/>}
  <aside id="app-navigation" ref={drawer} className={'sidebar app-sidebar '+(mobile?'open':'')} role={mobile?'dialog':undefined} aria-modal={mobile||undefined} aria-label={mobile?'Application menu':undefined}>
   <div className="sidebar-brand-row"><a href="#" className="brand" onClick={e=>{e.preventDefault();onNavigate(home)}}><span className="brand-icon"><BookOpen size={25} aria-hidden="true"/><i/></span><span>Makers<span className="brand-sub">EduVerse<span className="brand-dot">.</span></span></span></a><button className="icon-btn nav-close" aria-label="Close navigation" onClick={()=>{onClose();document.getElementById('open-app-navigation')?.focus()}}><X size={20} aria-hidden="true"/></button></div>
   <button type="button" className="icon-btn nav-collapse" aria-label={collapsed?'Expand sidebar':'Collapse sidebar'} aria-expanded={!collapsed} onClick={onToggle}>{collapsed?<PanelLeftOpen size={18}/>:<PanelLeftClose size={18}/>}</button>
   <nav aria-label="Main navigation" className="nav-groups">{groups.map(group=><section aria-label={group.name} className="nav-group" key={group.name}>
    <h2>{group.name}</h2>
    {(home!=='Overview'&&group.name==='Learn'?[[home,LayoutDashboard] as const,...group.links]:group.name==='Track progress'?[...(showTeaching?[['Classroom workspace',GraduationCap] as const]:[]),...(showAcademic?[['Academic history',GraduationCap] as const]:[]),...group.links]:group.links).map(([label,Icon])=>{
     if(publicDemo&&['Saved lessons','Study planner','My progress','Revision notebook','Ask a question','Safety & family','Settings & help','Learning support'].includes(label))return null;
     const destination=label==='Settings & help'?'Settings':label;
     const selected=!lessonOpen&&page===destination;
     return <button key={label} title={collapsed?label:undefined} className={'nav-item'+(selected?' current':'')} aria-current={selected?'page':undefined} onClick={()=>label==='Ask a question'?onChat():onNavigate(destination)}><Icon size={18} aria-hidden="true"/><span>{label}</span></button>;
    })}
   </section>)}</nav>
   <p className="nav-footer">Made for learners in Ghana</p>

  </aside>
 </>;
}

export function MobileDock({home,page,lessonOpen,navigate,onMenu}:{home:string;page:string;lessonOpen:boolean;navigate:(page:string)=>void;onMenu:()=>void}){
 const items=[
  {label:'Home',route:home,icon:LayoutDashboard},
  {label:'Subjects',route:'My subjects',icon:BookOpen},
  {label:'Labs',route:'Virtual labs',icon:FlaskConical}
 ];
 return <nav className="mobile-dock" aria-label="Quick navigation">
  {items.map(({label,route,icon:Icon})=><button key={route} type="button" aria-current={!lessonOpen&&page===route?'page':undefined} onClick={()=>navigate(route)}><Icon size={19} aria-hidden="true"/>{label}</button>)}
  <button type="button" aria-controls="app-navigation" onClick={onMenu}><Menu size={19} aria-hidden="true"/>More</button>
 </nav>;
}
