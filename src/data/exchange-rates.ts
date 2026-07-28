export interface ExchangeRate {
  id: string;
  date: string;
  rateVesPerUsd: number;
  source: string;
}

export const exchangeRates: ExchangeRate[] = [
  { id: 'er-1', date: '2026-06-19', rateVesPerUsd: 607.39, source: 'BCV' },
  { id: 'er-2', date: '2026-06-18', rateVesPerUsd: 605.82, source: 'BCV' },
  { id: 'er-3', date: '2026-06-17', rateVesPerUsd: 604.15, source: 'BCV' },
];

export function getCurrentRate(): ExchangeRate {
  return exchangeRates[0];
}
