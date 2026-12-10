import {useRef,useState} from 'react';
import {accounts,activities,assessEntry,distanceKm,linearValue,marketScenario,stallProjection,transactions,trialBalance} from '../../../packages/learning/subject-activities.mjs';
import type {Entry} from '../../../packages/learning/subject-activities.mjs';
import './subjects.css';

export function ActivityDirectory({onOpen}:{onOpen:(id:string)=>void}){
 return <section className="subject-directory" aria-label="Subject labs and studios">
  <h2>Subject labs and studios</h2>
  <p>Each activity opens inside a subject lesson with notes, worked examples and scored practice.</p>
  <div className="subject-grid">{activities.map(activity=><article className="panel subject-card" key={activity.id}>
   <span className="tag">SHS introduction</span><h3>{activity.title}</h3><p>{activity.focus}</p>
   <button className="secondary" onClick={()=>onOpen(activity.lessonId)}>Open {activity.title}</button>
  </article>)}</div>
 </section>;
}

export function SubjectActivity({id}:{id:string}){
 const activity=activities.find(item=>item.id===id);
 if(!activity)return null;
 const exercises:Record<string,()=>React.JSX.Element>={
  'business-planning':Business,'double-entry':Accounting,'history-evidence':History,
  'map-distance':Geography,'french-dialogue':French,'crs-reflection':Religion,
  'function-plot':Mathematics,'market-equilibrium':Economics
 };
 const Exercise=exercises[id];
 return <section className="panel subject-activity" aria-label={activity.title}>
  <h2>{activity.title}</h2><p>{activity.focus}</p><Exercise/>
 </section>;
}

function Slider({label,min,max,value,onChange,step=1}:{label:string;min:number;max:number;value:number;onChange:(n:number)=>void;step?:number}){
 return <label className="subject-slider"><span>{label} <strong>{value}</strong></span>
  <input type="range" min={min} max={max} value={value} step={step} onChange={event=>onChange(event.target.valueAsNumber)}/>
 </label>;
}

const cedis=(value:number)=>'GH₵'+value.toFixed(2);

function Business(){
 const [plan,setPlan]=useState({price:6,unitCost:3.5,capacity:30,demand:30,rent:50,wages:0,marketing:0});
 const [name,setName]=useState('Tamale juice stall');
 const options=[
  ['price','Price per bottle (GH₵)',3,12,.5],['capacity','Bottles prepared',0,60,1],
  ['demand','Bottles customers want at this price',0,60,1],
  ['wages','Staff wages for the week (GH₵)',0,60,5],['marketing','Promotion budget (GH₵)',0,30,5]
 ] as const;
 const {sold,revenue,cost,profit,breakEven}=stallProjection(plan);
 return <>
  <label>Simulated business name<input value={name} maxLength={70} onChange={e=>setName(e.target.value)}/></label>
  <p>This hypothetical stall pays GH₵50 rent and GH₵3.50 per bottle prepared. Changing price or promotion leaves the demand estimate for you to adjust.</p>
  <div className="subject-controls">{options.map(([field,label,min,max,step])=><Slider key={field} label={label} min={min} max={max} value={plan[field]} onChange={n=>setPlan({...plan,[field]:n})} step={step}/>)}</div>
  <p className="subject-result" aria-live="polite"><strong>{name.trim()||'Your stall'}</strong><br/>{sold} sold · {cedis(revenue)} revenue · {cedis(cost)} cost · {cedis(profit)} profit</p>
  <p>{breakEven===null?'This price cannot cover fixed costs even when every bottle sells.':('If every prepared bottle sells, break-even is '+breakEven+' bottles.')}</p>
  <details><summary>Respond to a business challenge</summary><p>Rain cuts expected demand by 10 bottles. Adjust the demand forecast and compare two production plans. Leftover bottles have no resale value in this model. Explain how you would check demand and communicate honestly with customers before preparing stock.</p></details>
 </>;
}

