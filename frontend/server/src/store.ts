import fs from 'node:fs/promises';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';
import { env, hasSupabase } from './env.js';
import { Category, EntryRecord, MonthRecord, CATEGORIES } from './types.js';
import { emptyCategoryTotals } from './utils.js';

type AddEntryInput = {
  year: number;
  month: number;
  category: Category;
  amount: number;
  description?: string;
  incurredAt?: string;
};

type DbSnapshot = {
  months: MonthRecord[];
  entries: EntryRecord[];
};

const dataFile = path.resolve(process.cwd(), 'server/local-data.json');

const supabase = hasSupabase
  ? createClient(env.supabaseUrl, env.supabaseServiceRoleKey, { auth: { persistSession: false } })
  : null;

function uuid() {
  return crypto.randomUUID();
}

async function readLocal(): Promise<DbSnapshot> {
  try {
    const content = await fs.readFile(dataFile, 'utf-8');
    return JSON.parse(content) as DbSnapshot;
  } catch {
    return { months: [], entries: [] };
  }
}

async function writeLocal(snapshot: DbSnapshot) {
  await fs.mkdir(path.dirname(dataFile), { recursive: true });
  await fs.writeFile(dataFile, JSON.stringify(snapshot, null, 2));
}

async function getOrCreateMonthLocal(year: number, month: number) {
  const db = await readLocal();
  let monthRow = db.months.find((m) => m.year === year && m.month === month);
  if (!monthRow) {
    monthRow = {
      id: uuid(),
      year,
      month,
      is_closed: false,
      notes: null,
      created_at: new Date().toISOString(),
    };
    db.months.push(monthRow);
    await writeLocal(db);
  }
  return monthRow;
}

async function getOrCreateMonthSupabase(year: number, month: number) {
  const existing = await supabase!.from('months').select('*').eq('year', year).eq('month', month).maybeSingle<MonthRecord>();
  if (existing.data) return existing.data;

  const created = await supabase!.from('months').insert({ year, month }).select('*').single<MonthRecord>();
  if (created.error || !created.data) throw new Error(created.error?.message || 'Failed creating month');
  return created.data;
}

export async function addEntry(input: AddEntryInput) {
  if (supabase) {
    const month = await getOrCreateMonthSupabase(input.year, input.month);
    const created = await supabase
      .from('entries')
      .insert({
        month_id: month.id,
        category: input.category,
        amount: input.amount,
        description: input.description ?? null,
        incurred_at: input.incurredAt || `${input.year}-${String(input.month).padStart(2, '0')}-01`,
        deleted: false,
      })
      .select('*')
      .single<EntryRecord>();

    if (created.error || !created.data) throw new Error(created.error?.message || 'Failed creating entry');
    return created.data;
  }

  const db = await readLocal();
  const month = await getOrCreateMonthLocal(input.year, input.month);
  const entry: EntryRecord = {
    id: uuid(),
    month_id: month.id,
    category: input.category,
    amount: Number(input.amount.toFixed(2)),
    description: input.description ?? null,
    incurred_at: input.incurredAt || `${input.year}-${String(input.month).padStart(2, '0')}-01`,
    created_at: new Date().toISOString(),
    deleted: false,
  };
  db.entries.push(entry);
  await writeLocal(db);
  return entry;
}

export async function deleteEntry(entryId: string) {
  if (supabase) {
    const result = await supabase.from('entries').update({ deleted: true }).eq('id', entryId).select();
    if (result.error) throw new Error(result.error.message);
    if (!result.data || result.data.length === 0) throw new Error('Entry not found');
    return;
  }

  const db = await readLocal();
  const entry = db.entries.find((e) => e.id === entryId);
  if (!entry) throw new Error('Entry not found');
  entry.deleted = true;
  await writeLocal(db);
}

export async function updateMonthStatus(year: number, month: number, isClosed: boolean) {
  if (supabase) {
    const monthRow = await getOrCreateMonthSupabase(year, month);
    const result = await supabase.from('months').update({ is_closed: isClosed }).eq('id', monthRow.id).select('*').single<MonthRecord>();
    if (result.error || !result.data) throw new Error(result.error?.message || 'Failed updating month');
    return result.data;
  }

  const db = await readLocal();
  let monthRow = db.months.find((item) => item.year === year && item.month === month);
  if (!monthRow) {
    monthRow = await getOrCreateMonthLocal(year, month);
  }
  monthRow.is_closed = isClosed;
  await writeLocal(db);
  return monthRow;
}

