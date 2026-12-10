// -----------------------------------------------------------------------------
// Device: the TOU-D-PRIME rate plan of Southern California Edison.
// Polled once a minute: publishes the current price, rate period, peak flag and
// the countdown to the next peak, and fires the peak scene triggers on the
// transitions (one event per transition, never per poll).
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { PERIOD_CODES, snapshot } from '../tariff.js';

const DEVICE_TYPE = 'tou-d-prime';
const logger = createLogger({ name: DEVICE_TYPE });

// Forever id: the rate plan code SCE gives to the tariff.
const PLATFORM_DEVICE_ID = 'tou-d-prime';

export const FEATURE = {
  PRICE: 'price',
  PERIOD: 'period',
  PEAK: 'peak',
  MINUTES_TO_PEAK: 'minutes-to-peak',
};

export const PEAK_STARTED_TRIGGER = 'peak_started';
export const PEAK_ENDED_TRIGGER = 'peak_ended';

// Peak flag seen by the previous poll; undefined until the first poll, which
// must not fire an event (nothing "started" while we were not looking).
let lastPeak;

export function resetPeakTracking() {
  lastPeak = undefined;
}

/**
 * Compute the snapshot, publish the states and fire the peak triggers.
 * Shared by the poll, the scene action and the configuration button.
 */
export async function refreshRate(gladys, config, now = new Date()) {
  const ids = gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
  const current = snapshot(now, config);
  await gladys.publishStates([
    { device_feature_external_id: ids.feature(FEATURE.PRICE), state: current.price },
    {
      device_feature_external_id: ids.feature(FEATURE.PERIOD),
      state: PERIOD_CODES[current.period],
    },
    { device_feature_external_id: ids.feature(FEATURE.PEAK), state: current.isPeak ? 1 : 0 },
    {
      device_feature_external_id: ids.feature(FEATURE.MINUTES_TO_PEAK),
      state: current.minutesToNextPeak,
    },
  ]);
  if (lastPeak !== undefined && lastPeak !== current.isPeak) {
    const key = current.isPeak ? PEAK_STARTED_TRIGGER : PEAK_ENDED_TRIGGER;
    logger.info(`Peak transition -> ${key}`);
    await gladys.publishSceneEvent(key, {
      season: current.season,
      price: current.price,
    });
  }
  lastPeak = current.isPeak;
  return current;
}

export const touDPrime = {
  key: DEVICE_TYPE,
  sceneTriggers: [PEAK_STARTED_TRIGGER, PEAK_ENDED_TRIGGER],

  deviceExternalId(gladys) {
    return gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID).device;
  },

  buildDevice(gladys) {
    const ids = gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
    const sensor = {
      category: DEVICE_FEATURE_CATEGORIES.ENERGY_SENSOR,
      read_only: true,
      has_feedback: false,
    };
    return {
      name: 'SCE TOU-D-PRIME',
      external_id: ids.device,
      should_poll: true,
      poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
      features: [
        {
          ...sensor,
          name: 'Electricity price',
          external_id: ids.feature(FEATURE.PRICE),
          type: DEVICE_FEATURE_TYPES.SENSOR.DECIMAL,
          unit: DEVICE_FEATURE_UNITS.DOLLAR,
          min: 0,
          max: 5,
          keep_history: true,
        },
        {
          ...sensor,
          // 0 super-off-peak, 1 off-peak, 2 on-peak.
          name: 'Rate period',
          external_id: ids.feature(FEATURE.PERIOD),
          type: DEVICE_FEATURE_TYPES.SENSOR.INTEGER,
          min: 0,
          max: 2,
          keep_history: true,
        },
        {
          ...sensor,
          name: 'Peak event',
          external_id: ids.feature(FEATURE.PEAK),
          type: DEVICE_FEATURE_TYPES.SENSOR.BINARY,
          min: 0,
          max: 1,
          keep_history: true,
        },
        {
          ...sensor,
          name: 'Minutes to next peak',
          external_id: ids.feature(FEATURE.MINUTES_TO_PEAK),
          type: DEVICE_FEATURE_TYPES.SENSOR.INTEGER,
          unit: DEVICE_FEATURE_UNITS.MINUTES,
          min: 0,
          max: 1440,
          keep_history: false,
        },
      ],
    };
  },

  actions: {
    async show_rate(gladys, { config }) {
      const c = await refreshRate(gladys, config);
      return {
        en: `Current rate: $${c.price.toFixed(2)}/kWh (${c.period.replace(/_/g, '-')}).`,
        fr: `Tarif actuel : ${c.price.toFixed(2)} $/kWh (${c.period.replace(/_/g, '-')}).`,
        de: `Aktueller Tarif: ${c.price.toFixed(2)} $/kWh (${c.period.replace(/_/g, '-')}).`,
        es: `Tarifa actual: ${c.price.toFixed(2)} $/kWh (${c.period.replace(/_/g, '-')}).`,
      };
    },
  },

  async onPoll(gladys, config, now) {
    await refreshRate(gladys, config, now);
  },
};
