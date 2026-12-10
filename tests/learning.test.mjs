import {test} from 'node:test';import assert from 'node:assert/strict';
import {fraction,ohmsLaw,quadratic,mark,recommend} from '../packages/learning/engine.mjs';
test('fractions preserve exact arithmetic and reject invalid wholes',()=>{assert.deepEqual(fraction(3,8),{decimal:.375,percent:37.5});assert.throws(()=>fraction(1,0));assert.throws(()=>fraction(4,3));});
test('Ohm’s law handles a zero supply and rejects zero resistance',()=>{assert.deepEqual(ohmsLaw(6,3),{current:2,power:12});assert.equal(ohmsLaw(0,1).current,0);assert.throws(()=>ohmsLaw(3,0));});
test('quadratic roots and turning point agree with known solutions',()=>{assert.deepEqual(quadratic(1,0,-4).roots,[2,-2]);assert.deepEqual(quadratic(1,-4,4).vertex,[2,0]);assert.deepEqual(quadratic(1,0,1).roots,[]);assert.throws(()=>quadratic(0,2,1));});
test('grading handles omissions and supplies corrective feedback',()=>{const result=mark([{id:'a',answer:'2',explanation:'Two.'},{id:'b',answer:'3',explanation:'Three.'}],{a:'2'});assert.equal(result.score,50);assert.equal(result.feedback[1].correct,false);});
test('recommendations explain gaps and allow revisiting mastery',()=>{const r=recommend([{id:'a',title:'A'},{id:'b',title:'B'}],[{lesson_id:'a',score:100}]);assert.equal(r[0].lessonId,'b');assert.equal(r[1].mastery,100);});
