'use client';

interface KPIChipProps {
  horizon: string;
  return: number;
  period: string;
}

export default function KPIChip({ horizon, return: returnValue, period }: KPIChipProps) {
  const isPositive = returnValue >= 0;
  const colorClass = isPositive ? 'text-green-600 bg-green-50' : 'text-red-600 bg-red-50';
  const borderClass = isPositive ? 'border-green-200' : 'border-red-200';

  return (
    <div className={`px-3 py-2 rounded-lg border ${colorClass} ${borderClass} text-center min-w-[80px]`}>
      <div className="text-xs font-medium text-gray-600">{horizon}</div>
      <div className="text-sm font-semibold">
        {isPositive ? '+' : ''}{returnValue.toFixed(1)}%
      </div>
    </div>
  );
}
