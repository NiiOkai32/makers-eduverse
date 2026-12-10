import {levels,stageFor} from '../learning/levels.mjs';

const [lower,upper,jhs,shs]=[levels.slice(0,3),levels.slice(3,6),levels.slice(6,9),levels.slice(9)];
const primary=[...lower,...upper];
const sources={
 Primary:{version:'2019 Standards-Based Curriculum',url:'https://nacca.gov.gh/curriculum/'},
 JHS:{version:'Common Core Programme',url:'https://nacca.gov.gh/common-core-programme-ccp/'},
 SHS:{version:'New secondary curriculum',url:'https://nacca.gov.gh/secondary-education-curriculum/'}
};
export const programmeNames=['Business','General Arts','General Science','Visual Arts','Home Economics','Agricultural Science','Technical','STEM'];
// Programme tags help students browse related subjects. School offerings and cohort rules vary.
const [business,arts,science,visual,home,agriculture,technical,stem]=programmeNames;
const rows=[
 ['english','English Language','Languages',[primary,jhs,shs],['English'],[],true],
 ['mathematics','Mathematics','Mathematics',[primary,jhs,shs],['Core Maths','Core Mathematics','Math'],[],true],
 ['science','Science','Science',[primary,jhs]],
 ['general-science','General Science','Science',[shs],['Integrated Science'],[],true],
 ['social-studies','Social Studies','Humanities',[jhs,shs],[],[],true],
 ['history-primary','History of Ghana','Humanities',[primary],['History']],
 ['history','History','Humanities',[shs],['SHS History'],[arts]],
 ['french','French','Languages',[upper,jhs,shs],['French Language'],[arts,business]],
 ['ghanaian-language','Ghanaian Language','Languages',[primary,jhs,shs],['Ghanaian Languages'],[arts]],
 ['arabic','Arabic','Languages',[jhs,shs],[],[arts]],
 ['spanish','Spanish','Languages',[shs],[],[arts]],
 ['creative-arts','Creative Arts','Creative Arts',[primary]],
 ['creative-arts-design','Creative Arts and Design','Creative Arts',[jhs],['CAD']],
 ['rme','Religious and Moral Education','Humanities',[primary,jhs,shs],['RME'],[arts]],
 ['pe-primary','Physical Education','Health',[primary],['PE']],
 ['pe-jhs','Physical Education and Health','Health',[jhs],['PHE','Physical and Health Education']],
 ['pe-core','Physical Education and Health (Core)','Health',[shs],['PHE Core']],
 ['pe-elective','Physical Education and Health (Elective)','Health',[shs],['PHE Elective'],[arts,science]],
 ['computing','Computing','Technology',[upper,jhs,shs],[],[science,technical,stem]],
 ['ict','ICT','Technology',[shs],['Information and Communication Technology'],[business,arts,technical,stem]],
 ['career-technology','Career Technology','Technology',[jhs]],
 ['business-management','Business Management','Business',[shs],['Business Studies Business Management','Business Studies (Business Management)'],[business]],
 ['accounting','Accounting','Business',[shs],['Financial Accounting','Business Studies Accounting','Business Studies (Accounting)'],[business]],
 ['economics','Economics','Business',[shs],['Econs'],[business,arts]],
 ['additional-mathematics','Additional Mathematics','Mathematics',[shs],['Elective Mathematics','Elective Maths','E-Maths','Mathematics Elective'],[science,business,agriculture,stem,technical]],
 ['geography','Geography','Humanities',[shs],[],[arts,science,agriculture]],
 ['crs','Christian Religious Studies','Humanities',[shs],['CRS','Religious Studies Christian'],[arts]],
 ['irs','Islamic Religious Studies','Humanities',[shs],['Islamic Studies','IRS'],[arts]],
 ['government','Government','Humanities',[shs],[],[arts]],
 ['literature','Literature in English','Humanities',[shs],['English Literature'],[arts]],
 ['biology','Biology','Science',[shs],[],[science,agriculture,stem]],
 ['chemistry','Chemistry','Science',[shs],[],[science,agriculture,technical,stem]],
 ['physics','Physics','Science',[shs],[],[science,technical,stem]],
 ['biomedical-science','Biomedical Science','Science',[shs],[],[science,stem]],
 ['agricultural-science','Agricultural Science','Agriculture',[shs],[],[agriculture]],
 ['agriculture','Agriculture','Agriculture',[shs],[],[agriculture]],
 ['art-foundation','Art and Design Foundation','Creative Arts',[shs],['Art & Design Foundation'],[visual]],
 ['art-studio','Art and Design Studio','Creative Arts',[shs],['Art & Design Studio'],[visual]],
 ['music','Music','Creative Arts',[shs],[],[visual,arts]],
 ['performing-arts','Performing Arts','Creative Arts',[shs],[],[visual,arts]],
 ['food-nutrition','Food and Nutrition','Home Economics',[shs],['Foods and Nutrition'],[home]],
 ['management-living','Management in Living','Home Economics',[shs],[],[home]],
 ['clothing-textiles','Clothing and Textiles','Home Economics',[shs],[],[home,visual]],
 ['applied-technology','Applied Technology','Technology',[shs],[],[technical]],
 ['design-communication','Design Communication Technology','Technology',[shs],['Design and Communication Technology'],[technical,stem]],
 ['engineering','Engineering','Technology',[shs],[],[technical,stem]],
 ['manufacturing-engineering','Manufacturing Engineering','Technology',[shs],[],[technical,stem]],
 ['aviation','Aviation and Aerospace Engineering','Technology',[shs],[],[technical,stem]],
 ['robotics','Robotics','Technology',[shs],[],[technical,stem]]
];

