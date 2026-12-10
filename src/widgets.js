// Dashboard widget: current SCE rate, peak countdown and a refresh shortcut.

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  WIDGET_COLORS,
} from '@gladysassistant/integration-sdk';
import { touDPrime, refreshRate } from './devices/touDPrime.js';
import { PERIODS, snapshot } from './tariff.js';

const logger = createLogger({ name: 'widgets' });

export const RATE_STATUS_WIDGET = 'rate_status';
const ACTIONS = { REFRESH: 'refresh' };

const PERIOD_LABELS = {
  [PERIODS.ON_PEAK]: {
    value: { en: 'On-peak', fr: 'Pointe', de: 'Spitzenzeit', es: 'Hora punta' },
    color: WIDGET_COLORS.DANGER,
  },
  [PERIODS.OFF_PEAK]: {
    value: { en: 'Off-peak', fr: 'Heures creuses', de: 'Nebenzeit', es: 'Fuera de punta' },
    color: WIDGET_COLORS.INFO,
  },
  [PERIODS.SUPER_OFF_PEAK]: {
    value: {
      en: 'Super off-peak',
      fr: 'Très creuses',
      de: 'Sehr günstige Zeit',
      es: 'Súper valle',
    },
    color: WIDGET_COLORS.SUCCESS,
  },
};

function hhmm(minutes) {
  return `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, '0')} min`;
}

export const WIDGETS = {
  [RATE_STATUS_WIDGET]: {
    async get(gladys, { config }) {
      logger.debug(`onWidgetGet <- ${RATE_STATUS_WIDGET}`);
      const c = snapshot(new Date(), config);
      const priceFeature = touDPrime
        .buildDevice(gladys, config)
        .features.find((f) => f.category === DEVICE_FEATURE_CATEGORIES.ENERGY_SENSOR);
      const countdown = c.isPeak
        ? {
            label: {
              en: 'Peak ends in',
              fr: 'Fin de la pointe',
              de: 'Spitze endet in',
              es: 'Fin de la punta',
            },
            value: hhmm(c.minutesToPeakEnd),
          }
        : {
            label: {
              en: 'Next peak in',
              fr: 'Prochaine pointe',
              de: 'Nächste Spitze in',
              es: 'Próxima punta en',
            },
            value: hhmm(c.minutesToNextPeak),
          };
      return {
        // The period changes on the hour at most: a short TTL keeps it fresh.
        ttl_seconds: 60,
        components: [
          {
            type: 'value',
            label: { en: 'Price', fr: 'Prix', de: 'Preis', es: 'Precio' },
            icon: 'zap',
            device_feature: priceFeature.external_id,
          },
          {
            type: 'status',
            items: [
              {
                label: {
                  en: 'Rate period',
                  fr: 'Période tarifaire',
                  de: 'Tarifzeit',
                  es: 'Periodo tarifario',
                },
                icon: 'clock',
                ...PERIOD_LABELS[c.period],
              },
              { ...countdown, icon: 'alert-triangle', color: WIDGET_COLORS.NEUTRAL },
            ],
          },
          {
            type: 'button',
            label: { en: 'Refresh', fr: 'Actualiser', de: 'Aktualisieren', es: 'Actualizar' },
            icon: 'refresh-cw',
            style: 'secondary',
            action: { key: ACTIONS.REFRESH, params: {} },
          },
        ],
      };
    },

    async action(gladys, { actionKey, config }) {
      logger.info(`onWidgetAction <- ${RATE_STATUS_WIDGET}.${actionKey}`);
      if (actionKey === ACTIONS.REFRESH) {
        await refreshRate(gladys, config);
        return {
          en: 'Rate refreshed.',
          fr: 'Tarif actualisé.',
          de: 'Tarif aktualisiert.',
          es: 'Tarifa actualizada.',
        };
      }
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
