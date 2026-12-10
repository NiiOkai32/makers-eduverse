export const levels:string[];
export function stageFor(level?:string|null):'Primary'|'JHS'|'SHS'|null;
export function lessonsForLevel<T extends {level:string}>(lessons:T[],level:string):T[];
export function placeValue(number:number):{hundreds:number;tens:number;ones:number};
export function moneyTotal(cedis:number,pesewas:number):{pesewas:number;decimal:number};
