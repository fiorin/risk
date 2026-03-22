import { CATEGORIES, Category } from './types.js';

export function parseCurrency(input: string | number | null | undefined): number {
  if (typeof input === 'number') return input;
  if (!input) return 0;
  const cleaned = String(input)
    .replace(/R\$/gi, '')
    .replace(/\s+/g, '')
    .replace(/\./g, '')
    .replace(',', '.')
    .replace(/[^0-9.-]/g, '');
  const value = Number(cleaned);
  return Number.isFinite(value) ? value : 0;
}

const monthMap: Record<string, number> = {
  jan: 1, janeiro: 1, fev: 2, fevereiro: 2, mar: 3, marco: 3, março: 3, abr: 4, abril: 4, mai: 5, maio: 5,
  jun: 6, junho: 6, jul: 7, julho: 7, ago: 8, agosto: 8, set: 9, setembro: 9, out: 10, outubro: 10,
  nov: 11, novembro: 11, dez: 12, dezembro: 12,
};

const categoryMap: Record<string, Category> = {
  energia: 'energia',
  internet: 'internet',
  condomínio: 'condominio',
  condominio: 'condominio',
  faxineira: 'faxineira',
  'plano saúde': 'plano_saude',
  'plano saude': 'plano_saude',
  aluguel: 'aluguel',
  financiamento: 'financiamento',
  parcela: 'financiamento',
  'não recorrentes': 'nao_recorrentes',
  'nao recorrentes': 'nao_recorrentes',
  copart: 'nao_recorrentes',
  'co part': 'nao_recorrentes',
};

export function inferMonth(value: string) {
  return monthMap[value.toLowerCase().trim()] ?? null;
}

export function inferCategory(value: string) {
  const normalized = value.toLowerCase().trim();
  if (normalized in categoryMap) return categoryMap[normalized];
  for (const key of Object.keys(categoryMap)) {
    if (normalized.includes(key)) return categoryMap[key];
  }
  return null;
}

export function monthNamePt(month: number) {
  return ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'][month - 1] ?? '-';
}

export function categoryLabel(category: Category) {
  const map: Record<Category, string> = {
    energia: 'Energia',
    internet: 'Internet',
    condominio: 'Condomínio',
    faxineira: 'Faxineira',
    plano_saude: 'Plano de Saúde',
    aluguel: 'Aluguel',
    financiamento: 'Financiamento',
    nao_recorrentes: 'Não recorrentes',
  };
  return map[category];
}

export function emptyCategoryTotals() {
  return CATEGORIES.reduce((acc, c) => {
    acc[c] = 0;
    return acc;
  }, {} as Record<Category, number>);
}
