type Week={practiceCount:number;topics:number;subjects:string[];revisit:string|null;capped:boolean};

export default function FamilyLearning({week,level}:{week:Week|undefined;level:string}){
 if(!week)return null;
 const junior=level.startsWith('JHS '),senior=level.startsWith('SHS ');
 const homeActivity=/^Basic [1-3]$/.test(level)
  ?'Read a short passage together and ask your learner to retell one part in their own words.'
  :/^Basic [4-6]$/.test(level)
   ?'Ask your learner to explain one worked example, then invite them to make a similar example.'
   :'Ask your learner to choose a topic, explain a method aloud and check one step against the lesson.';
 return <section aria-label="Family learning over the last seven days">
  <h4>Learning over the last seven days</h4>
  {week.practiceCount>0
   ?<p>{week.practiceCount} lesson quiz submissions across {week.topics} {week.topics===1?'topic':'topics'} · {week.subjects.join(', ')}.{week.capped?' Showing the latest 100 submissions.':''}</p>
   :<p>There are no recorded lesson quizzes in this period.</p>}
  {week.revisit&&<p>Suggested review · {week.revisit}. Invite your learner to talk through one question before trying it again.</p>}
  <p>Home activity · {homeActivity}</p>
  {(junior||senior)&&<p>When preparing for {junior?'BECE':'WASSCE'}, try a short practice session with time to review the answers together. <a href={junior?'https://waecgh.org/home/bece-school/':'https://waecgh.org/home/wassce-school/'} target="_blank" rel="noreferrer">Read WAEC’s examination information</a></p>}
 </section>;
}
