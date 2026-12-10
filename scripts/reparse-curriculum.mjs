import {readFile,writeFile,readdir,rename} from 'node:fs/promises';
import {extractDocumentReferences} from '../packages/curriculum/references.mjs';
// Re-use already acquired page text after a reference parser update. Import still checks the PDF hash.
let files=0,records=0;for(const filename of (await readdir('curriculum/extracted')).filter(n=>n.endsWith('.json'))){const path='curriculum/extracted/'+filename;const d=JSON.parse(await readFile(path,'utf8'));d.records=extractDocumentReferences(d.pages);d.parserVersion='0.3.0';d.approved=false;await writeFile(path+'.tmp',JSON.stringify(d,null,2));await rename(path+'.tmp',path);files++;records+=d.records.length;}console.log(JSON.stringify({extractionsReparsed:files,candidateRecords:records}));
