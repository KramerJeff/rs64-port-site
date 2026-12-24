const test = require('node:test');
const assert = require('node:assert/strict');
const { waveHeight, originalHeight, newHeight } = require('../waves.js');

test('waves follow the port formula and repeat every eight points', () => {
  assert.ok(Math.abs(waveHeight(2, 2, 0, 0, 3) - 3) < 1e-9);
  assert.ok(Math.abs(waveHeight(1, 3, 0.4, 0.2, 3) - waveHeight(9, 11, 0.4, 0.2, 3)) < 1e-9);
});

test('original heights are whole numbers and new ones are sixteenths', () => {
  for (const height of [-2.71, -0.4, 0.03, 1.49, 2.9]) {
    assert.ok(Number.isInteger(originalHeight(height)));
    assert.ok(Number.isInteger(newHeight(height) * 16));
    assert.ok(Math.abs(newHeight(height) - height) <= 1 / 32);
  }
});
