export function structuredLesson({id,title,subject,level,stage,objective,sections,examples,practice,task,glossary,unit,practiceText}){
 return {
  id,title,subject,level,stage,unit,practiceText,description:objective,objective,
  minutes:stage==='Primary'?22:35,type:'study',color:'blue',
  explanation:sections[0][1],example:examples[0][1],
  sections:sections.map(([heading,text])=>({heading,text})),
  workedExamples:examples.map(([title,problem,steps,answer])=>({title,problem,steps,answer})),
  questions:practice.map(([prompt,options,correct,explanation],index)=>({
   id:'q'+(index+1),prompt,options,answer:options[correct],explanation
  })),
  paperTask:task[0],paperHint:task[1],paperAnswer:task[2],glossary,
  sourceId:null,indicator:null,reviewStatus:'awaiting-educator-review'
 };
}
