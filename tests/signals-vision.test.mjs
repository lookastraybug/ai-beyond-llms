import test from 'node:test';
import assert from 'node:assert/strict';
import {forecastEvidence,leakEvidence,purchaseEvidence,wiener,noiseMix,sound,averagedFeatures} from '../dist/demos/signals.js';
import {segmentation,readReceipt,parkingEvidence,poseEvidence,trackPositions} from '../dist/demos/vision.js';
import {mean,nearest} from '../dist/models.js';

test('Forecast contributions sum to the prediction; unseen events never enter that prediction',()=>{
  const cases=[['arrival',{distance:12,traffic:40,hour:17}],['electricity',{recent:12,temperature:26,weekend:true}],['crowds',{day:'weekend',weather:20,hour:13}]];
  for(const [kind,state] of cases){
    const a=forecastEvidence(kind,{...state,surprise:0}),b=forecastEvidence(kind,{...state,surprise:12});
    assert.ok(Math.abs(a.contributions.reduce((n,x)=>n+x[1],0)-a.chosen)<1e-9);
    assert.equal(a.chosen,b.chosen);assert.deepEqual(a.values,b.values);assert.equal(b.actual-a.actual,12);
  }
});
test('Cumulative evidence rejects a large brief burst but detects a small persistent flow',()=>{
  assert.equal(leakEvidence(0,12).flagged,false);
  assert.equal(leakEvidence(.8,1).flagged,false);
  const sustained=leakEvidence(.25,18);assert.equal(sustained.flagged,true);
  assert.ok(sustained.scores[sustained.first]>1.6);
  assert.ok(sustained.scores.slice(0,sustained.first).every(v=>v<=1.6));
});
test('Review boundary changes anomaly decision without changing the observed purchase score',()=>{
  const a=purchaseEvidence(160,13,.14),b=purchaseEvidence(160,13,.35);
  assert.equal(a.score,b.score);assert.equal(a.flagged,true);assert.equal(b.flagged,false);
});
test('Spectral filter reduces known added noise and preserves finite output length',()=>{
  const clean=Float32Array.from({length:8000},(_,i)=>Math.sin(i*.2)*.3),noisy=noiseMix(clean,.15),filtered=wiener(clean,noisy,.15);
  assert.equal(filtered.length,clean.length);assert.ok([...filtered].every(Number.isFinite));
  const error=a=>mean([...a].map((v,i)=>(v-clean[i])**2));assert.ok(error(filtered)<error(noisy));
});
test('Noise can make the same doorbell switch category without changing the source recording',()=>{
  const refs=['bell','knock','wind'].map(label=>({label,features:averagedFeatures(sound(label))}));
  const match=level=>nearest(averagedFeatures(noiseMix(sound('bell'),level)),refs,1)[0].label;
  assert.equal(match(0),'bell');assert.equal(match(100/600),'wind');
});
test('Segmentation inspection and both error counts use the actual computed mask',()=>{
  for(const args of [[.2,.65],[.03,.65],[.2,.05]]){
    const a=segmentation(...args);
    a.values.forEach((value,i)=>assert.equal(a.mask[i],+(Math.abs(value-a.center)<args[0])));
    assert.equal(a.missed+a.extra,a.mask.filter((v,i)=>v!==a.truth[i]).length);
  }
  assert.ok(segmentation(.03,.65).missed>0);assert.ok(segmentation(.2,.05).extra>0);
});
test('Receipt highlights correspond to digit predictions and can change downstream totals',()=>{
  const clean=readReceipt(['12.50','7.20'],0),damaged=readReceipt(['12.50','7.20'],.25);
  assert.deepEqual(clean.map(r=>r.text),['12.50','7.20']);
  for(const r of damaged)assert.equal(r.read,r.matches.map(m=>m[0].label).join(''));
  assert.notEqual(damaged.reduce((n,r)=>n+Number(r.text),0),19.7);
});
test('An empty shadowed car park yields false occupancy without changing ground truth',()=>{
  const empty=Array(6).fill(false),lit=parkingEvidence(empty,0),shadow=parkingEvidence(empty,1);
  assert.equal(lit.falseOccupied,0);assert.equal(shadow.falseOccupied,6);assert.equal(shadow.falseEmpty,0);
  assert.ok(empty.every(v=>v===false));
});
test('Noise changes the recognized pose and game outcome while intended joints remain the same',()=>{
  const a=poseEvidence(75,28,7),b=poseEvidence(75,28,8);
  assert.deepEqual(a.joints,b.joints);assert.notEqual(a.label,b.label);assert.notEqual(a.hit,b.hit);
});
test('Tracking uses prediction alone without an observation and weights visible corrections',()=>{
  const frames=trackPositions(8,true);
  for(const a of frames){
    if(a.observed===null)assert.equal(a.x,a.predicted);
    else assert.ok(Math.abs(a.x-(a.predicted+a.gain*(a.observed-a.predicted)))<1e-9);
  }
  const hidden=frames.filter(a=>a.observed===null);assert.ok(hidden.length>1);
  assert.ok(hidden.at(-1).uncertainty>hidden[0].uncertainty);
});

test('Spectral instrumentation reports actual gains without changing filtered samples',()=>{
  const clean=Float32Array.from({length:2048},(_,i)=>Math.sin(i*.2)*.3),noisy=noiseMix(clean,.12),metadata={};
  const original=wiener(clean,noisy,.12),inspected=wiener(clean,noisy,.12,metadata);
  assert.deepEqual(inspected,original);assert.equal(metadata.gains.length,256);
  assert.ok(metadata.gains.every(v=>v>=0&&v<=1));assert.equal(metadata.windowSamples,256);
});
