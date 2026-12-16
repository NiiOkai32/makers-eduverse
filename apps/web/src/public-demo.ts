export const publicDemo=import.meta.env.MODE==='pages';
export const appBase=import.meta.env.BASE_URL;
let snapshots:Promise<Record<string,string>>|undefined;

export async function requestPublicDemo(path:string,method:string){
 if(method!=='GET')throw new Error('This public demo offers read-only learning material.');
 snapshots??=fetch(appBase+'public-data/index.json',{credentials:'omit'}).then(response=>{
  if(!response.ok)throw new Error('The public learning catalogue is unavailable.');
  return response.json();
 }).catch(error=>{snapshots=undefined;throw error});
 const index=await snapshots;
 if(!Object.hasOwn(index,path))throw new Error('This feature is available through the full Makers EduVerse application.');
 const response=await fetch(appBase+index[path],{credentials:'omit'});
 if(!response.ok)throw new Error('This material is unavailable. Try again while online.');
 return response.json();
}

export function demoLocation():{page:string;lessonId?:string}{
 const raw=window.location.hash.slice(1);
 try{
  if(raw.startsWith('lesson/'))return {page:'My subjects',lessonId:decodeURIComponent(raw.slice(7))};
  const page=decodeURIComponent(raw);
  if(['Overview','Educational search','Learning roadmap','My subjects','Student studio','Virtual labs','Practice & exams','How to use','Curriculum'].includes(page))return {page};
 }catch{/* Links with invalid percent escapes return to the demo home. */}
 return {page:'Overview'};
}
