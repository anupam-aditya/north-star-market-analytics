import { PriceData, AssetData, AssetConfig, USDINR_SYMBOL } from '@/types';

interface YahooFinanceResponse {
  chart: {
    result: Array<{
      meta: {
        symbol: string;
        currency: string;
        regularMarketPrice: number;
        regularMarketTime: number;
      };
      timestamp: number[];
      indicators: {
        quote: Array<{
          close: (number | null)[];
          adjclose?: (number | null)[];
        }>;
      };
    }>;
    error?: any;
  };
}

class YahooFinanceAPI {
  private cache = new Map<string, { data: AssetData; timestamp: number }>();
  private readonly CACHE_TTL = 5 * 60 * 1000; // 5 minutes

  private async fetchFromYahoo(symbol: string, range: string = '6mo', interval: string = '1d'): Promise<AssetData> {
    const url = `/api/yahoo-finance?symbol=${encodeURIComponent(symbol)}&range=${range}&interval=${interval}`;
    
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data: YahooFinanceResponse = await response.json();
      
      if (data.chart.error) {
        throw new Error(`Yahoo Finance API error: ${JSON.stringify(data.chart.error)}`);
      }
      
      if (!data.chart.result || data.chart.result.length === 0) {
        throw new Error('No data returned from Yahoo Finance');
      }
      
      const result = data.chart.result[0];
      const meta = result.meta;
      const timestamps = result.timestamp;
      const quotes = result.indicators.quote[0];
      
      // Use adjclose if available, otherwise fall back to close
      const prices = quotes.adjclose || quotes.close;
      
      // Normalize data: filter out nulls/NaNs and convert to our format
      const normalizedData: PriceData[] = [];
      
      for (let i = 0; i < timestamps.length; i++) {
        const price = prices[i];
        if (price !== null && price !== undefined && !isNaN(price)) {
          normalizedData.push({
            t: new Date(timestamps[i] * 1000).toISOString(),
            p: price,
          });
        }
      }
      
      return {
        symbol: meta.symbol,
        name: meta.symbol,
        lastPrice: meta.regularMarketPrice,
        lastUpdate: new Date(meta.regularMarketTime * 1000).toISOString(),
        data: normalizedData,
        currency: meta.currency,
      };
    } catch (error) {
      console.error(`Error fetching data for ${symbol}:`, error);
      throw error;
    }
  }

  private getCacheKey(symbol: string, range: string, interval: string): string {
    return `${symbol}-${range}-${interval}`;
  }

  private isCacheValid(timestamp: number): boolean {
    return Date.now() - timestamp < this.CACHE_TTL;
  }

  async getAssetData(symbol: string, range: string = '6mo', interval: string = '1d'): Promise<AssetData> {
    const cacheKey = this.getCacheKey(symbol, range, interval);
    const cached = this.cache.get(cacheKey);
    
    if (cached && this.isCacheValid(cached.timestamp)) {
      return cached.data;
    }
    
    const data = await this.fetchFromYahoo(symbol, range, interval);
    this.cache.set(cacheKey, { data, timestamp: Date.now() });
    
    return data;
  }

  async getUSDINRRate(): Promise<number> {
    const data = await this.getAssetData(USDINR_SYMBOL, '1d', '1d');
    return data.lastPrice;
  }

  // Convert USD prices to INR using current exchange rate
  async convertToINR(usdPrice: number): Promise<number> {
    const usdInrRate = await this.getUSDINRRate();
    return usdPrice * usdInrRate;
  }

  // Get normalized data for comparison (rebased to 100 at start)
  normalizeData(data: PriceData[], baseIndex: number = 0): PriceData[] {
    if (data.length === 0) return [];
    
    const basePrice = data[baseIndex].p;
    return data.map(item => ({
      ...item,
      p: (item.p / basePrice) * 100,
    }));
  }

  // Calculate returns for different horizons
  calculateReturns(data: PriceData[]): { horizon: string; return: number; period: string }[] {
    if (data.length === 0) return [];
    
    const now = new Date();
    const returns = [];
    
    // Define horizon periods in days
    const horizons = [
      { name: '1D', days: 1 },
      { name: '1W', days: 7 },
      { name: '1M', days: 30 },
      { name: '3M', days: 90 },
      { name: '6M', days: 180 },
      { name: '1Y', days: 365 },
    ];
    
    for (const horizon of horizons) {
      const targetDate = new Date(now.getTime() - horizon.days * 24 * 60 * 60 * 1000);
      const currentPrice = data[data.length - 1].p;
      
      // Find the closest data point to target date
      let closestIndex = 0;
      let minDiff = Infinity;
      
      for (let i = 0; i < data.length; i++) {
        const dataDate = new Date(data[i].t);
        const diff = Math.abs(dataDate.getTime() - targetDate.getTime());
        if (diff < minDiff) {
          minDiff = diff;
          closestIndex = i;
        }
      }
      
      const pastPrice = data[closestIndex].p;
      const returnPercent = ((currentPrice - pastPrice) / pastPrice) * 100;
      
      returns.push({
        horizon: horizon.name,
        return: returnPercent,
        period: horizon.name,
      });
    }
    
    return returns;
  }
}

export const yahooFinanceAPI = new YahooFinanceAPI();
