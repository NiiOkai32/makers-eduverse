import {subjectFor} from '../curriculum/subjects.mjs';
import {disciplineTeaching,englishTechnique} from './discipline-teaching.mjs';
import {transferChecks} from './transfer-checks.mjs';
import {deeperNotes} from './deeper-notes.mjs';

export const maxAnswerLength=512;

function challenge(id,title,prompt,answer,alternative,explanation,hint,misstep,reverse=false){
 return {
  id,title,prompt,options:reverse?[alternative,answer]:[answer,alternative],
  correctIndex:reverse?1:0,hint,explanation,misstep
 };
}

function learningMethod(lesson){
 const subject=subjectFor(lesson.subject,lesson.level);
 return englishTechnique[lesson.unit]||disciplineTeaching[subject?.id]||
  ['Explain how the key idea applies in this situation.','Connect your answer to evidence and check that each step follows.'];
}

function studySet(lesson){
 const authored=transferChecks[lesson.id];
 const [method,check]=learningMethod(lesson);
 const examples=lesson.workedExamples||[];
 const [first,second]=examples;
 const practice=[];
 if(authored){
  const [prompt,answer,alternative,explanation,hint,misstep]=authored;
  practice.push(challenge('new-case','Solve a new case',prompt,answer,alternative,explanation,hint,misstep,lesson.id.length%2===0));
 }
 if(first&&lesson.paperAnswer&&first.answer!==lesson.paperAnswer){
  practice.push(challenge(
   'match-case','Match a solution to the case',first.problem,first.answer,lesson.paperAnswer,
   first.steps.join('\n'),first.steps[0],
   'This response fits the independent task. Return to the details in the case on this card.',true
  ));
 }
 if(lesson.paperTask&&lesson.paperAnswer&&first&&first.answer!==lesson.paperAnswer){
  practice.push(challenge(
   'apply-case','Solve the independent case',lesson.paperTask,lesson.paperAnswer,first.answer,
   lesson.paperHint||check,lesson.paperHint||method,
   'This response fits the worked example. Check what changed in the independent case.'
  ));
 }else if(second&&first?.answer!==second.answer){
  practice.push(challenge(
   'compare-case','Compare a second case',second.problem,second.answer,first.answer,
   second.steps.join('\n'),second.steps[0],
   'That solution belongs to the first example. Use the conditions in this second example.'
  ));
 }
 return practice;
}

export function lessonStudyGuide(lesson){
 const [method,check]=learningMethod(lesson);
 const sample=lesson.workedExamples?.[0];
 const extension=deeperNotes[lesson.id];
 return {
  method,check,
  extension:extension?{title:extension[0],text:extension[1]}:null,
  contrast:sample?{
   context:sample.problem,steps:sample.steps,
   prompt:lesson.level.startsWith('Basic ')
    ?'Show your own example. Change one thing in the case, then explain what should stay the same and what changes.'
    :'Change one important condition in this case. Predict which part of the method or conclusion changes. Test that prediction and explain the reason.'
  }:null,
  exercises:studySet(lesson).map(({id,title,prompt,options,hint})=>({id,title,prompt,options,hint}))
 };
}

export function checkGuidedAnswer(lesson,id,choice){
 const exercise=studySet(lesson).find(item=>item.id===id);
 if(!exercise||!Number.isInteger(choice)||choice<0||choice>=exercise.options.length)return null;
 const correct=choice===exercise.correctIndex;
 return {
  correct,selected:exercise.options[choice],answer:exercise.options[exercise.correctIndex],
  explanation:exercise.explanation,misstep:correct?null:exercise.misstep
 };
}

