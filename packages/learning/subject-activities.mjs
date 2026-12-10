export const activities=[
 {id:'business-planning',title:'Business Simulation Lab',lessonId:'shs-business-cost-price',focus:'Test a stall’s plan, staffing, promotion and price.'},
 {id:'double-entry',title:'Financial Accounting Lab',lessonId:'shs-accounting-double-entry',focus:'Post transactions and check your trial balance.'},
 {id:'history-evidence',title:'History Exploration Studio',lessonId:'shs-history-source-evidence',focus:'Order Ghanaian events and assess the evidence.'},
 {id:'map-distance',title:'Geography Lab',lessonId:'shs-geography-map-scale',focus:'Measure scale distance on a model map.'},
 {id:'french-dialogue',title:'French Language Lab',lessonId:'shs-french-introductions',focus:' Practise a short French dialogue with optional device audio.'.trim()},
 {id:'crs-reflection',title:'Christian Religious Studies Learning Centre',lessonId:'shs-crs-zacchaeus-ethics',focus:'Analyse a scriptural narrative and respond to an ethical scenario.'},
 {id:'function-plot',title:'Advanced Mathematics Lab',lessonId:'shs-additional-maths-functions',focus:'Change the gradient and intercept and read the graph.'},
 {id:'market-equilibrium',title:'Economics Simulation Lab',lessonId:'shs-economics-market-equilibrium',focus:'Compare market scenarios and observe where supply meets demand.'}
];

export function stallProjection({price,unitCost,capacity,demand,rent,wages,marketing}){
 const sold=Math.min(capacity,demand);
 const contribution=price-unitCost;
 const fixed=rent+wages+marketing;
 return {sold,revenue:price*sold,cost:unitCost*capacity+fixed,profit:price*sold-unitCost*capacity-fixed,
  breakEven:contribution>0?Math.ceil(fixed/contribution):null};
}

export const accounts=['Cash','Capital','Equipment','Rent expense','Sales'];
export const transactions=[
 {event:'The owner introduces GH₵500 cash.',debit:'Cash',credit:'Capital',pesewas:50000,reason:'Cash (asset) and capital (equity) both increase.'},
 {event:'The shop buys equipment for GH₵125.50 in cash.',debit:'Equipment',credit:'Cash',pesewas:12550,reason:'Equipment increases while cash decreases.'},
 {event:'The shop pays this week’s rent of GH₵40.',debit:'Rent expense',credit:'Cash',pesewas:4000,reason:'An expense increases while cash decreases.'},
 {event:'The shop makes cash sales of GH₵90 from services.',debit:'Cash',credit:'Sales',pesewas:9000,reason:'Cash (asset) and sales (revenue) increase.'}
];
export function assessEntry(transaction,entry){
 const corrections=[];
 if(entry.debit!==transaction.debit)corrections.push('Debit '+transaction.debit+'.');
 if(entry.credit!==transaction.credit)corrections.push('Credit '+transaction.credit+'.');
 if(entry.pesewas!==transaction.pesewas)corrections.push('Use GH₵'+(transaction.pesewas/100).toFixed(2)+' on both sides.');
 return {correct:corrections.length===0,feedback:[...corrections,transaction.reason].join(' ')};
}
export function trialBalance(entries){
 const balances=new Map(accounts.map(account=>[account,0]));
 for(const {debit,credit,pesewas} of entries){
  if(!balances.has(debit)||!balances.has(credit)||debit===credit||!Number.isSafeInteger(pesewas)||pesewas<=0)throw new RangeError('Invalid journal entry');
  balances.set(debit,balances.get(debit)+pesewas);
  balances.set(credit,balances.get(credit)-pesewas);
 }
 return [...balances].map(([account,balance])=>({account,debit:Math.max(0,balance),credit:Math.max(0,-balance)}));
}

export function distanceKm(mapCm,denominator){return mapCm*denominator/100000;}
export function linearValue(slope,intercept,x){return slope*x+intercept;}
export function marketScenario(demandIntercept,supplyIntercept,postedPrice){
 // Quantity schedules use fixed slopes of minus two and plus two.
 const price=(demandIntercept-supplyIntercept)/4;
 const quantity=demandIntercept-2*price;
 const demand=Math.max(0,demandIntercept-2*postedPrice);
 const supply=Math.max(0,supplyIntercept+2*postedPrice);
 return {price:price>=0?price:null,quantity:price>=0?quantity:null,demand,supply,excess:demand-supply};
}
