export function rayAngle(first,second){
 if(![first,second].every(Number.isFinite))throw new RangeError('Use two finite directions.');
 const difference=((second%360-first%360)%360+360)%360;
 return Math.min(difference,360-difference);
}

export function scientificOperation(operation,first,second=0){
 if(![first,second].every(Number.isFinite))throw new RangeError('Enter finite numbers.');
 let result;
 switch(operation){
  case 'add':result=first+second;break;
  case 'subtract':result=first-second;break;
  case 'multiply':result=first*second;break;
  case 'divide':result=first/second;break;
  case 'power':result=first**second;break;
  case 'sqrt':result=Math.sqrt(first);break;
  case 'log':result=Math.log10(first);break;
  case 'sin':result=first%180===0?0:Math.sin(first%360*Math.PI/180);break;
  case 'cos':result=Math.abs(first%180)===90?0:Math.cos(first%360*Math.PI/180);break;
  default:throw new RangeError('Choose a listed operation.');
 }
 if(!Number.isFinite(result))throw new RangeError('That calculation has no finite real result.');
 return result;
}
