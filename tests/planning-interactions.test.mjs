import test from 'node:test';
import assert from 'node:assert/strict';
import { routeTrace, deliveryPoints, scheduleProblems, replyOptions, thermostatDecision } from '../dist/demos/planning.js';
import { astar, travellingSalesman, routeLength, minimaxMove, trainThermostat } from '../dist/models.js';

test('The displayed A* trace agrees with the computed route search', () => {
  for (const walls of [[], [1, 8], [10, 18, 26, 34, 36, 37], [3, 11, 19, 27, 35]]) {
    const answer = astar(8, 6, walls), trace = routeTrace(8, 6, walls);
    assert.deepEqual(trace.map(s => s.current), answer.visited);
    for (const frame of trace) {
      assert.ok(!walls.includes(frame.current));
      assert.ok(frame.frontier.every(n => !walls.includes(n)));
      assert.ok(frame.remaining >= 0);
    }
    if (answer.path.length) assert.equal(trace.at(-1).travelled, answer.path.length - 1);
  }
  assert.deepEqual(routeTrace(8, 6, [0]), []);
});

test('Delivery comparisons include every stop and the return trip', () => {
  for (const stops of [3, 5, 7]) {
    const points = deliveryPoints(stops, 3), answer = travellingSalesman(points);
    const manual = [0, ...Array.from({ length: stops }, (_, i) => i + 1), 0];
    assert.ok(answer.cost <= routeLength(points, manual) + 1e-10);
    assert.equal(answer.order.at(-1), 0);
    assert.deepEqual([...new Set(answer.order)].sort(), points.map((_, i) => i));
  }
});

test('Manual laundry conflicts distinguish time windows, maintenance, and machine overlap', () => {
  const jobs = [{ name: 'Alex', duration: 3, earliest: 1, latest: 10 }, { name: 'Sam', duration: 2, earliest: 3, latest: 9 }];
  const clash = jobs.map((job, i) => ({ ...job, start: i ? 3 : 1, machine: 0 }));
  assert.match(scheduleProblems(jobs, clash, 1, [4])[0], /maintenance/);
  assert.ok(scheduleProblems(jobs, clash, 1, []).some(p => p.includes('same time')));
  assert.deepEqual(scheduleProblems(jobs, [{ ...clash[0] }, { ...clash[1], machine: 1 }], 2, []), []);
  assert.ok(scheduleProblems(jobs, [{ ...clash[0], start: 0 }], 1, []).some(p => p.includes('available time')));
});

test('The inspected game replies choose the same move as the opponent', () => {
  const boards = [
    ['X', '', '', '', '', '', '', '', ''],
    ['X', 'X', '', 'O', '', '', '', '', ''],
    ['X', '', '', '', 'O', '', '', '', 'X'],
    ['X', 'O', 'X', '', 'O', '', '', 'X', ''],
  ];
  for (const board of boards) for (const depth of [1, 2, 5, 9]) {
    const inspected = replyOptions(board, depth), opponent = minimaxMove(board, depth);
    assert.equal(inspected.options[0].move, opponent.move);
    assert.equal(inspected.examined, opponent.visited);
  }
  assert.equal(replyOptions(['X', 'X', '', 'O', '', '', '', '', ''], 9).options[0].move, 2);
});

test('Thermostat inspection reconstructs each real action and compares from the same temperature', () => {
  for (const cost of [0, 2, 8]) {
    const model = trainThermostat(cost);
    for (let period = 0; period < 12; period++) {
      const chosen = thermostatDecision(model, period, cost), other = thermostatDecision(model, period, cost, true);
      assert.equal(chosen.after, model.temperatures[period]);
      assert.equal(chosen.on, model.actions[period]);
      assert.equal(chosen.before, other.before);
      assert.notEqual(chosen.on, other.on);
      assert.equal(chosen.score, -chosen.error - chosen.energy);
    }
  }
});
