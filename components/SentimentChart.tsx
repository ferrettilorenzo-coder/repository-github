
import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';
import { ReviewAnalysis } from '../types';

interface SentimentChartProps {
  data: ReviewAnalysis[];
}

const SentimentChart: React.FC<SentimentChartProps> = ({ data }) => {
  // Group by date and average sentiment
  const chartData = React.useMemo(() => {
    const grouped = data.reduce((acc, curr) => {
      if (!acc[curr.date]) {
        acc[curr.date] = { count: 0, total: 0 };
      }
      acc[curr.date].count += 1;
      acc[curr.date].total += curr.sentiment;
      return acc;
    }, {} as Record<string, { count: number; total: number }>);

    return Object.entries(grouped)
      /* Fixed: Explicitly typed 'stats' to resolve 'Property total/count does not exist on type unknown' errors */
      .map(([date, stats]: [string, { count: number; total: number }]) => ({
        date,
        sentiment: Number((stats.total / stats.count).toFixed(2))
      }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [data]);

  return (
    <div className="w-full h-[400px] bg-white rounded-xl shadow-sm border border-slate-200 p-4">
      <h3 className="text-lg font-semibold text-slate-800 mb-4">Sentiment Trend Over Time</h3>
      <ResponsiveContainer width="100%" height="90%">
        <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
          <XAxis 
            dataKey="date" 
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#64748b', fontSize: 12 }}
          />
          <YAxis 
            domain={[-1, 1]} 
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#64748b', fontSize: 12 }}
          />
          <Tooltip 
            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
          />
          <ReferenceLine y={0} stroke="#94a3b8" strokeDasharray="3 3" />
          <Line 
            type="monotone" 
            dataKey="sentiment" 
            stroke="#6366f1" 
            strokeWidth={3}
            dot={{ r: 4, fill: '#6366f1', strokeWidth: 2, stroke: '#fff' }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default SentimentChart;
