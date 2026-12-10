const item=(prompt,answer,feedback,options)=>({prompt,answer,feedback,options});
export const studioActivities=[
 {id:'fraction-workshop-v1',lessonId:'fractions',title:'Share a festival tray',kind:'calculation',objective:'Represent equal shares as fractions and explain two steps in a decimal conversion.',visual:'fraction',story:'A community gathering has one tray cut into eight equal pieces. Three pieces are shared with guests. Use the model, then show how much of the tray is shared.',items:[
  item('How many equal pieces make the whole?',['8'],'The denominator counts all eight equal parts.'),item('Write the fraction shared (use /).',['3/8'],'Three selected parts out of eight form 3/8.'),item('Write that fraction as a decimal.',['0.375','.375'],'Divide 3 by 8. The decimal is 0.375.')
 ]},
 {id:'market-reading-v1',lessonId:'basic-5-reading',title:'A message from the market',kind:'reading',objective:'Identify evidence in a short original story and infer why a character changed their plan.',visual:'story',story:'On Saturday, Abena and her aunt took baskets of oranges to the market. Dark clouds gathered. Instead of finishing the display outside, Abena carried the baskets under the shelter. A few minutes later, rain fell onto the empty table.',items:[
  item('Which detail shows that rain might fall?',['Dark clouds'],'The clouds are a clue before the rain begins.',['Dark clouds','Empty baskets','A sunny sky']),
  item('Why did Abena move the baskets?',['To protect the oranges from rain'],'Her choice makes sense because the clouds suggested rain.',['To protect the oranges from rain','To count the baskets','To plant the oranges'])
 ]},
 {id:'sounds-match-v1',lessonId:'basic-1-sounds',title:'Listen and match first sounds',kind:'matching',objective:'Match a familiar spoken word to its first sound.',visual:'story',story:'Read the words aloud or use your device voice. Say the first sound slowly, then match each word.',items:[
  item('Sun begins with',['s'],'Say sun slowly. The first sound is /s/.',['s','m','b']),
  item('Moon begins with',['m'],'Say moon slowly. The first sound is /m/.',['s','m','b']),
  item('Bag begins with',['b'],'Say bag slowly. The first sound is /b/.',['s','m','b'])
 ]},
 {id:'sentence-blank-v1',lessonId:'basic-3-sentences',title:'Finish the sentence',kind:'short-answer',objective:'Choose the missing verb to complete a clear sentence.',story:'Read each sentence aloud. The missing word tells us what the person does.',items:[
  item('Ama ___ a book. Choose read or reads.',['reads'],'A single person, Ama, reads a book.'),
  item('We ___ to school. Choose walk or walks.',['walk'],'Use walk with we.')
 ]},
 {id:'cell-labels-v1',lessonId:'shs-1-cell-structure',title:'Label a simplified cell',kind:'labelling',objective:'Identify three parts of a typical animal cell and relate their positions to their functions.',visual:'cell',story:'Use the numbered diagram or its description. 1 is the outer boundary, 2 is the dark central structure, and 3 is an oval with folded inner lines.',items:[
  item('Label 1',['Cell membrane'],'The membrane regulates what enters and leaves.',['Nucleus','Cell membrane','Mitochondrion']),
  item('Label 2',['Nucleus'],'In a typical animal cell the nucleus contains most genetic material.',['Nucleus','Cell membrane','Mitochondrion']),
  item('Label 3',['Mitochondrion'],'Mitochondria are sites of aerobic respiration.',['Nucleus','Cell membrane','Mitochondrion'])
 ]},
 {id:'plant-timeline-v1',lessonId:'basic-3-plants',title:'From seed to seedling',kind:'sequence',objective:'Order an illustrative seed-germination sequence.',visual:'timeline',story:'Put the stages for a typical bean seed in order. The model shows events, not a fixed number of days.',items:[
  item('First',['Seed takes up water'],'Water uptake comes before the first root emerges.',['Seed takes up water','First root emerges','Shoot grows upward']),
  item('Second',['First root emerges'],'The root typically emerges first.',['Seed takes up water','First root emerges','Shoot grows upward']),
  item('Third',['Shoot grows upward'],'The shoot develops after germination begins.',['Seed takes up water','First root emerges','Shoot grows upward'])
 ]},
 {id:'map-directions-v1',lessonId:'jhs-2-descriptive-paragraph',title:'Give directions around a fictional town',kind:'matching',objective:'Use compass directions and precise descriptive language to explain a route.',visual:'map',story:'This is a fictional town grid. The market is in the centre, the library is directly north, and the school is directly east. North is at the top.',items:[
  item('From the market to the library, travel',['North'],'North is shown at the top of this grid.',['North','South','East','West']),
  item('From the school to the market, travel',['West'],'The market lies one square to the west of the school.',['North','South','East','West'])
 ]},
 {id:'motion-graph-v1',lessonId:'shs-1-motion-graphs',title:'Change the speed',kind:'calculation',objective:'Read positions and find speed from the slope of a straight position-time graph.',visual:'graph',story:'Move the speed control and compare graph slopes. For the marked assessment, use the reference model at 2 metres per second.',items:[
  item('At the reference speed, how many metres are travelled in 4 seconds?',['8','8 m'],'Position equals speed multiplied by elapsed time.'),
  item('What is the graph slope in metres per second?',['2','2 m/s'],'Rise divided by run gives 8 / 4 = 2 m/s.')
 ]},
 {id:'cube-views-v1',lessonId:'basic-4-perimeter',title:'Explore a cube face',kind:'calculation',objective:'Recognise that rotating a cube does not change the perimeter of a face.',visual:'cube',story:'Rotate the lightweight cube model. Each face is a square with a side length of 3 cm.',items:[
  item('Give the perimeter of one face in centimetres.',['12','12 cm'],'One square face has four edges of 3 cm. Add those four lengths.'),
  item('Does turning the cube change the perimeter?',['No'],'A rotation changes the view, while the edge lengths stay the same.',['Yes','No'])
 ]},
 {id:'block-directions-v1',lessonId:'jhs-2-algorithms',title:'Build a route with blocks',kind:'program',objective:'Compose a short deterministic sequence of movement commands.',visual:'map',story:'A marker starts at the market. Make a two-step programme that visits the library and then the square immediately east of it.',items:[
  item('Move 1',['North'],'The library is directly north of the starting square.',['North','East','South','West']),
  item('Move 2',['East'],'The destination is east of the library.',['North','East','South','West'])
 ]},
 {id:'circuit-observation-v1',lessonId:'circuits',title:'Record virtual circuit evidence',kind:'lab',objective:'Use a virtual circuit reading to predict the effect of changing resistance.',visual:'circuit',story:'In a virtual DC model, a fixed 6 V supply gives 2 A with a 3 ohm resistor. Raise resistance in the model and compare readings. Do not use a real power supply for this activity.',items:[
  item('What current in amperes is predicted at 6 ohms?',['1','1 a'],'Ohm’s law gives 6 V divided by 6 ohms = 1 A.'),
  item('When voltage is fixed, increasing resistance makes current',['Decrease'],'For fixed voltage, current is inversely proportional to resistance.',['Increase','Decrease','Stay the same'])
 ]},
 {id:'solar-sequence-v1',lessonId:null,title:'Order the inner planets',kind:'sequence',objective:'Sequence the first four planets by mean distance from the Sun.',visual:'timeline',story:'Explore the order of the rocky planets. This model does not show distances, sizes or orbits to scale.',items:['Mercury','Venus','Earth','Mars'].map((answer,index)=>item('Position '+(index+1),[answer],answer+' is in position '+(index+1)+' from the Sun.',['Mercury','Venus','Earth','Mars']))},
 {id:'library-history-v1',lessonId:'basic-5-reading',title:'Reconstruct a fictional library opening',kind:'sequence',objective:'Put explicit events from a short written account into chronological order.',visual:'timeline',story:'In this fictional account, neighbours donated books on Monday. On Wednesday, volunteers sorted them. On Saturday, the community opened the new reading shelf.',items:[
  item('First event',['Books donated'],'Monday comes first in the account.',['Shelf opened','Books donated','Books sorted']),
  item('Second event',['Books sorted'],'Volunteers sorted the books on Wednesday.',['Books donated','Shelf opened','Books sorted']),
  item('Third event',['Shelf opened'],'The opening took place on Saturday.',['Books donated','Shelf opened','Books sorted'])
 ]},
 {id:'argument-draft-v1',lessonId:'shs-1-argument-writing',title:'Explain a community choice',kind:'rubric',objective:'Write a reasoned claim with evidence and consider another view.',story:'Your community wants to keep a public reading area tidy. Write a short recommendation for how to do this and why it could work.',rubric:['Make a specific recommendation.','Give one observation or relevant example as evidence.','Explain how the evidence supports the recommendation.','Acknowledge another view or trade-off.'],items:[]}
];
export const studioProjects=[
 {id:'market-budget',lessonId:'basic-5-money',title:'A school snack budget',objective:'Compare a total cost with a budget and explain the difference.',materials:'Pencil, paper and imagined price labels.',safety:'Use invented prices. No purchase or personal financial details are needed.',steps:['Choose three familiar snacks and invent prices in cedis and pesewas.','Add the prices and compare your total with a GH₵20 budget.','Explain the change or the amount over budget.'],reflection:'Which calculation helped you decide what fit the budget?',rubric:['Uses the same units throughout.','Shows separate prices, total and change.','Explains the choice using the result.']},
 {id:'shadow-journal',lessonId:'basic-1-comparing-lengths',title:'Compare shadows safely',objective:'Use comparative language to describe two observed shadow lengths.',materials:'Paper, pencil and a household object.',safety:'Never look at the Sun. Work with a trusted adult near a window or use an ordinary lamp under adult supervision.',steps:['Place the object near a steady light source.','Draw or measure its shadow in two positions.','Compare lengths using longer, shorter or equal.'],reflection:'Which one was longer and how could you tell?',rubric:['Records both positions.','Compares the shadow lengths.','Describes an observable result.']},
 {id:'library-directions',lessonId:'jhs-2-descriptive-paragraph',title:'Design a fictional community map',objective:'Write and verify clear directions using landmarks and compass points.',materials:'Paper, pencil and a ruler if available.',safety:'Use fictional places. Leave out home addresses and real routes to school.',steps:['Draw four landmarks and mark north.','Write directions between two points.','Try the directions on your own map and improve unclear steps.'],reflection:'Which landmark or direction made the instructions clearer?',rubric:['Map has a clear north marker.','Directions match the map.','Uses useful landmarks and precise terms.']}
];
export const studioGlossary=[
 ['denominator','de-NOM-in-ay-tuh','The bottom number of a fraction. It tells how many equal parts make one whole.','In 3/8, eight is the denominator.','fractions'],
 ['perimeter','puh-RIM-ih-tuh','The distance around the outside of a flat shape.','A square with sides of 3 cm has a perimeter of 12 cm.','basic-4-perimeter'],
 ['inference','IN-fuh-rens','An idea you work out using clues and what you already know.','Dark clouds are a clue that rain may come.','basic-5-reading'],
 ['algorithm','AL-guh-ri-thum','An ordered set of steps to solve a problem or complete a task.','Directions from a market to a library can be an algorithm.','jhs-2-algorithms'],
 ['membrane','MEM-brayn','A thin boundary. A cell membrane controls what enters and leaves a cell.','The cell membrane separates a cell from its surroundings.','shs-1-cell-structure'],
 ['resistance','ri-ZIS-tuhns','How much a material or component opposes electric current.','At the same voltage, greater resistance means less current.','circuits'],
 ['germination','jur-mi-NAY-shun','The process in which a seed starts growing into a plant.','A bean seed may take up water before its first root emerges.','basic-3-plants'],
 ['slope','slohp','The change in the vertical value divided by the change in the horizontal value.','On a position-time graph, slope measures velocity.','shs-1-motion-graphs']
].map(([term,pronunciation,definition,example,lessonId])=>({term,pronunciation,definition,example,lessonId}));
const normalized=value=>value.trim().replace(/[−–]/g,'-').replace(/\s*\/\s*/g,'/').replace(/\s+/g,' ').toLowerCase();
const equivalent=(a,b)=>{
 const aText=normalized(a),bText=normalized(b),numeric=/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/;
 return aText===bText||(numeric.test(aText)&&numeric.test(bText)&&Number(aText)===Number(bText));
};
export function gradeStudio(activity,answers){
 const feedback=activity.items.map((q,index)=>{
  const correct=q.answer.some(a=>equivalent(a,answers[index]||''));
  return {prompt:q.prompt,correct,expected:q.answer[0],feedback:q.feedback,points:correct?1:0};
 });
 const points=feedback.reduce((sum,item)=>sum+item.points,0);
 return {points,maxPoints:feedback.length,feedback,source:'Makers EduVerse automated practice'};
}
export const publicActivity=({items,...activity})=>({...activity,items:items.map(({prompt,options})=>({prompt,options}))});
