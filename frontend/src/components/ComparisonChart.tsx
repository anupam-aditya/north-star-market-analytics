'use client';

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { PriceData } from '@/types';
import dayjs from 'dayjs';

interface ComparisonChartProps {
  assetData: PriceData[];
  goldData: PriceData[];
  assetName: string;
  height?: number;
}

export default function ComparisonChart({ 
  assetData, 
  goldData, 
  assetName, 
  height = 400 
}: ComparisonChartProps) {
  // Normalize both datasets to start at 100
  const normalizeData = (data: PriceData[]) => {
    if (data.length === 0) return [];
    const basePrice = data[0].p;
    return data.map(item => ({
      time: item.t,
      price: (item.p / basePrice) * 100,
    }));
  };

  const normalizedAssetData = normalizeData(assetData);
  const normalizedGoldData = normalizeData(goldData);

  // Combine data for comparison
  const combinedData = normalizedAssetData.map((assetItem, index) => {
    const goldItem = normalizedGoldData[index] || normalizedGoldData[normalizedGoldData.length - 1];
    return {
      time: assetItem.time,
      [assetName]: assetItem.price,
      Gold: goldItem.price,
      date: dayjs(assetItem.time).format('MMM DD'),
    };
  });

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={combinedData}>
        <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
        <XAxis 
          dataKey="date" 
          tick={{ fontSize: 12 }}
          tickLine={false}
          axisLine={false}
        />
        <YAxis 
          tick={{ fontSize: 12 }}
          tickLine={false}
          axisLine={false}
          domain={['dataMin - 5', 'dataMax + 5']}
        />
        <Tooltip 
          content={({ active, payload, label }) => {
            if (active && payload && payload.length) {
              return (
                <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
                  <p className="font-medium text-gray-900">{label}</p>
                  {payload.map((entry, index) => (
                    <p key={index} className="text-sm" style={{ color: entry.color }}>
                      {entry.name}: {entry.value?.toFixed(2)}%
                    </p>
                  ))}
                </div>
              );
            }
            return null;
          }}
        />
        <Legend />
        <Line
          type="monotone"
          dataKey={assetName}
          stroke="#3b82f6"
          strokeWidth={2}
          dot={false}
          name={assetName}
        />
        <Line
          type="monotone"
          dataKey="Gold"
          stroke="#f59e0b"
          strokeWidth={2}
          dot={false}
          name="Gold"
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
