import {createHash} from 'node:crypto';
import {z} from 'zod';
import {lessons} from '../../packages/learning/content.mjs';
import {levels} from '../../packages/learning/levels.mjs';
import {mark} from '../../packages/learning/engine.mjs';

const selection=z.object({level:z.enum(levels.filter(level=>/^(JHS|SHS) /.test(level))),subject:z.string().min(1).max(120)}).strict();

function getPaper({level,subject}){
 const pool=lessons.filter(lesson=>lesson.level===level&&lesson.subject===subject&&lesson.questions.length);
 if(!pool.length)return null;
 const items=[];
 for(const questionIndex of [0,1]){
  for(const lesson of pool){
   if(items.length===8)break;
   const question=lesson.questions[questionIndex];
   if(question)items.push({lesson,question});
  }
 }
 const questions=items.map(({lesson,question},index)=>({id:String(index+1),lessonId:lesson.id,topic:lesson.title,prompt:question.prompt,options:question.options}));
 const version=createHash('sha256').update(JSON.stringify(questions)).digest('hex');
 return {items,paper:{level,subject,questions,version,minutes:questions.length*2}};
}

export function mountExamPractice(app,{auth,roles,safe}){
 const student=roles('student');
 app.get('/api/exam-practice/paper',auth,student,safe(async(req,res)=>{
  const result=getPaper(selection.parse(req.query));
  if(!result)return res.status(404).json({error:'Choose a subject with learning material for this year.'});
  res.json(result.paper);
 }));
 app.post('/api/exam-practice/mark',auth,student,safe(async(req,res)=>{
  const {level,subject,version,answers}=selection.extend({
   version:z.string().regex(/^[a-f0-9]{64}$/),
   answers:z.record(z.string().regex(/^[1-8]$/),z.number().int().min(0).max(30))
  }).parse(req.body);
  const result=getPaper({level,subject});
  if(!result||result.paper.version!==version)return res.status(409).json({error:'The practice paper changed. Open it again to get the current version.'});
  if(Object.entries(answers).some(([id,choice])=>result.items[Number(id)-1]?.question.options[choice]===undefined))return res.status(400).json({error:'One or more answer choices are invalid.'});
  const feedback=result.items.map(({question,lesson},index)=>{
   const id=String(index+1),answer=question.options[answers[id]];
   const graded=mark([question],{[question.id]:answer}).feedback[0];
   return {id,topic:lesson.title,chosen:answer??null,correct:graded.correct,answer:graded.answer,explanation:graded.explanation};
  });
  res.json({marks:feedback.filter(item=>item.correct).length,total:feedback.length,feedback});
 }));
}
