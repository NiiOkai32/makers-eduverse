import {z} from 'zod';
import {mark} from '../../packages/learning/engine.mjs';
import {lessonById} from '../../packages/curriculum/pathways.mjs';
import {SafetyError} from './safety/service.mjs';
import {maxAnswerLength} from '../../packages/learning/study-guide.mjs';

const intervals=[1,3,7,14,30];
const day=86400000;
const key=(lessonId,questionId)=>JSON.stringify([lessonId,questionId]);

export function mixedReviewOrder(entries){
 const subjects=new Map();
 for(const item of entries.filter(entry=>entry.due).sort((a,b)=>(b.mistakes>0?1:0)-(a.mistakes>0?1:0)||(a.dueAt??0)-(b.dueAt??0))){
  const bucket=subjects.get(item.subject)||[];
  bucket.push(key(item.lessonId,item.questionId));
  subjects.set(item.subject,bucket);
 }
 const order=[];
 let count=0;
 for(const bucket of subjects.values())count=Math.max(count,bucket.length);
 for(let index=0;index<count;index++){
  for(const bucket of subjects.values())if(bucket[index])order.push(bucket[index]);
 }
 return order;
}

export function nextReview(row,correct,now){
 const prior=Number(row.streak||0);
 const streak=correct?Math.min(prior+1,intervals.length-1):0;
 const days=correct?intervals[prior]:1;
 return {streak,days,dueAt:now+days*day};
}

