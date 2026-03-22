export const CATEGORIES = [
  'energia',
  'internet',
  'condominio',
  'faxineira',
  'plano_saude',
  'aluguel',
  'financiamento',
  'nao_recorrentes',
] as const;

export type Category = (typeof CATEGORIES)[number];

export type MonthRecord = {
  id: string;
  year: number;
  month: number;
  is_closed: boolean;
  notes: string | null;
  created_at: string;
};

export type EntryRecord = {
  id: string;
  month_id: string;
  category: Category;
  amount: number;
  description: string | null;
  incurred_at: string;
  created_at: string;
  deleted: boolean;
};
