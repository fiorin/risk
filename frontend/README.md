# Risk Casa - App único (front + back)

Sistema mobile-first para contabilidade de despesas fixas e não recorrentes.

## Stack
- Vite + React + TypeScript (UI)
- Fastify (API)
- Supabase SDK (Postgres)
- shadcn-style UI com Tailwind

## Funcionalidades
- Login simples com usuário/senha em `.env`
- Cadastro por ano/mês
- Categorias fixas com múltiplos lançamentos por categoria no mês
- Dashboard com progresso, total anual e fechamento mensal
- Gráfico de evolução mensal
- Tabela de variação percentual vs mês anterior
- Importação de CSV da planilha
- Exportação (mês/ano/tudo em CSV/JSON)

## Rodar localmente
1. Copie `.env.example` para `.env`.
2. Opcional (Supabase): configure `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY`.
   - Sem Supabase, o app usa `server/local-data.json` como fallback local.
3. Instale dependências:
   ```bash
   npm install
   ```
4. Rode em dev (API + UI):
   ```bash
   npm run dev
   ```
5. Acesse `http://localhost:5173`.

## Build e execução única (deploy)
```bash
npm run build
npm run start
```
O `start` sobe **um único processo** Node que serve API e frontend compilado.

## Banco Supabase
Execute o schema SQL em [supabase/schema.sql](supabase/schema.sql).

## Login padrão (se não sobrescrever no .env)
- Usuário: `admin`
- Senha: `admin123`
