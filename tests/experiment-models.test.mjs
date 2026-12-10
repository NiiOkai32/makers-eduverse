import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {experiments} from '../packages/learning/labs.mjs';
import {labModels,evaluateModel,modelInputs,modelCurve} from '../packages/learning/lab-models.mjs';
const near=(a,b,tolerance=1e-7)=>assert.ok(Math.abs(a-b)<tolerance,`${a} should be near ${b}`);
const number=(id,settings,label)=>evaluateModel(id,settings).find(r=>r.label===label).value;
test('expanded catalogue has valid models, consistent presets and traceable non-approved source pages',()=>{
 assert.equal(experiments.length,150);assert.equal(new Set(experiments.map(e=>e.id)).size,150);
 assert.equal(Object.keys(labModels).length,97);
 for(const e of experiments){assert.ok(e.stages.length);if(e.curriculumAlignment!=='requested-extension-awaiting-mapping')assert.ok(e.references.length,e.id);assert.ok(e.options.includes(e.answer));if(e.model){assert.ok(labModels[e.model],e.id);modelInputs(e.model,e.preset);for(const key of e.fixed)assert.ok(key in e.preset);}for(const ref of e.references){assert.equal(ref.status,'topic-match-awaiting-educator-review');assert.ok(ref.pageNumbers.every(n=>Number.isInteger(n)&&n>=25));assert.match(ref.url,/^https:\/\/(curriculumresources\.edu\.gh|(?:www\.)?nacca\.gov\.gh)\//);}}
});
test('every input boundary and station option yields finite labelled readings',()=>{
 for(const [id,model] of Object.entries(labModels)){
  assert.ok(model.explanation&&model.limits);
  for(const input of model.inputs)for(const value of input.options||[input.min,input.max]){
   const result=evaluateModel(id,{[input.key]:value});assert.ok(result.length,id);
   for(const reading of result){assert.ok(reading.label);assert.equal(typeof reading.unit,'string');assert.ok(typeof reading.value==='string'||Number.isFinite(reading.value),id+' '+input.key);}
  }
 }
 assert.throws(()=>evaluateModel('missing'));assert.throws(()=>evaluateModel('pendulum',{length:0}));assert.throws(()=>evaluateModel('foodTests',{sample:'Unknown food'}));assert.throws(()=>evaluateModel('density',{mass:NaN}));
});
test('mechanics agrees with known density, force, energy and conservation results',()=>{
 near(number('density',{mass:100,volume:50},'Density'),2);
 near(number('buoyancy',{mass:100,volume:200,fluid:1},'Submerged fraction'),50);
 near(number('hooke',{force:10,stiffness:100},'Extension'),10);
 near(number('hydraulics',{force:20,smallArea:4,largeArea:80},'Output force'),400);
 near(number('pendulum',{length:1,gravity:Math.PI**2},'Period'),2);
 const collision=evaluateModel('collision',{massA:1,massB:1,speedA:3,speedB:0,type:'Elastic'});near(collision[0].value,0);near(collision[1].value,3);near(collision[2].value,collision[3].value);near(collision[4].value,0);
 near(number('collision',{massA:1,massB:1,speedA:3,speedB:0,type:'Stick together'},'A final velocity'),1.5);
 near(number('thermal',{power:100,time:42,mass:1,capacity:4200},'Temperature rise'),1);
});
test('optics handles critical angles, lens signs and the infinity case',()=>{
 near(number('refraction',{n1:1,n2:1.5,incidence:0},'Refracted angle'),0);
 assert.equal(number('refraction',{n1:1.5,n2:1,incidence:50},'Refracted angle'),'Total internal reflection');
 near(number('lens',{focal:10,object:30,type:'Convex'},'Image distance'),15);
 near(number('lens',{focal:10,object:30,type:'Concave'},'Image distance'),-7.5);
 assert.equal(number('lens',{focal:10,object:10,type:'Convex'},'Image distance'),'At infinity');
 const curve=modelCurve('lens',{type:'Convex',focal:10},'object');assert.ok(curve.every(p=>p.y===null||Number.isFinite(p.y)));
});
test('electrical models conserve ideal power and have correct RC and electrode behavior',()=>{
 near(number('circuits',{voltage:12,r1:10,r2:20,arrangement:'Series'},'Supply current'),.4);
 near(number('circuits',{voltage:12,r1:10,r2:20,arrangement:'Parallel'},'Supply current'),1.8);
 near(number('capacitor',{capacitance:100,resistance:10,voltage:6,time:1},'Capacitor voltage'),6*(1-Math.exp(-1)));
 const result=evaluateModel('transformer',{input:12,primary:200,secondary:400,current:.5});near(result[0].value,24);near(result[1].value,.25);near(result[0].value*result[1].value,6);
 near(number('electrochemistry',{anode:'Zinc',cathode:'Copper'},'Standard cell emf'),1.1);
 near(number('electrolysis',{current:1,time:10,electrolyte:'Copper sulfate, copper electrodes'},'Theoretical copper deposit'),63.546*600/(2*96485));
 assert.equal(number('logic',{gate:'AND',a:'1',b:'0'},'Output'),'0');assert.equal(number('logic',{gate:'XOR',a:'1',b:'0'},'Output'),'1');
});
test('titration matches published strong-acid checkpoints and weak-acid equilibrium',()=>{
 // OpenStax Chemistry 2e 14.7: 25 mL 0.100 M acid, titrated by 0.100 M base.
 near(number('titration',{added:0},'pH'),1,1e-6);
 near(number('titration',{added:12.5},'pH'),1.4771212547,1e-6);
 near(number('titration',{added:25},'pH'),7,1e-6);
 near(number('titration',{added:37.5},'pH'),12.3010299957,1e-6);
 near(number('titration',{type:'Ethanoic acid',added:12.5},'pH'),-Math.log10(1.8e-5),.002);
 assert.ok(number('titration',{type:'Ethanoic acid',added:25},'pH')>8);
 near(number('stoichiometry',{reaction:'MnO4- : Fe2+ (1:5)',standard:.02,titre:25,aliquot:25},'Unknown concentration'),.1);
});
test('qualitative stations distinguish controls, excess reagent and salt preparation routes',()=>{
 assert.equal(number('foodTests',{sample:'Starch suspension',reagent:'Iodine'},'Observation'),'Blue-black');
 assert.equal(number('foodTests',{sample:'Distilled water',reagent:'Iodine'},'Observation'),'Yellow-brown');
 assert.equal(number('cations',{ion:'Copper(II)',reagent:'Ammonia',amount:'Excess'},'Observation'),'Dissolves to deep-blue solution');
 assert.equal(number('salts',{target:'Barium sulfate',route:'Mix soluble salts for precipitation'},'Route choice'),'Appropriate route for target');
 assert.match(number('thermalStability',{sample:'Calcium carbonate',heating:'Strong virtual heating'},'Model observation'),/carbon dioxide/);
 assert.match(number('thermalStability',{sample:'Sodium carbonate',heating:'Strong virtual heating'},'Model observation'),/No decomposition/);
});
test('biology response models preserve controls, limits and expected directions',()=>{
 assert.equal(number('osmosis',{inside:.5,outside:.5},'Relative tissue mass'),100);assert.ok(number('osmosis',{inside:.5,outside:.8},'Relative tissue mass')<100);
 assert.equal(number('photosynthesis',{light:0},'Relative photosynthetic rate'),0);assert.equal(number('photosynthesis',{chlorophyll:'Absent'},'Relative photosynthetic rate'),0);
 assert.equal(number('germination',{water:'Absent'},'Model seeds germinated'),0);
 near(number('quadrat',{count:30,quadrats:6,area:1},'Estimated density'),5);
 near(number('recapture',{marked:40,sample:50,recaptured:5},'Population estimate'),400);
 assert.match(number('plantTransport',{phloem:'Ring interrupted',position:'Above ring',time:3},'Sugar distribution'),/Accumulation/);
 assert.equal(number('waterTreatment',{source:'Clear with microbes',method:'Settling and filtration'},'Potability result'),'Not determined by this simulation');
});
test('curriculum audit states its limitations and contains metadata rather than source excerpts',()=>{
 const report=JSON.parse(readFileSync(new URL('../curriculum/manifests/lab-coverage.json',import.meta.url),'utf8'));
 assert.equal(report.documents.length,9);assert.equal(report.experimentCount,150);assert.equal(report.educatorApprovedMappings,0);assert.ok(report.candidates.length>0);assert.equal(report.unmatchedPages.length,0);assert.match(report.method,/can miss or overinclude/);
 for(const c of report.candidates){assert.equal('text' in c,false);assert.ok(c.experimentIds.every(id=>experiments.some(e=>e.id===id)));}
});

test('fractionation enriches only when relative volatility differs from one',()=>{near(number('distillation',{fraction:30,volatility:1,stages:6},'Model enriched vapour fraction'),30);assert.ok(number('distillation',{fraction:30,volatility:2,stages:2},'Model enriched vapour fraction')>30);assert.match(number('gasPreparation',{gas:'Ammonia',reaction:'Ammonium salt + alkali',collection:'Over water'},'Collection selection'),/Reconsider/);});

test('the ammonium station distinguishes the virtual warm-alkali confirmation',()=>{assert.match(number('cations',{ion:'Ammonium',reagent:'NaOH',temperature:'Warmed model'},'Observation'),/Ammonia detected/);assert.match(number('cations',{ion:'Ammonium',reagent:'Ammonia'},'Observation'),/No identifying precipitate/);});
