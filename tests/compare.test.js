const test = require('node:test');
const assert = require('node:assert/strict');
const { startCompare, wipeAt } = require('../compare.js');

const box = { left: 100, width: 800 };

test('the divider sits under the pointer', () => {
  assert.equal(wipeAt(100, box), 0);
  assert.equal(wipeAt(300, box), 25);
  assert.equal(wipeAt(900, box), 100);
});

test('the divider stays inside the picture', () => {
  assert.equal(wipeAt(20, box), 0);
  assert.equal(wipeAt(2000, box), 100);
});

test('a comparison without scene buttons still follows the mouse', () => {
  const listeners = {};
  const styles = {};
  const viewer = {
    style: { setProperty: (name, value) => { styles[name] = value; } },
    addEventListener: (type, listener) => { listeners[type] = listener; },
    getBoundingClientRect: () => box,
  };
  const wipe = { addEventListener() {} };
  const parts = { '.viewer': viewer, '.wipe': wipe };
  startCompare({ dataset: {}, querySelector: (name) => parts[name] ?? null, querySelectorAll: () => [] });
  listeners.pointermove({ pointerType: 'mouse', clientX: 300 });
  assert.equal(styles['--wipe'], '25%');
});
