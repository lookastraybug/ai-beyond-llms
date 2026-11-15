import test from 'node:test';
import assert from 'node:assert/strict';
import { Demo } from '../dist/core.js';

test('Editing a playing example keeps the new input when stopping playback renders old controls', () => {
  for (const [type, oldValue, nextValue, expected] of [
    ['range', 0, '17', 17],
    ['checkbox', false, true, true],
    ['select', 'first', 'second', 'second'],
  ]) {
    const root = { addEventListener() {}, removeEventListener() {} };
    const demo = new Demo(root, { value: oldValue }, undefined, () => '');
    const control = {
      dataset: { param: 'value' }, type,
      tagName: type === 'select' ? 'SELECT' : 'INPUT',
      value: nextValue, checked: nextValue,
      closest: selector => selector === '[data-param]' ? control : null,
    };
    demo.render = () => { control.value = demo.state.value; control.checked = demo.state.value; };
    demo.stopPlayback = () => demo.render();
    demo.handleEvent({ type: type === 'select' ? 'change' : 'input', target: control });
    assert.equal(demo.state.value, expected);
    assert.deepEqual(demo.history, [{ value: oldValue }]);
    demo.undo();
    assert.equal(demo.state.value, oldValue);
  }
});
