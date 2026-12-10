import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, DEFAULT_CONFIG } from '../src/config.js';

test('normalizeConfig returns the defaults when called with no argument', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig keeps user values and coerces numeric strings', () => {
  const config = normalizeConfig({ on_peak_rate: '0.61', off_peak_rate: 0.33 });
  assert.equal(config.on_peak_rate, 0.61);
  assert.equal(config.off_peak_rate, 0.33);
  assert.equal(config.super_off_peak_rate, DEFAULT_CONFIG.super_off_peak_rate);
});

test('normalizeConfig falls back to the default on an invalid or negative price', () => {
  const config = normalizeConfig({ on_peak_rate: 'abc', off_peak_rate: -1 });
  assert.equal(config.on_peak_rate, DEFAULT_CONFIG.on_peak_rate);
  assert.equal(config.off_peak_rate, DEFAULT_CONFIG.off_peak_rate);
});
