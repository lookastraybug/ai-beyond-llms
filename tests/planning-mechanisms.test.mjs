import test from 'node:test';
import assert from 'node:assert/strict';
import { mechanisms } from '../dist/mechanisms/planning.js';
import { trainThermostat, trainGrid } from '../dist/models.js';

test('Thermostat reveals the learned values that actually choose each action', () => {
  for (const cost of [0, 2, 8]) {
    const model = trainThermostat(cost);
    for (let period = 0; period < 12; period++) {
      const before = period ? model.temperatures[period - 1] : 17;
      const values = model.Q[period * 17 + before - 12];
      assert.equal(model.actions[period], values.indexOf(Math.max(...values)));
      const html = mechanisms.temperature({ state: { cost, period: String(period) }, model });
      for (const value of values) assert.ok(html.includes(String(Number(value.toFixed(2)))));
      assert.ok(!/NaN|undefined|Infinity/.test(html));
    }
  }
});

test('Inspecting a learned grid reveals actual Q values without changing the demo', () => {
  const state = { episodes: 300, goal: '24', penalty: 7, walls: [7, 12, 17], trained: 0, move: 0 };
  const answer = trainGrid({ episodes: 300, goal: 24, hazardCost: 7, walls: state.walls, hazards: [], seed: 3 });
  const before = structuredClone(state), d = { state, answer };
  const html = mechanisms.vacuum(d, 'cell:6');
  for (const value of answer.Q[6]) assert.ok(html.includes(String(Number(value.toFixed(2)))));
  assert.deepEqual(state, before);
  assert.match(mechanisms.vacuum(d, 'cell:7'), /Learned values at 1,1/);
});

test('Empty and impossible packing states remain truthful and finite', () => {
  assert.match(mechanisms.suitcase({ state: { width: 6, rotate: true, items: [] } }), /No items selected/);
  const html = mechanisms['small-room']({ state: { sofa: 7, door: 3, rotate: false } });
  assert.match(html, /No arrangement fits/);
  assert.doesNotMatch(html, /NaN|undefined|Infinity/);
});

test('Finished games stop branching; shallow search does not claim a draw', () => {
  const terminal = mechanisms['board-game']({ state: { board: ['X', 'X', 'X', 'O', 'O', '', '', '', ''], pending: false, depth: 9 } });
  assert.match(terminal, /X has three in a line/);
  assert.doesNotMatch(terminal, /data-inspect/);
  const limited = mechanisms['board-game']({ state: { board: ['X', '', '', '', '', '', '', '', ''], pending: true, depth: 1 } });
  assert.match(limited, /Unproven/);
  assert.doesNotMatch(limited, />Draw</);
});
