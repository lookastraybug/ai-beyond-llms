import test from 'node:test';
import assert from 'node:assert/strict';
import {completePattern,reconstruct,downsample} from '../dist/demos/generative.js';
import {shapePatterns} from '../dist/models.js';

test('Repair evidence cannot reveal a completely hidden original',()=>{
  const reference=completePattern(0,12);
  assert.equal(reference.known,0);
  assert.equal(reference.choices,8);
  for(let kind=0;kind<8;kind++){
    const result=completePattern(kind,12);
    assert.deepEqual(result.ranked,reference.ranked);
    assert.ok(result.ranked.every(candidate=>candidate.w===.125));
  }
});

test('Displayed repair probabilities and reconstruction distances remain valid',()=>{
  for(let kind=0;kind<8;kind++){
    for(const damage of [2,4,6,8,10,12]){
      const result=completePattern(kind,damage);
      assert.equal(result.known,12*(12-damage));
      assert.ok(Math.abs(result.ranked.reduce((sum,candidate)=>sum+candidate.w,0)-1)<1e-10);
      assert.ok(result.ranked.every((candidate,i,list)=>candidate.w>=0&&candidate.w<=1&&(!i||candidate.w<=list[i-1].w)));
    }
    const match=reconstruct(downsample(shapePatterns()[kind]));
    assert.equal(match.matches[0].distance,0);
    assert.equal(match.matches[0].label,match.kind);
    assert.ok(match.matches.every((candidate,i,list)=>!i||candidate.distance>=list[i-1].distance));
  }
});
