import test from 'node:test';
import assert from 'node:assert/strict';
import {receiptEvidence,receiptWalkthrough} from '../dist/walkthroughs/receipt.js';

test('Receipt walkthrough follows an actual damaged digit through recognition and the wrong total',()=>{
 const d={state:{amount:'4200',damage:29}},before=structuredClone(d.state),a=receiptEvidence(d),walk=receiptWalkthrough(d);
 assert.equal(a.selected.printed,7);assert.equal(a.selected.read,0);
 assert.equal(a.total,42.1);assert.equal(a.original,49.2);assert.equal(a.errors,2);
 assert.equal(walk.steps.length,5);
 assert.match(walk.steps[3].title,/0/);
 assert.match(walk.steps[3].text,/printed 7/);
 assert.match(walk.steps[4].text,/42.10.*49.20/);
 assert.deepEqual(d.state,before);
});

test('Receipt walkthrough explains correct and damaged inputs without inventing an error',()=>{
 for(const amount of ['1250','4200','8995'])for(const damage of [0,8,29,45]){
  const a=receiptEvidence({state:{amount,damage}}),walk=receiptWalkthrough({state:{amount,damage}});
  if(!damage){assert.equal(a.errors,0);assert.equal(a.total,a.original);assert.doesNotMatch(walk.steps[3].text,/Damage/);}
  assert.equal(a.selected.read,a.selected.matches[0].label);
  assert.ok(walk.steps.every(s=>s.title&&s.text&&s.visual));
  assert.ok(walk.steps.every(s=>!s.visual.includes('NaN')));
 }
});
