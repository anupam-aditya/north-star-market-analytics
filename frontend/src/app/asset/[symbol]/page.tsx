'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { AssetData, ASSET_CONFIGS, USDINR_SYMBOL } from '@/types';
import { yahooFinanceAPI } from '@/lib/yahoo-finance';
import ComparisonChart from '@/components/ComparisonChart';
import KPIChip from '@/components/KPIChip';
import DataBanner from '@/components/DataBanner';
import { ArrowLeft, Loader2, TrendingUp, TrendingDown } from 'lucide-react';
import dayjs from 'dayjs';

export default function AssetDetailPage() {
  const params = useParams();
  const router = useRouter();
  const symbol = params.symbol as string;
  
  const [assetData, setAssetData] = useState<AssetData | null>(null);
  const [goldData, setGoldData] = useState<AssetData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const config = ASSET_CONFIGS.find(c => c.symbol === symbol);

  useEffect(() => {
    if (!config) {
      setError('Asset not found');
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch asset data and gold data in parallel
        const [asset, gold] = await Promise.all([
          yahooFinanceAPI.getAssetData(symbol),
          yahooFinanceAPI.getAssetData('GC=F'),
        ]);

        // Convert USD prices to INR for metals
        let processedAsset = asset;
        let processedGold = gold;

        if (config.isMetal) {
          const usdInrRate = await yahooFinanceAPI.getUSDINRRate();
          processedAsset = {
            ...asset,
            lastPrice: asset.lastPrice * usdInrRate,
            data: asset.data.map(item => ({
              ...item,
              p: item.p * usdInrRate,
            })),
            currency: 'INR',
          };
        }

        // Always convert gold to INR for comparison
        const usdInrRate = await yahooFinanceAPI.getUSDINRRate();
        processedGold = {
          ...gold,
          lastPrice: gold.lastPrice * usdInrRate,
          data: gold.data.map(item => ({
            ...item,
            p: item.p * usdInrRate,
          })),
          currency: 'INR',
        };

        setAssetData(processedAsset);
        setGoldData(processedGold);
      } catch (err) {
        console.error('Failed to fetch asset data:', err);
        setError('Failed to load asset data. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [symbol, config]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-gray-600">Loading asset data...</p>
        </div>
      </div>
    );
  }

  if (error || !assetData || !goldData || !config) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error || 'Asset not found'}</p>
          <button 
            onClick={() => router.push('/')} 
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  const returns = yahooFinanceAPI.calculateReturns(assetData.data);
  const goldReturns = yahooFinanceAPI.calculateReturns(goldData.data);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.push('/')}
            className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </button>
          
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {config.displayName} vs Gold
              </h1>
              <p className="text-gray-600 mt-2">
                Performance comparison over the last 6 months
              </p>
            </div>
            
            <div className="text-right">
              <div className="text-2xl font-bold text-gray-900">
                ₹{assetData.lastPrice.toLocaleString('en-IN', { 
                  minimumFractionDigits: 2, 
                  maximumFractionDigits: 2 
                })}
              </div>
              <div className="text-sm text-gray-500">
                Last bar: {dayjs(assetData.lastUpdate).format('HH:mm IST')}
              </div>
            </div>
          </div>
        </div>

        <DataBanner />

        {/* Main Chart */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Normalized Performance Comparison
          </h2>
          <ComparisonChart 
            assetData={assetData.data}
            goldData={goldData.data}
            assetName={config.displayName}
          />
          <div className="mt-4 text-sm text-gray-500 text-center">
            Data basis: Adjusted Close for daily data
          </div>
        </div>

        {/* KPI Returns */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <TrendingUp className="w-5 h-5 mr-2 text-green-500" />
              {config.displayName} Returns
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {returns.map((returnData) => (
                <KPIChip
                  key={returnData.horizon}
                  horizon={returnData.horizon}
                  return={returnData.return}
                  period={returnData.period}
                />
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <TrendingDown className="w-5 h-5 mr-2 text-yellow-500" />
              Gold Returns
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {goldReturns.map((returnData) => (
                <KPIChip
                  key={returnData.horizon}
                  horizon={returnData.horizon}
                  return={returnData.return}
                  period={returnData.period}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Performance Summary */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Performance Summary
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-700 mb-2">6-Month Performance</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">{config.displayName}:</span>
                  <span className={`font-semibold ${returns[4]?.return >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {returns[4]?.return >= 0 ? '+' : ''}{returns[4]?.return.toFixed(1)}%
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Gold:</span>
                  <span className={`font-semibold ${goldReturns[4]?.return >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {goldReturns[4]?.return >= 0 ? '+' : ''}{goldReturns[4]?.return.toFixed(1)}%
                  </span>
                </div>
                <div className="flex justify-between border-t pt-2">
                  <span className="font-medium text-gray-700">Outperformance:</span>
                  <span className={`font-semibold ${(returns[4]?.return - goldReturns[4]?.return) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {(returns[4]?.return - goldReturns[4]?.return) >= 0 ? '+' : ''}{(returns[4]?.return - goldReturns[4]?.return).toFixed(1)}%
                  </span>
                </div>
              </div>
            </div>
            
            <div>
              <h4 className="font-medium text-gray-700 mb-2">Current Prices (INR)</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">{config.displayName}:</span>
                  <span className="font-semibold text-gray-900">
                    ₹{assetData.lastPrice.toLocaleString('en-IN', { 
                      minimumFractionDigits: 2, 
                      maximumFractionDigits: 2 
                    })}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Gold:</span>
                  <span className="font-semibold text-gray-900">
                    ₹{goldData.lastPrice.toLocaleString('en-IN', { 
                      minimumFractionDigits: 2, 
                      maximumFractionDigits: 2 
                    })}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
