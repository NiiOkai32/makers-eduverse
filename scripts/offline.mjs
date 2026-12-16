import {readdir,readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {join} from 'node:path';

const pages=process.argv.includes('--pages');
const folder=pages?'dist-pages':'dist';
const assets=(await readdir(join(folder,'assets'))).filter(name=>/\.(js|css)$/.test(name)).sort().map(name=>'assets/'+name);
const catalogue=pages?JSON.parse(await readFile(join(folder,'public-data/index.json'),'utf8')):null;
const startRoutes=['/subjects','/lessons?summary=true','/lessons/fractions'];
const entries=['','icon.svg','manifest.webmanifest',...(pages?['public-data/index.json',...startRoutes.map(path=>catalogue[path]).filter(Boolean)]:startRoutes.slice(1).map(path=>'api'+path)),...assets];
const identity=JSON.stringify(entries)+(pages?await readFile(join(folder,'public-data/index.json'),'utf8'):'');
const hash=createHash('sha256').update(identity).digest('hex').slice(0,12);
const worker=join(folder,'sw.js');
const source=(await readFile(worker,'utf8')).replace('makers-eduverse-v1','makers-eduverse-'+hash).replace("['','icon.svg','manifest.webmanifest']",JSON.stringify(entries));
await writeFile(worker,source);
console.log('Offline shell prepared for '+folder+' with '+entries.length+' starter files.');
