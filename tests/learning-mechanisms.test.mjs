import test from 'node:test';
import assert from 'node:assert/strict';
import {mechanisms,learningTrace} from '../dist/mechanisms/learning.js';
import {digitPatterns,shapePatterns,diffusionSequence,softmax,distance} from '../dist/models.js';
import {downsample} from '../dist/demos/generative.js';

const states={
 'next-song':{liked:[0],skipped:[]},
 'photo-groups':{similarity:72,points:[[.1,.18],[.16,.21],[.68,.17],[.76,.21],[.4,.75]]},
 handwriting:{pixels:[...digitPatterns[2]]},
 spam:{text:'free free lunch',extra:[{text:'free lunch',label:'Keep'}]},
 'similar-products':{tone:50,roundness:70,priority:'both'},
 plant:{roundness:75,lobes:5,refuse:true},
 'best-shot':{sharpness:60,light:40,expression:50},
 recycling:{object:'1',policy:'B',contamination:60},
 'restore-photo':{kind:'4',damage:8,choice:1},
 'image-noise':{seed:6,step:17},
 upscale:{low:downsample(shapePatterns()[0])}
};

test('Every learning mechanism renders measured data from its current input',()=>{
 assert.equal(Object.keys(mechanisms).length,11);
 for(const [id,state] of Object.entries(states)){
  const markup=mechanisms[id]({state});
  assert.match(markup,/mech-learning/);
  assert.doesNotMatch(markup,/undefined|NaN|Infinity/);
 }
 const a=learningTrace['similar-products']({state:states['similar-products']});
 assert.equal(a.selected.distance,distance(a.query,a.selected.original));
 const grouped=learningTrace['photo-groups']({state:states['photo-groups']});
 assert.ok(grouped.links.every(link=>link.distance<=grouped.threshold));
 const digit=learningTrace.handwriting({state:states.handwriting},3);
 assert.equal(digit.selected.label,3);
 assert.equal(digit.mismatches.length,Math.round(digit.selected.distance**2));
});

test('Displayed word factors reconstruct both learned class weights, including repeated words',()=>{
 const a=learningTrace.spam({state:states.spam});
 const weights=softmax(a.classes.map(c=>c.logScore));
 weights.forEach((weight,i)=>assert.ok(Math.abs(weight-a.prediction.probabilities[i])<1e-12));
 assert.equal(a.classes[0].terms.find(t=>t.word==='free').repeats,2);
 assert.equal(a.exampleCount,7);
});

test('Denoising explanation reconstructs the exact current step, with an explicit first-step preview',()=>{
 for(const step of [0,1,17,36]){
  const state={seed:23,step},a=learningTrace['image-noise']({state}),frames=diffusionSequence(state.seed);
  assert.equal(a.preview,step===0);
  assert.deepEqual(a.after,frames[Math.max(1,step)]);
  assert.deepEqual(a.before,frames[Math.max(1,step)-1]);
  assert.ok(Math.abs(a.weights.reduce((sum,n)=>sum+n,0)-1)<1e-12);
  const i=a.pixelIndex,calculated=a.before[i]+.22*(a.target[i]-a.before[i])+a.noise;
  assert.ok(Math.abs(calculated-a.after[i])<1e-12);
 }
});

test('Mechanisms handle empty evidence and keep recognition separate from policy rules',()=>{
 const emptySong={state:{liked:[],skipped:[0,1,2,3,4,5,6,7]}};
 assert.match(mechanisms['next-song'](emptySong),/No unplayed tracks/);
 assert.match(mechanisms.handwriting({state:{pixels:Array(35).fill(0)}}),/Blank drawing/);
 assert.doesNotMatch(mechanisms.spam({state:{text:'',extra:[]}}),/NaN|undefined/);
 const hidden=learningTrace['restore-photo']({state:{kind:'4',damage:12,choice:0}});
 assert.equal(hidden.known,0);
 assert.ok(hidden.ranked.every(c=>c.w===.125&&c.mismatches===0));
 const recycling=learningTrace.recycling({state:states.recycling});
 assert.equal(recycling.action,'Clean before sorting');
 assert.notEqual(recycling.action,recycling.collection);
 const shots=learningTrace['best-shot']({state:states['best-shot']});
 shots.ranked.forEach(p=>assert.equal(p.parts.reduce((sum,n)=>sum+n,0),p.score));
});
