import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { formatCurrency, monthLabel } from '../lib/utils';
import type { DashboardResponse } from '../types';

interface ChartSectionProps {
  dashboard: DashboardResponse | null;
  yearsSummary: Array<any> | null;
  onLoadYearsSummary: () => void;
}

export function ChartSection({ dashboard, yearsSummary, onLoadYearsSummary }: ChartSectionProps) {
  const [viewMode, setViewMode] = useState<'monthly' | 'yearly'>('monthly');

  if (!dashboard) return null;

  const monthlyData = dashboard.months.map((item) => ({
    mes: monthLabel(item.month),
    total: item.total,
  }));

  const yearlyData = yearsSummary || [];

  // Get unique years from the data for the lines
  const years = yearlyData.length > 0 ? Object.keys(yearlyData[0]).filter(key => key !== 'month') : [];

  const handleToggleView = () => {
    if (viewMode === 'monthly') {
      setViewMode('yearly');
      if (!yearsSummary) {
        onLoadYearsSummary();
      }
    } else {
      setViewMode('monthly');
    }
  };

  const chartData = viewMode === 'monthly' ? monthlyData : yearlyData;
  const xAxisKey = viewMode === 'monthly' ? 'mes' : 'month';
  const title = viewMode === 'monthly' ? 'Evolução Mensal' : 'Evolução Anual';
  const subtitle = viewMode === 'monthly' ? 'Gráfico de gastos ao longo do ano' : 'Comparação mensal entre anos';

  return (
    <Card className="h-full bg-zinc-900/50 border-zinc-800">
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="text-lg text-white">{title}</CardTitle>
            <p className="text-sm text-zinc-400">{subtitle}</p>
          </div>
          <Button onClick={handleToggleView} variant="outline" size="sm">
            {viewMode === 'monthly' ? 'Ver Anual' : 'Ver Mensal'}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey={xAxisKey} stroke="#9ca3af" fontSize={12} />
            <YAxis tickFormatter={formatCurrency} stroke="#9ca3af" fontSize={12} />
            <Tooltip
              formatter={(value: number | undefined) => [value ? formatCurrency(value) : '0', 'Total']}
              contentStyle={{
                backgroundColor: '#18181b',
                border: '1px solid #374151',
                borderRadius: '6px',
              }}
            />
            {viewMode === 'monthly' ? (
              <Line
                type="monotone"
                dataKey="total"
                stroke="#3b82f6"
                strokeWidth={3}
                dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, stroke: '#3b82f6', strokeWidth: 2 }}
              />
            ) : (
              years.map((year, index) => (
                <Line
                  key={year}
                  type="monotone"
                  dataKey={year}
                  stroke={`hsl(${(index * 137.5) % 360}, 70%, 50%)`}
                  strokeWidth={2}
                  dot={{ r: 3 }}
                  activeDot={{ r: 5 }}
                />
              ))
            )}
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}