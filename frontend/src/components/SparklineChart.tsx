'use client';

import { LineChart, Line, ResponsiveContainer } from 'recharts';
import { PriceData } from '@/types';

interface SparklineChartProps {
  data: PriceData[];
  color?: string;
  height?: number;
}

export default function SparklineChart({ 
  data, 
  color = '#3b82f6', 
  height = 60 
}: SparklineChartProps) {
  // Convert our data format to Recharts format
  const chartData = data.map(item => ({
    time: item.t,
    price: item.p,
  }));

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={chartData}>
        <Line
          type="monotone"
          dataKey="price"
          stroke={color}
          strokeWidth={2}
          dot={false}
          activeDot={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
