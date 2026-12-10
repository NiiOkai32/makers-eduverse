export const levels=['Basic 1','Basic 2','Basic 3','Basic 4','Basic 5','Basic 6','JHS 1','JHS 2','JHS 3','SHS 1','SHS 2','SHS 3'];
export function stageFor(level){return level?.startsWith('Basic ')?'Primary':level?.startsWith('JHS ')?'JHS':level?.startsWith('SHS ')?'SHS':null;}
export function lessonsForLevel(lessons,level){const exact=lessons.filter(l=>l.level===level);return exact.length?exact:lessons.filter(l=>stageFor(l.level)===stageFor(level));}
export function placeValue(number){if(!Number.isInteger(number)||number<0||number>999)throw new RangeError('Use a whole number from 0 to 999.');return {hundreds:Math.floor(number/100),tens:Math.floor(number%100/10),ones:number%10};}
export function moneyTotal(cedis,pesewas){if(!Number.isInteger(cedis)||!Number.isInteger(pesewas)||cedis<0||cedis>1000||pesewas<0||pesewas>99)throw new RangeError('Use whole cedis and 0–99 pesewas.');return {pesewas:cedis*100+pesewas,decimal:(cedis*100+pesewas)/100};}
