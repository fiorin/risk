import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import type { DashboardResponse } from '../types';

interface OpenMonthsListProps {
  dashboard: DashboardResponse | null;
}

export function OpenMonthsList({ dashboard }: OpenMonthsListProps) {
  if (!dashboard) return null;

  const openMonths = dashboard.months.filter(month => month.isClosed !== true);

  if (openMonths.length === 0) {
    return (
      <Card className="bg-gradient-to-br from-emerald-500/10 to-emerald-600/10 border-emerald-500/20">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-emerald-300">Meses em Aberto</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-emerald-400">Todos os meses estão fechados! 🎉</p>
        </CardContent>
      </Card>
    );
  }

  const monthNames = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  return (
    <Card className="bg-gradient-to-br from-orange-500/10 to-orange-600/10 border-orange-500/20">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium text-orange-300">Meses em Aberto</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-2">
          {openMonths.map((month) => (
            <Badge
              key={month.month}
              variant="outline"
              className="bg-orange-500/20 text-orange-300 border-orange-500/30"
            >
              {monthNames[month.month - 1]} {dashboard.year}
            </Badge>
          ))}
        </div>
        <p className="text-xs text-zinc-400 mt-2">
          {openMonths.length} mês{openMonths.length !== 1 ? 'es' : ''} ainda em aberto
        </p>
      </CardContent>
    </Card>
  );
}