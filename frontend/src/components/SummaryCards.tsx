import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { formatCurrency } from '../lib/utils';
import type { DashboardResponse } from '../types';

interface SummaryCardsProps {
  dashboard: DashboardResponse | null;
}

export function SummaryCards({ dashboard }: SummaryCardsProps) {
  if (!dashboard) return null;

  const { summary } = dashboard;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Card className="bg-gradient-to-br from-blue-500/10 to-blue-600/10 border-blue-500/20">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-blue-300">Total do Ano</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-white">{formatCurrency(summary.totalYear)}</div>
          <p className="text-xs text-zinc-400 mt-1">Gastos acumulados</p>
        </CardContent>
      </Card>
      <Card className="bg-gradient-to-br from-green-500/10 to-green-600/10 border-green-500/20">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-green-300">Meses Fechados</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-white">{summary.closedCount}<span className="text-lg text-zinc-400">/12</span></div>
          <p className="text-xs text-zinc-400 mt-1">Períodos finalizados</p>
        </CardContent>
      </Card>
    </div>
  );
}