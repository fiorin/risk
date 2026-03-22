import { Input } from '../components/ui/input';
import { Select } from '../components/ui/select';
import { Badge } from '../components/ui/badge';
import { Progress } from '../components/ui/progress';
import { Button } from '../components/ui/button';
import { Lock } from 'lucide-react';
import { monthLabel } from '../lib/utils';
import type { MonthDetails } from '../types';

interface MonthSelectorProps {
  year: number;
  setYear: (year: number) => void;
  month: number;
  setMonth: (month: number) => void;
  monthDetails: MonthDetails | null;
  toggleMonthClose: () => void;
}

export function MonthSelector({ year, setYear, month, setMonth, monthDetails, toggleMonthClose }: MonthSelectorProps) {
  return (
    <div className="bg-zinc-900/50 rounded-lg p-6 border border-zinc-800">
      <h3 className="text-lg font-semibold mb-4 text-white">Seleção de Período</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-2">Ano</label>
          <Input
            type="number"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="w-full"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-2">Mês</label>
          <Select
            value={String(month)}
            onChange={(e) => setMonth(Number(e.target.value))}
            className="w-full"
          >
            {Array.from({ length: 12 }).map((_, idx) => (
              <option key={idx + 1} value={idx + 1}>
                {monthLabel(idx + 1)}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-2">Status do Mês</label>
          <div className="flex items-center gap-3 p-3 bg-zinc-800 rounded-md">
            <Badge variant={monthDetails?.month.is_closed ? 'default' : 'destructive'}>
              {monthDetails?.month.is_closed ? 'Fechado' : 'Aberto'}
            </Badge>
            <Progress value={monthDetails?.progress ?? 0} className="flex-1" />
            <Button
              size="sm"
              variant="outline"
              onClick={() => toggleMonthClose()}
              className="shrink-0"
            >
              <Lock className="mr-1 h-3 w-3" />
              {monthDetails?.month.is_closed ? 'Reabrir' : 'Fechar'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}