'use client';

import { useState, useEffect } from 'react';
import { AssetData, ASSET_CONFIGS } from '@/types';
import { yahooFinanceAPI } from '@/lib/yahoo-finance';
import AssetTile from '@/components/AssetTile';
import DataBanner from '@/components/DataBanner';
import { Loader2 } from 'lucide-react';

export default function Home() {
  const [assets, setAssets] = useState<AssetData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAllAssets = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const promises = ASSET_CONFIGS.map(async (config) => {
          try {
            const data = await yahooFinanceAPI.getAssetData(config.symbol);
            // Convert USD prices to INR for metals
            if (config.isMetal) {
              const usdInrRate = await yahooFinanceAPI.getUSDINRRate();
              const convertedData = {
                ...data,
                lastPrice: data.lastPrice * usdInrRate,
                data: data.data.map(item => ({
                  ...item,
                  p: item.p * usdInrRate,
                })),
                currency: 'INR',
              };
              return convertedData;
            }
            return data;
          } catch (err) {
            console.error(`Failed to fetch ${config.symbol}:`, err);
            // Return a placeholder for failed assets
            return {
              symbol: config.symbol,
              name: config.name,
              lastPrice: 0,
              lastUpdate: new Date().toISOString(),
              data: [],
              currency: config.currency,
            };
          }
        });

        const results = await Promise.all(promises);
        setAssets(results);
      } catch (err) {
        console.error('Failed to fetch assets:', err);
        setError('Failed to load market data. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchAllAssets();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-gray-600">Loading market data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Market Analytics
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Compare Indian equities against precious metals across multiple time horizons. 
            See how your investments would have performed vs. gold and silver.
          </p>
        </div>

        <DataBanner />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
          {ASSET_CONFIGS.map((config) => {
            const asset = assets.find(a => a.symbol === config.symbol);
            if (!asset) return null;
            
            return (
              <AssetTile 
                key={config.symbol} 
                asset={asset} 
                config={config} 
              />
            );
          })}
        </div>

        <div className="mt-12 text-center">
          <p className="text-sm text-gray-500">
            Click on any asset to view detailed comparison with gold
          </p>
        </div>
      </div>
    </div>
  );
}