export function createPersonalReview(db,clock=Date.now){
 const historical=async(userId,lessonId)=>{
  const attempts=lessonId
   ?await db.all('SELECT lesson_id,answers,created_at FROM attempts WHERE user_id=? AND lesson_id=? ORDER BY created_at DESC,id DESC LIMIT 200',userId,lessonId)
   :await db.all('SELECT lesson_id,answers,created_at FROM attempts WHERE user_id=? ORDER BY created_at DESC,id DESC LIMIT 400',userId);
  const misses=new Map();
  const successful=new Map();
  for(const attempt of attempts){
   const lesson=lessonById.get(attempt.lesson_id);
   if(!lesson)continue;
   const result=mark(lesson.questions,JSON.parse(attempt.answers));
   const recalled=result.feedback.find(item=>item.correct),attemptTime=Date.parse(attempt.created_at);
   if(result.score>=80&&recalled&&Number.isFinite(attemptTime)&&!successful.has(lesson.id)){
    successful.set(lesson.id,{lesson_id:lesson.id,question_id:recalled.id,streak:2,mistakes:0,reviews:0,revision:0,due_at:attemptTime+7*day,origin:'reinforcement'});
   }
   for(const feedback of result.feedback){
    if(feedback.correct)continue;
    const id=key(lesson.id,feedback.id);
    const row=misses.get(id)||{lesson_id:lesson.id,question_id:feedback.id,streak:0,mistakes:0,reviews:0,revision:0,due_at:0,origin:'missed'};
    row.mistakes++;
    misses.set(id,row);
   }
  }
  for(const row of successful.values()){
   const id=key(row.lesson_id,row.question_id);
   if(!misses.has(id))misses.set(id,row);
  }
  return misses;
 };
 const recordAttempt=async(userId,lessonId,result)=>{
  const misses=result.feedback.filter(item=>!item.correct);
  const now=clock(),due=now+day;
  for(const {id} of misses)await db.run(
   'INSERT INTO personal_review(user_id,lesson_id,question_id,due_at) VALUES(?,?,?,?) ON CONFLICT(user_id,lesson_id,question_id) DO UPDATE SET mistakes=CASE WHEN personal_review.mistakes<1000000 THEN personal_review.mistakes+1 ELSE personal_review.mistakes END, streak=0, due_at=CASE WHEN personal_review.due_at<excluded.due_at THEN personal_review.due_at ELSE excluded.due_at END, revision=personal_review.revision+1',
   userId,lessonId,id,due
  );
  const recalled=result.feedback.find(item=>item.correct);
  if(result.score>=80&&recalled)await db.run(
   "INSERT INTO personal_review(user_id,lesson_id,question_id,due_at,mistakes,streak,origin) VALUES(?,?,?,?,0,2,'reinforcement') ON CONFLICT(user_id,lesson_id,question_id) DO NOTHING",
   userId,lessonId,recalled.id,now+7*day
  );
 };
 const list=async userId=>{
  const [saved,misses]=await Promise.all([
   db.all('SELECT lesson_id,question_id,streak,mistakes,reviews,revision,due_at,origin FROM personal_review WHERE user_id=? ORDER BY due_at,lesson_id,question_id',userId),
   historical(userId)
  ]);
  for(const row of saved)misses.set(key(row.lesson_id,row.question_id),row);
  const now=clock();
  const entries=[...misses.values()].flatMap(row=>{
   const lesson=lessonById.get(row.lesson_id),question=lesson?.questions.find(q=>q.id===row.question_id);
   if(!question)return [];
   const dueAt=Number(row.due_at);
   return [{
    lessonId:lesson.id,lessonTitle:lesson.title,subject:lesson.subject,level:lesson.level,
    questionId:question.id,prompt:question.prompt,options:question.options,objective:lesson.objective,
    dueAt:dueAt||null,due:dueAt<=now,revision:row.revision,mistakes:row.mistakes,reviews:row.reviews,origin:row.origin
   }];
  }).sort((a,b)=>(a.dueAt??0)-(b.dueAt??0)||a.lessonId.localeCompare(b.lessonId)||a.questionId.localeCompare(b.questionId));
  return {entries,dueCount:entries.filter(e=>e.due).length,total:entries.length,checkedAt:now,mixedOrder:mixedReviewOrder(entries)};
 };
 const answer=async(userId,input)=>db.transaction(async tx=>{
  const lesson=lessonById.get(input.lessonId);
  const question=lesson?.questions.find(q=>q.id===input.questionId);
  if(!question||!question.options.includes(input.answer))throw new SafetyError('invalid_review',400,'Choose an answer from the review question.');
  let row=await tx.get('SELECT * FROM personal_review WHERE user_id=? AND lesson_id=? AND question_id=?',userId,input.lessonId,input.questionId);
  const now=clock();
  if(!row){
   if(input.revision!==0)throw new SafetyError('review_changed',409,'Refresh your revision notebook.');
   const prior=(await historical(userId,input.lessonId)).get(key(input.lessonId,input.questionId));
   if(!prior)throw new SafetyError('review_missing',404,'This question is not in your revision notebook.');
   if(prior.due_at>now)throw new SafetyError('review_changed',409,'This review is not due yet.');
   await tx.run('INSERT INTO personal_review(user_id,lesson_id,question_id,due_at,mistakes,streak,revision,origin) VALUES(?,?,?,?,?,?,0,?) ON CONFLICT(user_id,lesson_id,question_id) DO NOTHING',userId,input.lessonId,input.questionId,prior.due_at,prior.mistakes,prior.streak,prior.origin);
   row=await tx.get('SELECT * FROM personal_review WHERE user_id=? AND lesson_id=? AND question_id=?',userId,input.lessonId,input.questionId);
  }
  if(row.revision!==input.revision||Number(row.due_at)>now)throw new SafetyError('review_changed',409,'This review was already recorded or is not due. Refresh your revision notebook.');
  const result=mark([question],{[question.id]:input.answer}).feedback[0];
  const next=nextReview(row,result.correct,now),mistakes=Math.min(1000000,row.mistakes+Number(!result.correct));
  const update=await tx.run('UPDATE personal_review SET due_at=?,streak=?,mistakes=?,reviews=reviews+1,revision=revision+1 WHERE user_id=? AND lesson_id=? AND question_id=? AND revision=? AND due_at<=?',next.dueAt,next.streak,mistakes,userId,input.lessonId,input.questionId,input.revision,now);
  if(Number(update.changes??update.rowCount)!==1)throw new SafetyError('review_changed',409,'This review changed. Refresh your revision notebook.');
  return {correct:result.correct,correctAnswer:result.answer,explanation:result.explanation,dueAt:next.dueAt,days:next.days};
 });
 return {recordAttempt,list,answer};
}

export function mountPersonalReview(app,review,{auth,safe}){
 const answerSchema=z.object({
  lessonId:z.string().min(1).max(120),questionId:z.string().min(1).max(120),
  answer:z.string().min(1).max(maxAnswerLength),revision:z.number().int().nonnegative()
 }).strict();
 app.get('/api/personal-review',auth,safe(async(req,res)=>res.json(await review.list(req.user.id))));
 app.post('/api/personal-review',auth,safe(async(req,res)=>res.json(await review.answer(req.user.id,answerSchema.parse(req.body)))));
}
