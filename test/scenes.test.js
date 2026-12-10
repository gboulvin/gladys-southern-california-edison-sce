import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { touDPrime } from '../src/devices/touDPrime.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { normalizeConfig } from '../src/config.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const config = normalizeConfig();
const keysOf = (list) => (list ?? []).map((entry) => entry.key);

test('get_current_rate returns only declared outputs, and publishes the rate', async () => {
  const gladys = createFakeGladys();
  const outputs = await SCENE_ACTIONS.get_current_rate(gladys, { fields: {}, config });
  const declared = keysOf(manifest.scene_actions.find((a) => a.key === 'get_current_rate').outputs);
  assert.deepEqual(Object.keys(outputs).sort(), [...declared].sort());
  assert.equal(typeof outputs.is_peak, 'boolean');
  assert.ok(gladys.fake.states.length > 0);
});

test('trigger data only carries declared keys, as primitives', async () => {
  for (const key of touDPrime.sceneTriggers) {
    const trigger = manifest.scene_triggers.find((t) => t.key === key);
    assert.ok(trigger.fields.length > 0 && trigger.variables.length > 0);
  }
  const gladys = createFakeGladys();
  // Poll an off-peak instant then a peak one to force a transition.
  const { resetPeakTracking } = await import('../src/devices/touDPrime.js');
  resetPeakTracking();
  await touDPrime.onPoll(gladys, config, new Date(Date.UTC(2026, 6, 15, 22, 0)));
  await touDPrime.onPoll(gladys, config, new Date(Date.UTC(2026, 6, 15, 23, 0)));
  const [{ key, data }] = gladys.fake.sceneEvents;
  const trigger = manifest.scene_triggers.find((t) => t.key === key);
  const declared = [...keysOf(trigger.fields), ...keysOf(trigger.variables)];
  for (const [k, v] of Object.entries(data)) {
    assert.ok(declared.includes(k), `data.${k} is not declared`);
    assert.notEqual(typeof v, 'object');
  }
});
