import {documentsFor,subjectFor} from '../curriculum/subjects.mjs';

// Document-level context only. This never assigns or approves a curriculum indicator.
export function sourceReference(lesson,documents){
 const stage=lesson.level.startsWith('Basic')?'Primary':lesson.level.startsWith('JHS')?'JHS':'SHS';
 const subject=lesson.subject==='English Language'?'english':lesson.subject.toLowerCase();
 const candidates=documents.filter(d=>{
  if(d.stage!==stage)return false;
  const name=d.subject.toLowerCase();
  if(!name.startsWith(subject+' ')&&name!==subject)return false;
  if(stage==='Primary')return name.includes(Number(lesson.level.split(' ')[1])<=3?'b1 b3':'b4 b6');
  return true;
 });
 // The general mathematics document takes precedence over Additional Mathematics.
 const registrySubject=subjectFor(lesson.subject,lesson.level);
 const exact=registrySubject&&documentsFor(registrySubject,stage,documents).filter(d=>stage!=='Primary'||!(/b1 b3|b4 b6/i.test(d.subject))||d.subject.toLowerCase().includes(Number(lesson.level.split(' ')[1])<=3?'b1 b3':'b4 b6'));
 const doc=candidates.length===1?candidates[0]:exact?.length===1?exact[0]:null;
 if(!doc||!doc.sha256)return null;
 try{const u=new URL(doc.source_url);if(u.protocol!=='https:'||!['curriculumresources.edu.gh','nacca.gov.gh','www.nacca.gov.gh'].includes(u.hostname))return null;}catch{return null;}
 return {title:doc.title,url:doc.source_url,sha256:doc.sha256,status:'document-reference-indicator-mapping-pending'};
}
