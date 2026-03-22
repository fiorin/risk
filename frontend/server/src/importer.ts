import { addEntry } from './store.js';
import { inferCategory, inferMonth, monthNamePt, parseCurrency } from './utils.js';

export async function importCsvText({
  csvText,
  fallbackYear,
  fallbackMonth,
}: {
  csvText: string;
  fallbackYear?: number;
  fallbackMonth?: number;
}) {
  const lines = csvText.split(/\r?\n/).map((line) => line.split(','));

  let detectedYear = fallbackYear ?? new Date().getFullYear();
  let detectedMonth = fallbackMonth ?? new Date().getMonth() + 1;

  for (const row of lines) {
    for (const cell of row) {
      const trimmed = String(cell || '').replace(/"/g, '').trim();
      if (!trimmed) continue;
      if (/^20\d{2}$/.test(trimmed)) detectedYear = Number(trimmed);
      const maybeMonth = inferMonth(trimmed);
      if (maybeMonth) detectedMonth = maybeMonth;
    }
  }

  let imported = 0;
  const skipped: string[] = [];

  for (const row of lines) {
    const merged = row.map((item) => String(item || '').replace(/"/g, '').trim()).filter(Boolean);
    if (merged.length < 2) continue;

    const label = merged[0];
    const amountRaw = merged.find((item) => /\d/.test(item));
    if (!amountRaw) continue;

    const category = inferCategory(label);
    const amount = parseCurrency(amountRaw);

    if (!category || amount <= 0) {
      skipped.push(label);
      continue;
    }

    await addEntry({ year: detectedYear, month: detectedMonth, category, amount, description: label });
    imported += 1;
  }

  return {
    detectedYear,
    detectedMonth,
    detectedMonthLabel: monthNamePt(detectedMonth),
    imported,
    skipped,
  };
}
