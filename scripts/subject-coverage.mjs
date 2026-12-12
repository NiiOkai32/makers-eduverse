import {readFileSync,writeFileSync} from 'node:fs';
import {subjectCatalogue,subjectFor} from '../packages/curriculum/subjects.mjs';
import {lessons} from '../packages/learning/content.mjs';
import {subjectLessons} from '../packages/learning/subject-lessons.mjs';
import {englishWorkshopLessons} from '../packages/learning/english-workshop.mjs';
import {subjectFoundationLessons} from '../packages/learning/subject-foundations.mjs';
import {subjectYearLessons} from '../packages/learning/subject-year-lessons.mjs';
import {lessonStudyGuide} from '../packages/learning/study-guide.mjs';
import {activities} from '../packages/learning/subject-activities.mjs';
import {experiments} from '../packages/learning/labs.mjs';

const manifest=JSON.parse(readFileSync(new URL('../curriculum/manifests/acquisition-summary.json',import.meta.url),'utf8'));
const addedIds=new Set([...subjectLessons,...englishWorkshopLessons,...subjectFoundationLessons,...subjectYearLessons].map(lesson=>lesson.id));
const byId=new Map(lessons.map(lesson=>[lesson.id,lesson]));
const guides=new Map(lessons.map(lesson=>[lesson.id,lessonStudyGuide(lesson)]));
const assigned=new Set();
const catalogue=subjectCatalogue(lessons,manifest.documents);
const rows=catalogue.flatMap(subject=>subject.offerings.map(offering=>{
 const relevant=subject.lessonIds.map(id=>byId.get(id)).filter(lesson=>offering.levels.includes(lesson.level));
 const newCount=relevant.filter(lesson=>addedIds.has(lesson.id)).length;
 const interactive=activities.filter(activity=>relevant.some(lesson=>lesson.id===activity.lessonId));
 const science=['Science','General Science','Biology','Physics','Chemistry'].includes(subject.name);
 const labCount=science?experiments.filter(e=>(e.subject===subject.name||['Science','General Science'].includes(subject.name))&&e.stages.includes(offering.stage)).length:0;
 for(const doc of offering.documents)assigned.add(doc.url);
 return {
  id:subject.id, subject:subject.name, aliases:subject.aliases.join(' / '), stage:offering.stage,
  grades:offering.levels.join(' / '), curriculum:offering.version, subjectType:subject.classification,
  yearsWithoutLessons:offering.levels.filter(year=>!relevant.some(lesson=>lesson.level===year)).join(' / '),
  programmeDiscovery:subject.programmes.join(' / '),
  previousStatus:relevant.length>newCount?'Existing original lessons':'Source-only or material missing',
  existingLessons:relevant.length-newCount, addedLessons:newCount,
  guidedExercises:relevant.reduce((count,lesson)=>count+guides.get(lesson.id).exercises.length,0),
  lessonTitles:relevant.map(lesson=>lesson.level+' · '+lesson.title).join(' / '),
  laboratory:interactive.map(activity=>activity.title).concat(labCount?[labCount+' existing science investigations relevant at this stage, counted separately by subject']:[]).join(' / '),
  currentStatus:relevant.length?'Partial original learning coverage':'Source-only discovery',
  missingFunctionality:relevant.length?'Full grade sequence, assessment depth and reviewed curriculum mapping':'Original lessons, practice, assessments and practical activity review',
  action:relevant.length?'Review current material and extend by uncovered confirmed outcome':'Review grade applicability before authoring, then add substantive material',
  verification:offering.documents.length?'Document acquired; indicator mapping and cohort review pending':'Subject source or applicability check pending',
  sourceLinks:offering.documents.map(doc=>doc.url).join(' / ')||offering.url
 };
}));
const template=rows[0];
function append(row){
 rows.push({...Object.fromEntries(Object.keys(template).map(key=>[key,''])),existingLessons:0,addedLessons:0,...row});
}
for(const doc of manifest.documents.filter(doc=>!assigned.has(doc.source_url))){
 append({id:doc.id,subject:doc.subject,stage:doc.stage,previousStatus:'Acquired document',currentStatus:'Reference only',
  action:/OUR WORLD AND OUR PEOPLE/i.test(doc.subject)?'Retain as historical evidence; standalone Primary module ceased from 2024/25':'Check archive against the national catalogue and applicable grade',
  verification:doc.applicability_note||'Document acquired; subject matching pending',sourceLinks:doc.source_url});
}
const legacy='https://waecgh.org/home/wassce-school/';
for(const [programme,names] of Object.entries({
 Business:['Principles of Cost Accounting','Clerical Office Duties','Typewriting'],
 'Visual Arts':['General Knowledge in Art','Graphic Design','Picture Making','Sculpture','Ceramics','Textiles','Jewellery','Leatherwork','Basketry'],
 Technical:['Technical Drawing','Applied Electricity','Electronics','Auto Mechanics','Metalwork','Building Construction','Woodwork'],
 Agricultural:['General Agriculture','Animal Husbandry','Crop Husbandry and Horticulture','Fisheries','Forestry'],
 'General Arts':['West African Traditional Religion']
})){
 for(const subject of names)append({id:'legacy-'+subject.toLowerCase().replace(/[^a-z]+/g,'-'),subject,stage:'SHS',curriculum:'WAEC school subject listing, cohort-specific',subjectType:'elective',programmeDiscovery:programme,previousStatus:'Legacy comparison candidate',currentStatus:'Legacy reference only',missingFunctionality:'Cohort-specific official scope and authored practice',action:'Check school examination cohort before using subject title or publishing materials',verification:'WAEC lists the subject; placement in the new curriculum pending',sourceLinks:legacy});
}
for(const [subject,url,action] of [
 ['Business Mathematics','https://waecgh.org/home/gbce-abce/','WAEC lists this for business certificate programmes. Check separate eligibility and curriculum before adding to SHS.'],
 ['Entrepreneurship','https://nacca.gov.gh/secondary-education-curriculum/','Covered as a learning theme in relevant subjects. Verify before creating a standalone SHS subject.']
]){
 append({id:'candidate-'+subject.toLowerCase().replaceAll(' ','-'),subject,stage:'SHS candidate',previousStatus:'Audit candidate',currentStatus:'Pending applicability',action,verification:'No verified standalone new secondary subject entry',sourceLinks:url});
}
if(lessons.some(lesson=>!subjectFor(lesson.subject,lesson.level)))throw new Error('A lesson has no registered subject.');
const csvValue=value=>'"'+String(value).replaceAll('"','""')+'"';
const keys=Object.keys(template);
writeFileSync(new URL('../docs/SUBJECT_COVERAGE_MATRIX.csv',import.meta.url),'\ufeff'+[keys,...rows.map(row=>keys.map(key=>row[key]))].map(row=>row.map(csvValue).join(',')).join('\r\n')+'\r\n');
console.log(JSON.stringify({
 rows:rows.length,subjects:catalogue.length,offeringRows:catalogue.reduce((sum,subject)=>sum+subject.offerings.length,0),
 subjectsWithLessons:catalogue.filter(subject=>subject.lessonIds.length).length,
 archivedSources:manifest.documents.length,unmatchedDocuments:manifest.documents.filter(doc=>!assigned.has(doc.source_url)).map(doc=>doc.subject),
 lessons:lessons.length,addedLessons:addedIds.size,newActivities:activities.length,
 englishWorkshopLessons:englishWorkshopLessons.length,foundationLessons:subjectFoundationLessons.length,yearExtensionLessons:subjectYearLessons.length,
 guidedExercises:[...guides.values()].reduce((count,guide)=>count+guide.exercises.length,0),
 newTransferCases:[...guides.values()].filter(guide=>guide.exercises.some(exercise=>exercise.id==='new-case')).length,
 additionalConceptNotes:[...guides.values()].filter(guide=>guide.extension).length,
 subjectYearsWithoutLessons:rows.reduce((total,row)=>total+(row.yearsWithoutLessons?row.yearsWithoutLessons.split(' / ').length:0),0),
 byGrade:Object.fromEntries([...new Set(lessons.map(l=>l.level))].sort().map(level=>[level,lessons.filter(l=>l.level===level).length]))
},null,2));
