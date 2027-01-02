// Preços médios de revenda por estado — ANP (SHPC), referência: nov de 2026
// Fonte: gov.br/anp · Produto: GASOLINA COMUM e ETANOL HIDRATADO (R$/L)
// Recurso: Novembro de 2026
// Atualizado em: 2026-11-30

export const FUEL_PRICES_UPDATED = 'nov de 2026';

export const FUEL_PRICES_BY_STATE: Record<string, { gasoline: number; ethanol: number }> = {
  AC: { gasoline: 7.42, ethanol: 5.08 },
  AL: { gasoline: 6.67, ethanol: 4.96 },
  AM: { gasoline: 7.04, ethanol: 4.92 },
  AP: { gasoline: 6.39, ethanol: 5.59 },
  BA: { gasoline: 6.71, ethanol: 4.62 },
  CE: { gasoline: 6.84, ethanol: 5.13 },
  DF: { gasoline: 6.54, ethanol: 4.48 },
  ES: { gasoline: 6.49, ethanol: 4.89 },
  GO: { gasoline: 6.50, ethanol: 4.25 },
  MA: { gasoline: 6.48, ethanol: 5.09 },
  MG: { gasoline: 6.33, ethanol: 4.34 },
  MS: { gasoline: 6.55, ethanol: 4.15 },
  MT: { gasoline: 6.74, ethanol: 4.11 },
  PA: { gasoline: 6.65, ethanol: 4.80 },
  PB: { gasoline: 6.29, ethanol: 4.58 },
  PE: { gasoline: 6.70, ethanol: 4.79 },
  PI: { gasoline: 6.51, ethanol: 4.82 },
  PR: { gasoline: 6.52, ethanol: 4.32 },
  RJ: { gasoline: 6.64, ethanol: 4.91 },
  RN: { gasoline: 6.44, ethanol: 4.98 },
  RO: { gasoline: 7.40, ethanol: 5.18 },
  RR: { gasoline: 7.57, ethanol: 5.38 },
  RS: { gasoline: 6.20, ethanol: 4.79 },
  SC: { gasoline: 6.33, ethanol: 4.63 },
  SE: { gasoline: 6.89, ethanol: 5.16 },
  SP: { gasoline: 6.38, ethanol: 4.12 },
  TO: { gasoline: 6.82, ethanol: 4.92 },
};

export function getDefaultFuelPrice(state: string, fuelType: 'gasoline' | 'ethanol'): number {
  const prices = FUEL_PRICES_BY_STATE[state] ?? FUEL_PRICES_BY_STATE['SP'];
  return prices[fuelType];
}