function Accounting(){
 const [entries,setEntries]=useState<Entry[]>([]);
 const [debit,setDebit]=useState(''),[credit,setCredit]=useState(''),[amount,setAmount]=useState('');
 const [feedback,setFeedback]=useState('');
 const transaction=transactions[entries.length];
 const balance=trialBalance(entries);
 const totals=balance.reduce((sum,row)=>({debit:sum.debit+row.debit,credit:sum.credit+row.credit}),{debit:0,credit:0});
 return <>
  <p>Post one entry at a time. Use account names and enter the same amount on both sides.</p>
  {transaction?<form onSubmit={e=>{
   e.preventDefault();
   const entry={debit,credit,pesewas:Math.round(Number(amount)*100)};
   const result=assessEntry(transaction,entry);
   setFeedback(result.correct?'Entry posted. '+result.feedback:result.feedback);
   if(result.correct){setEntries([...entries,entry]);setDebit('');setCredit('');setAmount('')}
  }}>
   <p><strong>Transaction {entries.length+1} of {transactions.length}.</strong> {transaction.event}</p>
   <div className="subject-controls">
    <label>Debit account<select required value={debit} onChange={e=>setDebit(e.target.value)}><option value="">Choose account</option>{accounts.map(account=><option key={account}>{account}</option>)}</select></label>
    <label>Credit account<select required value={credit} onChange={e=>setCredit(e.target.value)}><option value="">Choose account</option>{accounts.map(account=><option key={account}>{account}</option>)}</select></label>
    <label>Amount (GH₵)<input required type="number" min=".01" max="10000" step=".01" value={amount} onChange={e=>setAmount(e.target.value)}/></label>
   </div>
   <button className="primary subject-action">Check entry</button>
  </form>:<p><strong>Journal complete.</strong> Compare the balances with each posted transaction. Explain why equal totals cannot detect a transaction that was never posted.</p>}
  <p role="status">{feedback}</p>
  {entries.length>0&&<>
   <details><summary>View posted journal</summary><ol>{entries.map((entry,index)=><li key={index}>Debit {entry.debit}, credit {entry.credit}, {cedis(entry.pesewas/100)}</li>)}</ol></details>
   <table className="subject-table"><caption>Trial balance</caption><thead><tr><th scope="col">Account</th><th scope="col">Debit</th><th scope="col">Credit</th></tr></thead>
    <tbody>{balance.map(row=><tr key={row.account}><th scope="row">{row.account}</th><td>{cedis(row.debit/100)}</td><td>{cedis(row.credit/100)}</td></tr>)}</tbody>
    <tfoot><tr><th scope="row">Total</th><td>{cedis(totals.debit/100)}</td><td>{cedis(totals.credit/100)}</td></tr></tfoot></table>
  </>}
  {!transaction&&<Statements balance={balance}/>}
  <button className="secondary subject-action" onClick={()=>{setEntries([]);setDebit('');setCredit('');setAmount('');setFeedback('')}}>Reset journal</button>
 </>;
}

const events=[
 {title:'Ghana becomes a republic',year:1960,evidence:'A constitution records changes to the head of state and government.'},
 {title:'Disturbances in the Gold Coast',year:1948,evidence:'A contemporary inquiry records testimony about the disturbances. Its evidence reflects what the inquiry gathered.'},
 {title:'Ghana becomes independent',year:1957,evidence:'An independence act records the legal transition. Accounts of celebrations show how particular communities marked it.'}
];

