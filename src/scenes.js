// Scene actions, declared in the manifest `scene_actions` and registered by
// index.js. Scene TRIGGERS are fired by the device (src/devices/touDPrime.js).

import { createLogger } from '@gladysassistant/integration-sdk';
import { refreshRate } from './devices/touDPrime.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  // Recompute the rate, publish it, and hand it to the following actions.
  async get_current_rate(gladys, { config }) {
    logger.info('Scene action get_current_rate');
    const c = await refreshRate(gladys, config);
    return {
      price: c.price,
      period: c.period,
      is_peak: c.isPeak,
      minutes_to_next_peak: c.minutesToNextPeak,
    };
  },
};
