import {writeFile,readFile} from 'node:fs/promises';
import {openStore} from '../apps/api/store.mjs';
import {curriculumCatalogue} from '../packages/curriculum/repository.mjs';
const db=await openStore();let catalogue;try{catalogue=await curriculumCatalogue(db)}finally{await db.close()}
const report=JSON.parse(await readFile('curriculum/manifests/ingestion-report.json','utf8'));
const discovered=JSON.parse(await readFile('curriculum/manifests/discovered.json','utf8'));
const output={platform:'Makers EduVerse',generatedAt:new Date().toISOString(),...catalogue,discoveredDocumentUrls:discovered.length,failedSources:report.filter(r=>r.status==='failed').map(r=>({id:r.id,error:r.error})),notes:['A source document is not an educator-approved lesson.','Accepted extraction count does not establish published curriculum coverage.','Directory upload variants are not assumed to be different curriculum editions.','Document hashes deduplicate identical PDFs.','The complete verified official indicator denominator remains unknown.']};
await writeFile('curriculum/manifests/acquisition-summary.json',JSON.stringify(output,null,2));console.log(JSON.stringify(catalogue.summary));
