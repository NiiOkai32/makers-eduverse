// Concordance is a teaching choice, not a hard-coded examination-board rule.
export function analyseTitres(readings,tolerance=.2){
 if(!Array.isArray(readings)||readings.length<2||readings.length>3||!readings.every(v=>Number.isFinite(v)&&v>0&&v<=100)||!Number.isFinite(tolerance)||tolerance<=0||tolerance>1)throw new RangeError('Use two or three positive titres up to 100 mL and a valid tolerance.');
 const within=(values)=>Math.max(...values)-Math.min(...values)<=tolerance+1e-8;
 let selected=readings.map((_,i)=>i);
 if(!within(readings)){const pairs=[];for(let i=0;i<readings.length;i++)for(let j=i+1;j<readings.length;j++)if(within([readings[i],readings[j]]))pairs.push([i,j]);pairs.sort((a,b)=>Math.abs(readings[a[0]]-readings[a[1]])-Math.abs(readings[b[0]]-readings[b[1]]));selected=pairs[0]||[];}
 return {selected,mean:selected.length?selected.reduce((sum,i)=>sum+readings[i],0)/selected.length:null,spread:selected.length?Math.max(...selected.map(i=>readings[i]))-Math.min(...selected.map(i=>readings[i])):null};
}
