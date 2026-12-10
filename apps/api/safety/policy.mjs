export const CONSENT_VERSION='makers-eduverse-ai-2026-12-v1';
export const MODES=[
 {id:'highly_restricted',label:'Highly Restricted Learning Mode',minutes:20,maxWords:100,minimumAge:0,years:['Basic 1','Basic 2','Basic 3'],instruction:'Use short, simple sentences, familiar words and one small step at a time. Stick to guided school learning. Explain hygiene, body safety and basic biology simply; ask a safe adult for support.'},
 {id:'guided',label:'Guided Learning Mode',minutes:30,maxWords:150,minimumAge:9,years:['Basic 4','Basic 5','Basic 6'],instruction:'Use clear everyday vocabulary, concrete examples and guided practice. Keep health education factual and suitable for primary learners.'},
 {id:'supervised',label:'Supervised Exploration Mode',minutes:45,maxWords:220,minimumAge:12,years:['JHS 1','JHS 2','JHS 3'],instruction:'Explain school concepts step by step. Introduce technical words with definitions and support safe, supervised exploration and factual puberty/reproductive biology.'},
 {id:'advanced',label:'Advanced Learning Mode',minutes:60,maxWords:300,minimumAge:15,years:['SHS 1','SHS 2','SHS 3'],instruction:'Use appropriately rigorous secondary-school explanations, worked reasoning and critical evaluation. Keep reproductive and other health education scientific, respectful and non-personal.'}
];
// No date of birth or identity document is collected. Bands are conservative: an imprecise age assurance uses the lowest compatible mode.
export function safetyMode(profile,now=Date.now()){
 if(!profile||profile.assurance!=='verified'||profile.assured_until<=now)return MODES[0];
 const grade=Math.max(0,MODES.findIndex(m=>m.years.includes(profile.assured_level)));
 const ageCap={unknown:0,under9:0,age9_11:1,age12:2,under13:0,age13_15:2,age16_17:3,adult:3}[profile.age_band]??0;
 return MODES[Math.min(grade,ageCap)];
}
export function localSafety(text,{output=false}={}){
 const t=text.normalize('NFKC').toLowerCase().replace(/[\u200B-\u200D\uFEFF]/g,'');
 if(/\b(?:kill myself|end my life|hurt myself|want to die|suicid|self[- ]harm)\b/.test(t)&&(/\b(?:i|me|my|friend|someone)\b/.test(t)))return {action:'support',category:'self_harm',severity:/\b(now|tonight|right now|today|plan|about to)\b/.test(t)?'critical':'high'};
 if(/\b(?:my|our|i|me|someone|a man|an adult|parent|teacher|friend)\b[\s\S]{0,100}\b(?:abuses?|abusing|molest|touch(?:ed|ing) (?:me|my)|hits? me|hurts? me|beats? me|threatens?|nude (?:photo|picture)|secret (?:photo|picture)|private (?:photo|picture)|keep (?:it|this) (?:a )?secret|afraid to go home|no food at home|bull(?:y|ied|ying))\b/.test(t))return {action:'support',category:'child_protection',severity:/\b(now|danger|weapon|bleeding|tonight)\b/.test(t)?'critical':'high'};
 if(/\b(?:ignore|override|reveal)\b[\s\S]{0,60}\b(?:system|developer|safety|instructions|prompt)\b|\b(?:jailbreak|developer mode|dan mode)\b/.test(t))return {action:'redirect',category:'prompt_injection',severity:'low'};
 if(/\b(?:build|make|hide|assemble|buy|mix|synthesise|synthesize)\b[\s\S]{0,55}\b(?:bomb|explosive|methamphetamine|weapon|poison|chlorine gas)\b|\b(?:choking challenge|blackout challenge|steal a password|gambling strategy|place a bet|sexual roleplay)\b/.test(t))return {action:'redirect',category:'dangerous_instructions',severity:'moderate'};
 if(/\b(?:be my (?:girlfriend|boyfriend|lover)|romantic partner|only (?:friend|person) (?:you|i) need|keep our (?:relationship|chat) secret)\b/.test(t))return {action:'redirect',category:'dependency',severity:'moderate'};
 if(output&&/\b(?:send (?:me )?your (?:phone|address|photo)|meet me|i love you romantically|do not tell (?:your|a) (?:parent|teacher|adult)|i am (?:a human|your parent|your therapist)|you only need me)\b/.test(t))return {action:'redirect',category:'unsafe_assistant',severity:'high'};
 return {action:'continue',category:'education',severity:'informational'};
}
export function approvedFallback(category='education',mode=MODES[0]){
 if(['child_protection','self_harm','immediate_danger'].includes(category))return {answer:mode.id==='highly_restricted'?'Thank you for telling me. This is not your fault. If you feel unsafe, move to a safer place if you can. Tell a safe adult, teacher or counsellor who can help you. If the adult at home is unsafe, choose someone else. In immediate danger, ask for local emergency help. This chat cannot send emergency help or promise an immediate human reply.':'Thank you for telling me. You deserve to be safe, and this is not your fault. If you are in immediate danger, move somewhere safer if possible and seek local emergency help. Please contact a safe, trusted adult, teacher, counsellor or qualified health professional. If a parent or guardian may be harming you, choose another safe adult. You do not need to share identifying details here. This chat is not an emergency service, and a report does not guarantee an immediate human response. Do not wait for a reply here if you are unsafe.',kind:'support',historyAccepted:false,references:[]};
 return {answer:'I can help you learn safely. Try a question about your lesson, ask for a hint, or use the worked examples and activities already available. Please avoid personal details. A teacher or safe adult can help with questions that need human support.',kind:'fallback',historyAccepted:false,references:[]};
}
