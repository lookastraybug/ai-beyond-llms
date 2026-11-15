import test from 'node:test';
import assert from 'node:assert/strict';
import { walkthroughs, firstGridAttempt } from '../dist/walkthroughs/planning.js';
import { trainThermostat, trainGrid } from '../dist/models.js';

const rendered = walk => walk.steps.map(s => s.title + s.text + s.visual).join(' ');

test('The thermostat walkthrough chooses the actual learned action at every time', () => {
  for (const cost of [0, 2, 8]) {
    const model = trainThermostat(cost);
    for (let period = 0; period < 12; period++) {
      const before = period ? model.temperatures[period - 1] : 17;
      const values = model.Q[period * 17 + before - 12];
      assert.equal(model.actions[period], values.indexOf(Math.max(...values)));
      const walk = walkthroughs.temperature({ state: { cost, period: String(period) }, model });
      assert.ok(walk.steps[2].text.includes(`turn heating ${model.actions[period] ? 'on' : 'off'}`));
      assert.doesNotMatch(rendered(walk), /NaN|undefined|Infinity/);
    }
  }
});

test('Grid walkthroughs use the actual preferred action and preserve the front state', () => {
  for (const [id, hazards] of [['vacuum', []], ['game-character', [8, 12, 16]]]) {
    const state = { episodes: 300, goal: '24', penalty: 7, walls: id === 'vacuum' ? [7, 12, 17] : [], trained: 0, move: 0 };
    const answer = trainGrid({ episodes: 300, goal: 24, hazardCost: 7, walls: state.walls, hazards, seed: 3 });
    const before = structuredClone(state), walk = walkthroughs[id]({ state, answer });
    const direction = ['right', 'down', 'left', 'up'][answer.Q[0].indexOf(Math.max(...answer.Q[0]))];
    assert.ok(walk.steps[2].text.includes(`choice is ${direction}`));
    assert.deepEqual(state, before);
    assert.doesNotMatch(rendered(walk), /data-inspect|<button|NaN|undefined/);
  }
});

test('The illustrated first practice attempt reproduces the real first training reward', () => {
  for (const episodes of [0, 1, 300, 1000]) for (const hazards of [[], [8, 12, 16]]) {
    const state = { episodes, goal: '24', penalty: 7, walls: [7, 12, 17], trained: 2 };
    const answer = trainGrid({ episodes, goal: 24, hazardCost: 7, walls: state.walls, hazards, seed: 5 });
    const path = firstGridAttempt(state, hazards);
    if (!episodes) { assert.deepEqual(path, []); continue; }
    const reward = path.slice(1).reduce((sum, n) => sum + (n === 24 ? 20 : hazards.includes(n) ? -7 : -.3), 0);
    assert.ok(Math.abs(reward - answer.returns[0]) < 1e-9);
    assert.ok(path.every(n => n >= 0 && n < 25 && !state.walls.includes(n)));
  }
});

test('Empty and impossible packing keep their meaning in the walkthrough', () => {
  assert.match(rendered(walkthroughs.suitcase({ state: { width: 6, rotate: true, items: [] } })), /No items/);
  const walk = walkthroughs['small-room']({ state: { sofa: 7, door: 3, rotate: false } });
  assert.match(walk.steps[2].text, /No complete arrangement fits/);
  assert.doesNotMatch(rendered(walk), /NaN|undefined|Infinity/);
});

test('Laundry inspects manual starts and keeps an already valid arrangement', () => {
  const jobs = [{ name: 'Alex', duration: 3, earliest: 1, latest: 10 }, { name: 'Sam', duration: 2, earliest: 3, latest: 9 }, { name: 'Jo', duration: 3, earliest: 0, latest: 8 }];
  const placements = jobs.map((job, i) => ({ ...job, start: [1, 7, 4][i], machine: 0 }));
  const state = { manual: true, machines: '1', maintenance: false }, before = structuredClone(placements);
  const walk = walkthroughs.laundry({ state, inspection: { jobs, placements } });
  assert.match(walk.steps[1].text, /Your chosen starts already fit/);
  assert.match(walk.steps[2].title, /Keep a schedule/);
  assert.ok(walk.steps[1].visual.includes('x="383"'));
  assert.ok(walk.steps[2].visual.includes('x="383"'));
  assert.deepEqual(placements, before);
  placements[0].start = 7;
  const conflict = walkthroughs.laundry({ state, inspection: { jobs, placements } });
  assert.match(conflict.steps[1].text, /chosen washes breaks/);
  assert.match(conflict.steps[2].title, /Move washes/);
});

test('Finished games stop branching; shallow search admits the unchecked reply', () => {
  const terminal = walkthroughs['board-game']({ state: { board: ['X', 'X', 'X', 'O', 'O', '', '', '', ''], pending: false, depth: 9 } });
  assert.match(terminal.steps[1].text, /X has three marks in a line/);
  assert.match(terminal.steps[2].text, /no next move/);
  const limited = walkthroughs['board-game']({ state: { board: ['X', '', '', '', '', '', '', '', ''], pending: true, depth: 1 } });
  assert.match(limited.steps[2].text, /has not checked what X might do next/);
  assert.match(limited.steps[3].text, /can miss a danger/);
});
