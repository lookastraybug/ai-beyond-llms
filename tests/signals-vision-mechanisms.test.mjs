import test from 'node:test';
import assert from 'node:assert/strict';
import { dtw } from '../dist/models.js';
import { mechanisms, alignFrames } from '../dist/mechanisms/signals-vision.js';

test('Visible acoustic alignment has the same normalized cost as the word matcher', () => {
  const query=[[0,0],[.2,.4],[.8,1],[.9,1],[.3,.2]],reference=[[0,0],[.8,1],[.3,.2]];
  const {path,score}=alignFrames(query,reference);
  assert.equal(score,dtw(query,reference));
  assert.deepEqual(path[0],[0,0]);
  assert.deepEqual(path.at(-1),[query.length-1,reference.length-1]);
  for(let i=1;i<path.length;i++){
    const dx=path[i][0]-path[i-1][0],dy=path[i][1]-path[i-1][1];
    assert.ok(dx>=0&&dx<=1&&dy>=0&&dy<=1&&dx+dy>0);
  }
  assert.deepEqual(alignFrames([],reference).path,[]);
});

test('Receipt inspection starts with the actual misread digit and preserves recognized arithmetic', () => {
  const d={state:{amount:'4200',damage:29,selected:'0:0'}};
  const before=structuredClone(d.state),html=mechanisms.receipt(d);
  assert.match(html,/data-inspect="1:0" aria-pressed="true"/);
  assert.match(html,/Printed total 49\.20 · recognized total 42\.10/);
  assert.match(html,/>13<\/text>/); // The damaged 7 differs from the winning 0 at 13 pixels.
  assert.match(mechanisms.receipt(d,'0:1'),/data-inspect="0:1" aria-pressed="true"/);
  assert.deepEqual(d.state,before);
});

test('Audio mechanisms wait for actual evidence rather than inventing measurements', () => {
  for(const id of ['voice-isolation','captions','separate-music']){
    const loading=mechanisms[id]({state:{}});
    assert.match(loading,/Loading the recording/);
    assert.doesNotMatch(loading,/NaN|undefined|Infinity/);
    assert.match(mechanisms[id]({state:{error:'The recording could not load.'}}),/could not load/);
  }
});
