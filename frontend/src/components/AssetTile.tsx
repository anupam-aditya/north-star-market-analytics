'use client';

import Link from 'next/link';
import { AssetData, AssetConfig } from '@/types';
import SparklineChart from './SparklineChart';
import dayjs from 'dayjs';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface AssetTileProps {
  asset: AssetData;
  config: AssetConfig;
}

export default function AssetTile({ asset, config }: AssetTileProps) {
  const latestPrice = asset.lastPrice;
  const lastUpdate = dayjs(asset.lastUpdate).format('HH:mm IST');
  
  // Calculate 6-month return for the tile
  const sixMonthReturn = asset.data.length > 0 ? 
    ((asset.data[asset.data.length - 1].p - asset.data[0].p) / asset.data[0].p) * 100 : 0;
  
  const isPositive = sixMonthReturn >= 0;
  const TrendIcon = isPositive ? TrendingUp : TrendingDown;

  return (
    <Link 
      href={`/asset/${config.symbol}`}
      className="block p-6 bg-white rounded-xl border border-gray-200 hover:border-gray-300 hover:shadow-lg transition-all duration-200 group"
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
            {config.displayName}
          </h3>
          <p className="text-sm text-gray-500">{config.name}</p>
        </div>
        <div className="flex items-center space-x-1">
          <TrendIcon className={`w-4 h-4 ${isPositive ? 'text-green-500' : 'text-red-500'}`} />
          <span className={`text-sm font-medium ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
            {isPositive ? '+' : ''}{sixMonthReturn.toFixed(1)}%
          </span>
        </div>
      </div>
      
      <div className="mb-4">
        <div className="text-2xl font-bold text-gray-900">
          ₹{latestPrice.toLocaleString('en-IN', { 
            minimumFractionDigits: 2, 
            maximumFractionDigits: 2 
          })}
        </div>
        <div className="text-xs text-gray-500">Last bar: {lastUpdate}</div>
      </div>
      
      <div className="h-16">
        <SparklineChart 
          data={asset.data} 
          color={isPositive ? '#10b981' : '#ef4444'}
        />
      </div>
    </Link>
  );
}