function Statements({balance}:{balance:ReturnType<typeof trialBalance>}){
 const [values,setValues]=useState({profit:'',assets:'',equity:''});
 const [feedback,setFeedback]=useState('');
 const row=(name:string)=>balance.find(item=>item.account===name)!;
 const profit=row('Sales').credit-row('Rent expense').debit;
 const assets=row('Cash').debit+row('Equipment').debit;
 const equity=row('Capital').credit+profit;
 const fields=[
  {key:'profit',label:'Income statement profit (GH₵)',amount:profit,hint:'Subtract the rent expense from sales.'},
  {key:'assets',label:'Statement of financial position total assets (GH₵)',amount:assets,hint:'Add Cash and Equipment from the trial balance.'},
  {key:'equity',label:'Statement of financial position closing equity (GH₵)',amount:equity,hint:'Add this period’s profit to Capital. There are no liabilities or drawings in this exercise.'}
 ] as const;
 return <details>
  <summary>Build the financial statements</summary>
  <p>Use the trial balance to calculate the business’s profit, total assets and closing equity. This short exercise omits depreciation, tax and other adjustments.</p>
  <form onSubmit={e=>{
   e.preventDefault();
   const mistakes=fields.filter(field=>Math.round(Number(values[field.key])*100)!==field.amount);
   setFeedback(mistakes.length?mistakes.map(field=>field.hint).join(' '):'All three figures agree with the posted ledgers. Assets equal equity in this example.');
  }}>
   <div className="subject-controls">{fields.map(field=><label key={field.key}>{field.label}<input type="number" step=".01" required value={values[field.key]} onChange={e=>{setValues({...values,[field.key]:e.target.value});setFeedback('')}}/></label>)}</div>
   <button className="primary">Check statements</button>
  </form>
  <p role="status">{feedback}</p>
 </details>;
}

function History(){
 const [ordered,setOrdered]=useState<number[]>([]),[inspect,setInspect]=useState<number|null>(null);
 const right=[1,2,0].every((item,index)=>ordered[index]===item);
 return <>
  <p>Choose the three events from earliest to latest. Open an evidence note to compare what each kind of source can establish.</p>
  <div className="subject-controls">{events.map((event,i)=><button key={event.title} className="secondary" disabled={ordered.includes(i)} onClick={()=>{setOrdered([...ordered,i]);setInspect(i)}}>{event.title}</button>)}</div>
  {ordered.length>0&&<ol>{ordered.map(i=><li key={i}><button className="text-link" aria-pressed={inspect===i} onClick={()=>setInspect(i)}>{events[i].title}</button></li>)}</ol>}
  {inspect!==null&&<p className="subject-result">{events[inspect].evidence}</p>}
  {ordered.length===3&&<div role="status"><p>{right?'Correct sequence.':'Compare your order with these dates.'}</p>
   <ol>{[...events].sort((a,b)=>a.year-b.year).map(event=><li key={event.title}>{event.year} · {event.title}</li>)}</ol></div>}
  <button className="secondary subject-action" onClick={()=>{setOrdered([]);setInspect(null)}}>Reset timeline</button><p><a href="https://nccegh.org/publications/view/142-Research%2BOn%2BAn%2BAssessment%2BOf%2BThe%2BPerformance%2BOf%2BThe%2BFourth%2BRepublic%2B-%2BAugust%2B2009.pdf#page=21" target="_blank" rel="noreferrer">Read the NCCE history reference</a></p>
 </>;
}

function Geography(){
 const [mapCm,setMapCm]=useState(4),[scale,setScale]=useState(50000),[direction,setDirection]=useState('East');
 const directions=['North','East','South','West'];
 return <>
  <p>On this simplified grid, a clinic lies east of a market. Change their measured map distance or the scale. The grid uses hypothetical locations.</p>
  <div className="subject-controls"><Slider label="Map length (cm)" min={1} max={8} value={mapCm} onChange={setMapCm}/>
   <label>Map scale<select value={scale} onChange={e=>setScale(Number(e.target.value))}>{[25000,50000,100000].map(n=><option key={n} value={n}>1:{n.toLocaleString('en-GH')}</option>)}</select></label></div>
  <figure className="subject-map"><div className="map-glyph" aria-hidden="true"><span className="map-north">↑ N</span><span>A</span><div style={{width:mapCm*10+'%'}}/><span>B</span></div><figcaption>A · Market. B · Clinic.</figcaption></figure>
  <p className="subject-result" aria-live="polite">{mapCm} cm × {scale.toLocaleString('en-GH')} ÷ 100,000 = {distanceKm(mapCm,scale)} km straight-line distance.</p>
  <label>Which direction is the market from the clinic?<select value={direction} onChange={e=>setDirection(e.target.value)}>{directions.map(value=><option key={value}>{value}</option>)}</select></label>
  <p role="status">{direction==='West'?'Correct. From the clinic, left on this north-up map is west.':'Start at the clinic and look toward the market. The direction is the reverse of east.'}</p>
 </>;
}

