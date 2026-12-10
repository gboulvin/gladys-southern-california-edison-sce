import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PERIODS, SEASONS, periodAt, seasonAt, snapshot } from '../src/tariff.js';
import { normalizeConfig } from '../src/config.js';

const config = normalizeConfig();
// Pacific time is UTC-7 in summer (PDT) and UTC-8 in winter (PST).
const summer = (hour) => new Date(Date.UTC(2026, 6, 15, hour + 7, 0));
const winter = (hour) => new Date(Date.UTC(2026, 0, 15, hour + 8, 0));

test('seasons: summer is June to September', () => {
  assert.equal(seasonAt(summer(12)), SEASONS.SUMMER);
  assert.equal(seasonAt(winter(12)), SEASONS.WINTER);
});

test('on-peak is 4-9 pm in both seasons', () => {
  for (const at of [summer, winter]) {
    assert.equal(periodAt(at(16)), PERIODS.ON_PEAK);
    assert.equal(periodAt(at(20)), PERIODS.ON_PEAK);
    assert.equal(periodAt(at(21)), PERIODS.OFF_PEAK);
    assert.equal(periodAt(at(15)) === PERIODS.ON_PEAK, false);
  }
});

test('super-off-peak is 8 am-4 pm in winter only', () => {
  assert.equal(periodAt(winter(8)), PERIODS.SUPER_OFF_PEAK);
  assert.equal(periodAt(winter(15)), PERIODS.SUPER_OFF_PEAK);
  assert.equal(periodAt(winter(7)), PERIODS.OFF_PEAK);
  assert.equal(periodAt(summer(12)), PERIODS.OFF_PEAK);
});

test('snapshot counts the minutes to the next peak and to its end', () => {
  const before = snapshot(new Date(summer(14).getTime() + 30 * 60_000), config);
  assert.equal(before.isPeak, false);
  assert.equal(before.minutesToNextPeak, 90);
  assert.equal(before.price, config.off_peak_rate);

  const during = snapshot(summer(18), config);
  assert.equal(during.isPeak, true);
  assert.equal(during.minutesToPeakEnd, 180);
  assert.equal(during.price, config.on_peak_rate);

  // After the peak, the next one is tomorrow 4 pm.
  assert.equal(snapshot(summer(22), config).minutesToNextPeak, 18 * 60);
});
