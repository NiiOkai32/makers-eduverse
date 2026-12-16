import {test} from 'node:test';
import assert from 'node:assert/strict';
import {serveCatalogue} from '../supabase/functions/read-catalogue/serve.mjs';
import {snapshotLesson} from '../apps/api/public-lesson.mjs';
import {lessons} from '../packages/learning/content.mjs';

test('only listed public snapshots can be read through the Edge handler',async()=>{
 const origin='https://niiokai32.github.io';
 const endpoint='https://example.test/functions/v1/read-catalogue';
 const snapshot={'/subjects':[{id:'mathematics'}],'/pathways/lab/cells':{lessons:[]},'/lessons?summary=true':[], '/auth/me':{secret:'synthetic'}};
 const call=(suffix,method='GET',requestOrigin=origin)=>serveCatalogue(new Request(endpoint+suffix,{method,headers:{Origin:requestOrigin}}),snapshot);
 const result=call('/subjects');
 assert.deepEqual(await result.json(),snapshot['/subjects']);
 assert.equal(result.headers.get('access-control-allow-origin'),origin);
 assert.equal(await call('/subjects','HEAD').text(),'');
 assert.equal(call('/subjects','OPTIONS').status,204);
 assert.equal(call('/subjects','POST').status,405);
 assert.equal(call('/subjects','GET','https://unknown.example').status,403);
 assert.equal(call('/subjects?include=accounts').status,404);
 assert.equal(call('/auth/me').status,404);
 assert.equal(call('/lessons?summary=true').status,200);
 assert.equal(call('/lessons?summary=true&private=true').status,404);
 assert.equal(call('/read-catalogue/subjects').status,404);
});

test('lesson exports share the public serializer and omit scored answer keys',()=>{
 let questionCount=0;
 for(const lesson of lessons){
  const exported=snapshotLesson(lesson,[]);
  assert.equal(exported.id,lesson.id);
  assert.ok(exported.studyGuide.exercises.length);
  for(const question of exported.questions){
   assert.ok(!Object.hasOwn(question,'answer')&&!Object.hasOwn(question,'explanation'));
   questionCount++;
  }
 }
 assert.ok(questionCount>0);
});
