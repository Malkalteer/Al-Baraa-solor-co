import type { Appliance, Pricing, SystemEstimate } from '../types';

export const APPLIANCE_PRESETS: Appliance[] = [
  { name: 'إنارة LED (لمبة)', watts: 12, qty: 10, hoursDay: 2, hoursNight: 5 },
  { name: 'براد', watts: 200, qty: 1, hoursDay: 10, hoursNight: 8 },
  { name: 'غسالة أوتوماتيك', watts: 500, qty: 1, hoursDay: 1.5, hoursNight: 0 },
  { name: 'تلفاز', watts: 100, qty: 1, hoursDay: 3, hoursNight: 3 },
  { name: 'راوتر إنترنت', watts: 12, qty: 1, hoursDay: 12, hoursNight: 12 },
  { name: 'مروحة', watts: 60, qty: 2, hoursDay: 4, hoursNight: 4 },
  { name: 'مكيف 1 طن (إنفرتر)', watts: 1000, qty: 1, hoursDay: 5, hoursNight: 2 },
  { name: 'مكيف 2 طن (إنفرتر)', watts: 1800, qty: 1, hoursDay: 5, hoursNight: 2 },
  { name: 'سخان مياه كهربائي', watts: 2000, qty: 1, hoursDay: 1.5, hoursNight: 0 },
  { name: 'مضخة مياه منزلية', watts: 750, qty: 1, hoursDay: 0.5, hoursNight: 0 },
  { name: 'غطاس 3 حصان', watts: 2200, qty: 1, hoursDay: 6, hoursNight: 0 },
  { name: 'غطاس 10 حصان', watts: 7500, qty: 1, hoursDay: 6, hoursNight: 0 },
  { name: 'كمبيوتر / لابتوب', watts: 150, qty: 1, hoursDay: 4, hoursNight: 2 },
  { name: 'مكواة', watts: 1000, qty: 1, hoursDay: 0.3, hoursNight: 0 },
  { name: 'ميكروويف', watts: 1000, qty: 1, hoursDay: 0.3, hoursNight: 0 },
  { name: 'فريزر', watts: 250, qty: 1, hoursDay: 10, hoursNight: 8 },
];

export const DEFAULT_APPLIANCES: Appliance[] = APPLIANCE_PRESETS.slice(0, 5).map((a) => ({ ...a }));

// hybrid inverters below 3 kW rarely cope with motor surges (washing machine, pump)
const INVERTER_SIZES = [3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 80, 100];

export const DEFAULT_PRICING: Pricing = {
  usdToSyp: 11000, gridTariffSyp: 750, panelWatt: 620, panelPriceUsd: 75, inverterPricePerKwUsd: 130,
  batteryPricePerKwhUsd: 160, installationPercent: 12, sunHours: 5.5, systemEfficiency: 0.8, batteryDoD: 0.9,
  showEstimatedPrice: true,
};

export function estimateFromAppliances(list: Appliance[], pricing: Pricing): SystemEstimate {
  const p = { ...DEFAULT_PRICING, ...pricing };
  const valid = list.filter((a) => a.watts > 0 && a.qty > 0);
  const dailyWh = valid.reduce((s, a) => s + a.watts * a.qty * (a.hoursDay + a.hoursNight), 0);
  const nightWh = valid.reduce((s, a) => s + a.watts * a.qty * a.hoursNight, 0);
  // assume ~70% of loads run at the same moment
  const peakW = valid.reduce((s, a) => s + a.watts * a.qty, 0) * 0.7;
  return buildEstimate(dailyWh, nightWh, peakW, p);
}

export function estimateFromMonthly(monthlyKwh: number, pricing: Pricing, nightShare = 0.4): SystemEstimate {
  const p = { ...DEFAULT_PRICING, ...pricing };
  const dailyWh = (monthlyKwh * 1000) / 30;
  // rough peak: average load × 3
  const peakW = (dailyWh / 24) * 3;
  return buildEstimate(dailyWh, dailyWh * nightShare, peakW, p);
}

function buildEstimate(dailyWh: number, nightWh: number, peakW: number, p: Pricing): SystemEstimate {
  if (dailyWh <= 0) {
    return { dailyKwh: 0, nightKwh: 0, peakW: 0, panels: 0, panelWatt: p.panelWatt, pvKw: 0, inverterKw: 0, batteryKwh: 0, estimatedCostUsd: 0, costMinUsd: 0, costMaxUsd: 0, monthlySavingsSyp: 0, paybackMonths: 0 };
  }
  const requiredPvWh = dailyWh / (p.systemEfficiency || 0.8);
  const panels = Math.max(1, Math.ceil(requiredPvWh / ((p.sunHours || 5) * p.panelWatt)));
  const pvKw = (panels * p.panelWatt) / 1000;
  const minInverter = Math.max((peakW * 1.25) / 1000, pvKw * 0.8);
  const inverterKw = INVERTER_SIZES.find((s) => s >= minInverter) ?? Math.ceil(minInverter);
  const batteryRaw = nightWh / 1000 / (p.batteryDoD || 0.9);
  const batteryKwh = batteryRaw > 0 ? Math.ceil(batteryRaw / 2.5) * 2.5 : 0;

  const equipment = panels * p.panelPriceUsd + inverterKw * p.inverterPricePerKwUsd + batteryKwh * p.batteryPricePerKwhUsd;
  const estimatedCostUsd = Math.round((equipment * (1 + p.installationPercent / 100)) / 10) * 10;
  const monthlySavingsSyp = ((dailyWh * 30) / 1000) * p.gridTariffSyp;
  const paybackMonths = monthlySavingsSyp > 0 ? Math.ceil((estimatedCostUsd * p.usdToSyp) / monthlySavingsSyp) : 0;

  return {
    dailyKwh: +(dailyWh / 1000).toFixed(2),
    nightKwh: +(nightWh / 1000).toFixed(2),
    peakW: Math.round(peakW),
    panels,
    panelWatt: p.panelWatt,
    pvKw: +pvKw.toFixed(2),
    inverterKw,
    batteryKwh,
    estimatedCostUsd,
    costMinUsd: Math.round((estimatedCostUsd * 0.9) / 10) * 10,
    costMaxUsd: Math.round((estimatedCostUsd * 1.12) / 10) * 10,
    monthlySavingsSyp: Math.round(monthlySavingsSyp),
    paybackMonths,
  };
}
