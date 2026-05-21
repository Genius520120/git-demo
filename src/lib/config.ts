import { env } from './env';

export const config = {
  appName: env.NEXT_PUBLIC_APP_NAME,
  isDev: process.env.NODE_ENV === 'development',
  isProd: process.env.NODE_ENV === 'production',
} as const;
