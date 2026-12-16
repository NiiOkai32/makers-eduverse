import type {PrimaryActivityDefinition} from '../../../packages/learning/primary.mjs';
export type Question={id:string;prompt:string;options:string[]};
export type WorkedExample={title:string;problem:string;steps:string[];answer:string};
export type GuidedExercise={id:string;title:string;prompt:string;options:string[];hint:string};
export type StudyGuide={
 method:string;
 check:string;
 extension:{title:string;text:string}|null;
 contrast:{context:string;steps:string[];prompt:string}|null;
 exercises:GuidedExercise[];
};
export type Lesson={supplements?:{id:string;title:string;text:string}[];id:string;title:string;subject:string;level:string;unit?:string;practiceText?:string;studyGuide?:StudyGuide;minutes:number;color:string;type:string;description:string;objective:string;example:string;explanation:string;sourceId:string|null;subjectActivity?:string;glossary?:Record<string,string>;activity?:PrimaryActivityDefinition;questions:Question[];sections?:{heading:string;text:string}[];workedExamples?:WorkedExample[];workedExampleCount?:number;practiceCount?:number;commonMistakes?:string[];paperTask?:string;paperHint?:string;paperAnswer?:string;curriculumSource?:{title:string;url:string;sha256:string;status:string}|null};

export type LessonSummary=Pick<Lesson,'id'|'title'|'subject'|'level'|'minutes'|'color'|'type'|'description'|'objective'|'unit'>&{workedExampleCount:number;practiceCount:number};
