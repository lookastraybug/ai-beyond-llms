import test from 'node:test';
import assert from 'node:assert/strict';
import { dtw, regression } from '../dist/models.js';
import { forecastModel } from '../dist/demos/signals.js';
import { walkthroughs, forecastTraining } from '../dist/walkthroughs/signals-vision.js';
import { alignFrames } from '../dist/walkthroughs/audio-alignment.js';

const states={
  'voice-isolation':{noise:25},'sound-alerts':{sound:'bell',noise:10},'odd-purchase':{amount:70,hour:13,threshold:.22},
  arrival:{distance:12,traffic:40,hour:17},electricity:{recent:12,temperature:26,weekend:true},crowds:{day:'weekend',weather:20,hour:13},
  'water-leak':{flow:.25,duration:12},'follow-subject':{frame:12,noise:8,hidden:true},'remove-background':{tolerance:.2,contrast:.65},
  parking:{occupied:[true,false,true,true,false,false],shadow:0},captions:{word:'hello',noise:5,speed:1},
  'separate-music':{bass:true,lead:true,drums:true},movement:{height:50,noise:2,seed:1}
};

test('Every sound and vision walkthrough uses concise focused stages with no internal navigation',()=>{
  assert.equal(Object.keys(walkthroughs).length,13);
  for(const[id,render]of Object.entries(walkthroughs)){
    const state=structuredClone(states[id]),before=structuredClone(state),walk=render({state});
    assert.ok(walk.steps.length>=3&&walk.steps.length<=4,id);
    for(const step of walk.steps){
      assert.ok(step.title.split(/\s+/).length>=3&&step.title.split(/\s+/).length<=6,id);
      assert.ok(step.text.split(/\s+/).length<=25,id);
      assert.doesNotMatch(step.visual,/NaN|undefined|Infinity|<button|data-inspect/,id);
    }
    assert.deepEqual(state,before);
  }
});

test('The displayed forecast examples reproduce the exact fitted model',()=>{
  for(const kind of ['arrival','electricity','crowds']){
    const {rows,targets}=forecastTraining(kind),expected=forecastModel(kind),reconstructed=regression(rows,targets);
    assert.equal(rows.length,90);
    assert.equal(targets.length,90);
    assert.deepEqual(reconstructed.weights,expected.weights);
    assert.equal(reconstructed.rmse,expected.rmse);
  }
});

test('The visible acoustic alignment has the word matcher’s exact normalized cost',()=>{
  const query=[[0,0],[.2,.4],[.8,1],[.9,1],[.3,.2]],reference=[[0,0],[.8,1],[.3,.2]],{path,score}=alignFrames(query,reference);
  assert.equal(score,dtw(query,reference));
  assert.deepEqual(path[0],[0,0]);
  assert.deepEqual(path.at(-1),[query.length-1,reference.length-1]);
  for(let i=1;i<path.length;i++){
    const dx=path[i][0]-path[i-1][0],dy=path[i][1]-path[i-1][1];
    assert.ok(dx>=0&&dx<=1&&dy>=0&&dy<=1&&dx+dy>0);
  }
  assert.deepEqual(alignFrames([],reference).path,[]);
});

test('Audio stages remain stable while loading and report failure without invented sound evidence',()=>{
  for(const id of ['voice-isolation','captions','separate-music']){
    const loading=walkthroughs[id]({state:states[id]}),failed=walkthroughs[id]({state:{...states[id],error:'The recording could not load.'}});
    assert.deepEqual(failed.steps.map(s=>s.title),loading.steps.map(s=>s.title));
    for(const s of loading.steps)assert.match(s.visual,/Loading the recording/);
    for(const s of failed.steps)assert.match(s.visual,/could not load/);
  }
});
