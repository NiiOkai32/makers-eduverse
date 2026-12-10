export type Subject = {
 id:string; name:string; category:string; levels:string[]; aliases:string[]; programmes:string[];
 classification:string; lessonIds:string[];
 offerings:{stage:string;version:string;url:string;levels:string[];documents:{title:string;url:string}[];status:string}[];
};
export const programmeNames:string[];
export function normalizeSubject(text:string):string;
