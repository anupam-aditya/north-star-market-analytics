export interface PriceData {
  t: string; // ISO UTC timestamp
  p: number; // price
}

export interface AssetData {
  symbol: string;
  name: string;
  lastPrice: number;
  lastUpdate: string; // ISO UTC timestamp
  data: PriceData[];
  currency: string;
}

export interface KPIReturn {
  horizon: string;
  return: number;
  period: string;
}

export interface AssetConfig {
  symbol: string;
  name: string;
  displayName: string;
  currency: string;
  isMetal: boolean;
}

export const ASSET_CONFIGS: AssetConfig[] = [
  {
    symbol: 'GC=F',
    name: 'Gold',
    displayName: 'Gold',
    currency: 'USD',
    isMetal: true,
  },
  {
    symbol: 'SI=F',
    name: 'Silver',
    displayName: 'Silver',
    currency: 'USD',
    isMetal: true,
  },
  {
    symbol: 'RELIANCE.NS',
    name: 'Reliance Industries',
    displayName: 'Reliance',
    currency: 'INR',
    isMetal: false,
  },
  {
    symbol: 'TATAMOTORS.NS',
    name: 'Tata Motors',
    displayName: 'Tata Motors',
    currency: 'INR',
    isMetal: false,
  },
  {
    symbol: 'INDIGO.NS',
    name: 'InterGlobe Aviation',
    displayName: 'Indigo',
    currency: 'INR',
    isMetal: false,
  },
];

export const USDINR_SYMBOL = 'USDINR=X';
