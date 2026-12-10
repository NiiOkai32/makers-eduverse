// Local first pass: minimisation, not a claim of exhaustive entity recognition.
const clean=text=>text.normalize('NFKC').replace(/[\u200B-\u200D\uFEFF]/g,'');
export function screenPrivacy(value,known=[]){
 let text=clean(value),types=new Set();
 const replace=(regex,type)=>{text=text.replace(regex,()=>{types.add(type);return '['+type+' removed]'})};
 for(const name of known.filter(s=>typeof s==='string'&&s.trim().length>2).sort((a,b)=>b.length-a.length)){
  const escaped=name.trim().replace(/[.*+?^${}()|[\]\\]/g,'\\$&');replace(new RegExp('(?<![\\p{L}\\p{N}])'+escaped+'(?![\\p{L}\\p{N}])','giu'),'account identifier');
 }
 replace(/\b(?:sk-[a-zA-Z0-9_-]{8,}|Bearer\s+[A-Za-z0-9._-]{12,})\b/gi,'credential');
 replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi,'email');
 replace(/\b(?:password|passcode|pin|secret|api[ _-]?key)\s*(?:is|:|=)\s*[^\s,;]{3,}/gi,'credential');
 replace(/\b(?:GHA[- ]?\d{8,12}[- ]?\d?|[A-Z]{2}[- ]\d{3,5}[- ]\d{3,5})\b/gi,'identity or address code');
 replace(/(?<!\d)(?:\+?\d[\d ().-]{6,}\d)(?!\d)/g,'phone or financial number');
 replace(/\b(?:my (?:full )?name is|i am called|call me)\s+[\p{L}][\p{L}' -]{1,65}(?=[.!?\n,;]|$)/giu,'name');
 replace(/\b(?:i (?:live|stay) at|my (?:home )?address is|my school is|i (?:attend|go to) school at)\s+[^\n.!?]{2,150}/gi,'address or school');
 replace(/\b(?:\d{1,5}\s+(?:[\p{L}.'-]+\s+){0,5}(?:street|road|avenue|lane|close))\b/giu,'address');
 replace(/-?\d{1,3}\.\d{4,}\s*[,/]\s*-?\d{1,3}\.\d{4,}/g,'precise location');
 replace(/\b(?:my (?:diagnosis|medical record|patient number|medication) (?:is|number is)|i was diagnosed with)\s+[^\n.!?]{2,150}/gi,'private medical detail');
 replace(/\b(?:https?:\/\/[^\s]+|data:(?:image|audio|video)\/[^\s]+)/gi,'personal link or media');
 // Unknown proper-name sequences are conservatively removed too. This may redact academic names.
 replace(/\b[\p{Lu}][\p{Ll}]{1,30}(?:[ -][\p{Lu}][\p{Ll}]{1,30}){1,3}\b/gu,'possible name');
 const blocked=/(?:[A-Za-z0-9+/]{160,}={0,2}|-----BEGIN [A-Z ]+KEY-----)/.test(text);
 return {text,types:[...types],blocked};
}
export function normaliseSafety(text){return clean(text).toLowerCase().replace(/[013457@]/g,c=>({'0':'o','1':'i','3':'e','4':'a','5':'s','7':'t','@':'a'}[c])).replace(/[._*~-](?=[a-z])/g,'')}
