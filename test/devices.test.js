import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { DEVICE_BLUEPRINTS, buildDiscoveredDevices } from '../src/devices/index.js';
import {
  PEAK_ENDED_TRIGGER,
  PEAK_STARTED_TRIGGER,
  resetPeakTracking,
  touDPrime,
} from '../src/devices/touDPrime.js';
import { normalizeConfig } from '../src/config.js';

const config = normalizeConfig();
const at = (hour, minute = 0) => new Date(Date.UTC(2026, 6, 15, hour + 7, minute));

test('Gladys accepts the discovery payload', async () => {
  const gladys = createFakeGladys();
  await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, config));
  assert.equal(gladys.fake.discoveredDevices.length, DEVICE_BLUEPRINTS.length);
});

test('every feature carries the columns Gladys needs to create it', () => {
  const gladys = createFakeGladys();
  for (const device of buildDiscoveredDevices(gladys, config)) {
    for (const feature of device.features) {
      for (const key of ['name', 'min', 'max', 'read_only', 'has_feedback']) {
        assert.notEqual(feature[key], undefined, `${feature.external_id}: ${key} is missing`);
      }
      assert.ok(feature.min <= feature.max);
    }
  }
});

test('a poll publishes price, period, peak flag and countdown', async () => {
  resetPeakTracking();
  const gladys = createFakeGladys();
  await touDPrime.onPoll(gladys, config, at(18));
  const states = Object.fromEntries(
    gladys.fake.states.map((s) => [s.device_feature_external_id.split(':').pop(), s.state]),
  );
  assert.equal(states.price, config.on_peak_rate);
  assert.equal(states.period, 2);
  assert.equal(states.peak, 1);
  assert.equal(states['minutes-to-peak'], 0);
});

test('triggers fire once per transition, never on the first poll', async () => {
  resetPeakTracking();
  const gladys = createFakeGladys();
  await touDPrime.onPoll(gladys, config, at(15));
  await touDPrime.onPoll(gladys, config, at(15, 30));
  assert.equal(gladys.fake.sceneEvents.length, 0, 'no event without a transition');

  await touDPrime.onPoll(gladys, config, at(16));
  await touDPrime.onPoll(gladys, config, at(16, 1));
  assert.equal(gladys.fake.sceneEvents.length, 1);
  assert.equal(gladys.fake.sceneEvents[0].key, PEAK_STARTED_TRIGGER);
  assert.equal(gladys.fake.sceneEvents[0].data.season, 'summer');
  assert.equal(gladys.fake.sceneEvents[0].data.price, config.on_peak_rate);

  await touDPrime.onPoll(gladys, config, at(21));
  assert.equal(gladys.fake.sceneEvents.length, 2);
  assert.equal(gladys.fake.sceneEvents[1].key, PEAK_ENDED_TRIGGER);
});

test('the show_rate action answers in four languages', async () => {
  resetPeakTracking();
  const gladys = createFakeGladys();
  const message = await touDPrime.actions.show_rate(gladys, { config });
  for (const lang of ['en', 'fr', 'de', 'es']) assert.ok(message[lang]);
});
