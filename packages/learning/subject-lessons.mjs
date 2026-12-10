// Original learning resources. School-year placement and official indicator mapping require educator review.
const lesson=(id,subject,title,objective,notes,samples,questions,task,options={})=>({
 id,title,subject,level:options.level||'SHS 1',stage:options.stage||'SHS',
 minutes:25,type:'study',color:options.color||'green',description:objective,objective,
 explanation:notes[0][1],example:samples[0][1],
 sections:notes.map(([heading,text])=>({heading,text})),
 workedExamples:samples.map(([title,problem,steps,answer])=>({title,problem,steps,answer})),
 questions:questions.map(([prompt,options,correct,explanation],index)=>({id:'q'+(index+1),prompt,options,answer:options[correct],explanation})),
 paperTask:task[0],paperHint:task[1],paperAnswer:task[2],
 glossary:options.glossary||{},subjectActivity:options.activity||undefined,
 sourceId:null,indicator:null,reviewStatus:'awaiting-educator-review'
});

export const subjectLessons=[
 lesson('shs-business-cost-price','Business Management','Plan a market stall',
 'Use unit contribution, fixed costs and a sales forecast to make a responsible pricing decision.',
 [
  ['Start with the customer','Describe who buys, what they need, how the seller reaches them and why they would choose this offer. A business plan also explains resources, costs, responsibilities and risks.'],
  ['Separate costs before setting a price','Variable costs rise with production, such as packaging bought for each item. Fixed costs stay constant within the modelled period, such as a weekly stall fee. Contribution per unit equals price minus variable cost per unit. Profit equals total contribution minus fixed costs.'],
  ['Test a weaker week','A forecast should show what changes when demand falls. Calculate the number of units needed to break even and round up. Check product quality, honest advertising and staff workload before choosing a price.']
 ],[
  ['Price a tamarind drink','A fictional stall in Tamale charges GH₵6 per bottle. Each bottle costs GH₵3.50 and stall rent is GH₵50. What happens if it sells 30 bottles?',
   ['Find sales revenue, 30 × GH₵6 = GH₵180.','Add GH₵105 of variable cost to GH₵50 rent.','Subtract GH₵155 total cost from sales.'],'The model shows GH₵25 profit. Break-even sales are 20 bottles.'],
  ['Compare a slower week','What happens at 18 bottles with the same price and costs?',
   ['Find contribution per bottle, GH₵2.50.','Multiply by 18 to obtain GH₵45 contribution.','Compare GH₵45 with the GH₵50 fee.'],'The business loses GH₵5. A lower price needs a credible increase in sales to help.']
 ],[
  ['Which is the fixed weekly cost in the model?',['Weekly stall rent','Each new bottle','Each new label'],0,'The stall fee is due even when sales are zero.'],
  ['What is contribution per unit at GH₵6 price and GH₵3.50 variable cost?',['GH₵3.50','GH₵2.50','GH₵9.50'],1,'Subtract unit variable cost from the selling price.'],
  ['Which action tests the risk in the forecast?',['Assume all stock sells','Remove the cost of packaging','Recalculate with fewer sales'],2,'Lower sales test whether contribution can still cover costs.']
 ],['Plan a stall selling 25 items at GH₵8 each, with GH₵5 variable cost per item and GH₵60 fixed cost. Include one honest marketing decision.','Find contribution first.','Contribution is GH₵75 and profit GH₵15. Break-even is 20 items. A clear price label and accurate ingredients list are suitable.'],
 {activity:'business-planning',glossary:{Contribution:'The amount from a sale left to cover fixed costs and profit.',Forecast:'An estimate based on stated assumptions.'}}),

 lesson('shs-accounting-double-entry','Accounting','Follow the money with double entry',
 'Apply the accounting equation, post basic transactions and explain what a trial balance checks.',
 [
  ['Follow the accounting equation','Assets are resources controlled by the business. Liabilities are obligations to others. Equity is the residual interest. A capital contribution increases both assets and equity, while a loan increases both assets and liabilities.'],
  ['Identify the two accounts','An increase in assets or expenses is recorded as a debit. An increase in liabilities, equity or revenue is a credit. Decreases reverse those directions. Start by identifying the accounts before looking at dates or amounts.'],
  ['Compare balances','A journal presents entries as transactions. A ledger groups entries by account. A trial balance lists the net debit and credit balances. Equal totals help detect one-sided entries, but may still hide omissions or entries posted to the wrong account.']
 ],[
  ['Record the opening capital','Ama contributes GH₵500 cash to a fictional shop.',['Cash is an asset and increases.','Owner capital is equity and increases.','Post equal amounts to the two accounts.'],'Debit Cash GH₵500 and credit Capital GH₵500.'],
  ['Record an expense','The shop pays GH₵40 for stall rent.',['Rent expense increases.','Cash decreases.','Post both sides and recompute the net balances.'],'Debit Rent expense GH₵40 and credit Cash GH₵40. Cash GH₵460 and rent expense GH₵40 are debit balances against the GH₵500 capital credit.']
 ],[
  ['Which account receives a debit when the owner contributes cash?',['Capital','Cash','Sales'],1,'Cash increases and an increase in assets is a debit.'],
  ['A shop buys equipment with cash. What happens to total assets immediately?',['Increase','Decrease','Stay the same'],2,'Equipment rises by the amount cash falls.'],
  ['Which could a balanced trial balance miss?',['An entirely omitted transaction','An unmatched debit','An unmatched credit'],0,'The omitted debit and credit cancel neither side because neither was recorded.']
 ],['A shop starts with GH₵900 cash from its owner and buys GH₵250 equipment for cash. Journal the entries and show the trial balance.','Both Cash and Equipment are assets.','Debit Cash GH₵900 and credit Capital GH₵900. Debit Equipment GH₵250 and credit Cash GH₵250. Net debits of GH₵650 Cash and GH₵250 Equipment equal the Capital credit.'],
 {activity:'double-entry',glossary:{Asset:'A resource controlled by the business.',Ledger:'A record that groups transactions by account.'}}),

 lesson('shs-history-source-evidence','History','Build a historical claim from evidence',
 'Compare firsthand and later accounts, order events and support a historical claim with evidence.',
 [
  ['Ask who made the source and why','A primary source comes from or directly records the period being studied. A later historian can combine several primary sources. A primary source may still be incomplete or biased. Ask whose views the source preserves and whose it leaves out.'],
  ['Separate evidence from interpretation','A date and a recorded statement can support a claim about what happened. Explaining why it happened requires a reasoned interpretation. Compare sources that were produced independently and acknowledge when they disagree.'],
  ['Use dates carefully','The 1948 disturbances in the Gold Coast preceded Ghana’s independence in 1957 and the republic in 1960. A timeline establishes order. To establish influence, seek records explaining how earlier events shaped later decisions.']
 ],[
  ['Classify a recording','Compare a recording of an independence ceremony with a historian’s article published decades later.',['Identify when each source was created.','Ask what each source can show directly.','Look for additional evidence to check the article’s interpretation.'],'A contemporary recording gives direct evidence of part of the ceremony. The later article can help explain the wider context.'],
  ['Check a causal claim','A classmate argues that independence alone caused Ghana to become a republic.',['Place independence in 1957 before the republic in 1960.','Look for evidence about constitutional change between those dates.','Qualify the claim if the available data only establishes sequence.'],'The dates establish order. A causal explanation needs evidence about the constitutional decisions leading to the republic.']
 ],[
  ['Which is a primary source for a speech?',['A contemporary recording of the speech','A new textbook summary','An unsourced timeline'],0,'The recording comes from the event being studied.'],
  ['What does a timeline establish directly?',['Every cause','Which event happened first','Which interpretation is correct'],1,'Dates let us establish sequence.'],
  ['What should you do with disagreeing sources?',['Choose the longer one','Ignore the conflict','Compare authors, purpose and other evidence'],2,'Source comparison helps explain why accounts differ.']
 ],['Write a claim about one event in the timeline. Name two sources that could support or challenge it and explain their limitations.','Use two sources with different perspectives.','A claim about constitutional change can pair the legal text with a contemporary report. The law shows formal provisions, while a report can document reactions from the people it interviewed.'],
 {activity:'history-evidence',glossary:{Corroboration:'Comparing independent evidence for agreement.',Interpretation:'A reasoned explanation of what evidence means.'}}),

 lesson('shs-geography-map-scale','Geography','Locate places and read map scale',
 'Use coordinates, compass directions and scale to describe places and calculate straight-line distance.',
 [
  ['Read latitude and longitude','Latitude measures degrees north or south of the equator. Longitude measures degrees east or west of the prime meridian. The longitude of Tema, Ghana, is close to zero degrees because the prime meridian passes through the area.'],
  ['Use a scale consistently','A ratio of 1:50,000 means 1 cm on the map represents 50,000 cm on the ground. Convert from centimetres to metres by dividing by 100, and to kilometres by dividing by 100,000.'],
  ['Distinguish distance from a route','Straight-line distance is the shortest connection in a flat teaching map. A path around a river or hill can be longer. A contour joins points of equal elevation. Closely spaced contours indicate a steeper slope at the same contour interval.']
 ],[
  ['Measure a map line','Two settlements are 6 cm apart on a 1:50,000 map.',['Multiply 6 by 50,000.','The result is 300,000 centimetres.','Divide by 100,000 to express the result in kilometres.'],'The straight-line ground distance is 3 km.'],
  ['Compare routes','A road follows four 1 km grid edges. The endpoints differ by 2 km east and 2 km north.',['Add the four road segments to obtain 4 km.','Use the Pythagorean theorem for the direct distance.','Compare the two measurements.'],'The road is 4 km, while the straight-line grid distance is about 2.83 km.']
 ],[
  ['Latitude is measured from which line?',['Prime meridian','Equator','International Date Line'],1,'Latitude uses the equator as zero degrees.'],
  ['What does 1 cm represent on a 1:100,000 map?',['100 m','10 km','1 km'],2,'There are 100,000 centimetres in a kilometre.'],
  ['What do close contours indicate at a fixed interval?',['A steeper slope','A wider map','Lower rainfall'],0,'The same height change takes place in less horizontal distance.']
 ],['Calculate the distance for 4.5 cm on a 1:50,000 map, then explain why a walking route may be longer.','Keep the ratio in centimetres before converting.','4.5 × 50,000 cm = 225,000 cm = 2.25 km. Roads may bend to cross a river at a bridge or avoid a steep slope.'],
 {activity:'map-distance',glossary:{Latitude:'Angular distance north or south of the equator.',Contour:'A line joining locations of equal elevation.'}}),

 lesson('shs-french-introductions','French','Greet, introduce and ask politely',
 'Choose a suitable greeting and build a short exchange in French.',
 [
  ['Match the greeting to the situation','Use bonjour when greeting a teacher or a person you do not know during the day. Salut works among friends. Au revoir is a common goodbye. Bonsoir is an evening greeting.'],
  ['Introduce yourself and another person','Je m’appelle Esi means “My name is Esi.” Je suis élève means “I am a student.” Voici Kofi means “Here is Kofi.” Use vous for polite singular address or plural address.'],
  ['Keep a conversation moving','Comment vous appelez-vous ? means “What is your name?” in polite singular address. Où habitez-vous ? means “Where do you live?” You can answer J’habite à Accra.']
 ],[
  ['Meet a new teacher','Greet Mme Diop, introduce yourself as Esi and say you live in Accra.',['Use bonjour and an appropriate form of address.','Use je m’appelle with the name.','Use à before the city name.'],'Bonjour, Madame Diop. Je m’appelle Esi. J’habite à Accra.'],
  ['Introduce a friend','You are with Kofi and want to introduce him to a visitor.',['Greet the visitor.','Use voici and the person’s name.','Say which role fits the situation.'],'Bonjour. Voici Kofi. Il est élève.']
 ],[
  ['How do you politely ask a new teacher their name?',['Salut, ça va ?','Comment vous appelez-vous ?','Au revoir, Monsieur.'],1,'Vous and the question form fit formal address.'],
  ['Which means “I live in Accra”?',['J’habite à Accra.','Je m’appelle Accra.','Voici Accra.'],0,'J’habite gives your place of residence.'],
  ['Which phrase introduces another person?',['Bonne nuit.','Je suis élève.','Voici Kofi.'],2,'Voici is used to point out or introduce someone or something.']
 ],['Write a four-line exchange between a new student and a teacher. Include a greeting, a name question and a goodbye.','Use vous and bonjour.','Bonjour, Madame. / Bonjour. Comment vous appelez-vous ? / Je m’appelle Esi. / Au revoir, Esi.'],
 {activity:'french-dialogue',glossary:{Bonjour:'A polite daytime greeting.',Vous:'Plural “you” or polite singular “you”.'}}),

 lesson('shs-crs-zacchaeus-ethics','Christian Religious Studies','Read the Zacchaeus narrative and discuss restitution',
 'Summarise Luke 19:1–10 in your own words and distinguish restitution, generosity and historical evidence.',
 [
  ['Read for situation and response','In the Gospel narrative, Zacchaeus is a chief tax collector in Jericho who wants to see Jesus. After an encounter with Jesus, he speaks about giving to people in need and making repayment if he has cheated anyone. Read Luke 19:1–10 in a translation supplied by your school.'],
  ['Distinguish restitution and generosity','Restitution aims to repair a wrong or return what someone lost. Generosity gives support freely. A response may include both, but donating to another person does not resolve the original harm by itself.'],
  ['Identify the kind of claim','A comprehension answer can state what the passage portrays. A Christian interpretation may connect it with repentance or a changed life. Independent historical claims require other evidence. Students can explain the text respectfully whatever their beliefs.']
 ],[
  ['Connect an action to an idea','Which part of the narrative illustrates restitution?',['Find the action relating to previous harm.','Identify the people affected.','Explain how this differs from support given to people in need.'],'The commitment to repay anyone cheated addresses a specific harm. Giving to people in need is generosity.'],
  ['Apply the idea to a school case','A student finds they were overpaid for items at a school fair.',['Verify the amount and who was affected.','Return the excess to the person and correct the record.','Explain how the action protects trust.'],'Returning the overpayment to the affected person makes restitution and corrects the record.']
 ],[
  ['Which action best illustrates restitution?',['Returning an unjust charge','Giving a new gift to an unrelated person','Changing the subject'],0,'Restitution addresses harm to the affected person.'],
  ['How should you introduce a narrative claim?',['Independent records prove every detail','The passage describes…','Every reader must agree that…'],1,'That framing identifies the scriptural source.'],
  ['What makes a strong reflective answer?',['A belief test','A slogan alone','An explanation linked to the text and case'],2,'Use evidence from the narrative and explain your reasoning.']
 ],['A learner charged a friend twice for the same item. Write a response that repairs the harm and explain one connection to the narrative.','Identify the amount owed, the person affected and the change needed.','Return the extra payment, correct the record and explain how the action addresses the person’s loss. Relate this to the idea of repayment in Luke 19.'],
 {activity:'crs-reflection',glossary:{Restitution:'Action to return what was lost or repair a specific wrong.',Narrative:'An account of events told as a story.'}}),

 lesson('shs-additional-maths-functions','Additional Mathematics','Explore functions and their graphs',
 'Identify a function, evaluate its outputs and explain how graph coefficients affect a straight line.',
 [
  ['Check that each allowed input has one output','A function assigns exactly one output to every member of its domain. Different inputs may have the same output. A vertical line crossing a graph in two places shows that a plotted relation is not a function of x.'],
  ['Evaluate a linear rule','For f(x) = mx + c, substitute a number for x. The gradient m gives the change in output for each unit increase in x. The y-intercept c is the output when x = 0.'],
  ['Distinguish domain and range','The domain is the set of allowed inputs. The range is the set of outputs produced by those inputs. A physical example may restrict the domain even when the algebraic rule accepts any real input.']
 ],[
  ['Evaluate a negative input','For f(x) = 2x − 3, find f(−2).',['Replace x with −2.','Calculate 2 × (−2) = −4.','Subtract 3 from −4.'],'f(−2) = −7.'],
  ['Find a finite range','For f(x) = −x + 4 with domain {0, 1, 3}, find the range.',['f(0) = 4.','f(1) = 3.','f(3) = 1.'],'The range is {1, 3, 4}.']
 ],[
  ['Does a relation with (2, 1) and (2, 4) define a function of x?',['Yes','No','Only if both outputs are positive'],1,'One input has two different outputs.'],
  ['What is f(−1) for f(x) = 3x + 2?',['5','1','−1'],2,'3(−1) + 2 = −1.'],
  ['What is the gradient of y = 4 − 2x?',['−2','4','2'],0,'Reordering gives y = −2x + 4.']
 ],['For g(x) = 5 − 2x with domain {−1, 0, 2}, find its range and describe its slope.','Substitute each input in turn.','The outputs are 7, 5 and 1. The gradient is −2, so output falls by 2 for each unit increase in input.'],
 {activity:'function-plot',glossary:{Domain:'Set of allowed inputs.',Range:'Set of outputs the function actually produces.'}}),

 lesson('shs-economics-market-equilibrium','Economics','Find where supply meets demand',
 'Calculate market equilibrium and explain changes in excess demand or supply using an explicit teaching model.',
 [
  ['Read the two quantities at one price','Quantity demanded is what buyers are willing and able to purchase at that price. Quantity supplied is what sellers are willing and able to offer. A change in the price of the good moves us along each curve. Other influences may shift a curve.'],
  ['Find a price with equal quantities','In a linear teaching model, set quantity demanded equal to quantity supplied. Substitute the result into both equations. Reject a mathematically calculated price if it lies outside the meaningful domain of the model.'],
  ['Interpret shortages and surpluses','When quantity demanded exceeds supply at a price, there is excess demand. When supply exceeds demand, there is excess supply. Consumer income, input costs and many other factors may change the model. The figures in this activity are hypothetical.']
 ],[
  ['Find equilibrium price','A hypothetical market uses Qd = 60 − 2P and Qs = 12 + 2P.',['Set 60 − 2P = 12 + 2P.','Rearrange to 48 = 4P, then divide by 4.','Substitute P = 12 into both expressions, yielding 36.'],'Equilibrium is GH₵12 and 36 units in the model.'],
  ['Check a price below equilibrium','At a price of GH₵10 in the same model, find the imbalance.',['Calculate Qd = 40.','Calculate Qs = 32.','Compare the quantities.'],'There is excess demand of 8 units at GH₵10.']
 ],[
  ['At an equilibrium price, which condition holds?',['Qd = Qs','Qd > Qs','Qs > Qd'],0,'Equilibrium balances quantities offered and demanded.'],
  ['If Qd is 30 and Qs is 42, what occurs?',['Excess demand of 12','Equilibrium','Excess supply of 12'],2,'Supply exceeds demand by 12 units.'],
  ['Which could shift the supply curve?',['A change in the product price alone','A change in input costs','A points label on the chart'],1,'Input costs change how much suppliers will offer at each price.']
 ],['For Qd = 70 − 2P and Qs = 10 + 2P, find equilibrium. Explain what happens at GH₵10.','Set the two quantities equal first.','Equilibrium is GH₵15 and 40 units. At GH₵10, quantity demanded is 50 and quantity supplied is 30, leaving excess demand of 20 units.'],
 {activity:'market-equilibrium',glossary:{Equilibrium:'A price and quantity where quantity demanded equals quantity supplied.','Excess supply':'Quantity supplied exceeds quantity demanded at the given price.'}}),
 lesson('basic-6-history-independence','History of Ghana','Put Ghana’s independence story in order',
 'Place three events in time and explain what different sources can tell us about them.',
 [
  ['Read a timeline from left to right','The Gold Coast disturbances occurred in 1948. Ghana became independent in 1957. It became a republic in 1960. Write the earliest date first.'],
  ['Look for evidence','A dated photograph can tell you what was in view at one place. An official document can tell you what decision was made. An interview can tell you what someone remembers. Try to find another source that checks an important detail.']
 ],[
  ['Put the dates in order','Order 1960, 1948 and 1957.',['Compare the year numbers.','Put 1948 first, then 1957.','Put 1960 last.'],'The sequence is 1948, 1957, 1960.'],
  ['Find the right source','What could you study to learn what a celebration looked like?',['Ask what you want to know: how it looked.','Look for a photograph dated to the celebration.','Record who took it and where it was taken.'],'A dated picture of the celebration can show part of how it looked.']
 ],[
  ['When did Ghana become independent?',['1948','1957','1960'],1,'Independence was in 1957.'],
  ['Which happened last?',['Ghana became a republic','The Gold Coast disturbances','Ghana gained independence'],0,'The republic came in 1960.'],
  ['Which source can show part of a celebration?',['An undated list','A blank map','A photograph taken at the celebration'],2,'Look for a photograph with details about where and when it was taken.']
 ],['Draw a timeline with the three events. Add a caption about the kind of evidence you would look for.','Start with the smallest year number.','1948 disturbances → 1957 independence → 1960 republic. A dated photo can show part of the independence celebration.'],
 {level:'Basic 6',stage:'Primary',glossary:{Timeline:'Events placed in the order they happened.',Source:'Something that provides historical information.'}}),

 lesson('basic-4-french-meet','French','Say hello and give your name',
 'Respond to a familiar greeting and introduce yourself with a short French phrase.',
 [
  ['Hear and read greetings','Bonjour means hello during the day. Salut is informal, such as when you greet a friend. Say au revoir when you leave. Try reading the phrases aloud with a teacher.'],
  ['Say your name','Je m’appelle means “My name is”. Add your name to the end. Bonjour, je m’appelle Kojo. Practise with an invented name or with your teacher.']
 ],[
  ['Greet a teacher','What could you say to your teacher in the morning?',['Notice that it is daytime.','Choose bonjour.','Address the teacher politely.'],'Bonjour, Madame.'],
  ['Say a name','How could Ama introduce herself?',['Choose the first-person phrase.','Start with je m’appelle.','Add Ama.'],'Je m’appelle Ama.']
 ],[
  ['Which phrase can greet your teacher during the day?',['Au revoir','Bonjour','Je m’appelle'],1,'Bonjour is a daytime greeting.'],
  ['Which phrase gives the speaker’s name?',['Bonjour','Salut','Je m’appelle Kojo'],2,'Je m’appelle is used to give your name.'],
  ['Which means goodbye?',['Au revoir','Bonjour','Voici'],0,'Au revoir is a common goodbye.']
 ],['Write two short lines for meeting and saying goodbye.','Start with bonjour.','Bonjour, je m’appelle Amba. Au revoir !'],
 {level:'Basic 4',stage:'Primary',glossary:{Bonjour:'Hello during the day.',Salut:'An informal greeting.'}}),

 lesson('jhs-1-french-classroom','French','Ask for help in French class',
 'Use polite phrases to ask a teacher to repeat or explain a word.',
 [
  ['Use a polite opening','S’il vous plaît means “please” when addressing a teacher politely. Excusez-moi is a polite way to get someone’s attention.'],
  ['Ask for something specific','Pouvez-vous répéter ? means “Can you repeat?” Que veut dire ce mot ? means “What does this word mean?” Respond with merci when the teacher helps.']
 ],[
  ['Ask to hear again','You missed a word that your teacher said.',['Choose the polite vous form.','Ask the person to repeat.','Add s’il vous plaît.'],'Pouvez-vous répéter, s’il vous plaît ?'],
  ['Ask for a meaning','Point to a word you do not understand.',['Identify ce mot as this word.','Ask what the word means.','Thank the speaker after they help.'],'Que veut dire ce mot ? Merci.']
 ],[
  ['Which asks for repetition?',['Que veut dire ce mot ?','Au revoir !','Pouvez-vous répéter ?'],2,'Répéter means “to repeat”.'],
  ['What does merci mean?',['Thank you','Good evening','Speak slowly'],0,'Merci is used to thank someone.'],
  ['What does ce mot mean?',['This book','This word','This person'],1,'Mot means “word”.']
 ],['Write two lines in French to ask the meaning of an unfamiliar word and thank your teacher.','Use ce mot and merci.','Excusez-moi, que veut dire ce mot ? Merci, Madame.'],
 {level:'JHS 1',stage:'JHS',glossary:{Répéter:'To repeat.',Mot:'Word.'}}),

 lesson('shs-2-accounting-reconciliation','Accounting','Reconcile the cash book with the bank statement',
 'Separate cash book updates from timing differences and cross-check the reconciled bank balance.',
 [
  ['Look for what each record is missing','A bank statement and the business’s cash book may show different balances. A bank charge recorded by the bank should update the cash book. A deposit already in the cash book may still be waiting to appear on the bank statement.'],
  ['Use a consistent starting balance','Starting from the bank statement, add receipts recorded in the cash book but still in transit. Subtract payments recorded in the cash book that the bank has yet to clear. The result should equal the adjusted cash book balance.'],
  ['Investigate the difference before posting','Check dates and amounts against supporting evidence. Post an omitted charge or accounting error once. Timing items already recorded in the cash book need tracking until cleared.']
 ],[
  ['Reconcile after a charge','Bank statement GH₵1,000. Deposit in transit GH₵200. Payment outstanding GH₵50. Cash book GH₵1,170 before a GH₵20 bank fee.',['Update the cash book to GH₵1,150.','Add GH₵200 to the bank statement balance.','Subtract GH₵50 from the adjusted bank statement balance.'],'Both routes give GH₵1,150.'],
  ['Check an uncleared payment','The cash book already records a GH₵75 cheque that the bank has not processed.',['Confirm the cash book entry.','Check that the statement does not yet list the cheque.','Adjust only the reconciliation, starting from the bank statement.'],'Subtract GH₵75 from the statement balance in the reconciliation. No second cash book entry is needed.']
 ],[
  ['Where does an omitted bank fee first need recording?',['Cash book','Only on the bank statement','Only in the trial balance'],0,'The bank has recorded the fee already. Update the business records.'],
  ['Starting from the bank statement, what should you do with a deposit in transit?',['Subtract it','Add it','Post it again to the cash book'],1,'The bank statement has not yet included the deposit.'],
  ['What does a GH₵40 outstanding payment do to the bank statement balance in the reconciliation?',['Adds GH₵40','Has no effect','Reduces it by GH₵40'],2,'The payment has not been deducted on the statement yet.']
 ],['Reconcile a GH₵1,200 statement with a GH₵150 deposit in transit, a GH₵45 outstanding cheque and a GH₵1,330 cash book that omits a GH₵25 charge.','Adjust the cash book and bank statement separately.','Adjusted cash book GH₵1,330 − GH₵25 = GH₵1,305. Reconciled statement GH₵1,200 + GH₵150 − GH₵45 = GH₵1,305.'],
 {level:'SHS 2',glossary:{Reconciliation:'Comparison of two balances with explanations for their differences.',Cleared:'Processed by the bank.'}})

];
