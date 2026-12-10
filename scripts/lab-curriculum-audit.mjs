import {readdir,readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {experiments} from '../packages/learning/labs.mjs';
const folder=new URL('../curriculum/extracted/',import.meta.url),seen=new Set(),documents=[],references={},candidates=[];
const science=/science|biology|chemistry|physics/i;
const instruction=/(?:perform|conduct|carry out|set up|design|undertake)\b.{0,100}?\bexperiments?\b|\b(?:determine|measure)\b.{0,70}?\b(?:density|focal length|refractive index|specific heat|latent heat|coefficient of friction|speed of sound|acceleration due|solubility)\b|\b(?:demonstrate|investigate)\b.{0,90}?\b(?:osmosis|diffusion|filtration|evaporation|condensation|electrolysis|photosynthesis|charging|discharging|rusting|electromagnetic induction|water retention)\b/gi;
for(const file of (await readdir(folder)).filter(f=>f.endsWith('.json')).sort()){
 const raw=JSON.parse(await readFile(new URL(file,folder),'utf8')),source=raw.source;if(!source)continue;
 const title=source.subject||source.subjectCandidate||source.title;
 if(!science.test(title)||seen.has(raw.sha256))continue;seen.add(raw.sha256);
 const document={title,stage:source.stage,url:source.url,sha256:raw.sha256,pages:raw.pages.length};documents.push(document);
 for(const page of raw.pages){if(page.page<25)continue;const text=page.text.replace(/\s+/g,' ').toLowerCase();
  const related=experiments.filter(e=>e.stages.includes(source.stage)&&e.keywords.some(k=>k.length<=3?new RegExp('\\b'+k.toLowerCase()+'\\b').test(text):text.includes(k.toLowerCase())));
  for(const e of related){const all=references[e.id]??=[];let ref=all.find(r=>r.sha256===raw.sha256);if(!ref){ref={...document,pageNumbers:[],status:'topic-match-awaiting-educator-review'};all.push(ref);}ref.pageNumbers.push(page.page);}
  instruction.lastIndex=0;const matches=[...text.matchAll(instruction)];if(!matches.length)continue;
  const id=createHash('sha256').update(raw.sha256+':'+page.page).digest('hex').slice(0,16);
  candidates.push({id,sha256:raw.sha256,page:page.page,experimentIds:related.map(e=>e.id),status:'machine-identified-practical-page-review-pending'});
 }
}
const report={platform:'Makers EduVerse',scope:'Acquired Primary/JHS Science and SHS Biology, Chemistry, Physics, General Science, Agricultural Science and Biomedical Science documents. Topic matches are not verified indicator mappings.',method:'Page-text practical-instruction patterns and authored topic keywords; machine detection can miss or overinclude activities. No complete official experiment denominator is asserted.',documents,experimentCount:experiments.length,customActivityCount:experiments.filter(e=>e.module).length,requestedExtensions:experiments.filter(e=>e.curriculumAlignment==='requested-extension-awaiting-mapping').map(e=>({id:e.id,stages:e.stages,status:e.curriculumAlignment})),modelCount:new Set(experiments.map(e=>e.model).filter(Boolean)).size,candidates,unmatchedPages:candidates.filter(c=>!c.experimentIds.length),educatorApprovedMappings:0};
await writeFile(new URL('../packages/learning/lab-references.mjs',import.meta.url),'// Generated topic references only; educator mapping is pending. No source excerpts.\nexport const labReferences='+JSON.stringify(references,null,2)+';\n');
await writeFile(new URL('../curriculum/manifests/lab-coverage.json',import.meta.url),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({documents:documents.length,experiments:experiments.length,models:report.modelCount,practicalCandidatePages:candidates.length,unmatchedPages:report.unmatchedPages.length,withoutTopicReference:experiments.filter(e=>!references[e.id]?.length).map(e=>e.id)},null,2));
