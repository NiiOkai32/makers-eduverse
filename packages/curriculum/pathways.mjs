import {lessons} from '../learning/content.mjs';
import {levels} from '../learning/levels.mjs';
import {subjectFor} from './subjects.mjs';
import {subjectYearLessons} from '../learning/subject-year-lessons.mjs';

export const lessonById=new Map(lessons.map(lesson=>[lesson.id,lesson]));
export const defaults=Object.freeze([50,70,80,90]);
export const sequenceStatus='Makers EduVerse recommended sequence, pending educator approval';
// One group means any member can satisfy it. Distinct groups are all required.
const foundations={
 'shs-2-accounting-reconciliation':[['shs-accounting-double-entry']],
 'basic-2-place-value':[['basic-1-counting']],
 'basic-2-adding-tens':[['basic-2-place-value']],
 'basic-3-arrays':[['basic-2-adding-tens']],
 'basic-3-sharing-equally':[['basic-3-arrays']],
 'basic-4-fractions':[['basic-3-sharing-equally']],
 'basic-5-decimal-fractions':[['basic-4-fractions']],
 'basic-5-money':[['basic-5-decimal-fractions']],
 'basic-6-percentages':[['basic-5-decimal-fractions']],
 'basic-6-ratios':[['basic-3-sharing-equally']],
 'fractions':[['basic-4-fractions']],
 'jhs-2-ratio-percentage':[['basic-6-ratios'],['basic-6-percentages','fractions']],
 'quadratics':[['jhs-1-linear-equations']],
 'shs-2-right-triangle-trigonometry':[['jhs-3-pythagoras']],
 'shs-3-probability':[['fractions']],
 'basic-2-articles':[['basic-2-nouns']],
 'basic-3-plurals':[['basic-2-nouns']],
 'basic-3-sentences':[['basic-2-nouns']],
 'basic-4-past-tense':[['basic-3-sentences']],
 'basic-4-punctuation':[['basic-3-sentences']],
 'basic-5-paragraphs':[['basic-4-punctuation']],
 'basic-6-summarising':[['basic-5-reading'],['basic-5-paragraphs']],
 'basic-6-vocabulary':[['basic-5-reading']],
 'jhs-1-sentence-agreement':[['basic-3-sentences']],
 'jhs-2-descriptive-paragraph':[['basic-5-paragraphs']],
 'jhs-3-evidence-and-inference':[['basic-5-reading']],
 'shs-1-argument-writing':[['jhs-3-evidence-and-inference']],
 'shs-2-reported-speech':[['basic-4-past-tense']],
 'shs-3-summary-and-analysis':[['basic-6-summarising']],
 'basic-3-plants':[['basic-2-living-things']],
 'basic-4-habitats':[['basic-2-living-things']],
 'basic-5-food-chains':[['basic-4-habitats']],
 'jhs-2-food-webs':[['basic-5-food-chains']],
 'jhs-3-chemical-change':[['jhs-1-states-of-matter']],
 'circuits':[['basic-6-conductors']],
 'shs-2-electrical-power':[['circuits']],
 'shs-3-energy-efficiency':[['shs-2-electrical-power']],
 'shs-1-cell-structure':[['basic-2-living-things']],
 'shs-2-inheritance-probability':[['shs-1-cell-structure'],['fractions']],
 'shs-3-ecology-evidence':[['jhs-2-food-webs']],
 'shs-1-atomic-particles':[['jhs-1-states-of-matter']],
 'shs-2-amount-of-substance':[['shs-1-atomic-particles']],
 'shs-3-acid-base-models':[['shs-2-amount-of-substance']],
};
// Existing public enrichment remains browsable. These guided assessments require evidence.
const required=new Set(['basic-5-money','jhs-2-ratio-percentage','shs-2-right-triangle-trigonometry','shs-2-inheritance-probability','shs-3-energy-efficiency','shs-3-acid-base-models']);
export const practicalLessons=new Set(['circuits','shs-3-ecology-evidence','shs-2-electrical-power']);
const englishSkillKey=lesson=>lesson.level+'|'+lesson.unit;
const englishByYearAndSkill=new Map(lessons.filter(lesson=>lesson.unit).map(lesson=>[englishSkillKey(lesson),lesson.id]));
for(const lesson of lessons.filter(lesson=>lesson.unit)){
 const previousYear=levels[levels.indexOf(lesson.level)-1];
 const previous=englishByYearAndSkill.get(previousYear+'|'+lesson.unit);
 if(previous)foundations[lesson.id]=[[previous]];
}
const firstLessonBySubjectYear=new Map();
for(const lesson of lessons){
 const subject=subjectFor(lesson.subject,lesson.level);
 const key=subject?.id+'|'+lesson.level;
 if(subject&&!firstLessonBySubjectYear.has(key))firstLessonBySubjectYear.set(key,lesson.id);
}
for(const lesson of subjectYearLessons){
 const subject=subjectFor(lesson.subject,lesson.level);
 const previousYear=subject?.levels[subject.levels.indexOf(lesson.level)-1];
 const previous=firstLessonBySubjectYear.get(subject?.id+'|'+previousYear);
 if(previous)foundations[lesson.id]=[[previous]];
}
export const recommendedGraph=Object.fromEntries(lessons.map(l=>[l.id,(foundations[l.id]||[]).map(anyOf=>({anyOf,kind:required.has(l.id)?'mandatory':'recommended'}))]));
export function orderedLessons(graph=recommendedGraph){
 const visited=new Set(),visiting=new Set(),ordered=[];
 for(const id of Object.keys(graph))if(!lessonById.has(id))throw Error('Unknown lesson: '+id);
 function visit(id){
  if(visiting.has(id))throw Error('Circular prerequisite: '+id);
  if(visited.has(id))return;
  visiting.add(id);
  for(const group of graph[id]||[])for(const prior of group.anyOf){
   if(!lessonById.has(prior))throw Error('Missing prerequisite: '+prior);
   if(levels.indexOf(lessonById.get(prior).level)>levels.indexOf(lessonById.get(id).level))throw Error('Prerequisite is assigned to a later year: '+prior);
   visit(prior);
  }
  visiting.delete(id);visited.add(id);ordered.push(lessonById.get(id));
 }
 [...lessons].sort((a,b)=>levels.indexOf(a.level)-levels.indexOf(b.level)||a.subject.localeCompare(b.subject)).forEach(l=>visit(l.id));
 return ordered;
}
orderedLessons();

