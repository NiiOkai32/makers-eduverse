import {lessons,publicLesson} from '../../packages/learning/content.mjs';
import {experiments} from '../../packages/learning/labs.mjs';
import {labModels} from '../../packages/learning/lab-models.mjs';
import {reproductiveStructures,developmentStages,reproductionSources} from '../../packages/learning/reproduction.mjs';
import {recommendedGraph,lessonById} from '../../packages/curriculum/pathways.mjs';
import {sourceReference} from '../../packages/learning/source-reference.mjs';

const teachingApproach={
 Accounting:'Identify the affected accounts and justify debits and credits before checking totals.',
 'Business Management':'Compare constraints, forecasts and trade-offs in the case before recommending a decision.',
 Economics:'State the teaching model assumptions, check the arithmetic and explain what the result means.',
 'Additional Mathematics':'Guide learners through substitution and check intermediate steps and notation.',
 Geography:'Explain map conventions and show units when interpreting diagrams or comparing distances.',
 History:'Separate chronology, historical evidence and interpretation. Explain how to corroborate a claim.',
 French:'Guide vocabulary and grammar using short examples appropriate to the learner?s level.',
 'Christian Religious Studies':'Support respectful comprehension, distinguishing the text, interpretation and historical evidence.'
};

export function resolveTutorContext(selection,documents=[]){
 if(!selection)return null;
 if(selection.kind==='lesson'){
  const lesson=lessons.find(l=>l.id===selection.id);if(!lesson)return undefined;
  const l=publicLesson(lesson),source=sourceReference(lesson,documents);
  return {kind:'lesson',id:l.id,title:l.title,subject:l.subject,material:JSON.stringify({subject:l.subject,level:l.level,objective:l.objective,notes:l.sections,glossary:l.glossary,approach:teachingApproach[l.subject],prerequisites:recommendedGraph[l.id]?.flatMap(group=>group.anyOf.map(id=>lessonById.get(id)?.title)),indicator:l.indicator,workedExamples:l.workedExamples,paperTask:l.paperTask,reviewStatus:l.reviewStatus}).slice(0,9000),references:source?[{title:source.title,url:source.url}]:[]};
 }
 const e=experiments.find(e=>e.id===selection.id);if(!e)return undefined;
 const model=e.model?labModels[e.model]:null;
 const original={subject:e.subject,stages:e.stages,objective:e.objective,explanation:model?.explanation||e.feedback,limits:model?.limits,reviewStatus:e.reviewStatus,...(e.module==='reproduction'?{structures:reproductiveStructures,development:developmentStages}: {})};
 const references=e.module==='reproduction'?reproductionSources:e.references.length?e.references.map(r=>({title:r.title,url:r.url})):[{title:e.title+' reference',url:e.source}];
 return {kind:'lab',id:e.id,title:e.title,subject:e.subject,material:JSON.stringify(original).slice(0,9000),references:references.slice(0,4)};
}