export async function getMonthDetails(year: number, month: number) {
  let monthRow: MonthRecord;
  let entries: EntryRecord[];

  if (supabase) {
    monthRow = await getOrCreateMonthSupabase(year, month);
    const result = await supabase.from('entries').select('*').eq('month_id', monthRow.id).eq('deleted', false).order('incurred_at', { ascending: true }).returns<EntryRecord[]>();
    if (result.error || !result.data) throw new Error(result.error?.message || 'Failed getting month entries');
    entries = result.data;
  } else {
    const db = await readLocal();
    monthRow = await getOrCreateMonthLocal(year, month);
    entries = db.entries.filter((entry) => entry.month_id === monthRow.id && !entry.deleted);
  }

  const totalsByCategory = emptyCategoryTotals();
  for (const entry of entries) totalsByCategory[entry.category] += Number(entry.amount);

  const total = Number(Object.values(totalsByCategory).reduce((acc, value) => acc + value, 0).toFixed(2));
  const filled = Object.values(totalsByCategory).filter((value) => value > 0).length;

  return {
    month: monthRow,
    entries,
    totalsByCategory,
    total,
    progress: Math.round((filled / CATEGORIES.length) * 100),
  };
}

export async function getYearOverview(year: number) {
  let months: MonthRecord[] = [];
  let entries: EntryRecord[] = [];

  if (supabase) {
    const monthsResult = await supabase.from('months').select('*').eq('year', year).order('month', { ascending: true }).returns<MonthRecord[]>();
    if (monthsResult.error || !monthsResult.data) throw new Error(monthsResult.error?.message || 'Failed getting months');
    months = monthsResult.data;

    const monthIds = months.map((item) => item.id);
    if (monthIds.length > 0) {
      const entriesResult = await supabase.from('entries').select('*').in('month_id', monthIds).eq('deleted', false).returns<EntryRecord[]>();
      if (entriesResult.error || !entriesResult.data) throw new Error(entriesResult.error?.message || 'Failed getting entries');
      entries = entriesResult.data;
    }
  } else {
    const db = await readLocal();
    months = db.months.filter((item) => item.year === year);
    const monthIds = new Set(months.map((m) => m.id));
    entries = db.entries.filter((entry) => monthIds.has(entry.month_id) && !entry.deleted);
  }

  const monthMap = new Map(months.map((item) => [item.month, item]));
  const totalsMap = new Map<number, number>();
  const progressMap = new Map<number, number>();

  for (let month = 1; month <= 12; month += 1) {
    const monthRow = months.find((item) => item.month === month);
    const monthEntries = monthRow ? entries.filter((entry) => entry.month_id === monthRow.id) : [];
    const totals = emptyCategoryTotals();

    for (const entry of monthEntries) totals[entry.category] += Number(entry.amount);

    totalsMap.set(month, Number(Object.values(totals).reduce((acc, value) => acc + value, 0).toFixed(2)));
    const filled = Object.values(totals).filter((v) => v > 0).length;
    progressMap.set(month, Math.round((filled / CATEGORIES.length) * 100));
  }

  const result = [] as Array<{
    year: number;
    month: number;
    monthId: string | null;
    isClosed: boolean;
    total: number;
    previousTotal: number;
    variationPercent: number | null;
    progress: number;
  }>;

  for (let month = 1; month <= 12; month += 1) {
    const total = totalsMap.get(month) ?? 0;
    const previousTotal = month > 1 ? totalsMap.get(month - 1) ?? 0 : 0;
    const variationPercent = month === 1 || previousTotal === 0 ? null : Number((((total - previousTotal) / previousTotal) * 100).toFixed(2));

    result.push({
      year,
      month,
      monthId: monthMap.get(month)?.id ?? null,
      isClosed: monthMap.get(month)?.is_closed ?? false,
      total,
      previousTotal,
      variationPercent,
      progress: progressMap.get(month) ?? 0,
    });
  }

  return result;
}

