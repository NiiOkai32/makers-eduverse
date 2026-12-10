import {readFile,readdir} from 'node:fs/promises';
import {openStore} from '../apps/api/store.mjs';
import {importExtraction} from '../packages/curriculum/repository.mjs';
const db=await openStore();let failed=false,imported=0,duplicates=0,candidates=0;
try{for(const filename of (await readdir('curriculum/extracted')).filter(n=>n.endsWith('.json'))){try{const input=JSON.parse(await readFile('curriculum/extracted/'+filename,'utf8'));const bytes=await readFile('curriculum/sources/'+input.sha256+'.pdf');const r=await importExtraction(db,input,bytes);r.imported?imported++:duplicates++;candidates+=r.candidates;console.log(filename+': '+r.candidates+' new candidates; '+(r.imported?'document staged':'prior reviews preserved'));}catch(e){failed=true;console.error(filename+': '+e.message)}}}finally{await db.close()}
console.log(JSON.stringify({imported,duplicates,candidates}));if(failed)process.exitCode=1;
