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

import {recommendation,spamPrediction,productMatches,leafAssessment,rankShots,recyclingDecision,photoGroups} from '../dist/demos/learning.js';

test('Likes change recommendation evidence while skipping only removes an option',()=>{
  const acoustic=recommendation([0]),electronic=recommendation([1,3]);
  assert.equal(acoustic.ranked[0].name,'Quiet Window');
  assert.equal(electronic.ranked[0].name,'After Hours');
  const skipped=recommendation([0],[acoustic.ranked[0].i]);
  assert.deepEqual(skipped.taste,acoustic.taste);
  assert.ok(!skipped.ranked.some(track=>track.name==='Quiet Window'));
});

test('A labeled example changes a separate test message and bad teaching can reverse a correct label',()=>{
  const query='free lunch',example={text:'free lunch with the project team',label:'Keep'};
  assert.notEqual(query,example.text);
  assert.equal(spamPrediction(query).label,'Spam');
  assert.equal(spamPrediction(query,[example]).label,'Keep');
  assert.equal(spamPrediction('project meeting tomorrow').label,'Keep');
  assert.equal(spamPrediction('project meeting tomorrow',Array.from({length:8},()=>({text:'project meeting tomorrow',label:'Spam'}))).label,'Spam');
});

test('Similarity priorities and uncertainty expose distinct decisions',()=>{
  assert.notEqual(productMatches(50,70,'tone')[0].label,productMatches(50,70,'shape')[0].label);
  assert.equal(leafAssessment(75,5).unfamiliar,false);
  assert.equal(leafAssessment(70,37.5).ambiguous,true);
  assert.equal(leafAssessment(100,100).unfamiliar,true);
  assert.equal(rankShots(100,0,0)[0].name,'A');
  assert.equal(rankShots(20,40,100)[0].name,'B');
  assert.ok(rankShots(0,0,0).every(shot=>shot.score===0));
});

test('Recognition, collection policy, and cleaning override remain separate',()=>{
  const a=recyclingDecision('0','A',0),b=recyclingDecision('0','B',0);
  assert.equal(a.match.material,b.match.material);
  assert.notEqual(a.action,b.action);
  const dirty=recyclingDecision('2','A',55);
  assert.equal(dirty.original.material,'Paper');
  assert.equal(dirty.match.material,'Mixed');
  assert.equal(dirty.action,'General waste');
  assert.equal(recyclingDecision('2','A',75).action,'Clean before sorting');
});

test('One bridging example can merge groups without making the endpoints similar',()=>{
  const separate=[[0,0],[.15,0],[.75,0],[.9,0]],bridge=[...separate,[.45,0]];
  assert.equal(photoGroups(separate,65).length,2);
  assert.equal(photoGroups(bridge,65).length,1);
});

test('Plausible restoration can be wrong while preserving every observed pixel',()=>{
  const original=shapePatterns()[4],a=completePattern(4,8,1);
  assert.equal(a.choices,3);
  assert.ok(a.output.some((v,i)=>v!==original[i]));
  assert.ok(a.output.every((v,i)=>!a.mask[i]||v===original[i]));
  const low=downsample(shapePatterns()[0]);
  const damaged=low.map((v,i)=>[7,8,13,14,19,20,25,26].includes(i)?1-v:v);
  assert.equal(reconstruct(low).kind,0);
  assert.equal(reconstruct(damaged).kind,1);
});
