import { env } from '../config/env';

export const logger = {
  info: (message: string, meta?: unknown) => {
    if (env.nodeEnv !== 'test') {
      console.log(`[INFO] ${new Date().toISOString()} - ${message}`, meta ?? '');
    }
  },
  warn: (message: string, meta?: unknown) => {
    if (env.nodeEnv !== 'test') {
      console.warn(`[WARN] ${new Date().toISOString()} - ${message}`, meta ?? '');
    }
  },
  error: (message: string, error?: unknown) => {
    console.error(`[ERROR] ${new Date().toISOString()} - ${message}`, error ?? '');
  },
};
