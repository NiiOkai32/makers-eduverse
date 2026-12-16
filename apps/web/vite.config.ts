import {defineConfig} from 'vite';
import {resolve} from 'node:path';

export default defineConfig(({mode})=>{
 const pages=mode==='pages';
 return {
  root:resolve(import.meta.dirname),
  base:pages?'/makers-eduverse/':'/',
  build:{outDir:resolve(import.meta.dirname,pages?'../../dist-pages':'../../dist'),emptyOutDir:true},
  server:{host:'127.0.0.1',port:5173,proxy:{'/api':'http://127.0.0.1:4000'}}
 };
});
