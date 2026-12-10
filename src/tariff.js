// -----------------------------------------------------------------------------
// SCE TOU-D-PRIME rate plan, computed locally from the published schedule.
//
// Schedule (every day of the week, Pacific time):
//   - on-peak          : 16:00 -> 21:00, all year (the "peak events");
//   - super-off-peak   : 08:00 -> 16:00, October to May only;
//   - off-peak         : every other hour.
// Summer is June to September. Prices are USD/kWh and come from the config:
// SCE revises them often, so the user keeps them current.
// -----------------------------------------------------------------------------

export const TIME_ZONE = 'America/Los_Angeles';

export const PERIODS = {
  SUPER_OFF_PEAK: 'super_off_peak',
  OFF_PEAK: 'off_peak',
  ON_PEAK: 'on_peak',
};
export const SEASONS = { SUMMER: 'summer', WINTER: 'winter' };

// Numeric code of each period, published as the "period" feature.
export const PERIOD_CODES = { super_off_peak: 0, off_peak: 1, on_peak: 2 };

export const PEAK_START_HOUR = 16;
export const PEAK_END_HOUR = 21;

const HOUR_MS = 3_600_000;

const formatter = new Intl.DateTimeFormat('en-US', {
  timeZone: TIME_ZONE,
  month: 'numeric',
  hour: 'numeric',
  hourCycle: 'h23',
});

/** Month (1-12) and hour (0-23) on the wall clock of Southern California. */
function wallClock(date) {
  const parts = Object.fromEntries(formatter.formatToParts(date).map((p) => [p.type, p.value]));
  return { month: Number(parts.month), hour: Number(parts.hour) };
}

export function seasonAt(date) {
  const { month } = wallClock(date);
  return month >= 6 && month <= 9 ? SEASONS.SUMMER : SEASONS.WINTER;
}

export function periodAt(date) {
  const { hour } = wallClock(date);
  if (hour >= PEAK_START_HOUR && hour < PEAK_END_HOUR) {
    return PERIODS.ON_PEAK;
  }
  if (seasonAt(date) === SEASONS.WINTER && hour >= 8 && hour < PEAK_START_HOUR) {
    return PERIODS.SUPER_OFF_PEAK;
  }
  return PERIODS.OFF_PEAK;
}

export function priceFor(period, config) {
  if (period === PERIODS.ON_PEAK) return config.on_peak_rate;
  if (period === PERIODS.SUPER_OFF_PEAK) return config.super_off_peak_rate;
  return config.off_peak_rate;
}

/**
 * Minutes until the first whole hour where `predicate(period)` holds. Offsets
 * of the zone are whole hours, so UTC hours are wall-clock hours too.
 * Returns null if it never happens within two days.
 */
function minutesUntil(date, predicate) {
  const firstHour = Math.floor(date.getTime() / HOUR_MS) * HOUR_MS + HOUR_MS;
  for (let i = 0; i < 48; i += 1) {
    const at = new Date(firstHour + i * HOUR_MS);
    if (predicate(periodAt(at))) {
      return Math.round((at.getTime() - date.getTime()) / 60_000);
    }
  }
  return null;
}

/** Everything the device, scenes and widget need at a given instant. */
export function snapshot(date, config) {
  const period = periodAt(date);
  const isPeak = period === PERIODS.ON_PEAK;
  const minutesToNextPeak = isPeak ? 0 : minutesUntil(date, (p) => p === PERIODS.ON_PEAK);
  const minutesToPeakEnd = isPeak ? minutesUntil(date, (p) => p !== PERIODS.ON_PEAK) : 0;
  return {
    period,
    season: seasonAt(date),
    price: priceFor(period, config),
    isPeak,
    minutesToNextPeak,
    minutesToPeakEnd,
  };
}
