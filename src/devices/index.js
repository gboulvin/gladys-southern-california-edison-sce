// Device registry. Each device lives in its own file and exposes: key,
// deviceExternalId(gladys), buildDevice(gladys, config), and optionally
// onPoll, actions (manifest action handlers) and sceneTriggers (the manifest
// `scene_triggers` keys it fires).

import { touDPrime } from './touDPrime.js';

export const DEVICE_BLUEPRINTS = [touDPrime];

// Every scene trigger key the devices fire: each must be declared in the manifest.
export const SCENE_TRIGGER_KEYS = DEVICE_BLUEPRINTS.flatMap((bp) => bp.sceneTriggers ?? []);

export function buildDiscoveredDevices(gladys, config) {
  return DEVICE_BLUEPRINTS.map((bp) => bp.buildDevice(gladys, config));
}

export function findBlueprintByDevice(gladys, device) {
  return DEVICE_BLUEPRINTS.find((bp) => bp.deviceExternalId(gladys) === device.external_id);
}