export async function exportData(scope: 'month' | 'year' | 'all', year?: number, month?: number) {
  if (supabase) {
    let monthsQuery = supabase.from('months').select('*').order('year', { ascending: true }).order('month', { ascending: true });
    if (scope === 'year' && year) monthsQuery = monthsQuery.eq('year', year);
    if (scope === 'month' && year && month) monthsQuery = monthsQuery.eq('year', year).eq('month', month);
    const monthsResult = await monthsQuery.returns<MonthRecord[]>();
    if (monthsResult.error || !monthsResult.data) throw new Error(monthsResult.error?.message || 'Failed export months');

    const monthIds = monthsResult.data.map((item) => item.id);
    let entries: EntryRecord[] = [];

    if (monthIds.length > 0) {
      const entriesResult = await supabase.from('entries').select('*').in('month_id', monthIds).eq('deleted', false).order('incurred_at', { ascending: true }).returns<EntryRecord[]>();
      if (entriesResult.error || !entriesResult.data) throw new Error(entriesResult.error?.message || 'Failed export entries');
      entries = entriesResult.data;
    }

    return { months: monthsResult.data, entries };
  }

  const db = await readLocal();
  let months = [...db.months];
  if (scope === 'year' && year) months = months.filter((item) => item.year === year);
  if (scope === 'month' && year && month) months = months.filter((item) => item.year === year && item.month === month);

  const monthIds = new Set(months.map((item) => item.id));
  const entries = db.entries.filter((entry) => monthIds.has(entry.month_id) && !entry.deleted);

  return { months, entries };
}

export async function hasAnyEntry() {
  if (supabase) {
    const result = await supabase.from('entries').select('id').eq('deleted', false).limit(1);
    if (result.error) throw new Error(result.error.message);
    return (result.data?.length || 0) > 0;
  }

  const db = await readLocal();
  return db.entries.some((entry) => !entry.deleted);
}

export async function getYearsMonthlyEvolution() {
  if (supabase) {
    // Get all months
    const monthsResult = await supabase.from('months').select('*').order('year', { ascending: true }).order('month', { ascending: true });
    if (monthsResult.error || !monthsResult.data) throw new Error(monthsResult.error?.message || 'Failed getting months');

    const monthIds = monthsResult.data.map(m => m.id);
    if (monthIds.length === 0) return [];

    // Get entries for these months
    const entriesResult = await supabase.from('entries').select('*').in('month_id', monthIds).eq('deleted', false);
    if (entriesResult.error || !entriesResult.data) throw new Error(entriesResult.error?.message || 'Failed getting entries');

    // Group entries by year and month
    const data = new Map<string, Map<number, number>>();
    for (const entry of entriesResult.data) {
      const month = monthsResult.data.find(m => m.id === entry.month_id);
      if (month) {
        const key = `${month.year}`;
        if (!data.has(key)) data.set(key, new Map());
        const monthMap = data.get(key)!;
        monthMap.set(month.month, (monthMap.get(month.month) || 0) + Number(entry.amount));
      }
    }

    const monthNames = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    const evolution = monthNames.map((monthName, index) => {
      const monthData: any = { month: monthName };
      for (const [year, monthMap] of data) {
        monthData[year] = monthMap.get(index + 1) || 0;
      }
      return monthData;
    });

    return evolution;
  }

  const db = await readLocal();
  const data = new Map<string, Map<number, number>>();
  for (const entry of db.entries) {
    if (entry.deleted) continue;
    const month = db.months.find((m) => m.id === entry.month_id);
    if (month) {
      const key = `${month.year}`;
      if (!data.has(key)) data.set(key, new Map());
      const monthMap = data.get(key)!;
      monthMap.set(month.month, (monthMap.get(month.month) || 0) + Number(entry.amount));
    }
  }

  const monthNames = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  const evolution = monthNames.map((monthName, index) => {
    const monthData: any = { month: monthName };
    for (const [year, monthMap] of data) {
      monthData[year] = monthMap.get(index + 1) || 0;
    }
    return monthData;
  });

  return evolution;
}
