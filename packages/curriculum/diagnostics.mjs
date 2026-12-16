const pack=(id,title,lessonId,questions)=>({id,title,lessonId,questions});
const item=(prompt,answers,options)=>({prompt,answers,options});
export const diagnostics=[
 pack('place-value-v1','Place value check','basic-2-place-value',[item('Write the number with 4 tens and 7 ones.',['47']),item('How many tens are in 62?',['6'])]),
 pack('sharing-v1','Equal sharing check','basic-3-sharing-equally',[item('Share 18 counters equally among 3 groups. How many in each?',['6']),item('How many equal groups of four make twenty?',['5'])]),
 pack('fractions-v1','Fraction foundations check','fractions',[item('Write 3 divided by 4 as a decimal.',['0.75','.75']),item('Select the fraction equivalent to 2/3.',['8/12'],['6/12','8/12','6/18','10/12'])]),
 pack('percentages-v1','Percentage foundations check','basic-6-percentages',[item('Write 0.35 as a percentage.',['35','35%']),item('What is 25% of 80?',['20'])]),
 pack('ratio-v1','Ratio foundations check','basic-6-ratios',[item('Simplify the ratio 8 to 12.',['2:3','2 to 3','2/3']),item('In a 1:3 mix with 16 cups total, how many cups are in the smaller share?',['4'])]),
 pack('triangle-v1','Right triangle check','jhs-3-pythagoras',[item('The shorter sides of a right triangle are 6 cm and 8 cm. Find the hypotenuse in centimetres.',['10','10 cm']),item('A right triangle has hypotenuse 13 m and one leg 5 m. Find the other leg in metres.',['12','12 m'])]),
 pack('reading-v1','Reading check','basic-5-reading',[item('Ama packed an umbrella after noticing dark clouds. Which inference is supported?',['Ama thought it might rain.'],['It had snowed.','Ama was going swimming.','Ama thought it might rain.','The umbrella was broken.']),item('Which detail supports that inference?',['The dark clouds.'],['Her name.','The dark clouds.','Her school.','The time of day.'])]),
 pack('particles-v1','Particles and states check','jhs-1-states-of-matter',[item('Which change happens when water vapour becomes liquid?',['Condensation'],['Melting','Condensation','Boiling','Freezing']),item('Which explanation fits a gas filling its container?',['Its particles move freely apart.'],['Its particles stop moving.','Its particles move freely apart.','It has no particles.','Its particles are fixed in a lattice.'])]),
 pack('binary-v1','Binary starting check','jhs-1-binary-numbers',[item('Write binary 1010 in decimal.',['10']),item('Which binary number represents decimal 7?',['111'],['011','101','110','111'])]),
 pack('cell-v1','Cell structure check','shs-1-cell-structure',[item('Which structure controls entry into and exit from a cell?',['cell membrane','the cell membrane','plasma membrane','the plasma membrane']),item('Where is most DNA held in a typical animal cell?',['nucleus','the nucleus'])]),
 pack('atom-v1','Atomic symbols check','shs-1-atomic-particles',[item('An atom has mass number 23 and atomic number 11. How many neutrons does it have?',['12']),item('How many electrons does the neutral atom have?',['11'])]),
 pack('motion-v1','Motion graph starting check','shs-1-motion-graphs',[item('A position changes by 12 metres in 4 seconds at constant velocity. What is the velocity in metres per second?',['3','3 m/s']),item('What does a horizontal position-time line indicate?',['Position stays constant.'],['Speed increases.','Position stays constant.','Velocity is negative.','Acceleration is constant and positive.'])]),
 {...pack('profit-and-loss-v1','Profit and loss starting check','shs-business-cost-price',[
  item('A stall sells 15 items at GH₵8 each. What is the sales revenue in cedis?',['120','gh₵120','120 cedis']),
  item('A stall has total variable costs of GH₵60 and pays GH₵35 in rent. What is the total cost in cedis?',['95','gh₵95','95 cedis']),
  item('At GH₵120 revenue and GH₵95 total cost, what is the result?',['GH₵25 profit'],['GH₵25 profit','GH₵25 loss','GH₵215 profit'])
 ]),foundationId:'basic-5-money'},
];
const normal=s=>s.trim().toLowerCase().replace(/\s*:\s*/g,':').replace(/\s+/g,' ');
export const publicDiagnostic=p=>({id:p.id,title:p.title,lessonId:p.lessonId,questions:p.questions.map(({prompt,options})=>({prompt,options}))});
export function scoreDiagnostic(p,answers){
 return Math.round(p.questions.filter((q,i)=>q.answers.some(a=>normal(a)===normal(answers[i]))).length*100/p.questions.length);
}
