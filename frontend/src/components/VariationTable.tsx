import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Badge } from '../components/ui/badge';
import { formatCurrency, monthLabel } from '../lib/utils';
import type { DashboardResponse } from '../types';

interface VariationTableProps {
  dashboard: DashboardResponse | null;
}

export function VariationTable({ dashboard }: VariationTableProps) {
  if (!dashboard) return null;

  const { months } = dashboard;

  return (
    <Card className="h-full bg-zinc-900/50 border-zinc-800">
      <CardHeader>
        <CardTitle className="text-lg text-white">Variação vs Mês Anterior</CardTitle>
        <p className="text-sm text-zinc-400">Comparativo percentual mensal</p>
      </CardHeader>
      <CardContent className="h-[300px] overflow-y-auto">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-zinc-700">
                <TableHead className="text-zinc-300">Mês</TableHead>
                <TableHead className="text-zinc-300">Total</TableHead>
                <TableHead className="text-zinc-300">Variação</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {months.map((item) => (
                <TableRow key={item.month} className="border-zinc-800 hover:bg-zinc-800/50">
                  <TableCell className="font-medium text-white">{monthLabel(item.month)}</TableCell>
                  <TableCell className="text-white">{formatCurrency(item.total)}</TableCell>
                  <TableCell>
                    {item.variationPercent == null ? (
                      <span className="text-zinc-500">-</span>
                    ) : (
                      <Badge
                        variant={item.variationPercent >= 0 ? 'default' : 'destructive'}
                        className="font-medium"
                      >
                        {item.variationPercent >= 0 ? '+' : ''}{item.variationPercent.toFixed(2)}%
                      </Badge>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}