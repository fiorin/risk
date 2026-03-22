export type Category =
  | 'energia'
  | 'internet'
  | 'condominio'
  | 'faxineira'
  | 'plano_saude'
  | 'aluguel'
  | 'financiamento'
  | 'nao_recorrentes';

export type DashboardMonth = {
  year: number;
  month: number;
  monthId: string | null;
  isClosed: boolean;
  total: number;
  previousTotal: number;
  variationPercent: number | null;
  progress: number;
};

export type DashboardResponse = {
  year: number;
  months: DashboardMonth[];
  summary: {
    closedCount: number;
    openCount: number;
    totalYear: number;
    averageFilledProgress: number;
    currentMonthFilled: number;
    currentMonthClosed: boolean;
  };
};

export type Entry = {
  id: string;
  category: Category;
  amount: number;
  description: string | null;
  incurred_at: string;
};

export type MonthDetails = {
  month: {
    year: number;
    month: number;
    is_closed: boolean;
  };
  entries: Entry[];
  totalsByCategory: Record<Category, number>;
  total: number;
  progress: number;
};