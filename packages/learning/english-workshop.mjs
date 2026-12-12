import {stageFor} from './levels.mjs';
import {structuredLesson} from './structured-lesson.mjs';
import {primaryEnglishUnits} from './english-primary-units.mjs';
import {secondaryEnglishUnits} from './english-secondary-units.mjs';

export const englishWorkshopUnits=['Letter writing','Comprehension','Literature','Story writing'];
const ids=['letter-writing','comprehension','literature','story-writing'];
const choose=(prompt,options,correct,reason)=>[prompt,options,correct,reason];

function letterMaterial([title,focus,situation,model,analysis,prompt,sample],level){
 const junior=/^Basic [1-3]$/.test(level);
 return {
  title,objective:focus,practiceText:situation,
  sections:[
   ['Audience and purpose',focus],
   ['Read the model letter',model],
   ['Why it works',analysis],
   ['Plan, draft and check',junior
    ?'Say your message aloud before writing. Check that your reader’s name is at the top, your main message is clear and your name is at the end.'
    :'Mark the person who will read the letter and underline the action or response you want. Group related ideas, read the draft aloud for tone and check that it answers every part of the prompt.']
  ],
  examples:[['From the situation to a finished letter',situation,[
   'Identify the reader and the purpose before drafting.',
   junior?'Write the greeting, the message and a closing.':'Arrange the opening, developed message and closing in a purposeful order.',
   analysis
  ],model]],
  practice:[
   choose('Which plan addresses the situation in the worked example?',[situation,'Write a list of unrelated topics.','Leave the reader to guess the purpose.'],0,'Use the stated situation to decide who you are writing to and what you want the letter to achieve.'),
   choose(junior?'What tells the reader who wrote the note?':'Which revision would most help the reader respond?',junior
    ?['The colour of the paper','The writer’s name at the end','The size of the writing']
    :['Add a paragraph on an unrelated topic.','Make the purpose and next step clear.','Remove the specific details.'],1,
    junior?'The greeting names the reader. The ending tells the reader who sent the letter.':'The reader needs to know why you are writing and what response you want.'),
   choose('Which check should you make before handing in your writing?',['Check only how long it is.','Check whether the writer used the largest words possible.','Check that the message, greeting and closing fit this reader.'],2,'A complete, purposeful letter suits its audience and gives the reader enough information.')
  ],
  task:[prompt,'Identify the reader, choose the appropriate greeting and tone, and check that the last lines finish your message.',sample],
  glossary:{Audience:'The person or group you are writing for.',Purpose:'What you want your writing to achieve.'}
 };
}

function readingMaterial([title,passage,question,answer,distractor1,distractor2,analysis,prompt,sample]){
 return {
  title,objective:'Read a complete passage, select relevant evidence and explain how it supports your answer.',practiceText:passage,
  sections:[
   ['Read the passage',passage],
   ['Find the evidence',analysis],
   ['Check the question', 'For a direct question, locate the sentence that gives the answer. For an inference, combine textual clues and explain the link. For a summary, keep the main point and any qualification that changes its meaning.']
  ],
  examples:[['Work through a comprehension question',question,[
   'Identify exactly what the question asks.',
   'Return to the passage and identify the words or details that matter.',
   analysis
  ],answer]],
  practice:[
   choose(question,[distractor1,answer,distractor2],1,analysis),
   choose('Which explanation is supported by the passage?',[
    analysis,'Any option is acceptable if it is written confidently.','A detail becomes evidence even if it is unrelated to the question.'
   ],0,'A justification links a relevant part of the text to the answer.'),
   choose('Which response shows that you understood the passage?',['Repeat the whole passage.','Report a guess as a fact.','Answer the question and connect your answer to a relevant detail.'],2,'The best response is focused and supported by the text.')
  ],
  task:[prompt,'Underline the relevant clues. Put the answer first, then use the text to support it.',sample],
  glossary:{Evidence:'A relevant word, phrase or detail from the text.',Inference:'An idea you work out from the clues, even though the text does not state it directly.'}
 };
}

function literatureMaterial([title,concept,question,answer,distractor1,distractor2,analysis,prompt,sample,extract],story){
 return {
  title,objective:concept,practiceText:extract||story,
  sections:[['Read the text',extract||story],['Learn the literary idea',concept],['Connect evidence to meaning',analysis]],
  examples:[['A model interpretation',question,[
   'State an idea that directly answers the question.',
   'Return to the text and choose the words or action that matter.',
   analysis
  ],answer+' '+analysis]],
  practice:[
   choose(question,[distractor1,distractor2,answer],2,analysis),
   choose('Which reading is supported by details in the text?',[analysis,'The meaning can be established without looking at the text.','A reader must agree with every choice the character makes.'],0,'A defensible interpretation explains how a detail helps create a meaning.'),
   choose('What should you do after choosing a quotation or detail?',['Let the detail stand alone.','Explain how it supports your point.','Make an unrelated claim.'],1,'An explanation connects your evidence to the interpretation.')
  ],
  task:[prompt,'Name the feature or idea, choose a specific detail and explain what it shows.',sample],
  glossary:{Interpretation:'An explanation of what a text means or how it creates an effect.'}
 };
}

function storyMaterial([title,model,craft,analysis,prompt,plan]){
 return {
  title,objective:craft,practiceText:model,
  sections:[['Read the model story',model],['Study the writing technique',craft],['See the technique in action',analysis],
   ['Revise your draft','After drafting, retell the story aloud. Check that one event leads to another, that the main choice is understandable and that the ending responds to the central problem.']
  ],
  examples:[['How the model story achieves its effect','Read the story, then examine how the chosen technique shapes it.',[
   'Identify what the character wants and which detail introduces a complication.',
   'Follow the decisions and consequences in order.',
   analysis
  ],model]],
  practice:[
   choose('Which explanation describes how the model works?',['The technique works because no character makes a choice.',analysis,'The ending has no relationship to anything that happens earlier.'],1,'Check your answer against the events and details in the story.'),
   choose('Which change would weaken a connected story?',['Let the ending solve a completely unrelated problem.','Make the problem clear early on.','Show what follows from an important choice.'],0,'A satisfying ending responds to a problem or choice established before it.'),
   choose('What is a helpful way to begin revision?',['Change every sentence to the same length.','Add new characters to the final line.','Check the connection between the main problem, decision and ending.'],2,'Checking the structure first helps you identify gaps before editing individual sentences.')
  ],
  task:[prompt,'Plan an opening, a problem, a decision and an ending. Use the model technique without copying the plot.',plan],
  glossary:{Plot:'The linked events and choices that shape a story.',Draft:'A version of your writing that you can improve.'}
 };
}

export const englishWorkshopLessons=[...primaryEnglishUnits,...secondaryEnglishUnits].flatMap(unit=>{
 const level=unit.level, prefix=level.toLowerCase().replace(' ','-');
 const material=[
  letterMaterial(unit.letter,level),
  readingMaterial(unit.read),
  literatureMaterial(unit.lit,unit.story[1]),
  storyMaterial(unit.story)
 ];
 return material.map((details,index)=>structuredLesson({
  ...details,id:prefix+'-english-'+ids[index],level,stage:stageFor(level),subject:'English Language',unit:englishWorkshopUnits[index]
 }));
});
