import {mkdirSync} from 'node:fs';
import {openStore} from '../apps/api/store.mjs';
mkdirSync('data',{recursive:true});
const db=await openStore(); await db.close();
console.log('Makers EduVerse database ready. No fixture accounts created. Run npm run dev.');