const dialogue=[
 {prompt:'Greet a new teacher politely.',answers:['Salut !','Bonjour, Madame.','Au revoir, Madame.'],correct:1,translation:'Good morning or hello, Madam.'},
 {prompt:'Say your name is Esi.',answers:['Voici Esi.','J’habite à Esi.','Je m’appelle Esi.'],correct:2,translation:'My name is Esi.'},
 {prompt:'Say you live in Accra.',answers:['J’habite à Accra.','Je suis Accra.','Je m’appelle Accra.'],correct:0,translation:'I live in Accra.'}
];
function French(){
 const [step,setStep]=useState(0),[choice,setChoice]=useState<number|null>(null),[audioError,setAudioError]=useState('');
 const current=dialogue[step];
 const utterance=useRef<SpeechSynthesisUtterance|null>(null);
 const speak=()=>{
  setAudioError('');
  if(!('speechSynthesis' in window))return setAudioError('French audio is unavailable on this device. The text and translation are provided.');
  const frenchVoice=window.speechSynthesis.getVoices().find(voice=>voice.localService&&/^fr\b/i.test(voice.lang));
  if(!frenchVoice)return setAudioError('This device has no local French voice available. Read the French text and translation below.');
  window.speechSynthesis.cancel();
  const message=new SpeechSynthesisUtterance(current.answers[current.correct]);utterance.current=message;
  message.lang=frenchVoice.lang;message.voice=frenchVoice;
  message.onerror=event=>{if(!['canceled','interrupted'].includes(event.error))setAudioError('French audio could not play. Read the text and translation below.')};
  window.speechSynthesis.speak(message);
 };
 return <>
  <fieldset className="subject-choices"><legend>{current.prompt}</legend>{current.answers.map((answer,index)=>
   <label key={answer}><input type="radio" name={'dialogue-'+step} checked={choice===index} onChange={()=>setChoice(index)}/><span lang="fr">{answer}</span></label>)}</fieldset>
  {choice!==null&&<p role="status">{choice===current.correct?'That fits the situation.':'Think about the meaning and level of formality, then try again.'}</p>}
  <details><summary>Read or listen to the model phrase</summary><p lang="fr">{current.answers[current.correct]}</p><p>{current.translation}</p>
   <button className="secondary" onClick={speak}>Play French phrase</button><p role="status">{audioError}</p>
  </details>
  <button className="primary subject-action" disabled={choice!==current.correct} onClick={()=>{setStep((step+1)%dialogue.length);setChoice(null);setAudioError('')}}>{step===dialogue.length-1?'Start again':'Next phrase'}</button>
 </>;
}

function Religion(){
 const [choice,setChoice]=useState('');
 return <>
  <p><a href="https://bible.usccb.org/bible/luke/19" target="_blank" rel="noreferrer">Open Luke 19</a></p><details><summary>Luke 19:1–4 · Setting and motive</summary><p>In the narrative, Zacchaeus tries to get a view of Jesus as he passes through Jericho. How does the setting explain Zacchaeus’s actions?</p></details>
  <details><summary>Luke 19:5–10 · Response and restitution</summary><p>The narrative links an encounter with a commitment to generosity and repayment. Identify which action directly addresses a previous wrong.</p></details>
  <label>A customer was overcharged. Which action makes restitution?
   <select value={choice} onChange={e=>setChoice(e.target.value)}><option value="">Choose a response</option><option>Return the overpayment</option><option>Give an unrelated person a gift</option><option>Ignore the record</option></select>
  </label>
  {choice&&<p className="subject-result" role="status">{choice==='Return the overpayment'?'This repairs the customer’s specific loss. Explain who was harmed and how the account can be corrected.':'Restitution addresses the affected person’s loss. Which response returns what was taken?'}</p>}
 </>;
}

