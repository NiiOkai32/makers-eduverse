import {subjects} from '../curriculum/subjects.mjs';
import {stageFor} from './levels.mjs';
import {structuredLesson} from './structured-lesson.mjs';
import {basicYearLessons} from './subject-year-basic.mjs';
import {seniorLanguageYearLessons} from './subject-year-language.mjs';
import {seniorTechnicalYearLessons} from './subject-year-technical.mjs';
import {seniorAppliedYearLessons} from './subject-year-applied.mjs';

const byKey=new Map(subjects.map(subject=>[subject.id,subject]));

export const subjectYearLessons=[basicYearLessons,seniorLanguageYearLessons,seniorTechnicalYearLessons,seniorAppliedYearLessons]
 .flatMap(group=>Object.entries(group).flatMap(([key,rows])=>rows.map(row=>{
  const [level,title,method,situation,solution,application,model]=row;
  const subject=byKey.get(key);
  if(!subject?.levels.includes(level))throw Error('Unsupported subject year: '+key+' / '+level);
  const prefix=level.toLowerCase().replace(' ','-');
  return structuredLesson({
   id:prefix+'-'+key+'-year-study',title,subject:subject.name,level,stage:stageFor(level),objective:method,
   sections:[['Learn the method',method],['Study the case',situation],['Understand the result',solution]],
   examples:[['Follow the worked case',situation,[method,'Focus on the information the case actually provides, then use it to check your reasoning.'],solution]],
   practiceText:situation+'\n\nApply it to a new case\n'+application,
   practice:[
    ['Which response directly addresses the worked case?',[
     'A conclusion based only on details supplied for the new case.',solution,'A conclusion without checking the information in the situation.'
    ],1,solution],
    ['Which response addresses the new case?',[
     model,'Repeat the original result without checking what changed.','Ignore the task and use a conclusion that cannot be supported.'
    ],0,model]
   ],
   task:[application,'Use the method above. Show which evidence or calculation supports your conclusion.',model]
  });
 })));
