import dotenv from 'dotenv';

dotenv.config();

export const env = {
  port: Number(process.env.PORT || 3333),
  corsOrigin: process.env.CORS_ORIGIN || '*',
  jwtSecret: process.env.JWT_SECRET || 'dev-secret',
  authUsername: process.env.AUTH_USERNAME || 'admin',
  authPassword: process.env.AUTH_PASSWORD || 'admin123',
  supabaseUrl: process.env.SUPABASE_URL || '',
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
  autoImportExcel: (process.env.AUTO_IMPORT_EXCEL || 'true').toLowerCase() === 'true',
  autoImportFile: process.env.AUTO_IMPORT_FILE || '../excel.csv',
  nodeEnv: process.env.NODE_ENV || 'development',
};

export const hasSupabase = Boolean(env.supabaseUrl && env.supabaseServiceRoleKey);
