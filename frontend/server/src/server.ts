import path from 'node:path';
import fs from 'node:fs/promises';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import fastifyStatic from '@fastify/static';
import { z } from 'zod';
import { env } from './env.js';
import { issueToken, verifyToken } from './auth.js';
import { CATEGORIES } from './types.js';
import { addEntry, deleteEntry, exportData, getMonthDetails, getYearOverview, getYearsSummary, getYearsMonthlyEvolution, hasAnyEntry, updateMonthStatus } from './store.js';
import { categoryLabel } from './utils.js';
import { importCsvText } from './importer.js';

const app = Fastify({ logger: true });

await app.register(cors, {
  origin: env.corsOrigin,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
});

app.addHook('preHandler', async (request, reply) => {
  if (request.url.startsWith('/health') || request.url.startsWith('/api/auth/login')) return;
  if (!request.url.startsWith('/api')) return;

  const header = request.headers.authorization;
  if (!header?.startsWith('Bearer ')) return reply.status(401).send({ message: 'Não autenticado' });

  try {
    verifyToken(header.replace('Bearer ', '').trim());
  } catch {
    return reply.status(401).send({ message: 'Token inválido' });
  }
});

app.get('/health', async () => ({ ok: true }));

app.post('/api/auth/login', async (request, reply) => {
  const schema = z.object({ username: z.string().min(1), password: z.string().min(1) });
  const body = schema.parse(request.body);

  if (body.username !== env.authUsername || body.password !== env.authPassword) {
    return reply.status(401).send({ message: 'Usuário ou senha inválidos' });
  }

  return {
    token: issueToken(body.username),
    username: body.username,
  };
});

app.get('/api/meta/categories', async () => ({
  categories: CATEGORIES.map((value) => ({ value, label: categoryLabel(value) })),
}));

app.get('/api/dashboard/:year', async (request) => {
  const schema = z.object({ year: z.coerce.number().int().min(2000).max(2100) });
  const { year } = schema.parse(request.params);

  const months = await getYearOverview(year);
  const closedCount = months.filter((item) => item.isClosed).length;
  const current = new Date();
  const currentMonth = current.getFullYear() === year ? months[current.getMonth()] : null;

  return {
    year,
    months,
    summary: {
      closedCount,
      openCount: 12 - closedCount,
      totalYear: Number(months.reduce((acc, item) => acc + item.total, 0).toFixed(2)),
      averageFilledProgress: Math.round(months.reduce((acc, item) => acc + item.progress, 0) / 12),
      currentMonthFilled: currentMonth?.progress ?? 0,
      currentMonthClosed: currentMonth?.isClosed ?? false,
    },
  };
});

app.get('/api/years/summary', async () => {
  return getYearsMonthlyEvolution();
});

app.get('/api/month/:year/:month', async (request) => {
  const schema = z.object({
    year: z.coerce.number().int().min(2000).max(2100),
    month: z.coerce.number().int().min(1).max(12),
  });
  const params = schema.parse(request.params);
  return getMonthDetails(params.year, params.month);
});

app.put('/api/month/:year/:month/close', async (request) => {
  const paramsSchema = z.object({
    year: z.coerce.number().int().min(2000).max(2100),
    month: z.coerce.number().int().min(1).max(12),
  });
  const bodySchema = z.object({ isClosed: z.boolean() });

  const params = paramsSchema.parse(request.params);
  const body = bodySchema.parse(request.body);
  return updateMonthStatus(params.year, params.month, body.isClosed);
});

app.post('/api/entries', async (request) => {
  const schema = z.object({
    year: z.coerce.number().int().min(2000).max(2100),
    month: z.coerce.number().int().min(1).max(12),
    category: z.enum(CATEGORIES),
    amount: z.coerce.number().min(0),
    description: z.string().nullable().optional(),
    incurredAt: z.string().optional(),
  });

  const payload = schema.parse(request.body);
  return addEntry(payload);
});

app.delete('/api/entries/:id', async (request) => {
  const schema = z.object({ id: z.string() });
  const { id } = schema.parse(request.params);
  await deleteEntry(id);
  return { ok: true };
});

app.patch('/api/entries/:id', async (request) => {
  const schema = z.object({ id: z.string() });
  const { id } = schema.parse(request.params);
  await deleteEntry(id);
  return { ok: true };
});

app.post('/api/import/csv', async (request) => {
  const schema = z.object({ csvText: z.string().min(1), fallbackYear: z.number().optional(), fallbackMonth: z.number().optional() });
  const body = schema.parse(request.body);
  return importCsvText({
    csvText: body.csvText,
    fallbackYear: body.fallbackYear,
    fallbackMonth: body.fallbackMonth,
  });
});

app.get('/api/export', async (request, reply) => {
  const schema = z.object({
    scope: z.enum(['month', 'year', 'all']).default('all'),
    year: z.coerce.number().int().optional(),
    month: z.coerce.number().int().optional(),
    format: z.enum(['json', 'csv']).default('json'),
  });

  const query = schema.parse(request.query);
  const result = await exportData(query.scope, query.year, query.month);

  if (query.format === 'json') return result;

  const monthIndex = new Map(result.months.map((item) => [item.id, item]));
  const header = 'year,month,is_closed,entry_id,category,amount,description,incurred_at';
  const rows = result.entries.map((entry) => {
    const month = monthIndex.get(entry.month_id);
    return [
      month?.year ?? '',
      month?.month ?? '',
      month?.is_closed ?? false,
      entry.id,
      entry.category,
      entry.amount,
      JSON.stringify(entry.description ?? ''),
      entry.incurred_at,
    ].join(',');
  });

  reply.header('Content-Type', 'text/csv; charset=utf-8');
  return reply.send([header, ...rows].join('\n'));
});

if (env.nodeEnv === 'production') {
  const distPath = path.resolve(process.cwd(), 'dist');
  await app.register(fastifyStatic, {
    root: distPath,
    prefix: '/',
  });

  app.setNotFoundHandler(async (_, reply) => {
    return reply.sendFile('index.html');
  });
}

async function runAutoImportOnFirstStart() {
  if (!env.autoImportExcel) {
    return;
  }

  const hasEntries = await hasAnyEntry();
  if (hasEntries) {
    app.log.info('Autoimport ignorado: já existem lançamentos no banco.');
    return;
  }

  const importFile = path.resolve(process.cwd(), env.autoImportFile);
  try {
    const csvText = await fs.readFile(importFile, 'utf-8');
    const result = await importCsvText({ csvText });
    app.log.info(`Autoimport concluído: ${result.imported} lançamentos importados de ${importFile}.`);
  } catch (error) {
    app.log.warn(`Autoimport não executado (${importFile}): ${String(error)}`);
  }
}

await runAutoImportOnFirstStart();

app.listen({ port: env.port, host: '0.0.0.0' }).catch((error) => {
  app.log.error(error);
  process.exit(1);
});