export function mastery(lessonId,attempts,records=[],thresholds=defaults){
 const results=attempts.filter(a=>a.lesson_id===lessonId);
 const latest=results[0],best=Math.max(-1,...results.map(a=>a.score));
 const verified=records.some(r=>r.lesson_id===lessonId&&r.kind==='competency'&&r.score>=thresholds[2]);
 const diagnostic=records.some(r=>r.lesson_id===lessonId&&r.kind==='diagnostic'&&r.score>=thresholds[3]);
 const repeatedDifficulty=results.filter(a=>a.score<thresholds[2]).length>=2;
 const needsConfirmation=repeatedDifficulty&&best>=thresholds[2]&&!diagnostic&&!verified;
 const eligible=verified||(!practicalLessons.has(lessonId)&&(diagnostic||(best>=thresholds[2]&&!needsConfirmation)));
 const missed=new Map();
 const questions=lessonById.get(lessonId)?.questions||[];
 for(const attempt of results.slice(0,3)){
  if(!attempt.answers)continue;
  const answers=JSON.parse(attempt.answers);
  for(const question of questions){
   if(String(answers[question.id]??'').trim().toLowerCase()!==String(question.answer).toLowerCase()){
    missed.set(question.id,{prompt:question.prompt,count:(missed.get(question.id)?.count||0)+1});
   }
  }
 }
 const revisit=[...missed.values()].sort((a,b)=>b.count-a.count).slice(0,2).map(m=>m.prompt);
 const band=best<0?null:best<thresholds[0]?'Foundational revision required':best<thresholds[1]?'Developing understanding':best<thresholds[2]?'Additional practice recommended':best<thresholds[3]?'Demonstrated proficiency':'Strong proficiency';
 return {best:best<0?null:best,latest:latest?.score??null,band,mastered:eligible,needsConfirmation,revisit,practicalRequired:practicalLessons.has(lessonId)&&!verified};
}

export function planRoadmap({level,subject,attempts=[],records=[],started=[],graph=recommendedGraph,thresholds=defaults,mappings={}}){
 const ordered=orderedLessons(graph),evidence=new Map(ordered.map(l=>[l.id,mastery(l.id,attempts,records,thresholds)]));
 const catalog=Object.fromEntries(ordered.map(l=>[l.id,{id:l.id,title:l.title,level:l.level}]));
 const rows=ordered.filter(l=>l.level===level&&(!subject||l.subject===subject)).map(l=>{
  const understanding=evidence.get(l.id);
  const override=records.some(r=>r.lesson_id===l.id&&r.kind==='override');
  const prerequisites=(graph[l.id]||[]).map(g=>({
   kind:g.kind,met:g.anyOf.some(id=>evidence.get(id).mastered),options:g.anyOf.map(id=>catalog[id]),
  }));
  const pending=!override&&prerequisites.some(g=>g.kind==='mandatory'&&!g.met);
  const revision=prerequisites.filter(g=>!g.met).flatMap(g=>g.options).filter((p,i,all)=>all.findIndex(x=>x.id===p.id)===i);
  const began=started.find(s=>s.lesson_id===l.id);
  let status='available';
  if(understanding.mastered)status='mastered';
  else if(pending)status='prerequisites_pending';
  else if(understanding.latest!==null)status=understanding.needsConfirmation?'practice_recommended':understanding.latest<thresholds[0]?'revision_required':understanding.latest<thresholds[2]?'practice_recommended':'completed';
  else if(began)status='currently_learning';
  return {id:l.id,title:l.title,subject:l.subject,level:l.level,objective:l.objective,status,pending,understanding,prerequisites,revision,lastOpened:began?.opened_at??null,mapping:mappings[l.id]||null,homeActivity:l.paperTask||null};
 });
 const resumable=rows.filter(r=>r.status==='currently_learning').sort((a,b)=>String(b.lastOpened).localeCompare(String(a.lastOpened)))[0];
 const next=resumable||rows.find(r=>r.status==='available')||rows.find(r=>r.status==='practice_recommended'||r.status==='revision_required')||null;
 return {level,subject,sequenceStatus,thresholds,lessons:rows,next,mastered:rows.filter(r=>r.status==='mastered').length,total:rows.length,nationalCoverage:null};
}

// Suggested preparation before an experiment; requires the same review as lesson sequencing.
export const labFoundations={
 cells:['shs-1-cell-structure'],
 genetics:['shs-1-cell-structure','shs-2-inheritance-probability'],
 circuits:['basic-6-conductors','circuits'],
 projectiles:['shs-1-motion-graphs'],
 atoms:['shs-1-atomic-particles'],
 ph:['shs-1-atomic-particles','shs-3-acid-base-models'],
};
