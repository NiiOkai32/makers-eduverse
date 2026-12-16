import {test} from 'node:test';
import assert from 'node:assert/strict';
import {rayAngle,scientificOperation} from '../packages/learning/instruments.mjs';

test('the angle model returns the smaller angle across a full turn',()=>{
 assert.equal(rayAngle(350,10),20);
 assert.equal(rayAngle(-90,90),180);
 assert.equal(rayAngle(0,720),0);
 assert.throws(()=>rayAngle(0,Infinity),RangeError);
});

test('calculator operations use degrees and reject undefined real results',()=>{
 assert.ok(Math.abs(scientificOperation('sin',30)-0.5)<1e-12);
 assert.equal(scientificOperation('cos',-90),0);
 assert.equal(scientificOperation('log',1000),3);
 assert.equal(scientificOperation('sqrt',81),9);
 assert.throws(()=>scientificOperation('divide',5,0),RangeError);
 assert.throws(()=>scientificOperation('sqrt',-9),RangeError);
});