function Mathematics(){
 const [slope,setSlope]=useState(2),[intercept,setIntercept]=useState(1),[x,setX]=useState(2);
 const points=[-5,-2,0,2,5];
 const plotX=(value:number)=>130+value*20,plotY=(value:number)=>85-value*4;
 return <>
  <div className="subject-controls">
   <Slider label="Gradient m" min={-3} max={3} value={slope} onChange={setSlope}/>
   <Slider label="Intercept c" min={-4} max={4} value={intercept} onChange={setIntercept}/>
   <Slider label="Input x" min={-5} max={5} value={x} onChange={setX}/>
  </div>
  <svg className="subject-plot" viewBox="0 0 260 170" role="img" aria-label={'Graph of y = '+slope+' times x plus '+intercept}>
   <path d="M20 85H240M130 5V165" stroke="currentColor" opacity=".4"/><text x="242" y="90" fill="currentColor">x</text><text x="135" y="14" fill="currentColor">y</text>
   <line x1={plotX(-5)} y1={plotY(linearValue(slope,intercept,-5))} x2={plotX(5)} y2={plotY(linearValue(slope,intercept,5))} stroke="currentColor" strokeWidth={3}/>
   <circle cx={plotX(x)} cy={plotY(linearValue(slope,intercept,x))} r={5} fill="currentColor"/>
  </svg>
  <p className="subject-result" aria-live="polite">f({x}) = {slope} × ({x}) + ({intercept}) = {linearValue(slope,intercept,x)}.</p>
  <table className="subject-table"><caption>Graph points</caption><thead><tr><th scope="col">Input x</th><th scope="col">Output f(x)</th></tr></thead><tbody>{points.map(p=><tr key={p}><th scope="row">{p}</th><td>{linearValue(slope,intercept,p)}</td></tr>)}</tbody></table>
 </>;
}

function Economics(){
 const [demand,setDemand]=useState(60),[supply,setSupply]=useState(12),[posted,setPosted]=useState(10);
 const model=marketScenario(demand,supply,posted);
 return <>
  <p>Hypothetical quantities. Demand uses Qd = {demand} − 2P and supply uses Qs = {supply} + 2P. Quantities below zero are shown as zero. Price is in Ghana cedis.</p>
  <div className="subject-controls">
   <Slider label="Demand intercept" min={10} max={100} value={demand} onChange={setDemand}/>
   <Slider label="Supply intercept" min={0} max={40} value={supply} onChange={setSupply}/>
   <Slider label="Posted price (GH₵)" min={0} max={30} value={posted} onChange={setPosted}/>
  </div>
  <div className="market-bars" aria-hidden="true"><span>Demand</span><meter min={0} max={100} value={model.demand}/><span>Supply</span><meter min={0} max={100} value={model.supply}/></div>
  <p className="subject-result" aria-live="polite">
   {model.price===null?'The two schedules have no equilibrium at a nonnegative price.':('Equilibrium: '+cedis(model.price)+' and '+model.quantity+' units.')}<br/>
   At {cedis(posted)}, buyers demand {model.demand} and sellers supply {model.supply}. {model.excess===0?'The quantities match.':(Math.abs(model.excess)+' units of excess '+(model.excess>0?'demand.':'supply.'))}
  </p>
  <details><summary>Show the calculation</summary><p>Set the two equations equal and move the P terms to one side. Solving gives P = ({demand} − {supply}) ÷ 4. Check whether the price is in the model’s allowed range before substituting it into either equation.</p></details>
 </>;
}
