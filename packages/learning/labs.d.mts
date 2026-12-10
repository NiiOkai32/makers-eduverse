export type Experiment={id:string;subject:string;title:string;description:string;objective:string;question:string;options:string[];answer:string;feedback:string;source:string;model?:string;module?:'reproduction';learningStage?:'JHS'|'SHS';curriculumAlignment?:string;stages:string[];preset?:Record<string,number|string>;fixed?:string[];keywords:string[];activityType:string;reviewStatus:string;references:{title:string;url:string;sha256:string;pageNumbers:number[];status:string}[]};
export const experiments:Experiment[];
export function projectile(speed:number,angle:number,gravity?:number):{time:number;range:number;height:number;points:{t:number;x:number;y:number}[]};
export function punnett(a:string,b:string):{combinations:string[];probabilities:{TT:number;Tt:number;tt:number};tall:number;short:number};
export function atom(protons:number,neutrons:number,electrons:number):{symbol:string;name:string;massNumber:number;charge:number;shells:number[]};
export function acidity(ph:number):{hydronium:number;hydroxide:number;poh:number;classification:string};