export const subjects=rows.map(([id,name,category,bands,aliases=[],programmes=[],core=false])=>({
 id,name,category,aliases,programmes,levels:bands.flat(),
 classification:core?'core':programmes.length?'elective':'check guidance'
}));

export function normalizeSubject(text){
 return text.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/&/g,' and ').replace(/[^a-z0-9]+/g,' ').trim();
}

function documentName(document){
 return normalizeSubject(document.subject)
  .replace(/ (?:basic )?b[1-6] b[1-6](?: \d+)?$/,'')
  .replace(/ (?:ccp )?jhs ?1 (?:jhs ?)?3(?: revised \d+)?$/,'')
  .replace(/^physical education health /,'physical education and health ');
}

export function subjectFor(name,level){
 const normalized=normalizeSubject(name);
 const applicable=subjects.filter(s=>s.levels.includes(level));
 return applicable.find(s=>normalizeSubject(s.name)===normalized)||
  applicable.find(s=>s.aliases.some(a=>normalizeSubject(a)===normalized));
}

export function documentsFor(subject,stage,documents){
 const aliases=subject.id==='english'?['English']:subject.id==='french'?['French Language']:[];
 const names=[subject.name,...aliases].map(normalizeSubject);
 // Exam aliases support search only. Archive matching uses the subject title and verified file naming variants.
 return documents.filter(d=>d.stage===stage&&names.includes(documentName(d)));
}

export function documentMatchesSubject(name,level,document){
 const subject=subjectFor(name,level);
 return Boolean(subject&&documentsFor(subject,stageFor(level),[document]).length);
}

export function subjectCatalogue(lessons,documents){
 return subjects.map(subject=>({
  ...subject,
  offerings:[...new Set(subject.levels.map(stageFor))].map(stage=>({
   stage,
   ...sources[stage],
   levels:subject.levels.filter(level=>stageFor(level)===stage),
   documents:documentsFor(subject,stage,documents).map(d=>({title:d.title,url:d.source_url})),
   status:'Educator review and cohort applicability pending'
  })),
  lessonIds:lessons.filter(l=>subjectFor(l.subject,l.level)?.id===subject.id).map(l=>l.id)
 }));
}
