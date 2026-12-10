// Integration configuration: defaults and normalization of what the user filled
// in. Defaults MUST stay consistent with the manifest `config_schema` defaults.

// Approximate TOU-D-PRIME prices in USD/kWh: SCE revises them, the user adjusts.
export const DEFAULT_CONFIG = {
  on_peak_rate: 0.5,
  off_peak_rate: 0.3,
  super_off_peak_rate: 0.2,
};

const rate = (value, fallback) => {
  const n = Number(value ?? fallback);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

export function normalizeConfig(raw = {}) {
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    on_peak_rate: rate(raw.on_peak_rate, DEFAULT_CONFIG.on_peak_rate),
    off_peak_rate: rate(raw.off_peak_rate, DEFAULT_CONFIG.off_peak_rate),
    super_off_peak_rate: rate(raw.super_off_peak_rate, DEFAULT_CONFIG.super_off_peak_rate),
  };
}
